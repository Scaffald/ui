/**
 * Crypto Wallet Trade View Story
 * Static example of the crypto trading interface
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View, StyleSheet, Text, ScrollView } from 'react-native'
import { Tabs } from '../../../components/Tabs'
import { TradeControls } from '../../../components/TradeControls'
import { Chart, LinearChart } from '../../../components/Chart'
import { spacing } from '../../../tokens/spacing'
import { colors } from '../../../tokens/colors'
import { borderRadius } from '../../../tokens/borders'
import { fontSize, lineHeight, typographyVariants } from '../../../tokens/typography'
import { useThemeContext } from '../../../theme'
import { getMarketData, getChartData } from './mockData'
import { cryptoAssets } from './mockData'

const meta: Meta = {
  title: 'Examples/CryptoWallet/TradeView',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Static example of the crypto trading interface with buy/sell controls and price charts.',
      },
    },
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof meta>

function TradeSingleView() {
  const { theme } = useThemeContext()
  const [chartWidth, setChartWidth] = useState(0)

  // Get BTC data for trading
  const asset = cryptoAssets.find((a) => a.symbol === 'BTC')
  const marketData = getMarketData('BTC')
  const chartData = getChartData('BTC', 30)

  if (!asset || !marketData) {
    return null
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg[theme].default }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Asset Header */}
        <View style={styles.assetHeader}>
          <View style={styles.assetInfo}>
            <Text style={[typographyVariants.h4SemiBold, { color: colors.text[theme].primary }]}>
              {asset.symbol}
            </Text>
            <Text
              style={[
                typographyVariants.paragraphMRegular,
                { color: colors.text[theme].secondary },
              ]}
            >
              {asset.name}
            </Text>
          </View>
          <View style={styles.priceInfo}>
            <Text
              style={[
                typographyVariants.paragraphLSemiBold,
                {
                  color: colors.text[theme].primary,
                  fontSize: fontSize.xl,
                  lineHeight: lineHeight.xl,
                  fontVariant: ['tabular-nums'],
                },
              ]}
            >
              ${asset.price.toLocaleString()}
            </Text>
            <Text
              style={[
                typographyVariants.paragraphSMedium,
                {
                  color:
                    asset.changeType === 'positive'
                      ? colors.fg[theme].success
                      : colors.fg[theme].error,
                },
              ]}
            >
              {asset.change}
            </Text>
          </View>
        </View>

        {/* Chart */}
        {/* Chart takes a numeric width (a "100%" string is parsed as 100px) and
            positions its grid from a zero baseline, so the story measures the
            column, lists the price labels top-down and leaves the grid off.
            Tracked on Scaffald/SaaS (Chart axis issue, linked from #1483). */}
        <View
          style={styles.chartSection}
          onLayout={(e) => setChartWidth(e.nativeEvent.layout.width)}
        >
          {chartWidth > 0 ? (
            <Chart
              xAxisLabels={['Nov 3', 'Nov 10', 'Nov 17', 'Nov 24', 'Dec 1']}
              yAxisLabels={[48000, 46000, 44000, 42000, 40000]}
              showGrid={false}
              height={280}
              width={chartWidth}
            >
              <LinearChart
                data={chartData}
                color={
                  asset.changeType === 'positive'
                    ? colors.fg[theme].success
                    : colors.fg[theme].error
                }
              />
            </Chart>
          ) : null}
        </View>

        {/* Market Stats */}
        <View style={styles.statsGrid}>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.bg[theme].muted,
                borderColor: colors.border[theme].default,
              },
            ]}
          >
            <Text
              style={[
                typographyVariants.paragraphSRegular,
                {
                  color: colors.text[theme].secondary,
                },
              ]}
            >
              24h High
            </Text>
            <Text
              style={[typographyVariants.paragraphMMedium, { color: colors.text[theme].primary }]}
            >
              ${marketData.high24h.toLocaleString()}
            </Text>
          </View>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.bg[theme].muted,
                borderColor: colors.border[theme].default,
              },
            ]}
          >
            <Text
              style={[
                typographyVariants.paragraphSRegular,
                {
                  color: colors.text[theme].secondary,
                },
              ]}
            >
              24h Low
            </Text>
            <Text
              style={[typographyVariants.paragraphMMedium, { color: colors.text[theme].primary }]}
            >
              ${marketData.low24h.toLocaleString()}
            </Text>
          </View>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.bg[theme].muted,
                borderColor: colors.border[theme].default,
              },
            ]}
          >
            <Text
              style={[
                typographyVariants.paragraphSRegular,
                {
                  color: colors.text[theme].secondary,
                },
              ]}
            >
              24h Change
            </Text>
            <Text
              style={[
                typographyVariants.paragraphMMedium,
                {
                  color:
                    marketData.priceChangePercent24h >= 0
                      ? colors.fg[theme].success
                      : colors.fg[theme].error,
                },
              ]}
            >
              {marketData.priceChangePercent24h >= 0 ? '+' : ''}
              {marketData.priceChangePercent24h.toFixed(2)}%
            </Text>
          </View>
        </View>

        {/* Trade Controls with Tabs */}
        <View style={styles.tradeSection}>
          <Tabs defaultValue="buy" type="default" color="gray" size="md">
            <Tabs.Item value="buy">
              <Tabs.Trigger>Buy</Tabs.Trigger>
            </Tabs.Item>
            <Tabs.Item value="sell">
              <Tabs.Trigger>Sell</Tabs.Trigger>
            </Tabs.Item>
          </Tabs>

          <View style={styles.tradeControlsContainer}>
            <TradeControls
              mode="buy"
              asset={{ symbol: asset.symbol, name: asset.name, price: asset.price }}
              amount="0.5"
              price={asset.price.toString()}
              availableBalance={1.25}
              availableBalanceUSD={56543.13}
              onSubmit={() => {}}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export const TradeSingle: Story = {
  render: () => <TradeSingleView />,
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    height: '100vh',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[24],
    gap: spacing[24],
  },
  assetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[8],
  },
  assetInfo: {
    flexDirection: 'column',
    gap: spacing[4],
  },
  priceInfo: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: spacing[4],
  },
  chartSection: {
    marginVertical: spacing[16],
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing[12],
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    minWidth: 150,
    padding: spacing[16],
    borderRadius: borderRadius.l,
    borderWidth: 1,
    flexDirection: 'column',
    gap: spacing[4],
  },
  tradeSection: {
    flexDirection: 'column',
    gap: spacing[16],
    marginTop: spacing[8],
  },
  tradeControlsContainer: {
    marginTop: spacing[8],
  },
})
