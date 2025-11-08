// Load weekly report
document.getElementById('weekly-report')?.addEventListener('click', async () => {
    await loadReport('weekly');
});

// Load monthly report
document.getElementById('monthly-report')?.addEventListener('click', async () => {
    await loadReport('monthly');
});

// Load report
async function loadReport(period) {
    const container = document.getElementById('report-container');
    if (!container) return;
    
    container.innerHTML = '<div class="loading">Loading report...</div>';
    
    // Disable buttons during loading
    const weeklyBtn = document.getElementById('weekly-report');
    const monthlyBtn = document.getElementById('monthly-report');
    if (weeklyBtn) weeklyBtn.disabled = true;
    if (monthlyBtn) monthlyBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE_URL}/reports/${period}`, {
            credentials: 'include'
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Unauthorized. Please login again.');
            }
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        if (data.success && data.report) {
            displayReport(data.report);
            showNotification(`${period.charAt(0).toUpperCase() + period.slice(1)} report loaded successfully`, 'success');
        } else {
            throw new Error(data.message || 'Failed to load report');
        }
    } catch (error) {
        console.error('Error loading report:', error);
        container.innerHTML = `<div class="report-placeholder">
            <p style="color: var(--danger-color);">Error loading report: ${error.message}</p>
            <p>Please try again or contact support if the problem persists.</p>
        </div>`;
        showNotification(`Error loading report: ${error.message}`, 'error');
    } finally {
        // Re-enable buttons
        if (weeklyBtn) weeklyBtn.disabled = false;
        if (monthlyBtn) monthlyBtn.disabled = false;
    }
}

// Display report
function displayReport(report) {
    const container = document.getElementById('report-container');
    if (!container) return;
    
    const periodLabel = report.period.charAt(0).toUpperCase() + report.period.slice(1);
    const startDate = report.dateRange?.start ? formatDate(report.dateRange.start) : 'N/A';
    const endDate = report.dateRange?.end ? formatDate(report.dateRange.end) : 'N/A';
    
    container.innerHTML = `
        <div class="report-section">
            <h3>${periodLabel} Report</h3>
            <p><strong>Period:</strong> ${startDate} to ${endDate}</p>
        </div>
        
        <div class="report-section">
            <h3>Order Statistics</h3>
            <div class="report-stats">
                <div class="stat-card">
                    <div class="stat-card-value">${report.orders?.total || 0}</div>
                    <div class="stat-card-label">Total Orders</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${formatCurrency(report.orders?.totalRevenue || 0)}</div>
                    <div class="stat-card-label">Total Revenue</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${report.orders?.totalServicesSold || 0}</div>
                    <div class="stat-card-label">Services Sold</div>
                </div>
            </div>
        </div>
        
        <div class="report-section">
            <h3>Popular Services</h3>
            ${report.popularServices && report.popularServices.length > 0 ? `
                <ul class="popular-services-list">
                    ${report.popularServices.map(service => `
                        <li>
                            <span>${service.name || 'Unknown Service'}</span>
                            <span><strong>${service.count || 0}</strong> sold</span>
                        </li>
                    `).join('')}
                </ul>
            ` : '<p style="color: var(--text-light);">No services sold in this period</p>'}
        </div>
        
        <div class="report-section">
            <h3>Appointment Statistics</h3>
            <div class="report-stats">
                <div class="stat-card">
                    <div class="stat-card-value">${report.appointments?.total || 0}</div>
                    <div class="stat-card-label">Total Appointments</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${report.appointments?.pending || 0}</div>
                    <div class="stat-card-label">Pending</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${report.appointments?.confirmed || 0}</div>
                    <div class="stat-card-label">Confirmed</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${report.appointments?.completed || 0}</div>
                    <div class="stat-card-label">Completed</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${report.appointments?.cancelled || 0}</div>
                    <div class="stat-card-label">Cancelled</div>
                </div>
            </div>
        </div>
    `;
}


