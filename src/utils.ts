/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppState, Ticket, Draw, Player, GlobalStats, DEFAULT_STATE } from './types';

// Ticket ID format: LN-YYYYMMDD-XXXXXX
export function generateTicketID(totalTicketCount: number): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;
  const indexStr = String(totalTicketCount + 1).padStart(6, '0');
  return `LN-${dateStr}-${indexStr}`;
}

// Validation rules
export function validateTicket(
  playerName: string,
  selectedNumbers: number[],
  ticketValue: number
): string | null {
  if (!playerName || playerName.trim() === '') {
    return "Le nom du joueur ne peut pas être vide.";
  }
  if (selectedNumbers.length < 1) {
    return "Veuillez sélectionner au moins 1 numéro.";
  }
  if (selectedNumbers.length > 5) {
    return "Vous ne pouvez pas sélectionner plus de 5 numéros.";
  }
  
  const hasDuplicates = new Set(selectedNumbers).size !== selectedNumbers.length;
  if (hasDuplicates) {
    return "Les numéros sélectionnés ne peuvent pas contenir de doublons.";
  }

  for (const num of selectedNumbers) {
    if (isNaN(num) || num < 1 || num > 90) {
      return "Les numéros doivent être compris entre 1 et 90.";
    }
  }

  if (isNaN(ticketValue) || ticketValue < 100) {
    return "Le montant du ticket doit être d'au moins 100 Ar.";
  }

  return null;
}

// Shuffling system to draw unique numbers
export function generateDrawNumbers(size: number = 20): number[] {
  const pool: number[] = [];
  for (let i = 1; i <= 90; i++) {
    pool.push(i);
  }

  // Fisher-Yates shuffle with random seeding
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, size);
}

// Winning Evaluation Logic
export interface EvaluationResult {
  evaluatedTickets: Ticket[];
  winnersList: { name: string; ticket_id: string; matches: number; gain: number; jackpotWon: boolean }[];
  totalPayout: number;
  jackpotWon: boolean;
}

export function evaluateCurrentTickets(
  tickets: Ticket[],
  drawnNumbers: number[],
  currentTour: number,
  jackpotAmount: number
): EvaluationResult {
  const drawnSet = new Set(drawnNumbers);
  const evaluatedTickets: Ticket[] = [];
  const winnersList: { name: string; ticket_id: string; matches: number; gain: number; jackpotWon: boolean }[] = [];
  let totalPayout = 0;
  
  // Count how many players matched 5 numbers to split the jackpot if multiple
  const jackpotWinners: Ticket[] = [];

  const ticketsForThisTour = tickets.filter(t => t.tour_number === currentTour && t.status === 'active');

  for (const ticket of ticketsForThisTour) {
    let matchesCount = 0;
    for (const num of ticket.selected_numbers) {
      if (drawnSet.has(num)) {
        matchesCount++;
      }
    }

    if (matchesCount === 5) {
      jackpotWinners.push(ticket);
    }
  }

  const isJackpotWon = jackpotWinners.length > 0;
  const splitJackpotShare = isJackpotWon ? Math.floor(jackpotAmount / jackpotWinners.length) : 0;

  for (const ticket of tickets) {
    if (ticket.tour_number !== currentTour || ticket.status !== 'active') {
      evaluatedTickets.push(ticket);
      continue;
    }

    let matchesCount = 0;
    for (const num of ticket.selected_numbers) {
      if (drawnSet.has(num)) {
        matchesCount++;
      }
    }

    let multiplier = 0;
    if (matchesCount === 3) multiplier = 2;
    else if (matchesCount === 4) multiplier = 4;
    else if (matchesCount === 5) multiplier = 6;

    let baseGain = ticket.ticket_value * multiplier;
    let finalGain = baseGain;
    let wonJackpot = false;

    if (matchesCount === 5) {
      // Award share of the progressive/fixed jackpot
      finalGain += splitJackpotShare;
      wonJackpot = true;
    }

    const updatedTicket: Ticket = {
      ...ticket,
      status: finalGain > 0 ? 'win' : 'lost',
      matches_count: matchesCount,
      gain: finalGain
    };

    evaluatedTickets.push(updatedTicket);

    if (finalGain > 0) {
      totalPayout += finalGain;
      winnersList.push({
        name: ticket.player_name,
        ticket_id: ticket.ticket_id,
        matches: matchesCount,
        gain: finalGain,
        jackpotWon: wonJackpot
      });
    }
  }

  return {
    evaluatedTickets,
    winnersList,
    totalPayout,
    jackpotWon: isJackpotWon
  };
}

