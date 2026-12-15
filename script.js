
function ubahInputKunci() {
  const algo = document.getElementById("algoritma").value;
  const groupCaesar = document.getElementById("group-caesar");
  const groupVigenere = document.getElementById("group-vigenere");
  const infoDiv = document.getElementById("info-algoritma");

  document.getElementById("error-msg").textContent = "";

  if (algo === "caesar") {
    groupCaesar.classList.remove("hidden");
    groupVigenere.classList.add("hidden");
    infoDiv.innerHTML = "<p><strong>Caesar Cipher:</strong> Menggeser setiap huruf (A=0..Z=25) dengan rumus <code>(P + k) mod 26</code> untuk enkripsi dan <code>(C - k) mod 26</code> untuk dekripsi.</p>";
  } else {
    groupCaesar.classList.add("hidden");
    groupVigenere.classList.remove("hidden");
    infoDiv.innerHTML = "<p><strong>Vigenère Cipher:</strong> Menggunakan huruf kunci berulang (A=0..Z=25) untuk menggeser tiap huruf pesan sesuai indeks kunci.</p>";
  }
}

function isiContoh(tipe) {
  const algoSelect = document.getElementById("algoritma");
  if (tipe === "caesar") {
    algoSelect.value = "caesar";
    ubahInputKunci();
    document.getElementById("pesan").value = "HALO";
    document.getElementById("shift").value = "3";
  } else {
    algoSelect.value = "vigenere";
    ubahInputKunci();
    document.getElementById("pesan").value = "ATTACK";
    document.getElementById("key-vigenere").value = "LEMON";
  }
  document.getElementById("error-msg").textContent = "";
}

function caesarCipher(text, shift, mode) {
  const normShift = ((shift % 26) + 26) % 26;
  const effShift = mode === "dekripsi" ? (26 - normShift) % 26 : normShift;
  const opSymbol = mode === "dekripsi" ? "-" : "+";

  let output = "";
  let steps = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const code = ch.charCodeAt(0);

    if (code >= 65 && code <= 90) {
      const idx = code - 65;
      const newIdx = (idx + effShift) % 26;
      const outChar = String.fromCharCode(newIdx + 65);
      output += outChar;
      steps.push(`${ch} (${idx}) ${opSymbol} ${normShift} -> ${outChar} (${newIdx})`);
    } else if (code >= 97 && code <= 122) {
      const idx = code - 97;
      const newIdx = (idx + effShift) % 26;
      const outChar = String.fromCharCode(newIdx + 97);
      output += outChar;
      steps.push(`${ch} (${idx}) ${opSymbol} ${normShift} -> ${outChar} (${newIdx})`);
    } else {
      output += ch;
      steps.push(`"${ch}" (bukan huruf) -> tetap "${ch}"`);
    }
  }

  return { output, steps };
}

function vigenereCipher(text, key, mode) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  const opSymbol = mode === "dekripsi" ? "-" : "+";

  let output = "";
  let keyIndex = 0;
  let steps = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const code = ch.charCodeAt(0);

    if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) {
      const isUpper = code >= 65 && code <= 90;
      const base = isUpper ? 65 : 97;
      const idx = code - base;

      const keyChar = cleanKey[keyIndex % cleanKey.length];
      const keyShift = keyChar.charCodeAt(0) - 65;
      const effShift = mode === "dekripsi" ? (26 - keyShift) % 26 : keyShift;

      const newIdx = (idx + effShift) % 26;
      const outChar = String.fromCharCode(newIdx + base);

      output += outChar;
      steps.push(`${ch} (${idx}) ${opSymbol} ${keyChar} (${keyShift}) -> ${outChar} (${newIdx})`);
      keyIndex++;
    } else {
      output += ch;
      steps.push(`"${ch}" (bukan huruf) -> tetap "${ch}"`);
    }
  }

  return { output, steps };
}

function renderLangkah(steps) {
  const container = document.getElementById("langkah-proses");
  container.innerHTML = steps
    .map((s, i) => `<div class="step-item">${i + 1}. ${s}</div>`)
    .join("");
}

function prosesKriptografi(mode) {
  const pesan = document.getElementById("pesan").value;
  const algo = document.getElementById("algoritma").value;
  const errorMsg = document.getElementById("error-msg");
  const hasilEl = document.getElementById("hasil");
  document.getElementById("copy-status").textContent = "";
  errorMsg.textContent = "";

  if (!pesan.trim()) {
    errorMsg.textContent = "Pesan tidak boleh kosong! Silakan masukkan teks terlebih dahulu.";
    return;
  }

  let res;
  if (algo === "caesar") {
    const shiftVal = document.getElementById("shift").value;
    if (shiftVal === "" || isNaN(shiftVal)) {
      errorMsg.textContent = "Masukkan nilai pergeseran (angka) yang valid untuk Caesar Cipher.";
      return;
    }
    res = caesarCipher(pesan, parseInt(shiftVal, 10), mode);
  } else {
    const key = document.getElementById("key-vigenere").value;
    if (!key.trim() || !/^[a-zA-Z]+$/.test(key.trim())) {
      errorMsg.textContent = "Kata kunci Vigenère wajib diisi dan hanya boleh berupa huruf (A-Z).";
      return;
    }
    res = vigenereCipher(pesan, key.trim(), mode);
  }

  hasilEl.textContent = res.output;
  renderLangkah(res.steps);
}

function resetForm() {
  document.getElementById("pesan").value = "";
  document.getElementById("shift").value = "3";
  document.getElementById("key-vigenere").value = "";
  document.getElementById("error-msg").textContent = "";
  document.getElementById("copy-status").textContent = "";
  document.getElementById("hasil").textContent = "Hasil pemrosesan akan muncul di sini...";
  document.getElementById("langkah-proses").innerHTML = '<p class="muted">Jalankan Enkripsi atau Dekripsi untuk melihat perhitungan tiap huruf.</p>';
}

function salinHasil() {
  const teksHasil = document.getElementById("hasil").textContent;
  const statusEl = document.getElementById("copy-status");
  if (teksHasil && teksHasil !== "Hasil pemrosesan akan muncul di sini...") {
    navigator.clipboard.writeText(teksHasil);
    statusEl.textContent = "Tersalin!";
    setTimeout(() => {
      statusEl.textContent = "";
    }, 2000);
  }
}

function unduhHasil() {
  const teksHasil = document.getElementById("hasil").textContent;
  const statusEl = document.getElementById("copy-status");

  if (!teksHasil || teksHasil === "Hasil pemrosesan akan muncul di sini...") {
    statusEl.textContent = "Belum ada hasil untuk diunduh.";
    return;
  }

  const algo = document.getElementById("algoritma").value.toUpperCase();
  const pesanAsli = document.getElementById("pesan").value;
  const rincian = Array.from(document.querySelectorAll("#langkah-proses .step-item"))
    .map((el) => el.textContent)
    .join("\n");

  const isiFile = [
    "CRYPTOLAB - HASIL SIMULASI KRIPTOGRAFI",
    "======================================",
    `Algoritma : ${algo}`,
    `Input     : ${pesanAsli}`,
    `Output    : ${teksHasil}`,
    "",
    "Rincian Langkah:",
    rincian
  ].join("\n");

  const blob = new Blob([isiFile], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `cryptolab-${algo.toLowerCase()}.txt`;
  link.click();
  URL.revokeObjectURL(url);

  statusEl.textContent = "File .TXT diunduh!";
  setTimeout(() => {
    statusEl.textContent = "";
  }, 2000);
}