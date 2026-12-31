import { OnlineTestDirectoryItem } from '@/types/onlineTest';

/**
 * Online Tests Directory — Creative Computers
 * IMPORTANT: Never store correct answers, answer keys, passcodes, or private URLs here.
 * Proctored tests open /test/:testId and fetch questions (without answers) from VITE_TEST_API_URL.
 */
export const ONLINE_TESTS: readonly OnlineTestDirectoryItem[] = [
  {
    id: 'creative-aptitude',
    title: 'Creative Computers Aptitude & Technical Test',
    subtitle:
      'Aptitude, English, Python & SQL written assessment followed by a 2-task staff-evaluated communication section.',
    category: 'Aptitude & Technical',
    mode: 'proctored',
    isActive: true,
    durationMinutes: 30,
    questionCount: 18,
  },
];
