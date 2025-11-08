// Load current username
async function loadCurrentUsername() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/credentials`, {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('current-username').textContent = data.username;
        }
    } catch (error) {
        console.error('Error loading username:', error);
    }
}

// Handle credentials form
document.getElementById('credentials-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const form = document.getElementById('credentials-form');
    const currentPassword = document.getElementById('current-password').value;
    const newUsername = document.getElementById('new-username').value.trim();
    const newPassword = document.getElementById('new-password').value;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    if (!currentPassword) {
        showNotification('Current password is required', 'error');
        return;
    }
    
    if (!newUsername && !newPassword) {
        showNotification('Please provide either new username or new password', 'error');
        return;
    }
    
    // Validate new password if provided
    if (newPassword && newPassword.length < 6) {
        showNotification('New password must be at least 6 characters long', 'error');
        return;
    }
    
    // Validate new username if provided
    if (newUsername && newUsername.length < 3) {
        showNotification('New username must be at least 3 characters long', 'error');
        return;
    }
    
    // Disable button and show loading
    submitBtn.disabled = true;
    submitBtn.textContent = 'Updating...';
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/credentials`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                currentPassword,
                username: newUsername || undefined,
                password: newPassword || undefined
            })
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Current password is incorrect');
            }
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Credentials updated successfully!', 'success');
            form.reset();
            setTimeout(() => {
                loadCurrentUsername();
            }, 1000);
        } else {
            throw new Error(data.message || 'Error updating credentials');
        }
    } catch (error) {
        console.error('Error updating credentials:', error);
        showNotification(error.message || 'Error updating credentials. Please try again.', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

// Load username on page load
document.addEventListener('DOMContentLoaded', async () => {
    await checkAuth();
    await loadCurrentUsername();
});


