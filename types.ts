export enum ElementType {
  WOOD = 'WOOD',
  FIRE = 'FIRE',
  EARTH = 'EARTH',
  METAL = 'METAL',
  WATER = 'WATER'
}

export enum Strength {
  STRONG = 'STRONG',
  WEAK = 'WEAK'
}

export type Language = 'en' | 'zh';

export interface FortuneResult {
  stem: string; // e.g., "Jia Wood", "Yi Wood"
  chineseStem: string; // e.g., "甲木", "乙木"
  strength: Strength;
  content: string; // The generated fortune text
  elementType: ElementType;
}

export interface DailyPillars {
  year: string;
  month: string;
  day: string;
}

export const STEM_MAPPING: Record<string, { chinese: string; element: ElementType }> = {
  'Jia': { chinese: '甲', element: ElementType.WOOD },
  'Yi': { chinese: '乙', element: ElementType.WOOD },
  'Bing': { chinese: '丙', element: ElementType.FIRE },
  'Ding': { chinese: '丁', element: ElementType.FIRE },
  'Wu': { chinese: '戊', element: ElementType.EARTH },
  'Ji': { chinese: '己', element: ElementType.EARTH },
  'Geng': { chinese: '庚', element: ElementType.METAL },
  'Xin': { chinese: '辛', element: ElementType.METAL },
  'Ren': { chinese: '壬', element: ElementType.WATER },
  'Gui': { chinese: '癸', element: ElementType.WATER },
};