/**
 * Crypto Wallet Registration Flow Stories
 * Static examples of the registration flow screens
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet, Text, ScrollView } from 'react-native'
import { Input } from '../../../components/Input'
import { Button } from '../../../components/Button'
import { Checkbox } from '../../../components/Checkbox'
import { spacing } from '../../../tokens/spacing'
import { colors } from '../../../tokens/colors'
import { borderRadius } from '../../../tokens/borders'
import { typographyVariants } from '../../../tokens/typography'
import { useThemeContext } from '../../../theme'

const meta: Meta = {
  title: 'Examples/CryptoWallet/RegistrationFlow',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Static examples of the crypto wallet registration flow screens.',
      },
    },
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof meta>

// Registration Step 1: Email/Password Form
function RegistrationStep1() {
  const { theme } = useThemeContext()

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg[theme].default }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.formContainer}>
        <Text
          style={[
            typographyVariants.h4SemiBold,
            styles.title,
            { color: colors.text[theme].primary },
          ]}
        >
          Create Account
        </Text>
        <Text
          style={[
            typographyVariants.paragraphMRegular,
            styles.subtitle,
            { color: colors.text[theme].secondary },
          ]}
        >
          Sign up to start trading cryptocurrencies
        </Text>

        <View style={styles.form}>
          <Input
            label="Email"
            placeholder="Enter your email"
            value=""
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input label="Password" placeholder="Create a password" value="" secureTextEntry />
          <Input
            label="Confirm Password"
            placeholder="Confirm your password"
            value=""
            secureTextEntry
          />

          <Checkbox
            checked={false}
            label="I agree to the Terms of Service and Privacy Policy"
            onChange={() => {}}
          />

          <View style={styles.buttonContainer}>
            <Button color="primary" variant="filled" size="lg" fullWidth onPress={() => {}}>
              Create Account
            </Button>
          </View>

          <View style={styles.footer}>
            <Text
              style={[
                typographyVariants.paragraphSRegular,
                { color: colors.text[theme].secondary },
              ]}
            >
              Already have an account?{' '}
              <Text
                style={[
                  typographyVariants.paragraphSMedium,
                  { color: colors.text[theme].emphasis },
                ]}
              >
                Sign in
              </Text>
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

// Registration Step 2: Confirmation Screen
function RegistrationConfirmation() {
  const { theme } = useThemeContext()

  return (
    <View style={[styles.container, { backgroundColor: colors.bg[theme].default }]}>
      <View style={styles.confirmationContainer}>
        <View style={styles.iconContainer}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: theme === 'light' ? colors.success[100] : colors.success[900] },
            ]}
          >
            <Text style={[styles.checkmark, { color: colors.fg[theme].success }]}>✓</Text>
          </View>
        </View>
        <Text
          style={[
            typographyVariants.h4SemiBold,
            styles.title,
            { color: colors.text[theme].primary },
          ]}
        >
          Check Your Email
        </Text>
        <Text
          style={[
            typographyVariants.paragraphMRegular,
            styles.subtitle,
            styles.confirmationText,
            { color: colors.text[theme].secondary },
          ]}
        >
          We've sent a confirmation link to your email address. Please check your inbox and click
          the link to verify your account.
        </Text>
        <View style={styles.buttonContainer}>
          <Button color="primary" variant="filled" size="lg" fullWidth onPress={() => {}}>
            Resend Email
          </Button>
        </View>
      </View>
    </View>
  )
}

// Registration Step 3: Location Selection
function LocationSelection() {
  const { theme } = useThemeContext()

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg[theme].default }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.formContainer}>
        <Text
          style={[
            typographyVariants.h4SemiBold,
            styles.title,
            { color: colors.text[theme].primary },
          ]}
        >
          Select Your Location
        </Text>
        <Text
          style={[
            typographyVariants.paragraphMRegular,
            styles.subtitle,
            { color: colors.text[theme].secondary },
          ]}
        >
          Choose your country to continue
        </Text>

        <View style={styles.form}>
          <Input label="Country" placeholder="Select your country" value="" />
          <Input label="State/Province" placeholder="Select your state or province" value="" />
          <Input label="City" placeholder="Enter your city" value="" />

          <View style={styles.buttonContainer}>
            <Button color="primary" variant="filled" size="lg" fullWidth onPress={() => {}}>
              Continue
            </Button>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

// Registration Step 4: Buy Crypto Deposit
function BuyCryptoDeposit() {
  const { theme } = useThemeContext()

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg[theme].default }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.formContainer}>
        <Text
          style={[
            typographyVariants.h4SemiBold,
            styles.title,
            { color: colors.text[theme].primary },
          ]}
        >
          Buy Crypto
        </Text>
        <Text
          style={[
            typographyVariants.paragraphMRegular,
            styles.subtitle,
            { color: colors.text[theme].secondary },
          ]}
        >
          Make your first deposit to start trading
        </Text>

        <View style={styles.form}>
          <Input label="Amount" placeholder="0.00" value="" keyboardType="numeric" />
          <Input label="Payment Method" placeholder="Select payment method" value="" />

          <View
            style={[
              styles.infoBox,
              {
                backgroundColor: colors.bg[theme].muted,
                borderColor: colors.border[theme].default,
              },
            ]}
          >
            <Text
              style={[
                typographyVariants.paragraphSRegular,
                { color: colors.text[theme].secondary },
              ]}
            >
              Minimum deposit: $10.00
            </Text>
          </View>

          <View style={styles.buttonContainer}>
            <Button color="primary" variant="filled" size="lg" fullWidth onPress={() => {}}>
              Continue to Payment
            </Button>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

export const RegistrationStep1Story: Story = {
  render: () => <RegistrationStep1 />,
}

export const RegistrationConfirmationStory: Story = {
  render: () => <RegistrationConfirmation />,
}

export const LocationSelectionStory: Story = {
  render: () => <LocationSelection />,
}

export const BuyCryptoDepositStory: Story = {
  render: () => <BuyCryptoDeposit />,
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    minHeight: '100vh',
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[24],
  },
  formContainer: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'column',
    gap: spacing[24],
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  form: {
    flexDirection: 'column',
    gap: spacing[16],
  },
  buttonContainer: {
    marginTop: spacing[8],
  },
  footer: {
    alignItems: 'center',
    marginTop: spacing[16],
  },
  confirmationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[24],
    maxWidth: 480,
    alignSelf: 'center',
    width: '100%',
  },
  iconContainer: {
    marginBottom: spacing[24],
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.max,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 48,
    fontWeight: '600',
  },
  confirmationText: {
    textAlign: 'center',
    marginTop: spacing[16],
    marginBottom: spacing[24],
  },
  infoBox: {
    padding: spacing[16],
    borderRadius: borderRadius.l,
    borderWidth: 1,
  },
})
