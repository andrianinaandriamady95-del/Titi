/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Trophy, HelpCircle, X, ShieldAlert, Sparkles, Coins, Users, RefreshCw, Award, Landmark, Lock, Unlock, Play, ArrowRight, Maximize, Minimize } from 'lucide-react';
import { Ticket, Draw, JackpotState } from '../types';
import { audio } from '../audio';
import { RavenalaLogo } from './RavenalaLogo';

interface GiantScreenProps {
  gameStatus: 'sales_open' | 'sales_closed' | 'drawing' | 'evaluated';
  currentTour: number;
  drawnNumbers: number[];
  currentDrawingIndex: number;
  countdown: number;
  jackpot: JackpotState;
  tickets: Ticket[];
  onToggleOperatorMode: () => void;
  drawSize: number;
  draws: Draw[];
  onStartDraw: () => void;
  onLockSales: () => void;
  onOpenSales: () => void;
  onAdvanceTour: () => void;
  showRavenalaAnimation?: boolean;
  resultsCountdown?: number;
  salesCountdown?: number;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const GiantScreen: React.FC<GiantScreenProps> = ({
  gameStatus,
  currentTour,
  drawnNumbers,
  currentDrawingIndex,
  countdown,
  jackpot,
  tickets,
  onToggleOperatorMode,
  drawSize,
  draws,
  onStartDraw,
  onLockSales,
  onOpenSales,
  onAdvanceTour,
  showRavenalaAnimation = false,
  resultsCountdown = 90,
  salesCountdown = 90,
  isFullscreen = false,
  onToggleFullscreen
}) => {
  const [tickerOffset, setTickerOffset] = useState(0);

  // Simple scrolling effect for winners ticker at the bottom
  useEffect(() => {
    const timer = setInterval(() => {
      setTickerOffset((prev) => (prev - 1) % 1000);
    }, 40);
    return () => clearInterval(timer);
  }, []);

  // Prevent background body scrollbars or layout leaks for a dedicated distraction-free presentation page
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  const displayedNumbers = drawnNumbers.slice(0, currentDrawingIndex + 1);
  const lastDrawnNumber = displayedNumbers[displayedNumbers.length - 1] || null;

  // Find winners for current tour
  const currentTourWinners = tickets.filter(
    (t) => t.tour_number === currentTour && t.status === 'win' && t.gain && t.gain > 0
  );

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'decimal' }).format(val) + " Ar";
  };

  // Compile scrolling ticker text
  const getTickerText = () => {
    if (gameStatus === 'sales_open') {
      return "🎰 ACHETEZ VOS TICKETS EN ENTRÉE PROCHE // SÉLECTIONNEZ 1 À 5 NUMÉROS (1-90) // GAINS JUSQU'À x6 // PARTICIPEZ MAINTENANT ! 🚀";
    }
    if (gameStatus === 'sales_closed') {
      return "🔒 TOUS LES TICKETS SONT ENREGISTRÉS // PRÉPARATION DU CANON PNEUMATIQUE // LE TIRAGE DÉBUTERA IMMÉDIATEMENT ... 🎰";
    }
    if (gameStatus === 'drawing') {
      return "🔴 TIRAGE EN COURS // ATTRIBUTION EN DIRECT SUR LES CANAUX AUDIO ET VIDÉO // LE JACKPOT SUPER AR EST ENGAGÉ ! 🏆";
    }
    if (gameStatus === 'evaluated') {
      if (currentTourWinners.length === 0) {
        return "🎰 TIRAGE DU TOUR TERMINE // AUCUN JOUEUR N'A REMPORTE LE JACKPOT // LE MONTANT EST RE-ENGAGE AU TOUR SUIVANT ! 💎";
      }
      const winnersString = currentTourWinners
        .map((w) => `${w.player_name.toUpperCase()} (${w.matches_count} Bons Nos: +${formatCurrency(w.gain || 0)})`)
        .join('  ★  ');
      return `🎉 FÉLICITATIONS AUX GAGNANTS DU TOUR #${currentTour} :  ★  ${winnersString}  ★  🎰`;
    }
    return "LUCKY RAVINALA SYSTEM // OFFLINE ENTERTAINMENT PRO";
  };

  if (showRavenalaAnimation) {
    return (
      <div className="fixed inset-0 bg-gradient-to-b from-black via-[#0A1033] to-black flex flex-col items-center justify-center z-55 overflow-hidden select-none">
        {/* Self-contained high performance animations */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes spin-slow {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes loading-bar {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          .animate-spin-slow {
            animation: spin-slow 12s linear infinite;
          }
          .animate-loading-bar {
            animation: loading-bar 4s ease-in-out infinite;
          }
        `}} />

        {/* Glow effect */}
        <div className="absolute w-[500px] h-[500px] rounded-full bg-casino-gold/15 blur-[140px] pointer-events-none animate-pulse" />
        
        <div className="text-center z-10 flex flex-col items-center gap-6 max-w-lg px-6">
          {/* Animated logo container */}
          <div className="relative animate-bounce-slow">
            {/* Spinning/pulsing neon golden border */}
            <div className="absolute -inset-4 rounded-full border border-casino-gold/30 animate-spin-slow pointer-events-none" />
            <div className="absolute -inset-8 rounded-full border border-casino-gold/10 animate-pulse pointer-events-none" />
            
            <div className="w-36 h-36 rounded-full bg-black/85 border-2 border-casino-gold flex items-center justify-center shadow-[0_0_50px_rgba(212,175,55,0.45)]">
              <RavenalaLogo className="w-20 h-20 text-casino-gold animate-pulse" strokeWidth={1.5} />
            </div>
          </div>
          
          <div className="flex flex-col gap-2 mt-4">
            <span className="font-display font-black text-xs text-casino-gold tracking-[0.3em] uppercase animate-pulse">
              ÉVÉNEMENT DE TIRAGE IMMINENT
            </span>
            <h1 className="font-display font-black text-4xl text-white tracking-widest uppercase">
              LUCKY RAVINALA
            </h1>
            <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase max-w-xs mx-auto">
              Bénédiction du palmier voyageur de Madagascar
            </p>
          </div>

          {/* Staggered loading progress bar */}
          <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden mt-6 relative">
            <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-casino-gold via-yellow-400 to-casino-gold animate-loading-bar w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-casino-dark text-white z-50 flex flex-col led-scanlines overflow-hidden relative">
      
      {/* Immersive Dark Blue Ravenala Background Watermark for absolute visual consistent identity */}
      <div 
        className="absolute inset-0 opacity-[0.045] pointer-events-none mix-blend-overlay bg-no-repeat bg-center bg-cover"
        style={{ backgroundImage: "url('/src/assets/images/ravenala_illustration_1783098567739.jpg')" }}
      />

      {/* 1. Header Banner */}
      <div className="w-full bg-black/65 border-b border-casino-gold/30 px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-casino-gold to-casino-gold-dark flex items-center justify-center shadow-lg shadow-casino-gold/30 neon-border-gold shrink-0">
            <RavenalaLogo className="w-6 h-6 text-black" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-display text-xl md:text-2xl font-black tracking-widest bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark bg-clip-text text-transparent leading-none">
              LUCKY RAVINALA
            </h1>
            <p className="text-[10px] md:text-xs text-casino-gold font-mono tracking-widest uppercase mt-1">OFFLINE TELECAST STREAM // TOUR #{currentTour}</p>
          </div>
        </div>

        {/* Big Jackpot Showcase */}
        <div className="flex items-center gap-4 bg-gradient-to-r from-casino-gold/15 via-black/50 to-casino-gold/15 border border-casino-gold px-6 py-2 rounded-2xl shadow-2xl shadow-casino-gold/25 animate-slow-pulse">
          <Trophy className="w-6 h-6 text-casino-gold animate-bounce" />
          <div className="text-right">
            <span className="text-[9px] text-casino-gold-light tracking-widest font-mono uppercase block font-black">🏆 JACKPOT CUMULÉ</span>
            <span className="font-display font-black text-2xl text-casino-gold text-neon-gold tracking-tight leading-none block">
              {formatCurrency(jackpot.jackpot_amount)}
            </span>
          </div>
        </div>

        {/* Operator Quick Remote Controls */}
        <div className="flex items-center gap-3">
          {gameStatus === 'sales_open' && (
            <button
              onClick={() => { audio.playTick(); onLockSales(); }}
              className="px-4 py-2 rounded-xl bg-casino-red/20 hover:bg-casino-red/30 text-casino-red border border-casino-red/40 hover:border-casino-red/60 active:scale-95 transition-all flex items-center gap-1.5 font-mono text-[10px] font-bold cursor-pointer shadow-md uppercase"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>FERMER LES VENTES</span>
            </button>
          )}
          {gameStatus === 'sales_closed' && (
            <button
              onClick={() => { audio.playTick(); onStartDraw(); }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark text-black active:scale-95 transition-all flex items-center gap-1.5 font-mono text-[10px] font-black cursor-pointer shadow-lg animate-pulse uppercase"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>LANCER LE TIRAGE</span>
            </button>
          )}
          {gameStatus === 'evaluated' && (
            <button
              onClick={() => { audio.playTick(); onAdvanceTour(); }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-casino-green to-emerald-500 hover:from-casino-green-light hover:to-emerald-400 text-white active:scale-95 transition-all flex items-center gap-1.5 font-mono text-[10px] font-black cursor-pointer shadow-lg animate-pulse uppercase"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>TOUR SUIVANT</span>
            </button>
          )}

          {/* Operator Exit Trigger */}
          {onToggleFullscreen && (
            <button
              onClick={onToggleFullscreen}
              className={`px-4 py-2 rounded-xl border active:scale-95 transition-all flex items-center gap-1.5 font-mono text-[10px] font-bold cursor-pointer ${
                isFullscreen 
                  ? 'bg-casino-gold/20 text-casino-gold border-casino-gold/45 neon-border-gold' 
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10 hover:border-white/20'
              }`}
            >
              {isFullscreen ? <Minimize className="w-3.5 h-3.5 text-casino-gold" /> : <Maximize className="w-3.5 h-3.5" />}
              <span>{isFullscreen ? 'QUITTER KIOSQUE' : 'KIOSQUE HDMI'}</span>
            </button>
          )}

          <button
            onClick={onToggleOperatorMode}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 hover:border-white/20 active:scale-95 transition-all flex items-center gap-1.5 font-mono text-[10px] font-bold cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>QUITTER</span>
          </button>
        </div>
      </div>

      {/* 2. Central Immersive Focus - Scaled and optimized to fit any screen height, now scrollable on small viewports */}
      <div className="flex-1 w-full flex flex-col items-center justify-center px-6 md:px-12 py-4 md:py-6 relative overflow-y-auto z-10 pb-6">
        {/* Huge Ambient glowing sphere in background */}
        <div className="absolute w-[500px] h-[500px] rounded-full bg-casino-gold/5 blur-[120px] pointer-events-none" />

        {countdown > 0 ? (
          /* Massive Countdown */
          <div className="text-center flex flex-col items-center z-10 animate-slow-pulse">
            <span className="font-display font-black text-xl text-casino-gold tracking-widest uppercase mb-4">
              COMMENCEMENT DU TIRAGE
            </span>
            <div className="w-40 h-40 rounded-full bg-black/85 border-[3px] border-casino-gold flex items-center justify-center shadow-3xl shadow-casino-gold/50">
              <span className="font-display font-black text-[6rem] text-casino-gold text-neon-gold leading-none">
                {countdown}
              </span>
            </div>
            <span className="text-xs font-mono text-gray-500 mt-4 uppercase tracking-widest animate-pulse">PRÉPAREZ VOS TICKETS...</span>
          </div>
        ) : gameStatus === 'sales_open' ? (
          /* Ready Screen */
          <div className="text-center flex flex-col items-center max-w-xl z-10 py-2">
            <div className="w-24 h-24 rounded-full bg-casino-gold/10 border-2 border-casino-gold/30 flex items-center justify-center shadow-2xl shadow-casino-gold/30 mb-5 animate-slow-pulse">
              <Sparkles className="w-10 h-10 text-casino-gold" />
            </div>
            <h2 className="font-display font-black text-3xl text-white tracking-widest mb-2">
              VENTES EN COURS
            </h2>
            {/* Sales Countdown Timer */}
            <div className="my-3 px-6 py-3 bg-casino-gold/10 border border-casino-gold/30 rounded-2xl flex flex-col items-center gap-1 min-w-[240px] animate-pulse relative overflow-hidden shadow-lg shadow-casino-gold/5">
              <span className="text-[10px] text-casino-gold font-mono tracking-widest uppercase font-black">FERMETURE DANS :</span>
              <span className="font-display font-black text-4xl text-casino-gold text-neon-gold">
                {Math.floor(salesCountdown / 60)}:{(salesCountdown % 60).toString().padStart(2, '0')}
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono leading-relaxed mb-5 max-w-md">
              Choisissez vos numéros fétiches de <span className="text-casino-gold font-bold">1 à 90</span>.
              Enregistrez vos grilles auprès du guichet de contrôle.
            </p>
            <div className="flex items-center gap-6 bg-black/50 border border-white/10 px-6 py-3 rounded-xl font-mono text-xs text-gray-400 shadow-xl mb-6">
              <span className="flex items-center gap-1.5"><Coins className="w-4 h-4 text-casino-green" /> Prix: {formatCurrency(1000)}</span>
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-casino-blue" /> Joueurs Actuels: {tickets.length}</span>
            </div>

            {/* Giant Screen Integrated Operator Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-4 mt-2 animate-fade-in">
              <button
                onClick={() => {
                  audio.playTick();
                  onLockSales();
                }}
                className="px-6 py-3 rounded-xl bg-casino-red/20 text-casino-red border border-casino-red/40 hover:bg-casino-red/30 active:scale-95 transition-all flex items-center gap-2 font-display font-black text-xs tracking-widest cursor-pointer shadow-lg hover:shadow-casino-red/10 uppercase"
              >
                <Lock className="w-4 h-4" />
                <span>Verrouiller Ventes</span>
              </button>
              <button
                onClick={() => {
                  audio.playTick();
                  onLockSales();
                  setTimeout(() => onStartDraw(), 150);
                }}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-display font-black text-xs tracking-widest cursor-pointer shadow-xl shadow-casino-gold/30 hover:shadow-casino-gold/50 active:scale-95 transition-all flex items-center gap-2 animate-slow-pulse uppercase"
              >
                <Play className="w-4 h-4 fill-black" />
                <span>Fermer & Lancer le Tirage</span>
              </button>
            </div>
          </div>
        ) : gameStatus === 'sales_closed' ? (
          /* Closed ready Screen */
          <div className="text-center flex flex-col items-center max-w-xl z-10 py-4">
            <div className="w-24 h-24 rounded-full bg-casino-red/15 border-2 border-casino-red/40 flex items-center justify-center shadow-2xl shadow-casino-red/30 mb-5 animate-pulse">
              <ShieldAlert className="w-10 h-10 text-casino-red" />
            </div>
            <h2 className="font-display font-black text-3xl text-casino-red tracking-widest mb-2">
              VENTES FERMÉES
            </h2>
            <p className="text-xs text-gray-400 font-mono leading-relaxed max-w-md mb-6">
              Le verrou électronique est activé. Les calculs probabilistes sont gelés.
              Le tirage physique va débuter d'une seconde à l'autre.
            </p>

            {/* Giant Screen Integrated Operator Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-4 mt-2 animate-fade-in">
              <button
                onClick={() => {
                  audio.playTick();
                  onOpenSales();
                }}
                className="px-6 py-3 rounded-xl bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 active:scale-95 transition-all flex items-center gap-2 font-display font-black text-xs tracking-widest cursor-pointer uppercase"
              >
                <Unlock className="w-4 h-4" />
                <span>Ré-ouvrir Ventes</span>
              </button>
              <button
                onClick={() => {
                  audio.playTick();
                  onStartDraw();
                }}
                className="px-10 py-4 rounded-xl bg-gradient-to-b from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-display font-black text-xs tracking-widest cursor-pointer shadow-2xl shadow-casino-gold/40 hover:shadow-casino-gold/60 active:scale-95 transition-all flex items-center gap-2.5 animate-pulse neon-border-gold uppercase"
              >
                <Play className="w-4.5 h-4.5 fill-black" />
                <span>Démarrer le Tirage Live</span>
              </button>
            </div>
          </div>
        ) : gameStatus === 'drawing' ? (
          /* Live extraction screen - Significantly enlarged for TVs, projectors, and LED screens */
          <div className="w-full max-w-6xl lg:max-w-7xl flex flex-col items-center justify-center z-10 gap-6 animate-fade-in pb-2">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center w-full bg-black/75 p-6 md:p-8 lg:p-10 rounded-3xl border border-casino-gold/40 shadow-2xl relative overflow-hidden backdrop-blur-md">
              
              {/* Subtle background illustration with the Ravenala image */}
              <div className="absolute inset-0 opacity-[0.045] pointer-events-none mix-blend-overlay">
                <img 
                  src="/src/assets/images/ravenala_illustration_1783098567739.jpg" 
                  alt="" 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Left sidebar info: Tour Stats */}
              <div className="md:col-span-4 flex flex-col gap-5 text-center md:text-left border-b md:border-b-0 md:border-r border-casino-gold/30 pb-5 md:pb-0 md:pr-10 shrink-0">
                <div>
                  <span className="text-[10px] md:text-xs font-mono text-casino-gold-light tracking-widest block uppercase font-bold mb-1">ÉTAT DU PROGRAMME</span>
                  <span className="font-display font-black text-xl md:text-2xl text-white tracking-widest text-neon-gold uppercase animate-pulse">TIRAGE EN COURS</span>
                </div>
                <div>
                  <span className="text-[10px] md:text-xs font-mono text-casino-gold-light tracking-widest block uppercase font-bold mb-1">CONTRIBUTION TOUR</span>
                  <span className="font-display font-black text-xl md:text-2xl text-casino-green font-mono">
                    {formatCurrency(tickets.filter(t => t.tour_number === currentTour).reduce((sum, t) => sum + t.ticket_value, 0))}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] md:text-xs font-mono text-casino-gold-light tracking-widest block uppercase font-bold mb-1">PROGRESSION TIRAGE</span>
                  <div className="flex items-center justify-center md:justify-start gap-2.5 mt-1">
                    <span className="font-display font-black text-3xl md:text-4xl text-casino-blue leading-none">
                      {displayedNumbers.length}
                    </span>
                    <span className="text-sm font-mono text-gray-400 font-bold uppercase tracking-wider font-bold">SUR {drawSize} BOULES</span>
                  </div>
                </div>
              </div>

              {/* Central Spotlight: Giant Extracted Ball */}
              <div className="md:col-span-8 flex flex-col items-center justify-center relative py-4 shrink-0">
                <span className="text-xs md:text-sm font-mono text-casino-gold font-black tracking-[0.2em] uppercase mb-4 animate-pulse flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-casino-gold animate-ping" />
                  BOULE EXTRAITE OFFICIELLE
                </span>
                
                <div className="relative">
                  {/* Decorative glowing backdrops */}
                  <div className="absolute -inset-6 rounded-full bg-casino-gold/25 blur-3xl animate-slow-pulse" />
                  
                  <div className="w-48 h-48 md:w-56 md:h-56 lg:w-64 lg:h-64 rounded-full bg-gradient-to-b from-black via-[#08122a] to-black border-[6px] border-casino-gold flex items-center justify-center shadow-[0_0_60px_rgba(212,175,55,0.6)] relative overflow-hidden transition-all duration-300">
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/15 pointer-events-none" />
                    {lastDrawnNumber ? (
                      <span className="font-display font-black text-[7.5rem] md:text-[8.5rem] lg:text-[10rem] leading-none text-casino-gold text-neon-gold select-none animate-scale-up tracking-tighter">
                        {lastDrawnNumber}
                      </span>
                    ) : (
                      <RefreshCw className="w-16 h-16 text-casino-gold/30 animate-spin" />
                    )}
                  </div>
                </div>

                <div className="mt-5 text-center">
                  <span className="font-display font-black text-xs md:text-sm text-casino-blue tracking-[0.25em] animate-pulse uppercase">
                    BRASSAGE PNEUMATIQUE ACTIF
                  </span>
                  <p className="text-[10px] md:text-xs font-mono text-gray-400 mt-1 uppercase tracking-widest font-bold">
                    Validation instantanée par capteur optique laser
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Evaluated Board showcase - GLORIOUS BOARD OF GLORY FOR GIANT SCREEN (Large visual presentation) */
          <div className="w-full max-w-6xl lg:max-w-7xl flex flex-col items-center justify-center z-10 gap-4 md:gap-6 animate-fade-in pb-2">
            
            {/* Symmetrical Header banner */}
            <div className="text-center mb-2">
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-casino-green/10 border border-casino-green/40 text-casino-green font-mono text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] mb-2 animate-pulse">
                <Trophy className="w-3.5 h-3.5" />
                TIRAGE TOUR #{currentTour} TERMINE // RAPPORTS OFFICIELS
              </div>
              <h2 className="font-display font-black text-3xl md:text-4xl text-white tracking-[0.2em] uppercase leading-none">
                RÉSULTATS DU TOUR #{currentTour}
              </h2>
              <p className="text-xs text-gray-400 font-mono mt-2 uppercase tracking-widest">
                Rapport de répartition des gains & validation des grilles
              </p>
            </div>

            {/* Main responsive grid for results */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-stretch">
              
              {/* Left column (col-span-6): The 20 Winning Numbers */}
              <div className="lg:col-span-6 bg-black/75 border border-casino-gold/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[300px] md:min-h-[420px]">
                
                {/* Decorative border tags */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-casino-gold/30 pointer-events-none" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-casino-gold/30 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-casino-gold/30 pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-casino-gold/30 pointer-events-none" />

                <div className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-overlay">
                  <img src="/src/assets/images/ravenala_illustration_1783098567739.jpg" alt="" className="w-full h-full object-cover" />
                </div>

                <div className="relative z-10 mb-4 text-center lg:text-left">
                  <span className="font-mono text-[10px] md:text-xs text-casino-gold-light tracking-[0.15em] block uppercase font-black">COMBINAISON OFFICIELLE SORTIE</span>
                </div>

                {/* Drawn numbers grid - Larger high contrast balls */}
                <div className="grid grid-cols-5 gap-3.5 justify-items-center py-2 relative z-10 my-auto">
                  {drawnNumbers.map((num, index) => (
                    <div 
                      key={index} 
                      className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 rounded-full bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-display font-black text-lg md:text-xl lg:text-2xl flex items-center justify-center shadow-xl shadow-casino-gold/25 border-2 border-white/20 animate-scale-up hover:scale-110 transition-transform duration-300"
                    >
                      {num}
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 text-center font-mono text-[10px] md:text-xs text-gray-500 font-bold uppercase tracking-widest relative z-10">
                  PROGRAMME SÉCURISÉ // {drawSize} BOULES ENREGISTRÉES
                </div>
              </div>

              {/* Right column (col-span-6): Stats and Winners side-by-side or stacked */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                
                {/* Stats row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/60 border border-white/10 rounded-2xl p-5 flex flex-col justify-center relative overflow-hidden min-h-[100px] shadow-lg">
                    <span className="text-[10px] md:text-xs font-mono text-gray-400 uppercase tracking-widest font-bold">GRILLES VENDUES</span>
                    <span className="text-white font-display font-black text-xl md:text-2xl lg:text-3xl mt-1.5">
                      {tickets.filter(t => t.tour_number === currentTour).length} grilles
                    </span>
                  </div>

                  <div className="bg-black/60 border border-white/10 rounded-2xl p-5 flex flex-col justify-center relative overflow-hidden min-h-[100px] shadow-lg">
                    <span className="text-[10px] md:text-xs font-mono text-gray-400 uppercase tracking-widest font-bold">GAINS DISTRIBUÉS</span>
                    <span className="text-orange-400 font-display font-black text-xl md:text-2xl lg:text-3xl mt-1.5">
                      {formatCurrency(tickets.filter(t => t.tour_number === currentTour && t.status === 'win').reduce((sum, t) => sum + (t.gain || 0), 0))}
                    </span>
                  </div>
                </div>

                {/* Winners board */}
                <div className="flex-1 bg-black/60 border border-casino-gold/30 rounded-2xl p-5 relative overflow-hidden flex flex-col min-h-[220px] md:min-h-[300px] shadow-2xl">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-2.5 mb-3 relative z-10">
                    <Award className="w-5 h-5 text-casino-gold" />
                    <span className="font-display font-black text-xs md:text-sm text-casino-gold tracking-widest uppercase">
                      TABLEAU DES GAGNANTS ({currentTourWinners.length})
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto max-h-[160px] md:max-h-[220px] pr-1 flex flex-col gap-2 relative z-10">
                    {currentTourWinners.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-500 font-mono text-[11px] md:text-xs">
                        <ShieldAlert className="w-8 h-8 text-casino-gold/50 mb-2 animate-pulse" />
                        <span>Aucun gagnant sur ce tour.</span>
                        <span className="text-[9px] md:text-[10px] text-casino-gold-light mt-1 uppercase tracking-widest font-black">LE JACKPOT GRANDIT !</span>
                      </div>
                    ) : (
                      currentTourWinners.map((winner) => (
                        <div 
                          key={winner.ticket_id} 
                          className="bg-gradient-to-r from-casino-gold/10 to-transparent border border-casino-gold/25 rounded-xl p-3 flex items-center justify-between text-xs md:text-sm font-mono hover:from-casino-gold/20 transition-all duration-300 shadow-sm"
                        >
                          <div className="min-w-0 flex-1 pl-1">
                            <span className="font-sans font-extrabold text-white text-sm md:text-base block truncate">
                              {winner.player_name}
                            </span>
                            <span className="text-[9px] md:text-[10px] text-casino-gold-light uppercase tracking-wider block mt-1">
                              🎫 GRILLE • <span className="font-bold">{winner.matches_count} Bons Nos</span>
                            </span>
                          </div>
                          <div className="text-right shrink-0 flex flex-col items-end pl-2">
                            <span className="text-casino-gold font-black tracking-wide text-sm md:text-base">
                              +{winner.gain?.toLocaleString()} Ar
                            </span>
                            {winner.jackpotWon ? (
                              <span className="text-[8px] md:text-[9px] text-casino-gold font-bold uppercase tracking-widest mt-1 animate-bounce">👑 JACKPOT WINNER</span>
                            ) : (
                              <span className="text-[8px] md:text-[9px] text-casino-green font-bold uppercase tracking-widest mt-1">VAINQUEUR</span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

            </div>

            {/* Symmetrical Giant screen action button/countdown to proceed to the next tour directly from results */}
            <div className="mt-3 text-center relative z-10 flex flex-col items-center justify-center gap-2">
              <div className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 font-mono text-xs md:text-sm text-gray-400 shadow-xl flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-casino-green animate-ping" />
                <span>OUVERTURE AUTOMATIQUE DES VENTES DANS :</span>
                <span className="font-display font-black text-casino-gold text-base md:text-lg text-neon-gold">
                  {Math.floor(resultsCountdown / 60)}:{(resultsCountdown % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>

          </div>
        )}

        {/* 3. Global drawn balls panel (LED display style) - Significantly enlarged to maximize display utilization */}
        {gameStatus === 'drawing' && displayedNumbers.length > 0 && (
          <div className="w-full max-w-6xl lg:max-w-7xl bg-black/75 border border-casino-gold/35 rounded-2xl p-5 mt-4 shadow-2xl shadow-black/90 relative shrink-0">
            <div className="absolute top-3 left-5 font-mono text-[10px] md:text-xs text-gray-500 uppercase tracking-widest font-black">
              Tableau d'affichage LED Officiel
            </div>
            <div className="absolute top-3 right-5 font-mono text-[10px] md:text-xs text-casino-gold font-black uppercase tracking-widest">
              BOULES SORTIES: {displayedNumbers.length} / {drawSize}
            </div>

            <div className="grid grid-cols-10 gap-3 justify-items-center py-2 mt-4">
              {Array.from({ length: drawSize }).map((_, idx) => {
                const hasBall = displayedNumbers[idx] !== undefined;
                const value = hasBall ? displayedNumbers[idx] : null;
                const isLast = idx === displayedNumbers.length - 1 && gameStatus === 'drawing';

                return (
                  <div
                    key={idx}
                    className={`w-11 h-11 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center transition-all duration-300 relative ${
                      isLast
                        ? 'scale-110 bg-casino-gold text-black font-display font-black text-base md:text-lg lg:text-xl shadow-2xl shadow-casino-gold border-[2.5px] border-white z-20 animate-pulse'
                        : hasBall
                        ? 'bg-gradient-to-b from-casino-navy to-black text-casino-gold font-display font-black text-base md:text-lg lg:text-xl border border-casino-gold/45 shadow-inner text-neon-gold'
                        : 'bg-black/45 border border-white/10 text-gray-500 font-mono text-[10px] md:text-xs font-bold'
                    }`}
                  >
                    {hasBall ? (
                      <span>{value}</span>
                    ) : (
                      <span className="opacity-15 text-[9px] md:text-[10px]">{(idx + 1).toString().padStart(2, '0')}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. Bottom Horizontal Ticker (Broadcast standard - smooth scrolling marquee) */}
      <div className="w-full bg-casino-gold border-t border-casino-gold-dark/40 text-black py-1 px-0 relative overflow-hidden z-10 shadow-[0_-5px_15px_rgba(0,0,0,0.3)] select-none shrink-0 flex">
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes ticker-marquee {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
          .animate-ticker-marquee {
            display: inline-flex;
            white-space: nowrap;
            animation: ticker-marquee 30s linear infinite;
          }
        `}} />
        <div className="animate-ticker-marquee font-mono font-black text-[11px] uppercase tracking-wider py-1">
          <span className="inline-block shrink-0 pr-32">{getTickerText()}</span>
          <span className="inline-block shrink-0 pr-32">{getTickerText()}</span>
        </div>
      </div>

    </div>
  );
};
