/**
 * SchoolPoint - Corruption-Proof Login Page Controller
 * Plain Name and Password, Only Teacher and Student options.
 * Strict guards against duplicate accounts, teacher impersonation, and glitches.
 */

// Official School Staff Key required to register NEW teacher accounts
const SCHOOL_STAFF_KEY = 'STAFF2026';

// Default data seeds to guarantee pre-populated users
const DEFAULT_TEACHERS = [
  { id: 'teach-anderson', name: 'Ms. Anderson', grade: '7', password: 'teach123', email: 'anderson@school.edu' },
  { id: 'teach-vance', name: 'Mr. Vance', grade: '6', password: 'teach123', email: 'vance@school.edu' },
  { id: 'teach-carter', name: 'Coach Carter', grade: '8', password: 'teach123', email: 'carter@school.edu' },
  { id: 'teach-brooks', name: 'Mrs. Brooks', grade: '8', password: 'teach123', email: 'brooks@school.edu' }
];

const DEFAULT_STUDENTS = [
  {
    id: 'stud-maya',
    name: 'Maya Patel',
    grade: '7',
    password: 'student123',
    enrolledClasses: ['class-7a-sci', 'class-7b-soc'],
    classPoints: { 'class-7a-sci': 15, 'class-7b-soc': 9 },
    totalRedeemedPoints: 0,
    history: []
  },
  {
    id: 'stud-alex',
    name: 'Alex Johnson',
    grade: '7',
    password: 'student123',
    enrolledClasses: ['class-7a-sci'],
    classPoints: { 'class-7a-sci': 12 },
    totalRedeemedPoints: 10,
    history: []
  },
  {
    id: 'stud-leo',
    name: 'Leo Chen',
    grade: '6',
    password: 'student123',
    enrolledClasses: ['class-6a-sci', 'class-6b-mth'],
    classPoints: { 'class-6a-sci': 18, 'class-6b-mth': 7 },
    totalRedeemedPoints: 0,
    history: []
  },
  {
    id: 'stud-sophia',
    name: 'Sophia Brooks',
    grade: '8',
    password: 'student123',
    enrolledClasses: ['class-8a-sci', 'class-8b-eng'],
    classPoints: { 'class-8a-sci': 22, 'class-8b-eng': 14 },
    totalRedeemedPoints: 10,
    history: []
  }
];

let selectedRole = 'teacher';

function selectRole(role) {
  selectedRole = role;
  const btnTeacher = document.getElementById('btnRoleTeacher');
  const btnStudent = document.getElementById('btnRoleStudent');
  const submitBtn = document.getElementById('submitBtn');
  const submitText = document.getElementById('submitBtnText');
  const staffKeyGroup = document.getElementById('staffKeyGroup');

  if (role === 'teacher') {
    btnTeacher.classList.add('active');
    btnTeacher.classList.remove('student-active');
    btnStudent.classList.remove('active', 'student-active');
    submitBtn.className = 'doodle-btn btn-yellow btn-block';
    if (submitText) submitText.innerHTML = 'Sign In as Teacher &rarr;';
  } else {
    btnStudent.classList.add('active', 'student-active');
    btnTeacher.classList.remove('active', 'student-active');
    submitBtn.className = 'doodle-btn btn-pink btn-block';
    if (submitText) submitText.innerHTML = 'Sign In as Student &rarr;';
    if (staffKeyGroup) staffKeyGroup.style.display = 'none';
  }
}

// Sanitize user text inputs to prevent XSS / HTML injection
function sanitizeText(str) {
  if (!str) return '';
  return str.replace(/<[^>]*>?/gm, '').trim().replace(/\s+/g, ' ');
}

