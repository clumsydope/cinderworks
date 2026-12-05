import { ChevronDown, ChevronRight, Lock, Minus, Plus, Sparkles } from 'lucide-react';
import {
  RARE_RESOURCE_DEFS,
  RARE_STRUCTURE_DEFS,
  RESOURCE_DEFS,
} from '../data/gameData';
import {
  canAffordCosts,
  canAffordRareCosts,
  getCapacityUpgradeCost,
  getCycleTimeMs,
  getEffectiveWorkerOutputFactor,
  getEfficiencyUpgradeCost,
  getSpeedUpgradeCost,
  getWorkerEfficiencyMultiplier,
  getWorkerLineUpgradeCost,
} from '../hooks/useGameEngine';
import type { GameState, RareStructureId, ResourceId } from '../types/game';
import { formatAmount, formatDuration } from '../utils/format';

interface ProductionPageProps {
  page: 'machine' | 'refinery';
  state: GameState;
  idleWorkers: number;
  onGenerateManual: (id: ResourceId) => void;
  onUpgradeSpeed: (id: ResourceId) => void;
  onUpgradeCapacity: (id: ResourceId) => void;
  onUpgradeWorkerLine: (id: ResourceId) => void;
  onUpgradeEfficiency: (id: ResourceId) => void;
  onToggleUpgrades: (id: ResourceId) => void;
  onToggleAutomation: (id: ResourceId) => void;
  onAdjustWorker: (id: ResourceId, delta: 1 | -1) => void;
  onUpgradeRareStructure: (id: RareStructureId) => void;
}

