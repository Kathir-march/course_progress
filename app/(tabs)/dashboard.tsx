import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import ThemedText from '../components/ThemedText';
import ThemedView from '../components/ThemedView';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/useColorScheme';
import { loadCourses } from '../utils/storage';
import { getStreak } from '../utils/streak';

type DashboardData = {
  userName: string;
  overallProgress: number; // 0-100
  totalCourses: number;
  completedCourses: number;
  ongoingCourses: number;
  streakDays: number;
  todaysGoalMinutes: number;
};

export default function DashboardScreen(): JSX.Element {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [dashboardData, setDashboardData] = useState<DashboardData>({
    userName: 'Alex',
    overallProgress: 0,
    totalCourses: 0,
    completedCourses: 0,
    ongoingCourses: 0,
    streakDays: 12,
    todaysGoalMinutes: 60,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  async function loadDashboardData() {
    try {
      const courses = await loadCourses();
      const totalCourses = courses.length;
      const completedCourses = courses.filter((c) => c.progress === 100).length;
      const ongoingCourses = totalCourses - completedCourses;
      const overallProgress = totalCourses > 0
        ? Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / totalCourses)
        : 0;

      const { streak } = await getStreak();

      setDashboardData((prev) => ({
        ...prev,
        overallProgress,
        totalCourses,
        completedCourses,
        ongoingCourses,
        streakDays: streak,
      }));
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ThemedText type="title" style={styles.welcome}>
          Welcome back, {dashboardData.userName} 👋
        </ThemedText>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Overall progress</ThemedText>
          <View style={styles.progressRow}>
            <ThemedText type="title" style={styles.progressPercent}>
              {dashboardData.overallProgress}%
            </ThemedText>
            <View style={styles.progressBarWrap}>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${dashboardData.overallProgress}%`, backgroundColor: colors.tint },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.background }]}>
            <ThemedText type="defaultSemiBold">Total</ThemedText>
            <ThemedText type="title">{dashboardData.totalCourses}</ThemedText>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.background }]}>
            <ThemedText type="defaultSemiBold">Completed</ThemedText>
            <ThemedText type="title">{dashboardData.completedCourses}</ThemedText>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.background }]}>
            <ThemedText type="defaultSemiBold">Ongoing</ThemedText>
            <ThemedText type="title">{dashboardData.ongoingCourses}</ThemedText>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Daily learning streak</ThemedText>
          <ThemedText type="title">
            {dashboardData.streakDays === 0 ? 'Start your streak!' : `🔥 ${dashboardData.streakDays} day streak`}
          </ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <ThemedText type="defaultSemiBold">Today's study goal</ThemedText>
          <ThemedText>{dashboardData.todaysGoalMinutes} minutes</ThemedText>
        </View>

      </ScrollView>
    </ThemedView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  welcome: { marginBottom: 16 },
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
  progressRow: { marginTop: 12, flexDirection: 'row', alignItems: 'center' },
  progressPercent: { width: 64 },
  progressBarWrap: { flex: 1 },
  progressBarTrack: { height: 12, borderRadius: 8, backgroundColor: '#e6e6e6', overflow: 'hidden' },
  progressBarFill: { height: 12, borderRadius: 8 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
  statCard: { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center' },
});
