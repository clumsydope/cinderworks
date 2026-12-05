export type TabId = 'machine' | 'refinery' | 'armory' | 'expedition';

export type ResourceId =
  | 'heat'
  | 'tank'
  | 'station'
  | 'fluid'
  | 'alloy'
  | 'coolant'
  | 'flux'
  | 'catalyst';

export type RareResourceId =
  | 'emberShard'
  | 'aetherRelic'
  | 'voidCore'
  | 'starIngot';

export type RareStructureId =
  | 'stationLimitBreaker'
  | 'thermalConduit'
  | 'aetherCrucible'
  | 'voidResonator'
  | 'apexQuarters'
  | 'relicAnvil';

export type GearSlotId = 'weapon' | 'armor' | 'module';

export type LogCategory = 'story' | 'combat' | 'forge';

export type LogImportance = 'important' | 'normal';

export interface ResourceCost {
  resource: ResourceId;
  amount: number;
}

export interface RareCost {
  rare: RareResourceId;
  amount: number;
}

export interface ResourceLineState {
  amount: number;
  maxCapacity: number;
  unlocked: boolean;
  speedLevel: number;
  capacityLevel: number;
  workerLineCap: number;
  workerLineLevel: number;
  efficiencyLevel: number;
  assignedWorkers: number;
  automationEnabled: boolean;
  manualInProgress: boolean;
  manualProgressMs: number;
  autoInProgress: boolean;
  autoProgress: number; // fractional progress [0..1)
}

export interface RareStructureState {
  level: number;
}

export interface GearLevels {
  weapon: number;
  armor: number;
  module: number;
}

export interface EnemyDefinition {
  id: string;
  name: string;
  role: 'skirmisher' | 'sentinel' | 'boss';
  maxHp: number;
  attack: number;
  attackIntervalMs: number;
  flavor: string;
  silhouette: 'hound' | 'scavenger' | 'golem' | 'wraith' | 'knight' | 'titan';
  lootTable: Array<{
    rare: RareResourceId;
    min: number;
    max: number;
    chance: number;
  }>;
  bonusResources?: Array<{
    resource: ResourceId;
    amount: number;
  }>;
}

export interface SectorDefinition {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  dangerLabel: string;
  recommendedPower: number;
  encountersBeforeBoss: number;
  entryNarrative: string;
  clearNarrative: string;
  enemies: EnemyDefinition[];
  boss: EnemyDefinition;
}

export interface ActiveCombatState {
  active: boolean;
  sectorId: string;
  encounterIndex: number; // 0..encountersBeforeBoss (last is boss)
  enemyId: string;
  enemyName: string;
  enemyRole: 'skirmisher' | 'sentinel' | 'boss';
  enemySilhouette: EnemyDefinition['silhouette'];
  enemyHp: number;
  enemyMaxHp: number;
  enemyAttack: number;
  enemyAttackIntervalMs: number;
  enemyAttackTimerMs: number;
  playerHp: number;
  playerMaxHp: number;
  playerAttackTimerMs: number;
  overdriveCharge: number; // 0..100
  guardActive: boolean;
  stunTimerMs: number;
  autoAdvance: boolean;
  lastPlayerHitAt: number;
  lastEnemyHitAt: number;
  lastHitCritical: boolean;
  lastDamageDealt: number;
  lastDamageTaken: number;
}

export interface StoryLogEntry {
  id: string;
  timestamp: string;
  category: LogCategory;
  importance: LogImportance;
  title?: string;
  message: string;
}

export interface GameState {
  resources: Record<ResourceId, ResourceLineState>;
  rareResources: Record<RareResourceId, number>;
  discoveredResources: Record<ResourceId, boolean>;
  discoveredRareResources: Record<RareResourceId, boolean>;
  expandedUpgrades: Record<ResourceId, boolean>;
  rareStructures: Record<RareStructureId, RareStructureState>;
  workers: {
    total: number;
    capacity: number;
    capacityLevel: number;
    trainingInProgress: boolean;
    trainingElapsedMs: number;
    trainingDurationMs: number;
  };
  gear: GearLevels;
  rations: number;
  unlockedTabs: {
    machine: boolean;
    refinery: boolean;
    armory: boolean;
    expedition: boolean;
  };
  combat: ActiveCombatState;
  sectorsCleared: string[];
  totalBattlesWon: number;
  milestonesTriggered: string[];
  logs: StoryLogEntry[];
  dialogQueue: StoryLogEntry[];
  lastNormalLogAt: number;
  soundMuted: boolean;
}
