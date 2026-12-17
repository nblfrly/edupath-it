import { $, esc } from '../core/dom.js';
import { formatDate } from '../core/format.js';
import { toast } from '../core/toast.js';
import { pathwayName, pathwayOptions } from '../data/pathways.js';
import { activePrograms } from '../data/programs.js';
import { saveReviewResult, loadReviewResult } from '../services/auth.js';
import { programCard } from '../components/cards.js';
import { userBar } from '../components/userBar.js';

const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED_MIME = {
  pdf: ['application/pdf', 'application/octet-stream'],
  docx: [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip', 'application/x-zip-compressed', 'application/octet-stream',
  ],
};

/** Kembalikan pesan error, atau '' jika file valid. */
const validateFile = (file) => {
  const ext = file.name.split('.').pop().toLowerCase();
  const mime = file.type.toLowerCase();
  if (!ALLOWED_MIME[ext] || (mime && !ALLOWED_MIME[ext].includes(mime))) return 'Format file harus PDF atau DOCX yang sesuai.';
  if (file.size < 1) return 'File kosong atau tidak dapat dibaca.';
  if (file.size > MAX_SIZE) return 'Ukuran file melebihi batas maksimal 2 MB.';
  return '';
};

/* ---------- Form unggah ---------- */
export const upload = {
  render: ({ params }) => `
    <div class="container container--narrow">
      ${userBar()}
      <div class="u-center">
        <h1>Review CV dan Portofolio dengan AI</h1>
        <p class="muted">Unggah dokumenmu dan dapatkan masukan tentang kekuatan, kekurangan, dan saran perbaikan.</p>
        <div class="stepper u-center"><span class="is-active" id="s1">1 Unggah</span><span id="s2">2 Diproses AI</span><span id="s3">3 Hasil review</span></div>
      </div>

      <form class="card" id="review-form" novalidate>
        <label>CV *</label>
        <div class="dropzone" id="drop">
          <p>Tarik file ke sini atau pilih dari perangkat</p>
          <label class="btn btn--ghost btn--sm">Pilih file<input type="file" id="cv" accept=".pdf,.docx" hidden></label>
          <p class="hint u-flush">Format PDF atau DOCX, maksimal 2 MB</p>
        </div>
        <div id="file-info"></div>
        <div class="field-error" id="file-error"></div>

        <label>Portofolio (opsional)</label>
        <input name="port" type="url" placeholder="https://tautan-portofolio-kamu">
        <div class="hint">Tempel tautan portofolio kamu.</div>

        <div class="row">
          <div><label>Jalur IT yang dituju *</label><select name="j" required>${pathwayOptions({ selected: params.get('j') || '' })}</select></div>
          <div><label>Posisi yang dilamar (opsional)</label><input name="pos" placeholder="Contoh: Junior Frontend Developer"></div>
        </div>

        <p class="alert alert--info">File hanya dipakai untuk menghasilkan review. Hindari mengunggah dokumen yang berisi data sensitif seperti nomor identitas.</p>
        <div class="row u-end"><a class="btn btn--ghost" href="#/">Batal</a><button class="btn">Mulai review</button></div>
      </form>

      <div class="card card--dashed" id="loading" hidden>
        <p>AI sedang membaca dokumenmu. Proses ini membutuhkan beberapa saat.</p>
        <div class="progress"><i id="loading-bar" style="width:0"></i></div>
      </div>
    </div>`,

  mount: () => {
    let file = null;

    const clearFile = () => {
      file = null;
      $('#file-info').innerHTML = '';
      $('#cv').value = '';
    };

    const selectFile = (candidate) => {
      $('#file-error').textContent = '';
      clearFile();
      if (!candidate) return;

      const error = validateFile(candidate);
      if (error) { $('#file-error').textContent = error; return; }

      file = candidate;
      const ext = candidate.name.split('.').pop().toUpperCase();
      $('#file-info').innerHTML = `
        <div class="row u-between u-mt">
          <span><span class="file-badge">${ext}</span>${esc(candidate.name)} <span class="muted">${(candidate.size / 1048576).toFixed(2)} MB</span></span>
          <button type="button" class="btn btn--ghost btn--sm" id="file-remove">Hapus</button>
        </div>`;
      $('#file-remove').onclick = () => { clearFile(); $('#file-error').textContent = ''; };
    };

    $('#cv').onchange = (e) => selectFile(e.target.files[0]);

    const drop = $('#drop');
    ['dragover', 'dragenter'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => selectFile(e.dataTransfer.files[0]));

    $('#review-form').onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      if (!file) { $('#file-error').textContent = 'Unggah CV terlebih dahulu.'; return; }
      if (!data.get('j')) { toast('Pilih jalur IT yang dituju'); return; }

      $('#review-form').hidden = true;
      $('#loading').hidden = false;
      $('#s1').classList.remove('is-active');
      $('#s2').classList.add('is-active');

      // Simulasi proses AI; ganti dengan panggilan API saat backend siap.
      let progress = 0;
      const timer = setInterval(() => {
        progress += 8 + Math.random() * 12;
        $('#loading-bar').style.width = `${Math.min(progress, 100)}%`;
        if (progress < 100) return;

        clearInterval(timer);
        const score = () => 55 + Math.floor(Math.random() * 40);
        const aspects = [score(), score(), score(), score()];
        saveReviewResult({
          nama: file.name,
          j: data.get('j'),
          tgl: new Date().toISOString(),
          a: aspects,
          total: Math.round(aspects.reduce((x, y) => x + y) / aspects.length),
        });
        location.hash = '#/hasil';
      }, 350);
    };
  },
};

