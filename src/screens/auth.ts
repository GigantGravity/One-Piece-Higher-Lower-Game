import { login as apiLogin, register as apiRegister } from '../api';
import { t } from '../i18n';
import { app, render } from '../render';
import { renderLanguageSwitcher, attachLanguageSwitcherListeners } from '../components/nav';
import { authError, isAuthLoading, setAuthUser, setAuthError, setAuthLoading, setCurrentScreen } from '../state';

export function renderLogin(): void {
  app.innerHTML = `
    <div class="auth-screen">
      ${renderLanguageSwitcher()}

      <h1>${t('app.title')}</h1>
      <h2>${t('auth.login')}</h2>

      ${authError ? `<p class="auth-error">${authError}</p>` : ''}

      <form id="login-form" class="auth-form">
        <input type="text" id="login-username" placeholder="${t('auth.username')}" autocomplete="username" required />
        <input type="password" id="login-password" placeholder="${t('auth.password')}" autocomplete="current-password" required />
        <button type="submit" ${isAuthLoading ? 'disabled' : ''}>${isAuthLoading ? t('auth.loadingButton') : t('auth.loginButton')}</button>
      </form>

      <p class="auth-switch">${t('auth.noAccount')} <a href="#" id="go-to-register">${t('auth.registerNow')}</a></p>
      <p class="auth-switch"><a href="#" id="skip-auth">${t('auth.skipAuth')}</a></p>
    </div>
  `;

  attachAuthListeners();
  attachLanguageSwitcherListeners();
}

export function renderRegister(): void {
  app.innerHTML = `
    <div class="auth-screen">
      ${renderLanguageSwitcher()}

      <h1>${t('app.title')}</h1>
      <h2>${t('auth.register')}</h2>

      ${authError ? `<p class="auth-error">${authError}</p>` : ''}

      <form id="register-form" class="auth-form">
        <input type="text" id="register-username" placeholder="${t('auth.username')}" autocomplete="username" required />
        <input type="password" id="register-password" placeholder="${t('auth.passwordHint')}" autocomplete="new-password" required />
        <button type="submit" ${isAuthLoading ? 'disabled' : ''}>${isAuthLoading ? t('auth.loadingButton') : t('auth.registerButton')}</button>
      </form>

      <p class="auth-switch">${t('auth.hasAccount')} <a href="#" id="go-to-login">${t('auth.loginNow')}</a></p>
      <p class="auth-switch"><a href="#" id="skip-auth">${t('auth.skipAuth')}</a></p>
    </div>
  `;

  attachAuthListeners();
  attachLanguageSwitcherListeners();
}

function attachAuthListeners(): void {
  app.querySelector<HTMLFormElement>('#login-form')?.addEventListener('submit', handleLoginSubmit);
  app.querySelector<HTMLFormElement>('#register-form')?.addEventListener('submit', handleRegisterSubmit);

  app.querySelector('#go-to-register')?.addEventListener('click', (e) => {
    e.preventDefault();
    setAuthError(null);
    setCurrentScreen('register');
    render();
  });

  app.querySelector('#go-to-login')?.addEventListener('click', (e) => {
    e.preventDefault();
    setAuthError(null);
    setCurrentScreen('login');
    render();
  });

  app.querySelector('#skip-auth')?.addEventListener('click', (e) => {
    e.preventDefault();
    setAuthError(null);
    setCurrentScreen('game');
    render();
  });
}

async function handleLoginSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();

  const username = app.querySelector<HTMLInputElement>('#login-username')!.value;
  const password = app.querySelector<HTMLInputElement>('#login-password')!.value;

  setAuthError(null);
  setAuthLoading(true);
  render();

  try {
    setAuthUser(await apiLogin(username, password));
    setCurrentScreen('game');
  } catch (error) {
    setAuthError(error instanceof Error ? error.message : t('error.generic'));
  } finally {
    setAuthLoading(false);
    render();
  }
}

async function handleRegisterSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();

  const username = app.querySelector<HTMLInputElement>('#register-username')!.value;
  const password = app.querySelector<HTMLInputElement>('#register-password')!.value;

  setAuthError(null);
  setAuthLoading(true);
  render();

  try {
    await apiRegister(username, password);
    setAuthUser(await apiLogin(username, password));
    setCurrentScreen('game');
  } catch (error) {
    setAuthError(error instanceof Error ? error.message : t('error.generic'));
  } finally {
    setAuthLoading(false);
    render();
  }
}
