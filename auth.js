// Check authentication status
async function checkAuth() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/check`, {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (!data.authenticated) {
            // Redirect to login if not authenticated and on admin page
            if (window.location.pathname.includes('services.html') || 
                window.location.pathname.includes('appointments.html') ||
                window.location.pathname.includes('reports.html')) {
                window.location.href = '/login.html';
                return false;
            }
        }
        return data.authenticated;
    } catch (error) {
        console.error('Error checking auth:', error);
        return false;
    }
}

// Handle login form
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        if (!username || !password) {
            showNotification('Please enter both username and password', 'error');
            return;
        }
        
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.textContent = 'Logging in...';
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({ username, password })
            });
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const data = await response.json();
            
            if (data.success) {
                showNotification('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = '/services.html';
                }, 1000);
            } else {
                throw new Error(data.message || 'Invalid credentials');
            }
        } catch (error) {
            console.error('Error logging in:', error);
            showNotification(error.message || 'Error logging in. Please try again.', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}

// Handle logout
const logoutLinks = document.querySelectorAll('#logout-link');
logoutLinks.forEach(link => {
    link.addEventListener('click', async (e) => {
        e.preventDefault();
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/logout`, {
                method: 'POST',
                credentials: 'include'
            });
            
            const data = await response.json();
            
            if (data.success) {
                showNotification('Logged out successfully', 'success');
                setTimeout(() => {
                    window.location.href = '/login.html';
                }, 1000);
            }
        } catch (error) {
            console.error('Error logging out:', error);
            showNotification('Error logging out', 'error');
        }
    });
});

// Check auth on admin pages
if (window.location.pathname.includes('services.html') || 
    window.location.pathname.includes('appointments.html') ||
    window.location.pathname.includes('reports.html')) {
    document.addEventListener('DOMContentLoaded', async () => {
        const authenticated = await checkAuth();
        if (!authenticated) {
            return;
        }
    });
}


