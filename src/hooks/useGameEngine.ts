import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  GEAR_DEFS,
  RARE_RESOURCE_DEFS,
  RARE_STRUCTURE_DEFS,
  RESOURCE_DEFS,
  SECTORS,
} from '../data/gameData';
import type {
  ActiveCombatState,
  EnemyDefinition,
  GameState,
  GearSlotId,
  LogCategory,
  LogImportance,
  RareCost,
  RareResourceId,
  RareStructureId,
  ResourceCost,
  ResourceId,
  StoryLogEntry,
} from '../types/game';
import { formatAmount, formatClockTime } from '../utils/format';
import { soundFX } from '../utils/sound';

const STORAGE_KEY = 'cinderworks_save_v1';
const TICK_MS = 50;
const MAX_LOGS = 90;

function createInitialResourceLine(id: ResourceId, unlocked: boolean) {
  const def = RESOURCE_DEFS[id];
  return {
    amount: 0,
    maxCapacity: def.initialCapacity,
    unlocked,
    speedLevel: 1,
    capacityLevel: 1,
    workerLineCap: 5,
    workerLineLevel: 1,
    efficiencyLevel: 1,
    assignedWorkers: 0,
    automationEnabled: false,
    manualInProgress: false,
    manualProgressMs: 0,
    autoInProgress: false,
    autoProgress: 0,
  };
}

function createInitialCombat(): ActiveCombatState {
  return {
    active: false,
    sectorId: SECTORS[0].id,
    encounterIndex: 0,
    enemyId: '',
    enemyName: '',
    enemyRole: 'skirmisher',
    enemySilhouette: 'hound',
    enemyHp: 0,
    enemyMaxHp: 0,
    enemyAttack: 0,
    enemyAttackIntervalMs: 2500,
    enemyAttackTimerMs: 0,
    playerHp: 60,
    playerMaxHp: 60,
    playerAttackTimerMs: 0,
    overdriveCharge: 0,
    guardActive: false,
    stunTimerMs: 0,
    autoAdvance: true,
    lastPlayerHitAt: 0,
    lastEnemyHitAt: 0,
    lastHitCritical: false,
    lastDamageDealt: 0,
    lastDamageTaken: 0,
  };
}

function createLogEntry(
  category: LogCategory,
  message: string,
  title?: string,
  importance: LogImportance = 'normal'
): StoryLogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: formatClockTime(),
    category,
    importance,
    title,
    message,
  };
}

export function createInitialGameState(): GameState {
  const introFirst = createLogEntry(
    'story',
    'you awake half conscious, on the faint sound of constant humming',
    'Chapter I · Awakening',
    'important'
  );
  const introSecond = createLogEntry(
    'story',
    'you found a machine Its warm',
    'Chapter I · The Machine',
    'important'
  );

  return {
    resources: {
      heat: createInitialResourceLine('heat', true),
      tank: createInitialResourceLine('tank', false),
      station: createInitialResourceLine('station', false),
      fluid: createInitialResourceLine('fluid', false),
      alloy: createInitialResourceLine('alloy', false),
      coolant: createInitialResourceLine('coolant', false),
      flux: createInitialResourceLine('flux', false),
      catalyst: createInitialResourceLine('catalyst', false),
    },
    rareResources: {
      emberShard: 0,
      aetherRelic: 0,
      voidCore: 0,
      starIngot: 0,
    },
    discoveredResources: {
      heat: false,
      tank: false,
      station: false,
      fluid: false,
      alloy: false,
      coolant: false,
      flux: false,
      catalyst: false,
    },
    discoveredRareResources: {
      emberShard: false,
      aetherRelic: false,
      voidCore: false,
      starIngot: false,
    },
    expandedUpgrades: {
      heat: true,
      tank: false,
      station: false,
      fluid: false,
      alloy: true,
      coolant: false,
      flux: false,
      catalyst: false,
    },
    rareStructures: {
      stationLimitBreaker: { level: 0 },
      thermalConduit: { level: 0 },
      aetherCrucible: { level: 0 },
      voidResonator: { level: 0 },
      apexQuarters: { level: 0 },
      relicAnvil: { level: 0 },
    },
    workers: {
      total: 0,
      capacity: 10,
      capacityLevel: 1,
      trainingInProgress: false,
      trainingElapsedMs: 0,
      trainingDurationMs: 10000,
    },
    gear: {
      weapon: 0,
      armor: 0,
      module: 0,
    },
    rations: 1,
    unlockedTabs: {
      machine: true,
      refinery: false,
      armory: false,
      expedition: false,
    },
    combat: createInitialCombat(),
    sectorsCleared: [],
    totalBattlesWon: 0,
    milestonesTriggered: ['intro'],
    logs: [introSecond, introFirst],
    dialogQueue: [introFirst, introSecond],
    lastNormalLogAt: 0,
    soundMuted: false,
  };
}

export function getCycleTimeMs(state: GameState, id: ResourceId): number {
  const def = RESOURCE_DEFS[id];
  const line = state.resources[id];
  let time = def.baseTimeMs / Math.pow(1.22, line.speedLevel - 1);

  if (def.page === 'machine') {
    const conduitMult = 1 + state.rareStructures.thermalConduit.level * 0.25;
    time /= conduitMult;
    if (id === 'station') {
      const breakerMult = 1 + state.rareStructures.stationLimitBreaker.level * 0.15;
      time /= breakerMult;
    }
  }
  return Math.max(200, time);
}

export function getWorkerEfficiencyMultiplier(state: GameState, id: ResourceId): number {
  const def = RESOURCE_DEFS[id];
  const line = state.resources[id];
  const base = 0.6 + (line.efficiencyLevel - 1) * 0.15;
  const rareBonus = def.page === 'machine' ? state.rareStructures.thermalConduit.level * 0.1 : 0;
  return base + rareBonus;
}

export function getEffectiveWorkerOutputFactor(state: GameState, id: ResourceId): number {
  const line = state.resources[id];
  if (!line.automationEnabled || line.assignedWorkers <= 0) return 0;
  const effMult = getWorkerEfficiencyMultiplier(state, id);
  // Diminishing stack per worker line, scaled by efficiency multiplier
  let stack = 0;
  for (let i = 0; i < line.assignedWorkers; i++) {
    stack += Math.pow(0.84, i);
  }
  return stack * effMult;
}

