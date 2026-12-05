import { t, getLanguage, setLanguage } from '../i18n';
import { clearToken } from '../api';
import { iconSkull, iconTrophy, iconFriends, iconFlagDE, iconFlagGB } from '../icons';
import { currentScreen, authUser, setAuthUser, setAuthError, setCurrentScreen } from '../state';
import { render, app } from '../render';
import { loadLeaderboard } from '../screens/leaderboard';
import { loadFriendsData } from '../screens/friends';

export function renderLanguageSwitcher(): string {
  const current = getLanguage();
  return `
    <div class="lang-switcher">
      <button class="lang-btn ${current === 'de' ? 'active' : ''}" id="lang-de" type="button" aria-label="Deutsch">${iconFlagDE()}</button>
      <button class="lang-btn ${current === 'en' ? 'active' : ''}" id="lang-en" type="button" aria-label="English">${iconFlagGB()}</button>
    </div>
  `;
}

export function attachLanguageSwitcherListeners(): void {
  app.querySelector('#lang-de')?.addEventListener('click', () => {
    setLanguage('de');
    render();
  });

  app.querySelector('#lang-en')?.addEventListener('click', () => {
    setLanguage('en');
    render();
  });
}

export function renderNav(): string {
  return `
    <nav class="main-nav">
      <div class="nav-left">
        <picture>
          <source srcset="${import.meta.env.BASE_URL}logo.webp" type="image/webp" />
          <img src="${import.meta.env.BASE_URL}logo.png" alt="${t('app.title')}" class="nav-logo" />
        </picture>
        <button class="nav-link ${currentScreen === 'game' ? 'active' : ''}" id="nav-game">${iconSkull()}<span>${t('nav.game')}</span></button>
        <button class="nav-link ${currentScreen === 'leaderboard' ? 'active' : ''}" id="nav-leaderboard">${iconTrophy()}<span>${t('nav.leaderboard')}</span></button>
        ${
          authUser
            ? `<button class="nav-link ${currentScreen === 'friends' ? 'active' : ''}" id="nav-friends">${iconFriends()}<span>${t('nav.friends')}</span></button>`
            : ''
        }
      </div>
      <div class="nav-right">
        ${renderLanguageSwitcher()}
        ${
          authUser
            ? `<span class="user-info">${t('nav.loggedInAs')} ${authUser.username}</span>
               <button id="logout-btn" class="link-btn">${t('nav.logout')}</button>`
            : `<button id="show-login-btn" class="link-btn">${t('nav.login')}</button>`
        }
      </div>
    </nav>
  `;
}

export function attachNavListeners(): void {
  app.querySelector('#nav-game')?.addEventListener('click', () => {
    setCurrentScreen('game');
    render();
  });

  app.querySelector('#nav-leaderboard')?.addEventListener('click', () => {
    setCurrentScreen('leaderboard');
    loadLeaderboard();
  });

  app.querySelector('#nav-friends')?.addEventListener('click', () => {
    setCurrentScreen('friends');
    loadFriendsData();
  });

  app.querySelector('#show-login-btn')?.addEventListener('click', () => {
    setAuthError(null);
    setCurrentScreen('login');
    render();
  });

  app.querySelector('#logout-btn')?.addEventListener('click', () => {
    clearToken();
    setAuthUser(null);
    setCurrentScreen('game');
    render();
  });

  attachLanguageSwitcherListeners();
}
