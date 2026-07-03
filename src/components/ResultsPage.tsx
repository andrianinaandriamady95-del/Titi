/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Award, BarChart3, Coins, Database, RefreshCw, Trophy, Users, Zap, Landmark, ArrowUpRight, TrendingUp, Sparkles, FileSpreadsheet } from 'lucide-react';
import { Ticket, Draw, Player } from '../types';
import { calculateNumberFrequency, exportAnalyticsCSV } from '../utils';

interface ResultsPageProps {
  tickets: Ticket[];
  draws: Draw[];
  players: Record<string, Player>;
  currentTour: number;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  tickets,
  draws,
  players,
  currentTour
}) => {
  // Calculate analytics
  const frequency = calculateNumberFrequency(draws);
  
  // Sort numbers by frequency
  const sortedFreq = Object.entries(frequency)
    .map(([num, count]) => ({ number: parseInt(num), count }))
    .sort((a, b) => b.count - a.count);

  const hotNumbers = sortedFreq.slice(0, 5);
  const coldNumbers = [...sortedFreq].reverse().slice(0, 5);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('fr-FR').format(val) + " Ar";
  };

  // Compile general system analytics
  const totalTours = draws.length;
  const totalTicketsSold = tickets.length;
  const totalRevenue = tickets.reduce((sum, t) => sum + t.ticket_value, 0);
  const totalPayout = tickets.reduce((sum, t) => sum + (t.gain || 0), 0);
  const netProfit = totalRevenue - totalPayout;

  // Compile Latest Draw and Winners of that round
  const latestDraw = draws.length > 0 ? draws[draws.length - 1] : null;
  const latestWinningNumbers = latestDraw ? latestDraw.drawn_numbers : [];
  const latestTourNumber = latestDraw ? latestDraw.tour_number : null;

  // Find tickets of latest tour that won
  const latestWinners = latestTourNumber !== null
    ? tickets.filter(t => t.tour_number === latestTourNumber && t.status === 'win' && t.gain && t.gain > 0)
    : [];

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      
      {/* Title block */}
      <div className="text-center py-2 max-w-2xl mx-auto flex flex-col items-center">
        <h2 className="font-display text-2xl font-black tracking-widest bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark bg-clip-text text-transparent">
          RAPPORTS ET RÉSULTATS DU SYSTÈME
        </h2>
        <p className="text-xs text-gray-400 font-mono mt-1 uppercase tracking-wider">
          Consultez l'historique financier, le palmarès des parieurs, et l'analyse fréquentielle
        </p>
      </div>

      {/* Dark blue Ravenala background illustration for absolute visual consistency */}
      <div className="absolute top-10 right-10 w-[450px] h-[450px] opacity-[0.035] pointer-events-none mix-blend-overlay -z-10 bg-no-repeat bg-right-top bg-contain" style={{ backgroundImage: "url('/src/assets/images/ravenala_illustration_1783098567739.jpg')" }} />

      {/* SECTION: TABLEAU DE GLOIRE DU DERNIER TOUR - Prominent Winners and Round Info with Ravenala Illustration */}
      {latestDraw ? (
        <div className="w-full casino-glass rounded-3xl border border-casino-gold/30 shadow-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-stretch gap-6 animate-fade-in">
          
          {/* Decorative gold borders */}
          <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-casino-gold/20 pointer-events-none" />
          <div className="absolute top-0 right-0 w-10 h-10 border-t-2 border-r-2 border-casino-gold/20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-10 h-10 border-b-2 border-l-2 border-casino-gold/20 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-casino-gold/20 pointer-events-none" />

          {/* Subtle background illustration with the Ravenala image for visual consistency */}
          <div className="absolute inset-0 opacity-[0.035] pointer-events-none mix-blend-overlay">
            <img 
              src="/src/assets/images/ravenala_illustration_1783098567739.jpg" 
              alt="" 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Symmetrical Left Column: Ravenala Malagasy Emblem for visual consistency */}
          <div className="md:w-1/4 flex flex-col justify-center items-center text-center bg-black/35 rounded-2xl p-4 border border-white/5 relative overflow-hidden shrink-0">
            <img 
              src="/src/assets/images/ravenala_illustration_1783098567739.jpg" 
              alt="Ravenala de Madagascar" 
              className="w-full max-w-[150px] h-[150px] object-cover rounded-xl border border-casino-gold/30 shadow-lg relative z-10"
              referrerPolicy="no-referrer"
            />
            <div className="mt-3 relative z-10">
              <span className="font-display font-black text-[11px] text-casino-gold tracking-widest uppercase block">LUCKY RAVINALA</span>
              <span className="text-[8px] font-mono text-gray-400 uppercase tracking-widest block mt-0.5">EMBLÈME DE PROSPÉRITÉ</span>
            </div>
          </div>

          {/* Central Column: Winning numbers & Round details */}
          <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="w-5 h-5 text-casino-gold animate-bounce shrink-0" />
                <h3 className="font-display font-black text-sm tracking-widest text-white uppercase truncate">
                  RÉSULTATS DU TOUR N°{latestTourNumber}
                </h3>
              </div>
              <p className="text-xs text-gray-400 font-mono uppercase tracking-wider mb-4">
                Tirage officiel complété le {new Date(latestDraw.timestamp).toLocaleString('fr-FR')}
              </p>

              {/* Massive Winning Numbers Row */}
              <div className="flex flex-wrap gap-2.5 bg-black/45 border border-casino-gold/25 p-4 rounded-2xl mb-4 relative z-10">
                {latestWinningNumbers.map((num) => (
                  <span
                    key={num}
                    className="w-11 h-11 rounded-full bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-display font-black text-sm flex items-center justify-center shadow-lg shadow-casino-gold/30 border border-white/20 animate-slow-pulse shrink-0"
                  >
                    {num}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick stats of the round */}
            <div className="grid grid-cols-3 gap-3 bg-black/20 border border-white/5 rounded-xl p-3 text-[10px] font-mono text-gray-400 relative z-10">
              <div>
                <span className="block text-gray-500 text-[8px] uppercase">GRILLES VENDUES</span>
                <span className="text-white font-bold text-xs">{latestDraw.tickets_sold} soldes</span>
              </div>
              <div>
                <span className="block text-gray-500 text-[8px] uppercase">MISES COLLECTÉES</span>
                <span className="text-casino-green font-bold text-xs">{latestDraw.total_revenue.toLocaleString()} Ar</span>
              </div>
              <div>
                <span className="block text-gray-500 text-[8px] uppercase">Gains Redistribués</span>
                <span className="text-orange-400 font-bold text-xs">{latestDraw.total_payout.toLocaleString()} Ar</span>
              </div>
            </div>
          </div>

          {/* Right Column: Prominent Winners List */}
          <div className="md:w-5/12 bg-black/40 rounded-2xl p-5 border border-casino-gold/20 flex flex-col min-h-[220px] relative z-10">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2 mb-3 shrink-0">
              <Award className="w-4 h-4 text-casino-gold shrink-0" />
              <h4 className="font-display font-black text-[11px] text-casino-gold tracking-wider uppercase">
                VAINQUEURS DU TOUR ({latestWinners.length})
              </h4>
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 max-h-[160px] pr-1">
              {latestWinners.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-gray-500 font-mono text-[11px]">
                  <span>Aucun gagnant sur ce tour.</span>
                  <span className="text-[9px] text-gray-600 mt-1">LE COFFRE FORT ROYAL GRANDIT !</span>
                </div>
              ) : (
                latestWinners.map((winner) => (
                  <div 
                    key={winner.ticket_id} 
                    className="bg-gradient-to-r from-casino-gold/15 to-transparent border border-casino-gold/30 rounded-xl p-3 flex items-center justify-between text-xs font-mono hover:from-casino-gold/25 hover:to-casino-gold/5 transition-all duration-300 shrink-0 relative overflow-hidden group shadow-md"
                  >
                    <div className="absolute inset-y-0 left-0 w-1 bg-casino-gold" />
                    <div className="min-w-0 flex-1 pl-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-sans font-extrabold text-xs text-white group-hover:text-casino-gold transition-colors duration-200">
                          {winner.player_name}
                        </span>
                        {winner.matches_count >= 3 && (
                          <Trophy className="w-3.5 h-3.5 text-casino-gold animate-pulse shrink-0" />
                        )}
                      </div>
                      <span className="text-[9px] text-casino-gold-light uppercase tracking-wider block mt-0.5">
                        🎫 GRILLE • <span className="font-bold">{winner.matches_count} Bons Nos</span>
                      </span>
                    </div>
                    <div className="text-right shrink-0 flex flex-col items-end">
                      <span className="text-casino-gold font-black text-xs tracking-wide">
                        +{winner.gain?.toLocaleString()} Ar
                      </span>
                      <span className="text-[8px] text-casino-green font-bold uppercase tracking-widest mt-0.5">VAINQUEUR</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      ) : (
        <div className="w-full bg-black/40 border border-white/5 rounded-3xl p-8 text-center text-gray-500 font-mono text-xs max-w-xl mx-auto flex flex-col items-center gap-4">
          <Database className="w-10 h-10 opacity-20 text-casino-gold" />
          <p>En attente du premier tirage officiel pour compiler le rapport des gagnants.</p>
        </div>
      )}

      {/* Grid of Global financial cards (Classic look) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Draws executed card */}
        <div className="casino-glass rounded-2xl p-5 border border-casino-gold/20 flex items-center justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-casino-blue/5 rounded-full blur-xl pointer-events-none" />
          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Tirages Exécutés</span>
            <span className="font-display text-2xl font-black text-casino-blue tracking-tight block mt-1">
              {totalTours} Tours
            </span>
          </div>
          <RefreshCw className="w-8 h-8 text-casino-blue/35 animate-slow-pulse" />
        </div>

        {/* Total revenue pool card */}
        <div className="casino-glass rounded-2xl p-5 border border-casino-gold/20 flex items-center justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-casino-green/5 rounded-full blur-xl pointer-events-none" />
          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Recettes Totales</span>
            <span className="font-display text-2xl font-black text-casino-green tracking-tight block mt-1">
              {formatCurrency(totalRevenue)}
            </span>
          </div>
          <Coins className="w-8 h-8 text-casino-green/35" />
        </div>

        {/* Total payouts card */}
        <div className="casino-glass rounded-2xl p-5 border border-casino-gold/20 flex items-center justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/5 rounded-full blur-xl pointer-events-none" />
          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Gains Redistribués</span>
            <span className="font-display text-2xl font-black text-orange-400 tracking-tight block mt-1">
              {formatCurrency(totalPayout)}
            </span>
          </div>
          <Trophy className="w-8 h-8 text-orange-400/35" />
        </div>

        {/* Net Profit card */}
        <div className="casino-glass rounded-2xl p-5 border border-casino-gold/20 flex items-center justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-casino-gold/5 rounded-full blur-xl pointer-events-none" />
          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Bénéfice Brut Casino</span>
            <span className="font-display text-2xl font-black text-casino-gold tracking-tight block mt-1">
              {formatCurrency(netProfit)}
            </span>
          </div>
          <Landmark className="w-8 h-8 text-casino-gold/35" />
        </div>

      </div>

      {/* Main Grid Layout for Results views */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Draws history & analytics (xl:col-span-7) */}
        <div className="xl:col-span-7 flex flex-col gap-6">
          
          {/* Section: Historical list of Draws */}
          <div className="casino-glass rounded-2xl p-6 border border-casino-gold/20 shadow-xl flex flex-col">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-casino-gold" />
                <h3 className="font-display font-extrabold text-xs tracking-wider text-white">
                  JOURNAL HISTORIQUE DES TIRAGES COMPLÈTÉS
                </h3>
              </div>
              
              {/* CSV Export Button */}
              {draws.length > 0 && (
                <button
                  onClick={() => exportAnalyticsCSV({ tickets, draws, players } as any)}
                  className="px-3 py-1 bg-casino-gold/15 hover:bg-casino-gold/25 text-casino-gold border border-casino-gold/30 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  RAPPORT EXCEL / CSV
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[350px] flex flex-col gap-3 pr-1">
              {draws.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16 text-gray-500">
                  <Database className="w-12 h-12 opacity-15 mb-3" />
                  <p className="text-xs font-mono">Aucun tirage n'a encore été enregistré.</p>
                  <p className="text-[10px] text-gray-600 font-mono mt-1 uppercase">Commencez par valider des tickets et lancez le premier tirage !</p>
                </div>
              ) : (
                [...draws].reverse().map((d) => {
                  const drawProfit = d.total_revenue - d.total_payout;
                  return (
                    <div
                      key={d.tour_number}
                      className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col gap-3 text-xs font-mono relative hover:border-casino-gold/30 transition-all duration-300"
                    >
                      {/* Tour top status bar */}
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-casino-gold font-extrabold text-xs tracking-wider">TOUR N°{d.tour_number}</span>
                        <span className="text-gray-500">{new Date(d.timestamp).toLocaleString('fr-FR')}</span>
                      </div>

                      {/* Drawn Balls Matrix */}
                      <div className="flex flex-wrap gap-1.5 bg-black/35 rounded-lg p-2.5 border border-white/5">
                        {d.drawn_numbers.map((n) => (
                          <span
                            key={n}
                            className="w-6 h-6 rounded-full bg-casino-navy text-[10px] text-casino-gold-light border border-casino-gold/25 flex items-center justify-center font-bold shadow-sm"
                          >
                            {n}
                          </span>
                        ))}
                      </div>

                      {/* Metrics details of the draw */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[10px] text-gray-400 pt-2 border-t border-white/5 font-mono">
                        <div>
                          <span className="block text-gray-500 uppercase">Grilles Validées</span>
                          <strong className="text-white text-xs">{d.tickets_sold} soldes</strong>
                        </div>
                        <div>
                          <span className="block text-gray-500 uppercase">Pool Recettes</span>
                          <strong className="text-casino-green text-xs">{d.total_revenue.toLocaleString()} Ar</strong>
                        </div>
                        <div>
                          <span className="block text-gray-500 uppercase">Pool Gains</span>
                          <strong className="text-orange-400 text-xs">{d.total_payout.toLocaleString()} Ar</strong>
                        </div>
                        <div>
                          <span className="block text-gray-500 uppercase">Net Profit Casino</span>
                          <strong className={`text-xs ${drawProfit >= 0 ? 'text-casino-gold' : 'text-casino-red'}`}>
                            {drawProfit.toLocaleString()} Ar
                          </strong>
                        </div>
                      </div>

                      {/* Jackpot payout metadata */}
                      <div className="flex items-center justify-between text-[9px] pt-1 border-t border-white/5 text-gray-500 uppercase font-mono">
                        <span>Dotation Jackpot engagé : {d.jackpot_amount.toLocaleString()} Ar</span>
                        {d.jackpot_won ? (
                          <span className="px-1.5 py-0.5 rounded bg-casino-gold/20 text-casino-gold font-bold border border-casino-gold/30 animate-slow-pulse">
                            🏆 JACKPOT SUPER AR DÉCROCHÉ !
                          </span>
                        ) : (
                          <span className="text-gray-400">Non remporté</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Section: Frequency Analytics Hot / Cold */}
          <div className="casino-glass rounded-2xl p-6 border border-casino-gold/20 shadow-xl">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4">
              <Zap className="w-4.5 h-4.5 text-casino-blue" />
              <h3 className="font-display font-extrabold text-xs tracking-wider text-casino-blue-light">
                STATISTIQUES DE SORTIES DES NUMÉROS DE 1 À 90
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              {/* Hot Numbers */}
              <div className="bg-casino-gold/5 border border-casino-gold/15 rounded-xl p-4">
                <span className="text-[10px] text-casino-gold font-black flex items-center gap-1.5 mb-3 tracking-widest uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-casino-gold animate-ping" />
                  🔥 CHAUDS : LES PLUS EXPÉRIMENTÉS
                </span>
                <div className="flex flex-col gap-2">
                  {draws.length === 0 ? (
                    <span className="text-gray-500 italic p-2 text-center text-[10px]">Aucune donnée. Les tirages alimenteront ce tableau.</span>
                  ) : (
                    hotNumbers.map((item) => (
                      <div key={item.number} className="flex items-center justify-between border-b border-white/5 pb-1">
                        <div className="flex items-center gap-2">
                          <span className="w-5.5 h-5.5 rounded-full bg-casino-gold text-black font-display font-black text-[10px] flex items-center justify-center shadow-md">
                            {item.number}
                          </span>
                          <span className="text-[10px] text-gray-300">Boule {item.number}</span>
                        </div>
                        <span className="text-casino-gold font-bold">{item.count} extractions</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Cold Numbers */}
              <div className="bg-casino-blue/5 border border-casino-blue/15 rounded-xl p-4">
                <span className="text-[10px] text-casino-blue font-black flex items-center gap-1.5 mb-3 tracking-widest uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-casino-blue" />
                  ❄️ FROIDS : LES PLUS RARES
                </span>
                <div className="flex flex-col gap-2">
                  {draws.length === 0 ? (
                    <span className="text-gray-500 italic p-2 text-center text-[10px]">Aucune donnée. Les tirages alimenteront ce tableau.</span>
                  ) : (
                    coldNumbers.map((item) => (
                      <div key={item.number} className="flex items-center justify-between border-b border-white/5 pb-1">
                        <div className="flex items-center gap-2">
                          <span className="w-5.5 h-5.5 rounded-full bg-casino-blue/30 text-white font-display font-bold text-[10px] flex items-center justify-center border border-casino-blue/40">
                            {item.number}
                          </span>
                          <span className="text-[10px] text-gray-300">Boule {item.number}</span>
                        </div>
                        <span className="text-casino-blue">{item.count} extractions</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Player Scoreboard Leaderboard (xl:col-span-5) */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          
          <div className="casino-glass rounded-2xl p-6 border border-casino-gold/20 shadow-xl flex flex-col">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3.5 mb-4">
              <Award className="w-4.5 h-4.5 text-casino-gold" />
              <h3 className="font-display font-extrabold text-xs tracking-wider text-white uppercase">
                Tableau d'Honneur des Parieurs (Scoreboard)
              </h3>
            </div>

            <div className="overflow-y-auto max-h-[460px] flex flex-col gap-3 pr-1">
              {Object.keys(players).length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16 text-gray-500">
                  <Users className="w-10 h-10 opacity-15 mb-2 text-casino-gold" />
                  <p className="text-xs font-mono">Aucun joueur enregistré.</p>
                </div>
              ) : (
                (Object.values(players) as Player[])
                  .sort((a, b) => b.total_winnings - a.total_winnings)
                  .map((player, idx) => {
                    const balance = player.total_winnings - player.total_spent;
                    const isWinner = balance >= 0;
                    
                    return (
                      <div
                        key={player.player_id}
                        className="bg-black/35 border border-white/5 rounded-xl p-3.5 flex items-center justify-between gap-4 text-xs font-mono hover:border-casino-gold/20 transition-all duration-300"
                      >
                        {/* Name and Rank */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`w-5 h-5 rounded-[4px] flex items-center justify-center text-[10px] font-bold ${
                              idx === 0 ? 'bg-casino-gold text-black font-extrabold' :
                              idx === 1 ? 'bg-gray-300 text-black' :
                              idx === 2 ? 'bg-amber-600 text-white' : 'bg-white/10 text-gray-400'
                            }`}>
                              {idx + 1}
                            </span>
                            <span className="font-sans font-bold text-white text-sm truncate">
                              {player.name}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-gray-400 mt-2">
                            <span>Tickets achetés : <strong>{player.tickets_count}</strong></span>
                            <span>Jackpots gagnés : <strong className="text-casino-gold">{player.jackpots_won}</strong></span>
                            <span>Mises cumulées : <strong>{player.total_spent.toLocaleString()} Ar</strong></span>
                          </div>
                        </div>

                        {/* Winnings & Profit status */}
                        <div className="text-right shrink-0">
                          <span className="block text-[9px] text-gray-500 uppercase font-mono">Gains redistribués</span>
                          <span className="font-display font-extrabold text-sm text-casino-gold text-neon-gold">
                            {player.total_winnings.toLocaleString()} Ar
                          </span>
                          <span className={`block text-[9px] font-mono mt-0.5 ${
                            isWinner ? 'text-casino-green' : 'text-casino-red'
                          }`}>
                            {isWinner ? '+' : ''}{balance.toLocaleString()} Ar
                          </span>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
