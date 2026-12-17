import { $, esc } from '../core/dom.js';
import { PATHWAYS, findPathway } from '../data/pathways.js';
import { activePrograms } from '../data/programs.js';
import notFound from './notFound.js';

const STAGES = [
  ['Tahap dasar', 'Fondasi dan konsep inti jalur ini.'],
  ['Tahap menengah', 'Praktik dengan alat dan proyek kecil.'],
  ['Tahap lanjut', 'Studi kasus dan topik spesialisasi.'],
  ['Portofolio dan persiapan kerja', 'Merapikan proyek, CV, dan latihan wawancara.'],
];

const QUIZ = [
  ['Suka mendesain tampilan?', 'ux'],
  ['Suka mengolah angka dan data?', 'data'],
  ['Suka membangun situs atau aplikasi?', 'web'],
  ['Suka mengamankan sistem?', 'sec'],
];

const tags = (items) => items.map((s) => `<span class="tag">${s}</span>`).join('');

/* ---------- Daftar jalur ---------- */
export const list = {
  render: () => `
    <section class="hero"><div class="hero__inner">
      <h1>Jalur Karier IT</h1>
      <p class="lead">Kenali berbagai bidang di dunia IT, keahlian yang dibutuhkan, dan program yang bisa kamu ambil untuk memulainya.</p>
      <div class="search-form"><input id="pathway-search" placeholder="Cari jalur karier" aria-label="Cari jalur"></div>
    </div></section>
    <div class="container">
      <div class="card card--dashed row u-between u-mb">
        <div><h3>Bingung memilih jalur?</h3><span class="muted">Ikuti panduan singkat untuk mengenali minat dan kemampuanmu.</span></div>
        <button class="btn" id="quiz">Mulai panduan penjaluran</button>
      </div>
      <div class="grid grid--4" id="pathway-list"></div>
    </div>`,

  mount: () => {
    const draw = (keyword) => {
      $('#pathway-list').innerHTML = PATHWAYS.filter((j) => j.nama.toLowerCase().includes(keyword)).map((j) => `
        <article class="card pathway-card">
          <h3>${j.nama}</h3><span class="muted">${j.desc}</span>
          <div>${tags(j.skill.slice(0, 3))}</div>
          <a class="pathway-card__more" href="#/jalur/${j.id}">${activePrograms().filter((p) => p.jalur === j.id).length} program tersedia →</a>
        </article>`).join('') || '<p class="muted">Jalur tidak ditemukan.</p>';
    };

    $('#pathway-search').oninput = (e) => draw(e.target.value.toLowerCase());
    $('#quiz').onclick = () => {
      const match = QUIZ.find(([question]) => confirm(`${question}\nOK = Ya, Cancel = Tidak`));
      location.hash = match ? `#/jalur/${match[1]}` : '#/jalur';
    };
    draw('');
  },
};

/* ---------- Detail jalur ---------- */
export const detail = {
  render: ({ id }) => {
    const j = findPathway(id);
    if (!j) return notFound.render();
    const programs = activePrograms().filter((p) => p.jalur === id).slice(0, 3);

    return `
    <div class="container">
      <div class="breadcrumb"><a href="#/">Beranda</a> / <a href="#/jalur">Jalur Karier IT</a> / ${j.nama}</div>
      <div class="card pathway-hero">
        <div class="placeholder">Ikon</div>
        <div><h1>${j.nama}</h1><p class="muted u-flush">${j.desc}</p></div>
      </div>

      <div class="split u-mt-lg">
        <div>
          <h2>Keahlian yang dibutuhkan</h2><p>${tags(j.skill)}</p>
          <h2 class="u-mt-lg">Tahapan belajar</h2>
          <div class="steps">${STAGES.map(([title, text], i) => `
            <div><span class="step-num">${i + 1}</span><div><b>${title}</b><div class="muted">${text}</div></div></div>`).join('')}
          </div>
          <h2 class="u-mt-lg">Posisi pekerjaan terkait</h2><p>${tags(j.posisi)}</p>
        </div>

        <aside>
          <div class="card">
            <b>Program untuk jalur ini</b>
            <div class="u-mt">${programs.map((p) => `
              <a class="card mini-link" href="#/program/${p.id}"><b>${esc(p.nama)}</b><div class="muted">${esc(p.penyedia)}</div></a>`).join('')
              || '<p class="muted">Belum ada program.</p>'}</div>
            <a class="btn btn--ghost btn--block" href="#/cari?j=${j.id}">Lihat semua program</a>
          </div>
          <div class="card card--dashed u-mt">
            <b>Siap melamar ke jalur ini?</b>
            <p class="muted">Cek kesiapan CV dan portofoliomu dengan review AI.</p>
            <a class="btn btn--block" href="#/review?j=${j.id}">Review CV saya</a>
          </div>
        </aside>
      </div>
    </div>`;
  },
};
