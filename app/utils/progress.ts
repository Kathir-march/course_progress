export type Lesson = {
  id: string;
  title: string;
  completed: boolean;
};

/**
 * Calculates the progress percentage based on completed lessons.
 * @param lessons - Array of lessons with completed status
 * @returns Progress percentage (0-100), rounded to nearest whole number
 */
export function calculateProgress(lessons: Lesson[]): number {
  if (lessons.length === 0) {
    return 0;
  }
  const completedCount = lessons.filter((lesson) => lesson.completed).length;
  const progress = (completedCount / lessons.length) * 100;
  return Math.round(progress);
}

/**
 * Returns the number of completed lessons.
 * @param lessons - Array of lessons with completed status
 * @returns Number of completed lessons
 */
export function getCompletedCount(lessons: Lesson[]): number {
  return lessons.filter((lesson) => lesson.completed).length;
}
