import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

import ThemedText from '../components/ThemedText';
import ThemedView from '../components/ThemedView';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/useColorScheme';
import { loadCourses } from '../utils/storage';

type WeeklyData = { day: string; lessons: number };
type CourseData = { id: string; name: string; completion: number };

export default function AnalyticsScreen(): JSX.Element {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [courseSummary, setCourseSummary] = useState({ completed: 0, ongoing: 0 });
  const [courseData, setCourseData] = useState<CourseData[]>([]);
  const [totalLessons, setTotalLessons] = useState(0);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    try {
      const courses = await loadCourses();

      // Mock weekly lessons data (replace with real tracking later)
      const mockWeekly: WeeklyData[] = [
        { day: 'Mon', lessons: 2 },
        { day: 'Tue', lessons: 3 },
        { day: 'Wed', lessons: 1 },
        { day: 'Thu', lessons: 4 },
        { day: 'Fri', lessons: 2 },
        { day: 'Sat', lessons: 5 },
        { day: 'Sun', lessons: 3 },
      ];
      setWeeklyData(mockWeekly);

      // Course completion summary
      const completedCourses = courses.filter((c) => c.progress === 100).length;
      const ongoingCourses = courses.length - completedCourses;
      setCourseSummary({ completed: completedCourses, ongoing: ongoingCourses });

      // Course data for list
      const coursesList = courses.map((c) => ({
        id: c.id,
        name: c.name,
        completion: c.progress,
      }));
      setCourseData(coursesList);

      // Total lessons completed
      const totalCompleted = courses.reduce(
        (sum, c) => sum + c.lessons.filter((l) => l.completed).length,
        0
      );
      setTotalLessons(totalCompleted);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  }

  const screenWidth = Dimensions.get('window').width;
  const chartConfig = {
    backgroundColor: colors.background,
    backgroundGradientFrom: colors.background,
    backgroundGradientTo: colors.background,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
    labelColor: (opacity = 1) => colors.text,
    style: {
      borderRadius: 16,
    },
  };

  const pieData = [
    {
      name: 'Completed',
      population: courseSummary.completed,
      color: colors.tint,
      legendFontColor: colors.text,
      legendFontSize: 15,
    },
    {
      name: 'Ongoing',
      population: courseSummary.ongoing,
      color: colors.icon,
      legendFontColor: colors.text,
      legendFontSize: 15,
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ThemedText type="title">Analytics</ThemedText>
          <ThemedText style={styles.subtitle}>Weekly learning overview</ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Total Lessons Completed</ThemedText>
          <ThemedText type="title">{totalLessons}</ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Weekly Progress</ThemedText>
          <BarChart
            data={{
              labels: weeklyData.map((d) => d.day),
              datasets: [{ data: weeklyData.map((d) => d.lessons) }],
            }}
            width={screenWidth - 32}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            showValuesOnTopOfBars
          />
        </View>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Course Completion Summary</ThemedText>
          <PieChart
            data={pieData}
            width={screenWidth - 32}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Course Progress</ThemedText>
          {courseData.map((item) => (
            <View key={item.id} style={styles.courseRow}>
              <View style={styles.courseMeta}>
                <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
                <ThemedText style={styles.courseSub}>{item.completion}% complete</ThemedText>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  header: { padding: 16 },
  subtitle: { marginTop: 6 },
  card: {
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  courseRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  courseMeta: { flex: 1, paddingRight: 12 },
  courseSub: { marginTop: 4, color: '#6b7280' },
});
