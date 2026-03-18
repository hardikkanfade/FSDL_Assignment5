document.addEventListener('DOMContentLoaded', () => {

    // --- AUTHENTICATION & ROLE CHECKING ---
    const role = localStorage.getItem('role');
    const rollNumber = localStorage.getItem('rollNumber');
    const studentName = localStorage.getItem('name');

    // If not logged in and not on login page, redirect
    if (!role && !window.location.href.includes('login.html')) {
        window.location.href = 'login.html';
        return;
    }

    const appBody = document.getElementById('app-body');
    if (appBody) appBody.style.display = 'block';

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }

    // Role-based UI logic
    if (appBody && window.location.href.includes('index.html')) {
        const welcomeTitle = document.getElementById('welcome-title');
        const welcomeSubtitle = document.getElementById('welcome-subtitle');

        const staffTools = document.getElementById('staff-tools');
        const studentTools = document.getElementById('student-tools');
        const navRegister = document.getElementById('nav-register');

        const cardAttendance = document.getElementById('card-attendance');
        const cardFees = document.getElementById('card-fees');
        const cardExams = document.getElementById('card-exams');
        const thActions = document.getElementById('th-actions');

        if (role === 'admin') {
            welcomeTitle.innerText = "Admin Portal";
            welcomeSubtitle.innerText = "Manage admissions, directory, and finances.";
            staffTools.style.display = 'block';
            cardFees.style.display = 'block'; // Admin manages fees
            navRegister.style.display = 'block'; // Admin can add students
            const feeLedger = document.getElementById('admin-fee-ledger');
            if (feeLedger) feeLedger.style.display = 'block';
            fetchStudents(true); // true = show edit/delete
            fetchAllFees();
        }
        else if (role === 'teacher') {
            welcomeTitle.innerText = "Faculty Portal";
            welcomeSubtitle.innerText = "Manage attendance and grades.";
            staffTools.style.display = 'block';
            cardAttendance.style.display = 'block';
            cardExams.style.display = 'block';
            if (thActions) thActions.style.display = 'none'; // Teacher can't edit profiles
            fetchStudents(false);
        }
        else if (role === 'student' && rollNumber) {
            welcomeTitle.innerText = `Welcome, ${studentName}`;
            welcomeSubtitle.innerText = `Roll No: ${rollNumber}`;
            studentTools.style.display = 'block';
            fetchStudentDashData(rollNumber);
        }

        // Setup shared logic like Search
        const searchInput = document.getElementById('search-student');
        const studentList = document.getElementById('student-list');
        if (searchInput && studentList) {
            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const rows = studentList.querySelectorAll('tr');
                rows.forEach(row => {
                    const text = row.innerText.toLowerCase();
                    row.style.display = text.includes(term) ? '' : 'none';
                });
            });
        }
    }

    // --- SIS REGISTRATION FORM (register.html) ---
    const studentForm = document.getElementById('student-form');
    if (studentForm) {
        // Strict role check: Only admin can register students.
        // We will allow it but normally we'd force them out if not admin.
        if (role !== 'admin') {
            alert('Access Denied. Only Admins can register students.');
            window.location.href = 'index.html';
        }

        const idInput = document.getElementById('student-id');
        const nameInput = document.getElementById('name');
        const rollInput = document.getElementById('rollNumber');
        const deptInput = document.getElementById('department');
        const emailInput = document.getElementById('email');
        const genderInput = document.getElementById('gender');
        const dobInput = document.getElementById('dob');
        const phoneInput = document.getElementById('phone');
        const addressInput = document.getElementById('address');
        const submitBtn = document.getElementById('submit-btn');

        const editId = new URLSearchParams(window.location.search).get('edit');
        if (editId) loadStudentForEdit(editId);

        studentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            submitBtn.innerText = 'Processing...';
            submitBtn.disabled = true;

            const studentData = {
                name: nameInput.value,
                rollNumber: rollInput.value,
                department: deptInput.value,
                email: emailInput.value,
                gender: genderInput.value,
                dob: dobInput.value,
                phone: phoneInput.value,
                address: addressInput.value
            };

            try {
                if (idInput.value) {
                    await fetch(`/api/students/${idInput.value}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(studentData)
                    });
                    alert('Student updated successfully!');
                } else {
                    await fetch('/api/students', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(studentData)
                    });
                    alert('Student registered successfully!');
                }
                window.location.href = 'index.html';
            } catch (err) {
                alert('Error processing request.');
                submitBtn.innerText = 'Complete Registration';
                submitBtn.disabled = false;
            }
        });

        async function loadStudentForEdit(id) {
            try {
                const res = await fetch(`/api/students/${id}`);
                const student = await res.json();
                idInput.value = student._id;
                nameInput.value = student.name;
                rollInput.value = student.rollNumber;
                deptInput.value = student.department;
                emailInput.value = student.email;
                genderInput.value = student.gender || '';
                if (student.dob) dobInput.value = student.dob.split('T')[0];
                phoneInput.value = student.phone || '';
                addressInput.value = student.address || '';
                document.getElementById('form-title').innerText = 'Update Record';
                submitBtn.innerText = 'Update Student';
            } catch (err) { alert('Failed to load student.'); }
        }
    }

    // --- SHARED FETCH FUNCTIONS ---

    async function fetchStudents(isAdmin) {
        const res = await fetch('/api/students');
        const students = await res.json();
        const studentList = document.getElementById('student-list');
        studentList.innerHTML = '';

        students.forEach(student => {
            const tr = document.createElement('tr');
            let actionsHtml = '';

            if (isAdmin) {
                actionsHtml = `<td>
                    <button class="btn-edit" onclick="goToEdit('${student._id}')">Edit</button>
                    <button class="btn-danger" onclick="deleteStudent('${student._id}')">Del</button>
                </td>`;
            }

            tr.innerHTML = `
                <td><span style="font-family: monospace; font-weight: 600;">${student.rollNumber}</span></td>
                <td><strong>${student.name}</strong></td>
                <td><span style="background: var(--bg); padding: 0.25rem 0.6rem; border-radius: 999px; font-size: 0.75rem;">${student.department}</span></td>
                <td>${student.phone || 'N/A'}</td>
                <td>${student.email}</td>
                ${actionsHtml}
            `;
            studentList.appendChild(tr);
        });
    }

    // --- STUDENT FETCH LOGIC ---
    async function fetchStudentDashData(rollNum) {
        // Attendance
        fetch(`/api/attendance/${rollNum}`).then(r => r.json()).then(data => {
            document.getElementById('my-attendance').innerHTML = data.map(d =>
                `<tr><td>${d.date}</td><td><strong>${d.status}</strong></td></tr>`
            ).join('') || '<tr><td colspan="2" style="text-align:center;">No records</td></tr>';
        });

        // Fees
        fetch(`/api/fees/${rollNum}`).then(r => r.json()).then(data => {
            document.getElementById('my-fees').innerHTML = data.map(d =>
                `<tr><td>$${d.amount}</td><td><span style="color:${d.status === 'Paid' ? 'green' : 'red'};font-weight:bold;">${d.status}</span></td></tr>`
            ).join('') || '<tr><td colspan="2" style="text-align:center;">No records</td></tr>';
        });

        // Marks
        fetch(`/api/marks/${rollNum}`).then(r => r.json()).then(data => {
            document.getElementById('my-marks').innerHTML = data.map(d => {
                const perc = ((d.marksObtained / d.maxMarks) * 100).toFixed(1);
                return `<tr><td>${d.examName}</td><td>${d.marksObtained}/${d.maxMarks}</td><td><strong>${perc}%</strong></td></tr>`;
            }).join('') || '<tr><td colspan="3" style="text-align:center;">No records</td></tr>';
        });
    }
    // --- ADMIN FEE FETCH ---
    async function fetchAllFees() {
        try {
            const res = await fetch('/api/all-fees');
            const data = await res.json();
            const list = document.getElementById('all-fees-list');
            if (!list) return;
            list.innerHTML = data.map(d => {
                const dateRaw = d.createdAt ? new Date(d.createdAt).toLocaleDateString() : 'N/A';
                return `<tr>
                    <td><strong>${d.rollNumber}</strong></td>
                    <td>$${d.amount}</td>
                    <td><span style="color:${d.status === 'Paid' ? 'green' : 'red'};font-weight:bold;">${d.status}</span></td>
                    <td>${dateRaw}</td>
                </tr>`;
            }).join('') || '<tr><td colspan="4" style="text-align:center;">No fee records found.</td></tr>';
        } catch (err) {
            console.error('Failed to load fees', err);
        }
    }
});

// Global Handlers
window.goToEdit = (id) => window.location.href = `register.html?edit=${id}`;
window.deleteStudent = async (id) => {
    if (confirm('Delete student permanently?')) {
        await fetch(`/api/students/${id}`, { method: 'DELETE' });
        window.location.reload();
    }
};

// API SUBMISSIONS
window.markAttendance = async () => {
    const data = {
        rollNumber: document.getElementById('att-roll').value,
        date: document.getElementById('att-date').value,
        status: document.getElementById('att-status').value
    };
    if (!data.rollNumber || !data.date) return alert("Fill all fields");

    const res = await fetch('/api/attendance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) {
        const err = await res.json();
        return alert(err.message);
    }
    alert('Attendance Saved'); document.getElementById('att-roll').value = '';
};

window.logFee = async () => {
    const data = {
        rollNumber: document.getElementById('fee-roll').value,
        amount: Number(document.getElementById('fee-amount').value),
        status: document.getElementById('fee-status').value
    };
    if (!data.rollNumber || !data.amount) return alert("Fill all fields");

    const res = await fetch('/api/fees', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) {
        const err = await res.json();
        return alert(err.message);
    }
    alert('Fee Logged');
    document.getElementById('fee-roll').value = '';
    window.location.reload(); // Refresh to update ledger
};

window.gradeExam = async () => {
    const data = {
        rollNumber: document.getElementById('exam-roll').value,
        examName: document.getElementById('exam-name').value,
        marksObtained: Number(document.getElementById('exam-marks').value),
        maxMarks: Number(document.getElementById('exam-max').value)
    };
    if (!data.rollNumber || !data.examName || !data.marksObtained) return alert("Fill all fields");

    const res = await fetch('/api/marks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) {
        const err = await res.json();
        return alert(err.message);
    }
    alert('Grade Submitted'); document.getElementById('exam-roll').value = '';
};
