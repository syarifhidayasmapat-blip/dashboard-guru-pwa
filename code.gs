function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('PaSyaTech Dashboard Guru Premium')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function initSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ['Users', 'Pengaturan', 'Siswa', 'Absensi', 'Penilaian', 'Jadwal', 'Indikator', 'Perangkat'];
  sheets.forEach(function(s) {
    if (!ss.getSheetByName(s)) ss.insertSheet(s);
  });
  
  var shUsers = ss.getSheetByName('Users');
  if(shUsers.getLastRow() === 0) shUsers.appendRow(['Username', 'Password', 'NamaGuru', 'AsalSekolah']);

  var shConfig = ss.getSheetByName('Pengaturan');
  if(shConfig.getLastRow() === 0) shConfig.appendRow(['Username', 'TahunAktif', 'DaftarTahun', 'FotoProfil', 'DaftarKelas']);
  
  var shSiswa = ss.getSheetByName('Siswa');
  if(shSiswa.getLastRow() === 0) shSiswa.appendRow(['Username', 'ID', 'Tahun', 'Kelas', 'Nama', 'NIS', 'NISN', 'HP']);
  
  var shAbsen = ss.getSheetByName('Absensi');
  if(shAbsen.getLastRow() === 0) shAbsen.appendRow(['Username', 'Tahun', 'Kelas', 'SiswaID', 'JumlahPertemuan', 'DataJSON']);

  var shNilai = ss.getSheetByName('Penilaian');
  if(shNilai.getLastRow() === 0) shNilai.appendRow(['Username', 'Tahun', 'Kelas', 'SiswaID', 'JumlahFormatif', 'DataJSON']);

  var shJadwal = ss.getSheetByName('Jadwal');
  if(shJadwal.getLastRow() === 0) shJadwal.appendRow(['Username', 'Tahun', 'DataJSON']);

  var shIndikator = ss.getSheetByName('Indikator');
  if(shIndikator.getLastRow() === 0) shIndikator.appendRow(['Username', 'Tahun', 'Kelas', 'DataJSON']);

  var shPerangkat = ss.getSheetByName('Perangkat');
  if(shPerangkat.getLastRow() === 0) shPerangkat.appendRow(['Username', 'Tahun', 'DataJSON']);
}

function login(username, password) {
  initSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shUsers = ss.getSheetByName('Users');
  var data = shUsers.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === username && data[i][1] === password) {
      return { success: true, namaGuru: data[i][2], asalSekolah: data[i][3] };
    }
  }
  throw new Error("Username atau Password salah! Silakan hubungi Admin.");
}

function getInitialData(username) {
  initSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  var shUsers = ss.getSheetByName('Users');
  var dataUsers = shUsers.getDataRange().getValues();
  var userBase = { namaGuru: "Nama Guru", asalSekolah: "Asal Sekolah" };
  for (var i = 1; i < dataUsers.length; i++) {
    if (dataUsers[i][0] === username) {
      userBase.namaGuru = dataUsers[i][2];
      userBase.asalSekolah = dataUsers[i][3];
      break;
    }
  }

  var shConfig = ss.getSheetByName('Pengaturan');
  var dataConfig = shConfig.getDataRange().getValues();
  var config = {
    username: username,
    namaGuru: userBase.namaGuru,
    asalSekolah: userBase.asalSekolah,
    tahunAktif: "2026/2027 Ganjil",
    daftarTahun: "2026/2027 Ganjil",
    fotoProfil: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150",
    daftarKelas: "[]"
  };

  var found = false;
  for (var i = 1; i < dataConfig.length; i++) {
    if (dataConfig[i][0] === username) {
      if (dataConfig[i][1]) config.tahunAktif = dataConfig[i][1];
      if (dataConfig[i][2]) config.daftarTahun = dataConfig[i][2];
      if (dataConfig[i][3]) config.fotoProfil = dataConfig[i][3];
      if (dataConfig[i][4]) config.daftarKelas = dataConfig[i][4];
      found = true;
      break;
    }
  }

  if (!found) {
    shConfig.appendRow([username, config.tahunAktif, config.daftarTahun, config.fotoProfil, config.daftarKelas]);
  }

  return {
    config: config,
    kelas: JSON.parse(config.daftarKelas)
  };
}

