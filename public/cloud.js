/**
 * Firestore integration. Reads public leaderboard summaries and lets the signed-in player read and save their own game records.
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.12.0/firebase-app.js';
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut
} from 'https://www.gstatic.com/firebasejs/12.12.0/firebase-auth.js';
import {
  getFirestore, collection, query, orderBy, limit, startAfter, onSnapshot, getDocs,
  doc, writeBatch, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/12.12.0/firebase-firestore.js';

export function connectCloud(config, { getGame, setLocked, resetGame, showLeaderboard }) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const byId = (id) => document.getElementById(id);
  const login = byId('signin');
  const logout = byId('signout');
  const form = byId('save-form');
  const save = byId('save');
  const publish = byId('publish');
  const aliasInput = byId('alias');
  const account = byId('account');
  const history = byId('history');
  const historyStatus = byId('history-status');
  let historyVersion = 0;
  let busy = false;
  let previousUserId = null;
  let pendingSave = null;

  function report(error) {
    console.error(error);
    account.textContent = `Account operation failed (${error.code || 'unknown error'}).`;
  }

  // Turn one private saved game into an expandable list of rounds.
  function renderGame(game) {
    const card = document.createElement('details');
    const summary = document.createElement('summary');
    const date = game.createdAt?.toDate().toLocaleString() ?? 'Recent game';
    summary.textContent = `${date} · ${game.wins} W / ${game.losses} L / ${game.ties} T`;
    const rounds = document.createElement('ol');
    for (const round of game.rounds) {
      const item = document.createElement('li');
      item.textContent = `You: ${round.player} · Computer: ${round.computer} · ${round.result}`;
      rounds.append(item);
    }
    card.append(summary, rounds);
    return card;
  }

  // Query the signed-in player's path. Ignore delayed replies after the account changes.
  async function loadHistory(uid) {
    const version = ++historyVersion;
    history.replaceChildren();
    historyStatus.textContent = 'Loading games…';
    const games = collection(db, 'users', uid, 'games');
    async function loadPage(cursor) {
      try {
        const constraints = [orderBy('createdAt', 'desc'), limit(25)];
        if (cursor) constraints.push(startAfter(cursor));
        const snapshot = await getDocs(query(games, ...constraints));
        if (version !== historyVersion || auth.currentUser?.uid !== uid) return;
        for (const record of snapshot.docs) history.append(renderGame(record.data()));
        historyStatus.textContent = snapshot.empty && !cursor ? 'No games saved yet.' : '';
        if (snapshot.size === 25) {
          const more = document.createElement('button');
          more.textContent = 'Load older games';
          more.addEventListener('click', () => {
            more.remove();
            loadPage(snapshot.docs.at(-1));
          });
          history.append(more);
        }
      } catch (error) {
        if (version !== historyVersion || auth.currentUser?.uid !== uid) return;
        console.error(error);
        historyStatus.textContent = 'Could not load your games.';
      }
    }
    await loadPage();
  }

  login.addEventListener('click', () => signInWithPopup(auth, new GoogleAuthProvider()).catch(report));
  logout.addEventListener('click', () => signOut(auth).catch(report));
  publish.addEventListener('change', () => {
    byId('alias-field').hidden = !publish.checked;
    aliasInput.required = publish.checked;
  });
  onAuthStateChanged(auth, (user) => {
    historyVersion += 1;
    history.replaceChildren();
    historyStatus.textContent = '';
    login.hidden = Boolean(user);
    login.disabled = Boolean(user);
    logout.hidden = !user;
    form.hidden = !user;
    pendingSave = null;
    form.reset();
    byId('alias-field').hidden = true;
    aliasInput.required = false;
    if (previousUserId && previousUserId !== user?.uid) resetGame();
    previousUserId = user?.uid ?? null;
    account.textContent = user ? 'Save a finished game to see its rounds here.' : 'Sign in to save and view your games.';
    if (user) loadHistory(user.uid);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const user = auth.currentUser;
    if (!user || busy) return;
    const game = getGame();
    if (!game.rounds.length) {
      account.textContent = 'Play at least one round before saving.';
      return;
    }
    const alias = publish.checked ? aliasInput.value.trim() : '';
    if (publish.checked && !alias) {
      account.textContent = 'Enter a public alias or turn sharing off.';
      return;
    }
    // Reuse the same document reference when retrying the same game and alias.
    const signature = JSON.stringify([game, alias]);
    const gameRef = pendingSave?.signature === signature
      ? pendingSave.ref : doc(collection(db, 'users', user.uid, 'games'));
    pendingSave = { signature, ref: gameRef };
    busy = save.disabled = logout.disabled = true;
    setLocked(true);
    try {
      // Save the private game and any opted-in public summary together.
      const batch = writeBatch(db);
      batch.set(gameRef, { ...game, createdAt: serverTimestamp() });
      if (alias) {
        const { wins, losses, ties } = game;
        batch.set(doc(db, 'leaderboard', gameRef.id), { alias, wins, losses, ties, createdAt: serverTimestamp() });
      }
      await batch.commit();
      if (auth.currentUser?.uid !== user.uid) return;
      pendingSave = null;
      resetGame();
      account.textContent = alias ? 'Game saved and score published.' : 'Game saved privately.';
      loadHistory(user.uid);
    } catch (error) {
      if (auth.currentUser?.uid === user.uid) report(error);
    } finally {
      busy = save.disabled = logout.disabled = false;
      setLocked(false);
    }
  });

  const status = byId('leaderboard-status');
  status.textContent = 'Loading leaderboard…';
  // Listen for changes to the top 25 scores. Stop listening when leaving the page.
  const unsubscribe = onSnapshot(query(collection(db, 'leaderboard'), orderBy('wins', 'desc'), limit(25)), (snapshot) => {
    showLeaderboard(snapshot.docs.map((item) => item.data()));
    status.textContent = snapshot.empty ? 'No scores published yet.' : '';
  }, (error) => {
    console.error(error);
    status.textContent = error.code === 'permission-denied'
      ? 'The leaderboard is unavailable because Firestore denied access.'
      : 'The leaderboard is temporarily unavailable. Try refreshing the page.';
  });
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) unsubscribe();
  });
}
