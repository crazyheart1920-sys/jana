let cart = [];
let customerData = {};

// Load cart data
function loadCartData() {
    cart = getCart();
    
    if (cart.length === 0) {
        showNotification('Cart is empty. Redirecting...', 'error');
        setTimeout(() => {
            window.location.href = '/cart.html';
        }, 2000);
        return;
    }
    
    displayOrderSummary();
}

// Display order summary
function displayOrderSummary() {
    const itemsDiv = document.getElementById('order-items');
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.18;
    const total = subtotal + tax;
    
    itemsDiv.innerHTML = cart.map(item => `
        <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--border-color);">
            <span>${item.name} x${item.quantity}</span>
            <span>${formatCurrency(item.price * item.quantity)}</span>
        </div>
    `).join('');
    
    document.getElementById('order-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('order-tax').textContent = formatCurrency(tax);
    document.getElementById('order-total').textContent = formatCurrency(total);
}

// Generate QR code
function generateQRCode() {
    const qrSection = document.getElementById('qr-section');
    const qrDiv = document.getElementById('qrcode');
    
    if (!qrSection || !qrDiv) {
        showNotification('QR code section not found', 'error');
        return;
    }
    
    // Generate payment link/UPI ID
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.18;
    const total = subtotal + tax;
    const upiId = 'laptopservices@paytm'; // Replace with actual UPI ID
    const paymentLink = `upi://pay?pa=${upiId}&am=${total.toFixed(2)}&cu=INR&tn=endiran.ai%20Services%20Payment`;
    
    // Clear previous QR code
    qrDiv.innerHTML = '<div class="loading">Generating QR code...</div>';
    
    // Generate QR code using QRCode library
    if (typeof QRCode !== 'undefined') {
        // Create canvas element
        const canvas = document.createElement('canvas');
        qrDiv.innerHTML = '';
        qrDiv.appendChild(canvas);
        
        QRCode.toCanvas(canvas, paymentLink, {
            width: Math.min(300, window.innerWidth - 100),
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        }, (error) => {
            if (error) {
                console.error('Error generating QR code:', error);
                showNotification('Error generating QR code. Please try again.', 'error');
                qrDiv.innerHTML = '<p style="color: var(--danger-color);">Failed to generate QR code. Please try again.</p>';
            } else {
                qrSection.style.display = 'block';
                // Store canvas reference for download
                window.qrCanvas = canvas;
                // Scroll to QR code
                qrSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });
    } else {
        // Fallback if QRCode library not loaded
        console.error('QRCode library not loaded');
        showNotification('QR Code library not available. Please refresh the page.', 'error');
        qrDiv.innerHTML = '<p style="color: var(--danger-color);">QR Code library not loaded. Please refresh the page.</p>';
    }
}

// Handle customer form submission
document.getElementById('customer-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    customerData = {
        name: document.getElementById('customer-name').value,
        email: document.getElementById('customer-email').value,
        phone: document.getElementById('customer-phone').value
    };
    
    if (!customerData.name || !customerData.phone) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    generateQRCode();
});

// Confirm payment
document.getElementById('confirm-payment')?.addEventListener('click', async () => {
    if (!customerData.name || !customerData.phone) {
        showNotification('Please fill in customer details first', 'error');
        return;
    }
    
    if (cart.length === 0) {
        showNotification('Cart is empty. Please add services first.', 'error');
        window.location.href = '/cart.html';
        return;
    }
    
    const confirmBtn = document.getElementById('confirm-payment');
    const originalText = confirmBtn.textContent;
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Processing...';
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.18;
    const total = subtotal + tax;
    
    const orderData = {
        items: cart,
        customerName: customerData.name,
        customerEmail: customerData.email,
        customerPhone: customerData.phone,
        subtotal: subtotal,
        tax: tax,
        total: total
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/cart/order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Order created successfully!', 'success');
            // Clear cart
            clearCart();
            
            // Redirect to bill page with bill number
            setTimeout(() => {
                window.location.href = `/bill.html?billNumber=${data.order.billNumber}`;
            }, 1000);
        } else {
            throw new Error(data.message || 'Error creating order');
        }
    } catch (error) {
        console.error('Error creating order:', error);
        showNotification(error.message || 'Error processing payment. Please try again.', 'error');
        confirmBtn.disabled = false;
        confirmBtn.textContent = originalText;
    }
});

// Download QR code
document.getElementById('download-qr')?.addEventListener('click', () => {
    const canvas = window.qrCanvas;
    if (!canvas) {
        showNotification('QR code not generated yet', 'error');
        return;
    }
    
    try {
        // Convert canvas to blob
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `endiran-ai-payment-qr-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showNotification('QR code downloaded successfully!', 'success');
        }, 'image/png');
    } catch (error) {
        console.error('Error downloading QR code:', error);
        showNotification('Error downloading QR code', 'error');
    }
});

// Load cart data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCartData();
});

