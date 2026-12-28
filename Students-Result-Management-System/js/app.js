// Main application logic and user interface events.
const byId = id => document.getElementById(id);
let students = loadStudents();
let editingStudentId = null;
let currentResultStudent = null;

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function persistAndRender() {
  saveStudents(students);
  renderDashboard();
}

function renderDashboard() {
  const query = byId("searchInput").value.trim().toLowerCase();
  const selectedClass = byId("classFilter").value;
  const classNames = [...new Set(students.map(student => student.className).filter(Boolean))].sort();

  byId("classFilter").innerHTML = '<option value="">All Classes</option>' +
    classNames.map(name => `<option value="${safeText(name)}">${safeText(name)}</option>`).join("");
  byId("classFilter").value = classNames.includes(selectedClass) ? selectedClass : "";

  const filtered = students.filter(student => {
    const matchesSearch = !query || [student.name, student.studentId, student.className]
      .some(value => value.toLowerCase().includes(query));
    const matchesClass = !byId("classFilter").value || student.className === byId("classFilter").value;
    return matchesSearch && matchesClass;
  });

  byId("studentTable").innerHTML = filtered.length ? filtered.map(student => {
    const result = calculateResult(student.subjects);
    const status = result.count ? (result.passed ? "Passed" : "Failed") : "Pending";
    const statusClass = result.count ? (result.passed ? "pill-pass" : "pill-fail") : "pill-pending";
    return `<tr>
      <td><div class="student-name">${safeText(student.name)}</div><div class="student-session">${safeText(student.session || "Session not set")}</div></td>
      <td>${safeText(student.studentId)}</td><td>${safeText(student.className)}</td>
      <td>${result.count}</td><td>${result.total} / ${result.count * 100}</td>
      <td><b>${result.count ? result.gpa.toFixed(2) : "—"}</b></td>
      <td class="grade">${result.count ? result.grade : "Pending"}</td>
      <td><span class="pill ${statusClass}">${status}</span></td>
      <td><div class="actions">
        <button class="action-btn" data-action="view" data-id="${student.id}">View</button>
        <button class="action-btn" data-action="edit" data-id="${student.id}">Edit</button>
        <button class="action-btn" data-action="delete" data-id="${student.id}">Delete</button>
      </div></td>
    </tr>`;
  }).join("") : '<tr><td colspan="9" class="empty">No matching student records found.</td></tr>';

  const completed = students.filter(student => calculateResult(student.subjects).count > 0);
  const passed = completed.filter(student => calculateResult(student.subjects).passed).length;
  const averageGpa = completed.length
    ? completed.reduce((sum, student) => sum + calculateResult(student.subjects).gpa, 0) / completed.length
    : 0;

  byId("totalStudents").textContent = students.length;
  byId("resultsEntered").textContent = completed.length;
  byId("averageGpa").textContent = averageGpa.toFixed(2);
  byId("passRate").textContent = completed.length ? `${Math.round(passed / completed.length * 100)}%` : "0%";
  byId("recordCount").textContent = `Showing ${filtered.length} of ${students.length} records`;
}

function addSubjectRow(subject = { name: "", marks: "" }) {
  const row = document.createElement("div");
  row.className = "subject-row";
  row.innerHTML = `<label>Subject name<input class="subject-name" required maxlength="40" placeholder="Subject name" value="${safeText(subject.name)}"></label>
    <label>Marks (0–100)<input class="subject-marks" type="number" required min="0" max="100" step="0.01" placeholder="Marks" value="${subject.marks}"></label>
    <button type="button" class="remove-subject" aria-label="Remove subject">×</button>`;
  row.querySelector(".remove-subject").addEventListener("click", () => {
    if (byId("subjectsContainer").children.length > 1) row.remove();
    else alert("At least one subject is required.");
  });
  byId("subjectsContainer").appendChild(row);
}

function openAddStudent() {
  editingStudentId = null;
  byId("studentForm").reset();
  byId("formTitle").textContent = "Add Student";
  byId("subjectsContainer").innerHTML = "";
  ["Bangla", "English", "Mathematics"].forEach(name => addSubjectRow({ name, marks: "" }));
  byId("studentDialog").showModal();
}

function openEditStudent(id) {
  const student = students.find(item => item.id === id);
  if (!student) return;
  editingStudentId = id;
  byId("formTitle").textContent = "Edit Student";
  const form = byId("studentForm");
  form.elements.name.value = student.name;
  form.elements.studentId.value = student.studentId;
  form.elements.className.value = student.className;
  form.elements.session.value = student.session || "";
  byId("subjectsContainer").innerHTML = "";
  student.subjects.forEach(addSubjectRow);
  byId("studentDialog").showModal();
}

