import { useEffect, useState } from 'react';
import { ArmoryPage } from './components/ArmoryPage';
import { BottomTabBar, type BottomTabId } from './components/BottomTabBar';
import { ChronicleLogPage } from './components/ChronicleLogPage';
import { ExpeditionPage } from './components/ExpeditionPage';
import { ProductionPage } from './components/ProductionPage';
import { ResourceSummaryStrip } from './components/ResourceSummaryStrip';
import { StoryDialogOverlay } from './components/StoryDialogOverlay';
import { TopBar } from './components/TopBar';
import { useGameEngine } from './hooks/useGameEngine';

type CraftSubTabId = 'machine' | 'refinery' | 'armory';

const CRAFT_SUB_TABS: Array<{ id: CraftSubTabId; label: string }> = [
  { id: 'machine', label: 'Machine' },
  { id: 'refinery', label: 'Refinery' },
  { id: 'armory', label: 'Armory' },
];

export default function App() {
  const { state, idleWorkers, manualStrikeCooldownMs, actions } = useGameEngine();
  const [bottomTab, setBottomTab] = useState<BottomTabId>('craft');
  const [craftSubTab, setCraftSubTab] = useState<CraftSubTabId>('machine');

  const hasOpenDialog = state.dialogQueue.length > 0;

  useEffect(() => {
    if (bottomTab === 'expedition' && !state.unlockedTabs.expedition) {
      setBottomTab('craft');
    }
    if (!state.unlockedTabs[craftSubTab]) {
      setCraftSubTab('machine');
    }
  }, [bottomTab, craftSubTab, state.unlockedTabs]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (hasOpenDialog) {
        if (event.code === 'Space' || event.code === 'Enter') {
          event.preventDefault();
          actions.advanceDialog();
        }
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        actions.generateManual('heat');
      } else if (event.code === 'KeyT') {
        actions.generateManual('tank');
      } else if (event.code === 'KeyS') {
        actions.generateManual('station');
      } else if (event.code === 'KeyF') {
        actions.generateManual('fluid');
      } else if (event.code === 'KeyA' && bottomTab === 'expedition' && state.combat.active) {
        actions.manualStrike();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actions, bottomTab, hasOpenDialog, state.combat.active]);

  const unlockedCraftTabs = CRAFT_SUB_TABS.filter((tab) => state.unlockedTabs[tab.id]);

  return (
    <div className="min-h-screen bg-[#0d1015] text-slate-100 flex flex-col">
      <TopBar
        state={state}
        idleWorkers={idleWorkers}
        onToggleMute={actions.toggleMute}
      />

      <ResourceSummaryStrip state={state} />

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-6 pb-20 sm:px-6">
        {bottomTab === 'craft' && (
          <div className="space-y-6">
            {unlockedCraftTabs.length > 1 && (
              <div
                className="inline-flex items-center gap-1 rounded-lg border border-[#232b36] bg-[#12161e] p-1"
                role="tablist"
                aria-label="Craft production categories"
              >
                {unlockedCraftTabs.map((tab) => {
                  const isActive = craftSubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setCraftSubTab(tab.id)}
                      className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                        isActive
                          ? 'bg-[#1e2633] text-amber-300'
                          : 'text-slate-400 hover:bg-[#171d27] hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}

            {craftSubTab === 'machine' && (
              <ProductionPage
                page="machine"
                state={state}
                idleWorkers={idleWorkers}
                onGenerateManual={actions.generateManual}
                onUpgradeSpeed={actions.upgradeSpeed}
                onUpgradeCapacity={actions.upgradeCapacity}
                onUpgradeWorkerLine={actions.upgradeWorkerLine}
                onUpgradeEfficiency={actions.upgradeEfficiency}
                onToggleUpgrades={actions.toggleResourceUpgrades}
                onToggleAutomation={actions.toggleAutomation}
                onAdjustWorker={actions.adjustWorker}
                onUpgradeRareStructure={actions.upgradeRareStructure}
              />
            )}

            {craftSubTab === 'refinery' && (
              <ProductionPage
                page="refinery"
                state={state}
                idleWorkers={idleWorkers}
                onGenerateManual={actions.generateManual}
                onUpgradeSpeed={actions.upgradeSpeed}
                onUpgradeCapacity={actions.upgradeCapacity}
                onUpgradeWorkerLine={actions.upgradeWorkerLine}
                onUpgradeEfficiency={actions.upgradeEfficiency}
                onToggleUpgrades={actions.toggleResourceUpgrades}
                onToggleAutomation={actions.toggleAutomation}
                onAdjustWorker={actions.adjustWorker}
                onUpgradeRareStructure={actions.upgradeRareStructure}
              />
            )}

            {craftSubTab === 'armory' && (
              <ArmoryPage
                state={state}
                idleWorkers={idleWorkers}
                onTrainWorker={actions.trainWorker}
                onUpgradeBarracks={actions.upgradeBarracks}
                onUpgradeGear={actions.upgradeGear}
                onCraftRation={actions.craftRation}
                onUpgradeRareStructure={actions.upgradeRareStructure}
              />
            )}
          </div>
        )}

        {bottomTab === 'expedition' && (
          <ExpeditionPage
            state={state}
            manualStrikeCooldownMs={manualStrikeCooldownMs}
            onStartExpedition={actions.startExpedition}
            onManualStrike={actions.manualStrike}
            onTriggerGuard={actions.triggerGuard}
            onTriggerOverdrive={actions.triggerOverdrive}
            onUseRation={actions.useRationInBattle}
            onToggleAutoAdvance={actions.toggleAutoAdvance}
            onRetreat={actions.retreatExpedition}
          />
        )}

        {bottomTab === 'log' && <ChronicleLogPage logs={state.logs} />}
      </main>

      <BottomTabBar
        activeBottomTab={bottomTab}
        onSelectBottomTab={setBottomTab}
        state={state}
      />

      <StoryDialogOverlay
        dialogQueue={state.dialogQueue}
        onAdvance={actions.advanceDialog}
      />
    </div>
  );
}
