import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';

import ThemedText from '../components/ThemedText';
import ThemedView from '../components/ThemedView';
import { CourseCard, type Course } from '../components/ui/course-card';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/useColorScheme';
import { loadCourses } from '../utils/storage';

export default function CoursesScreen(): JSX.Element {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    loadCoursesFromStorage();
  }, []);

  async function loadCoursesFromStorage() {
    try {
      const storedCourses = await loadCourses();
      setCourses(storedCourses);
    } catch (error) {
      console.error('Failed to load courses:', error);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">My Courses</ThemedText>
      </View>

      {courses.length === 0 ? (
        <View style={styles.empty}>
          <ThemedText type="subtitle">No courses yet</ThemedText>
          <ThemedText style={styles.emptySub}>Tap the + button to add your first course</ThemedText>
        </View>
      ) : (
        <FlatList
          data={courses}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <CourseCard course={item} onPress={() => router.push(`/course/${item.id}`)} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        activeOpacity={0.9}
        style={[styles.fab, { backgroundColor: colors.tint }]}
        onPress={() => router.push('/add-course')}>
        <MaterialCommunityIcons name="plus" color="#fff" size={24} />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16 },
  list: { paddingHorizontal: 16, paddingBottom: 120 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  emptySub: { marginTop: 8, textAlign: 'center', color: '#6b7280' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 32,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
});
