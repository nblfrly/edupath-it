import { esc } from '../core/dom.js';
import { rupiah, formatDate } from '../core/format.js';
import { pathwayName } from '../data/pathways.js';
import { findProgram, activePrograms, durationLabel } from '../data/programs.js';
import { programCard } from '../components/cards.js';
import notFound from './notFound.js';

const render = ({ id }) => {
  const p = findProgram(id);
  if (!p) return notFound.render();
  const related = activePrograms().filter((x) => x.id !== p.id).slice(0, 3);

  return `
  <div class="container">
    <div class="breadcrumb"><a href="#/">Beranda</a> / <a href="#/cari">Program</a> / ${esc(p.nama)}</div>
    <div class="split">
      <div>
        <div class="placeholder" style="min-height:240px">Gambar utama program</div>
        <p class="u-mt"><span class="tag">${esc(pathwayName(p.jalur))}</span><span class="tag">${p.mode}</span></p>
        <h1>${esc(p.nama)}</h1>
        <p class="muted">oleh ${esc(p.penyedia)}</p>

        <h2>Deskripsi program</h2>
        <p>${esc(p.desc)}</p>

        <h2 class="u-mt-lg">Materi yang dipelajari</h2>
        <ul class="module-list">${[1, 2, 3, 4, 5].map((i) => `
          <li><span class="step-num">${i}</span><b>Modul ${i}</b><span class="muted">${i === 5 ? 'Proyek akhir' : 'Judul materi'}</span></li>`).join('')}
        </ul>

        <h2 class="u-mt-lg">Persyaratan peserta</h2>
        <ul><li>Persyaratan 1</li><li>Persyaratan 2</li><li>Persyaratan 3</li></ul>
      </div>

      <aside>
        <div class="card">
          <div class="price">${rupiah(p.biaya)}</div>
          <div class="facts">
            <div><span class="muted">Durasi</span><b>${durationLabel(p)}</b></div>
            <div><span class="muted">Mode</span><b>${p.mode}</b></div>
            <div><span class="muted">Jadwal mulai</span><b>${formatDate(p.tgl)}</b></div>
            <div><span class="muted">Sertifikat</span><b>Ya</b></div>
          </div>
          <a class="btn btn--block u-mt" target="_blank" rel="noopener" href="${esc(p.url)}">Kunjungi situs penyedia</a>
          <a class="btn btn--ghost btn--block u-mt-sm" href="#/review">Cek CV sebelum mendaftar</a>
        </div>
      </aside>
    </div>

    <div class="section-head"><h2>Program terkait</h2></div>
    <div class="grid grid--3">${related.map((x) => programCard(x)).join('')}</div>
  </div>`;
};

export default { render };
