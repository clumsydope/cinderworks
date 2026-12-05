import type {
  GearSlotId,
  RareResourceId,
  RareStructureId,
  ResourceCost,
  ResourceId,
  SectorDefinition,
} from '../types/game';

export interface ResourceDefinition {
  id: ResourceId;
  page: 'machine' | 'refinery';
  name: string;
  subtitle: string;
  accentHex: string;
  barClass: string;
  buttonClass: string;
  hotkey?: string;
  baseTimeMs: number;
  initialCapacity: number;
  generationCosts: ResourceCost[];
  capacityLockedByRare?: RareStructureId;
  speedUpgradeResource: ResourceId;
  speedUpgradeBaseCost: number;
  speedUpgradeScale: number;
  capacityUpgradeResource?: ResourceId;
  capacityUpgradeBaseCost?: number;
  capacityUpgradeScale?: number;
  capacityMultiplier?: number;
  efficiencyUpgradeResource: ResourceId;
  efficiencyUpgradeBaseCost: number;
}

export const RESOURCE_DEFS: Record<ResourceId, ResourceDefinition> = {
  heat: {
    id: 'heat',
    page: 'machine',
    name: 'Heat',
    subtitle: 'Raw thermal output drawn from the furnace core.',
    accentHex: '#ef4444',
    barClass: 'bg-red-500',
    buttonClass: 'bg-red-600 hover:bg-red-500 border-red-500/50',
    hotkey: 'Space',
    baseTimeMs: 2500,
    initialCapacity: 10,
    generationCosts: [],
    speedUpgradeResource: 'heat',
    speedUpgradeBaseCost: 2,
    speedUpgradeScale: 1.24,
    capacityUpgradeResource: 'tank',
    capacityUpgradeBaseCost: 4,
    capacityUpgradeScale: 1.38,
    capacityMultiplier: 1.45,
    efficiencyUpgradeResource: 'fluid',
    efficiencyUpgradeBaseCost: 6,
  },
  tank: {
    id: 'tank',
    page: 'machine',
    name: 'Tank',
    subtitle: 'Pressurized containment vessels forged from raw heat.',
    accentHex: '#3b82f6',
    barClass: 'bg-blue-500',
    buttonClass: 'bg-blue-600 hover:bg-blue-500 border-blue-500/50',
    hotkey: 'T',
    baseTimeMs: 4800,
    initialCapacity: 10,
    generationCosts: [{ resource: 'heat', amount: 10 }],
    speedUpgradeResource: 'heat',
    speedUpgradeBaseCost: 8,
    speedUpgradeScale: 1.28,
    capacityUpgradeResource: 'tank',
    capacityUpgradeBaseCost: 5,
    capacityUpgradeScale: 1.45,
    capacityMultiplier: 1.65,
    efficiencyUpgradeResource: 'fluid',
    efficiencyUpgradeBaseCost: 8,
  },
  station: {
    id: 'station',
    page: 'machine',
    name: 'Station',
    subtitle: 'Heavy assembly rigs that expand worker capacity lines.',
    accentHex: '#8b5cf6',
    barClass: 'bg-violet-500',
    buttonClass: 'bg-violet-600 hover:bg-violet-500 border-violet-500/50',
    hotkey: 'S',
    baseTimeMs: 8500,
    initialCapacity: 5,
    generationCosts: [{ resource: 'heat', amount: 22 }],
    capacityLockedByRare: 'stationLimitBreaker',
    speedUpgradeResource: 'heat',
    speedUpgradeBaseCost: 14,
    speedUpgradeScale: 1.32,
    efficiencyUpgradeResource: 'fluid',
    efficiencyUpgradeBaseCost: 10,
  },
  fluid: {
    id: 'fluid',
    page: 'machine',
    name: 'Fluid',
    subtitle: 'Conductive lubricant that boosts worker transfer rates.',
    accentHex: '#14b8a6',
    barClass: 'bg-teal-500',
    buttonClass: 'bg-teal-600 hover:bg-teal-500 border-teal-500/50',
    hotkey: 'F',
    baseTimeMs: 9500,
    initialCapacity: 18,
    generationCosts: [{ resource: 'heat', amount: 18 }],
    speedUpgradeResource: 'station',
    speedUpgradeBaseCost: 1,
    speedUpgradeScale: 1.45,
    capacityUpgradeResource: 'tank',
    capacityUpgradeBaseCost: 12,
    capacityUpgradeScale: 1.4,
    capacityMultiplier: 1.5,
    efficiencyUpgradeResource: 'fluid',
    efficiencyUpgradeBaseCost: 10,
  },
  alloy: {
    id: 'alloy',
    page: 'refinery',
    name: 'Scrap Alloy',
    subtitle: 'Dense furnace-cast plating required for weapons and armor.',
    accentHex: '#f59e0b',
    barClass: 'bg-amber-500',
    buttonClass: 'bg-amber-600 hover:bg-amber-500 border-amber-500/50',
    baseTimeMs: 6000,
    initialCapacity: 20,
    generationCosts: [
      { resource: 'heat', amount: 25 },
      { resource: 'tank', amount: 1 },
    ],
    speedUpgradeResource: 'heat',
    speedUpgradeBaseCost: 35,
    speedUpgradeScale: 1.28,
    capacityUpgradeResource: 'tank',
    capacityUpgradeBaseCost: 8,
    capacityUpgradeScale: 1.42,
    capacityMultiplier: 1.6,
    efficiencyUpgradeResource: 'coolant',
    efficiencyUpgradeBaseCost: 4,
  },
  coolant: {
    id: 'coolant',
    page: 'refinery',
    name: 'Coolant Gel',
    subtitle: 'Stabilized thermal suspension for armor and field rations.',
    accentHex: '#06b6d4',
    barClass: 'bg-cyan-500',
    buttonClass: 'bg-cyan-600 hover:bg-cyan-500 border-cyan-500/50',
    baseTimeMs: 7000,
    initialCapacity: 18,
    generationCosts: [
      { resource: 'heat', amount: 20 },
      { resource: 'fluid', amount: 2 },
    ],
    speedUpgradeResource: 'fluid',
    speedUpgradeBaseCost: 6,
    speedUpgradeScale: 1.32,
    capacityUpgradeResource: 'alloy',
    capacityUpgradeBaseCost: 6,
    capacityUpgradeScale: 1.4,
    capacityMultiplier: 1.55,
    efficiencyUpgradeResource: 'coolant',
    efficiencyUpgradeBaseCost: 6,
  },
  flux: {
    id: 'flux',
    page: 'refinery',
    name: 'Flux Core',
    subtitle: 'High-energy capacitor cells for advanced combat modules.',
    accentHex: '#ec4899',
    barClass: 'bg-pink-500',
    buttonClass: 'bg-pink-600 hover:bg-pink-500 border-pink-500/50',
    baseTimeMs: 9500,
    initialCapacity: 10,
    generationCosts: [
      { resource: 'alloy', amount: 3 },
      { resource: 'fluid', amount: 2 },
      { resource: 'station', amount: 1 },
    ],
    speedUpgradeResource: 'alloy',
    speedUpgradeBaseCost: 8,
    speedUpgradeScale: 1.35,
    capacityUpgradeResource: 'coolant',
    capacityUpgradeBaseCost: 6,
    capacityUpgradeScale: 1.45,
    capacityMultiplier: 1.5,
    efficiencyUpgradeResource: 'coolant',
    efficiencyUpgradeBaseCost: 8,
  },
  catalyst: {
    id: 'catalyst',
    page: 'refinery',
    name: 'Aether Catalyst',
    subtitle: 'Volatile reagent used to refine masterwork expedition gear.',
    accentHex: '#eab308',
    barClass: 'bg-yellow-500',
    buttonClass: 'bg-yellow-600 hover:bg-yellow-500 border-yellow-500/50',
    baseTimeMs: 11500,
    initialCapacity: 8,
    generationCosts: [
      { resource: 'flux', amount: 2 },
      { resource: 'coolant', amount: 3 },
    ],
    speedUpgradeResource: 'flux',
    speedUpgradeBaseCost: 4,
    speedUpgradeScale: 1.4,
    capacityUpgradeResource: 'flux',
    capacityUpgradeBaseCost: 5,
    capacityUpgradeScale: 1.45,
    capacityMultiplier: 1.5,
    efficiencyUpgradeResource: 'catalyst',
    efficiencyUpgradeBaseCost: 3,
  },
};

