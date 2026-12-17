export const pager = (current, total) =>
  total < 2 ? '' : `<div class="pager">${Array.from({ length: total }, (_, i) =>
    `<button class="${i + 1 === current ? 'is-active' : ''}" data-pg="${i + 1}">${i + 1}</button>`).join('')}</div>`;

/** Pasang listener klik pager pada container; `onChange(page)` dipanggil saat halaman dipilih. */
export const bindPager = (container, onChange) => {
  container.onclick = (e) => {
    const button = e.target.closest('[data-pg]');
    if (button) onChange(+button.dataset.pg);
  };
};
