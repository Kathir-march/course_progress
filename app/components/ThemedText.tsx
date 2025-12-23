import React from 'react';
import { Text, TextProps, useColorScheme } from 'react-native';

import { Colors } from '../constants/theme';

interface ThemedTextProps extends TextProps {
  children: React.ReactNode;
}

export default function ThemedText({ children, style, ...props }: ThemedTextProps): JSX.Element {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <Text style={[{ color: colors.text }, style]} {...props}>
      {children}
    </Text>
  );
}