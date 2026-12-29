# Brew Mate

PROMPT PEMBUATAN APLIKASI BREWMATE

Buatkan sebuah aplikasi web bernama BrewMate – Aplikasi Edukasi Kopi Berbasis Web, yaitu aplikasi edukasi yang membantu pengguna mempelajari teknik penyeduhan kopi, menghitung rasio kopi dan air, mengenali karakteristik rasa kopi melalui Coffee Flavor Wheel, serta memahami penilaian kopi menggunakan metode Cupping.

Aplikasi harus memiliki desain modern, elegan, profesional, responsif, mudah digunakan, dan cocok untuk dipresentasikan sebagai proyek mahasiswa.

1. Konsep dan Tujuan Aplikasi

BrewMate bertujuan memberikan informasi dan edukasi kepada pengguna mengenai dunia kopi, mulai dari pengenalan biji kopi, tingkat roasting, metode penyeduhan, perhitungan rasio, karakteristik rasa, hingga penilaian cupping.

2. Role Pengguna

Buat dua jenis pengguna:

A. Admin

Login sebagai Admin.

Melihat dashboard statistik.

Menambah resep kopi.

Mengedit resep kopi.

Menghapus resep kopi.

Mengelola metode penyeduhan.

Mengelola kategori Coffee Flavor Wheel.

Mengelola materi Cupping.

Melihat catatan tasting pengguna.

B. Client

Login atau masuk sebagai Client.

Melihat dashboard.

Mengakses panduan penyeduhan kopi.

Melihat resep berbagai metode seduh.

Menggunakan kalkulator rasio kopi dan air.

Mempelajari Coffee Flavor Wheel.

Mempelajari 10 atribut Cupping.

Mengenal tingkat roasting kopi.

Menyimpan Tasting Notes dan resep favorit.

3. Halaman Aplikasi

Buat minimal halaman berikut:

Login dan Register.

Dashboard Client.

Dashboard Admin.

Brewing Guide.

Detail Resep Kopi.

Ratio Calculator.

Coffee Flavor Wheel.

Cupping Guide.

Roast Level.

Tasting Notes.

Kelola Resep Admin.

4. Fitur Brewing Guide

Sediakan metode penyeduhan:

V60.

French Press.

Aeropress.

Vietnam Drip.

Tubruk.

Setiap metode harus memiliki informasi:

Nama metode.

Peralatan.

Berat kopi.

Jumlah air.

Rasio kopi dan air.

Suhu air.

Ukuran gilingan (grind size).

Waktu penyeduhan.

Langkah-langkah penyeduhan.

5. Fitur Ratio Calculator

Buat kalkulator interaktif dengan ketentuan:

Input berat kopi dalam gram.

Pilihan rasio 1:12, 1:15, 1:16, dan 1:18.

Pilihan metode penyeduhan.

Menghitung kebutuhan air secara otomatis.

Menampilkan hasil dalam mililiter.

Rumus:
Jumlah air = Berat kopi × Angka rasio.

Contoh:
15 gram kopi × 15 = 225 ml air.

6. Fitur Coffee Flavor Wheel

Buat roda rasa kopi interaktif dengan kategori:

Fruity.

Floral.

Nutty.

Sweet.

Chocolate.

Spices.

Roasted.

Setiap kategori memiliki deskripsi dan contoh karakter rasa. Pengguna dapat memilih kategori untuk melihat penjelasan lebih lanjut.

Gunakan visualisasi roda warna berbentuk lingkaran yang menarik dan mudah dipahami.

7. Fitur Cupping Guide

Masukkan 10 atribut penilaian cupping klasik:

Fragrance / Aroma.

Flavor.

Aftertaste.

Acidity.

Body.

Balance.

Uniformity.

Clean Cup.

Sweetness.

Overall.

Buat simulasi penilaian interaktif yang memungkinkan pengguna memberikan skor dan melihat total nilai.

Jelaskan bahwa fitur ini merupakan simulasi edukasi, bukan sertifikasi atau penilaian resmi SCA. Catat defects secara terpisah jika fitur tersebut ditambahkan.

8. Fitur Roast Level

Tampilkan pengenalan tingkat roasting:

Light Roast.

Medium Roast.

Medium-Dark Roast.

Dark Roast.

Berikan deskripsi karakteristik, warna biji, dan gambaran umum cita rasa setiap tingkat roasting.

9. Fitur Tasting Notes

Client dapat:

Memasukkan nama kopi.

Memilih metode seduh.

Mencatat karakter rasa.

Memberikan rating pribadi.

Menambahkan catatan pengalaman.

Menyimpan dan menghapus catatan.

10. Desain UI/UX

Gunakan konsep desain:

Warna utama cokelat kopi.

Warna cream dan beige.

Warna putih sebagai latar.

Tampilan minimalis dan elegan.

Sidebar navigasi.

Dashboard berbentuk card.

Ikon yang sesuai dengan tema kopi.

Animasi ringan.

Responsive untuk laptop, tablet, dan HP.

11. Teknologi

Gunakan:

HTML5.

CSS3.

JavaScript.

LocalStorage untuk penyimpanan data demo.

Tidak perlu backend atau database server untuk versi awal.

12. Ketentuan Teknis

Semua tombol harus berfungsi.

Navigasi setiap halaman harus berjalan.

Form tambah, edit, dan hapus data harus berfungsi.

Kalkulator harus memberikan hasil yang benar.

Data contoh harus tersedia sejak aplikasi pertama dibuka.

Tampilan Admin dan Client harus dibedakan.

Hindari tombol yang hanya menjadi hiasan.

Pastikan tidak ada error JavaScript.

Gunakan bahasa Indonesia yang mudah dipahami.

13. Hasil Akhir

Buat aplikasi BrewMate yang sudah dapat dijalankan di browser, memiliki tampilan profesional, fitur interaktif, data mockup, serta Admin dan Client.

Berikan seluruh source code secara lengkap dan susun file proyek dengan rapi. Prioritaskan aplikasi yang bisa diselesaikan dan didemonstrasikan dalam waktu sekitar 3 jam.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://brew-mate.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d3e731f5-b7c8-5463-8f31-a411b2e30e7a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
