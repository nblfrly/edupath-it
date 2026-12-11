import { $, $$, esc } from '../core/dom.js';
import { toast } from '../core/toast.js';
import { pathwayOptions } from '../data/pathways.js';
import { login, register, emailExists, isValidEmail, consumeReturnTo } from '../services/auth.js';

const finish = () => { location.hash = consumeReturnTo(); };

/* ---------- Masuk ---------- */
export const signIn = {
  layout: 'auth',

  render: () => `
    <div class="auth">
      <aside class="auth__aside">
        <a class="brand" href="#/">EduPath IT</a>
        <h1>Temukan jalur dan program IT yang tepat untukmu</h1>
        <p>Simpan program favorit dan dapatkan review CV dengan AI.</p>
      </aside>

      <form class="auth__form" id="login-form" novalidate>
        <h2>Masuk</h2>
        <p class="muted">Masuk ke akun EduPath IT mu.</p>
        <p class="hint">Mode demo: akun hanya tersimpan di browser ini. Gunakan kata sandi khusus demo, bukan kata sandi penting milikmu.</p>
        <div id="login-alert" aria-live="polite"></div>

        <label>Email</label>
        <input name="e" type="email" placeholder="nama@email.com" autocomplete="email" required>

        <label>Kata sandi</label>
        <input name="p" type="password" placeholder="Masukkan kata sandi" autocomplete="current-password" required>

        <div class="row u-between u-mt">
          <label class="u-flush" style="display:flex;gap:.4rem;font-weight:400">
            <input type="checkbox" name="remember" style="width:auto">Ingat saya
          </label>
          <span class="hint">Pemulihan kata sandi belum tersedia pada demo.</span>
        </div>

        <button class="btn btn--block u-mt">Masuk</button>
        <p class="hint u-mt">Belum punya akun? <a href="#/daftar">Daftar</a> · Admin? <a href="#/admin">Masuk ke dashboard</a></p>
      </form>
    </div>`,

  mount: () => {
    const form = $('#login-form');
    const showError = (message) => { $('#login-alert').innerHTML = `<div class="alert alert--error" role="alert">${esc(message)}</div>`; };

    form.onsubmit = async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const email = String(data.get('e') || '').trim().toLowerCase();
      const password = String(data.get('p') || '');

      if (!isValidEmail(email) || !password) { showError('Masukkan email dan kata sandi yang valid.'); return; }

      const submit = form.querySelector('button');
      submit.disabled = true;
      try {
        await login({ email, password, remember: form.elements.remember.checked });
        toast('Berhasil masuk ke akun demo.');
        finish();
      } catch (error) {
        showError(error.message || 'Login demo tidak dapat diproses. Coba lagi.');
      } finally {
        submit.disabled = false;
      }
    };
  },
};

/* ---------- Daftar ---------- */
const errorSlot = (name) => `<div class="field-error" data-e="${name}"></div>`;

export const signUp = {
  layout: 'auth',

  render: () => `
    <div class="auth">
      <aside class="auth__aside">
        <a class="brand" href="#/">EduPath IT</a>
        <h1>Buat akun dan mulai rencanakan karier ITmu</h1>
        <ul><li>Simpan program yang kamu minati</li><li>Review CV dan portofolio dengan AI</li><li>Pantau riwayat review</li></ul>
      </aside>

      <form class="auth__form" id="register-form" novalidate>
        <h2>Daftar</h2>
        <p class="muted">Isi data berikut untuk membuat akun demo.</p>
        <p class="hint">Akun hanya disimpan di browser ini dan belum terhubung ke server EduPath IT.</p>
        <div id="register-alert" class="field-error" role="alert"></div>

        <label>Nama lengkap</label>
        <input name="n" placeholder="Nama lengkap" autocomplete="name">${errorSlot('n')}

        <label>Email</label>
        <input name="e" type="email" placeholder="nama@email.com" autocomplete="email">${errorSlot('e')}

        <label>Kata sandi</label>
        <input name="p" type="password" placeholder="Minimal 8 karakter" autocomplete="new-password">
        <div class="hint">Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.</div>${errorSlot('p')}

        <label>Ulangi kata sandi</label>
        <input name="p2" type="password" placeholder="Ulangi kata sandi" autocomplete="new-password">${errorSlot('p2')}

        <label>Jalur IT yang diminati (opsional)</label>
        <select name="j">${pathwayOptions()}</select>

        <label class="u-mt" style="display:flex;gap:.5rem;font-weight:400">
          <input type="checkbox" name="t" style="width:auto">Saya menyetujui Syarat dan Ketentuan serta Kebijakan Privasi.
        </label>
        ${errorSlot('t')}

        <button class="btn btn--block u-mt">Buat akun demo</button>
        <p class="hint u-mt">Sudah punya akun? <a href="#/masuk">Masuk</a></p>
      </form>
    </div>`,

  mount: () => {
    const form = $('#register-form');
    const value = (name) => String(form.elements[name].value || '');

    const validate = (nama, email, password) => {
      const errors = {};
      if (nama.length < 2) errors.n = 'Isi nama lengkap.';
      if (!isValidEmail(email)) errors.e = 'Format email tidak valid.';
      else if (emailExists(email)) errors.e = 'Email sudah terdaftar. Silakan masuk.';
      if (password.length < 8 || !/\d/.test(password) || !/[a-z]/i.test(password)) errors.p = 'Minimal 8 karakter dengan kombinasi huruf dan angka.';
      if (password !== value('p2')) errors.p2 = 'Kata sandi tidak sama.';
      if (!form.elements.t.checked) errors.t = 'Setujui syarat dan ketentuan untuk melanjutkan.';
      return errors;
    };

    form.onsubmit = async (e) => {
      e.preventDefault();
      const nama = value('n').trim();
      const email = value('e').trim().toLowerCase();
      const password = value('p');

      const errors = validate(nama, email, password);
      $$('[data-e]', form).forEach((el) => { el.textContent = errors[el.dataset.e] || ''; });
      $('#register-alert').textContent = '';
      if (Object.keys(errors).length) return;

      const submit = form.querySelector('button');
      submit.disabled = true;
      try {
        await register({ nama, email, password, jalur: value('j') });
        toast('Akun demo berhasil dibuat.');
        finish();
      } catch (error) {
        $('#register-alert').textContent = error.message || 'Akun demo gagal dibuat. Coba lagi.';
      } finally {
        submit.disabled = false;
      }
    };
  },
};
