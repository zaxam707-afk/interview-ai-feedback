/* ========================================
   Google ログインと利用者の許可（v3.0.0〜）
   ----------------------------------------
   候補者の氏名・合否を扱うため、許可した Google アカウントだけが使えるようにする。
   - ログインは Firebase Authentication（Google）。
   - 許可リストは Firestore の allowed_users/{メールアドレス（小文字）}。role が 'admin' なら管理者。
   - 実際にデータを守っているのは Firestore のセキュリティルール（firestore.rules）。
     この画面側のチェックは「許可されていない人に分かりやすく伝える」ためのもので、
     これを外してもデータは読めない。ルールの方を緩めないこと。
   - Firestore の REST 呼び出しには、ここで取った ID トークンを Authorization ヘッダに付ける
     （app.js の firestoreAuthHeaders）。付け忘れるとルールで 403 になる。
   ======================================== */
const AuthGate = (() => {
  let currentUser = null;
  let currentRole = '';
  let resolveReady;
  const ready = new Promise(r => { resolveReady = r; });

  function el(id) { return document.getElementById(id); }

  function show(state, detail) {
    const gate = el('auth-gate');
    if (!gate) return;
    gate.style.display = state === 'ok' ? 'none' : 'flex';
    ['signin', 'checking', 'denied', 'error'].forEach(s => {
      const box = el(`auth-gate-${s}`);
      if (box) box.style.display = s === state ? 'block' : 'none';
    });
    if (state === 'denied' && el('auth-denied-email')) el('auth-denied-email').textContent = detail || '';
    if (state === 'error' && el('auth-error-detail')) el('auth-error-detail').textContent = detail || '';
  }

  async function idToken() {
    if (!currentUser) return '';
    try { return await currentUser.getIdToken(); } catch (e) { return ''; }
  }

  // 許可リストに自分が載っているかを確かめる（ルール上、自分の行は読める）
  async function checkAllowed(user) {
    const email = String(user.email || '').toLowerCase();
    const config = getFirebaseConfig();
    const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/allowed_users/${encodeURIComponent(email)}?key=${encodeURIComponent(config.apiKey)}`;
    const res = await fetch(url, { cache: 'no-store', headers: { Authorization: `Bearer ${await user.getIdToken()}` } });
    if (res.status === 404 || res.status === 403) return null;
    if (!res.ok) throw new Error(`許可リストを確認できませんでした (HTTP ${res.status})`);
    const json = await res.json();
    const role = json.fields && json.fields.role && json.fields.role.stringValue;
    return role || 'member';
  }

  function start(config) {
    if (!firebase.apps.length) firebase.initializeApp(config);
    show('checking');
    firebase.auth().onAuthStateChanged(async user => {
      if (!user) {
        currentUser = null;
        currentRole = '';
        show('signin');
        return;
      }
      show('checking');
      try {
        const role = await checkAllowed(user);
        if (!role) {
          show('denied', user.email);
          return;
        }
        currentUser = user;
        currentRole = role;
        document.body.classList.toggle('role-admin', role === 'admin');
        const who = el('auth-user-label');
        if (who) who.textContent = `${user.displayName || ''}（${user.email}）${role === 'admin' ? '・管理者' : ''}`;
        show('ok');
        resolveReady(user);
      } catch (e) {
        show('error', e.message);
      }
    });
    return ready;
  }

  async function signIn() {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await firebase.auth().signInWithPopup(provider);
    } catch (e) {
      // ポップアップを塞がれる環境ではページ遷移型に切り替える
      if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) {
        await firebase.auth().signInWithRedirect(provider);
        return;
      }
      if (e && e.code === 'auth/popup-closed-by-user') return;
      show('error', `${e.code || ''} ${e.message || e}`);
    }
  }

  async function signOut() {
    await firebase.auth().signOut();
    location.reload();
  }

  return {
    start, signIn, signOut, idToken, ready,
    get user() { return currentUser; },
    get role() { return currentRole; },
    get email() { return currentUser ? String(currentUser.email || '').toLowerCase() : ''; },
    isAdmin() { return currentRole === 'admin'; }
  };
})();
