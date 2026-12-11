export interface Level {
  key: string;
  label: string;
  threshold: number;
  description: string;
}

export const LEVELS: readonly Level[] = [
  {
    key: 'idea',
    label: 'Idea 想法',
    threshold: 0,
    description: '找出一个值得解决的问题和目标用户。创业入门分享。',
  },
  {
    key: 'team',
    label: '组建团队',
    threshold: 10,
    description: '找到互补伙伴，明确分工。组队交流。',
  },
  {
    key: 'mvp',
    label: 'MVP 验证',
    threshold: 20,
    description: '做出最小可用产品，收集真实反馈。用户访谈与原型工作坊。',
  },
  {
    key: 'angel',
    label: '天使／种子轮',
    threshold: 30,
    description: '获得早期资金，持续迭代产品。种子项目路演。',
  },
  {
    key: 'pre-a',
    label: 'Pre-A',
    threshold: 40,
    description: '补充资金或积累数据，为 A 轮做准备。导师复盘与融资演练。',
  },
  {
    key: 'a',
    label: 'A 轮',
    threshold: 50,
    description: '验证商业模式与增长路径。商业模式评审。',
  },
  {
    key: 'b',
    label: 'B 轮',
    threshold: 60,
    description: '扩大销售、交付和团队规模。规模化案例交流。',
  },
  {
    key: 'c',
    label: 'C 轮',
    threshold: 70,
    description: '拓展市场或产品线。市场拓展与资源对接。',
  },
  {
    key: 'd',
    label: 'D 轮及以后',
    threshold: 80,
    description: '按需进行后期融资，支持进一步扩张。后期融资案例讨论。',
  },
  {
    key: 'pre-ipo',
    label: '上市准备',
    threshold: 90,
    description: '完善财务与治理，开展审计和尽调。上市准备案例交流。',
  },
  {
    key: 'ipo',
    label: 'IPO 上市',
    threshold: 100,
    description: '首次公开发行并上市。孵化项目成果展示。',
  },
];

export interface LevelProgress {
  level: Level;
  next: Level | null;
  /** XP still needed for the next level, or null when at the top. */
  remaining: number | null;
  /** Progress within the current level band, 0–1 (1 at the top level). */
  ratio: number;
}

export function levelFor(xp: number): LevelProgress {
  const safeXp = Number.isFinite(xp) ? Math.max(0, xp) : 0;
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (safeXp >= LEVELS[i]!.threshold) index = i;
  }

  const level = LEVELS[index]!;
  const next = LEVELS[index + 1] ?? null;
  if (!next) {
    return { level, next: null, remaining: null, ratio: 1 };
  }

  const span = next.threshold - level.threshold;
  const ratio = span <= 0 ? 1 : Math.min(1, (safeXp - level.threshold) / span);
  return { level, next, remaining: next.threshold - safeXp, ratio };
}
