// Drop-in replacement for the subset of `firebase/auth` this app uses.
// Backed by the FlowTask backend (JWT in localStorage). Vite aliases
// `firebase/auth` → this module, so no component code changes.
import { apiFetch, setToken, clearToken, getToken } from './apiClient';

export interface FbUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
}

type Listener = (u: FbUser | null) => void;

function toFbUser(u: any): FbUser | null {
  if (!u) return null;
  return {
    uid: String(u.id),
    email: u.email ?? null,
    displayName: u.name ?? (u.email ? String(u.email).split('@')[0] : null),
    photoURL: u.avatarUrl ?? null,
    phoneNumber: null,
  };
}

class Auth {
  currentUser: FbUser | null = null;
  private listeners = new Set<Listener>();
  private initialized = false;

  _emit() { for (const l of this.listeners) { try { l(this.currentUser); } catch {} } }

  async _refresh(): Promise<FbUser | null> {
    if (!getToken()) { this.currentUser = null; return null; }
    try {
      const { user } = await apiFetch('/auth/me');
      this.currentUser = toFbUser(user);
    } catch {
      // token invalid/expired
      clearToken();
      this.currentUser = null;
    }
    return this.currentUser;
  }

  addListener(l: Listener) {
    this.listeners.add(l);
    // Fire once with the current known state (after an initial refresh).
    if (!this.initialized) {
      this.initialized = true;
      this._refresh().then(() => l(this.currentUser));
    } else {
      l(this.currentUser);
    }
    return () => this.listeners.delete(l);
  }
}

const authSingleton = new Auth();

export const getAuth = (_app?: any) => authSingleton;

export function onAuthStateChanged(auth: Auth, cb: Listener) {
  return auth.addListener(cb);
}

export async function signInWithEmailAndPassword(auth: Auth, email: string, password: string) {
  const { token, user } = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  setToken(token);
  auth.currentUser = toFbUser(user);
  auth._emit();
  return { user: auth.currentUser };
}

export async function createUserWithEmailAndPassword(auth: Auth, email: string, password: string) {
  const { token, user } = await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
  setToken(token);
  auth.currentUser = toFbUser(user);
  auth._emit();
  return { user: auth.currentUser };
}

export async function signOut(auth: Auth) {
  try { await apiFetch('/auth/logout', { method: 'POST' }); } catch {}
  clearToken();
  auth.currentUser = null;
  auth._emit();
}

export async function updateProfile(user: FbUser, profile: { displayName?: string; photoURL?: string }) {
  if (!user?.uid) return;
  const patch: any = {};
  if (profile.displayName !== undefined) patch.name = profile.displayName;
  if (profile.photoURL !== undefined) patch.avatarUrl = profile.photoURL;
  await apiFetch(`/col/users/${user.uid}`, { method: 'PATCH', body: JSON.stringify(patch) });
  if (profile.displayName !== undefined) user.displayName = profile.displayName;
  if (profile.photoURL !== undefined) user.photoURL = profile.photoURL;
}

// Google sign-in is not available on the self-hosted backend (no OAuth). Users
// sign in via the PPG SSO redirect (seamless) or email/password. Keep the
// symbols so imports resolve, but reject if actually invoked.
export class GoogleAuthProvider {
  addScope(_s: string) {}
  setCustomParameters(_p: any) {}
  static credentialFromResult(_r: any) { return null; }
  static credentialFromError(_e: any) { return null; }
}
// Microsoft/other OAuth providers — same stub (external OAuth not available on
// the self-hosted backend; sign in via SSO or email/password).
export class OAuthProvider {
  constructor(_providerId?: string) {}
  addScope(_s: string) {}
  setCustomParameters(_p: any) {}
  static credentialFromResult(_r: any) { return null; }
  static credentialFromError(_e: any) { return null; }
}
export async function signInWithPopup(_auth: Auth, _provider: any): Promise<never> {
  throw new Error('Google ile giriş bu sürümde kapalı — PPG panelinden SSO ile veya e-posta/parola ile giriş yapın.');
}
export async function signInWithCustomToken(auth: Auth, token: string) {
  // Accept a backend JWT directly (used by SSO bootstrap if ever needed).
  setToken(token);
  await auth._refresh();
  auth._emit();
  return { user: auth.currentUser };
}

// Phone / reCAPTCHA auth is not available on the self-hosted backend. Keep the
// symbols so imports resolve; reject if actually invoked (email/password + SSO
// are the supported paths).
export class RecaptchaVerifier {
  constructor(..._args: any[]) {}
  render() { return Promise.resolve(0); }
  clear() {}
  verify() { return Promise.resolve('disabled'); }
}
export class ConfirmationResult {
  confirm(_code: string): Promise<{ user: FbUser | null }> {
    return Promise.reject(new Error('Telefon ile giriş bu sürümde kapalı.'));
  }
}
export async function signInWithPhoneNumber(_auth: Auth, _phone: string, _verifier?: any): Promise<ConfirmationResult> {
  throw new Error('Telefon ile giriş bu sürümde kapalı — SSO veya e-posta/parola kullanın.');
}