function showStudentResult(id) {
  const student = students.find(item => item.id === id);
  if (!student) return;
  currentResultStudent = student;
  const result = calculateResult(student.subjects);
  byId("resultDetails").innerHTML = `
    <div class="summary-grid">
      <div class="summary-box"><span>Student Name</span><strong>${safeText(student.name)}</strong></div>
      <div class="summary-box"><span>Student ID</span><strong>${safeText(student.studentId)}</strong></div>
      <div class="summary-box"><span>Class</span><strong>${safeText(student.className)}</strong></div>
      <div class="summary-box"><span>Total Marks</span><strong>${result.total} / ${result.count * 100}</strong></div>
      <div class="summary-box"><span>GPA</span><strong>${result.count ? result.gpa.toFixed(2) : "Pending"}</strong></div>
      <div class="summary-box"><span>Final Status</span><strong>${result.count ? (result.passed ? "Passed" : "Failed") : "Pending"}</strong></div>
    </div>
    <table class="result-table"><thead><tr><th>Subject</th><th>Marks</th><th>Grade</th></tr></thead>
    <tbody>${student.subjects.map(subject => `<tr><td>${safeText(subject.name)}</td><td>${safeText(subject.marks)} / 100</td><td class="grade">${gradeForMark(subject.marks)}</td></tr>`).join("")}</tbody></table>`;
  byId("resultDialog").showModal();
}

function exportResultsCSV() {
  if (!students.length) return alert("There are no student records to export.");
  const rows = [["Student Name", "Student ID", "Class", "Session", "Subject", "Marks", "Total Marks", "GPA", "Grade", "Status"]];
  students.forEach(student => {
    const result = calculateResult(student.subjects);
    student.subjects.forEach(subject => rows.push([
      student.name, student.studentId, student.className, student.session,
      subject.name, subject.marks, result.total, result.gpa.toFixed(2),
      result.grade, result.passed ? "Passed" : "Failed"
    ]));
  });
  const csv = rows.map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = "students-results.csv"; link.click();
  URL.revokeObjectURL(url);
}

byId("addStudentBtn").addEventListener("click", openAddStudent);
byId("addSubjectBtn").addEventListener("click", () => addSubjectRow());
byId("closeStudentDialog").addEventListener("click", () => byId("studentDialog").close());
byId("cancelStudentDialog").addEventListener("click", () => byId("studentDialog").close());
byId("studentForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const subjects = [...byId("subjectsContainer").querySelectorAll(".subject-row")].map(row => ({
    name: row.querySelector(".subject-name").value.trim(),
    marks: Number(row.querySelector(".subject-marks").value)
  }));
  if (subjects.some(subject => !subject.name || !Number.isFinite(subject.marks) || subject.marks < 0 || subject.marks > 100)) {
    return alert("Enter a subject name and marks between 0 and 100 for every subject.");
  }
  const studentId = form.elements.studentId.value.trim();
  if (students.some(student => student.studentId.toLowerCase() === studentId.toLowerCase() && student.id !== editingStudentId)) {
    return alert("This Student ID already exists. Please use a unique ID.");
  }
  const record = {
    id: editingStudentId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    name: form.elements.name.value.trim(),
    studentId,
    className: form.elements.className.value.trim(),
    session: form.elements.session.value.trim(),
    subjects
  };
  students = editingStudentId
    ? students.map(student => student.id === editingStudentId ? record : student)
    : [...students, record];
  byId("studentDialog").close();
  persistAndRender();
});

byId("studentTable").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "view") showStudentResult(id);
  if (action === "edit") openEditStudent(id);
  if (action === "delete" && confirm("Are you sure you want to delete this student record?")) {
    students = students.filter(student => student.id !== id);
    persistAndRender();
  }
});
byId("searchInput").addEventListener("input", renderDashboard);
byId("classFilter").addEventListener("change", renderDashboard);
byId("exportBtn").addEventListener("click", exportResultsCSV);
byId("closeResultDialog").addEventListener("click", () => byId("resultDialog").close());
byId("doneResultBtn").addEventListener("click", () => byId("resultDialog").close());
byId("printResultBtn").addEventListener("click", () => window.print());

byId("sampleDataBtn").addEventListener("click", () => {
  if (students.length && !confirm("Replace the current records with sample data?")) return;
  students = [
    { id: "sample-1", name: "Ayesha Rahman", studentId: "ST-1001", className: "Class 10", session: "2026", subjects: [{name:"Bangla",marks:88},{name:"English",marks:82},{name:"Mathematics",marks:91},{name:"Science",marks:85}] },
    { id: "sample-2", name: "Tanvir Hasan", studentId: "ST-1002", className: "Class 10", session: "2026", subjects: [{name:"Bangla",marks:72},{name:"English",marks:68},{name:"Mathematics",marks:75},{name:"Science",marks:70}] },
    { id: "sample-3", name: "Nusrat Jahan", studentId: "ST-1003", className: "Class 9", session: "2026", subjects: [{name:"Bangla",marks:55},{name:"English",marks:61},{name:"Mathematics",marks:29},{name:"Science",marks:58}] }
  ];
  persistAndRender();
});

renderDashboard();