function simpanProfil(username, namaGuru, asalSekolah, tahunAktif, daftarTahun, fotoProfil, daftarKelas) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  var shUsers = ss.getSheetByName('Users');
  var dUsers = shUsers.getDataRange().getValues();
  for (var i = 1; i < dUsers.length; i++) {
    if (dUsers[i][0] === username) {
      shUsers.getRange(i+1, 3, 1, 2).setValues([[namaGuru, asalSekolah]]);
      break;
    }
  }

  var shConfig = ss.getSheetByName('Pengaturan');
  var dConfig = shConfig.getDataRange().getValues();
  var found = false;
  for (var i = 1; i < dConfig.length; i++) {
    if (dConfig[i][0] === username) {
      shConfig.getRange(i+1, 2, 1, 4).setValues([[tahunAktif, daftarTahun, fotoProfil, JSON.stringify(daftarKelas)]]);
      found = true;
      break;
    }
  }
  if (!found) {
    shConfig.appendRow([username, tahunAktif, daftarTahun, fotoProfil, JSON.stringify(daftarKelas)]);
  }

  SpreadsheetApp.flush();
  return "Profil tersimpan";
}

function hapusKelasCloud(username, tahun, kelas, newDaftarKelasStr) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  var shConfig = ss.getSheetByName('Pengaturan');
  var dConfig = shConfig.getDataRange().getValues();
  for (var c = 1; c < dConfig.length; c++) {
    if (dConfig[c][0] === username) {
      shConfig.getRange(c+1, 5).setValue(newDaftarKelasStr);
      break;
    }
  }

  var shSiswa = ss.getSheetByName('Siswa');
  var data = shSiswa.getDataRange().getValues();
  for (var i = data.length - 1; i >= 1; i--) {
    if (data[i][0] === username && data[i][2] == tahun && data[i][3] == kelas) {
      shSiswa.deleteRow(i + 1);
    }
  }
  
  var shAbsen = ss.getSheetByName('Absensi');
  var dAbsen = shAbsen.getDataRange().getValues();
  for (var i = dAbsen.length - 1; i >= 1; i--) {
    if (dAbsen[i][0] === username && dAbsen[i][1] == tahun && dAbsen[i][2] == kelas) {
      shAbsen.deleteRow(i + 1);
    }
  }

  var shNilai = ss.getSheetByName('Penilaian');
  var dNilai = shNilai.getDataRange().getValues();
  for (var i = dNilai.length - 1; i >= 1; i--) {
    if (dNilai[i][0] === username && dNilai[i][1] == tahun && dNilai[i][2] == kelas) {
      shNilai.deleteRow(i + 1);
    }
  }
  return { daftarKelas: JSON.parse(newDaftarKelasStr || "{}") };
}

function getDataSiswa(username, tahun, kelas) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var res = { siswa: [], absensi: {}, penilaian: {}, jumlahPertemuan: 1, jumlahFormatif: 1 };
  
  var shSiswa = ss.getSheetByName('Siswa');
  if(shSiswa.getLastRow() > 0) {
    var dSiswa = shSiswa.getDataRange().getValues();
    for(var i=1; i<dSiswa.length; i++) {
      if(dSiswa[i][0] === username && dSiswa[i][2] == tahun && dSiswa[i][3] == kelas) {
        res.siswa.push({
          id: dSiswa[i][1].toString(),
          nama: dSiswa[i][4],
          nis: dSiswa[i][5],
          nisn: dSiswa[i][6],
          hp: dSiswa[i][7]
        });
      }
    }
  }

  var shAbsen = ss.getSheetByName('Absensi');
  if(shAbsen.getLastRow() > 0) {
    var dAbsen = shAbsen.getDataRange().getValues();
    for(var i=1; i<dAbsen.length; i++) {
      if(dAbsen[i][0] === username && dAbsen[i][1] == tahun && dAbsen[i][2] == kelas) {
        res.jumlahPertemuan = Math.max(res.jumlahPertemuan, parseInt(dAbsen[i][4]) || 1);
        res.absensi[dAbsen[i][3].toString()] = JSON.parse(dAbsen[i][5] || "{}");
      }
    }
  }

  var shNilai = ss.getSheetByName('Penilaian');
  if(shNilai.getLastRow() > 0) {
    var dNilai = shNilai.getDataRange().getValues();
    for(var i=1; i<dNilai.length; i++) {
      if(dNilai[i][0] === username && dNilai[i][1] == tahun && dNilai[i][2] == kelas) {
        res.jumlahFormatif = Math.max(res.jumlahFormatif, parseInt(dNilai[i][4]) || 1);
        res.penilaian[dNilai[i][3].toString()] = JSON.parse(dNilai[i][5] || "{}");
      }
    }
  }
  
  return res;
}

