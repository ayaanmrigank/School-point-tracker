/**
 * SchoolPoint - Classroom Point Tracker & Snack Pass
 * 2D Hand-Drawn Doodle & Quick Draw Aesthetic
 */

// Default data seeds
const DEFAULT_TEACHERS = [
  { id: 'teach-anderson', name: 'Ms. Anderson', grade: '7', password: 'teach123', email: 'anderson@school.edu' },
  { id: 'teach-vance', name: 'Mr. Vance', grade: '6', password: 'teach123', email: 'vance@school.edu' },
  { id: 'teach-carter', name: 'Coach Carter', grade: '8', password: 'teach123', email: 'carter@school.edu' },
  { id: 'teach-brooks', name: 'Mrs. Brooks', grade: '8', password: 'teach123', email: 'brooks@school.edu' }
];

const DEFAULT_CLASSES = [
  // Grade 6
  {
    id: 'class-6a-sci',
    name: 'Period 1 - Earth & Space Science',
    grade: '6',
    code: 'G6-SCI-94812-A',
    teacherId: 'teach-vance',
    teacherName: 'Mr. Vance',
    room: 'Room 102'
  },
  {
    id: 'class-6b-mth',
    name: 'Period 3 - Math Foundations 6',
    grade: '6',
    code: 'G6-MTH-83921-B',
    teacherId: 'teach-vance',
    teacherName: 'Mr. Vance',
    room: 'Room 102'
  },
  // Grade 7
  {
    id: 'class-7a-sci',
    name: 'Period 2 - Life Science Explorers',
    grade: '7',
    code: 'G7-SCI-94820-K',
    teacherId: 'teach-anderson',
    teacherName: 'Ms. Anderson',
    room: 'Science Lab 204'
  },
  {
    id: 'class-7b-soc',
    name: 'Period 4 - Ancient World Civilizations',
    grade: '7',
    code: 'G7-SOC-72941-M',
    teacherId: 'teach-anderson',
    teacherName: 'Ms. Anderson',
    room: 'Room 208'
  },
  // Grade 8
  {
    id: 'class-8a-sci',
    name: 'Period 1 - Physical Science Lab',
    grade: '8',
    code: 'G8-SCI-61849-X',
    teacherId: 'teach-carter',
    teacherName: 'Coach Carter',
    room: 'Room 305'
  },
  {
    id: 'class-8b-eng',
    name: 'Period 5 - 8th Grade English & Lit',
    grade: '8',
    code: 'G8-ENG-51928-Z',
    teacherId: 'teach-brooks',
    teacherName: 'Mrs. Brooks',
    room: 'Room 310'
  }
];

const DEFAULT_STUDENTS = [
  {
    id: 'stud-maya',
    name: 'Maya Patel',
    grade: '7',
    password: 'student123',
    enrolledClasses: ['class-7a-sci', 'class-7b-soc'],
    classPoints: {
      'class-7a-sci': 15,
      'class-7b-soc': 9
    },
    totalRedeemedPoints: 0,
    history: [
      { id: 'tx-1', date: 'Yesterday', className: 'Period 2 - Life Science Explorers', amount: 5, reason: 'Great participation in lab' },
      { id: 'tx-2', date: 'Today', className: 'Period 2 - Life Science Explorers', amount: 10, reason: 'Completed science challenge' },
      { id: 'tx-3', date: 'Today', className: 'Period 4 - Ancient World Civilizations', amount: 9, reason: 'Group presentation leader' }
    ]
  },
  {
    id: 'stud-alex',
    name: 'Alex Johnson',
    grade: '7',
    password: 'student123',
    enrolledClasses: ['class-7a-sci'],
    classPoints: {
      'class-7a-sci': 12
    },
    totalRedeemedPoints: 10,
    history: [
      { id: 'tx-4', date: 'Today', className: 'Period 2 - Life Science Explorers', amount: 12, reason: 'Homework master + participation' }
    ]
  },
  {
    id: 'stud-leo',
    name: 'Leo Chen',
    grade: '6',
    password: 'student123',
    enrolledClasses: ['class-6a-sci', 'class-6b-mth'],
    classPoints: {
      'class-6a-sci': 18,
      'class-6b-mth': 7
    },
    totalRedeemedPoints: 0,
    history: [
      { id: 'tx-5', date: 'Today', className: 'Period 1 - Earth & Space Science', amount: 18, reason: 'Rock cycle project excellence' }
    ]
  },
  {
    id: 'stud-sophia',
    name: 'Sophia Brooks',
    grade: '8',
    password: 'student123',
    enrolledClasses: ['class-8a-sci', 'class-8b-eng'],
    classPoints: {
      'class-8a-sci': 22,
      'class-8b-eng': 14
    },
    totalRedeemedPoints: 10,
    history: [
      { id: 'tx-6', date: 'Today', className: 'Period 1 - Physical Science Lab', amount: 22, reason: 'Physics motion lab top score' }
    ]
  },
  {
    id: 'stud-jordan',
    name: 'Jordan Miller',
    grade: '7',
    password: 'student123',
    enrolledClasses: ['class-7a-sci'],
    classPoints: {
      'class-7a-sci': 8
    },
    totalRedeemedPoints: 0,
    history: [
      { id: 'tx-7', date: 'Today', className: 'Period 2 - Life Science Explorers', amount: 8, reason: 'Daily warm-ups completed' }
    ]
  }
];

