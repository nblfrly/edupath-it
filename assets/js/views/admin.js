import { $, $$, esc } from '../core/dom.js';
import { rupiah, formatDate } from '../core/format.js';
import { toast } from '../core/toast.js';
import { PATHWAYS, pathwayName, pathwayOptions } from '../data/pathways.js';
import { programs, findProgram, saveProgram, removeProgram } from '../data/programs.js';
import { statusTag } from '../components/cards.js';
import { pager, bindPager } from '../components/pager.js';

const NAV = [
  ['Dashboard', '#/admin'],
  ['Kelola Program', '#/admin/program'],
  ['Jalur Karier', '#/jalur'],
  ['Pengguna', '#/admin'],
  ['Riwayat Review AI', '#/admin'],
];

const sidebar = (active) => `
  <aside class="sidebar">
    <strong>EduPath IT Admin</strong>
    ${NAV.map(([title, href]) => `<a class="${title === active ? 'is-active' : ''}" href="${href}">${title}</a>`).join('')}
    <span class="sidebar__spacer"></span>
    <a href="#/masuk">Keluar</a>
  </aside>`;

/* ---------- Dashboard ---------- */
const MONTHLY = [4, 7, 5, 9, 6, 11];

export const dashboard = {
  layout: 'admin',

  render: () => {
    const max = Math.max(...MONTHLY);
    const stats = [
      ['Total program', programs.length],
      ['Jalur karier', PATHWAYS.length],
      ['Pengguna terdaftar', 128],
      ['Review AI bulan ini', 64],
    ];

    return `
    <div class="admin">${sidebar('Dashboard')}
      <div class="admin__content">
        <div class="row u-between"><h1>Dashboard</h1><span class="muted u-fit">Admin</span></div>

        <div class="stats">${stats.map(([label, value]) => `<div class="card"><span class="muted">${label}</span><b>${value}</b></div>`).join('')}</div>

        <div class="grid grid--2">
          <div class="card">
            <b>Program ditambahkan per bulan</b> <span class="hint">6 bulan terakhir</span>
            <div class="chart">${MONTHLY.map((v, i) => `<div style="height:${v / max * 100}%" title="${v}"><small>Bln ${i + 1}</small></div>`).join('')}</div>
          </div>
          <div class="card">
            <b>Aksi cepat</b>
            <div class="quick-actions">
              <a class="btn" href="#/admin/program?baru=1">+ Tambah program</a>
              <a class="btn btn--ghost" href="#/admin/program">Kelola data program</a>
              <a class="btn btn--ghost" href="#/jalur">Kelola jalur karier</a>
            </div>
          </div>
        </div>

        <div class="row u-between u-mt-lg">
          <h2 class="u-flush">Program terbaru</h2><a href="#/admin/program" class="muted u-fit">Lihat semua →</a>
        </div>
        <div class="table-wrap u-mt"><table>
          <tr><th>Nama program</th><th>Penyedia</th><th>Jalur</th><th>Status</th><th>Ditambahkan</th></tr>
          ${programs.slice(0, 5).map((p) => `<tr>
            <td>${esc(p.nama)}</td><td>${esc(p.penyedia)}</td><td>${pathwayName(p.jalur)}</td><td>${statusTag(p.status)}</td><td>${formatDate(p.tgl)}</td>
          </tr>`).join('')}
        </table></div>
      </div>
    </div>`;
  },
};

/* ---------- Kelola program ---------- */
const PER_PAGE = 6;
const FORM_FIELDS = ['id', 'nama', 'penyedia', 'jalur', 'biaya', 'durasi', 'mode', 'desc', 'url', 'status'];
const FORM_DEFAULTS = { mode: 'Online', status: 'Aktif' };

const programFormHtml = () => `
  <form class="card u-mt-lg" id="program-form" novalidate hidden>
    <h2 id="form-title">Tambah program</h2>
    <p class="muted">Formulir yang sama dipakai untuk menambah dan mengubah data.</p>
    <input type="hidden" name="id">
    <div class="row">
      <div><label>Nama program *</label><input name="nama"></div>
      <div><label>Penyedia *</label><input name="penyedia"></div>
    </div>
    <div class="row">
      <div><label>Jalur IT *</label><select name="jalur">${pathwayOptions()}</select></div>
      <div><label>Biaya (Rp)</label><input name="biaya" type="number" min="0" placeholder="0 = gratis"></div>
      <div><label>Durasi (bulan)</label><input name="durasi" type="number" min="1"></div>
      <div><label>Mode belajar</label><select name="mode"><option>Online</option><option>Offline</option></select></div>
    </div>
    <label>Deskripsi</label><textarea name="desc"></textarea>
    <div class="row">
      <div><label>Tautan situs penyedia</label><input name="url" type="url" placeholder="https://"></div>
      <div><label>Status</label><select name="status"><option>Aktif</option><option>Draf</option><option>Nonaktif</option></select></div>
      <div><label>Gambar program</label><input type="file" accept="image/*"></div>
    </div>
    <div class="field-error" id="form-error"></div>
    <div class="row u-end u-mt"><button type="button" class="btn btn--ghost" id="form-cancel">Batal</button><button class="btn">Simpan</button></div>
  </form>`;

