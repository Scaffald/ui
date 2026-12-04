import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolveToast } from '../ToastContext'

describe('resolveToast (Scaffald/SaaS#1529)', () => {
  afterEach(() => vi.restoreAllMocks())

  it('times out an ordinary toast at the provider default', () => {
    expect(resolveToast({ message: 'Saved' }, 5000)).toMatchObject({
      variant: 'info',
      duration: 5000,
      dismissible: true,
    })
  })

  it('keeps an error toast until it is dismissed', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(
      resolveToast({ variant: 'error', title: "Couldn't save the job", message: 'x' }, 5000)
    ).toMatchObject({ duration: 0, dismissible: true })
  })

  it('lets a caller still time an error toast out', () => {
    expect(
      resolveToast({ variant: 'error', title: "Couldn't copy", message: 'x', duration: 8000 }, 5000)
        .duration
    ).toBe(8000)
  })

  it('never strands a toast that does not time out', () => {
    expect(
      resolveToast({ message: 'x', duration: 0, dismissible: false }, 5000).dismissible
    ).toBe(true)
  })
})