const DEFAULT_PASSES = [
  {
    id: 'SNP-7829-4109',
    studentId: 'stud-alex',
    studentName: 'Alex Johnson',
    grade: '7',
    date: 'Nov 15, 2026',
    cost: 10,
    redeemed: false,
    rules: 'Can purchase snack for free under $1.'
  }
];

class PointTrackerApp {
  constructor() {
    this.classes = [];
    this.students = [];
    this.teachers = [];
    this.passes = [];

    this.currentUser = null;
    this.selectedClassId = null;
    this.activeTeacherGradeFilter = 'all';

    this.init();
  }

  init() {
    this.loadState();
    this.setupStorageListener();

    let savedSession = sessionStorage.getItem('schoolpoint_session');
    if (!savedSession) {
      savedSession = localStorage.getItem('schoolpoint_current_session');
    }

    if (!savedSession) {
      window.location.href = 'login.html';
      return;
    }

    try {
      const session = JSON.parse(savedSession);
      if (session.role === 'teacher') {
        const t = this.teachers.find(item => item.id === session.id);
        if (t) {
          this.loginTeacher(t);
        } else {
          window.location.href = 'login.html';
        }
      } else if (session.role === 'student') {
        const s = this.students.find(item => item.id === session.id);
        if (s) {
          this.loginStudent(s);
        } else {
          window.location.href = 'login.html';
        }
      } else {
        window.location.href = 'login.html';
      }
    } catch (e) {
      console.error("Session restore error", e);
      window.location.href = 'login.html';
    }
  }

  loadState() {
    try {
      const storedClasses = localStorage.getItem('schoolpoint_classes_v2');
      const storedStudents = localStorage.getItem('schoolpoint_students_v2');
      const storedTeachers = localStorage.getItem('schoolpoint_teachers_v2');
      const storedPasses = localStorage.getItem('schoolpoint_passes_v2');

      this.classes = storedClasses ? JSON.parse(storedClasses) : DEFAULT_CLASSES;
      this.students = storedStudents ? JSON.parse(storedStudents) : DEFAULT_STUDENTS;
      this.teachers = storedTeachers ? JSON.parse(storedTeachers) : DEFAULT_TEACHERS;
      this.passes = storedPasses ? JSON.parse(storedPasses) : DEFAULT_PASSES;

      if (!storedClasses) this.saveState();
    } catch (e) {
      console.warn("Using defaults due to parse error", e);
      this.classes = DEFAULT_CLASSES;
      this.students = DEFAULT_STUDENTS;
      this.teachers = DEFAULT_TEACHERS;
      this.passes = DEFAULT_PASSES;
    }
  }

  saveState() {
    localStorage.setItem('schoolpoint_classes_v2', JSON.stringify(this.classes));
    localStorage.setItem('schoolpoint_students_v2', JSON.stringify(this.students));
    localStorage.setItem('schoolpoint_teachers_v2', JSON.stringify(this.teachers));
    localStorage.setItem('schoolpoint_passes_v2', JSON.stringify(this.passes));
    localStorage.setItem('schoolpoint_passes', JSON.stringify(this.passes));
  }

  setupStorageListener() {
    window.addEventListener('storage', (event) => {
      if (event.key && event.key.startsWith('schoolpoint_')) {
        this.loadState();
        if (this.currentUser) {
          if (this.currentUser.role === 'teacher') {
            this.renderTeacherDashboard();
          } else if (this.currentUser.role === 'student') {
            const fresh = this.students.find(s => s.id === this.currentUser.data.id);
            if (fresh) this.currentUser.data = fresh;
            this.renderStudentDashboard();
          }
        }
      }
    });
  }

  showView(viewId) {
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
    const target = document.getElementById(viewId);
    if (target) target.classList.add('active');

    this.renderHeaderActions();
  }

  showHome() {
    if (!this.currentUser) {
      window.location.href = 'login.html';
    } else if (this.currentUser.role === 'teacher') {
      this.selectedClassId = null;
      this.showView('teacherView');
      this.renderTeacherDashboard();
    } else {
      this.showView('studentView');
      this.renderStudentDashboard();
    }
  }

  renderHeaderActions() {
    const container = document.getElementById('headerActions');
    if (!container) return;

    if (!this.currentUser) {
      container.innerHTML = `
        <button class="doodle-btn btn-yellow" onclick="window.location.href='login.html'">Sign In</button>
      `;
    } else {
      const isTeacher = this.currentUser.role === 'teacher';
      const icon = isTeacher ? '👩‍🏫' : '🎓';
      const name = this.currentUser.data.name;

      container.innerHTML = `
        <div class="user-badge-header">
          <span>${icon}</span>
          <span>${name}</span>
        </div>
        <button class="doodle-btn btn-yellow" style="padding: 6px 16px; font-size: 1rem;" onclick="app.logout()">
          <span>Sign Out</span>
          <svg class="pencil-sketch-circle" viewBox="0 0 120 50" preserveAspectRatio="none"><path d="M 10,25 C 10,8 35,5 60,5 C 85,5 110,8 110,25 C 110,42 85,45 60,45 C 35,45 10,42 10,25 Z"/></svg>
        </button>
      `;
    }
  }

