#!/usr/bin/env node
/**
 * Render every story of a built Storybook in light and dark, and fail if any
 * story crashes (Scaffald/SaaS#1557).
 *
 * The 2026-12-04 post-merge sweep found 9 stories that threw and 5 that
 * rendered nothing, all on the published site and none caught by CI. Merely
 * rendering each story would have caught every one. This does that against
 * `storybook-static` before the docs deploy, and on PRs.
 *
 *   pnpm build-storybook && pnpm check:stories [storybook-static]
 *
 * Fails (exit 1) on: Storybook's error overlay, an uncaught page error, or a
 * story that never loads.
 * Reports, without failing: axe violations for a small high-signal rule set.
 * Set STORY_AXE=strict to fail on those too, once the backlog is clear.
 * ONLY=<regex> limits the run to matching story ids.
 */

import { createServer } from 'node:http'
import { readFile, readFileSync, appendFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'

const require = createRequire(import.meta.url)
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const ROOT = resolve(process.argv[2] || 'storybook-static')
const WORKERS = Number(process.env.STORY_WORKERS || 4)
const STRICT_AXE = process.env.STORY_AXE === 'strict'
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null
const RULES = [
  'color-contrast',
  'button-name',
  'link-name',
  'label',
  'image-alt',
  'aria-valid-attr-value',
  'aria-required-attr',
  'nested-interactive',
]
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
}

const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0])
  const file = join(ROOT, url === '/' ? 'index.html' : url)
  if (!file.startsWith(ROOT)) {
    res.writeHead(403)
    return res.end()
  }
  readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404)
      return res.end()
    }
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' })
    res.end(data)
  })
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`

const index = JSON.parse(readFileSync(join(ROOT, 'index.json'), 'utf8'))
const stories = Object.values(index.entries).filter((e) => e.type === 'story' && (!ONLY || ONLY.test(e.id)))
const jobs = stories.flatMap((s) => ['light', 'dark'].map((theme) => ({ s, theme })))
const total = jobs.length
const crashes = []
const axeHits = new Map() // rule -> Set of "id (theme)"
let done = 0

const browser = await chromium.launch()
const worker = async () => {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 800 } })
  while (jobs.length) {
    const { s, theme } = jobs.shift()
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e.message).split('\n')[0]))
    try {
      await page.goto(`${base}/iframe.html?id=${encodeURIComponent(s.id)}&viewMode=story&globals=theme:${theme}`, {
        waitUntil: 'load',
        timeout: 45000,
      })
      // Storybook marks the body once the story has rendered or failed.
      await page.waitForFunction(
        () =>
          document.body.classList.contains('sb-show-main') ||
          document.body.classList.contains('sb-show-errordisplay'),
        null,
        { timeout: 20000 }
      )
      await page.waitForTimeout(300)
      if (await page.evaluate(() => document.body.classList.contains('sb-show-errordisplay'))) {
        const msg = (await page.locator('#error-message').innerText().catch(() => '')).split('\n')[0]
        crashes.push(`${s.id} (${theme}): ${msg || 'Storybook error overlay'}`)
      } else if (errors.length) {
        crashes.push(`${s.id} (${theme}): ${errors[0]}`)
      } else {
        await page.addScriptTag({ content: AXE })
        const violations = await page.evaluate(async (rules) => {
          const r = await window.axe.run(document, { runOnly: { type: 'rule', values: rules } })
          return r.violations.map((v) => v.id)
        }, RULES)
        for (const id of violations) {
          if (!axeHits.has(id)) axeHits.set(id, new Set())
          axeHits.get(id).add(`${s.id} (${theme})`)
        }
      }
    } catch (e) {
      crashes.push(`${s.id} (${theme}): did not load — ${String(e.message).split('\n')[0]}`)
    }
    await page.close()
    if (++done % 200 === 0) console.log(`${done}/${total}`)
  }
  await ctx.close()
}
await Promise.all(Array.from({ length: WORKERS }, worker))
await browser.close()
server.close()

const lines = [`## Story render check`, '', `${stories.length} stories × light | dark = ${total} renders.`, '']
if (crashes.length) {
  lines.push(`### ❌ ${crashes.length} render failures`, '', ...crashes.map((c) => `- ${c}`), '')
} else {
  lines.push('### ✅ Every story rendered in both themes', '')
}
if (axeHits.size) {
  lines.push(`### axe (${STRICT_AXE ? 'failing' : 'report only'})`, '', '| Rule | Renders | Examples |', '|---|---|---|')
  for (const [rule, set] of [...axeHits].sort((a, b) => b[1].size - a[1].size)) {
    lines.push(`| ${rule} | ${set.size} | ${[...set].slice(0, 3).join(', ')} |`)
  }
  lines.push('')
}
const report = lines.join('\n')
console.log(report)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`)

process.exit(crashes.length || (STRICT_AXE && axeHits.size) ? 1 : 0)
