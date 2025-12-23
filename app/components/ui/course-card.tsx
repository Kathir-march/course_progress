import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/useColorScheme';
import ThemedText from '../ThemedText';

export type Course = {
  id: string;
  name: string;
  platform: string;
  progress: number; // 0-100
};

interface CourseCardProps {
  course: Course;
  onPress?: () => void;
}

export function CourseCard({ course, onPress }: CourseCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.card, { backgroundColor: colors.background }]}>
      <View style={styles.row}>
        <View style={styles.meta}>
          <ThemedText type="defaultSemiBold">{course.name}</ThemedText>
          <ThemedText type="subtitle" style={styles.platform}>
            {course.platform}
          </ThemedText>
        </View>

        <View style={styles.progressWrap}>
          <ThemedText style={styles.progressText}>{course.progress}%</ThemedText>
          <View style={[styles.track, { backgroundColor: '#e6e6e6' }]}>
            <View style={[styles.fill, { width: `${course.progress}%`, backgroundColor: colors.tint }]} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  meta: {
    flex: 1,
  },
  platform: {
    marginTop: 4,
    color: '#6b7280',
  },
  progressWrap: {
    alignItems: 'flex-end',
  },
  progressText: {
    marginBottom: 4,
    fontSize: 14,
  },
  track: {
    height: 6,
    width: 80,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
});