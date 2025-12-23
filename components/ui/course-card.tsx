import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export type Course = {
  id: string;
  name: string;
  platform: string;
  progress: number; // 0-100
};

export function CourseCard({ course, onPress }: { course: Course; onPress?: () => void }) {
  const backgroundColor = useThemeColor({}, 'card') ?? useThemeColor({}, 'background');
  const trackColor = useThemeColor({}, 'secondary') ?? '#e6e6e6';
  const fillColor = useThemeColor({}, 'tint') ?? '#0a7ea4';

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.card, { backgroundColor }]}>
      <View style={styles.row}>
        <View style={styles.meta}>
          <ThemedText type="defaultSemiBold">{course.name}</ThemedText>
          <ThemedText type="subtitle" style={styles.platform}>
            {course.platform}
          </ThemedText>
        </View>

        <View style={styles.progressWrap}>
          <ThemedText style={styles.progressText}>{course.progress}%</ThemedText>
          <View style={[styles.track, { backgroundColor: trackColor }]}>
            <View style={[styles.fill, { width: `${course.progress}%`, backgroundColor: fillColor }]} />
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
    fontSize: 13,
  },
  progressWrap: {
    width: 120,
    marginLeft: 12,
    alignItems: 'flex-end',
  },
  progressText: {
    fontSize: 14,
    marginBottom: 6,
  },
  track: {
    width: '100%',
    height: 8,
    borderRadius: 6,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 6,
  },
});