  loginTeacher(teacherObj) {
    this.currentUser = { role: 'teacher', data: teacherObj };
    this.showView('teacherView');
    this.renderTeacherDashboard();
  }

  loginStudent(studentObj) {
    this.currentUser = { role: 'student', data: studentObj };
    this.showView('studentView');
    this.renderStudentDashboard();
  }

  logout() {
    this.currentUser = null;
    this.selectedClassId = null;
    sessionStorage.removeItem('schoolpoint_session');
    localStorage.removeItem('schoolpoint_current_session');
    window.location.href = 'login.html';
  }

  // ==========================================================================
  // MEDIUM-LONG UNIQUE CODE GENERATOR
  // ==========================================================================
  generateMediumLongCode(grade = '7', subjectHint = 'CLS') {
    const consonants = 'BCDFGHJKLMNPQRSTVWXYZ';
    let code = '';
    let isUnique = false;

    while (!isUnique) {
      const numPart = Math.floor(10000 + Math.random() * 90000);
      const charPart = consonants.charAt(Math.floor(Math.random() * consonants.length));
      code = `G${grade}-${subjectHint}-${numPart}-${charPart}`;

      if (!this.classes.some(c => c.code.toUpperCase() === code.toUpperCase())) {
        isUnique = true;
      }
    }
    return code;
  }

  generateRandomCodeInput() {
    const grade = document.getElementById('newClassGrade')?.value || '7';
    const name = document.getElementById('newClassName')?.value || '';
    
    let subjectHint = 'CLS';
    if (name.toLowerCase().includes('sci')) subjectHint = 'SCI';
    else if (name.toLowerCase().includes('math')) subjectHint = 'MTH';
    else if (name.toLowerCase().includes('eng') || name.toLowerCase().includes('lit')) subjectHint = 'ENG';
    else if (name.toLowerCase().includes('hist') || name.toLowerCase().includes('soc')) subjectHint = 'SOC';

    const newCode = this.generateMediumLongCode(grade, subjectHint);
    const codeInput = document.getElementById('newClassCode');
    if (codeInput) {
      codeInput.value = newCode;
      this.showToast(`New code: ${newCode}`, 'info');
    }
  }

  regenerateCurrentClassCode() {
    if (!this.selectedClassId) return;
    const cls = this.classes.find(c => c.id === this.selectedClassId);
    if (!cls) return;

    let subjectHint = 'CLS';
    if (cls.name.toLowerCase().includes('sci')) subjectHint = 'SCI';
    else if (cls.name.toLowerCase().includes('math')) subjectHint = 'MTH';
    else if (cls.name.toLowerCase().includes('eng')) subjectHint = 'ENG';
    else if (cls.name.toLowerCase().includes('soc') || cls.name.toLowerCase().includes('hist')) subjectHint = 'SOC';

    const brandNewCode = this.generateMediumLongCode(cls.grade, subjectHint);
    cls.code = brandNewCode;
    this.saveState();

    document.getElementById('rosterClassCode').innerText = brandNewCode;
    this.showToast(`New class code generated: ${brandNewCode}`, 'success');
  }

  copyCurrentClassCode() {
    const code = document.getElementById('rosterClassCode')?.innerText;
    if (code) {
      this.copyText(code, `Class code ${code} copied! Share it with your students.`);
    }
  }

  // ==========================================================================
  // TEACHER DASHBOARD (2D DOODLE)
  // ==========================================================================
  renderTeacherDashboard() {
    if (!this.currentUser || this.currentUser.role !== 'teacher') return;

    const teacher = this.currentUser.data;
    const nameEl = document.getElementById('teacherDisplayName');
    if (nameEl) nameEl.innerText = `Welcome, ${teacher.name}`;

    this.updateGradeCounts();

    if (this.selectedClassId) {
      document.getElementById('teacherClassesGrid').style.display = 'none';
      document.querySelector('.grade-tabs-bar').style.display = 'none';
      document.getElementById('teacherRosterSection').style.display = 'block';
      this.renderClassRoster(this.selectedClassId);
    } else {
      document.getElementById('teacherClassesGrid').style.display = 'grid';
      document.querySelector('.grade-tabs-bar').style.display = 'block';
      document.getElementById('teacherRosterSection').style.display = 'none';
      this.renderClassesGrid();
    }
  }

  updateGradeCounts() {
    const allCount = this.classes.length;
    const g6Count = this.classes.filter(c => String(c.grade) === '6').length;
    const g7Count = this.classes.filter(c => String(c.grade) === '7').length;
    const g8Count = this.classes.filter(c => String(c.grade) === '8').length;

    document.getElementById('countAllClasses').innerText = allCount;
    document.getElementById('countGrade6').innerText = g6Count;
    document.getElementById('countGrade7').innerText = g7Count;
    document.getElementById('countGrade8').innerText = g8Count;
  }

