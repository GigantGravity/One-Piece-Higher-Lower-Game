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
        <span class="nav-hover-indicator" id="nav-hover-indicator"></span>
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
    attachHoverIndicatorListeners();
}

// Merkt sich die letzte Position des Indikators über Re-Renders hinweg,
// damit er nach einem Klick nicht von links neu hereingleitet.
let lastIndicator: { x: number; width: number; opacity: string } | null = null;

function attachHoverIndicatorListeners(): void {
    const navLeft = app.querySelector<HTMLElement>('.nav-left');
    const indicator = app.querySelector<HTMLElement>('#nav-hover-indicator');
    if (!navLeft || !indicator) return;

    const links = Array.from(navLeft.querySelectorAll<HTMLElement>('.nav-link'));
    const activeLink = links.find((link) => link.classList.contains('active'));

    const applyIndicator = (x: number, width: number, opacity: string) => {
        indicator.style.width = `${width}px`;
        indicator.style.transform = `translateX(${x}px)`;
        indicator.style.opacity = opacity;
        lastIndicator = { x, width, opacity };
    };

    const moveIndicatorTo = (link: HTMLElement, opacity: string) => {
        const containerRect = navLeft.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();
        applyIndicator(linkRect.left - containerRect.left, linkRect.width, opacity);
    };

    links.forEach((link) => {
        link.addEventListener('mouseenter', () => moveIndicatorTo(link, '1'));
    });

    navLeft.addEventListener('mouseleave', () => {
        if (activeLink) {
            moveIndicatorTo(activeLink, '0.5');
        } else {
            indicator.style.opacity = '0';
        }
    });

    // Startposition ohne Animation setzen: entweder dort, wo der Indikator
    // vor dem Re-Render war, oder direkt unter dem aktiven Tab.
    indicator.style.transition = 'none';
    if (lastIndicator) {
        applyIndicator(lastIndicator.x, lastIndicator.width, lastIndicator.opacity);
    } else if (activeLink) {
        moveIndicatorTo(activeLink, '0.5');
    }
    void indicator.offsetWidth; // Reflow erzwingen, damit "none" wirklich greift
    indicator.style.transition = '';

    // Danach (animiert) zum aktiven Tab - bleibt unsichtbar, wenn er schon dort ist.
    if (activeLink) {
        moveIndicatorTo(activeLink, activeLink.matches(':hover') ? '1' : '0.5');
    }
}