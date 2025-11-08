let appointments = [];
let services = [];
let editingAppointmentId = null;

// Load appointments
async function loadAppointments() {
    try {
        const response = await fetch(`${API_BASE_URL}/appointments`, {
            credentials: 'include'
        });
        const data = await response.json();
        if (data.success) {
            appointments = data.appointments;
            displayAppointments();
        }
    } catch (error) {
        console.error('Error loading appointments:', error);
        showNotification('Error loading appointments', 'error');
    }
}

// Load services for dropdown
async function loadServices() {
    try {
        const response = await fetch(`${API_BASE_URL}/services`);
        const data = await response.json();
        if (data.success) {
            services = data.services;
            populateServiceDropdown();
        }
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

// Populate service dropdown
function populateServiceDropdown(selectedServiceId = '') {
    const dropdown = document.getElementById('appointment-service');
    if (!dropdown) return;
    
    dropdown.innerHTML = '<option value="">Select a service</option>' +
        services.map(service => `
            <option value="${service.id}" ${service.id === selectedServiceId ? 'selected' : ''}>
                ${service.name}
            </option>
        `).join('');
}

// Display appointments
function displayAppointments() {
    const tbody = document.getElementById('appointments-tbody');
    if (!tbody) return;
    
    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading">No appointments found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appointments.map(apt => `
        <tr>
            <td>${apt.customerName}</td>
            <td>${apt.phone}</td>
            <td>${apt.email || 'N/A'}</td>
            <td>${apt.serviceName || 'N/A'}</td>
            <td>${formatDate(apt.date)}</td>
            <td>${apt.time}</td>
            <td><span class="status-badge status-${apt.status}">${apt.status}</span></td>
            <td>
                <button class="btn btn-primary" style="padding: 5px 10px; font-size: 0.85rem;" 
                        onclick="editAppointment('${apt.id}')">Edit</button>
                <button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.85rem;" 
                        onclick="deleteAppointment('${apt.id}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Modal handling
const modal = document.getElementById('appointment-modal');
const form = document.getElementById('appointment-form');
const addBtn = document.getElementById('add-appointment-btn');
const cancelBtn = document.getElementById('cancel-appointment');
const closeBtn = modal?.querySelector('.close');

addBtn?.addEventListener('click', () => {
    editingAppointmentId = null;
    form.reset();
    document.getElementById('modal-title').textContent = 'Add Appointment';
    populateServiceDropdown();
    modal.style.display = 'block';
});

cancelBtn?.addEventListener('click', () => {
    modal.style.display = 'none';
});

closeBtn?.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.onclick = (event) => {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
};

// Form submission
form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
    
    const selectedServiceId = document.getElementById('appointment-service').value;
    const selectedService = services.find(s => s.id === selectedServiceId);
    
    const appointmentData = {
        customerName: document.getElementById('appointment-customer-name').value.trim(),
        email: document.getElementById('appointment-email').value.trim(),
        phone: document.getElementById('appointment-phone').value.trim(),
        serviceId: selectedServiceId,
        serviceName: selectedService ? selectedService.name : '',
        date: document.getElementById('appointment-date').value,
        time: document.getElementById('appointment-time').value,
        status: document.getElementById('appointment-status').value
    };
    
    // Validate required fields
    if (!appointmentData.customerName || !appointmentData.phone || !appointmentData.date || !appointmentData.time) {
        showNotification('Please fill in all required fields', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
    }
    
    try {
        const url = editingAppointmentId 
            ? `${API_BASE_URL}/appointments/${editingAppointmentId}`
            : `${API_BASE_URL}/appointments`;
        
        const method = editingAppointmentId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(appointmentData)
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Unauthorized. Please login again.');
            }
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        if (data.success) {
            showNotification(editingAppointmentId ? 'Appointment updated successfully!' : 'Appointment added successfully!', 'success');
            modal.style.display = 'none';
            form.reset();
            loadAppointments();
        } else {
            throw new Error(data.message || 'Error saving appointment');
        }
    } catch (error) {
        console.error('Error saving appointment:', error);
        showNotification(error.message || 'Error saving appointment. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

// Edit appointment
window.editAppointment = function(id) {
    const appointment = appointments.find(a => a.id === id);
    if (!appointment) return;
    
    editingAppointmentId = id;
    document.getElementById('appointment-id').value = id;
    document.getElementById('appointment-customer-name').value = appointment.customerName;
    document.getElementById('appointment-email').value = appointment.email || '';
    document.getElementById('appointment-phone').value = appointment.phone;
    document.getElementById('appointment-date').value = appointment.date;
    document.getElementById('appointment-time').value = appointment.time;
    document.getElementById('appointment-status').value = appointment.status;
    
    populateServiceDropdown(appointment.serviceId);
    
    document.getElementById('modal-title').textContent = 'Edit Appointment';
    modal.style.display = 'block';
};

// Delete appointment
window.deleteAppointment = async function(id) {
    if (!confirm('Are you sure you want to delete this appointment?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Appointment deleted!', 'success');
            loadAppointments();
        } else {
            showNotification(data.message || 'Error deleting appointment', 'error');
        }
    } catch (error) {
        console.error('Error deleting appointment:', error);
        showNotification('Error deleting appointment', 'error');
    }
};

// Load data on page load
document.addEventListener('DOMContentLoaded', async () => {
    await checkAuth();
    await loadServices();
    await loadAppointments();
});


