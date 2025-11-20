// Load cart from storage
let cart = JSON.parse(localStorage.getItem('lipPaletteCart')) || {};

// Save and update UI
function saveCartAndRefreshUI() {
    localStorage.setItem('lipPaletteCart', JSON.stringify(cart));
    updateCartCount();
}

// Update small bag number
function updateCartCount() {
    const totalItems = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

// Show alert
function showNotification(message) {
    alert(message);
}

// Load products page
async function loadProducts() {
    const productListElement = document.getElementById('product-list');
    if (!productListElement) return;

    try {
        const response = await fetch('../data/products.json');
        const products = await response.json();
        
        productListElement.innerHTML = '';

        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';

            card.innerHTML = `
                <div class="product-image">
                    <img src="${product.image_url}" alt="${product.name}"
                         onerror="this.onerror=null;this.src='../images/default.jpg';">
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <span class="price">$${product.price.toFixed(2)}</span>
                    <button class="add-to-cart" data-id="${product.id}">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            `;

            productListElement.appendChild(card);
        });

        // Add-to-cart buttons
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = e.currentTarget.getAttribute('data-id');
                addToCart(productId, products);
            });
        });

    } catch (error) {
        productListElement.innerHTML = '<p class="loading-message" style="color:red;">Failed to load products.</p>';
    }
}

// Add item to cart
function addToCart(productId, products) {
    const product = products.find(p => p.id === productId);

    if (product) {
        if (cart[productId]) {
            cart[productId].quantity++;
        } else {
            cart[productId] = {
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1
            };
        }
        showNotification(`Added ${product.name} to cart!`);
        saveCartAndRefreshUI();
    }
}

// -------------------------
// CART PAGE FUNCTIONS
// -------------------------

// Load cart.html page
function loadCartPage() {
    const container = document.getElementById("cart-items");
    if (!container) return;

    if (Object.keys(cart).length === 0) {
        container.innerHTML = `<p>Your cart is empty.</p>`;
        document.getElementById("order-button").style.display = "none";
        document.getElementById("cart-summary").textContent = "";
        return;
    }

    container.innerHTML = "";
    let total = 0;

    Object.values(cart).forEach(item => {
        const itemDiv = document.createElement("div");
        itemDiv.style = `
            background:#fff; padding:20px; margin-bottom:15px;
            border-radius:8px; box-shadow:0 3px 8px rgba(0,0,0,0.1);
            display:flex; justify-content:space-between; align-items:center;
        `;

        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        itemDiv.innerHTML = `
            <div>
                <h3>${item.name}</h3>
                <p>Price: $${item.price.toFixed(2)}</p>
                <p>Total: $${itemTotal.toFixed(2)}</p>
            </div>

            <div style="display:flex; align-items:center; gap:10px;">
                <button class="qty-btn" data-id="${item.id}" data-action="decrease">-</button>
                <span style="font-size:1.2em;">${item.quantity}</span>
                <button class="qty-btn" data-id="${item.id}" data-action="increase">+</button>

                <button class="remove-btn" data-id="${item.id}"
                    style="margin-left:20px; background:#e91e63; color:white; padding:6px 12px;
                           border:none; border-radius:5px; cursor:pointer;">
                    Remove
                </button>
            </div>
        `;

        container.appendChild(itemDiv);
    });

    document.getElementById("cart-summary").textContent = 
        `Total Cost: $${total.toFixed(2)}`;

    // Quantity buttons
    document.querySelectorAll(".qty-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const id = e.target.getAttribute("data-id");
            const action = e.target.getAttribute("data-action");
            updateItemQuantity(id, action);
        });
    });

    // Remove button
    document.querySelectorAll(".remove-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const id = e.target.getAttribute("data-id");
            delete cart[id];
            saveCartAndRefreshUI();
            loadCartPage();
        });
    });

    // Show order button
    const orderBtn = document.getElementById("order-button");
    orderBtn.style.display = "inline-block";
    orderBtn.onclick = processOrder;
}

// Update quantity
function updateItemQuantity(id, action) {
    if (cart[id]) {
        if (action === "increase") cart[id].quantity++;
        if (action === "decrease") cart[id].quantity--;

        if (cart[id].quantity <= 0) {
            delete cart[id];
        }
    }
    saveCartAndRefreshUI();
    loadCartPage();
}

// -------------------------
// ORDER FUNCTION
// -------------------------

function processOrder() {
    if (Object.keys(cart).length === 0) {
        alert("Your cart is empty.");
        return;
    }

    alert("Thank you! Your order has been placed.");

    cart = {}; // clear cart
    saveCartAndRefreshUI();
    loadCartPage(); // refresh page
}

// -------------------------
// INITIALIZE
// -------------------------

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();

    if (window.location.pathname.includes('products.html')) {
        loadProducts();
    }

    if (window.location.pathname.includes('cart.html')) {
        loadCartPage();
    }

    const cartButton = document.querySelector('.cart-button');
    if (cartButton) {
        cartButton.addEventListener('click', () => {
            window.location.href = "../pages/cart.html";
        });
    }
});
