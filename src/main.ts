import { isLoggedIn, getStoredUser } from './api';
import { preloadAllImages } from './game';
import { setAuthUser } from './state';
import { showLoadingScreen, render } from './render';
import { handleKeydown } from './screens/game';
import './style.css';

async function init(): Promise<void> {
  showLoadingScreen();

  if (isLoggedIn()) {
    setAuthUser(getStoredUser());
  }

  await preloadAllImages();
  document.addEventListener('keydown', handleKeydown);
  render();
}

init();
