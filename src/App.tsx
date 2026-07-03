/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { TopBar } from './components/TopBar';
import { BottomBar } from './components/BottomBar';
import { GiantScreen } from './components/GiantScreen';
import { Modals } from './components/Modals';
import { RavenalaLogo } from './components/RavenalaLogo';

// New separate pages
import { TicketPage } from './components/TicketPage';
import { DrawPage } from './components/DrawPage';
import { ResultsPage } from './components/ResultsPage';

import { AppState, Ticket, Draw, Player, GameSettings, DEFAULT_STATE } from './types';
import { loadSavedState, saveStateToStorage, generateTicketID, generateDrawNumbers, evaluateCurrentTickets, calculateGlobalStats } from './utils';
import { audio } from './audio';
import { BarChart3, Coins, Database, Heart, RotateCcw, Share2, Shield, Ticket as TicketIcon, TrendingUp, Sparkles, Trophy } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [activePage, setActivePage] = useState<'tickets' | 'draw' | 'results'>('tickets');
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Timer refs to prevent duplications or orphans
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const drawingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load baseline on mount
  useEffect(() => {
    const loaded = loadSavedState();
    setState(loaded);
    audio.setEnabled(loaded.settings.sound_enabled);
  }, []);

  // Update audio engine volume whenever settings change
  useEffect(() => {
    audio.setEnabled(state.settings.sound_enabled);
  }, [state.settings.sound_enabled]);

  // Clean timers on unmount
  useEffect(() => {
    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      if (drawingIntervalRef.current) clearInterval(drawingIntervalRef.current);
    };
  }, []);

  const [resultsCountdown, setResultsCountdown] = useState<number>(90);
  const [salesCountdown, setSalesCountdown] = useState<number>(90);
  const [showRavenalaAnimation, setShowRavenalaAnimation] = useState<boolean>(false);
  const [showTransitionAnimation, setShowTransitionAnimation] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // HTML5 Fullscreen (Kiosk Mode) event listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = () => {
    audio.playTick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error("Error entering fullscreen Kiosk mode:", err);
      });
    } else {
      document.exitFullscreen().catch((err) => {
        console.error("Error exiting fullscreen Kiosk mode:", err);
      });
    }
  };

  // Automated next tour countdown when evaluated
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    if (state.game_status === 'evaluated') {
      setResultsCountdown(90);
      intervalId = setInterval(() => {
        setResultsCountdown((prev) => {
          if (prev <= 1) {
            if (intervalId) clearInterval(intervalId);
            handleAdvanceTour();
            return 90;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setResultsCountdown(90);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [state.game_status]);

  // Automated sales open countdown (configurable)
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    const duration = state.settings.sales_countdown_duration || 90;
    if (state.game_status === 'sales_open') {
      setSalesCountdown(duration);
      intervalId = setInterval(() => {
        setSalesCountdown((prev) => {
          if (prev <= 1) {
            if (intervalId) clearInterval(intervalId);
            // Sales countdown reached 0! Close ticket sales and trigger drawing automatically
            handleAutoCloseAndDraw();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setSalesCountdown(duration);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [state.game_status, state.current_tour, state.settings.sales_countdown_duration]);

  // Wrap state changes with sync to LocalStorage
  const updateState = (updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      saveStateToStorage(next);
      return next;
    });
  };

  // Add ticket handler
  const handleAddTicket = (playerName: string, selectedNumbers: number[], value: number) => {
    updateState((prev) => {
      const ticketId = generateTicketID(prev.tickets.length);
      const newTicket: Ticket = {
        ticket_id: ticketId,
        player_name: playerName,
        selected_numbers: selectedNumbers,
        ticket_value: value,
        created_at: Date.now(),
        tour_number: prev.current_tour,
        status: 'active'
      };

      // Add or update player details
      const updatedPlayers = { ...prev.players };
      if (!updatedPlayers[playerName]) {
        updatedPlayers[playerName] = {
          player_id: `PL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: playerName,
          total_spent: 0,
          total_winnings: 0,
          tickets_count: 0,
          jackpots_won: 0
        };
      }
      
      updatedPlayers[playerName].total_spent += value;
      updatedPlayers[playerName].tickets_count += 1;

      audio.playTicketValidate();

      return {
        ...prev,
        tickets: [...prev.tickets, newTicket],
        players: updatedPlayers
      };
    });
  };

  // Cancel / delete active ticket handler
  const handleCancelTicket = (ticketId: string) => {
    updateState((prev) => {
      const target = prev.tickets.find((t) => t.ticket_id === ticketId);
      if (!target || target.tour_number !== prev.current_tour || target.status !== 'active') {
        return prev;
      }

      // Decrement player totals
      const updatedPlayers = { ...prev.players };
      const playerName = target.player_name;
      if (updatedPlayers[playerName]) {
        updatedPlayers[playerName].total_spent = Math.max(0, updatedPlayers[playerName].total_spent - target.ticket_value);
        updatedPlayers[playerName].tickets_count = Math.max(0, updatedPlayers[playerName].tickets_count - 1);
        
        // Remove player if they have no tickets left
        if (updatedPlayers[playerName].tickets_count === 0) {
          delete updatedPlayers[playerName];
        }
      }

      audio.playTick();

      return {
        ...prev,
        tickets: prev.tickets.filter((t) => t.ticket_id !== ticketId),
        players: updatedPlayers
      };
    });
  };

  // Fermer les ventes
  const handleLockSales = () => {
    updateState((prev) => ({
      ...prev,
      game_status: 'sales_closed'
    }));
  };

  // Re-ouvrir les ventes
  const handleOpenSales = () => {
    updateState((prev) => ({
      ...prev,
      game_status: 'sales_open'
    }));
  };

  // Fermeture automatique des ventes & transition vers le tirage
  const handleAutoCloseAndDraw = () => {
    // 1. Fermer les ventes
    updateState((prev) => ({
      ...prev,
      game_status: 'sales_closed'
    }));

    // 2. Play 5-second introductory animation featuring the Ravenala
    setShowRavenalaAnimation(true);
    audio.playWinFanfare(); // Play a nice premium fanfare during the animation

    setTimeout(() => {
      setShowRavenalaAnimation(false);
      // 3. Start the draw automatically!
      triggerAutomatedDraw();
    }, 5000); // 5 seconds
  };

  // Lancer le tirage manuellement (avec la même animation d'intro de 5 secondes)
  const handleStartDraw = () => {
    if (state.game_status !== 'sales_closed') return;

    setShowRavenalaAnimation(true);
    audio.playWinFanfare();

    setTimeout(() => {
      setShowRavenalaAnimation(false);
      triggerAutomatedDraw();
    }, 5000); // exactly 5 seconds
  };

  // Séquence de tirage automatique fluide, robuste et persistante via un hook d'effet
  useEffect(() => {
    if (state.game_status !== 'drawing') return;

    // Générer les numéros de tirage si la liste est vide pour une raison quelconque
    if (!state.drawn_numbers || state.drawn_numbers.length === 0) {
      const drawSize = state.settings.draw_size;
      const winningList = generateDrawNumbers(drawSize);
      updateState((prev) => ({
        ...prev,
        drawn_numbers: winningList,
        current_drawing_index: -1
      }));
      return;
    }

    const drawSize = state.settings.draw_size;
    const currentIndex = state.current_drawing_index;

    if (currentIndex < drawSize - 1) {
      const timer = setTimeout(() => {
        audio.playBeep();
        updateState((prev) => ({
          ...prev,
          current_drawing_index: currentIndex + 1
        }));
      }, 2200);

      return () => clearTimeout(timer);
    } else {
      // Tirage terminé : attente de 2,2s sur la dernière boule puis transition fluide
      const timer = setTimeout(() => {
        setShowTransitionAnimation(true);
        audio.playWinFanfare(); // Fanfare de transition

        const finishTimer = setTimeout(() => {
          setShowTransitionAnimation(false);
          evaluateResults(state.drawn_numbers);
        }, 1000); // Animation de calcul de 1 seconde

        return () => clearTimeout(finishTimer);
      }, 2200);

      return () => clearTimeout(timer);
    }
  }, [state.game_status, state.current_drawing_index, state.drawn_numbers, state.settings.draw_size]);

  // Initialisation de la séquence de tirage automatique
  const triggerAutomatedDraw = () => {
    const drawSize = stateRef.current.settings.draw_size;
    const winningList = generateDrawNumbers(drawSize);

    // Basculer l'opérateur vers l'onglet TIRAGE pour le suivi de la console
    setActivePage('draw');

    updateState((prev) => ({
      ...prev,
      game_status: 'drawing',
      countdown: -1,
      drawn_numbers: winningList,
      current_drawing_index: -1
    }));
  };

  // Math ticket evaluating
  const evaluateResults = (drawn: number[]) => {
    setState((prev) => {
      const evaluation = evaluateCurrentTickets(
        prev.tickets,
        drawn,
        prev.current_tour,
        prev.jackpot.jackpot_amount
      );

      // Total revenue of this tour
      const tourTickets = prev.tickets.filter((t) => t.tour_number === prev.current_tour);
      const totalRevenue = tourTickets.reduce((sum, t) => sum + t.ticket_value, 0);

      // Create draw history object
      const newDraw: Draw = {
        tour_number: prev.current_tour,
        drawn_numbers: drawn,
        timestamp: Date.now(),
        tickets_sold: tourTickets.length,
        total_revenue: totalRevenue,
        total_payout: evaluation.totalPayout,
        jackpot_won: evaluation.jackpotWon,
        jackpot_amount: prev.jackpot.jackpot_amount
      };

      // Handle players updates with their winnings
      const updatedPlayers = { ...prev.players };
      evaluation.winnersList.forEach((win) => {
        if (updatedPlayers[win.name]) {
          updatedPlayers[win.name].total_winnings += win.gain;
          if (win.jackpotWon) {
            updatedPlayers[win.name].jackpots_won += 1;
          }
        }
      });

      // Adjust Jackpot amount based on win and settings
      let nextJackpotAmount = prev.jackpot.jackpot_amount;
      if (evaluation.jackpotWon) {
        nextJackpotAmount = prev.jackpot.jackpot_reset_value;
        audio.playJackpotAlert();
      } else {
        if (prev.jackpot.jackpot_mode === 'progressive') {
          // Increase jackpot by commission percentage
          const commission = Math.floor(totalRevenue * prev.jackpot.jackpot_percentage);
          nextJackpotAmount += commission;
        } else {
          nextJackpotAmount = prev.settings.fixed_jackpot_amount;
        }
        
        if (evaluation.winnersList.length > 0) {
          audio.playWinFanfare();
        } else {
          audio.playTick();
        }
      }

      const nextState: AppState = {
        ...prev,
        game_status: 'evaluated',
        tickets: evaluation.evaluatedTickets,
        players: updatedPlayers,
        draws: [...prev.draws, newDraw],
        jackpot: {
          ...prev.jackpot,
          jackpot_amount: nextJackpotAmount
        },
        ui: {
          ...prev.ui,
          mode: prev.ui.mode === 'giant' ? 'giant' : 'operator'
        }
      };

      saveStateToStorage(nextState);
      // Auto-switch to Results page for immediate feedback
      setTimeout(() => {
        setActivePage('results');
      }, 100);
      return nextState;
    });
  };

  // Nouveau Tour (Advance tour count)
  const handleAdvanceTour = () => {
    updateState((prev) => ({
      ...prev,
      current_tour: prev.current_tour + 1,
      game_status: 'sales_open',
      drawn_numbers: [],
      current_drawing_index: -1,
      countdown: -1
    }));
  };

  // Toggle Presentation Modes
  const handleToggleMode = () => {
    updateState((prev) => ({
      ...prev,
      ui: {
        ...prev.ui,
        mode: prev.ui.mode === 'operator' ? 'giant' : 'operator'
      }
    }));
  };

  // Save Settings
  const handleSaveSettings = (newSettings: GameSettings) => {
    updateState((prev) => {
      // Calculate adjusted jackpot based on settings adjustments
      let nextJackpotAmount = prev.jackpot.jackpot_amount;
      
      if (newSettings.jackpot_mode === 'fixed') {
        nextJackpotAmount = newSettings.fixed_jackpot_amount;
      } else if (prev.settings.jackpot_mode === 'fixed' && newSettings.jackpot_mode === 'progressive') {
        nextJackpotAmount = newSettings.jackpot_reset_value;
      }

      return {
        ...prev,
        settings: newSettings,
        jackpot: {
          jackpot_amount: nextJackpotAmount,
          jackpot_mode: newSettings.jackpot_mode,
          jackpot_percentage: newSettings.jackpot_percentage / 100,
          jackpot_reset_value: newSettings.jackpot_reset_value
        }
      };
    });
  };

  // Hard clear / Reset database
  const handleResetDatabase = () => {
    localStorage.removeItem('LN_CASINO_APP_STATE');
    setState(DEFAULT_STATE);
  };

  // Compute metrics for top dashboard displays
  const activeTickets = state.tickets.filter((t) => t.tour_number === state.current_tour);
  const activePlayers = new Set(activeTickets.map((t) => t.player_name)).size;
  const currentTourRevenue = activeTickets.reduce((sum, t) => sum + t.ticket_value, 0);
  const currentTourWinnings = activeTickets.reduce((sum, t) => sum + (t.gain || 0), 0);

  // Dedicated distraction-free full-screen page for Giant Screen display
  if (state.ui.mode === 'giant') {
    return (
      <>
        <GiantScreen
          gameStatus={state.game_status}
          currentTour={state.current_tour}
          drawnNumbers={state.drawn_numbers}
          currentDrawingIndex={state.current_drawing_index}
          countdown={state.countdown}
          jackpot={state.jackpot}
          tickets={state.tickets}
          onToggleOperatorMode={handleToggleMode}
          drawSize={state.settings.draw_size}
          draws={state.draws}
          onStartDraw={handleStartDraw}
          onLockSales={handleLockSales}
          onOpenSales={handleOpenSales}
          onAdvanceTour={handleAdvanceTour}
          showRavenalaAnimation={showRavenalaAnimation}
          resultsCountdown={resultsCountdown}
          salesCountdown={salesCountdown}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
        />
        {/* 1-second calculation transition overlay */}
        {showTransitionAnimation && (
          <div className="fixed inset-0 bg-gradient-to-br from-black via-casino-gold/10 to-black flex flex-col items-center justify-center z-[999] overflow-hidden select-none animate-fade-in">
            <div className="absolute w-[400px] h-[400px] rounded-full bg-casino-gold/15 blur-[120px] pointer-events-none animate-pulse" />
            <div className="text-center z-10 flex flex-col items-center gap-5">
              <RavenalaLogo className="w-24 h-24 text-casino-gold animate-bounce" strokeWidth={1.5} />
              <h2 className="font-display font-black text-2xl text-white tracking-[0.25em] uppercase">
                CALCUL DES GAINS
              </h2>
              <p className="text-[10px] text-casino-gold font-mono tracking-widest uppercase animate-pulse">
                Finalisation du Tirage Officiel...
              </p>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-casino-navy text-white font-sans flex flex-col justify-between relative selection:bg-casino-gold/35 selection:text-white pb-6">
      {/* Absolute backdrop layout design elements */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-casino-dark to-transparent pointer-events-none -z-10" />

      {/* 1. TOP STATUS PANEL */}
      <TopBar
        currentTour={state.current_tour}
        playersCount={activePlayers}
        ticketsCount={activeTickets.length}
        totalRevenue={currentTourRevenue}
        totalPayout={currentTourWinnings}
        jackpotAmount={state.jackpot.jackpot_amount}
        salesStatus={state.game_status}
        salesCountdown={salesCountdown}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* CLASSIC ROYAL PAGE TAB NAVIGATION BAR */}
      <div className="w-full max-w-[1500px] mx-auto px-4 mt-4 mb-2 z-30">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-gradient-to-b from-black/50 to-black/70 p-2 rounded-2xl border border-casino-gold/25 shadow-2xl backdrop-blur-md max-w-3xl mx-auto relative">
          {/* Decorative brass outline trim */}
          <div className="absolute inset-0.5 rounded-[14px] border border-casino-gold/10 pointer-events-none" />
          
          <div className="flex w-full justify-around sm:justify-start gap-1 sm:gap-2">
            {/* Tab: Tickets */}
            <button
              onClick={() => { audio.playTick(); setActivePage('tickets'); }}
              className={`flex-1 sm:flex-none px-5 py-3 rounded-xl text-xs font-display font-black tracking-widest transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer relative overflow-hidden ${
                activePage === 'tickets'
                  ? 'bg-gradient-to-b from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-extrabold shadow-lg shadow-casino-gold/20 scale-[1.02] border border-white/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <TicketIcon className="w-4 h-4" />
              GUICHET TICKETS
            </button>

            {/* Tab: Le Tirage */}
            <button
              onClick={() => { audio.playTick(); setActivePage('draw'); }}
              className={`flex-1 sm:flex-none px-5 py-3 rounded-xl text-xs font-display font-black tracking-widest transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer relative overflow-hidden ${
                activePage === 'draw'
                  ? 'bg-gradient-to-b from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-extrabold shadow-lg shadow-casino-gold/20 scale-[1.02] border border-white/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              LE TIRAGE LIVE
            </button>

            {/* Tab: Résultats */}
            <button
              onClick={() => { audio.playTick(); setActivePage('results'); }}
              className={`flex-1 sm:flex-none px-5 py-3 rounded-xl text-xs font-display font-black tracking-widest transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer relative overflow-hidden ${
                activePage === 'results'
                  ? 'bg-gradient-to-b from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-extrabold shadow-lg shadow-casino-gold/20 scale-[1.02] border border-white/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              RAPPORTS & BILAN
            </button>
          </div>

          {/* Quick info on side */}
          <div className="hidden md:flex items-center gap-2 px-3 text-[10px] font-mono text-casino-gold-light bg-casino-gold/10 border border-casino-gold/20 rounded-lg py-1.5 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-casino-gold animate-ping" />
            CONSOLE OPERATEUR N°7
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC CONTENT VIEW SWITCHER BASED ON SELECTOR */}
      <main className="flex-1 max-w-[1500px] w-full mx-auto p-4 flex flex-col justify-start items-stretch">
        {activePage === 'tickets' && (
          <TicketPage
            tickets={state.tickets}
            currentTour={state.current_tour}
            salesStatus={state.game_status}
            onAddTicket={handleAddTicket}
            onCancelTicket={handleCancelTicket}
            defaultTicketValue={state.settings.default_ticket_value}
            players={state.players}
          />
        )}

        {activePage === 'draw' && (
          <DrawPage
            gameStatus={state.game_status}
            currentTour={state.current_tour}
            drawnNumbers={state.drawn_numbers}
            currentDrawingIndex={state.current_drawing_index}
            countdown={state.countdown}
            onStartDraw={handleStartDraw}
            onLockSales={handleLockSales}
            onOpenSales={handleOpenSales}
            onAdvanceTour={handleAdvanceTour}
            drawSize={state.settings.draw_size}
            jackpot={state.jackpot}
            tickets={state.tickets}
            salesCountdown={salesCountdown}
          />
        )}

        {activePage === 'results' && (
          <ResultsPage
            tickets={state.tickets}
            draws={state.draws}
            players={state.players}
            currentTour={state.current_tour}
          />
        )}
      </main>

      {/* 3. CONTROL BAR PANEL */}
      <BottomBar
        gameStatus={state.game_status}
        onLockSales={handleLockSales}
        onOpenSales={handleOpenSales}
        onStartDraw={handleStartDraw}
        onAdvanceTour={handleAdvanceTour}
        onToggleGiantScreen={handleToggleMode}
        onOpenStats={() => setStatsModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        currentTour={state.current_tour}
        resultsCountdown={resultsCountdown}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* 4. PUBLIC BROADCAST GIANT OVERLAY DISPLAY */}
      {state.ui.mode === 'giant' && (
        <GiantScreen
          gameStatus={state.game_status}
          currentTour={state.current_tour}
          drawnNumbers={state.drawn_numbers}
          currentDrawingIndex={state.current_drawing_index}
          countdown={state.countdown}
          jackpot={state.jackpot}
          tickets={state.tickets}
          onToggleOperatorMode={handleToggleMode}
          drawSize={state.settings.draw_size}
          draws={state.draws}
          onStartDraw={handleStartDraw}
          onLockSales={handleLockSales}
          onOpenSales={handleOpenSales}
          onAdvanceTour={handleAdvanceTour}
          showRavenalaAnimation={showRavenalaAnimation}
          resultsCountdown={resultsCountdown}
          salesCountdown={salesCountdown}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* 1-second calculation transition overlay for operator mode */}
      {showTransitionAnimation && (
        <div className="fixed inset-0 bg-gradient-to-br from-black via-casino-gold/10 to-black flex flex-col items-center justify-center z-[999] overflow-hidden select-none animate-fade-in">
          <div className="absolute w-[400px] h-[400px] rounded-full bg-casino-gold/15 blur-[120px] pointer-events-none animate-pulse" />
          <div className="text-center z-10 flex flex-col items-center gap-5">
            <RavenalaLogo className="w-24 h-24 text-casino-gold animate-bounce" strokeWidth={1.5} />
            <h2 className="font-display font-black text-2xl text-white tracking-[0.25em] uppercase">
              CALCUL DES GAINS
            </h2>
            <p className="text-[10px] text-casino-gold font-mono tracking-widest uppercase animate-pulse">
              Finalisation du Tirage Officiel...
            </p>
          </div>
        </div>
      )}

      {/* 5. SYSTEM MODALS (SETTINGS & DETAILED REPORTING) */}
      <Modals
        statsOpen={statsOpenModal()}
        settingsOpen={settingsOpenModal()}
        onCloseStats={() => setStatsModalOpen(false)}
        onCloseSettings={() => setSettingsModalOpen(false)}
        state={state}
        onSaveSettings={handleSaveSettings}
        onResetDatabase={handleResetDatabase}
      />

      {/* Modals helpers */}
    </div>
  );

  function statsOpenModal() {
    return statsModalOpen;
  }

  function settingsOpenModal() {
    return settingsModalOpen;
  }
}