  filterTeacherGrade(grade) {
    this.activeTeacherGradeFilter = grade;
    document.querySelectorAll('.grade-tab-2d').forEach(btn => {
      if (btn.getAttribute('data-grade') === grade) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    this.renderClassesGrid();
  }

  renderClassesGrid() {
    const container = document.getElementById('teacherClassesGrid');
    if (!container) return;

    let filtered = this.classes;
    if (this.activeTeacherGradeFilter !== 'all') {
      filtered = this.classes.filter(c => String(c.grade) === this.activeTeacherGradeFilter);
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="doodle-card" style="grid-column: 1 / -1; text-align: center; padding: 40px;">
          <div style="font-size: 3rem; margin-bottom: 8px;">📚</div>
          <h4 style="font-family: var(--font-heading); font-size: 1.6rem;">No classes found for Grade ${this.activeTeacherGradeFilter}</h4>
          <p style="color: #555; margin-bottom: 16px;">Click "+ Create New Class" to draw a new class group!</p>
          <button class="doodle-btn btn-pink" onclick="app.openCreateClassModal()">+ Create Class</button>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(cls => {
      const enrolledCount = this.students.filter(s => s.enrolledClasses.includes(cls.id)).length;
      const totalPtsAwarded = this.students.reduce((acc, s) => {
        return acc + (s.classPoints[cls.id] || 0);
      }, 0);

      const gradeClass = `grade-${cls.grade}`;

      return `
        <div class="class-card-2d">
          <div class="doodle-pin"></div>
          <div class="class-card-header">
            <span class="grade-badge ${gradeClass}">Grade ${cls.grade}</span>
            <span class="doodle-pill pill-yellow" title="Medium-long Student Join Code">
              🔑 ${cls.code}
            </span>
          </div>

          <h3 class="class-title-2d">${cls.name}</h3>
          <p class="class-desc-2d">${cls.room || 'Classroom'} • Teacher: ${cls.teacherName}</p>

          <div class="class-meta-box">
            <div class="meta-stat-2d">
              <div class="meta-num-2d">${enrolledCount}</div>
              <div class="meta-label-2d">Students</div>
            </div>
            <div class="meta-stat-2d">
              <div class="meta-num-2d">⭐ ${totalPtsAwarded}</div>
              <div class="meta-label-2d">Total Points</div>
            </div>
          </div>

          <div style="display: flex; gap: 8px; margin-top: auto;">
            <button class="doodle-btn btn-purple" style="flex: 1;" onclick="app.openClassRoster('${cls.id}')">
              <span>Open Class Roster &rarr;</span>
              <svg class="pencil-sketch-circle" viewBox="0 0 180 50" preserveAspectRatio="none"><path d="M 10,25 C 10,8 45,5 90,5 C 135,5 170,8 170,25 C 170,42 135,45 90,45 C 45,45 10,42 10,25 Z"/></svg>
            </button>
            <button class="doodle-btn btn-yellow" style="padding: 10px 14px;" onclick="app.copyText('${cls.code}', 'Class code ${cls.code} copied!')" title="Copy Code">
              📋
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  openClassRoster(classId) {
    this.selectedClassId = classId;
    this.renderTeacherDashboard();
  }

  backToClassesGrid() {
    this.selectedClassId = null;
    this.renderTeacherDashboard();
  }

  renderClassRoster(classId) {
    const cls = this.classes.find(c => c.id === classId);
    if (!cls) return;

    document.getElementById('rosterClassName').innerText = cls.name;
    document.getElementById('rosterGradeBadge').innerText = `Grade ${cls.grade}`;
    document.getElementById('rosterGradeBadge').className = `grade-badge grade-${cls.grade}`;
    document.getElementById('rosterClassCode').innerText = cls.code;

    const searchVal = (document.getElementById('rosterSearchInput')?.value || '').toLowerCase().trim();
    let classStudents = this.students.filter(s => s.enrolledClasses.includes(classId));

    if (searchVal) {
      classStudents = classStudents.filter(s => s.name.toLowerCase().includes(searchVal));
    }

    const tbody = document.getElementById('rosterTableBody');
    const emptyState = document.getElementById('rosterEmptyState');

    if (classStudents.length === 0) {
      tbody.innerHTML = '';
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';
    tbody.innerHTML = classStudents.map(student => {
      const classPts = student.classPoints[classId] || 0;
      const totalPts = this.getStudentTotalPoints(student.id);

      return `
        <tr>
          <td>
            <div style="font-family: var(--font-heading); font-weight: 900; font-size: 1.25rem;">${student.name}</div>
            <div style="font-size: 0.85rem; color: #555;">Password: <strong>${student.password || 'student123'}</strong></div>
          </td>
          <td>
            <span class="grade-badge grade-${student.grade}">Grade ${student.grade}</span>
          </td>
          <td>
            <span class="doodle-pill pill-yellow" style="font-size: 1.25rem;">
              ⭐ ${classPts} pts
            </span>
          </td>
          <td>
            <strong style="font-size: 1.15rem;">${totalPts} total</strong>
          </td>
          <td>
            <div style="display: flex; align-items: center; gap: 6px;">
              <button class="btn-ctrl-2d btn-pink" onclick="app.adjustPoints('${student.id}', '${classId}', -1)" title="Deduct 1 point">&minus;</button>
              <button class="btn-ctrl-2d btn-yellow" onclick="app.adjustPoints('${student.id}', '${classId}', 1)" title="Add 1 point">&plus;</button>
              <button class="doodle-btn btn-cyan" style="padding: 4px 12px; font-size: 0.95rem;" onclick="app.openCustomPointsModal('${student.id}', '${classId}')">
                <span>&plusmn; Custom</span>
              </button>
            </div>
          </td>
          <td>
            <button class="doodle-btn btn-yellow" style="padding: 4px 10px; font-size: 0.9rem;" onclick="app.viewStudentHistory('${student.id}')">
              History
            </button>
          </td>
          <td style="text-align: right;">
            <!-- TEACHER-ONLY REMOVE BUTTON -->
            <button class="doodle-btn btn-pink" style="padding: 4px 12px; font-size: 0.9rem;" onclick="app.promptRemoveStudent('${student.id}', '${classId}')" title="Only teachers can remove students">
              🗑️ Remove
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  searchRosterStudents(val) {
    if (this.selectedClassId) {
      this.renderClassRoster(this.selectedClassId);
    }
  }

  // ==========================================================================
  // TEACHER-ONLY STUDENT REMOVAL
  // ==========================================================================
  promptRemoveStudent(studentId, classId) {
    const student = this.students.find(s => s.id === studentId);
    const cls = this.classes.find(c => c.id === classId);
    if (!student || !cls) return;

    document.getElementById('removeStudentId').value = studentId;
    document.getElementById('removeClassId').value = classId;
    document.getElementById('removeStudentName').innerText = student.name;
    document.getElementById('removeClassName').innerText = cls.name;

    this.openModal('removeStudentModal');
  }

  confirmRemoveStudent() {
    const studentId = document.getElementById('removeStudentId').value;
    const classId = document.getElementById('removeClassId').value;

    const student = this.students.find(s => s.id === studentId);
    const cls = this.classes.find(c => c.id === classId);

    if (student && cls) {
      student.enrolledClasses = student.enrolledClasses.filter(id => id !== classId);

      this.saveState();
      this.closeModal('removeStudentModal');
      this.showToast(`Removed ${student.name} from ${cls.name}`, 'info');

      if (this.selectedClassId === classId) {
        this.renderClassRoster(classId);
      }
    }
  }

  // ==========================================================================
  // POINT ADJUSTMENTS (+ / - / CUSTOM)
  // ==========================================================================
  adjustPoints(studentId, classId, delta, reason = null) {
    const student = this.students.find(s => s.id === studentId);
    const cls = this.classes.find(c => c.id === classId);
    if (!student || !cls) return;

    if (!student.classPoints) student.classPoints = {};
    const oldPts = student.classPoints[classId] || 0;
    const newPts = Math.max(0, oldPts + delta);
    student.classPoints[classId] = newPts;

    if (!student.history) student.history = [];
    const reasonText = reason || (delta > 0 ? 'Class reward / doodle points' : 'Point deduction');
    const dateFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', Today';

    student.history.unshift({
      id: 'tx-' + Date.now(),
      date: dateFormatted,
      classId: classId,
      className: cls.name,
      amount: delta,
      reason: reasonText
    });

    this.saveState();

    if (this.selectedClassId === classId) {
      this.renderClassRoster(classId);
    }

    const sign = delta > 0 ? `+${delta}` : `${delta}`;
    this.showToast(`${sign} points for ${student.name}!`, delta > 0 ? 'success' : 'info');
  }

  openCustomPointsModal(studentId, classId) {
    const student = this.students.find(s => s.id === studentId);
    const cls = this.classes.find(c => c.id === classId);
    if (!student || !cls) return;

    document.getElementById('customPointStudentId').value = studentId;
    document.getElementById('customPointClassId').value = classId;
    document.getElementById('customPointStudentName').innerText = `${student.name} (${cls.name})`;
    document.getElementById('customPointCurrentValue').innerText = `${student.classPoints[classId] || 0} pts`;
    document.getElementById('customAmountInput').value = '5';
    document.getElementById('customReasonInput').value = '';

    this.openModal('customPointsModal');
  }

  fillCustomAmount(val) {
    const input = document.getElementById('customAmountInput');
    if (input) input.value = val;
  }

  stepCustomAmount(step) {
    const input = document.getElementById('customAmountInput');
    if (input) {
      const current = parseInt(input.value) || 0;
      input.value = current + step;
    }
  }

  fillCustomReason(reason) {
    const input = document.getElementById('customReasonInput');
    if (input) input.value = reason;
  }

  handleApplyCustomPoints(e) {
    e.preventDefault();
    const studentId = document.getElementById('customPointStudentId').value;
    const classId = document.getElementById('customPointClassId').value;
    const amount = parseInt(document.getElementById('customAmountInput').value, 10);
    const reason = document.getElementById('customReasonInput').value.trim();

    if (isNaN(amount) || amount === 0) {
      this.showToast('Please enter a non-zero point amount', 'error');
      return;
    }

    this.adjustPoints(studentId, classId, amount, reason);
    this.closeModal('customPointsModal');
  }

  // ==========================================================================
  // CREATE CLASS & ADD STUDENT
  // ==========================================================================
  openCreateClassModal() {
    document.getElementById('newClassName').value = '';
    document.getElementById('newClassDesc').value = '';
    this.generateRandomCodeInput();
    this.openModal('createClassModal');
  }

  handleCreateClass(e) {
    e.preventDefault();
    const name = document.getElementById('newClassName').value.trim();
    const grade = document.getElementById('newClassGrade').value;
    const code = document.getElementById('newClassCode').value.trim().toUpperCase();
    const desc = document.getElementById('newClassDesc').value.trim();

    if (this.classes.some(c => c.code.toUpperCase() === code)) {
      this.showToast('Class code already exists. Click 🎲 for a different code.', 'error');
      return;
    }

    const teacher = this.currentUser.data;
    const newClass = {
      id: 'class-' + Date.now().toString(36),
      name: name,
      grade: grade,
      code: code,
      teacherId: teacher.id,
      teacherName: teacher.name,
      room: desc || `Grade ${grade} Classroom`
    };

    this.classes.push(newClass);
    this.saveState();
    this.closeModal('createClassModal');
    this.showToast(`Class "${name}" created with code ${code}!`, 'success');
    this.renderTeacherDashboard();
  }

  openAddStudentModal() {
    if (!this.selectedClassId) return;
    const cls = this.classes.find(c => c.id === this.selectedClassId);
    document.getElementById('newStudentName').value = '';
    document.getElementById('newStudentPassword').value = 'student123';
    if (cls) {
      document.getElementById('newStudentGrade').value = cls.grade;
    }
    document.getElementById('newStudentInitialPoints').value = '0';
    this.openModal('addStudentModal');
  }

  handleAddStudentToClass(e) {
    e.preventDefault();
    if (!this.selectedClassId) return;

    const name = document.getElementById('newStudentName').value.trim();
    const password = document.getElementById('newStudentPassword').value.trim() || 'student123';
    const grade = document.getElementById('newStudentGrade').value;
    const initialPts = parseInt(document.getElementById('newStudentInitialPoints').value, 10) || 0;

    if (!name) return;

    let student = this.students.find(s => s.name.toLowerCase() === name.toLowerCase());

    if (!student) {
      student = {
        id: 'stud-' + Date.now().toString(36),
        name: name,
        grade: grade,
        password: password,
        enrolledClasses: [this.selectedClassId],
        classPoints: { [this.selectedClassId]: initialPts },
        totalRedeemedPoints: 0,
        history: initialPts > 0 ? [{
          id: 'tx-' + Date.now(),
          date: 'Today',
          classId: this.selectedClassId,
          className: this.classes.find(c => c.id === this.selectedClassId)?.name || 'Class',
          amount: initialPts,
          reason: 'Welcome points'
        }] : []
      };
      this.students.push(student);
    } else {
      if (!student.enrolledClasses.includes(this.selectedClassId)) {
        student.enrolledClasses.push(this.selectedClassId);
      }
      student.password = password;
      if (!student.classPoints) student.classPoints = {};
      student.classPoints[this.selectedClassId] = (student.classPoints[this.selectedClassId] || 0) + initialPts;
    }

    this.saveState();
    this.closeModal('addStudentModal');
    this.showToast(`Added ${name} to class!`, 'success');
    this.renderClassRoster(this.selectedClassId);
  }

  viewStudentHistory(studentId) {
    const student = this.students.find(s => s.id === studentId);
    if (!student) return;

    document.getElementById('historyStudentName').innerText = student.name;
    const container = document.getElementById('historyListContainer');
    const history = student.history || [];

    if (history.length === 0) {
      container.innerHTML = '<p style="color: #666; padding: 20px; text-align: center;">No points activity recorded yet.</p>';
    } else {
      container.innerHTML = history.map(item => {
        const isPos = item.amount >= 0;
        const sign = isPos ? `+${item.amount}` : `${item.amount}`;
        const color = isPos ? '#15803d' : '#ef4444';
        const bg = isPos ? 'var(--color-yellow)' : '#fee2e2';

        return `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-bottom: 2px dashed #000;">
            <div>
              <div style="font-family: var(--font-heading); font-weight: 900; font-size: 1.15rem;">${item.className || 'Class Activity'}</div>
              <div style="font-size: 0.95rem; color: #555;">${item.reason || 'Point adjustment'} • ${item.date}</div>
            </div>
            <div style="font-family: var(--font-heading); font-weight: 900; font-size: 1.25rem; color: #000; background: ${bg}; border: 2px solid #000; padding: 2px 10px; border-radius: 9999px;">
              ${sign} pts
            </div>
          </div>
        `;
      }).join('');
    }

    this.openModal('historyModal');
  }

  // ==========================================================================
  // STUDENT DASHBOARD (2D DOODLE)
  // ==========================================================================
  renderStudentDashboard() {
    if (!this.currentUser || this.currentUser.role !== 'student') return;

    const student = this.students.find(s => s.id === this.currentUser.data.id) || this.currentUser.data;
    this.currentUser.data = student;

    document.getElementById('studentDisplayName').innerText = `Welcome back, ${student.name}!`;
    document.getElementById('studentGradeText').innerText = `Grade ${student.grade} Student`;

    const totalPoints = this.getStudentTotalPoints(student.id);
    document.getElementById('studentTotalPoints').innerText = totalPoints;

    const badgeEl = document.getElementById('snackEligibilityBadge');
    const redeemBtn = document.getElementById('btnRedeemSnackPass');
    const redeemHint = document.getElementById('redeemHintText');

    const passCount = Math.floor(totalPoints / 10);
    if (totalPoints >= 10) {
      badgeEl.innerText = `Eligible for ${passCount} Snack Pass${passCount > 1 ? 'es' : ''}! 🎟️`;
      redeemBtn.disabled = false;
      redeemBtn.style.opacity = '1';
      redeemBtn.innerHTML = `<span>🎟️ Buy Snack Pass (10 Points)</span><svg class="pencil-sketch-circle" viewBox="0 0 280 70" preserveAspectRatio="none"><path d="M 20,35 C 18,12 85,6 140,7 C 200,8 265,12 268,35 C 270,56 220,62 140,61 C 60,60 12,54 14,32 C 16,14 85,8 145,10 C 205,12 268,18 265,38 C 260,58 190,64 135,63 C 50,61 22,48 22,34" /></svg>`;
      redeemHint.innerText = `You have ${totalPoints} points! Buying a pass will cost 10 points.`;
      redeemHint.style.color = '#000';
    } else {
      const needed = 10 - totalPoints;
      badgeEl.innerText = `Need ${needed} more points for a Snack Pass`;
      redeemBtn.disabled = true;
      redeemBtn.style.opacity = '0.6';
      redeemBtn.innerHTML = `<span>🔒 Need ${needed} More Points</span>`;
      redeemHint.innerText = `Earn points in your classes to unlock your Snack Pass voucher!`;
      redeemHint.style.color = '#666';
    }

    this.renderStudentEnrolledClasses(student);
    this.renderStudentPasses(student.id);
  }

  getStudentTotalPoints(studentId) {
    const student = this.students.find(s => s.id === studentId);
    if (!student) return 0;

    let earned = 0;
    if (student.classPoints) {
      for (const classId in student.classPoints) {
        earned += (student.classPoints[classId] || 0);
      }
    }
    const redeemed = student.totalRedeemedPoints || 0;
    return Math.max(0, earned - redeemed);
  }

  renderStudentEnrolledClasses(student) {
    const container = document.getElementById('studentClassesGrid');
    const countEl = document.getElementById('studentEnrolledCount');
    if (!container) return;

    const enrolledList = student.enrolledClasses || [];
    countEl.innerText = `Enrolled in ${enrolledList.length} class${enrolledList.length !== 1 ? 'es' : ''}`;

    if (enrolledList.length === 0) {
      container.innerHTML = `
        <div class="doodle-card" style="grid-column: 1 / -1; text-align: center; padding: 36px;">
          <div style="font-size: 3rem; margin-bottom: 8px;">🎒</div>
          <h4 style="font-family: var(--font-heading); font-size: 1.6rem;">You have not joined any classes yet!</h4>
          <p style="color: #666;">Ask your teacher for their medium-long class code and enter it above.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = enrolledList.map(classId => {
      const cls = this.classes.find(c => c.id === classId);
      if (!cls) return '';

      const pts = student.classPoints ? (student.classPoints[classId] || 0) : 0;
      const gradeClass = `grade-${cls.grade}`;

      return `
        <div class="class-card-2d">
          <div class="doodle-pin"></div>
          <div class="class-card-header">
            <span class="grade-badge ${gradeClass}">Grade ${cls.grade}</span>
            <span class="doodle-pill pill-yellow">${cls.code}</span>
          </div>

          <div>
            <h3 class="class-title-2d">${cls.name}</h3>
            <div style="font-size: 0.95rem; color: #555;">Teacher: ${cls.teacherName} • ${cls.room || 'Classroom'}</div>
          </div>

          <div style="background: var(--color-yellow-light); border: 2px dashed #000; padding: 12px 16px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; margin: 12px 0;">
            <span style="font-family: var(--font-heading); font-size: 1rem; font-weight: 800; text-transform: uppercase;">Your Points</span>
            <span style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 900;">⭐ ${pts} pts</span>
          </div>

          <div style="font-size: 0.88rem; color: #666; text-align: right; font-weight: 700;">
            🔒 Enrolled • Only your teacher can remove you
          </div>
        </div>
      `;
    }).join('');
  }

  handleJoinClass(e) {
    e.preventDefault();
    if (!this.currentUser || this.currentUser.role !== 'student') return;

    const input = document.getElementById('joinClassCodeInput');
    const enteredCode = input.value.trim().toUpperCase();
    if (!enteredCode) return;

    const targetClass = this.classes.find(c => c.code.toUpperCase() === enteredCode);
    if (!targetClass) {
      this.showToast(`No class found with code "${enteredCode}". Please check with your teacher.`, 'error');
      return;
    }

    const student = this.currentUser.data;
    if (!student.enrolledClasses) student.enrolledClasses = [];

    if (student.enrolledClasses.includes(targetClass.id)) {
      this.showToast(`You are already enrolled in ${targetClass.name}!`, 'info');
      input.value = '';
      return;
    }

    student.enrolledClasses.push(targetClass.id);
    if (!student.classPoints) student.classPoints = {};
    if (student.classPoints[targetClass.id] === undefined) {
      student.classPoints[targetClass.id] = 0;
    }

    this.saveState();
    input.value = '';
    this.showToast(`Connected to "${targetClass.name}"!`, 'success');
    this.renderStudentDashboard();
  }

  // ==========================================================================
  // SNACK PASS REDEMPTION & WEBSITE LOADER
  // ==========================================================================
  promptRedeemSnackPass() {
    if (!this.currentUser || this.currentUser.role !== 'student') return;

    const student = this.currentUser.data;
    const totalPoints = this.getStudentTotalPoints(student.id);

    if (totalPoints < 10) {
      this.showToast(`You need 10 points to buy a Snack Pass.`, 'error');
      return;
    }

    this.openModal('redeemPromptModal');
  }

  confirmRedeemAndLoadPass(loadWebsiteNow) {
    const student = this.currentUser.data;
    const totalPoints = this.getStudentTotalPoints(student.id);

    if (totalPoints < 10) {
      this.showToast('Insufficient points to redeem pass', 'error');
      this.closeModal('redeemPromptModal');
      return;
    }

    student.totalRedeemedPoints = (student.totalRedeemedPoints || 0) + 10;

    const randCode = 'SNP-' + Math.floor(1000 + Math.random() * 9000) + '-' + Math.floor(1000 + Math.random() * 9000);
    const dateStr = new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

    const newPass = {
      id: randCode,
      studentId: student.id,
      studentName: student.name,
      grade: student.grade,
      date: dateStr,
      cost: 10,
      redeemed: false,
      rules: 'Can purchase snack for free under $1.'
    };

    if (!this.passes) this.passes = [];
    this.passes.push(newPass);

    if (!student.history) student.history = [];
    student.history.unshift({
      id: 'tx-' + Date.now(),
      date: 'Today',
      className: 'School Cafeteria Reward',
      amount: -10,
      reason: `Redeemed Official Snack Pass (${randCode}) - Can purchase snack for free under $1.`
    });

    this.saveState();
    this.closeModal('redeemPromptModal');
    this.renderStudentDashboard();

    this.showToast(`Snack Pass redeemed! 10 points deducted.`, 'success');

    const passUrl = `pass.html?id=${encodeURIComponent(newPass.id)}`;

    if (loadWebsiteNow) {
      window.open(passUrl, '_blank');
    } else {
      this.showToast(`Pass ready in "My Purchased Snack Passes"!`, 'info');
    }
  }

  renderStudentPasses(studentId) {
    const container = document.getElementById('studentPassesList');
    if (!container) return;

    const myPasses = (this.passes || []).filter(p => p.studentId === studentId);

    if (myPasses.length === 0) {
      container.innerHTML = `
        <div class="doodle-card" style="grid-column: 1 / -1; text-align: center; padding: 28px;">
          <p style="color: #666; font-size: 1.1rem;">No snack passes purchased yet. Buy one for 10 points above!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = myPasses.map(pass => {
      const isUsed = pass.redeemed;
      const statusBadge = isUsed 
        ? `<span class="doodle-pill" style="background: #e2e8f0;">REDEEMED</span>`
        : `<span class="doodle-pill pill-yellow">ACTIVE / VALID</span>`;

      return `
        <div class="class-card-2d">
          <div class="doodle-pin"></div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span style="font-family: monospace; font-weight: 900; font-size: 1.15rem;">🎟️ ${pass.id}</span>
            ${statusBadge}
          </div>

          <div style="background: var(--color-yellow-light); border: 2px dashed #000; padding: 10px 14px; border-radius: 10px; font-size: 1.05rem; font-weight: 800; margin-bottom: 12px;">
            <strong>Rule:</strong> Can purchase snack for free under $1.00
          </div>

          <div style="font-size: 0.95rem; color: #555; margin-bottom: 14px;">
            Issued: ${pass.date} • Cost: 10 Points
          </div>

          <a href="pass.html?id=${encodeURIComponent(pass.id)}" target="_blank" class="doodle-btn btn-purple" style="text-align: center; text-decoration: none; padding: 8px 16px; font-size: 1.05rem; display: block;">
            <span>Load Pass Website ↗</span>
            <svg class="pencil-sketch-circle" viewBox="0 0 180 50" preserveAspectRatio="none"><path d="M 10,25 C 10,8 45,5 90,5 C 135,5 170,8 170,25 C 170,42 135,45 90,45 C 45,45 10,42 10,25 Z"/></svg>
          </a>
        </div>
      `;
    }).join('');
  }

  // ==========================================================================
  // UTILITIES
  // ==========================================================================
  openModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.add('active');
  }

  closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.remove('active');
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-2d';
    const icon = type === 'success' ? '✅' : type === 'error' ? '⚠️' : '✏️';
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        this.showToast(successMsg || 'Copied to clipboard!', 'success');
      }).catch(() => {
        this.fallbackCopy(text, successMsg);
      });
    } else {
      this.fallbackCopy(text, successMsg);
    }
  }

  fallbackCopy(text, successMsg) {
    const temp = document.createElement('textarea');
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    this.showToast(successMsg || 'Copied to clipboard!', 'success');
  }
}

const app = new PointTrackerApp();
window.app = app;
