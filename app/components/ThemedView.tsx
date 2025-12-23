import React from 'react';
import { View, ViewProps, useColorScheme } from 'react-native';

import { Colors } from '../constants/theme';

interface ThemedViewProps extends ViewProps {
  children: React.ReactNode;
}

export default function ThemedView({ children, style, ...props }: ThemedViewProps): JSX.Element {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={[{ backgroundColor: colors.background }, style]} {...props}>
      {children}
    </View>
  );
}
