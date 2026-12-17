import { $, $$ } from '../core/dom.js';
import { PATHWAYS, pathwayOptions } from '../data/pathways.js';
import { activePrograms, durationBucket } from '../data/programs.js';
import { programCard } from '../components/cards.js';
import { pager, bindPager } from '../components/pager.js';

const POPULAR = ['Web Development', 'Data Science', 'UI/UX Design', 'Cyber Security'];
const PER_PAGE = 8;

const render = () => `
  <section class="hero"><div class="hero__inner">
    <h1>Temukan program belajar IT yang sesuai jalur kariermu</h1>
    <p class="lead">Jelajahi bootcamp, kursus, dan pelatihan dari berbagai penyedia, lalu cek kesiapan CV dan portofoliomu dengan bantuan AI.</p>
    <form class="search-form" id="search-form">
      <input name="q" placeholder="Cari program, penyedia, atau keahlian" aria-label="Cari">
      <select name="j" aria-label="Jalur">${pathwayOptions({ placeholder: 'Semua jalur IT' })}</select>
      <button class="btn">Cari</button>
    </form>
    <p class="hint u-mt">Pencarian populer: ${POPULAR.map((t) =>
      `<a class="tag" href="#/cari?q=${encodeURIComponent(t)}">${t}</a>`).join('')}</p>
  </div></section>

  <div class="container">
    <div class="section-head"><h2>Jalur Karier IT</h2><a class="muted" href="#/jalur">Lihat semua jalur →</a></div>
    <div class="grid grid--4">${PATHWAYS.slice(0, 4).map((j) => `
      <a class="card pathway-card" href="#/jalur/${j.id}"><h3>${j.nama}</h3><span class="muted">${j.desc}</span></a>`).join('')}
    </div>

    <div class="section-head"><h2>Direktori Program</h2></div>
    <div class="row u-mb" id="dir-filters">
      <select data-f="jalur">${pathwayOptions({ placeholder: 'Jalur' })}</select>
      <select data-f="penyedia"><option value="">Penyedia</option><option>Nama Penyedia</option></select>
      <select data-f="biaya"><option value="">Biaya</option><option value="g">Gratis</option><option value="b">Berbayar</option></select>
      <select data-f="durasi"><option value="">Durasi</option><option value="a">&lt; 1 bulan</option><option value="b">1–3 bulan</option><option value="c">&gt; 3 bulan</option></select>
      <button class="btn" id="dir-apply">Terapkan filter</button>
    </div>
    <div class="grid grid--4" id="dir"></div>
    <div id="dir-pager"></div>

    <div class="card card--dashed row u-between u-mt-lg">
      <div><h3>Sudah punya CV atau portofolio?</h3><span class="muted">Unggah dan dapatkan review dari AI beserta saran perbaikan sebelum melamar program.</span></div>
      <a class="btn" href="#/review">Review CV saya</a>
    </div>
  </div>`;

const mount = () => {
  const state = { page: 1, filters: {} };

  const draw = () => {
    const { jalur, biaya, durasi } = state.filters;
    let list = activePrograms();
    if (jalur) list = list.filter((p) => p.jalur === jalur);
    if (biaya) list = list.filter((p) => (biaya === 'g' ? !p.biaya : p.biaya));
    if (durasi) list = list.filter((p) => durationBucket(p) === durasi);

    const total = Math.ceil(list.length / PER_PAGE) || 1;
    state.page = Math.min(state.page, total);
    const visible = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

    $('#dir').innerHTML = visible.map((p) => programCard(p)).join('') || '<p class="muted">Tidak ada program yang cocok.</p>';
    $('#dir-pager').innerHTML = pager(state.page, total);
  };

  $('#dir-apply').onclick = () => {
    state.filters = {};
    $$('#dir-filters select').forEach((s) => { state.filters[s.dataset.f] = s.value; });
    state.page = 1;
    draw();
  };
  bindPager($('#dir-pager'), (page) => { state.page = page; draw(); });

  $('#search-form').onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    location.hash = `#/cari?q=${encodeURIComponent(data.get('q'))}&j=${data.get('j')}`;
  };

  draw();
};

export default { render, mount };
