/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Award, BarChart2, Coins, Settings, Database, Trash2, Download, ToggleLeft, ToggleRight, Radio, Volume2, VolumeX } from 'lucide-react';
import { AppState, GameSettings, Ticket, Draw, Player, GlobalStats } from '../types';
import { calculateGlobalStats, calculateNumberFrequency, exportAnalyticsCSV, exportStateJSON } from '../utils';
import { audio } from '../audio';

interface ModalsProps {
  statsOpen: boolean;
  settingsOpen: boolean;
  onCloseStats: () => void;
  onCloseSettings: () => void;
  state: AppState;
  onSaveSettings: (settings: GameSettings) => void;
  onResetDatabase: () => void;
}

export const Modals: React.FC<ModalsProps> = ({
  statsOpen,
  settingsOpen,
  onCloseStats,
  onCloseSettings,
  state,
  onSaveSettings,
  onResetDatabase
}) => {
  // Settings edit states
  const [editDrawSize, setEditDrawSize] = useState(state.settings.draw_size);
  const [editJackpotMode, setEditJackpotMode] = useState(state.settings.jackpot_mode);
  const [editJackpotPct, setEditJackpotPct] = useState(state.settings.jackpot_percentage);
  const [editResetValue, setEditResetValue] = useState(state.settings.jackpot_reset_value);
  const [editFixedAmount, setEditFixedAmount] = useState(state.settings.fixed_jackpot_amount);
  const [editDefaultTicket, setEditDefaultTicket] = useState(state.settings.default_ticket_value);
  const [editSoundEnabled, setEditSoundEnabled] = useState(state.settings.sound_enabled);
  const [editSalesCountdownDuration, setEditSalesCountdownDuration] = useState(state.settings.sales_countdown_duration || 90);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!statsOpen && !settingsOpen) return null;

  const globalStats = calculateGlobalStats(state.tickets, state.draws, state.players);
  const frequency = calculateNumberFrequency(state.draws);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('fr-FR').format(val) + " Ar";
  };

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    audio.playTick();
    onSaveSettings({
      draw_size: editDrawSize,
      jackpot_mode: editJackpotMode,
      jackpot_percentage: editJackpotPct,
      jackpot_reset_value: editResetValue,
      fixed_jackpot_amount: editFixedAmount,
      default_ticket_value: editDefaultTicket,
      sound_enabled: editSoundEnabled,
      sales_countdown_duration: editSalesCountdownDuration
    });
    onCloseSettings();
  };

  const handleResetSystem = () => {
    if (confirmReset) {
      audio.playBeep();
      onResetDatabase();
      setConfirmReset(false);
      onCloseSettings();
    } else {
      audio.playTick();
      setConfirmReset(true);
    }
  };

  return (
    <>
      {/* 1. STATS / ANALYTICS MODAL */}
      {statsOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="casino-glass-dark rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col relative border border-casino-gold/30">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-casino-gold" />
                <h2 className="font-display font-extrabold text-base text-casino-gold tracking-widest uppercase">
                  RAPPORT & ANALYTICS DU CASINO
                </h2>
              </div>
              <button
                onClick={() => { audio.playTick(); onCloseStats(); }}
                className="p-1 text-gray-400 hover:text-white rounded bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {/* Global Financial metrics cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 font-mono">
                <div className="bg-black/30 border border-white/5 p-3 rounded-xl leading-tight">
                  <span className="text-[9px] text-gray-500 uppercase block">Tours Joués</span>
                  <span className="text-lg font-bold text-white">{globalStats.total_draws}</span>
                </div>
                <div className="bg-black/30 border border-white/5 p-3 rounded-xl leading-tight">
                  <span className="text-[9px] text-gray-500 uppercase block">Tickets vendus</span>
                  <span className="text-lg font-bold text-white">{globalStats.total_tickets_sold}</span>
                </div>
                <div className="bg-black/30 border border-white/5 p-3 rounded-xl leading-tight">
                  <span className="text-[9px] text-gray-500 uppercase block">Total Joueurs</span>
                  <span className="text-lg font-bold text-white">{globalStats.total_players}</span>
                </div>
                <div className="bg-black/30 border border-casino-green/20 p-3 rounded-xl leading-tight bg-casino-green/5">
                  <span className="text-[9px] text-casino-green/70 uppercase block">Recettes (Ar)</span>
                  <span className="text-base font-bold text-casino-green">{formatCurrency(globalStats.total_revenue)}</span>
                </div>
                <div className="bg-black/30 border border-orange-500/20 p-3 rounded-xl leading-tight bg-orange-500/5">
                  <span className="text-[9px] text-orange-400 uppercase block">Gains (Ar)</span>
                  <span className="text-base font-bold text-orange-400">{formatCurrency(globalStats.total_payouts)}</span>
                </div>
                <div className="bg-black/30 border border-casino-gold/20 p-3 rounded-xl leading-tight bg-casino-gold/5">
                  <span className="text-[9px] text-casino-gold/70 uppercase block">Profit Net</span>
                  <span className="text-base font-bold text-casino-gold text-neon-gold">{formatCurrency(globalStats.total_profit)}</span>
                </div>
              </div>

              {/* Leaderboard and Hall of Fame lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Winner Hall Of fame */}
                <div className="bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col max-h-[300px]">
                  <h3 className="font-display font-bold text-xs text-casino-gold border-b border-white/10 pb-2 mb-2 uppercase flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-casino-gold" />
                    🥇 CLASSEMENT JOUEURS (LEADERBOARD)
                  </h3>
                  <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 text-xs font-mono">
                    {Object.keys(state.players).length === 0 ? (
                      <span className="text-gray-500 italic p-3 text-center">Aucune donnée disponible</span>
                    ) : (
                      (Object.values(state.players) as Player[])
                        .sort((a, b) => b.total_winnings - a.total_winnings)
                        .map((player, idx) => (
                          <div
                            key={player.player_id}
                            className="flex items-center justify-between p-2 bg-white/5 rounded border border-white/5"
                          >
                            <span className="font-sans font-bold text-white">
                              {idx + 1}. {player.name}
                            </span>
                            <div className="text-right">
                              <span className="text-casino-gold font-bold block">{formatCurrency(player.total_winnings)}</span>
                              <span className="text-[9px] text-gray-500 block">
                                {player.tickets_count} tickets ach.
                              </span>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                {/* Drawn numbers statistics - full scroll matrix */}
                <div className="bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col max-h-[300px]">
                  <h3 className="font-display font-bold text-xs text-casino-blue border-b border-white/10 pb-2 mb-2 uppercase flex items-center gap-1.5">
                    <BarChart2 className="w-4 h-4 text-casino-blue" />
                    📊 FRÉQUENCE GÉNÉRALE DES NUMÉROS (1À90)
                  </h3>
                  <div className="flex-1 overflow-y-auto p-1">
                    <div className="grid grid-cols-5 gap-2 text-[10px] font-mono">
                      {Object.entries(frequency).map(([num, count]) => {
                        const pct = state.draws.length > 0 
                          ? Math.round((count / (state.draws.length * state.settings.draw_size)) * 100) 
                          : 0;
                        return (
                          <div key={num} className="bg-white/5 border border-white/5 rounded p-1 flex items-center justify-between">
                            <span className="font-bold text-white">{num}</span>
                            <div className="text-right">
                              <span className="text-casino-blue">{count}x</span>
                              <span className="text-[8px] text-gray-500 block">{pct}%</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual custom simple chart: ASCII / CSS bar graph for Top 10 drawn numbers */}
              <div className="bg-black/30 border border-white/5 p-4 rounded-xl font-mono text-xs">
                <h4 className="text-casino-gold font-display font-bold text-xs mb-3">HISTOGRAMME DES 10 NUMÉROS LES PLUS SORTIS</h4>
                <div className="flex flex-col gap-2">
                  {state.draws.length === 0 ? (
                    <span className="text-gray-500 italic text-center py-2 block">Aucune statistique disponible. Lancez un tirage !</span>
                  ) : (
                    Object.entries(frequency)
                      .map(([num, count]) => ({ num: parseInt(num), count }))
                      .sort((a, b) => b.count - a.count)
                      .slice(0, 10)
                      .map((item) => {
                        const maxCount = Math.max(...Object.values(frequency));
                        const pctWidth = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                        return (
                          <div key={item.num} className="flex items-center gap-2">
                            <span className="w-6 text-right text-white font-bold">{item.num}</span>
                            <div className="flex-1 h-3 bg-black/40 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-casino-gold to-casino-gold-dark rounded-full transition-all duration-500" 
                                style={{ width: `${pctWidth}%` }}
                              />
                            </div>
                            <span className="w-8 text-casino-gold text-right">{item.count}x</span>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            </div>

            {/* Footer with CSV / JSON exports */}
            <div className="border-t border-white/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4 bg-black/45">
              <span className="text-[10px] font-mono text-gray-500">FORMATS SUPPORTES: CSV RAPPORT ET JSON SAUVEGARDE</span>
              <div className="flex gap-3">
                <button
                  onClick={() => { audio.playTick(); exportAnalyticsCSV(state); }}
                  className="px-4 py-2 bg-casino-blue/20 hover:bg-casino-blue/30 text-casino-blue border border-casino-blue/40 rounded-lg font-mono font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  EXPORTER REPORT (CSV)
                </button>
                <button
                  onClick={() => { audio.playTick(); exportStateJSON(state); }}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg font-mono text-xs flex items-center gap-2 cursor-pointer"
                >
                  <Database className="w-4 h-4" />
                  SAUVEGARDE (JSON)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SETTINGS / CONFIGURATIONS MODAL */}
      {settingsOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="casino-glass-dark rounded-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col relative border border-casino-gold/30">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-casino-gold animate-spin" />
                <h2 className="font-display font-extrabold text-base text-casino-gold tracking-widest uppercase">
                  CONFIGURATION SYSTEME
                </h2>
              </div>
              <button
                onClick={() => { audio.playTick(); onCloseSettings(); }}
                className="p-1 text-gray-400 hover:text-white rounded bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSettingsSubmit} className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              
              {/* Sound parameters */}
              <div className="bg-black/30 border border-white/5 p-4 rounded-xl">
                <h3 className="font-display font-bold text-xs text-white mb-3 uppercase flex items-center gap-2">
                  {editSoundEnabled ? <Volume2 className="w-4 h-4 text-casino-green" /> : <VolumeX className="w-4 h-4 text-casino-red" />}
                  Contrôle des Effets Sonores (Dynamic Synthesizer)
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-gray-400">Activer les beeps, alarmes et bruits de billes offline :</span>
                  <button
                    type="button"
                    onClick={() => {
                      audio.setEnabled(!editSoundEnabled);
                      setEditSoundEnabled(!editSoundEnabled);
                      audio.playTick();
                    }}
                    className={`px-4 py-1.5 rounded-lg border font-mono font-bold text-xs ${
                      editSoundEnabled 
                        ? 'bg-casino-green/20 text-casino-green border-casino-green' 
                        : 'bg-casino-red/20 text-casino-red border-casino-red'
                    }`}
                  >
                    {editSoundEnabled ? 'SON ACTIF' : 'SON MUTÉ'}
                  </button>
                </div>
              </div>

              {/* Round settings */}
              <div className="bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col gap-4">
                <h3 className="font-display font-bold text-xs text-casino-blue mb-1 uppercase flex items-center gap-2">
                  <Radio className="w-4 h-4 text-casino-blue animate-pulse" />
                  Règles de Jeu (Tirages)
                </h3>

                {/* Draw size */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400">Taille du tirage (boules tirées) :</span>
                  <input
                    type="number"
                    min="5"
                    max="45"
                    value={editDrawSize}
                    onChange={(e) => setEditDrawSize(Math.max(5, Math.min(45, parseInt(e.target.value) || 20)))}
                    className="w-20 px-2 py-1 bg-black/60 border border-white/10 rounded text-center text-white font-bold"
                  />
                </div>

                {/* Default Ticket price */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400">Prix par défaut du ticket (Ar) :</span>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    value={editDefaultTicket}
                    onChange={(e) => setEditDefaultTicket(Math.max(100, parseInt(e.target.value) || 1000))}
                    className="w-28 px-2 py-1 bg-black/60 border border-white/10 rounded text-right text-casino-gold font-bold"
                  />
                </div>

                {/* Sales Countdown duration */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400">Compte à rebours des ventes :</span>
                  <select
                    value={editSalesCountdownDuration}
                    onChange={(e) => setEditSalesCountdownDuration(parseInt(e.target.value) || 90)}
                    className="w-40 px-2 py-1 bg-black/60 border border-white/10 rounded text-center text-white font-bold cursor-pointer"
                  >
                    <option value="30">30 secondes</option>
                    <option value="60">1 minute</option>
                    <option value="90">1 minute 30s</option>
                    <option value="120">2 minutes</option>
                    <option value="180">3 minutes</option>
                    <option value="300">5 minutes</option>
                  </select>
                </div>
              </div>

              {/* Jackpot configurations */}
              <div className="bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col gap-4">
                <h3 className="font-display font-bold text-xs text-casino-gold mb-1 uppercase flex items-center gap-2">
                  <Award className="w-4 h-4 text-casino-gold" />
                  Configuration Algorithme Jackpot
                </h3>

                {/* Mode toggle */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400">Type de Jackpot :</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setEditJackpotMode('fixed'); audio.playTick(); }}
                      className={`px-3 py-1 rounded text-xs font-bold ${
                        editJackpotMode === 'fixed'
                          ? 'bg-casino-gold text-black font-extrabold'
                          : 'bg-black/40 text-gray-400 border border-white/5'
                      }`}
                    >
                      FIXE
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditJackpotMode('progressive'); audio.playTick(); }}
                      className={`px-3 py-1 rounded text-xs font-bold ${
                        editJackpotMode === 'progressive'
                          ? 'bg-casino-gold text-black font-extrabold'
                          : 'bg-black/40 text-gray-400 border border-white/5'
                      }`}
                    >
                      PROGRESSIF
                    </button>
                  </div>
                </div>

                {/* Mode variables */}
                {editJackpotMode === 'progressive' ? (
                  <>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-400">Pourcentage de commission ventes (%) :</span>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={editJackpotPct}
                        onChange={(e) => setEditJackpotPct(Math.max(1, Math.min(50, parseInt(e.target.value) || 5)))}
                        className="w-20 px-2 py-1 bg-black/60 border border-white/10 rounded text-center text-white font-bold"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-400">Montant de réinitialisation de base (Ar) :</span>
                      <input
                        type="number"
                        min="1000"
                        step="1000"
                        value={editResetValue}
                        onChange={(e) => setEditResetValue(Math.max(1000, parseInt(e.target.value) || 500000))}
                        className="w-28 px-2 py-1 bg-black/60 border border-white/10 rounded text-right text-casino-gold font-bold"
                      />
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-400">Montant Jackpot Fixe (Ar) :</span>
                    <input
                      type="number"
                      min="1000"
                      step="1000"
                      value={editFixedAmount}
                      onChange={(e) => setEditFixedAmount(Math.max(1000, parseInt(e.target.value) || 1000000))}
                      className="w-28 px-2 py-1 bg-black/60 border border-white/10 rounded text-right text-casino-gold font-bold"
                    />
                  </div>
                )}
              </div>

              {/* Hard System Reset Area */}
              <div className="bg-casino-red/5 border border-casino-red/20 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-display font-bold text-xs text-casino-red uppercase">RESTAURATION DE SECURISE / PURGE</h4>
                  <p className="text-[10px] text-gray-500 font-mono mt-0.5 max-w-[320px]">
                    Cette action purge tous les tickets, historique des tirages, joueurs et jackpot. Irrémédiable.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetSystem}
                  className={`px-4 py-2 rounded-lg font-mono font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                    confirmReset 
                      ? 'bg-casino-red text-white border border-casino-red animate-pulse' 
                      : 'bg-casino-red/20 text-casino-red border border-casino-red/40 hover:bg-casino-red/35'
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                  {confirmReset ? 'CONFIRMER PURGE ?' : 'RÉINITIALISER'}
                </button>
              </div>

              {/* Submit footer button */}
              <button
                type="submit"
                className="w-full mt-2 py-3 bg-gradient-to-r from-casino-gold via-casino-gold-dark to-casino-gold hover:opacity-95 rounded-lg text-black font-display font-black text-xs tracking-wider uppercase shadow-lg shadow-casino-gold/25 cursor-pointer"
              >
                ENREGISTRER LES MODIFICATIONS
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
