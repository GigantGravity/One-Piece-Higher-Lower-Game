import { getFriends, getPendingRequests, sendFriendRequest, acceptFriendRequest, declineFriendRequest } from '../api';
import { t } from '../i18n';
import { app, render } from '../render';
import { renderNav, attachNavListeners } from '../components/nav';
import {
  friendsList,
  pendingRequests,
  friendUsernameInput,
  friendActionError,
  friendActionMessage,
  isFriendsLoading,
  setFriendsList,
  setPendingRequests,
  setFriendUsernameInput,
  setFriendActionError,
  setFriendActionMessage,
  setFriendsLoading,
} from '../state';

export function renderFriends(): void {
  app.innerHTML = `
    <div class="sub-screen">
      ${renderNav()}

      <div class="sub-screen-content">
        <h1 class="page-title">${t('friends.title')}</h1>

        <form id="add-friend-form" class="friend-form">
          <input type="text" id="friend-username-input" placeholder="${t('friends.usernamePlaceholder')}" value="${friendUsernameInput}" required />
          <button type="submit" ${isFriendsLoading ? 'disabled' : ''}>${t('friends.sendRequest')}</button>
        </form>

        ${friendActionError ? `<p class="auth-error">${friendActionError}</p>` : ''}
        ${friendActionMessage ? `<p class="info-text success">${friendActionMessage}</p>` : ''}

        <h2>${t('friends.pendingRequests')}</h2>
        ${
          pendingRequests.length === 0
            ? `<p class="info-text">${t('friends.noPendingRequests')}</p>`
            : `<ul class="request-list">
                ${pendingRequests
                  .map(
                    (req) => `
                      <li class="request-row">
                        <span>${req.fromUsername}</span>
                        <div class="request-actions">
                          <button class="accept-btn" data-request-id="${req.requestId}">${t('friends.accept')}</button>
                          <button class="decline-btn" data-request-id="${req.requestId}">${t('friends.decline')}</button>
                        </div>
                      </li>
                    `
                  )
                  .join('')}
              </ul>`
        }

        <h2>${t('friends.myFriends')}</h2>
        ${
          friendsList.length === 0
            ? `<p class="info-text">${t('friends.noFriends')}</p>`
            : `<ul class="friend-list">
                ${friendsList.map((friend) => `<li class="friend-row">${friend.username}</li>`).join('')}
              </ul>`
        }
      </div>
    </div>
  `;

  attachFriendsListeners();
  attachNavListeners();
}

export async function loadFriendsData(): Promise<void> {
  setFriendActionError(null);
  setFriendsLoading(true);
  render();

  try {
    const [friends, requests] = await Promise.all([getFriends(), getPendingRequests()]);
    setFriendsList(friends);
    setPendingRequests(requests);
  } catch (error) {
    setFriendActionError(error instanceof Error ? error.message : t('error.generic'));
  } finally {
    setFriendsLoading(false);
    render();
  }
}

function attachFriendsListeners(): void {
  app.querySelector<HTMLFormElement>('#add-friend-form')?.addEventListener('submit', handleAddFriendSubmit);

  app.querySelectorAll<HTMLButtonElement>('.accept-btn').forEach((btn) => {
    btn.addEventListener('click', () => handleFriendRequestAction(btn.dataset.requestId!, 'accept'));
  });

  app.querySelectorAll<HTMLButtonElement>('.decline-btn').forEach((btn) => {
    btn.addEventListener('click', () => handleFriendRequestAction(btn.dataset.requestId!, 'decline'));
  });
}

async function handleAddFriendSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();

  const input = app.querySelector<HTMLInputElement>('#friend-username-input')!;
  const username = input.value.trim();

  if (!username) return;

  setFriendActionError(null);
  setFriendActionMessage(null);
  setFriendsLoading(true);
  render();

  try {
    await sendFriendRequest(username);
    setFriendActionMessage(`${t('friends.requestSent')} (${username})`);
    setFriendUsernameInput('');
  } catch (error) {
    setFriendActionError(error instanceof Error ? error.message : t('error.generic'));
  } finally {
    setFriendsLoading(false);
    render();
  }
}

async function handleFriendRequestAction(requestId: string, action: 'accept' | 'decline'): Promise<void> {
  setFriendActionError(null);
  setFriendActionMessage(null);
  setFriendsLoading(true);
  render();

  try {
    if (action === 'accept') {
      await acceptFriendRequest(requestId);
      setFriendActionMessage(t('friends.requestAccepted'));
    } else {
      await declineFriendRequest(requestId);
      setFriendActionMessage(t('friends.requestDeclined'));
    }
    await loadFriendsData();
  } catch (error) {
    setFriendActionError(error instanceof Error ? error.message : t('error.generic'));
    setFriendsLoading(false);
    render();
  }
}
