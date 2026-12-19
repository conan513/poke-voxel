import React, { useState } from 'react';
import { SPECIES_MAP } from '../data/speciesRegistry';
import {
  BALL_CONFIG,
  calculateCatchProbability,
  getSpeciesTypes,
  statusLabelHu,
} from '../game/battleEngine';
import { TYPE_COLORS, getMove, getTypeEffectiveness } from '../game/moves';
import type { BagInventory, BallType, BattleState, PokemonInstance, PokemonType } from '../game/types';
import { getBallItemIconUrl } from '../three/cobblemonAssets';

export interface BattleHitPopup {
  side: 'player' | 'enemy';
  text: string;
  tone: 'hit' | 'crit' | 'super' | 'weak' | 'heal' | 'miss';
}

interface BattleOverlayProps {
  battle: BattleState;
  party: PokemonInstance[];
  bag: BagInventory;
  hitPopup?: BattleHitPopup | null;
  onUseMove: (moveIndex: number) => void;
  onThrowBall: (ball: BallType) => void;
  onUsePotion: (kind: 'potion' | 'super_potion') => void;
  onSwitchPokemon: (partyIndex: number) => void;
  onFlee: () => void;
  onCloseAfterEnd: () => void;
}

const POPUP_STYLES: Record<BattleHitPopup['tone'], string> = {
  hit: 'bg-amber-400 text-slate-950 border-amber-200',
  crit: 'bg-rose-500 text-white border-rose-200',
  super: 'bg-emerald-400 text-slate-950 border-emerald-200',
  weak: 'bg-slate-600 text-white border-slate-400',
  heal: 'bg-sky-400 text-slate-950 border-sky-200',
  miss: 'bg-slate-700 text-slate-200 border-slate-500',
};

