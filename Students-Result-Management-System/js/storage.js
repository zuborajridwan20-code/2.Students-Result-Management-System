// Local browser storage helpers for student records.
const STORAGE_KEY = "resulthub_student_records_v1";

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not read saved student data:", error);
    return [];
  }
}

function saveStudents(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
