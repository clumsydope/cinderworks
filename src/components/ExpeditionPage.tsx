import { CheckCircle2, Flame, Heart, Lock, Shield, Skull, Sword, Zap } from 'lucide-react';
import { RARE_RESOURCE_DEFS, SECTORS } from '../data/gameData';
import { getPlayerCombatStats } from '../hooks/useGameEngine';
import type { EnemyDefinition, GameState } from '../types/game';
import { formatAmount } from '../utils/format';

interface ExpeditionPageProps {
  state: GameState;
  manualStrikeCooldownMs: number;
  onStartExpedition: (sectorId: string) => void;
  onManualStrike: () => void;
  onTriggerGuard: () => void;
  onTriggerOverdrive: () => void;
  onUseRation: () => void;
  onToggleAutoAdvance: () => void;
  onRetreat: () => void;
}

function EnemySilhouetteSvg({ silhouette }: { silhouette: EnemyDefinition['silhouette'] }) {
  switch (silhouette) {
    case 'hound':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="22,88 36,52 72,44 96,34 106,46 88,62 94,92 78,92 72,70 46,72 36,92" fill="#2b1f22" stroke="#f97316" strokeWidth="2.5" />
          <circle cx="92" cy="44" r="4" fill="#fb923c" />
          <line x1="48" y1="54" x2="68" y2="52" stroke="#fdba74" strokeWidth="2" />
          <line x1="45" y1="62" x2="66" y2="60" stroke="#fdba74" strokeWidth="2" />
        </svg>
      );
    case 'scavenger':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <rect x="40" y="24" width="38" height="44" rx="6" fill="#232a35" stroke="#eab308" strokeWidth="2.5" />
          <circle cx="52" cy="42" r="5" fill="#fde047" />
          <circle cx="67" cy="42" r="3" fill="#fde047" />
          <path d="M24 58 L40 48 M78 48 L100 32 L106 40 L84 60" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M48 68 L44 102 M70 68 L74 102" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'golem':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="30,30 90,30 100,68 82,102 38,102 20,68" fill="#241c1a" stroke="#ef4444" strokeWidth="3" />
          <circle cx="60" cy="60" r="14" fill="#7f1d1d" stroke="#f97316" strokeWidth="2.5" />
          <circle cx="60" cy="60" r="6" fill="#fbbf24" />
          <line x1="44" y1="40" x2="76" y2="40" stroke="#f87171" strokeWidth="3" />
        </svg>
      );
    case 'wraith':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <path d="M60 18 C82 18 92 42 86 72 L96 98 L72 86 L60 102 L48 86 L24 98 L34 72 C28 42 38 18 60 18 Z" fill="#16222f" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="52" cy="46" r="4" fill="#7dd3fc" />
          <circle cx="68" cy="46" r="4" fill="#7dd3fc" />
          <circle cx="60" cy="66" r="7" fill="none" stroke="#38bdf8" strokeWidth="2" />
        </svg>
      );
    case 'knight':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="60,16 82,34 78,86 60,104 42,86 38,34" fill="#1e1b2e" stroke="#a855f7" strokeWidth="2.5" />
          <line x1="48" y1="44" x2="72" y2="44" stroke="#e9d5ff" strokeWidth="3" />
          <line x1="94" y1="22" x2="80" y2="88" stroke="#c084fc" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'titan':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="60,12 96,36 88,96 60,108 32,96 24,36" fill="#231d14" stroke="#facc15" strokeWidth="3" />
          <circle cx="60" cy="54" r="16" fill="none" stroke="#fde047" strokeWidth="2.5" />
          <circle cx="60" cy="54" r="7" fill="#fef08a" />
          <line x1="32" y1="54" x2="88" y2="54" stroke="#eab308" strokeWidth="2" />
        </svg>
      );
  }
}

