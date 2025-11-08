// Check if we're on the homepage (public services) or admin page
const isAdminPage = window.location.pathname.includes('services.html');

if (isAdminPage) {
    // Admin services management
    let services = [];
    let editingServiceId = null;

    // Load services
    async function loadServices() {
        const container = document.getElementById('services-list');
        if (container) {
            container.innerHTML = '<div class="loading">Loading services...</div>';
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/services`);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            if (data.success) {
                services = data.services;
                displayServices();
            } else {
                throw new Error(data.message || 'Failed to load services');
            }
        } catch (error) {
            console.error('Error loading services:', error);
            showNotification('Error loading services. Please try again.', 'error');
            if (container) {
                container.innerHTML = '<div class="loading">Error loading services. Please refresh the page.</div>';
            }
        }
    }

    // Display services in admin view
    function displayServices() {
        const container = document.getElementById('services-list');
        if (!container) return;

        if (services.length === 0) {
            container.innerHTML = '<p class="loading">No services found. Add your first service!</p>';
            return;
        }

        container.innerHTML = services.map(service => {
            const imageUrl = service.image || '/images/services/default-service.jpg';
            return `
            <div class="admin-service-card">
                <img src="${imageUrl}" alt="${service.name}" class="admin-service-card-image" 
                     onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'200\'%3E%3Crect fill=\'%23e2e8f0\' width=\'300\' height=\'200\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%2364748b\' font-family=\'Arial\' font-size=\'16\'%3E${encodeURIComponent(service.name)}%3C/text%3E%3C/svg%3E';">
                <div class="admin-service-card-content">
                    <h3>${service.name}</h3>
                    <p>${service.description || 'No description'}</p>
                    <p><strong>Price:</strong> ${formatCurrency(service.price)}</p>
                    ${service.duration ? `<p><strong>Duration:</strong> ${service.duration}</p>` : ''}
                    <div class="admin-service-card-actions">
                        <button class="btn btn-primary" onclick="editService('${service.id}')">Edit</button>
                        <button class="btn btn-danger" onclick="deleteService('${service.id}')">Delete</button>
                    </div>
                </div>
            </div>
        `;
        }).join('');
    }

    // Add/Edit service modal
    const modal = document.getElementById('service-modal');
    const form = document.getElementById('service-form');
    const addBtn = document.getElementById('add-service-btn');
    const cancelBtn = document.getElementById('cancel-service');
    const closeBtn = document.querySelector('.close');

    addBtn?.addEventListener('click', () => {
        editingServiceId = null;
        form.reset();
        document.getElementById('modal-title').textContent = 'Add Service';
        document.getElementById('current-image-preview').innerHTML = '';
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
        
        const name = document.getElementById('service-name').value.trim();
        const price = document.getElementById('service-price').value;
        
        // Validate required fields
        if (!name || !price) {
            showNotification('Name and price are required', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            return;
        }
        
        if (isNaN(price) || parseFloat(price) <= 0) {
            showNotification('Price must be a valid positive number', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            return;
        }
        
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', document.getElementById('service-description').value.trim());
        formData.append('price', price);
        formData.append('duration', document.getElementById('service-duration').value.trim());
        
        const imageFile = document.getElementById('service-image').files[0];
        if (imageFile) {
            // Validate image file size (5MB limit)
            if (imageFile.size > 5 * 1024 * 1024) {
                showNotification('Image size must be less than 5MB', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }
            formData.append('image', imageFile);
        }

        try {
            const url = editingServiceId 
                ? `${API_BASE_URL}/services/${editingServiceId}`
                : `${API_BASE_URL}/services`;
            
            const method = editingServiceId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                body: formData,
                credentials: 'include'
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Unauthorized. Please login again.');
                }
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            
            if (data.success) {
                showNotification(editingServiceId ? 'Service updated successfully!' : 'Service added successfully!', 'success');
                modal.style.display = 'none';
                form.reset();
                document.getElementById('current-image-preview').innerHTML = '';
                loadServices();
            } else {
                throw new Error(data.message || 'Error saving service');
            }
        } catch (error) {
            console.error('Error saving service:', error);
            showNotification(error.message || 'Error saving service. Please try again.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });

    // Edit service
    window.editService = function(id) {
        const service = services.find(s => s.id === id);
        if (!service) return;

        editingServiceId = id;
        document.getElementById('service-id').value = id;
        document.getElementById('service-name').value = service.name;
        document.getElementById('service-description').value = service.description || '';
        document.getElementById('service-price').value = service.price;
        document.getElementById('service-duration').value = service.duration || '';
        
        const preview = document.getElementById('current-image-preview');
        preview.innerHTML = `<img src="${service.image}" alt="Current image">`;
        
        document.getElementById('modal-title').textContent = 'Edit Service';
        modal.style.display = 'block';
    };

    // Delete service
    window.deleteService = async function(id) {
        if (!confirm('Are you sure you want to delete this service?')) return;

        try {
            const response = await fetch(`${API_BASE_URL}/services/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            const data = await response.json();
            
            if (data.success) {
                showNotification('Service deleted!', 'success');
                loadServices();
            } else {
                showNotification(data.message || 'Error deleting service', 'error');
            }
        } catch (error) {
            console.error('Error deleting service:', error);
            showNotification('Error deleting service', 'error');
        }
    };

    // Load services on page load
    document.addEventListener('DOMContentLoaded', () => {
        checkAuth().then(() => {
            loadServices();
        });
    });

} else {
    // Public homepage - display services
    async function loadPublicServices() {
        const container = document.getElementById('services-container');
        if (!container) return;

        try {
            container.innerHTML = '<div class="loading">Loading services...</div>';
            
            const response = await fetch(`${API_BASE_URL}/services`);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const data = await response.json();
            
            if (data.success && data.services.length > 0) {
                container.innerHTML = data.services.map(service => {
                    const serviceJson = JSON.stringify(service).replace(/"/g, '&quot;');
                    const imageUrl = service.image || '/images/services/default-service.jpg';
                    return `
                    <div class="service-card" onclick="addServiceToCart(${serviceJson})">
                        <img src="${imageUrl}" alt="${service.name}" class="service-card-image"
                             onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'200\'%3E%3Crect fill=\'%23e2e8f0\' width=\'300\' height=\'200\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%2364748b\' font-family=\'Arial\' font-size=\'16\'%3E${encodeURIComponent(service.name)}%3C/text%3E%3C/svg%3E';">
                        <div class="service-card-content">
                            <h3>${service.name}</h3>
                            <p>${service.description || 'Professional service'}</p>
                            ${service.duration ? `<p><small>Duration: ${service.duration}</small></p>` : ''}
                            <div class="service-card-price">${formatCurrency(service.price)}</div>
                        </div>
                    </div>
                `;
                }).join('');
            } else {
                container.innerHTML = '<div class="loading">No services available at the moment. Please check back later.</div>';
            }
        } catch (error) {
            console.error('Error loading services:', error);
            showNotification('Error loading services. Please try again.', 'error');
            container.innerHTML = '<div class="loading">Error loading services. Please refresh the page.</div>';
        }
    }

    // Add service to cart when clicked
    window.addServiceToCart = function(service) {
        addToCart(service);
    };

    // Load services on page load
    document.addEventListener('DOMContentLoaded', () => {
        loadPublicServices();
    });
}


