import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import ThemedText from '../components/ThemedText';
import ThemedView from '../components/ThemedView';
import { PlannerCard } from '../components/ui/planner-card';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/useColorScheme';
import { calculateProgress } from '../utils/progress';
import { loadCourses, saveCourses } from '../utils/storage';
import { updateStreak } from '../utils/streak';

type TodaysLesson = {
  courseId: string;
  lesson: { id: string; title: string; completed: boolean };
  course: { id: string; name: string };
};

export default function PlannerScreen(): JSX.Element {
  const [todaysLessons, setTodaysLessons] = useState<TodaysLesson[]>([]);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    loadTodaysLessons();
  }, []);

  async function loadTodaysLessons() {
    try {
      const courses = await loadCourses();
      const lessons: TodaysLesson[] = [];
      courses.forEach((course) => {
        course.lessons
          .filter((l) => !l.completed)
          .forEach((lesson) => {
            lessons.push({ courseId: course.id, lesson, course: { id: course.id, name: course.name } });
          });
      });
      setTodaysLessons(lessons);
    } catch (error) {
      console.error('Failed to load today\'s lessons:', error);
    }
  }

  async function toggleLesson(item: TodaysLesson) {
    try {
      const courses = await loadCourses();
      const course = courses.find((c) => c.id === item.courseId);
      if (!course) return;

      const updatedLessons = course.lessons.map((l) =>
        l.id === item.lesson.id ? { ...l, completed: !l.completed } : l
      );
      const newProgress = calculateProgress(updatedLessons);
      const updatedCourse = { ...course, lessons: updatedLessons, progress: newProgress };
      const updatedCourses = courses.map((c) => (c.id === item.courseId ? updatedCourse : c));
      await saveCourses(updatedCourses);

      // Update streak if just completed
      if (!item.lesson.completed) {
        await updateStreak();
      }

      // Reload lessons
      loadTodaysLessons();
    } catch (error) {
      console.error('Failed to toggle lesson:', error);
    }
  }

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">{todayLabel}</ThemedText>
        <ThemedText style={styles.subtitle}>Plan for today</ThemedText>
      </View>

      <FlatList
        data={todaysLessons}
        keyExtractor={(item) => `${item.courseId}-${item.lesson.id}`}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <PlannerCard
            lesson={item.lesson}
            course={item.course}
            onToggle={() => toggleLesson(item)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <ThemedText>No lessons planned for today!</ThemedText>
          </View>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16 },
  subtitle: { marginTop: 6 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  checkbox: { width: 40, alignItems: 'center', justifyContent: 'center' },
  taskMeta: { flex: 1 },
  completedText: { textDecorationLine: 'line-through', opacity: 0.7 },
  empty: { padding: 16, alignItems: 'center' },
});
