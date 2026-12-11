/**
 * Autentikasi MODE DEMO: akun disimpan di browser (localStorage), kata sandi di-hash
 * dengan PBKDF2. Hanya untuk prototipe; ganti dengan API backend saat tersedia.
 */
import { readJson } from '../core/storage.js';

const KEYS = {
  users: 'ep_users',
  persistentSession: 'ep_user',
  tabSession: 'ep_session_user',
  result: 'ep_hasil',
  returnTo: 'ep_return_to',
};
const SESSION_VERSION = 1;
const PBKDF2_ITERATIONS = 120000;

const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/* ---------- Session ---------- */
export const currentUser = () => {
  const profile = readJson(localStorage, KEYS.persistentSession, null)
    || readJson(sessionStorage, KEYS.tabSession, null);
  return profile?.demoAuthVersion === SESSION_VERSION ? profile : null;
};

const startSession = (profile, remember) => {
  localStorage.removeItem(KEYS.persistentSession);
  sessionStorage.removeItem(KEYS.tabSession);
  const storage = remember ? localStorage : sessionStorage;
  const key = remember ? KEYS.persistentSession : KEYS.tabSession;
  storage.setItem(key, JSON.stringify({ ...profile, demoAuthVersion: SESSION_VERSION }));
};

export const endSession = () => {
  localStorage.removeItem(KEYS.persistentSession);
  [KEYS.tabSession, KEYS.result, KEYS.returnTo].forEach((k) => sessionStorage.removeItem(k));
};

/** Simpan tujuan setelah login, dan ambil kembali (hanya hash internal yang diterima). */
export const rememberReturnTo = (hash) => sessionStorage.setItem(KEYS.returnTo, hash);
export const consumeReturnTo = () => {
  const target = sessionStorage.getItem(KEYS.returnTo) || '#/';
  sessionStorage.removeItem(KEYS.returnTo);
  return target.startsWith('#/') ? target : '#/';
};

/* ---------- Hasil review (sementara) ---------- */
export const saveReviewResult = (result) => sessionStorage.setItem(KEYS.result, JSON.stringify(result));
export const loadReviewResult = () => readJson(sessionStorage, KEYS.result, null);

/* ---------- Akun ---------- */
const accounts = () => {
  const list = readJson(localStorage, KEYS.users, []);
  return Array.isArray(list) ? list : [];
};

export const isValidEmail = (value) => /^\S+@\S+\.\S+$/.test(value);
export const emailExists = (email) => accounts().some((a) => a.email === email);

const createSalt = () => {
  if (!window.crypto?.getRandomValues) throw new Error('Browser tidak mendukung fitur keamanan akun demo.');
  return toHex(window.crypto.getRandomValues(new Uint8Array(16)));
};

const hashPassword = async (password, saltHex) => {
  if (!window.crypto?.subtle) throw new Error('Gunakan browser modern melalui localhost atau HTTPS.');
  const salt = Uint8Array.from(saltHex.match(/.{2}/g) || [], (byte) => parseInt(byte, 16));
  const key = await window.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await window.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, key, 256,
  );
  return toHex(new Uint8Array(bits));
};

/** Masuk. Melempar Error berisi pesan siap tampil jika gagal. */
export async function login({ email, password, remember }) {
  const account = accounts().find((a) => a.email === email);
  if (!account?.passwordSalt || !account?.passwordHash) {
    throw new Error('Akun demo tidak ditemukan. Silakan daftar terlebih dahulu.');
  }
  if (await hashPassword(password, account.passwordSalt) !== account.passwordHash) {
    throw new Error('Email atau kata sandi salah. Coba lagi.');
  }
  if (currentUser() && currentUser().email !== email) sessionStorage.removeItem(KEYS.result);
  startSession({ email: account.email, nama: account.nama }, remember);
}

/** Daftar akun baru lalu langsung masuk. */
export async function register({ nama, email, password, jalur }) {
  const passwordSalt = createSalt();
  const passwordHash = await hashPassword(password, passwordSalt);
  const list = accounts();
  list.push({ nama, email, passwordSalt, passwordHash, jalur, createdAt: new Date().toISOString() });
  localStorage.setItem(KEYS.users, JSON.stringify(list));
  sessionStorage.removeItem(KEYS.result);
  startSession({ nama, email }, true);
}
