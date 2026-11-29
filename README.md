Berikut `README.md` versi lengkap dengan tambahan link demo yang bisa langsung Anda isi URL-nya:

```markdown
# mini-function

Kumpulan fungsi utilitas JavaScript ringan untuk kebutuhan pengembangan web sehari-hari.

🔗 **Live Demo:** [Lihat Demo Web](https://mini-function-demo-omega.vercel.app/)

> **Status Publikasi:** Tools ini belum dipublikasikan ke npm (dan mungkin hanya akan didaftarkan ke npm jika benar-benar diperlukan—jika tidak, repositori ini akan tetap dipertahankan untuk penggunaan pribadi dan beberapa pihak).

---

## Cara Menggunakan

Karena belum tersedia di npm, untuk sementara Anda bisa menggunakannya dengan dua cara berikut:

### 1. Copy Langsung (Paling Praktis)
Buka folder `templates/`, pilih file fungsi yang dibutuhkan, lalu salin langsung ke folder utilitas proyek Anda (misalnya `src/lib/`).

### 2. Jalankan CLI Secara Lokal (`npm link`)
Clone repositori ini lalu tautkan secara global di komputer Anda:

```bash
git clone [https://github.com/username/mini-function.git](https://github.com/username/mini-function.git)
cd mini-function
npm install
npm link

```

Setelah itu, Anda bisa langsung menjalankan perintah CLI-nya di proyek mana pun:

```bash
gen-mini

```

---

## Daftar Fungsi (`templates/`)

* **Currency:** `format-currency.js` — Format angka ke mata uang Rupiah.
* **Date:** `format-date-indo.js`, `time-ago.js` — Format tanggal Indonesia & waktu relatif.
* **ID:** `generate-random-id.js` — Generator ID acak & nama file unik.
* **Image:** `convert-image.js` — Konversi PNG/JPG ke WEBP *(khusus Node.js / server-side, butuh `sharp`)*.
* **Object:** `clean-object.js` — Hapus properti kosong/null pada object.
* **Security:** `sanitize-input.js` — Sanitasi input dasar (XSS, HTML, URL, SQL).
* **Text:** `slugify.js`, `truncate-text.js` — Buat slug URL & potong teks panjang.
* **Validation:** `validators.js` — Validasi form, email, password, angka, dan file upload.