export const BattleOverlay: React.FC<BattleOverlayProps> = ({
  battle,
  party,
  bag,
  hitPopup,
  onUseMove,
  onThrowBall,
  onUsePotion,
  onSwitchPokemon,
  onFlee,
  onCloseAfterEnd,
}) => {
  const [tab, setTab] = useState<'moves' | 'bag' | 'party'>('moves');

  const playerMon = party[battle.playerPartyIndex];
  const enemyMon = battle.enemyPokemon;
  const playerSp = SPECIES_MAP[playerMon.speciesSlug];
  const enemySp = SPECIES_MAP[enemyMon.speciesSlug];
  const enemyTypes = getSpeciesTypes(enemyMon.speciesSlug);

  const playerHpPct = Math.max(0, Math.min(100, (playerMon.currentHp / playerMon.maxHp) * 100));
  const enemyHpPct = Math.max(0, Math.min(100, (enemyMon.currentHp / enemyMon.maxHp) * 100));
  const xpPct = Math.max(0, Math.min(100, (playerMon.xp / Math.max(1, playerMon.nextLevelXp)) * 100));

  const isAnimating = battle.phase === 'animating';
  const isFinished =
    battle.phase === 'victory' ||
    battle.phase === 'defeat' ||
    battle.phase === 'captured' ||
    battle.phase === 'fled';

  const balls: BallType[] = ['poke_ball', 'great_ball', 'ultra_ball', 'master_ball', 'heal_ball'];

  return (
    <div
      data-testid="battle-overlay"
      data-battle-phase={battle.phase}
      className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 md:p-6"
    >
      {/* Top Status Plates (leaving center 3D duel unobstructed) */}
      <div className="flex items-start justify-between gap-4">
        {/* Enemy Plate */}
        <div className="relative hud-panel rounded-2xl p-3.5 w-72">
          {hitPopup && hitPopup.side === 'enemy' && (
            <div
              className={`absolute -bottom-4 right-3 px-2.5 py-0.5 rounded-lg border text-xs font-display font-bold shadow-lg ${POPUP_STYLES[hitPopup.tone]}`}
            >
              {hitPopup.text}
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-bold text-base text-white truncate">
              {battle.mode === 'pvp' ? `${battle.pvpOpponentName}: ` : 'Vad '}
              {enemySp?.name ?? enemyMon.speciesSlug}
              {enemyMon.shiny ? ' *' : ''}
            </span>
            <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
              Lv.{enemyMon.level}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1 text-[11px]">
            {enemyTypes.map((t, idx) => (
              <React.Fragment key={t}>
                {idx > 0 && <span className="text-slate-500">·</span>}
                <span className="font-semibold" style={{ color: TYPE_COLORS[t].bg }}>
                  {TYPE_COLORS[t].labelHu}
                </span>
              </React.Fragment>
            ))}
            {enemyMon.status !== 'none' && (
              <span className="ml-auto px-1.5 py-0.5 rounded bg-rose-600/90 text-white font-bold text-[10px]">
                {statusLabelHu(enemyMon.status)}
              </span>
            )}
          </div>

          <div className="mt-2.5">
            <div className="w-full h-2.5 bg-slate-950/90 rounded-full overflow-hidden border border-white/5">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${enemyHpPct}%`,
                  backgroundColor: enemyHpPct > 50 ? '#22c55e' : enemyHpPct > 20 ? '#f59e0b' : '#ef4444',
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono-num text-slate-300 mt-1">
              <span>HP</span>
              <span>
                {enemyMon.currentHp}/{enemyMon.maxHp}
              </span>
            </div>
          </div>
        </div>

        {/* Player Active Cobblemon Plate */}
        <div className="relative hud-panel rounded-2xl p-3.5 w-72">
          {hitPopup && hitPopup.side === 'player' && (
            <div
              className={`absolute -bottom-4 left-3 px-2.5 py-0.5 rounded-lg border text-xs font-display font-bold shadow-lg ${POPUP_STYLES[hitPopup.tone]}`}
            >
              {hitPopup.text}
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-bold text-base text-white truncate">
              {playerSp?.name ?? playerMon.speciesSlug}
              {playerMon.shiny ? ' *' : ''}
            </span>
            <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
              Lv.{playerMon.level}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1 text-[11px]">
            {getSpeciesTypes(playerMon.speciesSlug).map((t, idx) => (
              <React.Fragment key={t}>
                {idx > 0 && <span className="text-slate-500">·</span>}
                <span className="font-semibold" style={{ color: TYPE_COLORS[t].bg }}>
                  {TYPE_COLORS[t].labelHu}
                </span>
              </React.Fragment>
            ))}
            {playerMon.status !== 'none' && (
              <span className="ml-auto px-1.5 py-0.5 rounded bg-rose-600/90 text-white font-bold text-[10px]">
                {statusLabelHu(playerMon.status)}
              </span>
            )}
          </div>

          <div className="mt-2.5">
            <div className="w-full h-2.5 bg-slate-950/90 rounded-full overflow-hidden border border-white/5">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${playerHpPct}%`,
                  backgroundColor: playerHpPct > 50 ? '#22c55e' : playerHpPct > 20 ? '#f59e0b' : '#ef4444',
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono-num text-slate-300 mt-1">
              <span>HP</span>
              <span>
                {playerMon.currentHp}/{playerMon.maxHp}
              </span>
            </div>
            <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden mt-1.5">
              <div className="h-full bg-sky-400 transition-all duration-300" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Dock: Battle Log + Command Panel */}
      <div className="pointer-events-auto max-w-4xl w-full mx-auto hud-panel rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Battle Log */}
        <div className="md:col-span-5 hud-subcard rounded-xl p-3 flex flex-col justify-between min-h-[120px]">
          <div className="space-y-1 text-xs text-slate-200 max-h-28 overflow-y-auto">
            {battle.logs.slice(-5).map((line, i) => (
              <p key={i} className={i === battle.logs.slice(-5).length - 1 ? 'text-amber-300 font-semibold' : ''}>
                {line}
              </p>
            ))}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-num pt-2 border-t border-white/10">
            Kör #{battle.turn}
            {battle.waitingForPvpMove
              ? ' · Várakozás az ellenfélre...'
              : isAnimating
                ? ' · Akció folyamatban...'
                : ''}
          </div>
        </div>

        {/* Tactical Action Dock */}
        <div className="md:col-span-7 flex flex-col gap-2.5">
          {isFinished ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-3">
              <p className="font-display font-bold text-lg text-white">
                {battle.phase === 'captured' && 'Sikeres befogás!'}
                {battle.phase === 'victory' && 'Győzelem!'}
                {battle.phase === 'defeat' && 'Vereség — Csapatod gyógyul az Oltárnál.'}
                {battle.phase === 'fled' && 'Sikeresen elmenekültél.'}
              </p>
              <button
                type="button"
                onClick={onCloseAfterEnd}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-slate-950 font-display font-extrabold text-sm shadow-[0_8px_20px_rgba(251,191,36,0.25)] cursor-pointer transition-all"
              >
                Vissza a világba
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isAnimating}
                  onClick={() => setTab('moves')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                    tab === 'moves' ? 'bg-amber-400 text-slate-950' : 'hud-subcard text-slate-200 hover:border-white/25'
                  }`}
                >
                  Támadások
                </button>
                {battle.mode === 'wild' && (
                  <button
                    type="button"
                    disabled={isAnimating}
                    onClick={() => setTab('bag')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                      tab === 'bag' ? 'bg-amber-400 text-slate-950' : 'hud-subcard text-slate-200 hover:border-white/25'
                    }`}
                  >
                    Táska & Labdák
                  </button>
                )}
                <button
                  type="button"
                  disabled={isAnimating}
                  onClick={() => setTab('party')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                    tab === 'party' ? 'bg-amber-400 text-slate-950' : 'hud-subcard text-slate-200 hover:border-white/25'
                  }`}
                >
                  Csere
                </button>
                {battle.mode === 'wild' && (
                  <button
                    type="button"
                    disabled={isAnimating}
                    onClick={onFlee}
                    className="ml-auto px-3.5 py-1.5 rounded-lg text-xs font-semibold hud-subcard hover:bg-rose-600/80 hover:border-rose-400/50 disabled:opacity-50 text-slate-200 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Menekülés
                  </button>
                )}
              </div>

              {tab === 'moves' && (
                <div className="grid grid-cols-2 gap-2">
                  {playerMon.moves.map((m, idx) => {
                    const def = getMove(m.moveId);
                    const tColor = TYPE_COLORS[def.type as PokemonType];
                    const eff = def.category === 'status' ? 1 : getTypeEffectiveness(def.type, enemyTypes);
                    return (
                      <button
                        key={m.moveId}
                        type="button"
                        disabled={isAnimating || battle.waitingForPvpMove || m.pp <= 0}
                        onClick={() => onUseMove(idx)}
                        className="p-2.5 rounded-xl hud-subcard hover:border-amber-400/60 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 text-left transition-all duration-150 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-sm text-white truncate">
                            {def.huName}
                          </span>
                          <span
                            className="text-[11px] font-bold shrink-0"
                            style={{ color: tColor.bg }}
                          >
                            {tColor.labelHu}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 font-mono-num">
                          <span>
                            Erő: {def.power || '-'} · PP {m.pp}/{m.maxPp}
                          </span>
                          {eff >= 2 && <span className="text-emerald-400 font-bold">2× Szuper</span>}
                          {eff > 0 && eff < 1 && <span className="text-amber-400">0.5× Gyenge</span>}
                          {eff === 0 && <span className="text-rose-400">0× Hatástalan</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {tab === 'bag' && battle.mode === 'wild' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {balls.map((ball) => {
                    const count = bag[ball];
                    const pct = Math.round(calculateCatchProbability(enemyMon, ball) * 100);
                    const iconUrl = getBallItemIconUrl(ball);
                    return (
                      <button
                        key={ball}
                        type="button"
                        disabled={count <= 0}
                        onClick={() => onThrowBall(ball)}
                        className="p-2 rounded-xl hud-subcard hover:border-amber-400/60 disabled:opacity-40 flex items-center gap-2 text-left cursor-pointer transition-colors"
                      >
                        {iconUrl && (
                          <img src={iconUrl} alt="" referrerPolicy="no-referrer" className="w-6 h-6 pixelated" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {BALL_CONFIG[ball].labelHu} ({count})
                          </div>
                          <div className="text-[11px] font-mono-num text-sky-300">
                            Esély: ~{pct}%
                          </div>
                        </div>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={bag.potion <= 0 || playerMon.currentHp >= playerMon.maxHp}
                    onClick={() => onUsePotion('potion')}
                    className="p-2 rounded-xl hud-subcard hover:border-emerald-400/60 disabled:opacity-40 text-left cursor-pointer transition-colors"
                  >
                    <div className="text-xs font-semibold text-white">Bájital ({bag.potion})</div>
                    <div className="text-[11px] text-emerald-300">+25 HP gyógyítás</div>
                  </button>
                </div>
              )}

              {tab === 'party' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {party.map((mon, idx) => {
                    const sp = SPECIES_MAP[mon.speciesSlug];
                    const disabled = idx === battle.playerPartyIndex || mon.currentHp <= 0;
                    return (
                      <button
                        key={mon.uid}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          onSwitchPokemon(idx);
                          setTab('moves');
                        }}
                        className="p-2 rounded-xl hud-subcard hover:border-amber-400/60 disabled:opacity-45 text-left cursor-pointer transition-colors"
                      >
                        <div className="text-xs font-semibold text-white truncate">
                          {sp?.name ?? mon.speciesSlug} (Lv.{mon.level})
                        </div>
                        <div className="text-[11px] font-mono-num text-slate-300">
                          HP: {mon.currentHp}/{mon.maxHp}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