export function ProductionPage({
  page,
  state,
  idleWorkers,
  onGenerateManual,
  onUpgradeSpeed,
  onUpgradeCapacity,
  onUpgradeWorkerLine,
  onUpgradeEfficiency,
  onToggleUpgrades,
  onToggleAutomation,
  onAdjustWorker,
  onUpgradeRareStructure,
}: ProductionPageProps) {
  const resourceIds = (Object.keys(RESOURCE_DEFS) as ResourceId[]).filter(
    (id) => RESOURCE_DEFS[id].page === page && state.resources[id].unlocked
  );

  const visibleRareStructureIds = (Object.keys(RARE_STRUCTURE_DEFS) as RareStructureId[]).filter(
    (id) => {
      const def = RARE_STRUCTURE_DEFS[id];
      if (def.page !== page) return false;
      if (state.rareStructures[id].level > 0) return true;
      return def.getCost(0).every((cost) => state.discoveredRareResources[cost.rare]);
    }
  );

  const pageTitle = page === 'machine' ? 'Foundry Machine' : 'Synthetic Refinery';
  const pageSubtitle =
    page === 'machine'
      ? 'Generate thermal energy, containment tanks, assembly stations, and conductive fluid.'
      : 'Refine raw machine output into combat alloys, coolant gels, and high-yield catalysts.';

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-1 border-b border-[#232b36] pb-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-100">
          {pageTitle}
        </h1>
        <p className="text-sm text-slate-400">{pageSubtitle}</p>
      </section>

      {/* Production Lines */}
      <section className="space-y-4" aria-label={`${pageTitle} production lines`}>
        {resourceIds.map((id) => {
          const def = RESOURCE_DEFS[id];
          const line = state.resources[id];
          const cycleMs = getCycleTimeMs(state, id);
          const canAffordGen = canAffordCosts(state, def.generationCosts);
          const isFull = line.amount >= line.maxCapacity;
          const genDisabled = line.manualInProgress || isFull || !canAffordGen;

          const fillPct = Math.min(100, (line.amount / line.maxCapacity) * 100);
          const cyclePct = line.manualInProgress
            ? Math.min(100, (line.manualProgressMs / cycleMs) * 100)
            : line.autoInProgress
              ? Math.min(100, line.autoProgress * 100)
              : 0;

          const effFactor = getEffectiveWorkerOutputFactor(state, id);
          const ratePerSec =
            line.automationEnabled && line.assignedWorkers > 0
              ? (effFactor * 1000) / cycleMs
              : 0;

          const speedCost = getSpeedUpgradeCost(state, id);
          const canAffordSpeed = canAffordCosts(state, [speedCost]);
          const showSpeedCard =
            line.speedLevel > 1 || state.discoveredResources[speedCost.resource];

          const capCost = getCapacityUpgradeCost(state, id);
          const canAffordCap = capCost ? canAffordCosts(state, [capCost]) : false;
          const lockedRareDef = def.capacityLockedByRare
            ? RARE_STRUCTURE_DEFS[def.capacityLockedByRare]
            : null;
          const showCapCard = Boolean(
            (capCost && (line.capacityLevel > 1 || state.discoveredResources[capCost.resource])) ||
              (lockedRareDef && state.discoveredRareResources.emberShard)
          );

          const lineCost = getWorkerLineUpgradeCost(state, id);
          const canAffordLine = canAffordCosts(state, [lineCost]);
          const showLineCard =
            line.workerLineLevel > 1 || state.discoveredResources[lineCost.resource];

          const effCost = getEfficiencyUpgradeCost(state, id);
          const canAffordEff = canAffordCosts(state, [effCost]);
          const effMult = getWorkerEfficiencyMultiplier(state, id);
          const showEffCard =
            line.efficiencyLevel > 1 || state.discoveredResources[effCost.resource];

          const hasAnyUpgradeVisible = showSpeedCard || showCapCard || showLineCard || showEffCard;
          const isExpanded = Boolean(state.expandedUpgrades[id]);

          return (
            <div
              key={id}
              className="rounded-lg border border-[#232b36] bg-[#141921] p-4 sm:p-5 transition-colors"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                {/* Action / Worker Controls */}
                <div className="flex items-center gap-3 md:w-52 shrink-0">
                  {!line.automationEnabled ? (
                    <button
                      type="button"
                      disabled={genDisabled}
                      onClick={() => onGenerateManual(id)}
                      className={`h-11 min-w-[116px] rounded-md border px-4 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                        genDisabled
                          ? 'cursor-not-allowed border-[#2c3442] bg-[#1f2631] text-slate-500'
                          : def.buttonClass
                      }`}
                    >
                      {def.name}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={line.assignedWorkers <= 0}
                        onClick={() => onAdjustWorker(id, -1)}
                        aria-label={`Remove worker from ${def.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2b3444] bg-[#1b222d] text-slate-200 hover:bg-[#252f3e] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <div className="min-w-[60px] text-center font-mono-num text-sm font-medium text-slate-100">
                        {line.assignedWorkers} / {line.workerLineCap}
                      </div>
                      <button
                        type="button"
                        disabled={idleWorkers <= 0 || line.assignedWorkers >= line.workerLineCap}
                        onClick={() => onAdjustWorker(id, 1)}
                        aria-label={`Assign worker to ${def.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-600/80 text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:border-[#2b3444] disabled:bg-[#1b222d] disabled:text-slate-500"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <div className="text-xs text-slate-400 leading-snug">
                    {def.generationCosts.length > 0 ? (
                      <div>
                        Needs{' '}
                        {def.generationCosts
                          .map((c) => `${c.amount} ${RESOURCE_DEFS[c.resource].name}`)
                          .join(' + ')}
                      </div>
                    ) : (
                      <div>No input cost</div>
                    )}
                    {def.hotkey && !line.automationEnabled && (
                      <div className="font-mono-num text-[11px] text-slate-500">
                        Key: {def.hotkey}
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bars */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-200">{def.name}</span>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400">{def.subtitle}</span>
                    </div>
                    <div className="font-mono-num text-sm font-semibold text-slate-100 whitespace-nowrap shrink-0">
                      {formatAmount(line.amount)} / {formatAmount(line.maxCapacity)}
                      {ratePerSec > 0 && (
                        <span className="ml-2 text-xs text-emerald-400">
                          +{formatAmount(ratePerSec)}/s
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Capacity Bar */}
                  <div className="relative h-5 w-full overflow-hidden rounded border border-[#2a3342] bg-[#0d1015]">
                    <div
                      className={`h-full transition-[width] duration-100 ease-linear ${def.barClass}`}
                      style={{ width: `${fillPct}%`, opacity: 0.85 }}
                    />
                    <span className="absolute inset-y-0 right-2.5 flex items-center font-mono-num text-[11px] font-medium text-white drop-shadow">
                      {Math.round(fillPct)}%
                    </span>
                  </div>

                  {/* Cycle Timer Bar */}
                  <div className="h-2 w-full overflow-hidden rounded bg-[#0d1015]">
                    <div
                      className="h-full bg-emerald-400 transition-[width] duration-75 linear"
                      style={{ width: `${cyclePct}%` }}
                    />
                  </div>
                </div>

                {/* Automation Toggle & Details Trigger */}
                <div className="flex items-center gap-2 shrink-0">
                  {state.workers.total > 0 && (
                    <button
                      type="button"
                      onClick={() => onToggleAutomation(id)}
                      className={`h-10 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        line.automationEnabled
                          ? 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/60'
                          : 'border-[#2c3442] bg-[#1a212b] text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {line.automationEnabled ? 'Auto: On' : 'Auto: Off'}
                    </button>
                  )}

                  {hasAnyUpgradeVisible && (
                    <button
                      type="button"
                      onClick={() => onToggleUpgrades(id)}
                      aria-expanded={isExpanded}
                      className="inline-flex h-10 items-center gap-1 rounded-md border border-[#2c3442] bg-[#1a212b] px-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                      <span>Upgrades</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Persistent Expandable Upgrades Grid */}
              {hasAnyUpgradeVisible && isExpanded && (
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#212936] pt-4 sm:grid-cols-2 lg:grid-cols-4">
                  {showSpeedCard && (
                    <div className="flex flex-col justify-between gap-2 rounded-md border border-[#222a36] bg-[#10141b] p-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-slate-200">
                          Cycle Speed · Lv {line.speedLevel}
                        </div>
                        <div className="font-mono-num text-xs text-slate-400">
                          Cycle: {formatDuration(cycleMs)}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAffordSpeed}
                        onClick={() => onUpgradeSpeed(id)}
                        className="h-9 rounded border border-[#2e3848] bg-[#1c2330] px-3 text-xs font-medium text-slate-100 transition-colors hover:border-amber-400/60 hover:bg-[#232c3c] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                      >
                        Upgrade ({formatAmount(speedCost.amount)} {RESOURCE_DEFS[speedCost.resource].name})
                      </button>
                    </div>
                  )}

                  {showCapCard && (
                    <div className="flex flex-col justify-between gap-2 rounded-md border border-[#222a36] bg-[#10141b] p-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-slate-200">
                          Storage Cap · Lv {line.capacityLevel}
                        </div>
                        <div className="font-mono-num text-xs text-slate-400">
                          Max: {formatAmount(line.maxCapacity)}
                        </div>
                      </div>
                      {capCost ? (
                        <button
                          type="button"
                          disabled={!canAffordCap}
                          onClick={() => onUpgradeCapacity(id)}
                          className="h-9 rounded border border-[#2e3848] bg-[#1c2330] px-3 text-xs font-medium text-slate-100 transition-colors hover:border-amber-400/60 hover:bg-[#232c3c] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                        >
                          Expand ({formatAmount(capCost.amount)} {RESOURCE_DEFS[capCost.resource].name})
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 rounded border border-amber-500/25 bg-amber-950/20 px-2.5 py-2 text-[11px] text-amber-300">
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          <span>Requires {lockedRareDef?.name ?? 'Rare Structure'}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {showLineCard && (
                    <div className="flex flex-col justify-between gap-2 rounded-md border border-[#222a36] bg-[#10141b] p-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-slate-200">
                          Worker Slots · Lv {line.workerLineLevel}
                        </div>
                        <div className="font-mono-num text-xs text-slate-400">
                          Line Cap: {line.workerLineCap} workers
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAffordLine}
                        onClick={() => onUpgradeWorkerLine(id)}
                        className="h-9 rounded border border-[#2e3848] bg-[#1c2330] px-3 text-xs font-medium text-slate-100 transition-colors hover:border-amber-400/60 hover:bg-[#232c3c] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                      >
                        Add +2 Slots ({formatAmount(lineCost.amount)} Station)
                      </button>
                    </div>
                  )}

                  {showEffCard && (
                    <div className="flex flex-col justify-between gap-2 rounded-md border border-[#222a36] bg-[#10141b] p-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-slate-200">
                          Worker Output · Lv {line.efficiencyLevel}
                        </div>
                        <div className="font-mono-num text-xs text-slate-400">
                          Yield Factor: {(effMult * 100).toFixed(0)}%
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAffordEff}
                        onClick={() => onUpgradeEfficiency(id)}
                        className="h-9 rounded border border-[#2e3848] bg-[#1c2330] px-3 text-xs font-medium text-slate-100 transition-colors hover:border-amber-400/60 hover:bg-[#232c3c] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                      >
                        Boost ({formatAmount(effCost.amount)} {RESOURCE_DEFS[effCost.resource].name})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Rare-Resource Structures Section (hidden until required rare resources are acquired) */}
      {visibleRareStructureIds.length > 0 && (
        <section className="space-y-4 pt-2" aria-label="Rare resource structures">
          <div className="flex flex-col gap-1 border-b border-[#232b36] pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Ascended Structures
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Impossible machinery that cannot be upgraded with normal resources. Collect rare materials from Expedition battles.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleRareStructureIds.map((structId) => {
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
