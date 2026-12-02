import Svg, { Circle, Path } from "react-native-svg";

export const CROWN_WIDTH = 120;
export const CROWN_HEIGHT = 64;

/** Chief's crown. It sits above the eyes so the face reads as a character, not a blank screen. */
export function BloubCrown() {
  return (
    <Svg width={CROWN_WIDTH} height={CROWN_HEIGHT} viewBox="0 0 120 64" accessibilityElementsHidden>
      <Path d="M8 58 L2 12 L38 34 L60 2 L82 34 L118 12 L112 58 Z" fill="#E8CF72" strokeLinejoin="round" />
      <Path d="M8 58 L112 58 L112 50 L8 50 Z" fill="#CDB255" />
      <Circle cx="60" cy="42" r="6" fill="#B98AE6" />
    </Svg>
  );
}
