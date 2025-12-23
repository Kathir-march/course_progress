import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import ThemedText from '../components/ThemedText';
import ThemedView from '../components/ThemedView';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/useColorScheme';
import { loadCourses } from '../utils/storage';

type UserProfile = {
  name: string;
  email: string;
  learningGoalMinutes: number;
  theme: 'light' | 'dark';
};

const USER_KEY = 'USER_PROFILE';

export default function ProfileScreen(): JSX.Element {
  const sysScheme = useColorScheme();
  const colors = Colors[sysScheme ?? 'light'];

  const [profile, setProfile] = useState<UserProfile>({
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    learningGoalMinutes: 60,
    theme: 'light',
  });
  const [totalCourses, setTotalCourses] = useState(0);
  const [completedCourses, setCompletedCourses] = useState(0);

  useEffect(() => {
    loadProfile();
    loadCourseStats();
  }, []);

  async function loadProfile() {
    try {
      const jsonValue = await AsyncStorage.getItem(USER_KEY);
      if (jsonValue !== null) {
        const data: UserProfile = JSON.parse(jsonValue);
        setProfile(data);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  }

  async function saveProfile(newProfile: UserProfile) {
    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(newProfile));
      setProfile(newProfile);
    } catch (error) {
      console.error('Failed to save profile:', error);
    }
  }

  async function loadCourseStats() {
    try {
      const courses = await loadCourses();
      setTotalCourses(courses.length);
      setCompletedCourses(courses.filter((c) => c.progress === 100).length);
    } catch (error) {
      console.error('Failed to load course stats:', error);
    }
  }

  function handleThemeToggle(value: boolean) {
    const newTheme = value ? 'dark' : 'light';
    const newProfile = { ...profile, theme: newTheme };
    saveProfile(newProfile);
  }

  function handleLogout() {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout? This will clear all local data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              router.replace('/');
            } catch (error) {
              console.error('Failed to clear data:', error);
            }
          },
        },
      ]
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileRow}>
          <View style={[styles.avatar, { backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' }]}>
            <ThemedText type="title" style={{ color: '#fff' }}>
              {profile.name.split(' ').map((s) => s[0]).slice(0, 2).join('')}
            </ThemedText>
          </View>

          <View style={styles.meta}>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.icon }]}
              value={profile.name}
              onChangeText={(name) => setProfile({ ...profile, name })}
              onBlur={() => saveProfile(profile)}
              placeholder="Name"
              placeholderTextColor={colors.icon}
            />
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.icon }]}
              value={profile.email}
              onChangeText={(email) => setProfile({ ...profile, email })}
              onBlur={() => saveProfile(profile)}
              placeholder="Email"
              placeholderTextColor={colors.icon}
              keyboardType="email-address"
            />
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.background }]}>
        <ThemedText type="defaultSemiBold">Learning goals</ThemedText>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <ThemedText type="title">{totalCourses}</ThemedText>
            <ThemedText>Total courses</ThemedText>
          </View>
          <View style={styles.stat}>
            <ThemedText type="title">{completedCourses}</ThemedText>
            <ThemedText>Completed</ThemedText>
          </View>
        </View>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.icon, marginTop: 12 }]}
          value={profile.learningGoalMinutes.toString()}
          onChangeText={(text) => {
            const minutes = parseInt(text) || 0;
            setProfile({ ...profile, learningGoalMinutes: minutes });
          }}
          onBlur={() => saveProfile(profile)}
          placeholder="Daily goal (minutes)"
          placeholderTextColor={colors.icon}
          keyboardType="numeric"
        />
      </View>

      <View style={[styles.card, { backgroundColor: colors.background }]}>
        <View style={styles.toggleRow}>
          <ThemedText type="defaultSemiBold">Dark mode</ThemedText>
          <Switch
            value={profile.theme === 'dark'}
            onValueChange={handleThemeToggle}
            thumbColor={profile.theme === 'dark' ? colors.tint : undefined}
          />
        </View>
      </View>

      <Pressable style={[styles.logout, { backgroundColor: 'transparent', borderColor: colors.tint }]} onPress={handleLogout}>
        <ThemedText style={{ color: colors.tint }}>Logout</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16 },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 36, marginRight: 12 },
  meta: { flex: 1 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    fontSize: 16,
  },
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
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  stat: { alignItems: 'center' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logout: {
    marginTop: 24,
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
