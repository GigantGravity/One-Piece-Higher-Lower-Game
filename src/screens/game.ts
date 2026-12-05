import { createInitialState, checkGuess, advanceRound, saveHighscoreIfNeeded, preloadImage, resolveImagePath } from '../game';
import { isLoggedIn, submitScore } from '../api';
import { t, getLanguage } from '../i18n';
import { app } from '../render';
import { renderNav, attachNavListeners } from '../components/nav';
import {
  state,
  isGameOver,
  feedback,
  isTransitioning,
  setState,
  setGameOver,
  setFeedback,
  setTransitioning,
} from '../state';

function formatBounty(bounty: number): string {
  const locale = getLanguage() === 'de' ? 'de-DE' : 'en-US';
  return bounty.toLocaleString(locale) + ' Berry';
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function renderGame(): void {
  const currentImagePath = resolveImagePath(state.currentPirate.image);
  const nextImagePath = resolveImagePath(state.nextPirate.image);

  const currentBg = currentImagePath || 'linear-gradient(135deg, #1b2a4a, #0a1128)';
  const nextBg = nextImagePath || 'linear-gradient(135deg, #1b2a4a, #0a1128)';

  const currentPosition = state.currentPirate.imagePosition || 'center';
  const nextPosition = state.nextPirate.imagePosition || 'center';

  const feedbackClass = feedback ? ` feedback-${feedback}` : '';

  app.innerHTML = `
  <div class="game">
    ${renderNav()}

    <div class="cards-row">
      <div class="card card-left" style="view-transition-name: pirate-${slugify(state.currentPirate.name)}; background-image: ${
        currentImagePath ? `url('${currentImagePath}')` : currentBg
      }; background-position: ${currentPosition};">
        <div class="card-overlay">
          <h2 class="pirate-name">"${state.currentPirate.name}"</h2>
          <p class="label">${t('game.hasBounty')}</p>
          <p class="bounty">${formatBounty(state.currentPirate.bounty)}</p>
        </div>
      </div>

      <div class="vs-badge">VS</div>

      <div class="card card-right${feedbackClass}" style="view-transition-name: pirate-${slugify(state.nextPirate.name)}; background-image: ${
        nextImagePath ? `url('${nextImagePath}')` : nextBg
      }; background-position: ${nextPosition};">
        <div class="card-overlay">
          <h2 class="pirate-name">"${state.nextPirate.name}"</h2>
          <p class="label">${t('game.has')}</p>
          ${
            isGameOver
              ? `<p class="bounty revealed">${formatBounty(state.nextPirate.bounty)}</p>
                 <div class="game-over">
                   <p class="result">${t('game.gameOver')} ${state.score} ${t('game.points')}</p>
                   <button id="restart-btn">${t('game.playAgain')}</button>
                 </div>`
              : `<div class="controls">
                   <button id="higher-btn" ${isTransitioning ? 'disabled' : ''}>${t('game.higher')}</button>
                   <button id="lower-btn" ${isTransitioning ? 'disabled' : ''}>${t('game.lower')}</button>
                 </div>`
          }
          <p class="hint">${t('game.hint')} ${state.currentPirate.name}</p>
        </div>
      </div>

      <div class="score score-left">${t('game.highScore')}: <span class="score-value">${state.highscore}</span></div>
      <div class="score score-right">${t('game.score')}: <span class="score-value">${state.score}</span></div>
    </div>
  </div>
`;

  attachEventListeners();
  attachNavListeners();
}

function attachEventListeners(): void {
  if (isGameOver) {
    app.querySelector<HTMLButtonElement>('#restart-btn')?.addEventListener('click', handleRestart);
  } else {
    app.querySelector<HTMLButtonElement>('#higher-btn')?.addEventListener('click', () => handleGuess('higher'));
    app.querySelector<HTMLButtonElement>('#lower-btn')?.addEventListener('click', () => handleGuess('lower'));
  }
}

/**
 * Lässt Score bzw. Highscore kurz "aufploppen", wenn sich der Wert erhöht hat.
 * Wird erst NACH der View-Transition aufgerufen, damit der Effekt nicht
 * vom Überblenden der Seite verschluckt wird.
 */
function animateScoreChanges(prevScore: number, prevHighscore: number): void {
    const bump = (selector: string, className: string) => {
        const el = app.querySelector<HTMLElement>(selector);
        if (!el) return;
        el.classList.remove('score-bump', 'score-record');
        void el.offsetWidth; // Reflow, damit die Animation neu startet
        el.classList.add(className);
    };

    if (state.score > prevScore) bump('.score-right', 'score-bump');
    if (state.highscore > prevHighscore) bump('.score-left', 'score-record');
}

export function handleGuess(guess: 'higher' | 'lower'): void {
  if (isTransitioning) return;

  const wasCorrect = checkGuess(state, guess);
  setFeedback(wasCorrect ? 'correct' : 'wrong');
  setTransitioning(true);
  renderGame();

  setTimeout(() => {
      const prevScore = state.score;
      const prevHighscore = state.highscore;
      const updateAndRender = () => {
      if (wasCorrect) {
        const nextState = advanceRound(state);
        setState(nextState);
        preloadImage(resolveImagePath(nextState.currentPirate.image));
        preloadImage(resolveImagePath(nextState.nextPirate.image));
      } else {
        state.highscore = saveHighscoreIfNeeded(state.score);
        setGameOver(true);

        if (isLoggedIn()) {
          submitScore(state.score).catch(() => {
            console.warn('Score konnte nicht an den Server übermittelt werden');
          });
        }
      }

      setFeedback(null);
      setTransitioning(false);
      renderGame();
    };

      const playScoreAnimation = () => animateScoreChanges(prevScore, prevHighscore);

      if (document.startViewTransition) {
          const transition = document.startViewTransition(updateAndRender);
          transition.finished.then(playScoreAnimation, playScoreAnimation);
      } else {
          updateAndRender();
          playScoreAnimation();
      }
  }, 800);
}

export function handleRestart(): void {
  setState(createInitialState());
  setGameOver(false);
  renderGame();
}

export function handleKeydown(event: KeyboardEvent): void {
  if (isGameOver) {
    if (event.key === 'Enter') {
      handleRestart();
    }
    return;
  }

  if (isTransitioning) return;

  if (event.key === 'ArrowUp') {
    handleGuess('higher');
  } else if (event.key === 'ArrowDown') {
    handleGuess('lower');
  }
}
