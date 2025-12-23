import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/useColorScheme';
import ThemedText from '../ThemedText';

export type Lesson = {
  id: string;
  title: string;
  completed: boolean;
};

export type Course = {
  id: string;
  name: string;
};

interface PlannerCardProps {
  lesson: Lesson;
  course: Course;
  onToggle: () => void;
}

export function PlannerCard({ lesson, course, onToggle }: PlannerCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={[styles.card, { backgroundColor: colors.background }]}>
      <TouchableOpacity onPress={onToggle} style={styles.checkbox}>
        <MaterialCommunityIcons
          name={lesson.completed ? 'checkbox-marked' : 'checkbox-blank-outline'}
          size={22}
          color={lesson.completed ? colors.tint : colors.icon}
        />
      </TouchableOpacity>
      <View style={styles.meta}>
        <ThemedText type={lesson.completed ? 'defaultSemiBold' : 'default'} style={lesson.completed ? styles.completedText : undefined}>
          {course.name}: {lesson.title}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginVertical: 4,
  },
  checkbox: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
});