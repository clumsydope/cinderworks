import { Shield, Sparkles, Sword, Users, Wrench } from 'lucide-react';
import {
  GEAR_DEFS,
  RARE_RESOURCE_DEFS,
  RARE_STRUCTURE_DEFS,
  RESOURCE_DEFS,
} from '../data/gameData';
import {
  canAffordCosts,
  canAffordRareCosts,
  getBarracksUpgradeCost,
  getPlayerCombatStats,
  getWorkerTrainDurationMs,
} from '../hooks/useGameEngine';
import type { GameState, GearSlotId, RareStructureId, ResourceCost } from '../types/game';
import { formatAmount, formatDuration } from '../utils/format';

interface ArmoryPageProps {
  state: GameState;
  idleWorkers: number;
  onTrainWorker: () => void;
  onUpgradeBarracks: () => void;
  onUpgradeGear: (slot: GearSlotId) => void;
  onCraftRation: () => void;
  onUpgradeRareStructure: (id: RareStructureId) => void;
}

const GEAR_SLOTS: GearSlotId[] = ['weapon', 'armor', 'module'];
const ARMORY_RARE_STRUCTURES: RareStructureId[] = ['apexQuarters', 'relicAnvil'];

export function ArmoryPage({
  state,
  idleWorkers,
  onTrainWorker,
  onUpgradeBarracks,
  onUpgradeGear,
  onCraftRation,
  onUpgradeRareStructure,
}: ArmoryPageProps) {
  const trainDuration = getWorkerTrainDurationMs(state);
  const canTrain =
    !state.workers.trainingInProgress &&
    state.workers.total < state.workers.capacity &&
    state.resources.heat.amount >= 10;

  const trainPct = state.workers.trainingInProgress
    ? Math.min(100, (state.workers.trainingElapsedMs / state.workers.trainingDurationMs) * 100)
    : 0;
  const workerFillPct = Math.min(100, (state.workers.total / state.workers.capacity) * 100);

  const barracksCost = getBarracksUpgradeCost(state);
  const showBarracksUpgrade =
    state.workers.capacityLevel > 1 ||
    barracksCost.every((cost) => state.discoveredResources[cost.resource]);
  const canAffordBarracks = canAffordCosts(state, barracksCost);

  const visibleGearSlots = GEAR_SLOTS.filter((slot) => {
    if (state.gear[slot] > 0) return true;
    return GEAR_DEFS[slot].getCost(0).every((cost) => state.discoveredResources[cost.resource]);
  });

  const rationCost: ResourceCost[] = state.resources.coolant.unlocked
    ? [
        { resource: 'coolant', amount: 1 },
        { resource: 'heat', amount: 10 },
      ]
    : [{ resource: 'fluid', amount: 3 }];
  const showRationCard =
    state.rations > 1 ||
    state.discoveredResources.fluid ||
    state.discoveredResources.coolant;
  const canCraftRation =
    (state.resources.coolant.unlocked || state.resources.fluid.unlocked) &&
    canAffordCosts(state, rationCost);

  const showLoadoutSection = visibleGearSlots.length > 0 || showRationCard;

  const visibleRareStructures = ARMORY_RARE_STRUCTURES.filter((structId) => {
    if (state.rareStructures[structId].level > 0) return true;
    return RARE_STRUCTURE_DEFS[structId]
      .getCost(0)
      .every((cost) => state.discoveredRareResources[cost.rare]);
  });

  const combatStats = getPlayerCombatStats(state);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-1 border-b border-[#232b36] pb-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-100">
          Armory & Workforce
        </h1>
        <p className="text-sm text-slate-400">
          Train workers to automate production lines and forge combat equipment for frontier expeditions.
        </p>
      </section>

      {/* Workforce & Barracks Section */}
      <section className="rounded-lg border border-[#232b36] bg-[#141921] p-5 space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#2c3442] bg-[#0d1015]">
              <img
                src="/assets/aistudio/worker256_6df59a69.png"
                alt="Foundry Worker"
                referrerPolicy="no-referrer"
                className="h-12 w-12 object-contain"
              />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Workforce Quarters
              </h2>
              <p className="text-xs text-slate-400">
                Train specialists ({formatDuration(trainDuration)} per unit) · Assign them in Machine & Refinery tabs.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 font-mono-num text-sm">
            <div>
              <span className="text-slate-400">Idle: </span>
              <span className="font-semibold text-emerald-400">{idleWorkers}</span>
            </div>
            <div>
              <span className="text-slate-400">Total: </span>
              <span className="font-semibold text-slate-100">
                {state.workers.total} / {state.workers.capacity}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={!canTrain}
              onClick={onTrainWorker}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-emerald-500/50 bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:border-[#2c3442] disabled:bg-[#1f2631] disabled:text-slate-500 whitespace-nowrap"
            >
              <Users className="h-4 w-4" />
              <span>Train Worker</span>
            </button>
            <span className="font-mono-num text-xs text-slate-400 whitespace-nowrap">
              10 Heat
            </span>
          </div>

          <div className="flex-1 space-y-2">
            <div className="relative h-5 w-full overflow-hidden rounded border border-[#2a3342] bg-[#0d1015]">
              <div
                className="h-full bg-emerald-500 transition-[width] duration-150"
                style={{ width: `${workerFillPct}%`, opacity: 0.85 }}
              />
              <span className="absolute inset-y-0 right-2.5 flex items-center font-mono-num text-[11px] font-medium text-white">
                {state.workers.total} / {state.workers.capacity} Capacity
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded bg-[#0d1015]">
              <div
                className="h-full bg-amber-400 transition-[width] duration-75 linear"
                style={{ width: `${trainPct}%` }}
              />
            </div>
          </div>

          {showBarracksUpgrade && (
            <button
              type="button"
              disabled={!canAffordBarracks}
              onClick={onUpgradeBarracks}
              className="h-11 rounded-md border border-[#2e3848] bg-[#1c2330] px-4 text-xs font-medium text-slate-100 transition-colors hover:border-amber-400/60 hover:bg-[#232c3c] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              Expand Barracks +3 (
              {barracksCost.map((c) => `${c.amount} ${RESOURCE_DEFS[c.resource].name}`).join(' + ')})
            </button>
          )}
        </div>
      </section>

      {/* Combat Loadout & Stats (only shown once required gear/ration resources are acquired) */}
      {showLoadoutSection && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#232b36] pb-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Expedition Loadout
              </h2>
              <p className="text-xs text-slate-400">
                Equip and temper combat gear before descending into outer sectors.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num text-xs text-slate-300">
              <span>Power {combatStats.powerRating}</span>
              <span className="text-slate-600">·</span>
              <span>ATK {combatStats.attack}</span>
              <span className="text-slate-600">·</span>
              <span>HP {combatStats.maxHp}</span>
              <span className="text-slate-600">·</span>
              <span>DEF {combatStats.defense}</span>
              <span className="text-slate-600">·</span>
              <span>Crit {Math.round(combatStats.critChance * 100)}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {visibleGearSlots.map((slot) => {
              const def = GEAR_DEFS[slot];
              const lvl = state.gear[slot];
              const tierName = def.tierNames[Math.min(def.tierNames.length - 1, lvl)];
              const costs = def.getCost(lvl);
              const affordable = canAffordCosts(state, costs);
              const Icon = slot === 'weapon' ? Sword : slot === 'armor' ? Shield : Wrench;

              return (
                <div
                  key={slot}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-[#232b36] bg-[#141921] p-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Icon className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                        {def.label}
                      </span>
                      <span className="font-mono-num text-slate-300">Lv {lvl}</span>
                    </div>
                    <div className="font-display text-base font-semibold text-slate-100">
                      {tierName}
                    </div>
                    <div className="font-mono-num text-xs text-emerald-300">
                      {def.statLabel(lvl)}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-[#212936] pt-3">
                    <div className="font-mono-num text-[11px] text-slate-400">
                      Next:{' '}
                      {costs
                        .map((c) => `${formatAmount(c.amount)} ${RESOURCE_DEFS[c.resource].name}`)
                        .join(' + ')}
                    </div>
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => onUpgradeGear(slot)}
                      className="h-9 w-full rounded-md border border-[#2e3848] bg-[#1c2330] px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400/60 hover:bg-[#232c3c] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                    >
                      Forge Upgrade
                    </button>
                  </div>
                </div>
              );
            })}

            {showRationCard && (
              <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#232b36] bg-[#141921] p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-medium">Field Rations</span>
                    <span className="font-mono-num text-slate-200">Stock: {state.rations}</span>
                  </div>
                  <div className="font-display text-base font-semibold text-slate-100">
                    Thermal Stimpack
                  </div>
                  <div className="text-xs text-slate-400">
                    Restores 45% Max HP during Expedition encounters.
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#212936] pt-3">
                  <div className="font-mono-num text-[11px] text-slate-400">
                    Cost: {rationCost.map((c) => `${c.amount} ${RESOURCE_DEFS[c.resource].name}`).join(' + ')}
                  </div>
                  <button
                    type="button"
                    disabled={!canCraftRation}
                    onClick={onCraftRation}
                    className="h-9 w-full rounded-md border border-teal-500/40 bg-teal-900/50 px-3 text-xs font-semibold text-teal-100 transition-colors hover:bg-teal-800/60 disabled:cursor-not-allowed disabled:border-[#2c3442] disabled:bg-[#1f2631] disabled:text-slate-500 whitespace-nowrap"
                  >
                    Synthesize Ration
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Rare Armory Structures (hidden until required rare resources are acquired) */}
      {visibleRareStructures.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#232b36] pb-3">
            <Sparkles className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Ascended Armory Structures
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleRareStructures.map((structId) => {
              const def = RARE_STRUCTURE_DEFS[structId];
              const level = state.rareStructures[structId].level;
              const costs = def.getCost(level);
              const affordable = canAffordRareCosts(state, costs);

              return (
                <div
                  key={structId}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-amber-500/25 bg-[#151922] p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-amber-200">
                        {def.name}
                      </h3>
                      <span className="font-mono-num text-xs text-amber-400">
                        Level {level}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      {level > 0 ? def.effectSummary(level) : 'Dormant — awaiting rare battle catalysts.'}
                    </p>
                    <p className="text-xs text-slate-400">
                      Next: {def.nextEffectSummary(level)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {def.cannotUseNormalNote}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#232b36] pt-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      {costs.map((c) => {
                        const rareDef = RARE_RESOURCE_DEFS[c.rare];
                        const have = state.rareResources[c.rare];
                        return (
                          <span key={c.rare} className="font-mono-num whitespace-nowrap">
                            <span className={have >= c.amount ? rareDef.colorClass : 'text-rose-400'}>
                              {have}/{c.amount}
                            </span>{' '}
                            <span className="text-slate-400">{rareDef.name}</span>
                          </span>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => onUpgradeRareStructure(structId)}
                      className="h-9 rounded-md border border-amber-500/50 bg-amber-600 px-4 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:border-[#2c3442] disabled:bg-[#1f2631] disabled:text-slate-500 whitespace-nowrap shrink-0"
                    >
                      Ascend Structure
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
