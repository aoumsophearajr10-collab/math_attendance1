
let students = JSON.parse(localStorage.getItem("students") || "[]");
let attendance = JSON.parse(localStorage.getItem("attendance") || "[]");
let editingId = null;

function saveData() {
  localStorage.setItem("students", JSON.stringify(students));
  localStorage.setItem("attendance", JSON.stringify(attendance));
}

function login(event) {
  event.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  if (username === "admin" && password === "1234") {
    sessionStorage.setItem("loggedIn", "true");
    showApp();
  } else {
    document.getElementById("loginError").textContent =
      "ឈ្មោះអ្នកប្រើប្រាស់ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ!";
  }
}

function showApp() {
  document.getElementById("loginView").style.display = "none";
  document.getElementById("appView").style.display = "flex";
  document.getElementById("todayLabel").textContent =
    new Date().toLocaleDateString("km-KH");

  renderStudents();
  renderAttendance();
  renderReport();
  updateDashboard();
}

function logout() {
  sessionStorage.removeItem("loggedIn");
  document.getElementById("appView").style.display = "none";
  document.getElementById("loginView").style.display = "flex";
  document.getElementById("password").value = "";
}

function showPage(page) {
  const pages = ["dashboard", "students", "attendance", "report"];

  pages.forEach(id => {
    document.getElementById(id).style.display =
      id === page ? "block" : "none";
  });

  const titles = {
    dashboard: "ទំព័រដើម",
    students: "គ្រប់គ្រងសិស្ស",
    attendance: "កត់ត្រាវត្តមាន",
    report: "របាយការណ៍"
  };

  document.getElementById("pageTitle").textContent = titles[page];
  if (page === "attendance") renderAttendance();
  if (page === "report") renderReport();
}

function addStudent() {
  const id = document.getElementById("studentId").value.trim();
  const name = document.getElementById("studentName").value.trim();
  const studentClass = document.getElementById("studentClass").value.trim();

  if (!id || !name || !studentClass) {
    alert("សូមបំពេញព័ត៌មានសិស្សទាំងអស់!");
    return;
  }

  if (editingId === null && students.some(s => s.id === id)) {
    alert("លេខសម្គាល់សិស្សនេះមានរួចហើយ!");
    return;
  }

  if (editingId !== null) {
    if (id !== editingId && students.some(s => s.id === id)) {
      alert("លេខសម្គាល់នេះមានរួចហើយ!");
      return;
    }

    const student = students.find(s => s.id === editingId);
    student.id = id;
    student.name = name;
    student.studentClass = studentClass;

    attendance.forEach(a => {
      if (a.id === editingId) {
        a.id = id;
        a.name = name;
        a.studentClass = studentClass;
      }
    });

    editingId = null;
    document.getElementById("studentSaveBtn").textContent = "បន្ថែមសិស្ស";
    document.getElementById("cancelEditBtn").style.display = "none";
    alert("កែប្រែព័ត៌មានសិស្សបានជោគជ័យ!");
  } else {
    students.push({ id, name, studentClass });
    alert("បន្ថែមសិស្សបានជោគជ័យ!");
  }

  clearStudentForm();
  saveData();
  renderStudents();
  renderAttendance();
  updateDashboard();
}

function editStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;

  editingId = id;
  document.getElementById("studentId").value = student.id;
  document.getElementById("studentName").value = student.name;
  document.getElementById("studentClass").value = student.studentClass;
  document.getElementById("studentSaveBtn").textContent = "រក្សាទុកការកែប្រែ";
  document.getElementById("cancelEditBtn").style.display = "inline-block";
  window.scrollTo(0, 0);
}

function cancelEdit() {
  editingId = null;
  clearStudentForm();
  document.getElementById("studentSaveBtn").textContent = "បន្ថែមសិស្ស";
  document.getElementById("cancelEditBtn").style.display = "none";
}

function clearStudentForm() {
  document.getElementById("studentId").value = "";
  document.getElementById("studentName").value = "";
  document.getElementById("studentClass").value = "";
}

function deleteStudent(id) {
  if (!confirm("តើអ្នកប្រាកដថាចង់លុបសិស្សនេះមែនទេ?")) return;

  students = students.filter(s => s.id !== id);
  attendance = attendance.filter(a => a.id !== id);

  saveData();
  renderStudents();
  renderAttendance();
  renderReport();
  updateDashboard();
}