/* ---------- Hasil review ---------- */
const ASPECTS = ['Struktur dan format', 'Kesesuaian dengan jalur', 'Keahlian dan proyek', 'Kejelasan dan bahasa'];
const SUGGESTIONS = [
  ['Ringkasan profil', 'Prioritas tinggi', 'off'],
  ['Pengalaman', 'Prioritas sedang', 'warn'],
  ['Keahlian', 'Prioritas sedang', 'warn'],
  ['Proyek dan portofolio', 'Prioritas tinggi', 'off'],
];
const bullets = (items) => `<ul>${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;

export const result = {
  render: () => {
    const h = loadReviewResult();
    if (!h) {
      return `<div class="container">${userBar()}
        <div class="card card--dashed"><h3>Belum ada hasil review</h3><p class="muted">Unggah CV untuk mendapatkan review.</p><a class="btn" href="#/review">Review CV saya</a></div></div>`;
    }

    const recommended = activePrograms().filter((p) => p.jalur === h.j).concat(activePrograms()).slice(0, 3);

    return `
    <div class="container">
      ${userBar()}
      <h1>Hasil Review AI</h1>
      <div class="row u-between">
        <p class="muted u-flush">${esc(h.nama)} · Jalur: ${pathwayName(h.j)} · Direview pada ${formatDate(h.tgl)}</p>
        <span class="row u-fit"><a class="btn btn--ghost btn--sm" href="#/review">Unggah versi baru</a><button class="btn btn--sm" id="print">Unduh hasil</button></span>
      </div>

      <div class="grid grid--2 u-mt">
        <div class="card score-card">
          <div class="score" style="--s:${h.total}"><span>${h.total}</span></div>
          <div><b>Skor keseluruhan (dari 100)</b><p class="muted">Ringkasan singkat kesiapan CV untuk jalur yang dipilih.</p></div>
        </div>
        <div class="card"><b>Skor per aspek</b>${ASPECTS.map((a, i) => `
          <div class="aspect"><span>${a}</span><div class="progress"><i style="width:${h.a[i]}%"></i></div><b>${h.a[i]}/100</b></div>`).join('')}
        </div>
        <div class="card"><h3>Kekuatan</h3>${bullets(['Poin kekuatan 1', 'Poin kekuatan 2', 'Poin kekuatan 3'])}</div>
        <div class="card"><h3>Perlu diperbaiki</h3>${bullets(['Poin perbaikan 1', 'Poin perbaikan 2', 'Poin perbaikan 3'])}</div>
      </div>

      <div class="section-head"><h2>Saran per bagian</h2></div>
      <div class="card">${SUGGESTIONS.map(([title, level, tone]) => `
        <div class="suggestion"><b>${title}</b><span class="tag tag--${tone}">${level}</span></div>`).join('')}</div>

      <div class="section-head"><h2>Program yang disarankan untukmu</h2></div>
      <div class="grid grid--3">${recommended.map((p) => programCard(p)).join('')}</div>
      <p class="hint u-mt">Review dihasilkan oleh AI dan bersifat saran. Tetap sesuaikan dengan kebutuhan dan penilaianmu sendiri.</p>
    </div>`;
  },

  mount: () => {
    const button = $('#print');
    if (button) button.onclick = () => window.print();
  },
};
