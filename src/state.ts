import type { AuthUser, FriendDto, FriendRequestDto, GameState, HighscoreEntryDto, Screen } from './types';
import { createInitialState } from './game';

/**
 * Zentraler App-Zustand.
 *
 * Wir benutzen hier bewusst keinen Store/State-Manager (wie Redux o.ä.),
 * sondern einfache exportierte `let`-Variablen. Das funktioniert in
 * ES-Modulen, weil jedes Modul, das diese Werte importiert, eine
 * "live binding" bekommt: ändert ein Modul z.B. `currentScreen`,
 * sehen alle anderen Module sofort den neuen Wert.
 *
 * Wichtig: Man darf diese Variablen nur über die Setter-Funktionen
 * unten ändern (nicht `import { currentScreen } from './state'; currentScreen = 'game'`),
 * weil man einen importierten Bindungsnamen in TypeScript/ESM nicht
 * neu zuweisen darf. Die Setter sind der "offizielle Weg", den Zustand zu ändern.
 */

export let state: GameState = createInitialState();
export let isGameOver = false;
export let feedback: 'correct' | 'wrong' | null = null;
export let isTransitioning = false;
export let currentScreen: Screen = 'game';

export let authUser: AuthUser | null = null;
export let authError: string | null = null;
export let isAuthLoading = false;

export let leaderboardTab: 'global' | 'friends' = 'global';
export let leaderboardEntries: HighscoreEntryDto[] = [];
export let isLeaderboardLoading = false;

export let friendsList: FriendDto[] = [];
export let pendingRequests: FriendRequestDto[] = [];
export let friendUsernameInput = '';
export let friendActionError: string | null = null;
export let friendActionMessage: string | null = null;
export let isFriendsLoading = false;

// --- Setter-Funktionen ---

export function setState(next: GameState): void {
  state = next;
}

export function setGameOver(value: boolean): void {
  isGameOver = value;
}

export function setFeedback(value: 'correct' | 'wrong' | null): void {
  feedback = value;
}

export function setTransitioning(value: boolean): void {
  isTransitioning = value;
}

export function setCurrentScreen(value: Screen): void {
  currentScreen = value;
}

export function setAuthUser(value: AuthUser | null): void {
  authUser = value;
}

export function setAuthError(value: string | null): void {
  authError = value;
}

export function setAuthLoading(value: boolean): void {
  isAuthLoading = value;
}

export function setLeaderboardTab(value: 'global' | 'friends'): void {
  leaderboardTab = value;
}

export function setLeaderboardEntries(value: HighscoreEntryDto[]): void {
  leaderboardEntries = value;
}

export function setLeaderboardLoading(value: boolean): void {
  isLeaderboardLoading = value;
}

export function setFriendsList(value: FriendDto[]): void {
  friendsList = value;
}

export function setPendingRequests(value: FriendRequestDto[]): void {
  pendingRequests = value;
}

export function setFriendUsernameInput(value: string): void {
  friendUsernameInput = value;
}

export function setFriendActionError(value: string | null): void {
  friendActionError = value;
}

export function setFriendActionMessage(value: string | null): void {
  friendActionMessage = value;
}

export function setFriendsLoading(value: boolean): void {
  isFriendsLoading = value;
}
