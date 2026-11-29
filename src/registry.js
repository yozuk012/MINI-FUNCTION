export const registry = [
  {
    id: 'format-currency',
    name: 'formatCurrency',
    category: 'currency',
    description: 'Format angka menjadi Rupiah. Contoh: 4000 -> Rp. 4.000',
    templatePath: 'templates/currency/format-currency.js',
    outputFile: 'format-currency.js',
    dependencies: [],
  },
  {
    id: 'validators',
    name: 'validators',
    category: 'validation',
    description: 'Validasi form: email, password, numeric, panjang karakter, tipe file upload',
    templatePath: 'templates/validation/validators.js',
    outputFile: 'validators.js',
    dependencies: [],
  },
  {
    id: 'convert-image',
    name: 'convertImage',
    category: 'image',
    description: 'Konversi gambar PNG/JPG/JPEG menjadi WEBP',
    templatePath: 'templates/image/convert-image.js',
    outputFile: 'convert-image.js',
    dependencies: ['sharp'],
  },
  {
    id: 'slugify',
    name: 'slugify',
    category: 'text',
    description: 'Ubah teks menjadi slug URL-friendly. Contoh: "Baju Kemeja Pria!" -> "baju-kemeja-pria"',
    templatePath: 'templates/text/slugify.js',
    outputFile: 'slugify.js',
    dependencies: [],
  },
  {
    id: 'truncate-text',
    name: 'truncateText',
    category: 'text',
    description: 'Potong teks panjang dan tambahkan titik tiga di akhir',
    templatePath: 'templates/text/truncate-text.js',
    outputFile: 'truncate-text.js',
    dependencies: [],
  },
  {
    id: 'clean-object',
    name: 'cleanObject',
    category: 'object',
    description: 'Hapus properti null, undefined, atau string kosong dari object',
    templatePath: 'templates/object/clean-object.js',
    outputFile: 'clean-object.js',
    dependencies: [],
  },
  {
    id: 'generate-random-id',
    name: 'generateRandomId',
    category: 'id',
    description: 'Buat string acak unik untuk id sementara, kode referensi, atau nama file',
    templatePath: 'templates/id/generate-random-id.js',
    outputFile: 'generate-random-id.js',
    dependencies: [],
  },
  {
    id: 'format-date-indo',
    name: 'formatDateIndo',
    category: 'date',
    description: 'Format tanggal ISO menjadi format Indonesia. Contoh: 2026-11-28 -> 28 November 2026',
    templatePath: 'templates/date/format-date-indo.js',
    outputFile: 'format-date-indo.js',
    dependencies: [],
  },
  {
    id: 'time-ago',
    name: 'timeAgo',
    category: 'date',
    description: 'Tampilkan selisih waktu. Contoh: 5 menit yang lalu, 2 hari yang lalu',
    templatePath: 'templates/date/time-ago.js',
    outputFile: 'time-ago.js',
    dependencies: [],
  },
  {
    id: 'sanitize-input',
    name: 'sanitizeInput',
    category: 'security',
    description: 'Bersihkan input dari karakter berbahaya untuk mengurangi risiko SQL/script injection',
    templatePath: 'templates/security/sanitize-input.js',
    outputFile: 'sanitize-input.js',
    dependencies: [],
  },
];

export function getRegistry() {
  return [...registry];
}

export function getRegistryItem(id) {
  return registry.find((item) => item.id === id);
}

export function getUnknownRegistryIds(ids) {
  return ids.filter((id) => !getRegistryItem(id));
}

export function getSelectedRegistryItems(ids) {
  return ids.map((id) => getRegistryItem(id)).filter(Boolean);
}

export function getRegistryTable() {
  return registry.map((item) => ({
    id: item.id,
    kategori: item.category,
    deskripsi: item.description,
    dependencies: item.dependencies.length > 0 ? item.dependencies.join(', ') : '-',
  }));
}