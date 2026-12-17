import { esc } from '../core/dom.js';
import { currentUser } from '../services/auth.js';

export const userBar = () => {
  const user = currentUser();
  return `<div class="row u-end u-mb">
    <span class="hint u-fit">Mode demo · Masuk sebagai ${esc(user?.nama || user?.email || 'Pengguna')}</span>
    <button type="button" class="btn btn--ghost btn--sm" id="logout">Keluar</button>
  </div>`;
};
