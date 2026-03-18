document.addEventListener('DOMContentLoaded', () => {
    const studentForm = document.getElementById('student-form');
    const studentList = document.getElementById('student-list');

    // Form Inputs
    const idInput = document.getElementById('student-id');
    const nameInput = document.getElementById('name');
    const rollInput = document.getElementById('rollNumber');
    const deptInput = document.getElementById('department');
    const emailInput = document.getElementById('email');
    const genderInput = document.getElementById('gender');
    const dobInput = document.getElementById('dob');
    const phoneInput = document.getElementById('phone');
    const addressInput = document.getElementById('address');
    const formTitle = document.getElementById('form-title');
    const submitBtn = document.getElementById('submit-btn');

    // Check if we are on register page and have edit param
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');

    // 1. Logic for Dashboard page (studentList exists)
    if (studentList) {
        fetchStudents();

        // Search functionality
        const searchInput = document.getElementById('search-student');
        if (searchInput) {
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

    // 2. Logic for Register page (studentForm exists)
    if (studentForm) {
        if (editId) {
            loadStudentForEdit(editId);
        }

        studentForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const btnOriginalText = submitBtn.innerText;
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

                // Redirect back to dashboard
                window.location.href = 'index.html';

            } catch (err) {
                console.error(err);
                alert('An error occurred. Please try again.');
                submitBtn.innerText = btnOriginalText;
                submitBtn.disabled = false;
            }
        });
    }

    // --- Helper Functions ---

    // Fetch all students (Dashboard)
    async function fetchStudents() {
        try {
            const res = await fetch('/api/students');
            const students = await res.json();
            renderStudents(students);
        } catch (err) {
            console.error('Failed to fetch students', err);
        }
    }

    // Render students (Dashboard)
    function renderStudents(students) {
        studentList.innerHTML = '';
        if (students.length === 0) {
            studentList.innerHTML = '<tr><td colspan="6" style="text-align:center; color: var(--text-muted); padding: 3rem;">No students found. Add a new student to see them here.</td></tr>';
            return;
        }

        students.forEach(student => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span style="font-family: monospace; font-weight: 600;">${student.rollNumber}</span></td>
                <td><strong>${student.name}</strong></td>
                <td><span style="background: var(--bg); padding: 0.25rem 0.6rem; border-radius: 999px; font-size: 0.75rem; font-weight: 500; border: 1px solid var(--border);">${student.department}</span></td>
                <td>${student.phone || 'N/A'}</td>
                <td>${student.email}</td>
                <td>
                    <button class="btn-edit" onclick="goToEdit('${student._id}')">Edit</button>
                    <button class="btn-danger" onclick="deleteStudent('${student._id}')">Delete</button>
                </td>
            `;
            studentList.appendChild(tr);
        });
    }

    // Load student for edit (Register Page)
    async function loadStudentForEdit(id) {
        try {
            const res = await fetch(`/api/students/${id}`);
            if (!res.ok) throw new Error('Student not found');
            const student = await res.json();

            idInput.value = student._id;
            nameInput.value = student.name;
            rollInput.value = student.rollNumber;
            deptInput.value = student.department;
            emailInput.value = student.email;
            genderInput.value = student.gender || '';
            if (student.dob) {
                dobInput.value = student.dob.split('T')[0];
            } else {
                dobInput.value = '';
            }
            phoneInput.value = student.phone || '';
            addressInput.value = student.address || '';

            if (formTitle) formTitle.innerText = 'Update Student Record';
            if (submitBtn) submitBtn.innerText = 'Update Record';
        } catch (err) {
            console.error(err);
            alert('Failed to load student data.');
        }
    }
});

// Global functions for inline onclick handlers (Dashboard)

window.goToEdit = function (id) {
    window.location.href = `register.html?edit=${id}`;
};

window.deleteStudent = async function (id) {
    if (confirm('Are you sure you want to permanently delete this student record?')) {
        try {
            await fetch(`/api/students/${id}`, { method: 'DELETE' });
            // re-fetch instantly if on dashboard by reloading
            window.location.reload();
        } catch (err) {
            console.error(err);
            alert('Failed to delete.');
        }
    }
};
