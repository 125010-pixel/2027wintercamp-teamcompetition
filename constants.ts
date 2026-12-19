import { Team } from './types';

export const TEAMS: Team[] = [
  { id: 1, name: "チーム①", players: ["下田", "坂内", "池田", "川上", "時", "趙"] },
  { id: 2, name: "チーム②", players: ["小畑", "龍口", "熱田", "小沢", "市木", "島"] },
  { id: 3, name: "チーム③", players: ["秀村", "髙部", "辻井", "大無田", "小泉", "奥田"] },
  { id: 4, name: "チーム④", players: ["大庭", "山崎", "岩間", "豊川", "小池", "井上"] }
];

// 4チーム総当たり3回戦
export const ROUND_CONFIGS = [
  { round: 1, pairings: [[1, 2], [3, 4]] },
  { round: 2, pairings: [[1, 3], [2, 4]] },
  { round: 3, pairings: [[1, 4], [2, 3]] }
];

export const SLOTS: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
export const SUBSTITUTE_KEYS = ['substitute1', 'substitute2'] as const;
export const PASSWORD_REPORT = "maki";