function simpanSiswaManual(username, tahun, kelas, nama, nis, nisn, hp) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Siswa');
  var id = new Date().getTime().toString() + Math.floor(Math.random()*1000);
  sheet.appendRow([username, id, tahun, kelas, nama, nis, nisn, hp]);
  SpreadsheetApp.flush();
  return id;
}

function imporSiswaBatch(username, tahun, kelas, arraySiswa) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Siswa');
  var dataToAppend = [];
  arraySiswa.forEach(function(s) {
    var id = new Date().getTime().toString() + Math.floor(Math.random()*10000);
    dataToAppend.push([username, id, tahun, kelas, s.nama, s.nis, s.nisn, s.hp]);
  });
  if(dataToAppend.length > 0) {
    sheet.getRange(sheet.getLastRow()+1, 1, dataToAppend.length, 8).setValues(dataToAppend);
    SpreadsheetApp.flush();
  }
  return "Impor Berhasil";
}

function editSiswaCloud(username, id, nama, nis, nisn, hp) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Siswa');
  var data = sheet.getDataRange().getValues();
  for(var i=1; i<data.length; i++) {
    if(data[i][0] === username && data[i][1].toString() === id.toString()) {
      sheet.getRange(i+1, 5, 1, 4).setValues([[nama, nis, nisn, hp]]);
      SpreadsheetApp.flush();
      break;
    }
  }
  return "Berhasil diedit";
}

function hapusSiswaCloud(username, id) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shSiswa = ss.getSheetByName('Siswa');
  var data = shSiswa.getDataRange().getValues();
  for(var i=1; i<data.length; i++) {
    if(data[i][0] === username && data[i][1].toString() === id.toString()) {
      shSiswa.deleteRow(i+1);
      break;
    }
  }
  
  var shAbsen = ss.getSheetByName('Absensi');
  if(shAbsen.getLastRow() > 0) {
    var dAbsen = shAbsen.getDataRange().getValues();
    for(var i=dAbsen.length-1; i>=1; i--) {
      if(dAbsen[i][0] === username && dAbsen[i][3].toString() === id.toString()) shAbsen.deleteRow(i+1);
    }
  }

  var shNilai = ss.getSheetByName('Penilaian');
  if(shNilai.getLastRow() > 0) {
    var dNilai = shNilai.getDataRange().getValues();
    for(var i=dNilai.length-1; i>=1; i--) {
      if(dNilai[i][0] === username && dNilai[i][3].toString() === id.toString()) shNilai.deleteRow(i+1);
    }
  }

  return "Berhasil dihapus";
}

function simpanAbsensiBatch(username, tahun, kelas, jumlahPertemuan, dataAbsenStr) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Absensi');
  var data = sheet.getDataRange().getValues();
  var dataAbsen = JSON.parse(dataAbsenStr);
  
  dataAbsen.forEach(function(item) {
    var found = false;
    for(var i=1; i<data.length; i++) {
      if(data[i][0] === username && data[i][1] == tahun && data[i][2] == kelas && data[i][3].toString() === item.idSiswa.toString()) {
        sheet.getRange(i+1, 5, 1, 2).setValues([[jumlahPertemuan, JSON.stringify(item.dataJSON)]]);
        found = true;
        break;
      }
    }
    if(!found) {
      sheet.appendRow([username, tahun, kelas, item.idSiswa, jumlahPertemuan, JSON.stringify(item.dataJSON)]);
      data.push([username, tahun, kelas, item.idSiswa, jumlahPertemuan, JSON.stringify(item.dataJSON)]);
    }
  });
  return "Absensi Tersimpan";
}

