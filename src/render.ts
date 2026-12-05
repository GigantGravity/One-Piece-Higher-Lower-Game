import { t } from './i18n';
import { currentScreen } from './state';
import { renderGame } from './screens/game';
import { renderLogin, renderRegister } from './screens/auth';
import { renderLeaderboard } from './screens/leaderboard';
import { renderFriends } from './screens/friends';

/**
 * Das Root-Element, in das die komplette App gerendert wird.
 * Alle Screens importieren `app` von hier, statt sich jeder selbst
 * `document.querySelector('#app')` zu holen.
 */
export const app = document.querySelector<HTMLDivElement>('#app')!;

export function showLoadingScreen(): void {
  app.innerHTML = `
    <div class="loading-screen">
      <div class="spinner" aria-hidden="true"></div>
      <p>${t('game.loading')}</p>
    </div>
  `;
}

/**
 * Zentraler Dispatcher: schaut sich `currentScreen` im State an und
 * ruft die passende render-Funktion auf. Das ist unser Ersatz für
 * einen Router — alle Screens werden darüber erreicht.
 *
 * Hinweis zu den Importen oben: render.ts importiert die Screens,
 * und die Screens importieren `render`/`app` wiederum von hier
 * (render.ts). Das ist ein zyklischer Import. In ES-Modulen ist das
 * unproblematisch, solange die importierten Funktionen erst INNERHALB
 * von anderen Funktionen aufgerufen werden (z.B. in einem Click-Handler)
 * und nicht direkt beim Laden des Moduls — genau das ist hier der Fall.
 */
export function render(): void {
  switch (currentScreen) {
    case 'game':
      renderGame();
      break;
    case 'login':
      renderLogin();
      break;
    case 'register':
      renderRegister();
      break;
    case 'leaderboard':
      renderLeaderboard();
      break;
    case 'friends':
      renderFriends();
      break;
    default:
      renderGame();
  }
}
