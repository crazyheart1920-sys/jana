let order = null;

// Load bill data
async function loadBill() {
    const urlParams = new URLSearchParams(window.location.search);
    const billNumber = urlParams.get('billNumber');
    
    if (!billNumber) {
        showNotification('Bill number not found', 'error');
        setTimeout(() => {
            window.location.href = '/index.html';
        }, 2000);
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/cart/order/${billNumber}`);
        const data = await response.json();
        
        if (data.success && data.order) {
            order = data.order;
            displayBill();
        } else {
            showNotification('Bill not found', 'error');
            setTimeout(() => {
                window.location.href = '/index.html';
            }, 2000);
        }
    } catch (error) {
        console.error('Error loading bill:', error);
        showNotification('Error loading bill', 'error');
    }
}

// Display bill
function displayBill() {
    if (!order) return;
    
    // Customer info
    document.getElementById('bill-customer-name').textContent = order.customerName;
    document.getElementById('bill-customer-email').textContent = order.customerEmail || 'N/A';
    document.getElementById('bill-customer-phone').textContent = order.customerPhone;
    
    // Bill info
    document.getElementById('bill-number').textContent = order.billNumber;
    document.getElementById('bill-date').textContent = formatDate(order.createdAt);
    document.getElementById('bill-status').textContent = order.paymentStatus || 'Paid';
    
    // Bill items
    const itemsTbody = document.getElementById('bill-items');
    itemsTbody.innerHTML = order.items.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${formatCurrency(item.price)}</td>
            <td>${formatCurrency(item.price * item.quantity)}</td>
        </tr>
    `).join('');
    
    // Totals
    document.getElementById('bill-subtotal').textContent = formatCurrency(order.subtotal);
    document.getElementById('bill-tax').textContent = formatCurrency(order.tax);
    document.getElementById('bill-total').textContent = formatCurrency(order.total);
}

// Print bill
document.getElementById('print-bill')?.addEventListener('click', () => {
    window.print();
});

// Load bill on page load
document.addEventListener('DOMContentLoaded', () => {
    loadBill();
});