export interface RareResourceDefinition {
  id: RareResourceId;
  name: string;
  shortName: string;
  origin: string;
  colorClass: string;
  description: string;
}

export const RARE_RESOURCE_DEFS: Record<RareResourceId, RareResourceDefinition> = {
  emberShard: {
    id: 'emberShard',
    name: 'Ember Shard',
    shortName: 'Embers',
    origin: 'Sector I+',
    colorClass: 'text-orange-400',
    description: 'Crystallized furnace slag recovered from defeated perimeter beasts.',
  },
  aetherRelic: {
    id: 'aetherRelic',
    name: 'Aether Relic',
    shortName: 'Relics',
    origin: 'Sector II+',
    colorClass: 'text-sky-400',
    description: 'Pre-collapse brass gyroscopes humming with residual kinetic charge.',
  },
  voidCore: {
    id: 'voidCore',
    name: 'Void Core',
    shortName: 'Void Cores',
    origin: 'Sector III+',
    colorClass: 'text-violet-400',
    description: 'Dense obsidian spheres salvaged from Rift Sentinels.',
  },
  starIngot: {
    id: 'starIngot',
    name: 'Starforged Ingot',
    shortName: 'Star Ingots',
    origin: 'Sector IV+',
    colorClass: 'text-amber-300',
    description: 'Indestructible celestial metal recovered only from crater titans.',
  },
};

