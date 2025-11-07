// renderer/journal.js

// get query from URL (if we came from index.html)
const params = new URLSearchParams(window.location.search);
const fromSurahNo = params.get("surah");
const fromSurahName = params.get("name");

const surahNoInput = document.getElementById("surahNo");
const surahNameInput = document.getElementById("surahName");
const ayahDoneInput = document.getElementById("ayahDone");
const noteInput = document.getElementById("note");
const entryIdInput = document.getElementById("entryId");
const form = document.getElementById("journalForm");
const tableBody = document.getElementById("journalTableBody");
const msgBox = document.getElementById("msg");
const surahBox = document.getElementById("currentSurahBox");
const cancelBtn = document.getElementById("cancelBtn");

// load existing from localStorage
let journals = JSON.parse(localStorage.getItem("qj_journals")) || [];

// if we came from surah page, prefill
if (fromSurahNo && fromSurahName) {
  surahNoInput.value = fromSurahNo;
  surahNameInput.value = fromSurahName;
  surahBox.textContent = `You are journaling for Surah ${fromSurahName} (${fromSurahNo})`;
} else {
  surahBox.textContent = "You can create journal for any surah.";
}

// render table first time
renderTable();

// handle form submit
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const id = entryIdInput.value;
  const surahNo = surahNoInput.value.trim();
  const surahName = surahNameInput.value.trim();
  const ayahDone = ayahDoneInput.value.trim();
  const note = noteInput.value.trim();

  if (!surahNo || !surahName || !note) {
    showMsg("Please fill in surah and note first.", true);
    return;
  }

  if (id) {
    // UPDATE
    const index = journals.findIndex((j) => j.id === Number(id));
    if (index !== -1) {
      journals[index].ayahDone = ayahDone;
      journals[index].note = note;
      saveJournals();
      showMsg("Journal updated.");
    }
  } else {
    // CREATE
    const newEntry = {
      id: Date.now(),
      surahNo,
      surahName,
      ayahDone,
      note,
    };
    journals.push(newEntry);
    saveJournals();
    showMsg("Journal added.");
  }

  resetForm();
  renderTable();
});

cancelBtn.addEventListener("click", () => {
  resetForm();
});

function renderTable() {
  tableBody.innerHTML = "";
  journals.forEach((j) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${j.surahNo}</td>
      <td>${j.surahName}</td>
      <td>${j.ayahDone || "-"}</td>
      <td>${j.note}</td>
      <td>
        <button onclick="editJournal(${j.id})">Edit</button>
        <button onclick="deleteJournal(${j.id})" class="danger">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function editJournal(id) {
  const item = journals.find((j) => j.id === id);
  if (!item) return;
  entryIdInput.value = item.id;
  surahNoInput.value = item.surahNo;
  surahNameInput.value = item.surahName;
  ayahDoneInput.value = item.ayahDone;
  noteInput.value = item.note;
  showMsg("Editing journal ...");
}

function deleteJournal(id) {
  if (!confirm("Delete this journal?")) return;
  journals = journals.filter((j) => j.id !== id);
  saveJournals();
  renderTable();
  showMsg("Journal deleted.");
}

function saveJournals() {
  localStorage.setItem("qj_journals", JSON.stringify(journals));
}

function resetForm() {
  entryIdInput.value = "";
  // do not clear surah if we came from surah page
  if (!fromSurahNo) {
    surahNoInput.value = "";
    surahNameInput.value = "";
  }
  ayahDoneInput.value = "";
  noteInput.value = "";
}

function showMsg(text, isError = false) {
  msgBox.textContent = text;
  msgBox.style.display = "block";
  msgBox.style.background = isError ? "#fdd" : "#e3ffe3";
  setTimeout(() => {
    msgBox.style.display = "none";
  }, 2000);
}

// make edit/delete available in window scope
window.editJournal = editJournal;
window.deleteJournal = deleteJournal;