function simpanPenilaianBatch(username, tahun, kelas, jumlahFormatif, dataNilaiStr) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Penilaian');
  var data = sheet.getDataRange().getValues();
  var dataNilai = JSON.parse(dataNilaiStr);
  
  dataNilai.forEach(function(item) {
    var found = false;
    for(var i=1; i<data.length; i++) {
      if(data[i][0] === username && data[i][1] == tahun && data[i][2] == kelas && data[i][3].toString() === item.idSiswa.toString()) {
        sheet.getRange(i+1, 5, 1, 2).setValues([[jumlahFormatif, JSON.stringify(item.dataJSON)]]);
        found = true;
        break;
      }
    }
    if(!found) {
      sheet.appendRow([username, tahun, kelas, item.idSiswa, jumlahFormatif, JSON.stringify(item.dataJSON)]);
      data.push([username, tahun, kelas, item.idSiswa, jumlahFormatif, JSON.stringify(item.dataJSON)]);
    }
  });
  return "Penilaian Tersimpan";
}

function hapusTahunPelajaranCloud(username, tahunHapus) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  var shSiswa = ss.getSheetByName('Siswa');
  if(shSiswa.getLastRow() > 0) {
    var dataSiswa = shSiswa.getDataRange().getValues();
    for(var i=dataSiswa.length-1; i>=1; i--) {
      if(dataSiswa[i][0] === username && dataSiswa[i][2].toString() === tahunHapus.toString()) shSiswa.deleteRow(i+1);
    }
  }

  var shAbsen = ss.getSheetByName('Absensi');
  if(shAbsen.getLastRow() > 0) {
    var dAbsen = shAbsen.getDataRange().getValues();
    for(var i=dAbsen.length-1; i>=1; i--) {
      if(dAbsen[i][0] === username && dAbsen[i][1].toString() === tahunHapus.toString()) shAbsen.deleteRow(i+1);
    }
  }

  var shNilai = ss.getSheetByName('Penilaian');
  if(shNilai.getLastRow() > 0) {
    var dNilai = shNilai.getDataRange().getValues();
    for(var i=dNilai.length-1; i>=1; i--) {
      if(dNilai[i][0] === username && dNilai[i][1].toString() === tahunHapus.toString()) shNilai.deleteRow(i+1);
    }
  }

  SpreadsheetApp.flush();
  return "Tahun Pelajaran dan datanya berhasil dihapus";
}

function getJadwal(username, tahun) {
  initSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shJadwal = ss.getSheetByName('Jadwal');
  var data = shJadwal.getDataRange().getValues();
  for(var i=1; i<data.length; i++) {
    if(data[i][0] === username && data[i][1] == tahun) {
      return { jadwalList: JSON.parse(data[i][2] || "[]") };
    }
  }
  return { jadwalList: [] };
}

function simpanJadwal(username, tahun, jadwalList) {
  initSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shJadwal = ss.getSheetByName('Jadwal');
  var data = shJadwal.getDataRange().getValues();
  var found = false;
  for(var i=1; i<data.length; i++) {
    if(data[i][0] === username && data[i][1] == tahun) {
      shJadwal.getRange(i+1, 3).setValue(JSON.stringify(jadwalList));
      found = true;
      break;
    }
  }
  if(!found) {
    shJadwal.appendRow([username, tahun, JSON.stringify(jadwalList)]);
  }
  SpreadsheetApp.flush();
  return "Jadwal Tersimpan";
}

function getIndikator(username, tahun, kelas) {
  initSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shIndikator = ss.getSheetByName('Indikator');
  var data = shIndikator.getDataRange().getValues();
  for(var i=1; i<data.length; i++) {
    if(data[i][0] === username && data[i][1] == tahun && data[i][2] == kelas) {
      return { indikator: JSON.parse(data[i][3] || "{}") };
    }
  }
  return { indikator: {} };
}

function simpanIndikator(username, tahun, kelas, indikator) {
  initSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shIndikator = ss.getSheetByName('Indikator');
  var data = shIndikator.getDataRange().getValues();
  var found = false;
  for(var i=1; i<data.length; i++) {
    if(data[i][0] === username && data[i][1] == tahun && data[i][2] == kelas) {
      shIndikator.getRange(i+1, 4).setValue(JSON.stringify(indikator));
      found = true;
      break;
    }
  }
  if(!found) {
    shIndikator.appendRow([username, tahun, kelas, JSON.stringify(indikator)]);
  }
  SpreadsheetApp.flush();
  return "Indikator Tersimpan";
}

function getPerangkat(username, tahun) {
  initSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Perangkat');
  var data = sh.getDataRange().getValues();
  for(var i=1; i<data.length; i++) {
    if(data[i][0] === username && data[i][1] == tahun) {
      return { perangkatList: JSON.parse(data[i][2] || "[]") };
    }
  }
  return { perangkatList: [] };
}

