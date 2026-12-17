/** Data program (data contoh, disimpan di memori). */
const SAMPLE_PATHWAYS = ['web', 'data', 'ux', 'sec', 'mobile', 'cloud', 'qa', 'ai'];
const SAMPLE_STATUS = ['Aktif', 'Aktif', 'Draf', 'Aktif', 'Nonaktif'];

export const programs = Array.from({ length: 16 }, (_, i) => {
  const free = i % 3 === 2;
  return {
    id: i + 1,
    nama: `Nama Program ${i + 1}`,
    penyedia: 'Nama Penyedia',
    jalur: SAMPLE_PATHWAYS[i % 8],
    biaya: free ? 0 : (i + 1) * 350000,
    durasi: free ? 3 : (i % 5) + 1,
    satuan: free ? 'minggu' : 'bulan',
    mode: i % 4 === 3 ? 'Offline' : 'Online',
    status: SAMPLE_STATUS[i % 5],
    desc: 'Deskripsi program akan tampil di sini: apa yang dipelajari, siapa yang cocok, dan hasil yang didapat peserta.',
    url: 'https://example.com',
    tgl: `2026-0${(i % 9) + 1}-15`,
  };
});

export const findProgram = (id) => programs.find((p) => p.id == id);
export const activePrograms = () => programs.filter((p) => p.status === 'Aktif');

export const durationLabel = (p) => `${p.durasi} ${p.satuan}`;

/** Kelompok durasi: a (< 1 bln), b (1-3 bln), c (> 3 bln). */
export const durationBucket = (p) => {
  const months = p.satuan === 'minggu' ? p.durasi / 4 : p.durasi;
  return months < 1 ? 'a' : months <= 3 ? 'b' : 'c';
};

/** Tambah (tanpa id) atau ubah (dengan id) program. */
export function saveProgram({ id, ...fields }) {
  if (id) {
    Object.assign(findProgram(id), fields);
    return;
  }
  programs.unshift({
    id: Math.max(0, ...programs.map((p) => p.id)) + 1,
    tgl: new Date().toISOString().slice(0, 10),
    ...fields,
  });
}

export function removeProgram(id) {
  const index = programs.findIndex((p) => p.id === id);
  if (index > -1) programs.splice(index, 1);
}