// Compute comprehensive statistics
export function calculateGlobalStats(
  tickets: Ticket[],
  draws: Draw[],
  players: Record<string, Player>
): GlobalStats {
  const total_draws = draws.length;
  const total_tickets_sold = tickets.length;
  const total_players = Object.keys(players).length;

  let total_revenue = 0;
  let total_payouts = 0;

  tickets.forEach(ticket => {
    total_revenue += ticket.ticket_value;
    if (ticket.gain) {
      total_payouts += ticket.gain;
    }
  });

  const total_profit = total_revenue - total_payouts;

  return {
    total_draws,
    total_tickets_sold,
    total_players,
    total_revenue,
    total_payouts,
    total_profit
  };
}

// Compute frequency statistics for numbers 1 to 90
export function calculateNumberFrequency(draws: Draw[]): Record<number, number> {
  const freq: Record<number, number> = {};
  for (let i = 1; i <= 90; i++) {
    freq[i] = 0;
  }

  draws.forEach(draw => {
    draw.drawn_numbers.forEach(num => {
      if (freq[num] !== undefined) {
        freq[num]++;
      }
    });
  });

  return freq;
}

// LocalStorage Persistence Keys
const STATE_LOCAL_STORAGE_KEY = 'LN_CASINO_APP_STATE';

export function loadSavedState(): AppState {
  try {
    const raw = localStorage.getItem(STATE_LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;

    const parsed = JSON.parse(raw);
    
    // Check state schema validity minimally
    if (parsed && typeof parsed.current_tour === 'number' && Array.isArray(parsed.tickets)) {
      // Ensure state is restored properly with any missing default configurations
      return {
        ...DEFAULT_STATE,
        ...parsed,
        ui: {
          ...DEFAULT_STATE.ui,
          ...(parsed.ui || {}),
          is_fullscreen: false // Always start in regular mode for safety
        }
      };
    }
    return DEFAULT_STATE;
  } catch (err) {
    console.error("Error loading stored Lucky Ravinala state:", err);
    return DEFAULT_STATE;
  }
}

export function saveStateToStorage(state: AppState) {
  try {
    localStorage.setItem(STATE_LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Error saving Lucky Ravinala state to LocalStorage:", err);
  }
}

// Export Full JSON Snapshot
export function exportStateJSON(state: AppState) {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  const now = new Date().toISOString().slice(0, 10);
  downloadAnchor.setAttribute("download", `LUCKY_RAVINALA_BACKUP_${now}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Export CSV reports
export function exportAnalyticsCSV(state: AppState) {
  const globalStats = calculateGlobalStats(state.tickets, state.draws, state.players);
  
  let csvContent = "data:text/csv;charset=utf-8,";
  
  // Section 1: Global Stats
  csvContent += "=== RAPPORT GLOBAL LUCKY RAVINALA ===\n";
  csvContent += `Date Export,${new Date().toLocaleString()}\n`;
  csvContent += `Tours Totaux,${globalStats.total_draws}\n`;
  csvContent += `Tickets Vendus,${globalStats.total_tickets_sold}\n`;
  csvContent += `Nombre Joueurs,${globalStats.total_players}\n`;
  csvContent += `Recettes Totales (Ar),${globalStats.total_revenue}\n`;
  csvContent += `Gains Distribues (Ar),${globalStats.total_payouts}\n`;
  csvContent += `Profit Net (Ar),${globalStats.total_profit}\n\n`;

  // Section 2: Draws history
  csvContent += "=== HISTORIQUE DES TIRAGES ===\n";
  csvContent += "Tour,Date,Numeros Tires,Tickets Vendus,Recette (Ar),Gains (Ar),Jackpot Gagne,Montant Jackpot\n";
  state.draws.forEach(d => {
    const dateStr = new Date(d.timestamp).toLocaleDateString();
    const numbersStr = `"${d.drawn_numbers.join('-')}"`;
    csvContent += `${d.tour_number},${dateStr},${numbersStr},${d.tickets_sold},${d.total_revenue},${d.total_payout},${d.jackpot_won ? 'OUI' : 'NON'},${d.jackpot_amount}\n`;
  });
  csvContent += "\n";

  // Section 3: Players leaderboard
  csvContent += "=== CLASSEMENT DES JOUEURS ===\n";
  csvContent += "Joueur,Tickets Achetes,Total Depense (Ar),Gains Cumules (Ar),Jackpots Gagnes,Profit Joueur (Ar)\n";
  Object.values(state.players)
    .sort((a, b) => b.total_winnings - a.total_winnings)
    .forEach(p => {
      csvContent += `${p.name},${p.tickets_count},${p.total_spent},${p.total_winnings},${p.jackpots_won},${p.total_winnings - p.total_spent}\n`;
    });

  const encodedUri = encodeURI(csvContent);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", encodedUri);
  const now = new Date().toISOString().slice(0, 10);
  downloadAnchor.setAttribute("download", `LUCKY_RAVINALA_REPORT_${now}.csv`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
