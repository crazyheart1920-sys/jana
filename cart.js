let cart = [];

// Load cart and display
function loadCart() {
    cart = getCart();
    displayCart();
}

// Display cart items
function displayCart() {
    const emptyDiv = document.getElementById('cart-empty');
    const contentDiv = document.getElementById('cart-content');
    const itemsDiv = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        emptyDiv.style.display = 'block';
        contentDiv.style.display = 'none';
        return;
    }
    
    emptyDiv.style.display = 'none';
    contentDiv.style.display = 'block';
    
    // Display cart items
    itemsDiv.innerHTML = cart.map(item => {
        const imageUrl = item.image || '/images/services/default-service.jpg';
        return `
        <div class="cart-item">
            <img src="${imageUrl}" alt="${item.name}" class="cart-item-image"
                 onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'%3E%3Crect fill=\'%23e2e8f0\' width=\'200\' height=\'200\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%2364748b\' font-family=\'Arial\' font-size=\'14\'%3E${encodeURIComponent(item.name)}%3C/text%3E%3C/svg%3E';">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>Price: ${formatCurrency(item.price)}</p>
            </div>
            <div class="cart-item-price">${formatCurrency(item.price * item.quantity)}</div>
            <div class="cart-item-quantity">
                <button onclick="decreaseQuantity('${item.id}')" aria-label="Decrease quantity">-</button>
                <input type="number" value="${item.quantity}" min="1" 
                       onchange="updateQuantity('${item.id}', this.value)" aria-label="Quantity">
                <button onclick="increaseQuantity('${item.id}')" aria-label="Increase quantity">+</button>
            </div>
            <div class="cart-item-remove" onclick="removeItem('${item.id}')" role="button" tabindex="0" 
                 onkeypress="if(event.key==='Enter') removeItem('${item.id}')">Remove</div>
        </div>
    `;
    }).join('');
    
    // Calculate totals
    calculateTotals();
}

// Calculate totals
function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.18; // 18% tax
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('tax').textContent = formatCurrency(tax);
    document.getElementById('total').textContent = formatCurrency(total);
}

// Update quantity
window.updateQuantity = function(id, quantity) {
    updateCartQuantity(id, parseInt(quantity));
    loadCart();
};

// Increase quantity
window.increaseQuantity = function(id) {
    const item = cart.find(i => i.id === id);
    if (item) {
        updateCartQuantity(id, item.quantity + 1);
        loadCart();
    }
};

// Decrease quantity
window.decreaseQuantity = function(id) {
    const item = cart.find(i => i.id === id);
    if (item && item.quantity > 1) {
        updateCartQuantity(id, item.quantity - 1);
        loadCart();
    }
};

// Remove item
window.removeItem = function(id) {
    if (confirm('Remove this item from cart?')) {
        removeFromCart(id);
        loadCart();
        showNotification('Item removed from cart', 'info');
    }
};

// Clear cart
document.getElementById('clear-cart')?.addEventListener('click', () => {
    if (confirm('Clear all items from cart?')) {
        clearCart();
        loadCart();
        showNotification('Cart cleared', 'info');
    }
});

// Pay now - redirect to payment page
document.getElementById('pay-now')?.addEventListener('click', () => {
    if (cart.length === 0) {
        showNotification('Cart is empty', 'error');
        return;
    }
    window.location.href = '/payment.html';
});

// Load cart on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});