function simpanPerangkat(username, tahun, perangkatList) {
  initSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Perangkat');
  var data = sh.getDataRange().getValues();
  var found = false;
  for(var i=1; i<data.length; i++) {
    if(data[i][0] === username && data[i][1] == tahun) {
      sh.getRange(i+1, 3).setValue(JSON.stringify(perangkatList));
      found = true;
      break;
    }
  }
  if(!found) {
    sh.appendRow([username, tahun, JSON.stringify(perangkatList)]);
  }
  SpreadsheetApp.flush();
  return "Perangkat Tersimpan";
}

function doPost(e) {
  var output = { status: 'error', message: 'Unknown action' };
  try {
    if (e.postData && e.postData.contents) {
      var request = JSON.parse(e.postData.contents);
      var action = request.action;
      var p = request.payload || {};
      
      // Validasi Username harus ada untuk semua aksi kecuali login
      if (action !== 'login' && !p.username) {
        throw new Error("Username wajib disertakan. Sesi mungkin telah berakhir.");
      }

      if (action === 'login') {
        output = { status: 'success', data: login(p.username, p.password) };
      }
      else if (action === 'getInitialData') {
        output = { status: 'success', data: getInitialData(p.username) };
      }
      else if (action === 'simpanProfil') {
        output = { status: 'success', data: simpanProfil(p.username, p.namaGuru, p.asalSekolah, p.tahunAktif, p.daftarTahun, p.fotoProfil, p.daftarKelas) };
      }
      else if (action === 'hapusKelasCloud') {
        output = { status: 'success', data: hapusKelasCloud(p.username, p.tahun, p.kelas, p.newDaftarKelasStr) };
      }
      else if (action === 'getDataSiswa') {
        output = { status: 'success', data: getDataSiswa(p.username, p.tahun, p.kelas) };
      }
      else if (action === 'simpanSiswaManual') {
        output = { status: 'success', data: simpanSiswaManual(p.username, p.tahun, p.kelas, p.nama, p.nis, p.nisn, p.hp) };
      }
      else if (action === 'imporSiswaBatch') {
        output = { status: 'success', data: imporSiswaBatch(p.username, p.tahun, p.kelas, p.arraySiswa) };
      }
      else if (action === 'editSiswaCloud') {
        output = { status: 'success', data: editSiswaCloud(p.username, p.id, p.nama, p.nis, p.nisn, p.hp) };
      }
      else if (action === 'hapusSiswaCloud') {
        output = { status: 'success', data: hapusSiswaCloud(p.username, p.id) };
      }
      else if (action === 'simpanAbsensiBatch') {
        output = { status: 'success', data: simpanAbsensiBatch(p.username, p.tahun, p.kelas, p.jumlahPertemuan, p.dataAbsenStr) };
      }
      else if (action === 'simpanPenilaianBatch') {
        output = { status: 'success', data: simpanPenilaianBatch(p.username, p.tahun, p.kelas, p.jumlahFormatif, p.dataNilaiStr) };
      }
      else if (action === 'hapusTahunPelajaranCloud') {
        output = { status: 'success', data: hapusTahunPelajaranCloud(p.username, p.tahunHapus) };
      }
      else if (action === 'getJadwal') {
        output = { status: 'success', data: getJadwal(p.username, p.tahun) };
      }
      else if (action === 'simpanJadwal') {
        output = { status: 'success', data: simpanJadwal(p.username, p.tahun, p.jadwalList) };
      }
      else if (action === 'getIndikator') {
        output = { status: 'success', data: getIndikator(p.username, p.tahun, p.kelas) };
      }
      else if (action === 'simpanIndikator') {
        output = { status: 'success', data: simpanIndikator(p.username, p.tahun, p.kelas, p.indikator) };
      }
      else if (action === 'getPerangkat') {
        output = { status: 'success', data: getPerangkat(p.username, p.tahun) };
      }
      else if (action === 'simpanPerangkat') {
        output = { status: 'success', data: simpanPerangkat(p.username, p.tahun, p.perangkatList) };
      }
    } else {
      output = { status: 'error', message: 'No payload provided' };
    }
  } catch (error) {
    output = { status: 'error', message: error.toString() };
  }
  
  return ContentService.createTextOutput(JSON.stringify(output))
    .setMimeType(ContentService.MimeType.JSON);
}