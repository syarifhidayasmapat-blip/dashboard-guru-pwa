import re
import os

filepath = r"d:\Dashboard Guru - Mode PWA\index.html"
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add API Function
api_code = """
        const GAS_API_URL = "";

        function callApi(action, payload = {}) {
            return fetch(GAS_API_URL, {
                method: 'POST',
                body: JSON.stringify({ action: action, payload: payload })
            })
            .then(response => response.json())
            .then(result => {
                if(result.status === 'success') return result.data;
                else throw new Error(result.message);
            });
        }
"""
if 'const GAS_API_URL' not in content:
    content = content.replace("let appState = {", api_code + "\n        let appState = {")

# 2. Replace the basic "typeof google !== 'undefined'" checks
content = content.replace("if (typeof google !== 'undefined') return;", "if (GAS_API_URL !== '') return;")
content = content.replace("if (isActivated === 'true' || typeof google !== 'undefined')", "if (isActivated === 'true' || GAS_API_URL !== '')")

# 3. Replace all "if (typeof google !== 'undefined') { google.script.run..." blocks.
# Let's use a regex to capture the entire block.
# Pattern:
# if (typeof google !== 'undefined') {
#    (optional showLoading)
#    google.script.run.withSuccessHandler(function (args) { ... }).withFailureHandler(hideLoading).methodName(args2);
# } else {

pattern = r"if \(typeof google !== 'undefined'\) \{\s*(showLoading\([^\)]*\);\s*)?google\.script\.run\.withSuccessHandler\((.*?)\)\.withFailureHandler\(hideLoading\)\.([a-zA-Z0-9_]+)\((.*?)\);\s*\} else \{"

def replacer(match):
    show_loading = match.group(1) or ""
    success_handler = match.group(2) # "function (data) { ... }"
    method_name = match.group(3)
    args_str = match.group(4)
    
    # Map method names to payload structures
    payload_str = "{}"
    if method_name == 'getInitialData':
        payload_str = "{}"
    elif method_name == 'simpanProfil':
        args = args_str.split(', ')
        payload_str = f"{{ namaGuru: {args[0]}, asalSekolah: {args[1]}, tahunAktif: {args[2]}, daftarTahun: {args[3]}, fotoProfil: {args[4]}, daftarKelas: {args[5]} }}"
    elif method_name == 'hapusKelasCloud':
        args = args_str.split(', ')
        payload_str = f"{{ tahun: {args[0]}, kelas: {args[1]} }}"
    elif method_name == 'getDataSiswa':
        args = args_str.split(', ')
        payload_str = f"{{ tahun: {args[0]}, kelas: {args[1]} }}"
    elif method_name == 'simpanSiswaManual':
        args = args_str.split(', ')
        payload_str = f"{{ tahun: {args[0]}, kelas: {args[1]}, nama: {args[2]}, nis: {args[3]}, nisn: {args[4]}, hp: {args[5]} }}"
    elif method_name == 'imporSiswaBatch':
        args = args_str.split(', ')
        payload_str = f"{{ tahun: {args[0]}, kelas: {args[1]}, arraySiswa: {args[2]} }}"
    elif method_name == 'editSiswaCloud':
        args = args_str.split(', ')
        payload_str = f"{{ id: {args[0]}, nama: {args[1]}, nis: {args[2]}, nisn: {args[3]}, hp: {args[4]} }}"
    elif method_name == 'hapusSiswaCloud':
        args = args_str.split(', ')
        payload_str = f"{{ id: {args[0]} }}"
    elif method_name == 'simpanAbsensiBatch':
        args = args_str.split(', ')
        # Because JSON.stringify(dataKirim) might have a comma, we just take the first three and join the rest
        data_str = ", ".join(args[3:])
        payload_str = f"{{ tahun: {args[0]}, kelas: {args[1]}, jumlahPertemuan: {args[2]}, dataAbsenStr: {data_str} }}"
    elif method_name == 'simpanPenilaianBatch':
        args = args_str.split(', ')
        data_str = ", ".join(args[3:])
        payload_str = f"{{ tahun: {args[0]}, kelas: {args[1]}, jumlahFormatif: {args[2]}, dataNilaiStr: {data_str} }}"
    elif method_name == 'hapusTahunPelajaranCloud':
        payload_str = f"{{ tahunHapus: {args_str} }}"
        
    replacement = f"""if (GAS_API_URL !== '') {{
                {show_loading.strip()}
                callApi('{method_name}', {payload_str}).then({success_handler}).catch(function(err){{ showToast(err.message, true); hideLoading(); }});
            }} else {{"""
    
    return replacement

new_content = re.sub(pattern, replacer, content, flags=re.DOTALL)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Replacement done!")
