import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import ThemedText from './components/ThemedText';
import ThemedView from './components/ThemedView';
import { Colors } from './constants/theme';
import { useColorScheme } from './hooks/useColorScheme';
import { loadCourses, saveCourses } from './utils/storage';

type Lesson = {
  id: string;
  title: string;
  completed: boolean;
};

type Course = {
  id: string;
  name: string;
  platform: string;
  progress: number;
  totalLessons: number;
  lessons: Lesson[];
  notes: string;
  targetDate?: string;
  description?: string;
};

export default function AddCourseScreen(): JSX.Element {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [courseName, setCourseName] = useState('');
  const [platform, setPlatform] = useState('');
  const [totalLessons, setTotalLessons] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');

  async function handleSubmit() {
    if (!courseName.trim()) {
      Alert.alert('Error', 'Course name is required');
      return;
    }
    const lessonsNum = parseInt(totalLessons, 10);
    if (isNaN(lessonsNum) || lessonsNum <= 0) {
      Alert.alert('Error', 'Total lessons must be a positive number');
      return;
    }

    // Generate lessons
    const lessons: Lesson[] = [];
    for (let i = 1; i <= lessonsNum; i++) {
      lessons.push({
        id: `l${i}`,
        title: `Lesson ${i}`,
        completed: false,
      });
    }

    const newCourse: Course = {
      id: Date.now().toString(),
      name: courseName.trim(),
      platform: platform.trim(),
      progress: 0,
      totalLessons: lessonsNum,
      lessons,
      notes: '',
      targetDate: targetDate.trim() || undefined,
      description: description.trim() || undefined,
    };

    try {
      // Load existing courses
      const existingCourses = await loadCourses();
      // Append new course
      const updatedCourses = [...existingCourses, newCourse];
      // Save updated list
      await saveCourses(updatedCourses);
      // Navigate back to courses
      router.push('/(tabs)/courses');
    } catch (error) {
      console.error('Error saving course:', error);
      Alert.alert('Error', 'Failed to save course. Please try again.');
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ThemedText type="title" style={styles.header}>
          Add New Course
        </ThemedText>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Course Name *</ThemedText>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.icon }]}
            placeholder="Enter course name"
            placeholderTextColor={colors.icon}
            value={courseName}
            onChangeText={setCourseName}
          />

          <ThemedText type="defaultSemiBold" style={styles.label}>Platform</ThemedText>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.icon }]}
            placeholder="e.g., Udemy, Coursera"
            placeholderTextColor={colors.icon}
            value={platform}
            onChangeText={setPlatform}
          />

          <ThemedText type="defaultSemiBold" style={styles.label}>Total Lessons *</ThemedText>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.icon }]}
            placeholder="e.g., 20"
            placeholderTextColor={colors.icon}
            keyboardType="numeric"
            value={totalLessons}
            onChangeText={setTotalLessons}
          />

          <ThemedText type="defaultSemiBold" style={styles.label}>Target Completion Date</ThemedText>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.icon }]}
            placeholder="e.g., 2025-12-31"
            placeholderTextColor={colors.icon}
            value={targetDate}
            onChangeText={setTargetDate}
          />

          <ThemedText type="defaultSemiBold" style={styles.label}>Description (Optional)</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea, { color: colors.text, borderColor: colors.icon }]}
            placeholder="Add a description..."
            placeholderTextColor={colors.icon}
            multiline
            value={description}
            onChangeText={setDescription}
          />
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          style={[styles.button, { backgroundColor: colors.tint }]}
          onPress={handleSubmit}>
          <ThemedText style={styles.buttonText}>Add Course</ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  header: { marginBottom: 16 },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  label: { marginTop: 12, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
