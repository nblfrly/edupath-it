/** Format tampilan angka & tanggal (locale Indonesia). */
export const rupiah = (amount) => (amount ? `Rp ${amount.toLocaleString('id-ID')}` : 'Gratis');
export const formatDate = (value) => new Date(value).toLocaleDateString('id-ID');