export interface RareStructureDefinition {
  id: RareStructureId;
  page: 'machine' | 'refinery' | 'armory';
  name: string;
  effectSummary: (level: number) => string;
  nextEffectSummary: (level: number) => string;
  cannotUseNormalNote: string;
  getCost: (currentLevel: number) => Array<{ rare: RareResourceId; amount: number }>;
}

export const RARE_STRUCTURE_DEFS: Record<RareStructureId, RareStructureDefinition> = {
  stationLimitBreaker: {
    id: 'stationLimitBreaker',
    page: 'machine',
    name: 'Station Limit Breaker',
    effectSummary: (lvl) => `Max Stations: ${5 + lvl * 3} (+${lvl * 3} unlocked)`,
    nextEffectSummary: (lvl) => `Raises Max Stations to ${5 + (lvl + 1) * 3} & +15% Station speed`,
    cannotUseNormalNote: 'Structural cap cannot be bypassed with Heat, Tank, or Fluid.',
    getCost: (lvl) => {
      const costs: Array<{ rare: RareResourceId; amount: number }> = [
        { rare: 'emberShard', amount: 3 + lvl * 3 },
      ];
      if (lvl >= 2) {
        costs.push({ rare: 'aetherRelic', amount: lvl });
      }
      if (lvl >= 4) {
        costs.push({ rare: 'voidCore', amount: lvl - 2 });
      }
      return costs;
    },
  },
  thermalConduit: {
    id: 'thermalConduit',
    page: 'machine',
    name: 'Thermal Conduit',
    effectSummary: (lvl) => `+${lvl * 25}% Machine speed · +${lvl * 10}% worker output`,
    nextEffectSummary: (lvl) => `Increases to +${(lvl + 1) * 25}% Machine speed & +${(lvl + 1) * 10}% worker output`,
    cannotUseNormalNote: 'Standard manifolds melt under overload; requires battle-forged shards.',
    getCost: (lvl) => {
      const costs: Array<{ rare: RareResourceId; amount: number }> = [
        { rare: 'emberShard', amount: 4 + lvl * 3 },
      ];
      if (lvl >= 1) {
        costs.push({ rare: 'aetherRelic', amount: 1 + lvl * 2 });
      }
      return costs;
    },
  },
  aetherCrucible: {
    id: 'aetherCrucible',
    page: 'refinery',
    name: 'Aether Crucible',
    effectSummary: (lvl) => `+${lvl * 25}% Refinery yield · +${(lvl * 0.6).toFixed(1)} Heat/s passive`,
    nextEffectSummary: (lvl) => `Upgrades to +${(lvl + 1) * 25}% Refinery yield & +${((lvl + 1) * 0.6).toFixed(1)} Heat/s`,
    cannotUseNormalNote: 'Cannot be stabilized using Scrap Alloy or Coolant Gel.',
    getCost: (lvl) => [
      { rare: 'emberShard', amount: 5 + lvl * 3 },
      { rare: 'aetherRelic', amount: 2 + lvl * 2 },
    ],
  },
  voidResonator: {
    id: 'voidResonator',
    page: 'refinery',
    name: 'Void Resonator',
    effectSummary: (lvl) => `+${lvl * 25}% Expedition rare drop yield`,
    nextEffectSummary: (lvl) => `Increases rare loot yield bonus to +${(lvl + 1) * 25}%`,
    cannotUseNormalNote: 'Requires resonant Void Cores & Starforged Ingots.',
    getCost: (lvl) => {
      const costs: Array<{ rare: RareResourceId; amount: number }> = [
        { rare: 'voidCore', amount: 2 + lvl * 2 },
      ];
      if (lvl >= 1) {
        costs.push({ rare: 'starIngot', amount: lvl });
      }
      return costs;
    },
  },
  apexQuarters: {
    id: 'apexQuarters',
    page: 'armory',
    name: 'Apex Barracks',
    effectSummary: (lvl) => `+${lvl * 5} Worker Cap · -${Math.min(75, lvl * 15)}% Train Time`,
    nextEffectSummary: (lvl) => `Expands cap by +5 & cuts training time to -${Math.min(75, (lvl + 1) * 15)}%`,
    cannotUseNormalNote: 'Reinforced living vaults require Ember Shards & Relics.',
    getCost: (lvl) => {
      const costs: Array<{ rare: RareResourceId; amount: number }> = [
        { rare: 'emberShard', amount: 3 + lvl * 2 },
      ];
      if (lvl >= 1) {
        costs.push({ rare: 'aetherRelic', amount: lvl * 2 });
      }
      return costs;
    },
  },
  relicAnvil: {
    id: 'relicAnvil',
    page: 'armory',
    name: 'Relic Anvil',
    effectSummary: (lvl) => `+${lvl * 20}% Combat Attack & Max HP`,
    nextEffectSummary: (lvl) => `Boosts all Expedition Attack & Max HP to +${(lvl + 1) * 20}%`,
    cannotUseNormalNote: 'Normal iron anvils shatter under Relic strikes.',
    getCost: (lvl) => {
      const costs: Array<{ rare: RareResourceId; amount: number }> = [
        { rare: 'emberShard', amount: 4 + lvl * 3 },
      ];
      if (lvl >= 1) costs.push({ rare: 'aetherRelic', amount: 2 + lvl * 2 });
      if (lvl >= 3) costs.push({ rare: 'voidCore', amount: lvl - 1 });
      if (lvl >= 5) costs.push({ rare: 'starIngot', amount: lvl - 3 });
      return costs;
    },
  },
};

