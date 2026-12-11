import { esc } from '../core/dom.js';
import { rupiah } from '../core/format.js';
import { pathwayName } from '../data/pathways.js';
import { durationLabel } from '../data/programs.js';

/** Kartu program. `row` = tata letak horizontal (halaman pencarian). */
export const programCard = (p, { row = false } = {}) => `
  <article class="card program-card ${row ? 'program-card--row' : ''}">
    <div class="placeholder">Gambar program</div>
    <div class="program-card__body">
      <div><span class="tag">${esc(pathwayName(p.jalur))}</span></div>
      <h3>${esc(p.nama)}</h3>
      <div class="muted">${esc(p.penyedia)}</div>
      <div class="program-card__meta">
        <b>${rupiah(p.biaya)}</b>
        <span>${durationLabel(p)}${row ? ` · ${p.mode}` : ''}</span>
      </div>
      <a class="btn btn--ghost btn--sm" href="#/program/${p.id}">Lihat detail</a>
    </div>
  </article>`;

export const statusTag = (status) => {
  const tone = status === 'Aktif' ? 'ok' : status === 'Draf' ? 'warn' : 'off';
  return `<span class="tag tag--${tone}">${status}</span>`;
};

export const emptyState = (title, text = '') => `
  <div class="card card--dashed"><h3>${title}</h3>${text ? `<p class="muted">${text}</p>` : ''}</div>`;
