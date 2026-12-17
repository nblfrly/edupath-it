import { $, $$ } from './core/dom.js';
import { toast } from './core/toast.js';
import { currentUser, endSession, rememberReturnTo } from './services/auth.js';

import home from './views/home.js';
import program from './views/program.js';
import search from './views/search.js';
import notFound from './views/notFound.js';
import { list as pathwayList, detail as pathwayDetail } from './views/pathways.js';
import { upload as reviewUpload, result as reviewResult } from './views/review.js';
import { signIn, signUp } from './views/auth.js';
import { dashboard, programsAdmin } from './views/admin.js';

const app = $('#app');
const PROTECTED = ['review', 'hasil'];

/**
 * Tabel rute: [fungsi pencocok segmen URL, view].
 * Setiap view punya render(ctx), mount(ctx) opsional, dan layout opsional ('auth' | 'admin').
 */
const ROUTES = [
  [(s) => !s[0], home],
  [(s) => s[0] === 'program' && s[1], program],
  [(s) => s[0] === 'program' || s[0] === 'cari', search],
  [(s) => s[0] === 'jalur' && s[1], pathwayDetail],
  [(s) => s[0] === 'jalur', pathwayList],
  [(s) => s[0] === 'review', reviewUpload],
  [(s) => s[0] === 'hasil', reviewResult],
  [(s) => s[0] === 'masuk', signIn],
  [(s) => s[0] === 'daftar', signUp],
  [(s) => s[0] === 'admin' && s[1], programsAdmin],
  [(s) => s[0] === 'admin', dashboard],
];

function logout() {
  endSession();
  toast('Berhasil keluar dari akun demo.');
  location.hash = '#/masuk';
}

function render() {
  const [path, query = ''] = (location.hash.slice(1) || '/').split('?');
  const segments = path.split('/').filter(Boolean);

  if (PROTECTED.includes(segments[0]) && !currentUser()) {
    rememberReturnTo(location.hash || '#/review');
    location.hash = '#/masuk';
    return;
  }

  const view = ROUTES.find(([match]) => match(segments))?.[1] || notFound;
  const ctx = { id: segments[1], params: new URLSearchParams(query) };

  document.body.classList.toggle('layout-auth', view.layout === 'auth');
  document.body.classList.toggle('layout-admin', view.layout === 'admin');

  app.innerHTML = view.render(ctx);
  view.mount?.(ctx);

  const logoutButton = $('#logout');
  if (logoutButton) logoutButton.onclick = logout;

  $$('#menu a:not(.btn)').forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#/${segments[0]}`));
  $('#menu').classList.remove('is-open');
  window.scrollTo(0, 0);
}

export function startRouter() {
  $('#nav-toggle').onclick = () => $('#menu').classList.toggle('is-open');
  addEventListener('hashchange', render);
  render();
}
