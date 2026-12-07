import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

import type { Level } from '../api/types';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface LevelMeta {
  level: Level;
  name: string;
  english: string;
  description: string;
  points: number;
  questionCount: number;
  color: string;
  softColor: string;
  icon: IconName;
}

export const LEVELS: Record<Level, LevelMeta> = {
  1: {
    level: 1,
    name: 'Başlangıç',
    english: 'Beginner',
    description: 'Verb To Be, Simple Present, Articles, Pronouns ve günlük kelimeler.',
    points: 10,
    questionCount: 15,
    color: '#16A34A',
    softColor: '#DCFCE7',
    icon: 'leaf-outline',
  },
  2: {
    level: 2,
    name: 'Orta',
    english: 'Intermediate',
    description: 'Simple Past, Present Perfect, Comparatives, Modals ve iş/seyahat kelimeleri.',
    points: 15,
    questionCount: 15,
    color: '#F59E0B',
    softColor: '#FEF3C7',
    icon: 'trending-up-outline',
  },
  3: {
    level: 3,
    name: 'İleri',
    english: 'Advanced',
    description: 'Conditionals, Passive Voice, Relative Clauses ve akademik/deyimsel ifadeler.',
    points: 20,
    questionCount: 10,
    color: '#DC2626',
    softColor: '#FEE2E2',
    icon: 'rocket-outline',
  },
};

export const LEVEL_LIST: LevelMeta[] = [LEVELS[1], LEVELS[2], LEVELS[3]];
