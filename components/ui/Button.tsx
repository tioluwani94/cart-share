import { BlurView } from "expo-blur";
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import { useMemo } from "react";
import { ActivityIndicator, Platform, Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useReducedMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { cn } from "@/lib/cn";
import { getButtonLayout, type ButtonSize } from "@/lib/buttonLayout";
import {
  getButtonMaterial,
  type ButtonVariant,
} from "@/lib/buttonMaterial";
import { useIsInEntranceFade } from "./EntranceFade";
import { useIsOnGlassSurface } from "./GlassSurfaceContext";
import { useReduceTransparency } from "./useReduceTransparency";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const PRESS_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  iconOnly?: boolean;
  onPress?: () => void;
  className?: string;
  textClassName?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  forceSolid?: boolean;
}

const sizeTextStyles: Record<ButtonSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  iconOnly = false,
  onPress,
  className,
  textClassName,
  accessibilityLabel,
  accessibilityHint,
  forceSolid: forceSolidProp = false,
}: ButtonProps) {
  const reduceMotion = useReducedMotion();
  const reduceTransparency = useReduceTransparency();
  const onGlassSurface = useIsOnGlassSurface();
  const inEntranceFade = useIsInEntranceFade();
  // Content fading in starts at opacity 0, and iOS 26 can leave glass created
  // there blank until the app is backgrounded, hiding a white label. Actions
  // inside an EntranceFade keep their opaque fill.
  const forceSolid = forceSolidProp || inEntranceFade;
  const nativeGlassAvailable =
    Platform.OS === "ios" &&
    !reduceTransparency &&
    isLiquidGlassAvailable() &&
    isGlassEffectAPIAvailable();
  const isDisabled = disabled || loading;
  const scale = useSharedValue(1);
  const pressOverlayOpacity = useSharedValue(0);
  const layout = useMemo(
    () => getButtonLayout({ size, iconOnly }),
    [iconOnly, size],
  );
  const material = useMemo(
    () =>
      getButtonMaterial({
        variant,
        reduceTransparency: reduceTransparency || Platform.OS !== "ios",
        onGlassSurface,
        nativeGlassAvailable,
        // iOS 26 can leave a glass layer blank when it is created inside an
        // entering fade, as Enter total's disabled Continue was on a cold
        // open, until the app is backgrounded. An action that cannot be used
        // keeps its opaque fill; glass mounts once the action is available,
        // unless it is inside an EntranceFade.
        forceSolid: forceSolid || (isDisabled && nativeGlassAvailable),
      }),
    [
      forceSolid,
      isDisabled,
      nativeGlassAvailable,
      onGlassSurface,
      reduceTransparency,
      variant,
    ],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));
  const animatedPressOverlayStyle = useAnimatedStyle(() => ({
    opacity: pressOverlayOpacity.get(),
  }));

  const handlePressIn = () => {
    pressOverlayOpacity.set(
      withTiming(1, { duration: 80, easing: PRESS_EASE_OUT }),
    );
    if (!reduceMotion) {
      scale.set(
        withSpring(0.97, {
          damping: 28,
          stiffness: 520,
          mass: 0.7,
          overshootClamping: true,
          energyThreshold: 6e-9,
        }),
      );
    }
  };

  const handlePressOut = () => {
    pressOverlayOpacity.set(
      withTiming(0, { duration: 120, easing: PRESS_EASE_OUT }),
    );
    scale.set(
      reduceMotion
        ? 1
        : withSpring(1, {
            damping: 28,
            stiffness: 520,
            mass: 0.7,
            overshootClamping: true,
            energyThreshold: 6e-9,
          }),
    );
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      pressRetentionOffset={16}
      style={[animatedStyle, layout.fixedStyle]}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      className={cn(
        "relative flex-row items-center justify-center overflow-hidden rounded-full",
        material.containerClassName,
        layout.containerClassName,
        className,
      )}
    >
      {material.nativeGlass ? (
        <GlassView
          pointerEvents="none"
          glassEffectStyle={material.nativeGlass.effect}
          tintColor={material.nativeGlass.tintColor}
          isInteractive={false}
          colorScheme="light"
          style={{ position: "absolute", inset: 0, borderRadius: 999 }}
        />
      ) : material.blurIntensity > 0 ? (
        <BlurView
          pointerEvents="none"
          tint={material.blurTint}
          intensity={material.blurIntensity}
          style={{ position: "absolute", inset: 0 }}
        />
      ) : null}
      {material.highlightColor !== "transparent" ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: material.highlightColor,
          }}
        />
      ) : null}
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(26, 25, 23, 0.1)",
          },
          animatedPressOverlayStyle,
        ]}
      />
      {loading ? (
        <ActivityIndicator
          color={material.spinnerColor}
          size="small"
        />
      ) : typeof children === "string" ? (
        <Text
          style={{ fontFamily: "Nunito_800ExtraBold" }}
          className={cn(
            material.textClassName,
            sizeTextStyles[size],
            textClassName,
          )}
        >
          {children}
        </Text>
      ) : (
        children
      )}
      {isDisabled ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(250, 250, 250, 0.52)",
          }}
        />
      ) : null}
    </AnimatedPressable>
  );
}
