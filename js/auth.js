import { showToast, escapeHtml, openModal, closeModal } from './utils.js';
import { store } from './store.js';

const TOKEN_KEY    = 'cc-drive-token';
const TOKEN_EXP_KEY = 'cc-drive-token-exp';
const STATE_KEY = 'cc-drive-state';
const SCOPE = 'https://www.googleapis.com/auth/drive.file';

class DriveAuth {
  constructor() {
    this._token = null;
    this._warned = false;
  }

  _expiresAt() { return parseInt(localStorage.getItem(TOKEN_EXP_KEY) || '0'); }

  isConnected() { return !!this._token && Date.now() < this._expiresAt(); }

  // Google's sign-in lasts an hour. Says once that it ran out; the sidebar keeps showing it.
  warnExpired() {
    if (!this._expiresAt() || this.isConnected() || this._warned) return;
    this._warned = true;
    this._updateUI();
    showToast('Google Drive session expired. Reconnect to keep syncing.', 'error');
  }

  // Google refused the token before its time
  expire() {
    localStorage.setItem(TOKEN_EXP_KEY, '1');
    this.warnExpired();
  }

  getToken() { return this._token; }

  init() {
    // Check if we're returning from an OAuth redirect (token in URL hash)
    this._handleOAuthCallback();

    // Restore a previously saved token if still valid
    this._token = localStorage.getItem(TOKEN_KEY);
    if (this.isConnected()) setTimeout(() => this.warnExpired(), this._expiresAt() - Date.now() + 1000);

    // Wire up sidebar button once, using addEventListener so nothing can overwrite it
    const btn = document.getElementById('auth-btn');
    if (btn) {
      btn.addEventListener('click', () => {
        if (this.isConnected()) this._signOut();
        else this._startSignIn();
      });
    }

    this._updateUI();
  }

