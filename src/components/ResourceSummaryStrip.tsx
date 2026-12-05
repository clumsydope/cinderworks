import { RARE_RESOURCE_DEFS, RESOURCE_DEFS } from '../data/gameData';
import type { GameState, RareResourceId, ResourceId } from '../types/game';
import { formatAmount } from '../utils/format';

interface ResourceSummaryStripProps {
  state: GameState;
}

const RARE_ORDER: RareResourceId[] = ['emberShard', 'aetherRelic', 'voidCore', 'starIngot'];
const CORE_ORDER: ResourceId[] = ['heat', 'tank', 'station', 'fluid', 'alloy', 'coolant', 'flux', 'catalyst'];

export function ResourceSummaryStrip({ state }: ResourceSummaryStripProps) {
  const unlockedCore = CORE_ORDER.filter((id) => state.resources[id].unlocked);
  const discoveredRare = RARE_ORDER.filter((id) => state.discoveredRareResources[id]);

  return (
    <div className="w-full border-b border-[#1d242e] bg-[#11151c]">
      <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-slate-400 font-medium">Stockpile</span>
          {unlockedCore.map((id, index) => {
            const line = state.resources[id];
            const def = RESOURCE_DEFS[id];
            return (
              <span key={id} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                {index > 0 && <span className="text-slate-700" aria-hidden="true">/</span>}
                <span className="text-slate-400">{def.name}</span>
                <span className="font-mono-num font-medium text-slate-100">
                  {formatAmount(line.amount)}
                  <span className="text-slate-500">/{formatAmount(line.maxCapacity)}</span>
                </span>
              </span>
            );
          })}
        </div>

        {discoveredRare.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-amber-400/90 font-medium">Rare Loot</span>
            {discoveredRare.map((id, index) => {
              const def = RARE_RESOURCE_DEFS[id];
              const count = state.rareResources[id];
              return (
                <span key={id} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  {index > 0 && <span className="text-slate-700" aria-hidden="true">·</span>}
                  <span className="text-slate-400">{def.shortName}</span>
                  <span className={`font-mono-num font-semibold ${count > 0 ? def.colorClass : 'text-slate-500'}`}>
                    {count}
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
