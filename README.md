# SchoolPoint - 2D Doodle Classroom Point Tracker & Snack Pass

A vibrant, 100% 2D hand-drawn classroom point-tracking web app created in the **Google "Quick, Draw!" and 4th-grader doodle aesthetic** with the Fall Guys / bright school marker palette (Electric Purple `#793df8`, Sky Blue `#00c7f2`, Hot Pink `#ff2a85`, Crayon Yellow `#ffd000`, Mint Green `#2dd4bf`).

**Key Architectural Design**: Strictly **separate pages for separate roles** (Teacher & Student are on dedicated HTML pages, NOT on the same page divided by sections).

---

## 🎨 2D Hand-Drawn Doodle Aesthetic
- **Zero Blurred Shadows**: 100% flat 2D comic offset lines (solid `3px solid #000000`, `4px 4px 0px #000000`).
- **Wobbly Borders**: Hand-drawn imperfect cutouts on cards, badges, and tape.
- **Custom 2D Pencil Cursor**: Inline SVG pencil cursor with yellow shaft, graphite tip, and eraser (turns pink on hoverables).
- **Imperfect Pencil Circling Hover Animation**: Buttons are circled imperfectly by an animated SVG pencil stroke upon hover.
- **Hand-Drawn Stripes & Floating School Doodles**: Colorful diagonal stripes, ribbon banners, apple, pencil, ruler, and thumbtack sketches.

---

## 📄 Page Architecture (Separate Pages for Separate Roles)

| Page | Role / Purpose | Description |
|---|---|---|
| [`login.html`](file:///c:/Users/Ayaan/OneDrive/Desktop/school_point/login.html) | **Authentication** | Distraction-free login with **only Teacher and Student options**, plain Name and Password fields, floating 2D doodles, and imperfect pencil hover circle. |
| [`teacher.html`](file:///c:/Users/Ayaan/OneDrive/Desktop/school_point/teacher.html) | **Teacher Portal** | Dedicated teacher workspace organized into **Grades 6, 7 & 8**, roster management, point adjustments (+, -, Custom), and locked student removal. |
| [`student.html`](file:///c:/Users/Ayaan/OneDrive/Desktop/school_point/student.html) | **Student Portal** | Dedicated student workspace displaying total points, class breakdown, medium-long class code joiner, and 10-point snack pass store. |
| [`pass.html`](file:///c:/Users/Ayaan/OneDrive/Desktop/school_point/pass.html) | **Snack Pass Website** | Official digital voucher displaying **"Can purchase snack for free under $1."**, pass image with alt description, live security clock, barcode, and cafeteria cashier toggle. |
| [`index.html`](file:///c:/Users/Ayaan/OneDrive/Desktop/school_point/index.html) | **Smart Router / Gateway** | Reads session and automatically redirects teachers to `teacher.html`, students to `student.html`, or visitors to `login.html`. |

---

## 🔑 Authentication & Login (`login.html`)
- **No Extra Information or Clutter**: Clean centered card with only Name & Password.
- **Only Two Role Choices**: `👩‍🏫 Teacher` or `🎓 Student`.
- **Default Seed Accounts**:
  - **Teacher**: `Ms. Anderson` / Password: `teach123` (also `Mr. Vance`, `Coach Carter`, `Mrs. Brooks`)
  - **Student**: `Maya Patel` / Password: `student123` (also `Alex Johnson`, `Leo Chen`, `Sophia Brooks`)
  - Or enter any new teacher/student name + custom password to register a new user on the fly.
- Redirects immediately to `teacher.html` for teachers and `student.html` for students.

---

## 👩‍🏫 Teacher Portal Features (`teacher.html`)
1. **Grade Level Organization**:
   - Filter classes across **Grade 6**, **Grade 7**, and **Grade 8** (or view All Classes).
   - Create new classes assigned to specific grade levels.
2. **Medium-Long Class Codes**:
   - Non-repeating unique medium-long codes (e.g., `G7-SCI-94820-K`).
   - `🔄 Refresh Code` button generates a new unique medium-long code anytime.
3. **Teacher-Only Student Removal**:
   - Once a student connects to a class, **only the teacher can remove them** using the red `🗑️ Remove` button with a confirmation modal. Students cannot disconnect themselves.
4. **Point Adjustments**:
   - Quick `+1` and `-1` point controls.
   - `± Custom` modal with presets (`+1, +2, +5, +10, -1, -2, -5, -10`), custom number input, and quick reason tags (*"Great participation"*, *"Homework completed"*, *"Classroom disruption"*).
5. **Add Students Directly**:
   - Teachers can enroll new students directly into their class and specify their initial login password.

---

## 🎓 Student Portal Features (`student.html`)
1. **Total Points Hero**:
   - Big gold star balance displaying total points earned across all classes.
   - Dynamic eligibility indicator (e.g. *"Eligible for 2 Snack Passes!"*).
2. **Connect with Class Code**:
   - Input box accepts the teacher's medium-long code (e.g., `G7-SCI-94820-K`) to connect to a class.
   - Locked enrollment: Students cannot remove themselves.
3. **Class-by-Class Breakdown**:
   - Cards showing points earned from each individual teacher's class.
4. **10-Point Snack Pass Store**:
   - Buy an official Snack Pass for **10 points**.
   - Confirmation modal prompts: *"Would you like to load the website which shows your pass?"*
   - Clicking "Yes, Load Pass Website" navigates to [`pass.html?id=...`](file:///c:/Users/Ayaan/OneDrive/Desktop/school_point/pass.html).
   - "My Purchased Snack Passes" inventory lists all unlocked passes with a direct "View Official Pass Website &rarr;" link.

---

## 🎟️ Digital Snack Pass Website (`pass.html`)
- **Official Rule Banner**: ⭐ **"Can purchase snack for free under $1."**
- **Pass Image & Alt Description**:
  - Displays voucher image with required attribute: `alt="School Snack Pass Voucher - Can purchase snack for free under $1"`.
  - Built-in 2D sketch fallback box displaying the exact alt description if the image file is loading.
- **Live Security Ticking Clock**: Real-time timestamp that updates every second to prevent static screenshots.
- **Barcode & Serial Code**: Hand-drawn mock barcode and unique serial voucher number (e.g. `SNP-7829-4109`).
- **Cafeteria Cashier Mode**: Cashier button toggles between `ACTIVE / VALID` and `REDEEMED AT REGISTER`.
- **Return Navigation**: Pink hand-drawn button returns cleanly to the student portal.

---

## 🚀 How to Run the App

Simply open any of the HTML files in any web browser:
1. Double-click [`login.html`](file:///c:/Users/Ayaan/OneDrive/Desktop/school_point/login.html) to sign in.
2. Or run a local HTTP server if desired:
   ```bash
   python server.py
   ```
   and visit `http://localhost:8000/login.html`.
