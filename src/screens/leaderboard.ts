import { getGlobalLeaderboard, getFriendsLeaderboard } from '../api';
import { t } from '../i18n';
import { app, render } from '../render';
import { renderNav, attachNavListeners } from '../components/nav';
import {
  authUser,
  leaderboardTab,
  leaderboardEntries,
  isLeaderboardLoading,
  setLeaderboardTab,
  setLeaderboardEntries,
  setLeaderboardLoading,
} from '../state';

export async function renderLeaderboard(): Promise<void> {
  app.innerHTML = `
    <div class="sub-screen">
      ${renderNav()}

      <div class="sub-screen-content">
        <h1 class="page-title">${t('leaderboard.title')}</h1>

        <div class="tabs">
          <button class="tab-btn ${leaderboardTab === 'global' ? 'active' : ''}" id="tab-global">${t('leaderboard.global')}</button>
          <button class="tab-btn ${leaderboardTab === 'friends' ? 'active' : ''}" id="tab-friends">${t('leaderboard.friends')}</button>
        </div>

        ${isLeaderboardLoading ? `<p class="info-text">${t('auth.loadingButton')}</p>` : renderLeaderboardList()}
      </div>
    </div>
  `;

  attachLeaderboardListeners();
  attachNavListeners();
}

function renderLeaderboardList(): string {
  if (leaderboardTab === 'friends' && !authUser) {
    return `<p class="info-text">${t('leaderboard.loginForFriends')}</p>`;
  }

  if (leaderboardEntries.length === 0) {
    return `<p class="info-text">${t('leaderboard.empty')}</p>`;
  }

  const topEntry = leaderboardEntries[0];
  const restEntries = leaderboardEntries.slice(1);

  const spotlight = `
    <div class="spotlight-card">
      <span class="spotlight-label">${t('leaderboard.topScore')}</span>
      <div class="spotlight-score">${topEntry.score}</div>
      <span class="spotlight-name">${topEntry.username}</span>
    </div>
  `;

  const rows = restEntries
    .map(
      (entry, index) => `
        <li class="leaderboard-row">
          <span class="leaderboard-rank">#${index + 2}</span>
          <span class="leaderboard-name">${entry.username}</span>
          <span class="leaderboard-score">${entry.score}</span>
        </li>
      `
    )
    .join('');

  return `${spotlight}<ol class="leaderboard-list">${rows}</ol>`;
}

export async function loadLeaderboard(): Promise<void> {
  setLeaderboardLoading(true);
  render();

  try {
    const entries =
      leaderboardTab === 'global'
        ? await getGlobalLeaderboard()
        : await getFriendsLeaderboard();
    setLeaderboardEntries(entries);
  } catch (error) {
    setLeaderboardEntries([]);
  } finally {
    setLeaderboardLoading(false);
    render();
  }
}

function attachLeaderboardListeners(): void {
  app.querySelector('#tab-global')?.addEventListener('click', () => {
    setLeaderboardTab('global');
    loadLeaderboard();
  });

  app.querySelector('#tab-friends')?.addEventListener('click', () => {
    setLeaderboardTab('friends');
    loadLeaderboard();
  });
}