export interface GearDefinition {
  slot: GearSlotId;
  label: string;
  tierNames: string[];
  statLabel: (level: number) => string;
  getCost: (level: number) => ResourceCost[];
}

export const GEAR_DEFS: Record<GearSlotId, GearDefinition> = {
  weapon: {
    slot: 'weapon',
    label: 'Primary Weapon',
    tierNames: [
      'Cinder Crowbar',
      'Riveted Cleaver',
      'Thermal Lance',
      'Arc Halberd',
      'Obsidian Pike',
      'Starforged Glaive',
    ],
    statLabel: (lvl) => `Attack Power: ${8 + lvl * 6}`,
    getCost: (lvl) => {
      if (lvl === 0) return [{ resource: 'heat', amount: 12 }];
      if (lvl < 3) return [{ resource: 'heat', amount: 18 * lvl }, { resource: 'tank', amount: lvl * 2 }];
      if (lvl < 6) return [{ resource: 'alloy', amount: (lvl - 1) * 3 }, { resource: 'station', amount: 1 }];
      return [{ resource: 'alloy', amount: lvl * 2 }, { resource: 'flux', amount: lvl - 3 }];
    },
  },
  armor: {
    slot: 'armor',
    label: 'Chassis Plating',
    tierNames: [
      'Ash-Stained Coat',
      'Boiler Plate',
      'Pressurized Mail',
      'Coolant Bulwark',
      'Flux Aegis',
      'Titan Carapace',
    ],
    statLabel: (lvl) => `Max HP: ${60 + lvl * 30} · Defense: ${2 + lvl * 2}`,
    getCost: (lvl) => {
      if (lvl === 0) return [{ resource: 'tank', amount: 2 }];
      if (lvl < 3) return [{ resource: 'tank', amount: 3 + lvl * 2 }, { resource: 'fluid', amount: lvl * 2 }];
      if (lvl < 6) return [{ resource: 'alloy', amount: lvl * 2 }, { resource: 'coolant', amount: lvl - 1 }];
      return [{ resource: 'alloy', amount: lvl * 3 }, { resource: 'flux', amount: lvl - 2 }];
    },
  },
  module: {
    slot: 'module',
    label: 'Tactical Module',
    tierNames: [
      'Loose Spark Coil',
      'Capacitor Loop',
      'Overclock Servo',
      'Cryo Stabilizer',
      'Void Prism',
      'Singularity Lens',
    ],
    statLabel: (lvl) => `Crit: ${10 + Math.min(45, lvl * 4)}% · Cooldown: ${(Math.max(0.85, 1.75 - lvl * 0.08)).toFixed(2)}s`,
    getCost: (lvl) => {
      if (lvl === 0) return [{ resource: 'heat', amount: 15 }, { resource: 'tank', amount: 1 }];
      if (lvl < 3) return [{ resource: 'fluid', amount: 3 + lvl * 2 }, { resource: 'station', amount: 1 }];
      if (lvl < 6) return [{ resource: 'coolant', amount: lvl * 2 }, { resource: 'flux', amount: lvl - 2 }];
      return [{ resource: 'flux', amount: lvl - 1 }, { resource: 'catalyst', amount: Math.max(1, lvl - 4) }];
    },
  },
};

