/**
 * SchoolPoint - Student Portal Controller (student.html)
 * Dedicated standalone page for students.
 */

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

class StudentPortalApp {
  constructor() {
    this.classes = [];
    this.students = [];
    this.passes = [];
    this.currentStudent = null;

    this.init();
  }

  init() {
    this.loadState();
    this.setupStorageListener();

    // Verify student session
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
      if (session.role !== 'student') {
        window.location.href = 'teacher.html';
        return;
      }
      const s = this.students.find(item => item.id === session.id);
      if (s) {
        this.currentStudent = s;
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
      this.passes = JSON.parse(localStorage.getItem('schoolpoint_passes_v2')) || DEFAULT_PASSES;
    } catch (e) {
      this.classes = DEFAULT_CLASSES;
      this.students = DEFAULT_STUDENTS;
      this.passes = DEFAULT_PASSES;
    }
  }

  saveState() {
    localStorage.setItem('schoolpoint_classes_v2', JSON.stringify(this.classes));
    localStorage.setItem('schoolpoint_students_v2', JSON.stringify(this.students));
    localStorage.setItem('schoolpoint_passes_v2', JSON.stringify(this.passes));
    localStorage.setItem('schoolpoint_passes', JSON.stringify(this.passes));
  }

  setupStorageListener() {
    window.addEventListener('storage', (e) => {
      if (e.key && e.key.startsWith('schoolpoint_')) {
        this.loadState();
        if (this.currentStudent) {
          const fresh = this.students.find(s => s.id === this.currentStudent.id);
          if (fresh) this.currentStudent = fresh;
          this.renderDashboard();
        }
      }
    });
  }

  logout() {
    this.currentStudent = null;
    sessionStorage.removeItem('schoolpoint_session');
    localStorage.removeItem('schoolpoint_current_session');
    window.location.href = 'login.html';
  }

  renderDashboard() {
    if (!this.currentStudent) return;

    // Refresh current student reference
    const student = this.students.find(s => s.id === this.currentStudent.id) || this.currentStudent;
    this.currentStudent = student;

    document.getElementById('studentNavName').innerText = student.name;
    document.getElementById('studentDisplayName').innerText = `Welcome, ${student.name}!`;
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

    this.renderEnrolledClasses();
    this.renderPurchasedPasses();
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

  renderEnrolledClasses() {
    const container = document.getElementById('studentClassesGrid');
    const countEl = document.getElementById('studentEnrolledCount');
    if (!container) return;

    const enrolledList = this.currentStudent.enrolledClasses || [];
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

      const pts = this.currentStudent.classPoints ? (this.currentStudent.classPoints[classId] || 0) : 0;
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
    const input = document.getElementById('joinClassCodeInput');
    const enteredCode = input.value.trim().toUpperCase();
    if (!enteredCode) return;

    const targetClass = this.classes.find(c => c.code.toUpperCase() === enteredCode);
    if (!targetClass) {
      this.showToast(`No class found with code "${enteredCode}". Please check with your teacher.`, 'error');
      return;
    }

    if (!this.currentStudent.enrolledClasses) this.currentStudent.enrolledClasses = [];

    if (this.currentStudent.enrolledClasses.includes(targetClass.id)) {
      this.showToast(`You are already enrolled in ${targetClass.name}!`, 'info');
      input.value = '';
      return;
    }

    this.currentStudent.enrolledClasses.push(targetClass.id);
    if (!this.currentStudent.classPoints) this.currentStudent.classPoints = {};
    if (this.currentStudent.classPoints[targetClass.id] === undefined) {
      this.currentStudent.classPoints[targetClass.id] = 0;
    }

    this.saveState();
    input.value = '';
    this.showToast(`Connected to "${targetClass.name}"!`, 'success');
    this.renderDashboard();
  }

  promptRedeemSnackPass() {
    const totalPoints = this.getStudentTotalPoints(this.currentStudent.id);

    if (totalPoints < 10) {
      this.showToast(`You need 10 points to buy a Snack Pass.`, 'error');
      return;
    }

    this.openModal('redeemPromptModal');
  }

  confirmRedeemAndLoadPass(loadWebsiteNow) {
    const totalPoints = this.getStudentTotalPoints(this.currentStudent.id);

    if (totalPoints < 10) {
      this.showToast('Insufficient points to redeem pass', 'error');
      this.closeModal('redeemPromptModal');
      return;
    }

    this.currentStudent.totalRedeemedPoints = (this.currentStudent.totalRedeemedPoints || 0) + 10;

    const randCode = 'SNP-' + Math.floor(1000 + Math.random() * 9000) + '-' + Math.floor(1000 + Math.random() * 9000);
    const dateStr = new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

    const newPass = {
      id: randCode,
      studentId: this.currentStudent.id,
      studentName: this.currentStudent.name,
      grade: this.currentStudent.grade,
      date: dateStr,
      cost: 10,
      redeemed: false,
      rules: 'Can purchase snack for free under $1.'
    };

    if (!this.passes) this.passes = [];
    this.passes.push(newPass);

    if (!this.currentStudent.history) this.currentStudent.history = [];
    this.currentStudent.history.unshift({
      id: 'tx-' + Date.now(),
      date: 'Today',
      className: 'School Cafeteria Reward',
      amount: -10,
      reason: `Redeemed Official Snack Pass (${randCode}) - Can purchase snack for free under $1.`
    });

    this.saveState();
    this.closeModal('redeemPromptModal');
    this.renderDashboard();

    this.showToast(`Snack Pass redeemed! 10 points deducted.`, 'success');

    const passUrl = `pass.html?id=${encodeURIComponent(newPass.id)}`;

    if (loadWebsiteNow) {
      window.open(passUrl, '_blank');
    } else {
      this.showToast(`Pass ready in "My Purchased Snack Passes"!`, 'info');
    }
  }

  renderPurchasedPasses() {
    const container = document.getElementById('studentPassesList');
    if (!container) return;

    const myPasses = (this.passes || []).filter(p => p.studentId === this.currentStudent.id);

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
}

const studentApp = new StudentPortalApp();
window.studentApp = studentApp;
