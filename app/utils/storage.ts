import AsyncStorage from '@react-native-async-storage/async-storage';

export type Lesson = {
  id: string;
  title: string;
  completed: boolean;
};

export type Course = {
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

const COURSES_KEY = 'COURSES_DATA';

export async function saveCourses(courses: Course[]): Promise<void> {
  try {
    const jsonValue = JSON.stringify(courses);
    await AsyncStorage.setItem(COURSES_KEY, jsonValue);
  } catch (error) {
    console.error('Error saving courses:', error);
    throw error;
  }
}

export async function loadCourses(): Promise<Course[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(COURSES_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    return [];
  } catch (error) {
    console.error('Error loading courses:', error);
    return [];
  }
}

export async function clearCourses(): Promise<void> {
  try {
    await AsyncStorage.removeItem(COURSES_KEY);
  } catch (error) {
    console.error('Error clearing courses:', error);
    throw error;
  }
}
