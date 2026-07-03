/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Play, Flame, Loader, Trophy, ShieldAlert, Sparkles, Volume2, VolumeX, AlertCircle, RefreshCw, Lock, HelpCircle } from 'lucide-react';
import { JackpotState, Ticket } from '../types';
import { audio } from '../audio';

interface DrawPageProps {
  gameStatus: 'sales_open' | 'sales_closed' | 'drawing' | 'evaluated';
  currentTour: number;
  drawnNumbers: number[];
  currentDrawingIndex: number;
  countdown: number;
  onStartDraw: () => void;
  onLockSales: () => void;
  onOpenSales: () => void;
  onAdvanceTour: () => void;
  drawSize: number;
  jackpot: JackpotState;
  tickets: Ticket[];
  salesCountdown?: number;
}

export const DrawPage: React.FC<DrawPageProps> = ({
  gameStatus,
  currentTour,
  drawnNumbers,
  currentDrawingIndex,
  countdown,
  onStartDraw,
  onLockSales,
  onOpenSales,
  onAdvanceTour,
  drawSize,
  jackpot,
  tickets,
  salesCountdown
}) => {
  const [bouncingBalls, setBouncingBalls] = useState<{ id: number; color: string; style: React.CSSProperties }[]>([]);

  // Bouncing balls simulator inside the blower cage
  useEffect(() => {
    const colors = [
      'bg-casino-gold', 'bg-casino-blue', 'bg-casino-red', 
      'bg-casino-green', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500'
    ];
    
    const balls = Array.from({ length: 24 }, (_, idx) => {
      const size = 12 + Math.random() * 8;
      return {
        id: idx,
        color: colors[idx % colors.length],
        style: {
          width: `${size}px`,
          height: `${size}px`,
          top: `${30 + Math.random() * 50}%`,
          left: `${15 + Math.random() * 70}%`,
          animationDelay: `${Math.random() * 1.5}s`,
          animationDuration: `${1 + Math.random() * 1.5}s`
        }
      };
    });
    setBouncingBalls(balls);
  }, []);

  // Play random ball roll sounds when drawing is active
  useEffect(() => {
    if (gameStatus !== 'drawing') return;
    const interval = setInterval(() => {
      if (Math.random() > 0.3) {
        audio.playBallRoll();
      }
    }, 150);
    return () => clearInterval(interval);
  }, [gameStatus]);

  const displayedNumbers = drawnNumbers.slice(0, currentDrawingIndex + 1);
  const lastDrawnNumber = displayedNumbers[displayedNumbers.length - 1] || null;

  // Compute stats of this tour
  const currentTourTickets = tickets.filter(t => t.tour_number === currentTour);
  const totalRevenue = currentTourTickets.reduce((sum, t) => sum + t.ticket_value, 0);
  const progressiveGrowth = Math.floor(totalRevenue * jackpot.jackpot_percentage);

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      
      {/* Title block */}
      <div className="text-center py-2 max-w-2xl mx-auto">
        <h2 className="font-display text-2xl font-black tracking-widest bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark bg-clip-text text-transparent">
          PLATEAU DE TIRAGE OFFICIEL
        </h2>
        <p className="text-xs text-gray-400 font-mono mt-1 uppercase tracking-wider">
          Tirage pneumatique en direct de la cage de brassage Lucky Ravinala
        </p>
      </div>

      {/* Grid Layout of the page */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Ravenala Malagasy Emblem (xl:col-span-3) */}
        <div className="xl:col-span-3 flex flex-col justify-between">
          <div className="casino-glass rounded-2xl p-5 relative overflow-hidden border border-casino-gold/30 shadow-2xl h-full flex flex-col justify-center items-center text-center">
            {/* Elegant luxury borders */}
            <div className="absolute inset-0 bg-gradient-to-t from-casino-dark/95 via-casino-dark/50 to-transparent z-10 pointer-events-none" />
            
            <img 
              src="/src/assets/images/ravenala_illustration_1783098567739.jpg" 
              alt="Ravenala de Madagascar" 
              className="w-full max-w-[240px] h-[240px] object-cover rounded-2xl border-2 border-casino-gold/35 shadow-2xl relative z-0"
              referrerPolicy="no-referrer"
            />
            
            <div className="mt-5 relative z-20">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <span className="h-[1px] w-5 bg-casino-gold/40" />
                <h4 className="font-display font-black text-xs text-casino-gold tracking-widest uppercase">
                  LUCKY RAVINALA
                </h4>
                <span className="h-[1px] w-5 bg-casino-gold/40" />
              </div>
              <p className="text-[9px] font-mono text-gray-400 tracking-wider uppercase">
                EMBLÈME DES GRANDS JEUX DE MADAGASCAR
              </p>
              <p className="text-xs text-casino-gold-light italic font-serif mt-3 max-w-[210px] leading-relaxed">
                "Arbre de vie et symbole d'abondance royale, le Ravenala veille sur la fortune des parieurs."
              </p>
            </div>
          </div>
        </div>

        {/* Center Column: The Active Blower & Controls (xl:col-span-6) */}
        <div className="xl:col-span-6 flex flex-col gap-6">
          <div className="casino-glass rounded-2xl p-6 relative overflow-hidden border border-casino-gold/30 shadow-2xl flex-1 flex flex-col items-center justify-center min-h-[380px]">
            {/* Absolute background visual glows */}
            <div className="absolute w-[300px] h-[300px] rounded-full bg-casino-gold/5 blur-[90px] pointer-events-none" />

            {/* Blower dome view */}
            {countdown > 0 ? (
              <div className="flex flex-col items-center justify-center animate-pulse z-10">
                <span className="text-xs font-mono text-casino-gold uppercase tracking-widest mb-2 font-bold">LANCEMENT IMMINENT</span>
                <div className="w-28 h-28 rounded-full bg-black/75 border-2 border-casino-gold flex items-center justify-center shadow-2xl shadow-casino-gold/40">
                  <span className="font-display font-black text-6xl text-casino-gold text-neon-gold">
                    {countdown}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-gray-500 mt-3 animate-bounce">CANONS PNEUMATIQUES SOUS PRESSION</span>
              </div>
            ) : countdown === 0 ? (
              <div className="flex flex-col items-center justify-center animate-slow-pulse z-10">
                <div className="w-28 h-28 rounded-full bg-casino-green/20 border-2 border-casino-green flex items-center justify-center shadow-2xl shadow-casino-green/30">
                  <span className="font-display font-black text-3xl text-casino-green text-neon-green">
                    DEBUT !
                  </span>
                </div>
              </div>
            ) : gameStatus === 'sales_open' ? (
              <div className="flex flex-col items-center justify-center text-center p-4 z-10 max-w-sm">
                <div className="w-40 h-40 rounded-full bg-black/45 border-2 border-casino-gold/20 relative shadow-inner mb-5 overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/10 pointer-events-none" />
                  {bouncingBalls.map((ball) => (
                    <div
                      key={ball.id}
                      className={`absolute rounded-full shadow-inner opacity-60 ${ball.color}`}
                      style={ball.style}
                    />
                  ))}
                  <div className="w-16 h-16 rounded-full bg-casino-navy/80 border border-casino-gold/20 flex items-center justify-center">
                    <Flame className="w-7 h-7 text-casino-gold/40 animate-slow-pulse" />
                  </div>
                </div>
                <h3 className="font-display font-extrabold text-sm text-casino-gold tracking-widest mb-2">
                  VENTES OUVERTES EN COURS
                </h3>
                {salesCountdown !== undefined && (
                  <div className="mb-4 px-4 py-1.5 bg-casino-gold/15 border border-casino-gold/30 rounded-xl font-mono text-sm text-casino-gold font-bold animate-pulse">
                    Fermeture dans: {Math.floor(salesCountdown / 60)}:{(salesCountdown % 60).toString().padStart(2, '0')}
                  </div>
                )}
                <p className="text-xs text-gray-400 font-mono leading-relaxed mb-5">
                  L'enregistrement des tickets est en cours. Veuillez verrouiller la console de vente pour autoriser le tirage officiel.
                </p>
                <button
                  onClick={() => { audio.playTick(); onLockSales(); }}
                  className="px-6 py-2.5 bg-casino-red/20 text-casino-red border border-casino-red/40 rounded-xl font-display font-bold text-xs tracking-wider hover:bg-casino-red/35 active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-casino-red/10"
                >
                  <Lock className="w-4 h-4" />
                  FERMER LES VENTES
                </button>
              </div>
            ) : gameStatus === 'sales_closed' ? (
              <div className="flex flex-col items-center justify-center text-center p-4 z-10 max-w-sm">
                <div className="w-40 h-40 rounded-full bg-black/55 border-2 border-casino-gold/30 relative shadow-lg mb-5 overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/15 to-white/25 pointer-events-none" />
                  {bouncingBalls.map((ball) => (
                    <div
                      key={ball.id}
                      className={`absolute rounded-full shadow-md ${ball.color}`}
                      style={{
                        ...ball.style,
                        animation: 'slow-pulse 1.8s infinite ease-in-out'
                      }}
                    />
                  ))}
                  <div className="w-16 h-16 rounded-full bg-casino-navy/90 border-2 border-casino-gold flex items-center justify-center shadow-lg shadow-casino-gold/25 animate-pulse">
                    <Play className="w-7 h-7 text-casino-gold" />
                  </div>
                </div>
                <h3 className="font-display font-black text-sm text-white tracking-widest mb-2 uppercase">
                  Sales Closed - Ready
                </h3>
                <p className="text-xs text-gray-400 font-mono leading-relaxed mb-5">
                  La période de vente pour le Tour #{currentTour} est verrouillée. Le tirage pneumatique peut débuter.
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => { audio.playTick(); onOpenSales(); }}
                    className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl font-mono text-xs hover:bg-white/10 active:translate-y-0.5 transition-all text-gray-300 cursor-pointer"
                  >
                    RE-OUVRIR VENTES
                  </button>
                  <button
                    onClick={() => { audio.playTick(); onStartDraw(); }}
                    className="px-6 py-2.5 bg-gradient-to-r from-casino-gold via-casino-gold-dark to-casino-gold text-black rounded-xl font-display font-black text-xs tracking-widest hover:brightness-110 active:translate-y-0.5 transition-all shadow-xl shadow-casino-gold/25 flex items-center gap-2 cursor-pointer border border-white/20"
                  >
                    LANCER LE TIRAGE
                  </button>
                </div>
              </div>
            ) : gameStatus === 'drawing' ? (
              <div className="flex flex-col items-center justify-center z-10 w-full p-2">
                {/* Blower Dome Active drawing */}
                <div className="w-44 h-44 rounded-full bg-black/70 border-2 border-casino-blue/40 relative shadow-2xl shadow-casino-blue/30 overflow-hidden flex items-center justify-center mb-5 animate-slow-pulse">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-white/0 pointer-events-none" />
                  {bouncingBalls.map((ball) => {
                    const angle = Math.random() * 360;
                    const distance = 25 + Math.random() * 45;
                    const tx = Math.cos(angle) * distance;
                    const ty = Math.sin(angle) * distance;
                    return (
                      <div
                        key={ball.id}
                        className={`absolute rounded-full shadow-lg ${ball.color}`}
                        style={{
                          width: ball.style.width,
                          height: ball.style.height,
                          animation: `bounce-${ball.id} 0.4s infinite alternate ease-in-out`,
                          transform: `translate(${tx}px, ${ty}px)`
                        }}
                      />
                    );
                  })}

                  <div className="w-24 h-24 rounded-full bg-casino-dark/95 border-2 border-casino-gold/35 flex flex-col items-center justify-center shadow-inner z-20">
                    <span className="text-[8px] font-mono text-casino-gold tracking-widest font-bold uppercase">BOULE N°</span>
                    {lastDrawnNumber ? (
                      <div className="font-display font-black text-4xl text-casino-gold text-neon-gold animate-bounce">
                        {lastDrawnNumber}
                      </div>
                    ) : (
                      <Loader className="w-7 h-7 text-casino-gold/40 animate-spin" />
                    )}
                    <span className="text-[8px] font-mono text-gray-500 font-bold">
                      {displayedNumbers.length} / {drawSize}
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <h4 className="font-display font-black text-xs text-casino-blue tracking-widest animate-pulse flex items-center justify-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-casino-blue animate-ping" />
                    CYLINDRE DE SÉLECTION ACTIF
                  </h4>
                  <p className="text-[10px] text-gray-400 font-mono mt-1 uppercase tracking-wider">
                    Extraction pneumatique haute pression des boules de loto
                  </p>
                </div>
              </div>
            ) : (
              /* EVALUATED STATE */
              <div className="flex flex-col items-center justify-center text-center p-4 z-10 max-w-sm">
                <div className="w-24 h-24 rounded-full bg-casino-gold/10 border-2 border-casino-gold flex items-center justify-center shadow-xl shadow-casino-gold/20 mb-5 animate-slow-pulse">
                  <Trophy className="w-11 h-11 text-casino-gold" />
                </div>
                <h3 className="font-display font-black text-sm text-casino-gold tracking-widest mb-2 uppercase">
                  TIRAGE DU TOUR VALIDE
                </h3>
                <p className="text-xs text-gray-400 font-mono leading-relaxed mb-6">
                  Le Tour #{currentTour} est clôturé. Tous les gains de grilles ont été calculés et déposés dans les coffres des parieurs.
                </p>
                <button
                  onClick={() => { audio.playTick(); onAdvanceTour(); }}
                  className="px-6 py-3 bg-gradient-to-r from-casino-green to-emerald-600 text-black rounded-xl font-display font-black text-xs tracking-widest hover:brightness-110 active:translate-y-0.5 transition-all shadow-xl shadow-casino-green/20 flex items-center gap-2 cursor-pointer border border-white/10"
                >
                  <Sparkles className="w-4 h-4 text-black" />
                  DÉMARRER LE TOUR #{currentTour + 1}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: High-End Jackpot Ticker (xl:col-span-3) */}
        <div className="xl:col-span-3 flex flex-col justify-between">
          <div className="casino-glass rounded-2xl p-5 border border-casino-gold/30 shadow-2xl h-full flex flex-col justify-between">
            
            {/* Elegant Header with Crown */}
            <div className="flex items-center gap-2.5 border-b border-casino-gold/20 pb-3 mb-4">
              <Trophy className="w-4.5 h-4.5 text-casino-gold animate-bounce" />
              <div>
                <h3 className="font-display font-black text-xs tracking-wider text-casino-gold">
                  PROGRESSION JACKPOT
                </h3>
                <p className="text-[8px] text-gray-400 font-mono tracking-widest">COFFRE FORT ROYAL</p>
              </div>
            </div>

            {/* Giant Live Amount Indicator */}
            <div className="bg-black/45 border border-casino-gold/20 rounded-xl p-4 text-center my-2 shadow-inner relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-casino-gold/0 via-casino-gold/5 to-casino-gold/0 -translate-x-full hover:translate-x-full transition-transform duration-1000" />
              <span className="text-[9px] font-mono text-casino-gold-light uppercase tracking-wider block mb-1">🔥 JACKPOT TOTAL SUPER AR</span>
              <span className="font-display font-black text-xl text-casino-gold text-neon-gold animate-led-flicker">
                {new Intl.NumberFormat('fr-FR').format(jackpot.jackpot_amount)} Ar
              </span>
            </div>

            {/* Config metadata fields */}
            <div className="flex flex-col gap-3 font-mono text-[11px] text-gray-300 mt-2">
              <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                <span className="text-gray-400">Régime Jackpot:</span>
                <span className="text-white font-bold bg-casino-gold/10 border border-casino-gold/20 px-1.5 py-0.5 rounded text-[9px] uppercase">
                  {jackpot.jackpot_mode}
                </span>
              </div>
              
              <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                <span className="text-gray-400">Dotation Starter:</span>
                <span className="text-white font-bold">
                  {jackpot.jackpot_reset_value.toLocaleString()} Ar
                </span>
              </div>

              {jackpot.jackpot_mode === 'progressive' && (
                <div className="mt-1">
                  <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1">
                    <span>Mise de Croissance :</span>
                    <span className="text-casino-green font-bold">+{progressiveGrowth.toLocaleString()} Ar</span>
                  </div>
                  {/* Progress Indicator */}
                  <div className="w-full h-1.5 bg-black/45 border border-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-casino-gold via-casino-green to-casino-gold rounded-full"
                      style={{ 
                        width: `${Math.min(100, Math.max(12, (progressiveGrowth / Math.max(1, jackpot.jackpot_reset_value / 2)) * 100))}%` 
                      }}
                    />
                  </div>
                  <span className="text-[8px] text-gray-500 mt-1 block text-right font-mono uppercase">
                    ({(jackpot.jackpot_percentage * 100)}% de contribution des ventes)
                  </span>
                </div>
              )}
            </div>

            {/* Security Warning or Informative Card */}
            <div className="mt-4 pt-3 border-t border-white/5 bg-black/35 rounded-xl p-3 text-[10px] text-gray-400 flex gap-2 items-start leading-relaxed">
              <AlertCircle className="w-4 h-4 text-casino-gold shrink-0 mt-0.5" />
              <span>
                Le Jackpot Super Ar est accordé exclusivement aux tickets réalisant un match parfait de <strong className="text-casino-gold">5 bons numéros</strong>. En cas de vainqueurs multiples, la somme est divisée de manière égale.
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* DRAWN BALLS GRID: Tableau d'Affichage LED (Always display at the bottom of the draw tab) */}
      <div className="casino-glass rounded-2xl p-5 flex flex-col led-scanlines border border-casino-gold/30 shadow-2xl relative">
        <div className="absolute top-2 left-4 font-mono text-[9px] text-gray-500 uppercase tracking-widest font-bold">
          TABLEAU D'AFFICHAGE LED DES RÉSULTATS DU TIRAGE
        </div>
        <div className="absolute top-2 right-4 font-mono text-[9px] text-casino-gold font-bold uppercase tracking-wider">
          Boules extraites : {displayedNumbers.length} / {drawSize}
        </div>

        {/* Big Spotlight Display for the last drawn ball */}
        {gameStatus === 'drawing' && lastDrawnNumber && (
          <div className="bg-black/60 border border-casino-gold/20 rounded-xl p-3.5 mb-4 flex items-center justify-center gap-6 animate-pulse mt-2">
            <div className="text-left">
              <span className="text-[8px] font-mono text-casino-gold uppercase tracking-widest block">Dernière boule extraite</span>
              <span className="font-display font-extrabold text-sm text-white">BOULE OFFICIELLE N°</span>
              <span className="text-[9px] font-mono text-gray-500 block mt-0.5">Mouvement d'aspiration rotatif stabilisé</span>
            </div>
            <div className="w-14 h-14 rounded-full bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-display font-black text-2xl flex items-center justify-center shadow-2xl shadow-casino-gold border-2 border-white/30 animate-bounce">
              {lastDrawnNumber}
            </div>
          </div>
        )}

        {/* The 1-20/drawSize Balls Matrix representation */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-3 justify-items-center py-4 mt-2">
          {Array.from({ length: drawSize }).map((_, idx) => {
            const hasBall = displayedNumbers[idx] !== undefined;
            const value = hasBall ? displayedNumbers[idx] : null;
            const isLast = idx === displayedNumbers.length - 1 && gameStatus === 'drawing';

            return (
              <div
                key={idx}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 relative ${
                  isLast
                    ? 'scale-125 bg-casino-gold text-black font-display font-black text-xl shadow-2xl shadow-casino-gold border-2 border-white z-20 animate-pulse'
                    : hasBall
                    ? 'bg-gradient-to-b from-casino-navy to-black text-casino-gold font-display font-black text-base border-2 border-casino-gold/45 shadow-inner text-neon-gold'
                    : 'bg-black/45 border border-white/5 text-gray-700 font-mono text-xs'
                }`}
              >
                {hasBall ? (
                  <span>{value}</span>
                ) : (
                  <span className="opacity-15">{(idx + 1).toString().padStart(2, '0')}</span>
                )}
                
                {hasBall && !isLast && (
                  <div className="absolute inset-0 rounded-full border border-casino-gold/10 pointer-events-none" />
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