export function ExpeditionPage({
  state,
  manualStrikeCooldownMs,
  onStartExpedition,
  onManualStrike,
  onTriggerGuard,
  onTriggerOverdrive,
  onUseRation,
  onToggleAutoAdvance,
  onRetreat,
}: ExpeditionPageProps) {
  const stats = getPlayerCombatStats(state);
  const { combat } = state;
  const activeSector = SECTORS.find((s) => s.id === combat.sectorId) ?? SECTORS[0];
  const now = Date.now();
  const playerHitRecent = now - combat.lastPlayerHitAt < 220;
  const enemyHitRecent = now - combat.lastEnemyHitAt < 220;

  const playerHpPct = Math.max(0, Math.min(100, (combat.playerHp / Math.max(1, combat.playerMaxHp)) * 100));
  const enemyHpPct = Math.max(0, Math.min(100, (combat.enemyHp / Math.max(1, combat.enemyMaxHp)) * 100));
  const playerAtbPct = Math.min(100, (combat.playerAttackTimerMs / stats.attackIntervalMs) * 100);
  const enemyAtbPct = Math.min(100, (combat.enemyAttackTimerMs / Math.max(1, combat.enemyAttackIntervalMs)) * 100);

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#232b36] pb-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-100">
            Frontier Expeditions
          </h1>
          <p className="text-sm text-slate-400">
            Venture beyond the blast doors to recover rare relics required to ascend impossible structures.
          </p>
        </div>
        <div className="font-mono-num text-xs text-slate-300">
          Your Power: <span className="font-semibold text-amber-300">{stats.powerRating}</span>
          <span className="mx-2 text-slate-600">·</span>
          Victories: <span className="font-semibold text-slate-100">{state.totalBattlesWon}</span>
        </div>
      </section>

      {/* Active Battle Arena */}
      {combat.active ? (
        <section className="rounded-lg border border-[#2b3444] bg-[#131820] p-5 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#212936] pb-3">
            <div className="space-y-0.5">
              <div className="text-xs font-medium text-amber-400">
                {activeSector.name} · Wave {combat.encounterIndex + 1} / {activeSector.encountersBeforeBoss + 1}
                {combat.enemyRole === 'boss' && ' · Sector Guardian'}
              </div>
              <h2 className="font-display text-xl font-bold text-slate-100">
                Engaging {combat.enemyName}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleAutoAdvance}
                className={`h-9 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  combat.autoAdvance
                    ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
                    : 'border-[#2c3442] bg-[#1a212b] text-slate-300'
                }`}
              >
                {combat.autoAdvance ? 'Loop Sector: On' : 'Loop Sector: Off'}
              </button>
              <button
                type="button"
                onClick={onRetreat}
                className="h-9 rounded-md border border-rose-500/40 bg-rose-950/40 px-3 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-900/50 whitespace-nowrap"
              >
                Retreat
              </button>
            </div>
          </div>

          {/* Combatants Stage */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Player Card */}
            <div
              className={`rounded-lg border border-[#252e3d] bg-[#0e1218] p-4 space-y-4 transition-transform duration-100 ${
                enemyHitRecent ? '-translate-x-1 border-rose-500/60' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-display text-base font-semibold text-slate-100">
                    Vanguard Rig
                  </div>
                  <div className="font-mono-num text-xs text-slate-400">
                    ATK {stats.attack} · DEF {stats.defense} · Crit {Math.round(stats.critChance * 100)}%
                  </div>
                </div>
                {combat.guardActive && (
                  <span className="font-mono-num text-xs font-semibold text-sky-300">
                    Bracing (-65% DMG)
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between font-mono-num text-xs">
                  <span className="text-slate-400">Integrity</span>
                  <span className="text-slate-100">
                    {formatAmount(combat.playerHp)} / {formatAmount(combat.playerMaxHp)}
                    {enemyHitRecent && combat.lastDamageTaken > 0 && (
                      <span className="ml-2 text-rose-400">-{combat.lastDamageTaken}</span>
                    )}
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded border border-[#26303f] bg-[#151b24]">
                  <div
                    className="h-full bg-emerald-500 transition-[width] duration-100"
                    style={{ width: `${playerHpPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between font-mono-num text-[11px] text-slate-400">
                    <span>Auto-Strike</span>
                    <span>{Math.round(playerAtbPct)}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded bg-[#18202c]">
                    <div
                      className="h-full bg-sky-400 transition-[width] duration-75 linear"
                      style={{ width: `${playerAtbPct}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono-num text-[11px] text-slate-400">
                    <span>Overdrive</span>
                    <span className={combat.overdriveCharge >= 100 ? 'text-amber-300 font-semibold' : ''}>
                      {combat.overdriveCharge}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded bg-[#18202c]">
                    <div
                      className="h-full bg-amber-400 transition-[width] duration-150"
                      style={{ width: `${combat.overdriveCharge}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Enemy Card */}
            <div
              className={`rounded-lg border border-[#252e3d] bg-[#0e1218] p-4 flex flex-col justify-between gap-4 transition-transform duration-100 ${
                playerHitRecent ? 'translate-x-1 border-amber-400/70' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-semibold text-slate-100">
                      {combat.enemyName}
                    </span>
                    {combat.enemyRole === 'boss' && (
                      <Skull className="h-4 w-4 text-rose-400" aria-hidden="true" />
                    )}
                  </div>
                  <div className="font-mono-num text-xs text-slate-400">
                    Attack {combat.enemyAttack} ·{' '}
                    {combat.stunTimerMs > 0 ? (
                      <span className="text-amber-300 font-semibold">
                        Stunned ({(combat.stunTimerMs / 1000).toFixed(1)}s)
                      </span>
                    ) : (
                      <span>Next hit in {((combat.enemyAttackIntervalMs - combat.enemyAttackTimerMs) / 1000).toFixed(1)}s</span>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  <EnemySilhouetteSvg silhouette={combat.enemySilhouette} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="space-y-1">
                  <div className="flex justify-between font-mono-num text-xs">
                    <span className="text-slate-400">Hostile Armor</span>
                    <span className="text-slate-100">
                      {formatAmount(combat.enemyHp)} / {formatAmount(combat.enemyMaxHp)}
                      {playerHitRecent && combat.lastDamageDealt > 0 && (
                        <span className={`ml-2 ${combat.lastHitCritical ? 'text-amber-300 font-bold' : 'text-orange-300'}`}>
                          -{combat.lastDamageDealt}
                          {combat.lastHitCritical ? '!' : ''}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-4 w-full overflow-hidden rounded border border-[#26303f] bg-[#151b24]">
                    <div
                      className="h-full bg-rose-500 transition-[width] duration-100"
                      style={{ width: `${enemyHpPct}%` }}
                    />
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded bg-[#18202c]">
                  <div
                    className="h-full bg-rose-400/80 transition-[width] duration-75 linear"
                    style={{ width: `${combat.stunTimerMs > 0 ? 0 : enemyAtbPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Combat Action Controls */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button
              type="button"
              disabled={manualStrikeCooldownMs > 0}
              onClick={onManualStrike}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-orange-500/50 bg-orange-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-500 disabled:opacity-60 whitespace-nowrap"
            >
              <Sword className="h-4 w-4" />
              <span>Strike (A)</span>
            </button>

            <button
              type="button"
              disabled={combat.guardActive}
              onClick={onTriggerGuard}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-sky-500/40 bg-sky-900/60 px-4 text-sm font-semibold text-sky-100 transition-colors hover:bg-sky-800/70 disabled:opacity-50 whitespace-nowrap"
            >
              <Shield className="h-4 w-4" />
              <span>{combat.guardActive ? 'Bracing' : 'Brace'}</span>
            </button>

            <button
              type="button"
              disabled={combat.overdriveCharge < 100}
              onClick={onTriggerOverdrive}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-amber-500/50 bg-amber-600 px-4 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:border-[#2c3442] disabled:bg-[#1f2631] disabled:text-slate-500 whitespace-nowrap"
            >
              <Zap className="h-4 w-4" />
              <span>Overdrive ({combat.overdriveCharge}%)</span>
            </button>

            <button
              type="button"
              disabled={state.rations <= 0 || combat.playerHp >= combat.playerMaxHp}
              onClick={onUseRation}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-900/50 px-4 text-sm font-semibold text-emerald-100 transition-colors hover:bg-emerald-800/60 disabled:cursor-not-allowed disabled:border-[#2c3442] disabled:bg-[#1f2631] disabled:text-slate-500 whitespace-nowrap"
            >
              <Heart className="h-4 w-4" />
              <span>Ration ({state.rations})</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-lg border border-[#232b36] bg-[#141921] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-display text-base font-semibold text-slate-100">
              Ready for Deployment
            </div>
            <p className="text-xs text-slate-400">
              Select an unlocked sector below to begin combat and collect rare materials.
            </p>
          </div>
          <div className="font-mono-num text-xs text-slate-300">
            Rations Ready: <span className="text-emerald-400 font-semibold">{state.rations}</span>
          </div>
        </section>
      )}

      {/* Sector Selection Grid */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-100">
          Expedition Sectors
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SECTORS.map((sector, idx) => {
            const unlocked = idx === 0 || state.sectorsCleared.includes(SECTORS[idx - 1].id);
            const cleared = state.sectorsCleared.includes(sector.id);
            const isCurrent = combat.active && combat.sectorId === sector.id;
            const rareDropNames = Array.from(
              new Set([
                ...sector.enemies.flatMap((e) => e.lootTable.map((l) => l.rare)),
                ...sector.boss.lootTable.map((l) => l.rare),
              ])
            );

            return (
              <div
                key={sector.id}
                className={`flex flex-col justify-between gap-4 rounded-lg border p-5 ${
                  isCurrent
                    ? 'border-amber-500/50 bg-[#181e28]'
                    : unlocked
                      ? 'border-[#232b36] bg-[#141921]'
                      : 'border-[#1d232d] bg-[#101319] opacity-70'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num text-amber-400 font-medium">
                      {sector.dangerLabel} · Rec. Power {sector.recommendedPower}
                    </span>
                    {cleared ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Cleared
                      </span>
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Lock className="h-3.5 w-3.5" />
                        Clear Sector {idx} first
                      </span>
                    ) : null}
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-100">
                    {sector.name}
                  </h3>
                  <p className="text-xs text-slate-400">{sector.subtitle}</p>

                  <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="text-slate-500">Rare Drops:</span>
                    {rareDropNames.map((rareId) => {
                      const def = RARE_RESOURCE_DEFS[rareId];
                      return (
                        <span key={rareId} className={`font-medium ${def.colorClass}`}>
                          {def.name}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#212936] pt-3">
                  <span className="font-mono-num text-xs text-slate-400">
                    Boss: {sector.boss.name}
                  </span>
                  <button
                    type="button"
                    disabled={!unlocked || isCurrent}
                    onClick={() => onStartExpedition(sector.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-amber-500/50 bg-amber-600 px-4 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:border-[#2c3442] disabled:bg-[#1f2631] disabled:text-slate-500 whitespace-nowrap"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    <span>{isCurrent ? 'In Combat' : 'Deploy'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
