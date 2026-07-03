/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, Lock, Unlock, Monitor, BarChart2, Settings, RefreshCw, Maximize, Minimize } from 'lucide-react';
import { audio } from '../audio';

interface BottomBarProps {
  gameStatus: 'sales_open' | 'sales_closed' | 'drawing' | 'evaluated';
  onLockSales: () => void;
  onOpenSales: () => void;
  onStartDraw: () => void;
  onAdvanceTour: () => void;
  onToggleGiantScreen: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  currentTour: number;
  resultsCountdown?: number;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const BottomBar: React.FC<BottomBarProps> = ({
  gameStatus,
  onLockSales,
  onOpenSales,
  onStartDraw,
  onAdvanceTour,
  onToggleGiantScreen,
  onOpenStats,
  onOpenSettings,
  currentTour,
  resultsCountdown,
  isFullscreen,
  onToggleFullscreen
}) => {

  const handleAction = (callback: () => void) => {
    audio.playTick();
    callback();
  };

  return (
    <div id="bottom-control-bar" className="w-full casino-glass border-t border-casino-gold/30 px-6 py-4 flex flex-wrap items-center justify-between gap-4 z-40 relative">
      
      {/* 1. Lifecycle Operator controls */}
      <div className="flex flex-wrap items-center gap-3">
        {gameStatus === 'sales_open' && (
          <button
            onClick={() => handleAction(onLockSales)}
            className="px-5 py-2.5 bg-casino-red/20 text-casino-red border border-casino-red/40 neon-border-red rounded-lg font-display font-bold text-xs tracking-wider hover:bg-casino-red/35 active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            ⛔ FERMER VENTES
          </button>
        )}

        {gameStatus === 'sales_closed' && (
          <div className="flex gap-3">
            <button
              onClick={() => handleAction(onOpenSales)}
              className="px-4 py-2.5 bg-white/5 text-gray-300 border border-white/10 rounded-lg font-display text-xs hover:bg-white/10 cursor-pointer"
            >
              🔓 RE-OUVRIR VENTES
            </button>
            <button
              onClick={() => handleAction(onStartDraw)}
              className="px-6 py-2.5 bg-gradient-to-r from-casino-gold via-casino-gold-dark to-casino-gold text-black rounded-lg font-display font-black text-xs tracking-widest hover:opacity-90 active:translate-y-0.5 shadow-lg shadow-casino-gold/20 flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 text-black" />
              🎰 LANCER TIRAGE
            </button>
          </div>
        )}

        {gameStatus === 'drawing' && (
          <div className="flex items-center gap-2 text-xs font-mono text-casino-blue bg-casino-blue/15 border border-casino-blue/30 rounded-lg px-4 py-2.5 animate-pulse">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>TIRAGE EN COURS // ACTIONS VERROUILLÉES</span>
          </div>
        )}

        {gameStatus === 'evaluated' && (
          <div className="flex items-center gap-2 text-xs font-mono text-casino-green bg-casino-green/15 border border-casino-green/30 rounded-lg px-4 py-2.5 animate-pulse font-bold">
            <span>PROCHAIN TOUR DANS {Math.floor((resultsCountdown ?? 90) / 60)}:{((resultsCountdown ?? 90) % 60).toString().padStart(2, '0')} (AUTOMATIQUE)</span>
          </div>
        )}
      </div>

      {/* 2. Secondary configuration and presentation controls */}
      <div className="flex items-center gap-3">
        {/* Fullscreen Broadcast Display mode */}
        <button
          onClick={() => handleAction(onToggleGiantScreen)}
          className="px-4 py-2.5 bg-casino-blue/10 text-casino-blue border border-casino-blue/30 rounded-lg font-display font-bold text-xs tracking-wider hover:bg-casino-blue/20 active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
          title="Mode Écran Géant"
        >
          <Monitor className="w-4 h-4" />
          📺 ÉCRAN GÉANT
        </button>

        {/* Fullscreen control for HDMI / Kiosk */}
        {onToggleFullscreen && (
          <button
            onClick={() => handleAction(onToggleFullscreen)}
            className={`px-4 py-2.5 border rounded-lg font-display font-bold text-xs tracking-wider active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer ${
              isFullscreen 
                ? 'bg-casino-gold/20 text-casino-gold border-casino-gold/50 font-black' 
                : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
            }`}
            title="Plein Écran Kiosque (HDMI)"
          >
            {isFullscreen ? <Minimize className="w-4 h-4 text-casino-gold" /> : <Maximize className="w-4 h-4 text-casino-gold" />}
            <span>{isFullscreen ? 'QUITTER KIOSK' : '🖥️ KIOSK HDMI'}</span>
          </button>
        )}

        {/* Detailed Stats view */}
        <button
          onClick={() => handleAction(onOpenStats)}
          className="px-4 py-2.5 bg-white/5 text-gray-300 border border-white/10 rounded-lg font-display text-xs hover:bg-white/10 active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <BarChart2 className="w-4 h-4 text-gray-400" />
          📊 ANALYTICS
        </button>

        {/* Settings button */}
        <button
          onClick={() => handleAction(onOpenSettings)}
          disabled={gameStatus === 'drawing'}
          className="px-4 py-2.5 bg-white/5 text-gray-300 border border-white/10 rounded-lg font-display text-xs hover:bg-white/10 active:translate-y-0.5 transition-all flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          <Settings className="w-4 h-4 text-gray-400" />
          ⚙️ PARAMÈTRES
        </button>
      </div>

    </div>
  );
};
