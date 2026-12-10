/**
 * Input component exports
 *
 * Provides both complete Input component and composable sub-components
 * for maximum flexibility matching Figma design system guidelines
 */

// Main Input component
export { Input } from "./Input";
export { PasswordInput } from "./PasswordInput";
export { TextArea } from "./TextArea";
export { KeyboardDoneAccessory, needsDoneAccessory } from "./KeyboardDoneAccessory";
export type { InputProps, InputState, InputType } from "./Input.types";
export type { TextAreaProps } from "./TextArea";
export type { PasswordInputProps } from "./PasswordInput";

// Composable sub-components (can be used independently)
export { InputLabel } from "./InputLabel";
export type { InputLabelProps, InputLabelType } from "./InputLabel";

export { InputHelperText } from "./InputHelperText";
export type {
  InputHelperTextProps,
  InputHelperTextType,
} from "./InputHelperText";

export {
  InputExternalAddon,
  InputLeftSide,
  InputRightSide,
} from "./InputAddon";
export type {
  InputExternalAddonProps,
  InputLeftSideProps,
  InputRightSideProps,
} from "./InputAddon";

// Shared field anatomy: box, sizes, palette and focus ring every field-shaped
// control draws from, for app code that builds its own field.
export {
  fieldSizes,
  fieldRadius,
  getFieldSizes,
  getFieldRadius,
  fieldStackGap,
  getFieldPalette,
  getFieldFocusRing,
  getFieldBorderColor,
  getFieldBoxStyle,
  getFieldTextStyle,
  getFieldLabelStyle,
  getFieldHelperStyle,
} from "./field";
export type { FieldSize, FieldSizeConfig, FieldPalette, FieldBoxState } from "./field";
export { getPhoneInputText, usePhoneInputText, PHONE_WEB_INPUT_FONT_SIZE } from './usePhoneInputText'
