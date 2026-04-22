// Receptionist Module Logic
document.addEventListener('DOMContentLoaded', () => {
    console.log('Receptionist Module Initialized');
    EvodocUtils.initLayout('../../').then(() => {
        // Handle Sidebar Navigation
        const activeNav = document.title.includes('Appointments') ? 'nav-appointments' : 'nav-intake';
        document.getElementById(activeNav)?.classList.add('active');
        
        // Links
        const intakeNav = document.getElementById('nav-intake');
        if (intakeNav) intakeNav.href = 'intake.html';
        
        const apptNav = document.getElementById('nav-appointments');
        if (apptNav) apptNav.href = 'appointments-list.html';

        // Hide doctor items
        document.getElementById('nav-dashboard')?.style.setProperty('display', 'none');
        document.getElementById('nav-patients')?.style.setProperty('display', 'none');
    });
    
    // Intake Form Logic
    const intakeForm = document.querySelector('.intake-form');
    if (intakeForm) {
        intakeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Collect Form Data
            const formData = new FormData(intakeForm);
            const patientData = Object.fromEntries(formData.entries());
            
            // Mock Validation (Required fields handled by HTML5, but we can add more)
            if (!patientData.fullName || !patientData.dob) {
                EvodocUtils.notify('Please fill in all required fields.', 'error');
                return;
            }

            // Save to Mock Database (LocalStorage)
            const patients = JSON.parse(localStorage.getItem('evodoc_patients') || '[]');
            patientData.id = 'P-' + Date.now();
            patients.push(patientData);
            localStorage.setItem('evodoc_patients', JSON.stringify(patients));

            EvodocUtils.notify(`Patient ${patientData.fullName} registered successfully!`, 'success');
            intakeForm.reset();
        });
    }

    // Appointment Registration Logic (Placeholder for Phase 2.2)
    const appointmentForm = document.querySelector('.appointment-form');
    if (appointmentForm) {
        // Populate patient dropdown if exists
        const patientSelect = appointmentForm.querySelector('#patient-select');
        if (patientSelect) {
            const patients = JSON.parse(localStorage.getItem('evodoc_patients') || '[]');
            patients.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.id;
                opt.textContent = `${p.fullName} (${p.dob})`;
                patientSelect.appendChild(opt);
            });
        }

        appointmentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(appointmentForm);
            const appointmentData = Object.fromEntries(formData.entries());

            // Add metadata
            const patients = JSON.parse(localStorage.getItem('evodoc_patients') || '[]');
            const patient = patients.find(p => p.id === appointmentData.patientId);
            appointmentData.patientName = patient ? patient.fullName : 'Unknown';
            
            const doctorSelect = appointmentForm.querySelector('#doctor-select');
            appointmentData.doctorName = doctorSelect.options[doctorSelect.selectedIndex].text;
            
            appointmentData.id = 'A-' + Date.now();
            appointmentData.status = 'Scheduled'; // Default status

            // Save to Mock Database
            const appointments = JSON.parse(localStorage.getItem('evodoc_appointments') || '[]');
            appointments.push(appointmentData);
            localStorage.setItem('evodoc_appointments', JSON.stringify(appointments));

            EvodocUtils.notify('Appointment scheduled successfully!', 'success');
            appointmentForm.reset();
        });
    }

    // Appointments List Rendering & Filtering
    const appointmentsTable = document.querySelector('#appointments-tbody');
    if (appointmentsTable) {
        const renderAppointments = () => {
            const appointments = JSON.parse(localStorage.getItem('evodoc_appointments') || '[]');
            const searchTerm = document.querySelector('#appt-search')?.value.toLowerCase() || '';
            const doctorFilter = document.querySelector('#filter-doctor')?.value || '';
            const statusFilter = document.querySelector('#filter-status')?.value || '';

            const filtered = appointments.filter(a => {
                const matchesSearch = a.patientName.toLowerCase().includes(searchTerm);
                const matchesDoctor = !doctorFilter || a.doctorId === doctorFilter;
                const matchesStatus = !statusFilter || a.status === statusFilter;
                return matchesSearch && matchesDoctor && matchesStatus;
            });

            if (filtered.length === 0) {
                appointmentsTable.innerHTML = `<tr><td colspan="5" class="text-center">No appointments found.</td></tr>`;
                return;
            }

            appointmentsTable.innerHTML = filtered.map(a => `
                <tr>
                    <td><strong>${a.patientName}</strong></td>
                    <td>${a.doctorName}</td>
                    <td>${EvodocUtils.formatDate(a.appointmentDate)} at ${a.appointmentTime}</td>
                    <td><span class="badge ${getStatusBadgeClass(a.status)}">${a.status}</span></td>
                    <td>
                        <button class="btn-text" onclick="alert('Viewing A-ID: ${a.id}')">View</button>
                        <button class="btn-text" style="color:var(--error)" onclick="deleteAppointment('${a.id}')">Cancel</button>
                    </td>
                </tr>
            `).join('');
        };

        const getStatusBadgeClass = (status) => {
            switch(status) {
                case 'Scheduled': return 'badge-primary';
                case 'Completed': return 'badge-success';
                case 'Cancelled': return 'badge-error';
                default: return 'badge-warning';
            }
        };

        // Attach listeners for filters
        ['#appt-search', '#filter-doctor', '#filter-status'].forEach(id => {
            document.querySelector(id)?.addEventListener('input', renderAppointments);
        });

        // Initial render
        renderAppointments();
    }
});

// Global helper for cancellations (mock)
window.deleteAppointment = (id) => {
    let appointments = JSON.parse(localStorage.getItem('evodoc_appointments') || '[]');
    appointments = appointments.map(a => a.id === id ? {...a, status: 'Cancelled'} : a);
    localStorage.setItem('evodoc_appointments', JSON.stringify(appointments));
    location.reload(); // Simple way to refresh for this mockup
};