export function getSpeedUpgradeCost(state: GameState, id: ResourceId): ResourceCost {
  const def = RESOURCE_DEFS[id];
  const level = state.resources[id].speedLevel;
  const amount = Math.round(def.speedUpgradeBaseCost * Math.pow(def.speedUpgradeScale, level - 1) * 10) / 10;
  return { resource: def.speedUpgradeResource, amount };
}

export function getCapacityUpgradeCost(state: GameState, id: ResourceId): ResourceCost | null {
  const def = RESOURCE_DEFS[id];
  if (!def.capacityUpgradeResource || !def.capacityUpgradeBaseCost || !def.capacityUpgradeScale) {
    return null;
  }
  const level = state.resources[id].capacityLevel;
  const amount = Math.round(def.capacityUpgradeBaseCost * Math.pow(def.capacityUpgradeScale, level - 1) * 10) / 10;
  return { resource: def.capacityUpgradeResource, amount };
}

export function getWorkerLineUpgradeCost(state: GameState, id: ResourceId): ResourceCost {
  const level = state.resources[id].workerLineLevel;
  const amount = Math.round(0.5 * Math.pow(level, 1.55) * 10) / 10;
  return { resource: 'station', amount };
}

export function getEfficiencyUpgradeCost(state: GameState, id: ResourceId): ResourceCost {
  const def = RESOURCE_DEFS[id];
  const level = state.resources[id].efficiencyLevel;
  const amount = Math.round(def.efficiencyUpgradeBaseCost * Math.pow(1.45, level - 1) * 10) / 10;
  return { resource: def.efficiencyUpgradeResource, amount };
}

export function getWorkerTrainDurationMs(state: GameState): number {
  const reduction = Math.min(0.75, state.rareStructures.apexQuarters.level * 0.15);
  return Math.max(2500, Math.round(10000 * (1 - reduction)));
}

export function getBarracksUpgradeCost(state: GameState): ResourceCost[] {
  const lvl = state.workers.capacityLevel;
  return [
    { resource: 'tank', amount: Math.round(3 * Math.pow(1.45, lvl - 1)) },
    { resource: 'station', amount: Math.max(1, Math.floor(lvl * 0.8)) },
  ];
}

export function getPlayerCombatStats(state: GameState) {
  const anvilLvl = state.rareStructures.relicAnvil.level;
  const anvilMult = 1 + anvilLvl * 0.2;
  const attack = Math.round((8 + state.gear.weapon * 6) * anvilMult);
  const maxHp = Math.round((60 + state.gear.armor * 30) * anvilMult);
  const defense = 2 + state.gear.armor * 2 + anvilLvl * 2;
  const critChance = Math.min(0.65, 0.1 + state.gear.module * 0.04);
  const attackIntervalMs = Math.max(800, 1750 - state.gear.module * 80);
  const powerRating = Math.round(attack * 1.4 + maxHp * 0.2 + defense * 1.6);

  return {
    attack,
    maxHp,
    defense,
    critChance,
    attackIntervalMs,
    powerRating,
  };
}

export function canAffordCosts(state: GameState, costs: ResourceCost[]): boolean {
  return costs.every((c) => state.resources[c.resource].amount + 1e-6 >= c.amount);
}

export function canAffordRareCosts(state: GameState, costs: RareCost[]): boolean {
  return costs.every((c) => state.rareResources[c.rare] >= c.amount);
}

function deductCosts(resources: GameState['resources'], costs: ResourceCost[]) {
  for (const c of costs) {
    resources[c.resource] = {
      ...resources[c.resource],
      amount: Math.max(0, resources[c.resource].amount - c.amount),
    };
  }
}

export function getIdleWorkers(state: GameState): number {
  const assigned = Object.values(state.resources).reduce((acc, r) => acc + r.assignedWorkers, 0);
  return Math.max(0, state.workers.total - assigned);
}

function pickEnemyForEncounter(sectorIndex: number, encounterIndex: number): EnemyDefinition {
  const sector = SECTORS[sectorIndex] ?? SECTORS[0];
  if (encounterIndex >= sector.encountersBeforeBoss) {
    return sector.boss;
  }
  return sector.enemies[encounterIndex % sector.enemies.length];
}

function loadSavedState(): GameState {
  if (typeof window === 'undefined') return createInitialGameState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const fresh = createInitialGameState();

    // Merge gracefully so schema updates never break saves
    const mergedResources = { ...fresh.resources };
    if (parsed.resources) {
      (Object.keys(fresh.resources) as ResourceId[]).forEach((id) => {
        if (parsed.resources?.[id]) {
          mergedResources[id] = {
            ...fresh.resources[id],
            ...parsed.resources[id],
            // Reset transient manual bars if save was mid-click long ago
            manualInProgress: false,
            manualProgressMs: 0,
          };
        }
      });
    }

    const mergedDiscoveredRes = { ...fresh.discoveredResources, ...(parsed.discoveredResources ?? {}) };
    (Object.keys(mergedResources) as ResourceId[]).forEach((id) => {
      if (mergedResources[id].amount > 0 || mergedResources[id].speedLevel > 1) {
        mergedDiscoveredRes[id] = true;
      }
    });

    const mergedRare = { ...fresh.rareResources, ...(parsed.rareResources ?? {}) };
    const mergedDiscoveredRare = { ...fresh.discoveredRareResources, ...(parsed.discoveredRareResources ?? {}) };
    (Object.keys(mergedRare) as RareResourceId[]).forEach((id) => {
      if (mergedRare[id] > 0) {
        mergedDiscoveredRare[id] = true;
      }
    });

    const merged: GameState = {
      ...fresh,
      ...parsed,
      resources: mergedResources,
      rareResources: mergedRare,
      discoveredResources: mergedDiscoveredRes,
      discoveredRareResources: mergedDiscoveredRare,
      expandedUpgrades: { ...fresh.expandedUpgrades, ...(parsed.expandedUpgrades ?? {}) },
      rareStructures: { ...fresh.rareStructures, ...(parsed.rareStructures ?? {}) },
      workers: {
        ...fresh.workers,
        ...(parsed.workers ?? {}),
      },
      gear: { ...fresh.gear, ...(parsed.gear ?? {}) },
      unlockedTabs: { ...fresh.unlockedTabs, ...(parsed.unlockedTabs ?? {}) },
      combat: {
        ...fresh.combat,
        ...(parsed.combat ?? {}),
        active: false, // Pause active combat cleanly on reload
      },
      logs:
        Array.isArray(parsed.logs) && parsed.logs.length > 0
          ? parsed.logs.slice(0, MAX_LOGS).map((entry) => ({
              ...entry,
              importance: entry.importance ?? (entry.category === 'story' ? 'important' : 'normal'),
            }))
          : fresh.logs,
      dialogQueue: Array.isArray(parsed.dialogQueue) ? parsed.dialogQueue : fresh.dialogQueue,
      lastNormalLogAt: typeof parsed.lastNormalLogAt === 'number' ? parsed.lastNormalLogAt : 0,
    };
    soundFX.muted = Boolean(merged.soundMuted);
    return merged;
  } catch {
    return createInitialGameState();
  }
}

