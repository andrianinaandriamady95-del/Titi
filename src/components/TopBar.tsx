/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Trophy, Users, Ticket, Coins, ShieldCheck, HelpCircle, Maximize, Minimize } from 'lucide-react';
import { RavenalaLogo } from './RavenalaLogo';

interface TopBarProps {
  currentTour: number;
  playersCount: number;
  ticketsCount: number;
  totalRevenue: number;
  totalPayout: number;
  jackpotAmount: number;
  salesStatus: 'sales_open' | 'sales_closed' | 'drawing' | 'evaluated';
  salesCountdown?: number;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentTour,
  playersCount,
  ticketsCount,
  totalRevenue,
  totalPayout,
  jackpotAmount,
  salesStatus,
  salesCountdown,
  isFullscreen,
  onToggleFullscreen
}) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'decimal' }).format(val) + " Ar";
  };

  const getStatusLabel = () => {
    switch (salesStatus) {
      case 'sales_open':
        return { text: 'VENTES OUVERTES', bg: 'bg-casino-green/20 text-casino-green border-casino-green/45 neon-border-green' };
      case 'sales_closed':
        return { text: 'VENTES FERMÉES', bg: 'bg-casino-red/20 text-casino-red border-casino-red/45 neon-border-red' };
      case 'drawing':
        return { text: 'TIRAGE EN COURS', bg: 'bg-casino-blue/20 text-casino-blue border-casino-blue/45 neon-border-blue animate-pulse' };
      case 'evaluated':
        return { text: 'RÉSULTATS PRÊTS', bg: 'bg-casino-gold/20 text-casino-gold border-casino-gold/45 neon-border-gold animate-slow-pulse' };
    }
  };

  const status = getStatusLabel();

  return (
    <div id="top-bar-dashboard" className="w-full casino-glass border-b border-casino-gold/30 px-4 py-3 text-white flex flex-wrap items-center justify-between gap-4 z-40 relative">
      {/* Brand Logo / Identity */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-casino-gold to-casino-gold-dark flex items-center justify-center shadow-lg shadow-casino-gold/25 neon-border-gold">
          <RavenalaLogo className="w-5 h-5 text-black" strokeWidth={2} />
        </div>
        <div>
          <h1 className="font-display text-lg font-extrabold tracking-wider bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark bg-clip-text text-transparent">
            LUCKY RAVINALA
          </h1>
          <p className="text-[9px] text-gray-400 font-mono tracking-widest uppercase">System Lottery Pro</p>
        </div>
      </div>

      {/* Global Information Stats Widgets */}
      <div className="flex flex-wrap items-center gap-4 md:gap-6 text-xs font-mono">
        {/* Tour Actuel Widget */}
        <div className="flex items-center gap-2 bg-black/35 px-3 py-1.5 rounded border border-white/5">
          <ShieldCheck className="w-4 h-4 text-casino-gold" />
          <div className="leading-tight">
            <div className="text-[9px] text-gray-400 uppercase">Tour Actuel</div>
            <div className="text-sm font-display font-bold text-casino-gold-light text-neon-gold">
              N° {currentTour}
            </div>
          </div>
        </div>

        {/* Joueurs Connectés */}
        <div className="flex items-center gap-2 bg-black/35 px-3 py-1.5 rounded border border-white/5">
          <Users className="w-4 h-4 text-casino-blue" />
          <div className="leading-tight">
            <div className="text-[9px] text-gray-400 uppercase">Joueurs</div>
            <div className="text-sm font-bold text-white">{playersCount}</div>
          </div>
        </div>

        {/* Tickets Vendus */}
        <div className="flex items-center gap-2 bg-black/35 px-3 py-1.5 rounded border border-white/5">
          <Ticket className="w-4 h-4 text-purple-400" />
          <div className="leading-tight">
            <div className="text-[9px] text-gray-400 uppercase">Tickets</div>
            <div className="text-sm font-bold text-white">{ticketsCount}</div>
          </div>
        </div>

        {/* Recettes (Ar) */}
        <div className="flex items-center gap-2 bg-black/35 px-3 py-1.5 rounded border border-white/5">
          <Coins className="w-4 h-4 text-casino-green" />
          <div className="leading-tight">
            <div className="text-[9px] text-gray-400 uppercase">Recettes</div>
            <div className="text-sm font-bold text-casino-green">{formatCurrency(totalRevenue)}</div>
          </div>
        </div>

        {/* Gains (Ar) */}
        <div className="flex items-center gap-2 bg-black/35 px-3 py-1.5 rounded border border-white/5">
          <Trophy className="w-4 h-4 text-orange-400" />
          <div className="leading-tight">
            <div className="text-[9px] text-gray-400 uppercase">Gains</div>
            <div className="text-sm font-bold text-orange-400">{formatCurrency(totalPayout)}</div>
          </div>
        </div>

        {/* Jackpot (Ar) */}
        <div className="flex items-center gap-2 bg-casino-gold/5 px-4 py-1.5 rounded border border-casino-gold/20 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-casino-gold/0 via-casino-gold/10 to-casino-gold/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          <Trophy className="w-4 h-4 text-casino-gold animate-bounce" />
          <div className="leading-tight">
            <div className="text-[9px] text-casino-gold uppercase tracking-wider font-semibold">🏆 Jackpot Super Ar</div>
            <div className="text-sm font-display font-black text-casino-gold text-neon-gold animate-led-flicker">
              {formatCurrency(jackpotAmount)}
            </div>
          </div>
        </div>
      </div>

      {/* Sales Status indicator and DateTime */}
      <div className="flex items-center gap-4">
        {/* Status indicator badge */}
        <div className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-widest border transition-all duration-300 flex items-center gap-1.5 ${status.bg}`}>
          <span className={`w-2 h-2 rounded-full ${
            salesStatus === 'sales_open' ? 'bg-casino-green shadow-lg shadow-casino-green/50 animate-ping' :
            salesStatus === 'sales_closed' ? 'bg-casino-red shadow-lg shadow-casino-red/50' :
            salesStatus === 'drawing' ? 'bg-casino-blue animate-pulse' : 'bg-casino-gold animate-bounce'
          }`} />
          <span>{status.text}</span>
          {salesStatus === 'sales_open' && salesCountdown !== undefined && (
            <span className="ml-1.5 px-2 py-0.5 bg-casino-green/30 text-white rounded font-mono font-black animate-pulse border border-casino-green/40">
              {Math.floor(salesCountdown / 60)}:{(salesCountdown % 60).toString().padStart(2, '0')}
            </span>
          )}
        </div>

        {/* Fullscreen control for HDMI / Kiosk */}
        {onToggleFullscreen && (
          <button
            onClick={onToggleFullscreen}
            className={`px-3 py-1.5 rounded border flex items-center gap-1.5 font-mono text-[10px] font-bold cursor-pointer transition-all duration-200 ${
              isFullscreen 
                ? 'bg-casino-gold/20 text-casino-gold border-casino-gold/45 neon-border-gold' 
                : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/15'
            }`}
            title="Mode Kiosque Plein Écran (HDMI)"
          >
            {isFullscreen ? <Minimize className="w-3.5 h-3.5 text-casino-gold" /> : <Maximize className="w-3.5 h-3.5 text-casino-gold" />}
            <span>{isFullscreen ? 'QUITTER KIOCK' : '🖥️ KIOSQUE HDMI'}</span>
          </button>
        )}

        {/* Clock display */}
        <div className="hidden sm:flex flex-col items-end text-xs font-mono border-l border-white/10 pl-4">
          <span className="flex items-center gap-1 text-white font-medium text-sm">
            <Clock className="w-3.5 h-3.5 text-casino-gold" />
            {time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <span className="flex items-center gap-1 text-[10px] text-gray-400">
            <Calendar className="w-3 h-3" />
            {time.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>
      </div>
    </div>
  );
};