export const SECTORS: SectorDefinition[] = [
  {
    id: 'ashen-perimeter',
    index: 1,
    name: 'Ashen Perimeter',
    subtitle: 'Scorched slagfields just beyond the blast doors.',
    dangerLabel: 'Danger I',
    recommendedPower: 14,
    encountersBeforeBoss: 3,
    entryNarrative: 'You unseal the outer blast door. Wind-scoured ash sweeps across ruined rails where feral scrap-beasts prowl.',
    clearNarrative: 'The Slag Warden collapses in a shower of sparks. Beyond the perimeter, the sunken arches of an older foundry emerge.',
    enemies: [
      {
        id: 'cinder-hound',
        name: 'Cinder Hound',
        role: 'skirmisher',
        maxHp: 38,
        attack: 5,
        attackIntervalMs: 2400,
        flavor: 'A skeletal automaton whose ribs glow like furnace grates.',
        silhouette: 'hound',
        lootTable: [{ rare: 'emberShard', min: 1, max: 1, chance: 0.85 }],
        bonusResources: [{ resource: 'heat', amount: 8 }],
      },
      {
        id: 'rust-scavenger',
        name: 'Rust Scavenger',
        role: 'sentinel',
        maxHp: 52,
        attack: 6,
        attackIntervalMs: 2700,
        flavor: 'Hunters welded from discarded valves and jagged piston rods.',
        silhouette: 'scavenger',
        lootTable: [{ rare: 'emberShard', min: 1, max: 2, chance: 0.9 }],
        bonusResources: [{ resource: 'tank', amount: 1 }],
      },
    ],
    boss: {
      id: 'slag-warden',
      name: 'Slag Warden',
      role: 'boss',
      maxHp: 95,
      attack: 9,
      attackIntervalMs: 2800,
      flavor: 'An ancient gatekeeper housing a roaring ember core.',
      silhouette: 'golem',
      lootTable: [{ rare: 'emberShard', min: 3, max: 4, chance: 1 }],
      bonusResources: [{ resource: 'heat', amount: 25 }],
    },
  },
  {
    id: 'sunken-foundry',
    index: 2,
    name: 'Sunken Foundry',
    subtitle: 'Flooded assembly halls echoing with hydraulic pistons.',
    dangerLabel: 'Danger II',
    recommendedPower: 34,
    encountersBeforeBoss: 3,
    entryNarrative: 'Descending into the Sunken Foundry, bioluminescent coolant pools illuminate drowned cranes and watchful constructs.',
    clearNarrative: 'The Boiler Golem shatters, revealing an intact Aether Gyroscope still spinning inside its chest.',
    enemies: [
      {
        id: 'piston-stalker',
        name: 'Piston Stalker',
        role: 'skirmisher',
        maxHp: 92,
        attack: 12,
        attackIntervalMs: 2200,
        flavor: 'Pneumatic limbs strike faster than the eye can follow.',
        silhouette: 'scavenger',
        lootTable: [
          { rare: 'emberShard', min: 1, max: 2, chance: 1 },
          { rare: 'aetherRelic', min: 1, max: 1, chance: 0.65 },
        ],
        bonusResources: [{ resource: 'fluid', amount: 2 }],
      },
      {
        id: 'acid-drone',
        name: 'Coolant Leech',
        role: 'sentinel',
        maxHp: 118,
        attack: 14,
        attackIntervalMs: 2500,
        flavor: 'Pressurized glass reservoirs hiss with corrosive vapor.',
        silhouette: 'wraith',
        lootTable: [
          { rare: 'emberShard', min: 2, max: 2, chance: 1 },
          { rare: 'aetherRelic', min: 1, max: 2, chance: 0.75 },
        ],
        bonusResources: [{ resource: 'alloy', amount: 2 }],
      },
    ],
    boss: {
      id: 'boiler-golem',
      name: 'Boiler Golem',
      role: 'boss',
      maxHp: 215,
      attack: 19,
      attackIntervalMs: 2700,
      flavor: 'A towering riveted colossus powered by a stolen Relic heart.',
      silhouette: 'golem',
      lootTable: [
        { rare: 'emberShard', min: 3, max: 5, chance: 1 },
        { rare: 'aetherRelic', min: 2, max: 3, chance: 1 },
      ],
      bonusResources: [{ resource: 'alloy', amount: 4 }],
    },
  },
  {
    id: 'obsidian-conduit',
    index: 3,
    name: 'Obsidian Conduit',
    subtitle: 'Subterranean relay shafts crackling with dark lightning.',
    dangerLabel: 'Danger III',
    recommendedPower: 68,
    encountersBeforeBoss: 4,
    entryNarrative: 'The air tastes of ozone. Along the obsidian walls, conduits carry power toward something deep beneath the crust.',
    clearNarrative: 'With the Vault Sentinel felled, a fractured Void Core rolls across the basalt floor, pulling ash toward its surface.',
    enemies: [
      {
        id: 'arc-wraith',
        name: 'Arc Wraith',
        role: 'skirmisher',
        maxHp: 175,
        attack: 22,
        attackIntervalMs: 2100,
        flavor: 'Coils of unbound plasma tethered to a brass chassis.',
        silhouette: 'wraith',
        lootTable: [
          { rare: 'aetherRelic', min: 1, max: 2, chance: 0.9 },
          { rare: 'voidCore', min: 1, max: 1, chance: 0.55 },
        ],
        bonusResources: [{ resource: 'coolant', amount: 2 }],
      },
      {
        id: 'obsidian-knight',
        name: 'Obsidian Knight',
        role: 'sentinel',
        maxHp: 230,
        attack: 26,
        attackIntervalMs: 2500,
        flavor: 'Armored in volcanic glass, swinging an arc-charged glaive.',
        silhouette: 'knight',
        lootTable: [
          { rare: 'aetherRelic', min: 2, max: 3, chance: 1 },
          { rare: 'voidCore', min: 1, max: 1, chance: 0.7 },
        ],
        bonusResources: [{ resource: 'flux', amount: 1 }],
      },
    ],
    boss: {
      id: 'vault-sentinel',
      name: 'Vault Sentinel',
      role: 'boss',
      maxHp: 410,
      attack: 34,
      attackIntervalMs: 2600,
      flavor: 'Guardian of the relay core, wielding dual Void Lenses.',
      silhouette: 'knight',
      lootTable: [
        { rare: 'aetherRelic', min: 3, max: 4, chance: 1 },
        { rare: 'voidCore', min: 2, max: 3, chance: 1 },
      ],
      bonusResources: [{ resource: 'flux', amount: 3 }],
    },
  },
  {
    id: 'chronos-crater',
    index: 4,
    name: 'Chronos Crater',
    subtitle: 'The meteoric scar where the first furnace fell from orbit.',
    dangerLabel: 'Danger IV',
    recommendedPower: 115,
    encountersBeforeBoss: 4,
    entryNarrative: 'Stars hang motionless above the crater rim. Ancient wreckage gleams with celestial steel untouched by rust.',
    clearNarrative: 'The Singularity Titan kneels and falls silent. You claim Starforged Ingots—the final key to true mastery.',
    enemies: [
      {
        id: 'rift-stalker',
        name: 'Rift Stalker',
        role: 'skirmisher',
        maxHp: 330,
        attack: 38,
        attackIntervalMs: 2000,
        flavor: 'Phasing in and out of thermal distortion.',
        silhouette: 'hound',
        lootTable: [
          { rare: 'voidCore', min: 1, max: 2, chance: 0.9 },
          { rare: 'starIngot', min: 1, max: 1, chance: 0.55 },
        ],
        bonusResources: [{ resource: 'catalyst', amount: 1 }],
      },
      {
        id: 'null-automaton',
        name: 'Null Automaton',
        role: 'sentinel',
        maxHp: 420,
        attack: 44,
        attackIntervalMs: 2400,
        flavor: 'Forged before the ashfall from meteoric iron.',
        silhouette: 'titan',
        lootTable: [
          { rare: 'voidCore', min: 2, max: 2, chance: 1 },
          { rare: 'starIngot', min: 1, max: 2, chance: 0.7 },
        ],
      },
    ],
    boss: {
      id: 'singularity-titan',
      name: 'Singularity Titan',
      role: 'boss',
      maxHp: 780,
      attack: 56,
      attackIntervalMs: 2500,
      flavor: 'An orbital forge-warden fused with a collapsed star fragment.',
      silhouette: 'titan',
      lootTable: [
        { rare: 'voidCore', min: 3, max: 4, chance: 1 },
        { rare: 'starIngot', min: 2, max: 3, chance: 1 },
      ],
      bonusResources: [{ resource: 'catalyst', amount: 3 }],
    },
  },
];
