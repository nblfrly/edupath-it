import { $, $$, esc } from '../core/dom.js';
import { PATHWAYS, pathwayName } from '../data/pathways.js';
import { activePrograms, durationBucket } from '../data/programs.js';
import { programCard, emptyState } from '../components/cards.js';
import { pager, bindPager } from '../components/pager.js';

const PER_PAGE = 5;

const checkbox = (name, value, label, checked = false) =>
  `<label><input type="checkbox" name="${name}" value="${value}" ${checked ? 'checked' : ''}>${esc(label)}</label>`;

const render = ({ params }) => `
  <div class="container">
    <form class="search-form search-form--wide" id="search-form">
      <input name="q" value="${esc(params.get('q') || '')}" aria-label="Cari">
      <button class="btn">Cari</button>
    </form>

    <div class="search-layout u-mt">
      <aside class="card filter" id="filters" style="align-self:start">
        <div class="row u-between"><b>Filter</b><a href="#/cari" class="hint u-fit">Reset</a></div>
        <h3>Jalur IT</h3>${PATHWAYS.map((j) => checkbox('j', j.id, j.nama, params.get('j') === j.id)).join('')}
        <h3>Biaya</h3>${checkbox('b', 'g', 'Gratis')}${checkbox('b', 'p', 'Berbayar')}
        <h3>Durasi</h3>${checkbox('d', 'a', 'Kurang dari 1 bulan')}${checkbox('d', 'b', '1–3 bulan')}${checkbox('d', 'c', 'Lebih dari 3 bulan')}
        <h3>Mode belajar</h3>${checkbox('m', 'Online', 'Online')}${checkbox('m', 'Offline', 'Offline')}
        <button class="btn btn--block u-mt" id="filter-apply">Terapkan</button>
      </aside>

      <div>
        <div class="row u-between u-mb">
          <span id="count" class="muted"></span>
          <select id="sort" style="max-width:220px" aria-label="Urutkan">
            <option value="r">Urutkan: Paling relevan</option>
            <option value="m">Termurah</option>
            <option value="d">Terpendek</option>
          </select>
        </div>
        <div class="grid" id="results"></div>
        <div id="results-pager"></div>
      </div>
    </div>
  </div>`;

const mount = ({ params }) => {
  let page = 1;

  const checked = (name) => $$(`#filters [name=${name}]:checked`).map((i) => i.value);

  const run = () => {
    const keyword = (params.get('q') || '').toLowerCase();
    const [paths, costs, durations, modes] = ['j', 'b', 'd', 'm'].map(checked);

    const list = activePrograms().filter((p) =>
      (!keyword || `${p.nama}${p.penyedia}${pathwayName(p.jalur)}`.toLowerCase().includes(keyword))
      && (!paths.length || paths.includes(p.jalur))
      && (!costs.length || costs.includes(p.biaya ? 'p' : 'g'))
      && (!durations.length || durations.includes(durationBucket(p)))
      && (!modes.length || modes.includes(p.mode)));

    const sort = $('#sort').value;
    if (sort === 'm') list.sort((a, b) => a.biaya - b.biaya);
    if (sort === 'd') list.sort((a, b) => a.durasi - b.durasi);

    const total = Math.ceil(list.length / PER_PAGE) || 1;
    page = Math.min(page, total);

    $('#count').textContent = `${list.length} program ditemukan${keyword ? ` untuk "${params.get('q')}"` : ''}`;
    $('#results').innerHTML = list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => programCard(p, { row: true })).join('')
      || emptyState('Tidak ada program yang cocok', 'Coba kurangi filter atau gunakan kata kunci lain.');
    $('#results-pager').innerHTML = pager(page, total);
  };

  $('#filter-apply').onclick = () => { page = 1; run(); };
  $('#sort').onchange = run;
  bindPager($('#results-pager'), (next) => { page = next; run(); });
  $('#search-form').onsubmit = (e) => {
    e.preventDefault();
    params.set('q', new FormData(e.target).get('q'));
    page = 1;
    run();
  };

  run();
};

export default { render, mount };
