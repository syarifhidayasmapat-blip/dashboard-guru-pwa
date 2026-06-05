# Panduan Lengkap: Setup Google Firebase untuk Dashboard Guru PWA (Dari Nol)

Panduan ini dirancang khusus untuk membantu Anda menyiapkan **Google Firebase** dari awal sebagai database utama untuk aplikasi **Dashboard Guru PWA**. Firebase sangat direkomendasikan jika Anda ingin memasarkan aplikasi ini ke ratusan hingga ribuan guru, karena:
- **Sangat Cepat:** Kecepatan baca/tulis data di bawah 100 milidetik (jauh lebih cepat dibanding Google Sheets yang butuh 1-3 detik).
- **Tanpa Batasan Konkurensi:** Tidak ada batasan 30 pengguna bersamaan seperti pada Google Apps Script.
- **Keamanan Terjamin:** Guru hanya bisa melihat dan mengedit datanya sendiri dengan aturan keamanan (Security Rules) Firebase.
- **Gratis & Hemat:** Firebase menyediakan paket gratis (*Spark Plan*) yang sangat besar dan cukup untuk ratusan pengguna aktif harian.

---

## 📋 DAFTAR ISI
1. [Langkah 1: Membuat Akun & Proyek Firebase Baru](#langkah-1-membuat-akun--proyek-firebase-baru)
2. [Langkah 2: Mendaftarkan Aplikasi Web & Menyalin Konfigurasi](#langkah-2-mendaftarkan-aplikasi-web--menyalin-konfigurasi)
3. [Langkah 3: Mengaktifkan Authentication (Sistem Login Guru)](#langkah-3-mengaktifkan-authentication-sistem-login-guru)
4. [Langkah 4: Membuat Database Firestore](#langkah-4-membuat-database-firestore)
5. [Langkah 5: Mengatur Aturan Keamanan (Security Rules)](#langkah-5-mengatur-aturan-keamanan-security-rules)
6. [Langkah 6: Menghubungkan Firebase ke Aplikasi (`index.html`)](#langkah-6-menghubungkan-firebase-ke-aplikasi-indexhtml)
7. [Langkah 7: Membuat Akun Guru Pertama untuk Uji Coba](#langkah-7-membuat-akun-guru-pertama-untuk-uji-coba)
8. [Langkah 8: Mempublikasikan Aplikasi Secara Online (Gratis via Netlify)](#langkah-8-mempublikasikan-aplikasi-secara-online-gratis-via-netlify)

---

## 1. Langkah 1: Membuat Akun & Proyek Firebase Baru
1. Buka browser Anda dan kunjungi halaman [Firebase Console](https://console.firebase.google.com/).
2. Login menggunakan **Akun Google / Gmail** Anda.
3. Klik tombol **"Add project"** (Tambah proyek).
4. Masukkan nama proyek Anda. Contoh: `dashboard-guru-pasya` atau `pasyatech-pwa`.
5. Centang syarat dan ketentuan, lalu klik **Continue**.
6. Pada halaman konfigurasi *Google Analytics*, Anda bisa memilih untuk **menonaktifkan (disable)** Google Analytics agar proses setup proyek lebih cepat dan simpel.
7. Klik **Create project** dan tunggu sekitar 30 detik hingga proyek siap. Setelah selesai, klik **Continue**.

---

## 2. Langkah 2: Mendaftarkan Aplikasi Web & Menyalin Konfigurasi
Untuk menghubungkan kode HTML dengan Firebase, kita harus mendaftarkan aplikasi web di dalam proyek tersebut:
1. Di halaman utama dashboard Firebase Anda, klik ikon **Web** (ikon berbentuk **`</>`**).
2. Masukkan nama panggilan aplikasi Anda pada kolom *App nickname*, misalnya: `Web Dashboard Guru`.
3. Biarkan pilihan *"Also set up Firebase Hosting"* **tidak dicentang** (kita akan menggunakan opsi hosting lain yang lebih praktis seperti Netlify nanti).
4. Klik tombol **Register app**.
5. Firebase akan menampilkan kode JavaScript. Cari blok kode bernama **`firebaseConfig`** yang mirip seperti ini:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "pasyatech-pwa.firebaseapp.com",
     projectId: "pasyatech-pwa",
     storageBucket: "pasyatech-pwa.firebasestorage.app",
     messagingSenderId: "8226234...",
     appId: "1:8226234...",
     measurementId: "G-..."
   };
   ```
6. **Salin (Copy)** seluruh blok `const firebaseConfig = { ... };` tersebut dan simpan di Notepad.
7. Klik tombol **Continue to console**.

---

## 3. Langkah 3: Mengaktifkan Authentication (Sistem Login Guru)
Firebase Authentication akan digunakan untuk mengelola pendaftaran dan login akun guru secara aman.
1. Pada menu sebelah kiri Firebase Console, klik menu **Build**, lalu pilih **Authentication**.
2. Klik tombol **Get Started**.
3. Di tab **Sign-in method**, pilih penyedia login **Email/Password**.
4. Aktifkan (Enable) sakelar **Email/Password** (sakelar paling atas). Biarkan sakelar kedua (*Email link*) tetap nonaktif.
5. Klik **Save**.
6. *(Opsional)* Jika Anda ingin guru bisa login langsung menggunakan akun Google mereka di kemudian hari:
   - Pilih **Add new provider**.
   - Klik **Google**.
   - Aktifkan (Enable) sakelar, pilih email dukungan proyek Anda (*project support email*), lalu klik **Save**.

---

## 4. Langkah 4: Membuat Database Firestore
Firestore adalah tempat semua data guru, jadwal, daftar kelas, nama siswa, absen, nilai, dan perangkat ajar disimpan.
1. Pada menu sebelah kiri Firebase Console, klik menu **Build**, lalu pilih **Firestore Database**.
2. Klik tombol **Create database**.
3. Pilih lokasi server database terdekat untuk memastikan aplikasi diakses tanpa delay di Indonesia:
   - **Rekomendasi:** Pilih **`asia-southeast2`** (Server Jakarta) atau **`asia-southeast1`** (Server Singapura).
4. Klik **Next**.
5. Pilih opsi **Start in test mode** (Mulai dalam mode pengujian). Ini akan mempermudah kita melakukan uji coba awal tanpa terhalang aturan keamanan selama 30 hari.
6. Klik **Create**. Tunggu beberapa detik sampai database Firestore selesai disiapkan.

---

## 5. Langkah 5: Mengatur Aturan Keamanan (Security Rules)
Agar data guru satu dengan guru yang lain tidak saling bercampur atau disalahgunakan, kita wajib membatasi hak akses berdasarkan ID pengguna yang sedang login.
1. Di halaman **Firestore Database** Anda, klik tab **Rules** (Aturan) di bagian atas.
2. Ganti aturan bawaan yang ada di dalam kotak teks dengan kode aturan keamanan berikut:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Aturan untuk data guru: Guru hanya bisa membaca & menulis data miliknya sendiri
       match /users/{userId}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```
3. Klik tombol **Publish** di pojok kanan atas untuk mengaktifkan aturan keamanan tersebut.

---

## 6. Langkah 6: Menghubungkan Firebase ke Aplikasi (`index.html`)
Sekarang saatnya memasukkan konfigurasi Firebase Anda ke dalam kode aplikasi.
1. Buka file [index.html](file:///d:/APLIKASI%20PASYA/Dashboard%20Guru%20-%20Mode%20PWA%20-%20Update/index.html) menggunakan aplikasi teks editor favorit Anda (seperti Notepad, Notepad++, atau VS Code).
2. **Tempel Konfigurasi Firebase Anda:**
   Cari baris variabel `firebaseConfig` pada bagian atas file (sekitar baris 18 - 26):
   ```javascript
   const firebaseConfig = {
       apiKey: "AIzaSyBUZFnMr68upfR2TxCQTlG2Jvq_AnuFj1U",
       authDomain: "pasyatech-pwa.firebaseapp.com",
       projectId: "pasyatech-pwa",
       storageBucket: "pasyatech-pwa.firebasestorage.app",
       messagingSenderId: "822623496838",
       appId: "1:822623496838:web:0f1137d45deb57b12dff07",
       measurementId: "G-3NT4RWESRP"
   };
   ```
   Ganti nilai-nilai di dalam objek tersebut dengan nilai konfigurasi proyek Firebase baru Anda yang telah disalin dari **Langkah 2**.

3. **Aktifkan Mode Firebase Database:**
   Cari baris variabel `GAS_API_URL` (sekitar baris 1463):
   ```javascript
   const GAS_API_URL = "";
   ```
   Ubah nilainya menjadi `"FIREBASE_ACTIVE"` seperti berikut ini:
   ```javascript
   const GAS_API_URL = "FIREBASE_ACTIVE";
   ```
   *Catatan: Jika nilai `GAS_API_URL` diatur kosong `""`, aplikasi akan berjalan dalam mode **Mockup / Demo Lokal** (menyimpan data di Local Storage browser saja).*

4. **Simpan** file `index.html` (`Ctrl + S`).

---

## 7. Langkah 7: Membuat Akun Guru Pertama untuk Uji Coba
Karena kita belum membuat formulir pendaftaran akun (Register) secara langsung di halaman depan demi alasan keamanan (agar tidak sembarang orang bisa membuat akun), Anda sebagai administrator dapat membuatkan akun guru dari Firebase Console:
1. Masuk ke Firebase Console proyek Anda.
2. Buka menu **Authentication** &rarr; klik tab **Users** di bagian atas.
3. Klik tombol **Add user** (Tambah pengguna) di sebelah kanan.
4. Masukkan **Email** (contoh: `guru@sekolah.com`) dan buatlah **Password** (minimal 6 karakter, contoh: `guru123`).
5. Klik **Add user**. Akun guru pertama Anda sekarang sudah terdaftar secara resmi!
6. Buka aplikasi Dashboard Guru Anda di browser (buka file `index.html`), lalu masukkan Email dan Password yang telah Anda buat untuk menguji coba masuk ke aplikasi.

---

## 8. Langkah 8: Mempublikasikan Aplikasi Secara Online (Gratis via Netlify)
Agar aplikasi ini dapat diakses secara online oleh guru dari HP atau Laptop masing-masing melalui tautan internet, Anda dapat meng-host file ini di Netlify:
1. Buka situs [Netlify](https://www.netlify.com/) dan daftarkan akun baru secara gratis.
2. Masuk ke dashboard Netlify Anda, pilih menu **Sites** di sebelah kiri.
3. Gulir ke bawah hingga Anda melihat kotak putus-putus bertuliskan **"Drag and drop your site output folder here"**.
4. Tarik *(drag)* folder proyek Anda (`Dashboard Guru - Mode PWA - Update`) dari komputer Anda, lalu lepaskan *(drop)* tepat di dalam kotak Netlify tersebut.
5. Tunggu 10-15 detik hingga proses upload selesai. Netlify akan memberikan sebuah tautan web acak (misal: `https://lively-cookie-12345.netlify.app`).
6. **Cara Mengubah Nama Link:**
   - Di dashboard situs Netlify Anda, klik **Site configuration** &rarr; klik tombol **Change site name**.
   - Ubah namanya menjadi nama brand atau sekolah Anda, contoh: `dashboardguru-pasya`. Tautan Anda sekarang akan menjadi: `https://dashboardguru-pasya.netlify.app`.
   - Bagikan tautan tersebut kepada guru untuk mulai digunakan!

---

### 💡 TIPS TAMBAHAN UNTUK PENJUALAN
- **Satu Sekolah Satu Database (Opsional):** Jika Anda menjual aplikasi ini ke sekolah secara borongan, Anda bisa membuat proyek Firebase baru khusus untuk sekolah tersebut. Hal ini membuat manajemen data lebih rapi dan mencegah kuota server gratisan Anda cepat habis jika pengguna melonjak drastis.
- **Backup Rutin:** Firebase Firestore memiliki menu *Export* di Google Cloud Console untuk membackup seluruh data pengguna Anda secara berkala demi keamanan data pelanggan Anda.
- **Domain Kustom:** Anda bisa menghubungkan domain pribadi Anda (misalnya `dashboard.sekolahanda.sch.id`) secara gratis melalui pengaturan domain di Netlify.
