# CV. Dua Udang — Sistem Informasi Operasional Pabrik

Sistem untuk mencatat pembeli, pesanan, barang masuk, barang keluar, jadwal pengiriman, dan riwayat transaksi pada pabrik alat rumah tangga CV. Dua Udang.

## Hak Akses
- **Admin**: mengelola seluruh data (pembeli, pesanan, barang masuk, barang keluar, jadwal pengiriman, riwayat transaksi).
- **Pimpinan**: hanya melihat dashboard, jadwal pengiriman, dan riwayat transaksi.

## Alur Kerja
1. Catat data pembeli.
2. Catat pesanan pembeli.
3. Catat barang atau material yang masuk.
4. Catat barang yang keluar (dicocokkan otomatis dengan pesanan).
5. Atur jadwal pengiriman.
6. Periksa riwayat transaksi.

## Struktur Folder
- `login.html`, `index.html` — halaman masuk
- `pages/` — halaman sistem (dashboard, data pembeli, data pesanan, barang masuk, barang keluar, jadwal pengiriman, riwayat transaksi, profil)
- `css/` — tampilan (`style.css`, `responsive.css`, `login.css`)
- `js/` — logika setiap halaman (`storage.js` untuk data, `auth.js` untuk login dan hak akses, `ui.js` untuk komponen bersama)
- `assets/images/` — logo

## Menjalankan di Komputer
Buka `login.html` melalui server statis, misalnya ekstensi Live Server di VS Code atau perintah `python -m http.server 8080` di folder ini, lalu buka `http://localhost:8080/login.html`.

## Menayangkan di Internet (hosting statis)
Unggah seluruh isi folder ke layanan hosting statis seperti Netlify, Vercel, atau GitHub Pages. Tidak ada proses build.

## Catatan Data
Data tersimpan di browser pada perangkat yang digunakan, sehingga data pada satu komputer tidak otomatis muncul di komputer lain.
