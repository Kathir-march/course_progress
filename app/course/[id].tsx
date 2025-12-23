import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import ThemedText from '../components/ThemedText';
import ThemedView from '../components/ThemedView';
import { LessonCard } from '../components/ui/lesson-card';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/useColorScheme';
import { calculateProgress } from '../utils/progress';
import { loadCourses, saveCourses, type Course } from '../utils/storage';
import { updateStreak } from '../utils/streak';

export default function CourseDetailScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Course['lessons']>([]);
  const [notes, setNotes] = useState<string>('');
  const [progressPercent, setProgressPercent] = useState<number>(0);

  useEffect(() => {
    loadCourse();
  }, [id]);

  async function loadCourse() {
    try {
      const courses = await loadCourses();
      const foundCourse = courses.find((c) => c.id === id);
      if (foundCourse) {
        setCourse(foundCourse);
        setLessons(foundCourse.lessons);
        setNotes(foundCourse.notes);
        setProgressPercent(calculateProgress(foundCourse.lessons));
      }
    } catch (error) {
      console.error('Failed to load course:', error);
    }
  }

  async function toggleLesson(lessonId: string) {
    if (!course) return;

    const updatedLessons = lessons.map((l) =>
      l.id === lessonId ? { ...l, completed: !l.completed } : l
    );
    const lesson = updatedLessons.find(l => l.id === lessonId);
    if (lesson && lesson.completed && !lessons.find(l => l.id === lessonId)?.completed) {
      await updateStreak();
    }
    setLessons(updatedLessons);

    const newProgress = calculateProgress(updatedLessons);
    setProgressPercent(newProgress);

    // Update course and save
    const updatedCourse = { ...course, lessons: updatedLessons, progress: newProgress };
    try {
      const courses = await loadCourses();
      const updatedCourses = courses.map((c) => (c.id === id ? updatedCourse : c));
      await saveCourses(updatedCourses);
    } catch (error) {
      console.error('Failed to save course:', error);
    }
  }

  if (!course) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title">Course not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="title">{course.name}</ThemedText>
          <ThemedText type="subtitle" style={styles.platform}>
            {course.platform}
          </ThemedText>
          <ThemedText style={styles.progressText}>{progressPercent}% complete</ThemedText>
        </View>

        {/* Progress Section */}
        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Progress</ThemedText>
          <View style={styles.progressRow}>
            <View style={styles.progressBarWrap}>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${progressPercent}%`, backgroundColor: colors.tint },
                  ]}
                />
              </View>
            </View>
          </View>
          <ThemedText style={styles.lessonsText}>
            {lessons.filter((l) => l.completed).length} of {course.totalLessons} lessons completed
          </ThemedText>
        </View>

        {/* Lessons List */}
        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Lessons</ThemedText>
          <FlatList
            data={lessons}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.lessonsList}
            renderItem={({ item }) => (
              <LessonCard
                lesson={item}
                onToggle={() => toggleLesson(item.id)}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            showsVerticalScrollIndicator={false}
          />
        </View>

        {/* Notes Section */}
        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Notes</ThemedText>
          <TextInput
            style={[styles.notesInput, { color: colors.text, borderColor: colors.icon }]}
            placeholder="Add your notes here..."
            placeholderTextColor={colors.icon}
            multiline
            value={notes}
            onChangeText={setNotes}
          />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  platform: { marginTop: 4, color: '#6b7280' },
  progressText: { marginTop: 8, fontSize: 16 },
  progressRow: { marginTop: 12 },
  progressBarWrap: { flex: 1 },
  progressBarTrack: { height: 12, borderRadius: 8, backgroundColor: '#e6e6e6', overflow: 'hidden' },
  progressBarFill: { height: 12, borderRadius: 8 },
  lessonsText: { marginTop: 8 },
  lessonsList: { paddingTop: 8 },
  lessonRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: { width: 40, alignItems: 'center', justifyContent: 'center' },
  lessonMeta: { flex: 1 },
  completedText: { textDecorationLine: 'line-through', opacity: 0.7 },
  notesInput: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
});