export function useGameEngine() {
  const [state, setState] = useState<GameState>(loadSavedState);
  const [manualStrikeCooldownMs, setManualStrikeCooldownMs] = useState(0);
  const manualStrikeCooldownRef = useRef(0);

  const stateRef = useRef(state);
  stateRef.current = state;

  // Sync mute state
  useEffect(() => {
    soundFX.muted = state.soundMuted;
  }, [state.soundMuted]);

  // Periodic localStorage save + beforeunload save
  useEffect(() => {
    const persist = () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateRef.current));
      } catch {
        // Ignore quota errors
      }
    };
    const saveInterval = setInterval(persist, 3000);
    window.addEventListener('beforeunload', persist);
    return () => {
      clearInterval(saveInterval);
      window.removeEventListener('beforeunload', persist);
    };
  }, []);

  // Main 50ms simulation loop
  useEffect(() => {
    let lastTime = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const dt = Math.min(250, Math.max(10, now - lastTime));
      lastTime = now;

      if (manualStrikeCooldownRef.current > 0) {
        manualStrikeCooldownRef.current = Math.max(0, manualStrikeCooldownRef.current - dt);
        setManualStrikeCooldownMs(manualStrikeCooldownRef.current);
      }

      setState((prev) => {
        let changed = false;
        const resources = { ...prev.resources };
        const rareResources = { ...prev.rareResources };
        const discoveredResources = { ...prev.discoveredResources };
        const discoveredRareResources = { ...prev.discoveredRareResources };
        let unlockedTabs = prev.unlockedTabs;
        let workers = prev.workers;
        let combat = prev.combat;
        let sectorsCleared = prev.sectorsCleared;
        let totalBattlesWon = prev.totalBattlesWon;
        const milestones = new Set(prev.milestonesTriggered);
        const newLogs: StoryLogEntry[] = [];
        const newImportantDialogs: StoryLogEntry[] = [];
        let lastNormalLogAt = prev.lastNormalLogAt;

        const pushLog = (
          category: LogCategory,
          message: string,
          title?: string,
          importance: LogImportance = 'normal'
        ) => {
          const entry = createLogEntry(category, message, title, importance);
          newLogs.unshift(entry);
          if (importance === 'important') {
            newImportantDialogs.push(entry);
          } else {
            lastNormalLogAt = Date.now();
          }
          changed = true;
        };

        const addMilestone = (
          key: string,
          category: LogCategory,
          message: string,
          title?: string,
          importance: LogImportance = 'important'
        ) => {
          if (!milestones.has(key)) {
            milestones.add(key);
            pushLog(category, message, title, importance);
          }
        };

        // Passive Heat from Aether Crucible
        if (prev.rareStructures.aetherCrucible.level > 0 && resources.heat.amount < resources.heat.maxCapacity) {
          const passiveHeat = prev.rareStructures.aetherCrucible.level * 0.6 * (dt / 1000);
          resources.heat = {
            ...resources.heat,
            amount: Math.min(resources.heat.maxCapacity, resources.heat.amount + passiveHeat),
          };
          changed = true;
        }

        // Process Resource Production (Manual + Automated)
        const resourceIds: ResourceId[] = [
          'heat',
          'tank',
          'station',
          'fluid',
          'alloy',
          'coolant',
          'flux',
          'catalyst',
        ];

        for (const id of resourceIds) {
          const line = resources[id];
          if (!line.unlocked) continue;

          const def = RESOURCE_DEFS[id];
          const cycleMs = getCycleTimeMs({ ...prev, resources }, id);
          let updatedLine = line;

          // Manual progress
          if (line.manualInProgress) {
            const nextProgressMs = line.manualProgressMs + dt;
            if (nextProgressMs >= cycleMs) {
              const refineryYieldMult =
                def.page === 'refinery' ? 1 + prev.rareStructures.aetherCrucible.level * 0.25 : 1;
              const gained = 1 * refineryYieldMult;
              updatedLine = {
                ...updatedLine,
                manualInProgress: false,
                manualProgressMs: 0,
                amount: Math.min(updatedLine.maxCapacity, updatedLine.amount + gained),
              };
              soundFX.playProduce();
            } else {
              updatedLine = {
                ...updatedLine,
                manualProgressMs: nextProgressMs,
              };
            }
            resources[id] = updatedLine;
            changed = true;
          }

          // Worker Automation progress (deducts input costs before each cycle starts)
          if (updatedLine.automationEnabled && updatedLine.assignedWorkers > 0) {
            const factor = getEffectiveWorkerOutputFactor({ ...prev, resources }, id);
            let progressBudget = (factor * dt) / cycleMs;
            let workingLine = updatedLine;
            let loopChanged = false;

            while (progressBudget > 0) {
              if (!workingLine.autoInProgress) {
                if (workingLine.amount >= workingLine.maxCapacity) {
                  break;
                }
                if (!canAffordCosts({ ...prev, resources }, def.generationCosts)) {
                  break;
                }
                deductCosts(resources, def.generationCosts);
                workingLine = {
                  ...workingLine,
                  autoInProgress: true,
                  autoProgress: 0,
                };
                loopChanged = true;
              }

              const nextProgress = workingLine.autoProgress + progressBudget;
              if (nextProgress >= 1) {
                const refineryYieldMult =
                  def.page === 'refinery' ? 1 + prev.rareStructures.aetherCrucible.level * 0.25 : 1;
                const gained = 1 * refineryYieldMult;
                workingLine = {
                  ...workingLine,
                  amount: Math.min(workingLine.maxCapacity, workingLine.amount + gained),
                  autoInProgress: false,
                  autoProgress: 0,
                };
                progressBudget = nextProgress - 1;
                loopChanged = true;
                if (workingLine.amount >= workingLine.maxCapacity) {
                  break;
                }
              } else {
                workingLine = {
                  ...workingLine,
                  autoProgress: nextProgress,
                };
                progressBudget = 0;
                loopChanged = true;
              }
            }

            if (loopChanged) {
              resources[id] = workingLine;
              changed = true;
            }
          }
        }

        // Worker training timer
        if (workers.trainingInProgress) {
          const nextElapsed = workers.trainingElapsedMs + dt;
          if (nextElapsed >= workers.trainingDurationMs) {
            const newTotal = workers.total + 1;
            workers = {
              ...workers,
              total: newTotal,
              trainingInProgress: false,
              trainingElapsedMs: 0,
            };
            soundFX.playUnlock();
            if (newTotal === 1) {
              addMilestone(
                'first_worker',
                'story',
                'Your first apprentice steps onto the catwalk, goggles strapped tight. You can now enable automation on Machine lines.',
                'Workforce Awakened'
              );
            } else {
              pushLog('forge', `Worker #${newTotal} completed training and is ready for assignment.`);
            }
          } else {
            workers = {
              ...workers,
              trainingElapsedMs: nextElapsed,
            };
          }
          changed = true;
        }

        // Check Progression Unlocks
        if (!resources.tank.unlocked && resources.heat.amount >= 10) {
          resources.tank = { ...resources.tank, unlocked: true };
          unlockedTabs = { ...unlockedTabs, armory: true, expedition: true };
          soundFX.playUnlock();
          addMilestone(
            'unlock_tank_armory',
            'story',
            'Pressure spikes inside the primary manifold. The Tank assembly unlocks—and a rusted bulkhead slides open, revealing the Armory and the outer Expedition gate.',
            'Chapter II · Beyond the Bulkhead'
          );
          changed = true;
        }

        if (!resources.station.unlocked && (resources.heat.amount >= 22 || resources.tank.amount >= 4)) {
          resources.station = { ...resources.station, unlocked: true };
          soundFX.playUnlock();
          addMilestone(
            'unlock_station',
            'story',
            'Heavy Station gantries unfold from the ceiling trusses. Each Station supports more worker lines—yet its structural cap of 5 defies ordinary repairs.',
            'Station Gantries Online'
          );
          changed = true;
        }

        if (!resources.fluid.unlocked && (resources.heat.amount >= 36 || resources.station.amount >= 1)) {
          resources.fluid = { ...resources.fluid, unlocked: true };
          soundFX.playUnlock();
          addMilestone(
            'unlock_fluid',
            'story',
            'Sub-floor pumps cough up iridescent Coolant Fluid. Piping it into the lines raises worker efficiency.',
            'Thermal Fluid Discovered',
            'normal'
          );
          changed = true;
        }

        if (!unlockedTabs.refinery && (resources.station.amount >= 1 || resources.tank.amount >= 5)) {
          unlockedTabs = { ...unlockedTabs, refinery: true };
          resources.alloy = { ...resources.alloy, unlocked: true };
          resources.coolant = { ...resources.coolant, unlocked: true };
          soundFX.playUnlock();
          addMilestone(
            'unlock_refinery',
            'story',
            'A sealed chute opens into the Refinery wing, unlocking Scrap Alloy and Coolant Gel synthesis for combat gear.',
            'Chapter III · The Refinery Wing',
            'important'
          );
          changed = true;
        }

        if (!resources.flux.unlocked && (resources.alloy.amount >= 3 || resources.station.amount >= 2)) {
          resources.flux = { ...resources.flux, unlocked: true };
          soundFX.playUnlock();
          addMilestone(
            'unlock_flux',
            'forge',
            'Alloy & Station harmonics stabilize—Flux Core synthesis is now unlocked in the Refinery.',
            undefined,
            'normal'
          );
          changed = true;
        }

        if (
          !resources.catalyst.unlocked &&
          (resources.flux.amount >= 2 || sectorsCleared.includes('sunken-foundry'))
        ) {
          resources.catalyst = { ...resources.catalyst, unlocked: true };
          soundFX.playUnlock();
          addMilestone(
            'unlock_catalyst',
            'forge',
            'High-grade Aether Catalyst refinement is now available in the Refinery.',
            undefined,
            'normal'
          );
          changed = true;
        }

        // Active Combat Simulation
        if (combat.active) {
          const stats = getPlayerCombatStats({ ...prev, resources, rareResources });
          const sector = SECTORS.find((s) => s.id === combat.sectorId) ?? SECTORS[0];
          let nextCombat = {
            ...combat,
            playerMaxHp: stats.maxHp,
            playerHp: Math.min(combat.playerHp, stats.maxHp),
          };

          // Player attack timer
          nextCombat.playerAttackTimerMs += dt;
          if (nextCombat.playerAttackTimerMs >= stats.attackIntervalMs) {
            nextCombat.playerAttackTimerMs -= stats.attackIntervalMs;
            const isCrit = Math.random() < stats.critChance;
            const dmg = Math.max(1, Math.round(stats.attack * (isCrit ? 1.75 : 1)));
            nextCombat.enemyHp = Math.max(0, nextCombat.enemyHp - dmg);
            nextCombat.overdriveCharge = Math.min(100, nextCombat.overdriveCharge + (isCrit ? 22 : 14));
            nextCombat.lastPlayerHitAt = now;
            nextCombat.lastHitCritical = isCrit;
            nextCombat.lastDamageDealt = dmg;
            soundFX.playHit(isCrit);
          }

          // Check Enemy Defeat
          if (nextCombat.enemyHp <= 0) {
            const enemyDef = pickEnemyForEncounter(sector.index - 1, nextCombat.encounterIndex);
            const dropYieldMult = 1 + prev.rareStructures.voidResonator.level * 0.25;
            const lootParts: string[] = [];

            for (const entry of enemyDef.lootTable) {
              if (Math.random() <= entry.chance) {
                const rawQty = entry.min + Math.floor(Math.random() * (entry.max - entry.min + 1));
                const qty = Math.max(1, Math.round(rawQty * dropYieldMult));
                rareResources[entry.rare] += qty;
                lootParts.push(`+${qty} ${RARE_RESOURCE_DEFS[entry.rare].name}`);

                if (entry.rare === 'emberShard') {
                  addMilestone(
                    'loot_ember',
                    'story',
                    'You pry a glowing Ember Shard from the slag. Ordinary furnaces cannot forge this crystal—only special Rare Structures can channel it.',
                    'Rare Relic Recovered'
                  );
                } else if (entry.rare === 'aetherRelic') {
                  addMilestone(
                    'loot_relic',
                    'story',
                    'An Aether Relic hums in your gauntlet. Its kinetic resonance can power the Thermal Conduit and Aether Crucible.',
                  );
                } else if (entry.rare === 'voidCore') {
                  addMilestone(
                    'loot_void',
                    'story',
                    'A cold Void Core bends the ash around your boots. The Void Resonator awaits this dark catalyst.',
                  );
                } else if (entry.rare === 'starIngot') {
                  addMilestone(
                    'loot_star',
                    'story',
                    'Celestial steel—a Starforged Ingot! Its weight feels immune to time and heat alike.',
                  );
                }
              }
            }

            if (enemyDef.bonusResources) {
              for (const b of enemyDef.bonusResources) {
                const line = resources[b.resource];
                if (line.unlocked) {
                  resources[b.resource] = {
                    ...line,
                    amount: Math.min(line.maxCapacity, line.amount + b.amount),
                  };
                  lootParts.push(`+${b.amount} ${RESOURCE_DEFS[b.resource].name}`);
                }
              }
            }

            totalBattlesWon += 1;
            const isBoss = nextCombat.encounterIndex >= sector.encountersBeforeBoss;

            if (isBoss) {
              soundFX.playVictory();
              if (!sectorsCleared.includes(sector.id)) {
                sectorsCleared = [...sectorsCleared, sector.id];
                pushLog(
                  'story',
                  `${sector.clearNarrative} (${lootParts.join(', ')})`,
                  `${sector.name} Cleared`,
                  'important'
                );
                if (sectorsCleared.length === SECTORS.length) {
                  addMilestone(
                    'all_sectors_cleared',
                    'story',
                    'Every frontier sector lies open before your foundry. With Starforged Ingots in hand, you command the complete heart of Cinderworks.',
                    'Chapter IV · Sovereign of Ash',
                    'important'
                  );
                }
              } else {
                pushLog('combat', `Defeated ${enemyDef.name}! Looted ${lootParts.join(', ') || 'scrap'}.`);
              }

              // Heal 35% after boss
              const healedHp = Math.min(stats.maxHp, Math.round(nextCombat.playerHp + stats.maxHp * 0.35));
              if (nextCombat.autoAdvance) {
                const firstEnemy = pickEnemyForEncounter(sector.index - 1, 0);
                nextCombat = {
                  ...nextCombat,
                  encounterIndex: 0,
                  enemyId: firstEnemy.id,
                  enemyName: firstEnemy.name,
                  enemyRole: firstEnemy.role,
                  enemySilhouette: firstEnemy.silhouette,
                  enemyHp: firstEnemy.maxHp,
                  enemyMaxHp: firstEnemy.maxHp,
                  enemyAttack: firstEnemy.attack,
                  enemyAttackIntervalMs: firstEnemy.attackIntervalMs,
                  enemyAttackTimerMs: 0,
                  stunTimerMs: 0,
                  guardActive: false,
                  playerHp: healedHp,
                };
              } else {
                nextCombat = {
                  ...nextCombat,
                  active: false,
                  playerHp: healedHp,
                };
              }
            } else {
              pushLog('combat', `Slain ${enemyDef.name}. Collected ${lootParts.join(', ') || 'nothing'}.`);
              const nextEncIdx = nextCombat.encounterIndex + 1;
              const nextEnemy = pickEnemyForEncounter(sector.index - 1, nextEncIdx);
              nextCombat = {
                ...nextCombat,
                encounterIndex: nextEncIdx,
                enemyId: nextEnemy.id,
                enemyName: nextEnemy.name,
                enemyRole: nextEnemy.role,
                enemySilhouette: nextEnemy.silhouette,
                enemyHp: nextEnemy.maxHp,
                enemyMaxHp: nextEnemy.maxHp,
                enemyAttack: nextEnemy.attack,
                enemyAttackIntervalMs: nextEnemy.attackIntervalMs,
                enemyAttackTimerMs: 0,
                stunTimerMs: 0,
                guardActive: false,
                playerHp: Math.min(stats.maxHp, nextCombat.playerHp + Math.round(stats.maxHp * 0.12)),
              };
            }
          } else {
            // Enemy Attack / Stun timer
            if (nextCombat.stunTimerMs > 0) {
              nextCombat.stunTimerMs = Math.max(0, nextCombat.stunTimerMs - dt);
            } else {
              nextCombat.enemyAttackTimerMs += dt;
              if (nextCombat.enemyAttackTimerMs >= nextCombat.enemyAttackIntervalMs) {
                nextCombat.enemyAttackTimerMs -= nextCombat.enemyAttackIntervalMs;
                const mitigated = Math.max(1, nextCombat.enemyAttack - Math.floor(stats.defense * 0.5));
                const finalTaken = nextCombat.guardActive ? Math.max(1, Math.round(mitigated * 0.35)) : mitigated;
                nextCombat.playerHp = Math.max(0, nextCombat.playerHp - finalTaken);
                nextCombat.lastEnemyHitAt = now;
                nextCombat.lastDamageTaken = finalTaken;

                if (nextCombat.guardActive) {
                  const counterDmg = Math.max(2, Math.round(stats.attack * 0.45));
                  nextCombat.enemyHp = Math.max(0, nextCombat.enemyHp - counterDmg);
                  nextCombat.guardActive = false;
                  nextCombat.overdriveCharge = Math.min(100, nextCombat.overdriveCharge + 18);
                }

                soundFX.playEnemyHit();

                if (nextCombat.playerHp <= 0) {
                  nextCombat.active = false;
                  nextCombat.playerHp = stats.maxHp;
                  nextCombat.enemyAttackTimerMs = 0;
                  nextCombat.playerAttackTimerMs = 0;
                  nextCombat.guardActive = false;
                  pushLog(
                    'combat',
                    `Overwhelmed in ${sector.name}! You scramble back behind the blast doors with all rare loot intact.`,
                    'Tactical Retreat'
                  );
                }
              }
            }
          }

          combat = nextCombat;
          changed = true;
        }

        // Sync discovered flags whenever resources or rare materials are acquired
        for (const id of resourceIds) {
          if (!discoveredResources[id] && resources[id].amount > 0) {
            discoveredResources[id] = true;
            changed = true;
          }
        }
        (Object.keys(rareResources) as RareResourceId[]).forEach((rId) => {
          if (!discoveredRareResources[rId] && rareResources[rId] > 0) {
            discoveredRareResources[rId] = true;
            changed = true;
          }
        });

        if (!changed) return prev;

        return {
          ...prev,
          resources,
          rareResources,
          discoveredResources,
          discoveredRareResources,
          unlockedTabs,
          workers,
          combat,
          sectorsCleared,
          totalBattlesWon,
          milestonesTriggered: Array.from(milestones),
          logs: newLogs.length > 0 ? [...newLogs, ...prev.logs].slice(0, MAX_LOGS) : prev.logs,
          dialogQueue:
            newImportantDialogs.length > 0
              ? [...prev.dialogQueue, ...newImportantDialogs]
              : prev.dialogQueue,
          lastNormalLogAt,
        };
      });
    }, TICK_MS);

    return () => clearInterval(timer);
  }, []);

  // Player Actions
  const generateManual = useCallback((id: ResourceId) => {
    setState((prev) => {
      const line = prev.resources[id];
      const def = RESOURCE_DEFS[id];
      if (!line.unlocked || line.manualInProgress || line.amount >= line.maxCapacity) return prev;
      if (!canAffordCosts(prev, def.generationCosts)) return prev;

      const resources = { ...prev.resources };
      deductCosts(resources, def.generationCosts);
      resources[id] = {
        ...resources[id],
        manualInProgress: true,
        manualProgressMs: 0,
      };
      soundFX.playClick();
      return { ...prev, resources };
    });
  }, []);

  const upgradeSpeed = useCallback((id: ResourceId) => {
    setState((prev) => {
      const cost = getSpeedUpgradeCost(prev, id);
      if (!canAffordCosts(prev, [cost])) return prev;
      const resources = { ...prev.resources };
      deductCosts(resources, [cost]);
      resources[id] = {
        ...resources[id],
        speedLevel: resources[id].speedLevel + 1,
      };
      soundFX.playUpgrade();
      return { ...prev, resources };
    });
  }, []);

  const upgradeCapacity = useCallback((id: ResourceId) => {
    setState((prev) => {
      const def = RESOURCE_DEFS[id];
      const cost = getCapacityUpgradeCost(prev, id);
      if (!cost || !def.capacityMultiplier || !canAffordCosts(prev, [cost])) return prev;
      const resources = { ...prev.resources };
      deductCosts(resources, [cost]);
      const nextMax = Math.round(resources[id].maxCapacity * def.capacityMultiplier);
      resources[id] = {
        ...resources[id],
        capacityLevel: resources[id].capacityLevel + 1,
        maxCapacity: nextMax,
      };
      soundFX.playUpgrade();
      return { ...prev, resources };
    });
  }, []);

  const upgradeWorkerLine = useCallback((id: ResourceId) => {
    setState((prev) => {
      const cost = getWorkerLineUpgradeCost(prev, id);
      if (!canAffordCosts(prev, [cost])) return prev;
      const resources = { ...prev.resources };
      deductCosts(resources, [cost]);
      resources[id] = {
        ...resources[id],
        workerLineLevel: resources[id].workerLineLevel + 1,
        workerLineCap: resources[id].workerLineCap + 2,
      };
      soundFX.playUpgrade();
      return { ...prev, resources };
    });
  }, []);

  const upgradeEfficiency = useCallback((id: ResourceId) => {
    setState((prev) => {
      const cost = getEfficiencyUpgradeCost(prev, id);
      if (!canAffordCosts(prev, [cost])) return prev;
      const resources = { ...prev.resources };
      deductCosts(resources, [cost]);
      resources[id] = {
        ...resources[id],
        efficiencyLevel: resources[id].efficiencyLevel + 1,
      };
      soundFX.playUpgrade();
      return { ...prev, resources };
    });
  }, []);

  const toggleAutomation = useCallback((id: ResourceId) => {
    setState((prev) => {
      if (prev.workers.total <= 0) return prev;
      const line = prev.resources[id];
      const resources = { ...prev.resources };
      const nextEnabled = !line.automationEnabled;
      resources[id] = {
        ...line,
        automationEnabled: nextEnabled,
        assignedWorkers: nextEnabled ? line.assignedWorkers : 0,
      };
      soundFX.playClick();
      return { ...prev, resources };
    });
  }, []);

  const adjustWorker = useCallback((id: ResourceId, delta: 1 | -1) => {
    setState((prev) => {
      const line = prev.resources[id];
      if (delta === 1) {
        const idle = getIdleWorkers(prev);
        if (!line.automationEnabled || idle <= 0 || line.assignedWorkers >= line.workerLineCap) return prev;
      } else if (line.assignedWorkers <= 0) {
        return prev;
      }
      const resources = { ...prev.resources };
      resources[id] = {
        ...line,
        assignedWorkers: line.assignedWorkers + delta,
      };
      soundFX.playClick();
      return { ...prev, resources };
    });
  }, []);

  const trainWorker = useCallback(() => {
    setState((prev) => {
      if (prev.workers.trainingInProgress || prev.workers.total >= prev.workers.capacity) return prev;
      const cost: ResourceCost = { resource: 'heat', amount: 10 };
      if (!canAffordCosts(prev, [cost])) return prev;

      const resources = { ...prev.resources };
      deductCosts(resources, [cost]);
      soundFX.playClick();
      return {
        ...prev,
        resources,
        workers: {
          ...prev.workers,
          trainingInProgress: true,
          trainingElapsedMs: 0,
          trainingDurationMs: getWorkerTrainDurationMs(prev),
        },
      };
    });
  }, []);

  const upgradeBarracks = useCallback(() => {
    setState((prev) => {
      const costs = getBarracksUpgradeCost(prev);
      if (!canAffordCosts(prev, costs)) return prev;
      const resources = { ...prev.resources };
      deductCosts(resources, costs);
      soundFX.playUpgrade();
      return {
        ...prev,
        resources,
        workers: {
          ...prev.workers,
          capacityLevel: prev.workers.capacityLevel + 1,
          capacity: prev.workers.capacity + 3,
        },
      };
    });
  }, []);

  const upgradeGear = useCallback((slot: GearSlotId) => {
    setState((prev) => {
      const lvl = prev.gear[slot];
      const def = GEAR_DEFS[slot];
      const costs = def.getCost(lvl);
      if (!canAffordCosts(prev, costs)) return prev;

      const resources = { ...prev.resources };
      deductCosts(resources, costs);
      const nextGear = { ...prev.gear, [slot]: lvl + 1 };
      const tierName = def.tierNames[Math.min(def.tierNames.length - 1, nextGear[slot])];
      soundFX.playUpgrade();

      const nextState: GameState = {
        ...prev,
        resources,
        gear: nextGear,
      };
      const newStats = getPlayerCombatStats(nextState);
      return {
        ...nextState,
        combat: {
          ...prev.combat,
          playerMaxHp: newStats.maxHp,
          playerHp: prev.combat.active ? prev.combat.playerHp : newStats.maxHp,
        },
        logs: [
          createLogEntry(
            'forge',
            `Forged ${tierName} (Lv ${nextGear[slot]}). ${def.statLabel(nextGear[slot])}.`,
            undefined,
            'normal'
          ),
          ...prev.logs,
        ].slice(0, MAX_LOGS),
        lastNormalLogAt: Date.now(),
      };
    });
  }, []);

  const craftRation = useCallback(() => {
    setState((prev) => {
      const cost: ResourceCost[] = prev.resources.coolant.unlocked
        ? [
            { resource: 'coolant', amount: 1 },
            { resource: 'heat', amount: 10 },
          ]
        : [{ resource: 'fluid', amount: 3 }];
      if (!canAffordCosts(prev, cost)) return prev;
      const resources = { ...prev.resources };
      deductCosts(resources, cost);
      soundFX.playProduce();
      return {
        ...prev,
        resources,
        rations: prev.rations + 1,
      };
    });
  }, []);

  const upgradeRareStructure = useCallback((structureId: RareStructureId) => {
    setState((prev) => {
      const def = RARE_STRUCTURE_DEFS[structureId];
      const currentLvl = prev.rareStructures[structureId].level;
      const costs = def.getCost(currentLvl);
      if (!canAffordRareCosts(prev, costs)) return prev;

      const rareResources = { ...prev.rareResources };
      for (const c of costs) {
        rareResources[c.rare] -= c.amount;
      }

      const nextLvl = currentLvl + 1;
      const rareStructures = {
        ...prev.rareStructures,
        [structureId]: { level: nextLvl },
      };

      const resources = { ...prev.resources };
      let workers = prev.workers;

      if (structureId === 'stationLimitBreaker') {
        resources.station = {
          ...resources.station,
          maxCapacity: 5 + nextLvl * 3,
        };
      }
      if (structureId === 'apexQuarters') {
        workers = {
          ...workers,
          capacity: workers.capacity + 5,
        };
      }

      soundFX.playVictory();
      const costSummary = costs.map((c) => `${c.amount} ${RARE_RESOURCE_DEFS[c.rare].name}`).join(', ');
      const firstAscendKey = 'first_ascended_structure';
      const isFirstAscend = !prev.milestonesTriggered.includes(firstAscendKey);
      const entry = createLogEntry(
        'story',
        `Channeling ${costSummary}, the ${def.name} ascends to Level ${nextLvl}. ${def.effectSummary(nextLvl)}.`,
        'Impossible Structure Upgraded',
        isFirstAscend ? 'important' : 'normal'
      );

      return {
        ...prev,
        rareResources,
        rareStructures,
        resources,
        workers,
        milestonesTriggered: isFirstAscend
          ? [...prev.milestonesTriggered, firstAscendKey]
          : prev.milestonesTriggered,
        logs: [entry, ...prev.logs].slice(0, MAX_LOGS),
        dialogQueue: isFirstAscend ? [...prev.dialogQueue, entry] : prev.dialogQueue,
        lastNormalLogAt: isFirstAscend ? prev.lastNormalLogAt : Date.now(),
      };
    });
  }, []);

  const startExpedition = useCallback((sectorId: string) => {
    setState((prev) => {
      const sector = SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0];
      const enemy = pickEnemyForEncounter(sector.index - 1, 0);
      const stats = getPlayerCombatStats(prev);
      const firstEntryKey = `enter_${sector.id}`;
      const isFirstTime = !prev.milestonesTriggered.includes(firstEntryKey);
      const milestonesTriggered = isFirstTime
        ? [...prev.milestonesTriggered, firstEntryKey]
        : prev.milestonesTriggered;

      soundFX.playUnlock();

      const logMsg = isFirstTime
        ? sector.entryNarrative
        : `Deployed to ${sector.name}. First contact: ${enemy.name}.`;
      const entry = createLogEntry(
        isFirstTime ? 'story' : 'combat',
        logMsg,
        isFirstTime ? sector.name : undefined,
        isFirstTime ? 'important' : 'normal'
      );

      return {
        ...prev,
        milestonesTriggered,
        combat: {
          ...prev.combat,
          active: true,
          sectorId: sector.id,
          encounterIndex: 0,
          enemyId: enemy.id,
          enemyName: enemy.name,
          enemyRole: enemy.role,
          enemySilhouette: enemy.silhouette,
          enemyHp: enemy.maxHp,
          enemyMaxHp: enemy.maxHp,
          enemyAttack: enemy.attack,
          enemyAttackIntervalMs: enemy.attackIntervalMs,
          enemyAttackTimerMs: 0,
          playerHp: stats.maxHp,
          playerMaxHp: stats.maxHp,
          playerAttackTimerMs: 0,
          overdriveCharge: 0,
          guardActive: false,
          stunTimerMs: 0,
        },
        logs: [entry, ...prev.logs].slice(0, MAX_LOGS),
        dialogQueue: isFirstTime ? [...prev.dialogQueue, entry] : prev.dialogQueue,
        lastNormalLogAt: isFirstTime ? prev.lastNormalLogAt : Date.now(),
      };
    });
  }, []);

  const manualStrike = useCallback(() => {
    if (manualStrikeCooldownRef.current > 0) return;
    manualStrikeCooldownRef.current = 350;
    setManualStrikeCooldownMs(350);

    setState((prev) => {
      if (!prev.combat.active || prev.combat.enemyHp <= 0) return prev;
      const stats = getPlayerCombatStats(prev);
      const dmg = Math.max(2, Math.round(stats.attack * 0.45));
      soundFX.playHit(false);

      return {
        ...prev,
        combat: {
          ...prev.combat,
          enemyHp: Math.max(0, prev.combat.enemyHp - dmg),
          playerAttackTimerMs: prev.combat.playerAttackTimerMs + 500,
          overdriveCharge: Math.min(100, prev.combat.overdriveCharge + 10),
          lastPlayerHitAt: Date.now(),
          lastHitCritical: false,
          lastDamageDealt: dmg,
        },
      };
    });
  }, []);

  const triggerGuard = useCallback(() => {
    setState((prev) => {
      if (!prev.combat.active || prev.combat.guardActive) return prev;
      soundFX.playClick();
      return {
        ...prev,
        combat: {
          ...prev.combat,
          guardActive: true,
        },
      };
    });
  }, []);

  const triggerOverdrive = useCallback(() => {
    setState((prev) => {
      if (!prev.combat.active || prev.combat.overdriveCharge < 100) return prev;
      const stats = getPlayerCombatStats(prev);
      const dmg = Math.round(stats.attack * 2.5);
      soundFX.playHit(true);

      return {
        ...prev,
        combat: {
          ...prev.combat,
          enemyHp: Math.max(0, prev.combat.enemyHp - dmg),
          overdriveCharge: 0,
          stunTimerMs: 2200,
          lastPlayerHitAt: Date.now(),
          lastHitCritical: true,
          lastDamageDealt: dmg,
        },
        logs: [
          createLogEntry(
            'combat',
            `Overdrive Burst deals ${formatAmount(dmg)} critical damage and stuns ${prev.combat.enemyName}!`,
            undefined,
            'normal'
          ),
          ...prev.logs,
        ].slice(0, MAX_LOGS),
        lastNormalLogAt: Date.now(),
      };
    });
  }, []);

  const useRationInBattle = useCallback(() => {
    setState((prev) => {
      if (!prev.combat.active || prev.rations <= 0 || prev.combat.playerHp >= prev.combat.playerMaxHp) {
        return prev;
      }
      const heal = Math.round(prev.combat.playerMaxHp * 0.45);
      soundFX.playProduce();
      return {
        ...prev,
        rations: prev.rations - 1,
        combat: {
          ...prev.combat,
          playerHp: Math.min(prev.combat.playerMaxHp, prev.combat.playerHp + heal),
        },
        logs: [
          createLogEntry('combat', `Used a Field Ration, restoring ${heal} HP.`, undefined, 'normal'),
          ...prev.logs,
        ].slice(0, MAX_LOGS),
        lastNormalLogAt: Date.now(),
      };
    });
  }, []);

  const toggleAutoAdvance = useCallback(() => {
    setState((prev) => ({
      ...prev,
      combat: { ...prev.combat, autoAdvance: !prev.combat.autoAdvance },
    }));
  }, []);

  const retreatExpedition = useCallback(() => {
    setState((prev) => {
      if (!prev.combat.active) return prev;
      const stats = getPlayerCombatStats(prev);
      soundFX.playClick();
      return {
        ...prev,
        combat: {
          ...prev.combat,
          active: false,
          playerHp: stats.maxHp,
          guardActive: false,
        },
        logs: [
          createLogEntry(
            'combat',
            'Withdrew safely from the sector with all recovered rare loot.',
            undefined,
            'normal'
          ),
          ...prev.logs,
        ].slice(0, MAX_LOGS),
        lastNormalLogAt: Date.now(),
      };
    });
  }, []);

  const toggleResourceUpgrades = useCallback((id: ResourceId) => {
    setState((prev) => ({
      ...prev,
      expandedUpgrades: {
        ...prev.expandedUpgrades,
        [id]: !prev.expandedUpgrades[id],
      },
    }));
  }, []);

  const advanceDialog = useCallback(() => {
    setState((prev) => {
      if (prev.dialogQueue.length === 0) return prev;
      soundFX.playClick();
      return {
        ...prev,
        dialogQueue: prev.dialogQueue.slice(1),
      };
    });
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }));
  }, []);

  const idleWorkers = useMemo(() => getIdleWorkers(state), [state]);
  const playerCombatStats = useMemo(() => getPlayerCombatStats(state), [state]);

  return {
    state,
    idleWorkers,
    playerCombatStats,
    manualStrikeCooldownMs,
    actions: {
      generateManual,
      upgradeSpeed,
      upgradeCapacity,
      upgradeWorkerLine,
      upgradeEfficiency,
      toggleResourceUpgrades,
      toggleAutomation,
      adjustWorker,
      trainWorker,
      upgradeBarracks,
      upgradeGear,
      craftRation,
      upgradeRareStructure,
      startExpedition,
      manualStrike,
      triggerGuard,
      triggerOverdrive,
      useRationInBattle,
      toggleAutoAdvance,
      retreatExpedition,
      advanceDialog,
      toggleMute,
    },
  };
}
