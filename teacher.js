/**
 * SchoolPoint - Teacher Portal Controller (teacher.html)
 * Dedicated standalone page for teachers.
 */

// Utility to sanitize HTML and prevent XSS injection
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Default data seeds
const DEFAULT_TEACHERS = [
  { id: 'teach-anderson', name: 'Ms. Anderson', grade: '7', password: 'teach123', email: 'anderson@school.edu' },
  { id: 'teach-vance', name: 'Mr. Vance', grade: '6', password: 'teach123', email: 'vance@school.edu' },
  { id: 'teach-carter', name: 'Coach Carter', grade: '8', password: 'teach123', email: 'carter@school.edu' },
  { id: 'teach-brooks', name: 'Mrs. Brooks', grade: '8', password: 'teach123', email: 'brooks@school.edu' }
];

const DEFAULT_CLASSES = [
  { id: 'class-6a-sci', name: 'Period 1 - Earth & Space Science', grade: '6', code: 'G6-SCI-94812-A', teacherId: 'teach-vance', teacherName: 'Mr. Vance', room: 'Room 102' },
  { id: 'class-6b-mth', name: 'Period 3 - Math Foundations 6', grade: '6', code: 'G6-MTH-83921-B', teacherId: 'teach-vance', teacherName: 'Mr. Vance', room: 'Room 102' },
  { id: 'class-7a-sci', name: 'Period 2 - Life Science Explorers', grade: '7', code: 'G7-SCI-94820-K', teacherId: 'teach-anderson', teacherName: 'Ms. Anderson', room: 'Science Lab 204' },
  { id: 'class-7b-soc', name: 'Period 4 - Ancient World Civilizations', grade: '7', code: 'G7-SOC-72941-M', teacherId: 'teach-anderson', teacherName: 'Ms. Anderson', room: 'Room 208' },
  { id: 'class-8a-sci', name: 'Period 1 - Physical Science Lab', grade: '8', code: 'G8-SCI-61849-X', teacherId: 'teach-carter', teacherName: 'Coach Carter', room: 'Room 305' },
  { id: 'class-8b-eng', name: 'Period 5 - 8th Grade English & Lit', grade: '8', code: 'G8-ENG-51928-Z', teacherId: 'teach-brooks', teacherName: 'Mrs. Brooks', room: 'Room 310' }
];

const DEFAULT_STUDENTS = [
  {
    id: 'stud-maya', name: 'Maya Patel', grade: '7', password: 'student123',
    enrolledClasses: ['class-7a-sci', 'class-7b-soc'],
    classPoints: { 'class-7a-sci': 15, 'class-7b-soc': 9 }, totalRedeemedPoints: 0,
    history: []
  },
  {
    id: 'stud-alex', name: 'Alex Johnson', grade: '7', password: 'student123',
    enrolledClasses: ['class-7a-sci'],
    classPoints: { 'class-7a-sci': 12 }, totalRedeemedPoints: 10,
    history: []
  },
  {
    id: 'stud-leo', name: 'Leo Chen', grade: '6', password: 'student123',
    enrolledClasses: ['class-6a-sci', 'class-6b-mth'],
    classPoints: { 'class-6a-sci': 18, 'class-6b-mth': 7 }, totalRedeemedPoints: 0,
    history: []
  },
  {
    id: 'stud-sophia', name: 'Sophia Brooks', grade: '8', password: 'student123',
    enrolledClasses: ['class-8a-sci', 'class-8b-eng'],
    classPoints: { 'class-8a-sci': 22, 'class-8b-eng': 14 }, totalRedeemedPoints: 10,
    history: []
  },
  {
    id: 'stud-jordan', name: 'Jordan Miller', grade: '7', password: 'student123',
    enrolledClasses: ['class-7a-sci'],
    classPoints: { 'class-7a-sci': 8 }, totalRedeemedPoints: 0,
    history: []
  }
];

class TeacherPortalApp {
  constructor() {
    this.classes = [];
    this.students = [];
    this.teachers = [];
    this.currentTeacher = null;
    this.selectedClassId = null;
    this.activeGradeFilter = 'all';

    this.init();
  }

