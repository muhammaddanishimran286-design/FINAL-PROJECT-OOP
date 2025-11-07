// renderer/surah.js
const API_URL = "http://api.alquran.cloud/v1/surah";

const listEl = document.getElementById("surahList");
const searchEl = document.getElementById("searchBox");
const errEl = document.getElementById("err");

let allSurahs = []; // keep original list

// 1. load data on page load
window.addEventListener("DOMContentLoaded", () => {
  loadSurahs();
});

// 2. fetch from API
async function loadSurahs() {
  try {
    const res = await fetch(API_URL);
    const json = await res.json();
    allSurahs = json.data; // 114 surahs
    renderSurahs(allSurahs);
  } catch (e) {
    console.error(e);
    showError("Cannot load surah data. Please check your internet.");
  }
}

// 3. show on screen
function renderSurahs(surahs) {
  listEl.innerHTML = "";
  surahs.forEach((s) => {
    const card = document.createElement("div");
    card.className = "surah-card";
    card.innerHTML = `
      <h3>${s.number}. ${s.englishName}</h3>
      <p>${s.name} • ${s.revelationType} • ${s.numberOfAyahs} ayahs</p>
      <button onclick="openJournalFor(${s.number}, '${s.englishName.replace(/'/g, "\\'")}')">
        Add / View Journal
      </button>
    `;
    listEl.appendChild(card);
  });
}

// 4. search filter
searchEl.addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase();
  const filtered = allSurahs.filter((s) =>
    s.englishName.toLowerCase().includes(q) ||
    s.name.toLowerCase().includes(q)
  );
  renderSurahs(filtered);
});

// 5. error helper
function showError(msg) {
  errEl.textContent = msg;
  errEl.style.display = "block";
}

// 6. when user clicks "Add / View Journal"
function openJournalFor(num, name) {
  // we just go to journal.html with query string
  // example: journal.html?surah=2&name=Al-Baqarah
  const url = `journal.html?surah=${num}&name=${encodeURIComponent(name)}`;
  window.location.href = url;
}
