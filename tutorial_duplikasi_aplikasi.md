# Panduan Lengkap: Menggandakan Aplikasi PWA dan Database Firebase

Panduan ini berisi langkah-langkah detail untuk menggandakan aplikasi Anda ke server baru untuk mendapatkan kuota gratis tambahan.

---

## Tahap 1: Menggandakan Folder Aplikasi
1. Buka **File Explorer** di komputer Anda.
2. Cari folder proyek asli Anda (misalnya: `Dashboard Guru - Mode PWA`).
3. Klik kanan pada folder tersebut, lalu pilih **Copy** (Salin).
4. Klik kanan di area kosong pada tempat yang sama, lalu pilih **Paste** (Tempel).
5. Ganti nama (Rename) folder hasil salinan tersebut agar mudah dibedakan, misalnya: `Dashboard Guru (Server 2)`.

---

## Tahap 2: Membuat Proyek Firebase Baru
1. Buka browser dan kunjungi situs [Firebase Console](https://console.firebase.google.com/).
2. Pastikan Anda sudah login menggunakan akun Google Anda.
3. Klik kotak **"Add project"** (Tambah proyek).
4. Masukkan nama proyek baru (misalnya: `pasyatech-server2`), beri centang pada persetujuan jika diminta, lalu klik **Continue**.
5. Pada bagian *Google Analytics*, Anda bisa mematikannya (nonaktifkan sakelarnya) agar lebih simpel, lalu klik **Create project**.
6. Tunggu proses pembuatan selesai, lalu klik **Continue**.

---

## Tahap 3: Mendapatkan Konfigurasi Firebase Baru
1. Di halaman utama proyek Firebase Anda yang baru, klik ikon **Web** (berbentuk lambang `</>`) yang berada di tengah halaman.
2. Beri nama julukan aplikasi web Anda (misalnya: `Dashboard Server 2`).
3. Biarkan opsi "Also set up Firebase Hosting" **tidak dicentang**.
4. Klik **Register app**.
5. Akan muncul kotak berisi kode skrip. Carilah bagian kode yang dinamakan `firebaseConfig`, bentuknya seperti ini:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```
6. **Copy (Salin)** teks kode mulai dari `const firebaseConfig = {` sampai penutup `};`.
7. Klik tombol **Continue to console**.

---

## Tahap 4: Mengaktifkan Database (Firestore)
1. Di menu sebelah kiri Firebase, klik bagian **Build**, lalu pilih **Firestore Database**.
2. Klik tombol **Create database**.
3. Akan muncul pilihan lokasi (Location), biarkan apa adanya lalu klik **Next**.
4. Pilih opsi **Start in test mode** (Mulai dalam mode pengujian) agar database bisa langsung ditulis tanpa halangan keamanan, lalu klik **Create**.
5. Tunggu hingga halaman database terbuka.
6. *(Langkah Opsional jika ingin database tidak kadaluarsa dalam 30 hari)*: 
   - Pindah ke tab **Rules**.
   - Ubah teks aturannya menjadi seperti ini:
     ```javascript
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /{document=**} {
           allow read, write: if true;
         }
       }
     }
     ```
   - Lalu klik **Publish**. *(Catatan: Pengaturan ini mempermudah di awal, namun disarankan nanti diamankan jika aplikasi sudah sangat besar).*

---

## Tahap 5: Mengaktifkan Login (Authentication)
1. Di menu sebelah kiri Firebase, klik bagian **Build**, lalu pilih **Authentication**.
2. Klik tombol **Get started**.
3. Di tab **Sign-in method**, pilih **Email/Password**.
4. Aktifkan sakelar atas saja (Enable Email/Password), biarkan yang "Email link" mati. Lalu klik **Save**.
5. Pindah ke tab **Users** (di menu atas sebelah tab Sign-in method).
6. Klik **Add user**.
7. Masukkan **Email** dan **Password** yang nantinya akan digunakan oleh guru untuk login ke aplikasi Server 2 ini. Lalu klik **Add user**.

---

## Tahap 6: Memasukkan Kode ke Folder Duplikat
1. Buka folder duplikat Anda (`Dashboard Guru (Server 2)`) dan buka file `index.html` menggunakan aplikasi teks editor (seperti Notepad, Notepad++, atau VS Code).
2. Temukan bagian kode konfigurasi Firebase yang lama (berada di bagian atas file, di bawah tulisan `<!-- Firebase SDK -->`).
3. Blok/sorot bagian `const firebaseConfig = { ... };` yang lama, lalu hapus.
4. **Paste (Tempel)** kode `firebaseConfig` baru yang sudah Anda salin di Tahap 3.
5. Jangan lupa simpan perubahan file (`Ctrl + S` atau File > Save).

---

## Tahap 7: Mengunggah (Deploy) ke Firebase Hosting Baru
1. Buka **Command Prompt (CMD)** atau **PowerShell** di komputer Anda.
2. Pertama, logout dari akun Firebase lama Anda:
   ```bash
   firebase logout
   ```
3. Login ke akun Google / Firebase baru Anda:
   ```bash
   firebase login
   ```
4. Masuk ke folder duplikat aplikasi baru Anda:
   ```bash
   d:
   cd "d:\APLIKASI PASYA\Dashboard Guru (Server 2)"
   ```
5. Perbarui berkas konfigurasi Firebase:
   * **`.firebaserc`**: Buka berkas ini menggunakan text editor dan ganti ID proyek default ke ID proyek baru Anda:
     ```json
     {
       "projects": {
         "default": "id-proyek-firebase-baru"
       }
     }
     ```
   * **`firebase.json`**: Pastikan konfigurasinya sudah benar seperti berkas aslinya:
     ```json
     {
       "hosting": {
         "public": ".",
         "ignore": [
           "firebase.json",
           "**/.*",
           "**/node_modules/**",
           "Cara Install.mp4",
           "code.gs",
           "replace_script.py",
           "*.md"
         ]
       }
     }
     ```
6. Jalankan deployment ke hosting baru Anda:
   ```bash
   firebase deploy --only hosting
   ```

**Selesai!** 
Aplikasi Anda sekarang memiliki "cabang" baru dengan database Firebase dan Hosting yang 100% terpisah di bawah akun Google yang berbeda. Kuota harian gratis akan berjalan masing-masing dan data antar guru tidak akan saling tercampur!