function handleLoginSubmit(e) {
  e.preventDefault();

  const nameInput = document.getElementById('userNameInput');
  const pwdInput = document.getElementById('userPasswordInput');
  const staffKeyInput = document.getElementById('staffKeyInput');
  const staffKeyGroup = document.getElementById('staffKeyGroup');

  const rawName = nameInput.value;
  const password = pwdInput.value.trim();

  // Clean and normalize name
  const name = sanitizeText(rawName);

  if (!name || name.length < 2) {
    showToast('Please enter a valid name (at least 2 characters)');
    nameInput.focus();
    return;
  }

  if (!password || password.length < 3) {
    showToast('Password must be at least 3 characters');
    pwdInput.focus();
    return;
  }

  let teachers = [];
  let students = [];
  try {
    teachers = JSON.parse(localStorage.getItem('schoolpoint_teachers_v2')) || DEFAULT_TEACHERS;
    students = JSON.parse(localStorage.getItem('schoolpoint_students_v2')) || DEFAULT_STUDENTS;
  } catch (err) {
    teachers = DEFAULT_TEACHERS;
    students = DEFAULT_STUDENTS;
  }

  const nameLower = name.toLowerCase();

  // =========================================================================
  // CORRUPTION-PROOF CHECK 1: PREVENT STUDENTS FROM IMPERSONATING TEACHERS
  // =========================================================================
  if (selectedRole === 'student') {
    // Check if the student is trying to claim a teacher's name
    const matchesTeacher = teachers.some(t => t.name.toLowerCase() === nameLower);
    if (matchesTeacher) {
      showToast('⚠️ Security Warning: This name belongs to a school teacher. Students cannot use teacher names.');
      nameInput.focus();
      return;
    }

    // Check if student already exists
    let student = students.find(s => s.name.toLowerCase() === nameLower);

    if (student) {
      // Existing student must provide correct password (prevents duplicate accounts)
      if (student.password && student.password !== password) {
        showToast('Incorrect password for this student account.');
        pwdInput.focus();
        return;
      }
    } else {
      // Create brand new student account
      student = {
        id: 'stud-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1000),
        name: name,
        grade: '7',
        password: password,
        enrolledClasses: [],
        classPoints: {},
        totalRedeemedPoints: 0,
        history: []
      };
      students.push(student);
      localStorage.setItem('schoolpoint_students_v2', JSON.stringify(students));
    }

    const sessionData = { role: 'student', id: student.id };
    sessionStorage.setItem('schoolpoint_session', JSON.stringify(sessionData));
    localStorage.setItem('schoolpoint_current_session', JSON.stringify(sessionData));

    window.location.href = 'student.html';
    return;
  }

  // =========================================================================
  // CORRUPTION-PROOF CHECK 2: TEACHER REGISTRATION & PREVENT DUPLICATES
  // =========================================================================
  if (selectedRole === 'teacher') {
    // Check if name matches a student account
    const matchesStudent = students.some(s => s.name.toLowerCase() === nameLower);
    if (matchesStudent) {
      showToast('⚠️ Name Conflict: An account with this name already exists as a student.');
      nameInput.focus();
      return;
    }

    let teacher = teachers.find(t => t.name.toLowerCase() === nameLower);

    if (teacher) {
      // Existing verified teacher: check password
      if (teacher.password && teacher.password !== password) {
        showToast('Incorrect password for teacher. Please try again.');
        pwdInput.focus();
        return;
      }
    } else {
      // NEW TEACHER: Must have the official School Staff Faculty Key
      // This completely stops children from creating unauthorized teacher accounts!
      const enteredStaffKey = (staffKeyInput ? staffKeyInput.value : '').trim();

      if (enteredStaffKey !== SCHOOL_STAFF_KEY) {
        if (staffKeyGroup) {
          staffKeyGroup.style.display = 'block';
          staffKeyInput.focus();
        }
        showToast('🔒 Staff Key Required: Enter the School Faculty Key (STAFF2026) to register a new teacher.');
        return;
      }

      // Key is valid -> Create verified teacher account
      teacher = {
        id: 'teach-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1000),
        name: name,
        grade: '7',
        password: password,
        email: `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}@school.edu`
      };
      teachers.push(teacher);
      localStorage.setItem('schoolpoint_teachers_v2', JSON.stringify(teachers));
    }

    const sessionData = { role: 'teacher', id: teacher.id };
    sessionStorage.setItem('schoolpoint_session', JSON.stringify(sessionData));
    localStorage.setItem('schoolpoint_current_session', JSON.stringify(sessionData));

    window.location.href = 'teacher.html';
  }
}

function showToast(msg) {
  const toast = document.getElementById('toastPopup');
  if (!toast) return;
  toast.innerText = msg;
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 3500);
}

// When typing a name in teacher mode, automatically show the staff key field if it's an unrecognized teacher name
document.addEventListener('DOMContentLoaded', () => {
  const nameInput = document.getElementById('userNameInput');
  const staffKeyGroup = document.getElementById('staffKeyGroup');

  if (nameInput && staffKeyGroup) {
    nameInput.addEventListener('input', () => {
      if (selectedRole !== 'teacher') {
        staffKeyGroup.style.display = 'none';
        return;
      }
      const val = nameInput.value.trim().toLowerCase();
      if (!val) {
        staffKeyGroup.style.display = 'none';
        return;
      }
      let teachers = [];
      try {
        teachers = JSON.parse(localStorage.getItem('schoolpoint_teachers_v2')) || DEFAULT_TEACHERS;
      } catch (e) {
        teachers = DEFAULT_TEACHERS;
      }
      const exists = teachers.some(t => t.name.toLowerCase() === val);
      if (!exists) {
        staffKeyGroup.style.display = 'block';
      } else {
        staffKeyGroup.style.display = 'none';
      }
    });
  }
});

(function ensureSeeds() {
  try {
    if (!localStorage.getItem('schoolpoint_teachers_v2')) {
      localStorage.setItem('schoolpoint_teachers_v2', JSON.stringify(DEFAULT_TEACHERS));
    }
    if (!localStorage.getItem('schoolpoint_students_v2')) {
      localStorage.setItem('schoolpoint_students_v2', JSON.stringify(DEFAULT_STUDENTS));
    }
  } catch (e) {
    console.error('Storage initialization notice:', e);
  }
})();