export const programsAdmin = {
  layout: 'admin',

  render: () => `
    <div class="admin">${sidebar('Kelola Program')}
      <div class="admin__content">
        <div class="row u-between"><h1>Kelola Data Program</h1><button class="btn" id="add">+ Tambah program</button></div>

        <div class="row u-mt u-mb">
          <input id="filter-q" placeholder="Cari nama program atau penyedia" aria-label="Cari">
          <select id="filter-j">${pathwayOptions({ placeholder: 'Semua jalur' })}</select>
          <select id="filter-s"><option value="">Semua status</option><option>Aktif</option><option>Draf</option><option>Nonaktif</option></select>
        </div>

        <div class="table-wrap"><table>
          <thead><tr><th>Nama program</th><th>Penyedia</th><th>Jalur</th><th>Biaya</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody id="rows"></tbody>
        </table></div>
        <div class="hint u-mt-sm" id="info"></div>
        <div id="admin-pager"></div>

        ${programFormHtml()}

        <dialog id="confirm">
          <h3>Hapus program ini?</h3><p class="muted" id="confirm-text"></p>
          <div class="row u-end"><button class="btn btn--ghost" id="confirm-no">Batal</button><button class="btn btn--danger" id="confirm-yes">Ya, hapus</button></div>
        </dialog>
      </div>
    </div>`,

  mount: ({ params }) => {
    let page = 1;
    let deleteId = null;
    const form = $('#program-form');

    const draw = () => {
      const keyword = $('#filter-q').value.toLowerCase();
      const pathway = $('#filter-j').value;
      const status = $('#filter-s').value;

      const list = programs.filter((p) =>
        (!keyword || (p.nama + p.penyedia).toLowerCase().includes(keyword))
        && (!pathway || p.jalur === pathway)
        && (!status || p.status === status));

      const total = Math.ceil(list.length / PER_PAGE) || 1;
      page = Math.min(page, total);
      const visible = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

      $('#rows').innerHTML = visible.map((p) => `<tr>
        <td>${esc(p.nama)}</td><td>${esc(p.penyedia)}</td><td>${pathwayName(p.jalur)}</td><td>${rupiah(p.biaya)}</td><td>${statusTag(p.status)}</td>
        <td><button data-a="view" data-i="${p.id}">Lihat</button><button data-a="edit" data-i="${p.id}">Edit</button><button class="is-danger" data-a="delete" data-i="${p.id}">Hapus</button></td>
      </tr>`).join('') || '<tr><td colspan="6" class="muted">Tidak ada data.</td></tr>';

      $('#info').textContent = `Menampilkan ${visible.length} dari ${list.length} program`;
      $('#admin-pager').innerHTML = pager(page, total);
    };

    const openForm = (program) => {
      form.hidden = false;
      form.reset();
      $('#form-error').textContent = '';
      $('#form-title').textContent = program ? 'Edit program' : 'Tambah program';
      FORM_FIELDS.forEach((key) => { form.elements[key].value = program ? (program[key] ?? '') : (FORM_DEFAULTS[key] ?? ''); });
      form.scrollIntoView({ behavior: 'smooth' });
    };

    ['filter-q', 'filter-j', 'filter-s'].forEach((id) => { $(`#${id}`).oninput = () => { page = 1; draw(); }; });
    bindPager($('#admin-pager'), (next) => { page = next; draw(); });

    $('#add').onclick = () => openForm();
    $('#form-cancel').onclick = () => { form.hidden = true; };

    $('#rows').onclick = (e) => {
      const button = e.target.closest('[data-a]');
      if (!button) return;
      const program = findProgram(button.dataset.i);
      if (button.dataset.a === 'edit') openForm(program);
      if (button.dataset.a === 'view') location.hash = `#/program/${program.id}`;
      if (button.dataset.a === 'delete') {
        deleteId = program.id;
        $('#confirm-text').textContent = `Program "${program.nama}" akan dihapus dari direktori dan tidak bisa dikembalikan.`;
        $('#confirm').showModal();
      }
    };

    $('#confirm-no').onclick = () => $('#confirm').close();
    $('#confirm-yes').onclick = () => {
      removeProgram(deleteId);
      $('#confirm').close();
      toast('Program dihapus');
      draw();
    };

    form.onsubmit = (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      if (!d.nama.trim() || !d.penyedia.trim() || !d.jalur) {
        $('#form-error').textContent = 'Nama program, penyedia, dan jalur wajib diisi.';
        return;
      }
      saveProgram({
        id: d.id,
        nama: d.nama.trim(),
        penyedia: d.penyedia.trim(),
        jalur: d.jalur,
        biaya: +d.biaya || 0,
        durasi: +d.durasi || 1,
        satuan: 'bulan',
        mode: d.mode,
        desc: d.desc,
        url: d.url || '#',
        status: d.status,
      });
      form.hidden = true;
      toast('Program disimpan');
      draw();
    };

    draw();
    if (params.get('baru')) openForm();
  },
};
