/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Ticket as TicketIcon, User, PlusCircle, Sparkles, Trash2, Ban, Wallet, Users, Landmark, FileText, CheckCircle2 } from 'lucide-react';
import { Ticket, Player } from '../types';
import { validateTicket } from '../utils';
import { audio } from '../audio';

interface TicketPageProps {
  tickets: Ticket[];
  currentTour: number;
  salesStatus: 'sales_open' | 'sales_closed' | 'drawing' | 'evaluated';
  onAddTicket: (name: string, numbers: number[], value: number) => void;
  onCancelTicket: (ticketId: string) => void;
  defaultTicketValue: number;
  players: Record<string, Player>;
}

export const TicketPage: React.FC<TicketPageProps> = ({
  tickets,
  currentTour,
  salesStatus,
  onAddTicket,
  onCancelTicket,
  defaultTicketValue,
  players
}) => {
  const [playerName, setPlayerName] = useState('');
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [ticketValue, setTicketValue] = useState<number>(defaultTicketValue);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const presets = [500, 1000, 2000, 5000, 10000];

  const toggleNumber = (num: number) => {
    if (salesStatus !== 'sales_open') return;
    
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== num));
      audio.playTick();
    } else {
      if (selectedNumbers.length >= 5) {
        setErrorMessage("Maximum 5 numéros par ticket.");
        return;
      }
      setSelectedNumbers([...selectedNumbers, num].sort((a, b) => a - b));
      audio.playTick();
    }
    setErrorMessage(null);
  };

  const clearSelection = () => {
    setSelectedNumbers([]);
    audio.playTick();
  };

  const quickPick = () => {
    if (salesStatus !== 'sales_open') return;
    const shuffled: number[] = [];
    while (shuffled.length < 5) {
      const rand = Math.floor(Math.random() * 90) + 1;
      if (!shuffled.includes(rand)) {
        shuffled.push(rand);
      }
    }
    setSelectedNumbers(shuffled.sort((a, b) => a - b));
    audio.playTicketValidate();
    setErrorMessage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (salesStatus !== 'sales_open') return;

    const error = validateTicket(playerName, selectedNumbers, ticketValue);
    if (error) {
      setErrorMessage(error);
      return;
    }

    onAddTicket(playerName.trim(), selectedNumbers, ticketValue);
    
    // Clear form except value preset
    setPlayerName('');
    setSelectedNumbers([]);
    setErrorMessage(null);
  };

  const currentTourTickets = tickets.filter(t => t.tour_number === currentTour);
  const totalTourMises = currentTourTickets.reduce((sum, t) => sum + t.ticket_value, 0);

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      
      {/* Visual Elegant Greeting or Page Banner */}
      <div className="text-center py-2 max-w-2xl mx-auto">
        <h2 className="font-display text-2xl font-black tracking-widest bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark bg-clip-text text-transparent">
          SALON D'ENREGISTREMENT DES TICKETS
        </h2>
        <p className="text-xs text-gray-400 font-mono mt-1 uppercase tracking-wider">
          Gérez les participations de la clientèle pour le Tour N°{currentTour}
        </p>
      </div>

      {/* Grid Layout of the page */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Form & Keypad (xl:col-span-7) */}
        <div className="xl:col-span-7 flex flex-col gap-6">
          <div className="casino-glass rounded-2xl p-6 relative overflow-hidden border border-casino-gold/30 shadow-2xl">
            {/* Elegant corner decals */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-casino-gold/20 pointer-events-none" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-casino-gold/20 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-casino-gold/20 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-casino-gold/20 pointer-events-none" />

            {/* Header styling with elegant laurels or clean style */}
            <div className="flex items-center justify-between mb-6 border-b border-casino-gold/20 pb-4">
              <div className="flex items-center gap-3">
                <Landmark className="w-5 h-5 text-casino-gold animate-slow-pulse" />
                <div>
                  <h3 className="font-display font-extrabold text-sm tracking-widest text-casino-gold">
                    CRÉATION DE NOUVEAU TICKET
                  </h3>
                  <p className="text-[10px] text-gray-400 font-mono uppercase">Ticket Guichet // Tour {currentTour}</p>
                </div>
              </div>

              {salesStatus === 'sales_open' ? (
                <span className="px-3 py-1 rounded bg-casino-green/10 border border-casino-green/30 text-casino-green text-[10px] font-mono font-bold tracking-widest animate-pulse">
                  VENTES OUVERTES
                </span>
              ) : (
                <span className="px-3 py-1 rounded bg-casino-red/10 border border-casino-red/30 text-casino-red text-[10px] font-mono font-bold tracking-widest">
                  FERMÉ
                </span>
              )}
            </div>

            {salesStatus !== 'sales_open' ? (
              <div className="absolute inset-0 bg-casino-dark/95 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center border border-casino-red/20 rounded-2xl">
                <Ban className="w-14 h-14 text-casino-red mb-4 animate-pulse" />
                <span className="font-display font-black text-casino-red tracking-widest text-lg uppercase">
                  ENREGISTREMENT COMPLETÉ & VERROUILLÉ
                </span>
                <p className="text-xs text-gray-400 font-mono mt-2 max-w-sm leading-relaxed">
                  Les ventes sont closes pour le tirage actuel. Veuillez procéder au tirage ou démarrer un nouveau tour dans le panneau d'administration.
                </p>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              
              {/* Row 1: Player Name & Value Preset */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Player Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center gap-1.5 font-bold">
                    <User className="w-3.5 h-3.5 text-casino-gold" />
                    Nom du Joueur / Parieur
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Ex: Hery Andrianampoinimerina"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      disabled={salesStatus !== 'sales_open'}
                      className="w-full px-4 py-3 bg-black/40 border border-casino-gold/15 rounded-xl text-white placeholder-gray-500 font-sans text-xs focus:outline-none focus:border-casino-gold focus:ring-1 focus:ring-casino-gold/30 transition-all duration-300"
                      maxLength={40}
                    />
                  </div>
                </div>

                {/* Ticket Price & Presets */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center gap-1.5 font-bold">
                    <Wallet className="w-3.5 h-3.5 text-casino-gold" />
                    Valeur du Ticket (Ariary)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    value={ticketValue}
                    onChange={(e) => setTicketValue(parseInt(e.target.value) || 0)}
                    disabled={salesStatus !== 'sales_open'}
                    className="w-full px-4 py-2 bg-black/40 border border-casino-gold/15 rounded-xl text-casino-gold font-display text-sm font-bold focus:outline-none focus:border-casino-gold transition-colors text-right"
                  />
                </div>
              </div>

              {/* Price preset buttons */}
              <div className="flex flex-wrap gap-2">
                {presets.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setTicketValue(val);
                      audio.playTick();
                    }}
                    disabled={salesStatus !== 'sales_open'}
                    className={`flex-1 min-w-[70px] py-2 rounded-xl text-xs font-mono border transition-all duration-300 ${
                      ticketValue === val
                        ? 'bg-gradient-to-b from-casino-gold to-casino-gold-dark text-black border-casino-gold font-bold shadow-lg shadow-casino-gold/15'
                        : 'bg-black/30 text-gray-400 border-white/5 hover:border-casino-gold/30 hover:text-white'
                    }`}
                  >
                    {val.toLocaleString()} Ar
                  </button>
                ))}
              </div>

              {/* Grid 1-90 Numbers Matrix */}
              <div className="border-t border-white/5 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-[11px] font-mono text-gray-400 uppercase tracking-widest font-bold">
                    Sélection des numéros : <span className="text-casino-gold text-sm font-extrabold">{selectedNumbers.length}/5</span>
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={quickPick}
                      disabled={salesStatus !== 'sales_open'}
                      className="px-3 py-1 bg-casino-blue/10 border border-casino-blue/30 text-casino-blue text-[10px] font-mono rounded-lg hover:bg-casino-blue hover:text-black transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      ALÉATOIRE (FLASH)
                    </button>
                    <button
                      type="button"
                      onClick={clearSelection}
                      disabled={salesStatus !== 'sales_open' || selectedNumbers.length === 0}
                      className="px-3 py-1 bg-casino-red/10 border border-casino-red/30 text-casino-red text-[10px] font-mono rounded-lg hover:bg-casino-red hover:text-white transition-all cursor-pointer"
                    >
                      VIDER
                    </button>
                  </div>
                </div>

                {/* Grid container with custom elegant circles */}
                <div className="bg-black/55 border border-casino-gold/15 rounded-xl p-4 max-h-[220px] overflow-y-auto">
                  <div className="grid grid-cols-10 gap-2 justify-items-center">
                    {Array.from({ length: 90 }, (_, i) => i + 1).map((num) => {
                      const isSelected = selectedNumbers.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleNumber(num)}
                          disabled={salesStatus !== 'sales_open'}
                          className={`w-7 h-7 rounded-full text-xs font-mono flex items-center justify-center transition-all duration-200 ${
                            isSelected
                              ? 'bg-gradient-to-b from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-extrabold shadow-md shadow-casino-gold/50 scale-110 border border-white/30'
                              : 'bg-casino-navy/40 text-gray-300 border border-white/5 hover:border-casino-gold/30 hover:bg-white/5'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Symmetrical Selection Preview Spheres */}
                <div className="flex gap-3 justify-center items-center mt-4 bg-black/35 border border-white/5 rounded-xl p-3 min-h-[50px]">
                  {selectedNumbers.length === 0 ? (
                    <span className="text-[11px] text-gray-500 font-mono italic uppercase tracking-wider">Aucun numéro sélectionné pour le moment</span>
                  ) : (
                    selectedNumbers.map((num) => (
                      <span
                        key={num}
                        className="w-9 h-9 rounded-full bg-gradient-to-r from-casino-gold-light via-casino-gold to-casino-gold-dark text-black font-display font-black text-sm flex items-center justify-center shadow-lg shadow-casino-gold/40 border-2 border-white/20 animate-slow-pulse"
                      >
                        {num}
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Error messages */}
              {errorMessage && (
                <div className="bg-casino-red/10 border border-casino-red/20 rounded-xl p-3 text-casino-red text-xs font-mono text-center animate-shake">
                  ⚠️ {errorMessage}
                </div>
              )}

              {/* Submit Ticket button */}
              <button
                type="submit"
                disabled={salesStatus !== 'sales_open'}
                className="w-full mt-2 py-3.5 bg-gradient-to-r from-casino-gold-dark via-casino-gold to-casino-gold-light hover:brightness-110 rounded-xl text-black font-display font-black text-xs tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-casino-gold/25 active:translate-y-0.5 transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer border border-white/20"
              >
                <PlusCircle className="w-4 h-4 text-black" />
                VALIDER & IMPRIMER LE TICKET
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Active Tour Tickets List & Statistics (xl:col-span-5) */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          
          {/* Section: Live Counter Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="casino-glass rounded-2xl p-4 border border-casino-gold/20 flex flex-col justify-center">
              <span className="text-[10px] font-mono text-gray-400 uppercase">Tickets Tour Actuel</span>
              <span className="font-display text-xl font-bold text-casino-gold mt-1">
                {currentTourTickets.length} Vendus
              </span>
            </div>
            <div className="casino-glass rounded-2xl p-4 border border-casino-gold/20 flex flex-col justify-center">
              <span className="text-[10px] font-mono text-gray-400 uppercase">Mises Totales (Pool)</span>
              <span className="font-display text-xl font-bold text-casino-green mt-1">
                {totalTourMises.toLocaleString()} Ar
              </span>
            </div>
          </div>

          {/* Section: List of Tickets */}
          <div className="casino-glass rounded-2xl p-6 border border-casino-gold/20 flex flex-col min-h-[300px] max-h-[460px]">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-casino-gold" />
                <h3 className="font-display font-bold text-xs tracking-wider text-white">
                  TICKETS ENREGISTRÉS ({currentTourTickets.length})
                </h3>
              </div>
              <span className="text-[10px] font-mono text-gray-400 uppercase">Tour #{currentTour}</span>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
              {currentTourTickets.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-500">
                  <TicketIcon className="w-10 h-10 opacity-20 mb-3 text-casino-gold" />
                  <p className="text-xs font-mono">Aucun ticket enregistré pour ce tour.</p>
                </div>
              ) : (
                [...currentTourTickets].reverse().map((t) => (
                  <div
                    key={t.ticket_id}
                    className="bg-black/30 border border-white/5 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs relative group hover:border-casino-gold/30 transition-all duration-300"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 justify-between">
                        <span className="font-sans font-bold text-white truncate text-sm">
                          {t.player_name}
                        </span>
                        <span className="font-mono text-xs font-extrabold text-casino-gold">
                          {t.ticket_value.toLocaleString()} Ar
                        </span>
                      </div>

                      <div className="flex items-center gap-1 mb-2">
                        {t.selected_numbers.map((num) => (
                          <span
                            key={num}
                            className="w-5.5 h-5.5 rounded-full bg-black/60 border border-white/10 text-white font-mono font-bold text-[10px] flex items-center justify-center shadow-sm"
                          >
                            {num}
                          </span>
                        ))}
                      </div>

                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-mono text-[9px] text-gray-500">
                          {t.ticket_id}
                        </span>
                        {t.status === 'active' && (
                          <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-casino-green/10 text-casino-green border border-casino-green/20">
                            PRÊT
                          </span>
                        )}
                        {t.status === 'win' && (
                          <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-casino-gold/10 text-casino-gold border border-casino-gold/20 animate-slow-pulse">
                            GAGNANT (+{t.gain?.toLocaleString()} Ar)
                          </span>
                        )}
                        {t.status === 'lost' && (
                          <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-gray-500/10 text-gray-400 border border-white/5">
                            NON REMBOURSÉ
                          </span>
                        )}
                      </div>
                    </div>

                    {salesStatus === 'sales_open' && (
                      <button
                        onClick={() => onCancelTicket(t.ticket_id)}
                        className="p-2 text-gray-500 hover:text-casino-red bg-white/5 hover:bg-casino-red/10 rounded-lg transition-all duration-200 cursor-pointer"
                        title="Annuler le ticket"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
          
        </div>

      </div>

    </div>
  );
};