  // ── OAuth callback ──────────────────────────────────────────────────────
  _handleOAuthCallback() {
    const hash = window.location.hash;
    if (!hash) return;

    const params = new URLSearchParams(hash.replace(/^#/, ''));
    const token  = params.get('access_token');
    const error  = params.get('error');
    if (!token && !error) return;

    // Remove token from URL so it doesn't linger in browser history
    history.replaceState(null, '', window.location.pathname);

    // Only accept the answer to a sign-in started in this tab
    const state = sessionStorage.getItem(STATE_KEY);
    sessionStorage.removeItem(STATE_KEY);
    if (!state || params.get('state') !== state) {
      showToast('Sign-in could not be confirmed. Please connect again.', 'error');
    } else if (error) {
      showToast(error === 'access_denied' ? 'Google sign-in was cancelled'
        : 'Google sign-in failed. Please check your Client ID.', 'error');
    } else {
      this._saveToken(token, parseInt(params.get('expires_in') || '3600', 10));
    }
  }

  // ── Sign-in flow ────────────────────────────────────────────────────────
  _startSignIn() {
    // Always show the modal so the user can review/edit the Client ID before connecting
    this._showSetupModal(() => {
      const clientId = store.data.settings.clientId;
      if (clientId) this._redirectToGoogle(clientId);
    });
  }

  _redirectToGoogle(clientId) {
    // Standard OAuth 2.0 implicit flow — no library required
    const redirectUri = window.location.origin + window.location.pathname;
    const state = crypto.randomUUID();
    sessionStorage.setItem(STATE_KEY, state);
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id',     clientId);
    url.searchParams.set('redirect_uri',  redirectUri);
    url.searchParams.set('response_type', 'token');
    url.searchParams.set('scope',         SCOPE);
    url.searchParams.set('prompt',        'consent');
    url.searchParams.set('state',         state);
    window.location.href = url.toString();
  }

  // ── Sign-out ────────────────────────────────────────────────────────────
  _signOut() {
    // Best-effort token revocation (non-blocking)
    if (this._token) {
      fetch(`https://oauth2.googleapis.com/revoke?token=${this._token}`, { method: 'POST' })
        .catch(() => {});
    }
    this._token = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_EXP_KEY);
    this._updateUI();
    showToast('Disconnected from Google Drive', 'info');
  }

  // ── Helpers ─────────────────────────────────────────────────────────────
  _saveToken(token, expiresIn) {
    localStorage.setItem(TOKEN_KEY,     token);
    localStorage.setItem(TOKEN_EXP_KEY, String(Date.now() + expiresIn * 1000));
    showToast('Google Drive connected!', 'success');
  }

  _updateUI() {
    const btn        = document.getElementById('auth-btn');
    const dot        = document.querySelector('.sync-dot');
    const statusText = document.getElementById('sync-status-text');
    const syncBtn    = document.getElementById('sync-btn');

    const connected = this.isConnected();
    const expired   = !connected && this._expiresAt() > 0;
    if (btn)        btn.textContent = connected ? 'Disconnect Drive' : expired ? 'Reconnect Drive' : 'Connect Drive';
    if (dot)        dot.style.background = connected ? 'var(--green)' : expired ? 'var(--red)' : 'var(--text-muted)';
    if (statusText) statusText.textContent = connected ? 'Drive connected' : expired ? 'Session expired, not syncing' : 'Local only';
    if (syncBtn)    syncBtn.style.display  = connected ? 'flex' : 'none';
  }

  // ── Setup modal ─────────────────────────────────────────────────────────
  _showSetupModal(onSaved) {
    const redirectUri = window.location.origin + window.location.pathname;
    const existing    = store.data.settings.clientId || '';

    openModal(`
      <div class="modal-header">
        <h2 class="modal-title">Connect Google Drive</h2>
        <button class="btn-icon" id="gdrive-modal-close">
          <i data-lucide="x"></i>
        </button>
      </div>

      <div style="background:var(--bg-primary);border-radius:var(--radius-sm);padding:14px;margin-bottom:20px;font-size:0.82rem;color:var(--text-secondary);line-height:2">
        <strong style="color:var(--text-primary);display:block;margin-bottom:4px">One-time setup (2 min)</strong>
        1. Open
        <a href="https://console.cloud.google.com/apis/credentials" target="_blank"
           style="color:var(--accent-light)">console.cloud.google.com/apis/credentials</a><br>
        2. Create a project &rarr; enable the <strong>Google Drive API</strong><br>
        3. Click <strong>Create credentials &rarr; OAuth 2.0 Client ID &rarr; Web application</strong><br>
        4. Under <strong>Authorized JavaScript origins</strong> add:<br>
        &nbsp;&nbsp;&nbsp;<code style="color:var(--cyan);background:var(--bg-card);padding:2px 6px;border-radius:4px">${window.location.origin}</code><br>
        5. Under <strong>Authorized redirect URIs</strong> add:<br>
        &nbsp;&nbsp;&nbsp;<code style="color:var(--cyan);background:var(--bg-card);padding:2px 6px;border-radius:4px">${redirectUri}</code><br>
        6. Copy the <strong>Client ID</strong> and paste it below
      </div>

      <div class="form-group">
        <label class="form-label">Google OAuth Client ID</label>
        <input id="gdrive-client-id" class="input" type="text"
               placeholder="xxxxxxxxxxxx.apps.googleusercontent.com"
               value="${escapeHtml(existing)}" autocomplete="off">
      </div>

      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:20px">
        <button class="btn btn-secondary" id="gdrive-modal-cancel">Cancel</button>
        <button class="btn btn-primary" id="gdrive-modal-save">
          <i data-lucide="log-in"></i> Save &amp; Connect
        </button>
      </div>
    `);
    if (typeof lucide !== 'undefined') lucide.createIcons();

    document.getElementById('gdrive-modal-close').addEventListener('click', closeModal);
    document.getElementById('gdrive-modal-cancel').addEventListener('click', closeModal);

    document.getElementById('gdrive-modal-save').addEventListener('click', () => {
      const id = document.getElementById('gdrive-client-id').value.trim();
      if (!id) { showToast('Please enter your Client ID', 'error'); return; }
      store.setSetting('clientId', id);
      closeModal();
      onSaved();
    });

    // Allow Enter key to submit
    document.getElementById('gdrive-client-id').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('gdrive-modal-save').click();
    });
  }
}

export const driveAuth = new DriveAuth();
window._driveAuth = driveAuth;