function renderStudents() {
  const list = document.getElementById("studentList");
  const search = document.getElementById("searchStudent");
  if (!list) return;

  const keyword = search ? search.value.toLowerCase() : "";
  list.innerHTML = "";

  students.filter(s =>
    (s.id + s.name + s.studentClass).toLowerCase().includes(keyword)
  ).forEach(s => {
    const row = document.createElement("tr");

    [s.id, s.name, s.studentClass].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value;
      row.appendChild(td);
    });

    const action = document.createElement("td");

    const edit = document.createElement("button");
    edit.textContent = "កែប្រែ";
    edit.onclick = () => editStudent(s.id);

    const del = document.createElement("button");
    del.textContent = "លុប";
    del.className = "secondary";
    del.onclick = () => deleteStudent(s.id);

    action.append(edit, del);
    row.appendChild(action);
    list.appendChild(row);
  });

  updateDashboard();
}

function renderAttendance() {
  const list = document.getElementById("attendanceList");
  if (!list) return;

  const date = document.getElementById("attDate").value;
  list.innerHTML = "";

  students.forEach(s => {
    const old = attendance.find(a => a.id === s.id && a.date === date);
    const status = old ? old.status : "present";

    const row = document.createElement("tr");

    [s.id, s.name, s.studentClass].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value;
      row.appendChild(td);
    });

    const td = document.createElement("td");
    const select = document.createElement("select");
    select.dataset.id = s.id;

    [
      ["present", "មករៀន"],
      ["absent", "អវត្តមាន"],
      ["late", "មកយឺត"]
    ].forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      select.appendChild(option);
    });

    select.value = status;
    td.appendChild(select);
    row.appendChild(td);
    list.appendChild(row);
  });

  updateDashboard();
}

function saveAttendance() {
  const date = document.getElementById("attDate").value;
  if (!date) {
    alert("សូមជ្រើសរើសកាលបរិច្ឆេទ!");
    return;
  }

  const selects = document.querySelectorAll("#attendanceList select");

  selects.forEach(select => {
    const student = students.find(s => s.id === select.dataset.id);
    if (!student) return;

    const index = attendance.findIndex(
      a => a.id === student.id && a.date === date
    );

    const record = {
      id: student.id,
      name: student.name,
      studentClass: student.studentClass,
      date,
      status: select.value
    };

    if (index >= 0) attendance[index] = record;
    else attendance.push(record);
  });

  saveData();
  renderReport();
  updateDashboard();
  alert("រក្សាទុកវត្តមានបានជោគជ័យ!");
}

function renderReport() {
  const list = document.getElementById("reportList");
  if (!list) return;

  const monthInput = document.getElementById("reportMonth");
  const month = monthInput ? monthInput.value : "";

  list.innerHTML = "";

  attendance.filter(a => !month || a.date.startsWith(month))
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach(a => {
      const row = document.createElement("tr");

      [
        a.date,
        a.id,
        a.name,
        a.studentClass,
        a.status === "present" ? "មករៀន" :
        a.status === "absent" ? "អវត្តមាន" : "មកយឺត"
      ].forEach(value => {
        const td = document.createElement("td");
        td.textContent = value;
        row.appendChild(td);
      });

      list.appendChild(row);
    });
}

function updateDashboard() {
  const total = document.getElementById("total");
  if (!total) return;

  const date = document.getElementById("attDate").value;
  const todayRecords = attendance.filter(a => a.date === date);

  total.textContent = students.length;
  document.getElementById("presentTotal").textContent =
    todayRecords.filter(a => a.status === "present").length;
  document.getElementById("absentTotal").textContent =
    todayRecords.filter(a => a.status === "absent").length;
  document.getElementById("lateTotal").textContent =
    todayRecords.filter(a => a.status === "late").length;
}

function exportCSV() {
  const month = document.getElementById("reportMonth").value;

  const records = attendance.filter(a =>
    !month || a.date.startsWith(month)
  );

  const rows = [
    ["Date", "Student ID", "Name", "Class", "Attendance"],
    ...records.map(a => [
      a.date,
      a.id,
      a.name,
      a.studentClass,
      a.status === "present" ? "Present" :
      a.status === "absent" ? "Absent" : "Late"
    ])
  ];

  const csv = "\uFEFF" + rows.map(row =>
    row.map(value =>
      '"' + String(value).replace(/"/g, '""') + '"'
    ).join(",")
  ).join("\r\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "attendance-report.csv";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("loginForm").addEventListener("submit", login);

  const today = new Date().toISOString().slice(0, 10);
  document.getElementById("attDate").value = today;
  document.getElementById("reportMonth").value = today.slice(0, 7);

  document.getElementById("attDate").addEventListener("change", () => {
    renderAttendance();
    updateDashboard();
  });

  if (sessionStorage.getItem("loggedIn") === "true") {
    showApp();
  }
});