  init() {
    this.loadState();
    this.setupStorageListener();

    // Verify session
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
      if (session.role !== 'teacher') {
        // A student tried to open teacher.html
        window.location.href = 'student.html';
        return;
      }
      const t = this.teachers.find(item => item.id === session.id);
      if (t) {
        this.currentTeacher = t;
        this.renderDashboard();
      } else {
        window.location.href = 'login.html';
      }
    } catch (e) {
      console.error(e);
      window.location.href = 'login.html';
    }
  }

  loadState() {
    try {
      this.classes = JSON.parse(localStorage.getItem('schoolpoint_classes_v2')) || DEFAULT_CLASSES;
      this.students = JSON.parse(localStorage.getItem('schoolpoint_students_v2')) || DEFAULT_STUDENTS;
      this.teachers = JSON.parse(localStorage.getItem('schoolpoint_teachers_v2')) || DEFAULT_TEACHERS;

      if (!localStorage.getItem('schoolpoint_classes_v2')) {
        this.saveState();
      }
    } catch (e) {
      this.classes = DEFAULT_CLASSES;
      this.students = DEFAULT_STUDENTS;
      this.teachers = DEFAULT_TEACHERS;
    }
  }

  saveState() {
    localStorage.setItem('schoolpoint_classes_v2', JSON.stringify(this.classes));
    localStorage.setItem('schoolpoint_students_v2', JSON.stringify(this.students));
    localStorage.setItem('schoolpoint_teachers_v2', JSON.stringify(this.teachers));
  }

  setupStorageListener() {
    window.addEventListener('storage', (e) => {
      if (e.key && e.key.startsWith('schoolpoint_')) {
        this.loadState();
        if (this.currentTeacher) {
          this.renderDashboard();
        }
      }
    });
  }

  logout() {
    this.currentTeacher = null;
    this.selectedClassId = null;
    sessionStorage.removeItem('schoolpoint_session');
    localStorage.removeItem('schoolpoint_current_session');
    window.location.href = 'login.html';
  }

  showAllClasses() {
    this.selectedClassId = null;
    this.renderDashboard();
  }

  renderDashboard() {
    if (!this.currentTeacher) return;

    document.getElementById('teacherNavName').innerText = this.currentTeacher.name;
    document.getElementById('teacherDisplayName').innerText = `Welcome, ${this.currentTeacher.name}`;

    this.updateGradeCounts();

    if (this.selectedClassId) {
      document.getElementById('teacherClassesGrid').style.display = 'none';
      document.getElementById('gradeTabsBar').style.display = 'none';
      document.getElementById('teacherRosterSection').style.display = 'block';
      this.renderClassRoster(this.selectedClassId);
    } else {
      document.getElementById('teacherClassesGrid').style.display = 'grid';
      document.getElementById('gradeTabsBar').style.display = 'block';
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

  filterGrade(grade) {
    this.activeGradeFilter = grade;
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
    if (this.activeGradeFilter !== 'all') {
      filtered = this.classes.filter(c => String(c.grade) === this.activeGradeFilter);
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="doodle-card" style="grid-column: 1 / -1; text-align: center; padding: 40px;">
          <div style="font-size: 3rem; margin-bottom: 8px;">📚</div>
          <h4 style="font-family: var(--font-heading); font-size: 1.6rem;">No classes found for Grade ${this.activeGradeFilter}</h4>
          <p style="color: #555; margin-bottom: 16px;">Click "+ Create New Class" to draw a new class group!</p>
          <button class="doodle-btn btn-pink" onclick="teacherApp.openCreateClassModal()">+ Create Class</button>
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
            <button class="doodle-btn btn-purple" style="flex: 1;" onclick="teacherApp.openClassRoster('${cls.id}')">
              <span>Open Class Roster &rarr;</span>
              <svg class="pencil-sketch-circle" viewBox="0 0 180 50" preserveAspectRatio="none"><path d="M 10,25 C 10,8 45,5 90,5 C 135,5 170,8 170,25 C 170,42 135,45 90,45 C 45,45 10,42 10,25 Z"/></svg>
            </button>
            <button class="doodle-btn btn-yellow" style="padding: 10px 14px;" onclick="teacherApp.copyText('${cls.code}', 'Class code ${cls.code} copied!')" title="Copy Code">
              📋
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  openClassRoster(classId) {
    this.selectedClassId = classId;
    this.renderDashboard();
  }

  backToClassesGrid() {
    this.selectedClassId = null;
    this.renderDashboard();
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
            <div style="font-family: var(--font-heading); font-weight: 900; font-size: 1.25rem;">${escapeHTML(student.name)}</div>
            <div style="font-size: 0.85rem; color: #555; display: flex; align-items: center; gap: 8px; margin-top: 3px;">
              <span>Password: <strong>${escapeHTML(student.password || 'student123')}</strong></span>
              <button class="doodle-btn btn-yellow" style="padding: 2px 8px; font-size: 0.75rem;" onclick="teacherApp.openResetPasswordModal('${student.id}')" title="Reset Student Password">
                🔑 Edit
              </button>
            </div>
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
              <button class="btn-ctrl-2d btn-pink" onclick="teacherApp.adjustPoints('${student.id}', '${classId}', -1)" title="Deduct 1 point">&minus;</button>
              <button class="btn-ctrl-2d btn-yellow" onclick="teacherApp.adjustPoints('${student.id}', '${classId}', 1)" title="Add 1 point">&plus;</button>
              <button class="doodle-btn btn-cyan" style="padding: 4px 12px; font-size: 0.95rem;" onclick="teacherApp.openCustomPointsModal('${student.id}', '${classId}')">
                <span>&plusmn; Custom</span>
              </button>
            </div>
          </td>
          <td>
            <button class="doodle-btn btn-yellow" style="padding: 4px 10px; font-size: 0.9rem;" onclick="teacherApp.viewStudentHistory('${student.id}')">
              History
            </button>
          </td>
          <td style="text-align: right;">
            <!-- TEACHER-ONLY REMOVE BUTTON -->
            <button class="doodle-btn btn-pink" style="padding: 4px 12px; font-size: 0.9rem;" onclick="teacherApp.promptRemoveStudent('${student.id}', '${classId}')" title="Only teachers can remove students">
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
  // TEACHER-ONLY REMOVAL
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

    const newClass = {
      id: 'class-' + Date.now().toString(36),
      name: name,
      grade: grade,
      code: code,
      teacherId: this.currentTeacher.id,
      teacherName: this.currentTeacher.name,
      room: desc || `Grade ${grade} Classroom`
    };

    this.classes.push(newClass);
    this.saveState();
    this.closeModal('createClassModal');
    this.showToast(`Class "${name}" created with code ${code}!`, 'success');
    this.renderDashboard();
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

const teacherApp = new TeacherPortalApp();
window.teacherApp = teacherApp;
