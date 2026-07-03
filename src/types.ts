/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Ticket {
  ticket_id: string; // Format: LN-YYYYMMDD-XXXXXX
  player_name: string;
  selected_numbers: number[]; // Array of 1 to 5 unique numbers
  ticket_value: number; // Value in Ariary (Ar)
  created_at: number; // Timestamp
  tour_number: number;
  status: 'active' | 'closed' | 'win' | 'lost';
  matches_count?: number;
  gain?: number;
}

export interface Player {
  player_id: string;
  name: string;
  total_spent: number;
  total_winnings: number;
  tickets_count: number;
  jackpots_won: number;
}

export interface Draw {
  tour_number: number;
  drawn_numbers: number[];
  timestamp: number;
  tickets_sold: number;
  total_revenue: number;
  total_payout: number;
  jackpot_won: boolean;
  jackpot_amount: number;
}

export interface JackpotState {
  jackpot_amount: number;
  jackpot_mode: 'fixed' | 'progressive';
  jackpot_percentage: number; // e.g., 0.05 (5%)
  jackpot_reset_value: number; // Amount it resets to
}

export interface GameSettings {
  draw_size: number; // Default: 20
  jackpot_mode: 'fixed' | 'progressive';
  jackpot_percentage: number; // Default: 5 (representing 5%)
  jackpot_reset_value: number; // Default: 500000 (Ar)
  fixed_jackpot_amount: number; // Default: 1000000 (Ar)
  default_ticket_value: number; // Default: 1000 (Ar)
  sound_enabled: boolean;
  sales_countdown_duration: number; // Countdown duration in seconds (e.g., 90)
}

export interface GlobalStats {
  total_draws: number;
  total_tickets_sold: number;
  total_players: number;
  total_revenue: number;
  total_payouts: number;
  total_profit: number;
}

export interface AppState {
  ui: {
    mode: 'operator' | 'giant';
    sound_enabled: boolean;
    is_fullscreen: boolean;
  };
  game_status: 'sales_open' | 'sales_closed' | 'drawing' | 'evaluated';
  current_tour: number;
  tickets: Ticket[];
  players: Record<string, Player>;
  draws: Draw[];
  jackpot: JackpotState;
  settings: GameSettings;
  drawn_numbers: number[]; // Numbers drawn in current round
  current_drawing_index: number; // For step-by-step drawing reveal
  countdown: number; // For draw countdown (5 to 1)
}

export const DEFAULT_SETTINGS: GameSettings = {
  draw_size: 20,
  jackpot_mode: 'progressive',
  jackpot_percentage: 5, // 5% of ticket sales go to progressive jackpot
  jackpot_reset_value: 500000, // Ar
  fixed_jackpot_amount: 1000000, // Ar
  default_ticket_value: 1000, // Ar
  sound_enabled: true,
  sales_countdown_duration: 90
};

export const DEFAULT_STATE: AppState = {
  ui: {
    mode: 'operator',
    sound_enabled: true,
    is_fullscreen: false
  },
  game_status: 'sales_open',
  current_tour: 1,
  tickets: [],
  players: {},
  draws: [],
  jackpot: {
    jackpot_amount: 500000, // Starts at reset value
    jackpot_mode: 'progressive',
    jackpot_percentage: 0.05,
    jackpot_reset_value: 500000
  },
  settings: DEFAULT_SETTINGS,
  drawn_numbers: [],
  current_drawing_index: -1,
  countdown: -1
};
