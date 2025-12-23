import AsyncStorage from '@react-native-async-storage/async-storage';

const STREAK_KEY = 'STREAK_DATA';

type StreakData = {
  streak: number;
  lastActive: string; // ISO date string
};

/**
 * Gets the current streak and last active date.
 * @returns Object with streak number and last active date (ISO string)
 */
export async function getStreak(): Promise<{ streak: number; lastActive: string | null }> {
  try {
    const jsonValue = await AsyncStorage.getItem(STREAK_KEY);
    if (jsonValue !== null) {
      const data: StreakData = JSON.parse(jsonValue);
      return { streak: data.streak, lastActive: data.lastActive };
    }
    return { streak: 0, lastActive: null };
  } catch (error) {
    console.error('Error getting streak:', error);
    return { streak: 0, lastActive: null };
  }
}

/**
 * Updates the streak based on today's activity.
 * - If last active was yesterday, increment streak
 * - If last active was today, do nothing
 * - If last active was before yesterday, reset to 1
 * - Updates last active to today
 */
export async function updateStreak(): Promise<void> {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const { streak, lastActive } = await getStreak();

    let newStreak = streak;
    if (lastActive === null) {
      // First time
      newStreak = 1;
    } else if (lastActive === today) {
      // Already updated today
      return;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastActive === yesterdayStr) {
        // Consecutive day
        newStreak = streak + 1;
      } else {
        // Break in streak
        newStreak = 1;
      }
    }

    const data: StreakData = { streak: newStreak, lastActive: today };
    await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error updating streak:', error);
  }
}

/**
 * Resets the streak and last active date.
 */
export async function resetStreak(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STREAK_KEY);
  } catch (error) {
    console.error('Error resetting streak:', error);
  }
}
