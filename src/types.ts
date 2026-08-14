export type DiceType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100';

export type RollMode = 'sum' | 'keep_highest' | 'keep_lowest' | 'drop_lowest' | 'count_successes';

export type ThresholdSystem = 'none' | 'custom';

export type ThresholdOperator = '<=' | '>=' | '=' | '<' | '>' | 'between';
export type ThresholdColor = 'red' | 'yellow' | 'green' | 'blue' | 'purple' | 'gray';

export interface CustomThreshold {
  id: string;
  operator: ThresholdOperator;
  value: number;
  valueMax?: number;
  label: string;
  color: ThresholdColor;
}

export interface DicePool {
  d4: number;
  d6: number;
  d8: number;
  d10: number;
  d12: number;
  d20: number;
  d100: number;
}

export interface RollResultDetail {
  die: DiceType;
  result: number;
  isKept: boolean;
  isMax?: boolean;
  isMin?: boolean;
}

export interface RollGroupConfig {
  id: string;
  name: string;
  pool: DicePool;
  modifier: number;
  mode: RollMode;
  target?: number;
  highlightCrit?: boolean;
  thresholdSystem?: ThresholdSystem;
  customThresholds?: CustomThreshold[];
}

export interface RollGroupResult {
  name: string;
  details: RollResultDetail[];
  modifier: number;
  mode: RollMode;
  target?: number;
  highlightCrit?: boolean;
  thresholdSystem?: ThresholdSystem;
  customThresholds?: CustomThreshold[];
  tierLabel?: string;
  tierColor?: string;
  total: number;
  pool: DicePool;
}

export interface RollHistoryEntry {
  id: string;
  timestamp: number;
  groups: RollGroupResult[];
}

export interface SavedPool {
  id: string;
  name: string;
  groups: RollGroupConfig[];
}
