import React from 'react';
import { requireNativeViewManager } from 'expo-modules-core';
import { type ColorValue, type ViewProps, Platform, processColor } from 'react-native';

export type CustomSymbolViewProps = {
  name: string;
  type?: 'monochrome' | 'hierarchical' | 'palette' | 'multicolor';
  scale?: 'default' | 'unspecified' | 'small' | 'medium' | 'large';
  weight?: 'unspecified' | 'ultraLight' | 'thin' | 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'heavy' | 'black';
  tintColor?: ColorValue;
  colors?: ColorValue[];
  resizeMode?: 'scaleToFill' | 'scaleAspectFit' | 'scaleAspectFill' | 'center';
  size?: number;
} & ViewProps;

interface NativeProps extends ViewProps {
  name: string;
  type?: string;
  scale?: string;
  weight?: string;
  tintColor?: ReturnType<typeof processColor>;
  colors?: ReturnType<typeof processColor>[];
  resizeMode?: string;
}

const NativeView: React.ComponentType<NativeProps> | null =
  Platform.OS === 'ios' ? requireNativeViewManager('CustomSymbolView') : null;

export function CustomSymbolView({
  name,
  type = 'monochrome',
  scale,
  weight,
  tintColor,
  colors,
  resizeMode = 'scaleAspectFit',
  size = 24,
  style,
  ...rest
}: CustomSymbolViewProps) {
  if (!NativeView || Platform.OS !== 'ios') {
    return null;
  }

  return (
    <NativeView
      name={name}
      type={type}
      scale={scale}
      weight={weight}
      tintColor={tintColor ? processColor(tintColor) : undefined}
      colors={colors?.map((c) => processColor(c))}
      resizeMode={resizeMode}
      style={[{ width: size, height: size }, style]}
      {...rest}
    />
  );
}
