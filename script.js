// ==========================================
// NOVA STORE QUICK
// SHOP BEYOND LIMITS
// ==========================================


// ==========================================
// CONFIGURATION
// ==========================================

const WHATSAPP_NUMBER = "233246822699";

const EMAILJS_PUBLIC_KEY = "Hj8VlYPFFG1ixUQxg";
const EMAILJS_SERVICE_ID = "service_rcpnuoo";

const EMAILJS_TEMPLATE_ID = "template_ycpc6la";
const CUSTOMER_EMAIL_TEMPLATE_ID = "template_1q5sm2c";


// ==========================================
// PRODUCTS FROM ADMIN PANEL
// ==========================================

const products = [];

function loadAdminProducts() {

    try {

        const savedProducts = JSON.parse(
            localStorage.getItem("nova_store_quick_products") || "[]"
        );

        if (Array.isArray(savedProducts)) {

            products.push(...savedProducts.map(product => ({
                ...product,
                id: String(product.id),
                description: product.description ||
                    "Discover this product at NOVA STORE."
            })));

        }

    } catch (error) {

        console.error("Could not load admin products:", error);

    }

}

loadAdminProducts();


// ==========================================
// ELEMENTS
// ==========================================

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");

const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

const searchPanel = document.getElementById("searchPanel");
const searchInput = document.getElementById("searchInput");

const checkoutModal = document.getElementById("checkoutModal");

let cart = [];

try {

    cart = JSON.parse(
        localStorage.getItem("nova_store_quick_cart") || "[]"
    );

    if (!Array.isArray(cart)) cart = [];

} catch (error) {

    cart = [];

}


// ==========================================
// EMAILJS LOADER
// ==========================================

let emailJSLoading = null;

function loadEmailJS() {

    if (window.emailjs) {
        return Promise.resolve(window.emailjs);
    }

    if (emailJSLoading) {
        return emailJSLoading;
    }

    emailJSLoading = new Promise((resolve, reject) => {

        const script = document.createElement("script");

        script.src =
            "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";

        script.onload = () => {

            if (window.emailjs) {
                resolve(window.emailjs);
            } else {
                reject(new Error("EmailJS could not initialize."));
            }

        };

        script.onerror = () => {
            reject(new Error("Could not load EmailJS."));
        };

        document.head.appendChild(script);

    });

    return emailJSLoading;

}


// ==========================================
// SAFE HTML
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


// ==========================================
// PRODUCT DISPLAY
// ==========================================

function renderProducts(category = "All", search = "") {

    if (!productGrid) return;

    const filteredProducts = products.filter(product => {

        const matchesCategory =
            category === "All" || product.category === category;

        const matchesSearch =
            String(product.name || "")
                .toLowerCase()
                .includes(search.toLowerCase());

        return matchesCategory && matchesSearch;

    });

    const productTotal = document.getElementById("productTotal");

    if (productTotal) {
        productTotal.textContent = filteredProducts.length;
    }

    if (filteredProducts.length === 0) {

        productGrid.innerHTML = `
            <div class="empty-products">
                <h3>No products available yet</h3>
                <p>We're preparing something special. Check back soon!</p>
            </div>
        `;

        return;

    }

    productGrid.innerHTML = filteredProducts.map(product => {

        const image = product.image
            ? `<img src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.name)}">`
            : `<div class="product-placeholder">
                    <i class="fas fa-box-open"></i>
               </div>`;

        const badge = product.badge
            ? `<span class="product-badge">${escapeHTML(product.badge)}</span>`
            : "";

        const oldPrice = Number(product.oldPrice) > Number(product.price)
            ? `<del>GH₵${Number(product.oldPrice).toLocaleString()}</del>`
            : "";

        return `

            <article class="product-card">

                <div class="product-image">

                    ${badge}

                    <a href="product.html?id=${encodeURIComponent(product.id)}">
                        ${image}
                    </a>

                </div>

                <div class="product-info">

                    <span class="product-category">
                        ${escapeHTML(product.category)}
                    </span>

                    <h3>
                        <a href="product.html?id=${encodeURIComponent(product.id)}">
                            ${escapeHTML(product.name)}
                        </a>
                    </h3>

                    <div class="product-price">

                        GH₵${Number(product.price).toLocaleString()}

                        ${oldPrice}

                    </div>

                    <button
                        class="add-to-cart"
                        onclick="addToCart('${escapeHTML(product.id)}')"
                    >
                        ADD TO BAG
                        <i class="fas fa-arrow-right"></i>
                    </button>

                </div>

            </article>

        `;

    }).join("");

}


// ==========================================
// CATEGORY FILTERING
// ==========================================

document.querySelectorAll("[data-category]").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll("[data-category]").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderProducts(
            button.dataset.category,
            searchInput ? searchInput.value : ""
        );

    });

});


// ==========================================
// SEARCH
// ==========================================

if (searchInput) {

    searchInput.addEventListener("input", () => {

        renderProducts("All", searchInput.value);

    });

}

const searchToggle = document.getElementById("searchToggle");
const closeSearch = document.getElementById("closeSearch");

if (searchToggle && searchPanel) {

    searchToggle.addEventListener("click", () => {
        searchPanel.classList.toggle("active");
    });

}

if (closeSearch && searchPanel) {

    closeSearch.addEventListener("click", () => {
        searchPanel.classList.remove("active");
    });

}


// ==========================================
// CART SYSTEM
// ==========================================

function saveCart() {

    localStorage.setItem(
        "nova_store_quick_cart",
        JSON.stringify(cart)
    );

}

function addToCart(productId) {

    productId = String(productId);

    const product = products.find(
        item => String(item.id) === productId
    );

    if (!product) return;

    const existingItem = cart.find(
        item => String(item.id) === productId
    );

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            id: productId,
            quantity: 1
        });

    }

    saveCart();
    renderCart();

}

function removeFromCart(productId) {

    cart = cart.filter(
        item => String(item.id) !== String(productId)
    );

    saveCart();
    renderCart();

}

function updateQuantity(productId, change) {

    const item = cart.find(
        item => String(item.id) === String(productId)
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {

        removeFromCart(productId);
        return;

    }

    saveCart();
    renderCart();

}


// ==========================================
// RENDER CART
// ==========================================

function renderCart() {

    let totalItems = 0;
    let subtotal = 0;

    cart.forEach(item => {

        const product = products.find(
            p => String(p.id) === String(item.id)
        );

        if (!product) return;

        totalItems += item.quantity;
        subtotal += Number(product.price) * item.quantity;

    });

    if (cartCount) {
        cartCount.textContent = totalItems;
    }

    if (cartSubtotal) {
        cartSubtotal.textContent =
            "GH₵" + subtotal.toLocaleString();
    }

    if (!cartItems) return;

    const validCart = cart.filter(item =>
        products.some(p => String(p.id) === String(item.id))
    );

    if (validCart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <h3>Your bag is empty</h3>
                <p>Discover something amazing at NOVA STORE.</p>
            </div>
        `;

        return;

    }

    cartItems.innerHTML = validCart.map(item => {

        const product = products.find(
            p => String(p.id) === String(item.id)
        );

        return `

            <div class="cart-item">

                <div class="cart-item-image">

                    ${
                        product.image
                        ? `<img src="${escapeHTML(product.image)}"
                                alt="${escapeHTML(product.name)}">`
                        : `<i class="fas fa-box"></i>`
                    }

                </div>

                <div class="cart-item-details">

                    <h4>${escapeHTML(product.name)}</h4>

                    <p>GH₵${Number(product.price).toLocaleString()}</p>

                    <div class="cart-quantity">

                        <button onclick="updateQuantity('${escapeHTML(product.id)}', -1)">
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button onclick="updateQuantity('${escapeHTML(product.id)}', 1)">
                            +
                        </button>

                    </div>

                    <button
                        class="remove-item"
                        onclick="removeFromCart('${escapeHTML(product.id)}')"
                    >
                        Remove
                    </button>

                </div>

            </div>

        `;

    }).join("");

}


// ==========================================
// OPEN AND CLOSE CART
// ==========================================

const cartToggle = document.getElementById("cartToggle");
const closeCart = document.getElementById("closeCart");

function openCart() {

    if (cartDrawer) cartDrawer.classList.add("active");

    if (overlay) overlay.classList.add("active");

}

function closeCartDrawer() {

    if (cartDrawer) cartDrawer.classList.remove("active");

    if (overlay) overlay.classList.remove("active");

}

if (cartToggle) {
    cartToggle.addEventListener("click", openCart);
}

if (closeCart) {
    closeCart.addEventListener("click", closeCartDrawer);
}

if (overlay) {
    overlay.addEventListener("click", closeCartDrawer);
}


// ==========================================
// CHECKOUT
// ==========================================

const checkoutBtn = document.getElementById("checkoutBtn");
const closeCheckout = document.getElementById("closeCheckout");
const checkoutForm = document.getElementById("checkoutForm");

if (checkoutBtn) {

    checkoutBtn.addEventListener("click", () => {

        if (cart.length === 0) {
            alert("Your shopping bag is empty.");
            return;
        }

        closeCartDrawer();

        if (checkoutModal) {
            checkoutModal.classList.add("active");
        }

    });

}

if (closeCheckout && checkoutModal) {

    closeCheckout.addEventListener("click", () => {
        checkoutModal.classList.remove("active");
    });

}


// ==========================================
// SAVE ORDER
// ==========================================

function saveOrder(order) {

    try {

        const existingOrders = JSON.parse(
            localStorage.getItem("nova_store_quick_orders") || "[]"
        );

        if (!Array.isArray(existingOrders)) {
            throw new Error("Invalid order storage.");
        }

        existingOrders.unshift(order);

        localStorage.setItem(
            "nova_store_quick_orders",
            JSON.stringify(existingOrders)
        );

        return true;

    } catch (error) {

        console.error("Could not save order:", error);

        return false;

    }

}


// ==========================================
// PREPARE EMAIL DATA
// ==========================================

function createEmailParameters(order) {

    const orderItems = order.items.map(item => {

        return (
            `${item.name} x ${item.quantity} — GH₵${(item.price * item.quantity).toLocaleString()}`
        );

    }).join("\n");

    return {

        order_id: order.id,
        customer_name: order.customerName,
        customer_email: order.customerEmail,
        customer_phone: order.phone,
        delivery_address: order.address,
        order_items: orderItems,
        order_total: `GH₵${order.total.toLocaleString()}`,
        order_date: order.date,
        order_status: order.status

    };

}


// ==========================================
// SEND STORE ORDER EMAIL
// ==========================================

async function sendStoreOrderEmail(order) {

    try {

        const emailjs = await loadEmailJS();

        emailjs.init({
            publicKey: EMAILJS_PUBLIC_KEY
        });

        await emailjs.send(
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            createEmailParameters(order)
        );

        return true;

    } catch (error) {

        console.error("Store notification failed:", error);

        return false;

    }

}


// ==========================================
// SEND CUSTOMER CONFIRMATION EMAIL
// ==========================================

async function sendCustomerConfirmationEmail(order) {

    try {

        const emailjs = await loadEmailJS();

        emailjs.init({
            publicKey: EMAILJS_PUBLIC_KEY
        });

        await emailjs.send(
            EMAILJS_SERVICE_ID,
            CUSTOMER_EMAIL_TEMPLATE_ID,
            createEmailParameters(order)
        );

        return true;

    } catch (error) {

        console.error("Customer confirmation failed:", error);

        return false;

    }

}


// ==========================================
// BUILD WHATSAPP MESSAGE
// ==========================================

function createWhatsAppMessage(order) {

    let message = "🛍️ *NOVA STORE ORDER*\n\n";

    message += `*Order Number:* ${order.id}\n`;
    message += `*Customer:* ${order.customerName}\n`;
    message += `*Email:* ${order.customerEmail}\n`;
    message += `*Phone:* ${order.phone}\n`;
    message += `*Delivery Address:* ${order.address}\n\n`;

    message += "*ORDER DETAILS:*\n";

    order.items.forEach(item => {

        message +=
            `${item.name} x ${item.quantity} = GH₵${(item.price * item.quantity).toLocaleString()}\n`;

    });

    message +=
        `\n*TOTAL: GH₵${order.total.toLocaleString()}*`;

    return message;

}


// ==========================================
// OPEN WHATSAPP
// ==========================================

function openWhatsAppOrder(order, whatsappTab) {

    const message = createWhatsAppMessage(order);

    const whatsappURL =
        "https://wa.me/" +
        WHATSAPP_NUMBER +
        "?text=" +
        encodeURIComponent(message);

    if (whatsappTab && !whatsappTab.closed) {

        whatsappTab.location.href = whatsappURL;

        return true;

    }

    // Fallback if the browser blocks the new tab.

    const link = document.createElement("a");

    link.href = whatsappURL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);

    link.click();

    link.remove();

    return false;

}


// ==========================================
// CHECKOUT SUBMISSION
// ==========================================

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (cart.length === 0) {
            alert("Your bag is empty.");
            return;
        }

        const submitButton = checkoutForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton && submitButton.disabled) return;

        const name = document.getElementById("customerName").value.trim();

        const email = document.getElementById("customerEmail").value.trim();

        const phone = document.getElementById("customerPhone").value.trim();

        const address = document.getElementById("customerAddress").value.trim();

        if (!name || !email || !phone || !address) {

            alert("Please complete all your delivery details.");

            return;

        }


        // ==================================
        // PREPARE ORDER ITEMS
        // ==================================

        let total = 0;

        const orderItems = [];

        cart.forEach(item => {

            const product = products.find(
                p => String(p.id) === String(item.id)
            );

            if (!product) return;

            const quantity = Number(item.quantity);
            const price = Number(product.price);

            if (
                !Number.isFinite(quantity) ||
                quantity < 1 ||
                !Number.isFinite(price) ||
                price < 0
            ) return;

            total += price * quantity;

            orderItems.push({

                id: String(product.id),
                name: product.name,
                price: price,
                quantity: quantity

            });

        });

        if (orderItems.length === 0) {

            alert("Your bag does not contain any valid products.");

            return;

        }


        // ==================================
        // CREATE ORDER
        // ==================================

        const order = {

            id: "NOVA-" + Date.now(),
            customerName: name,
            customerEmail: email,
            phone: phone,
            address: address,
            items: orderItems,
            total: total,
            status: "Pending",
            date: new Date().toLocaleString()

        };


        // ==================================
        // OPEN WHATSAPP TAB IMMEDIATELY
        // ==================================

        // This must happen before any await.
        // It gives the browser a direct user action.

        let whatsappTab = null;

        if (WHATSAPP_NUMBER && WHATSAPP_NUMBER !== "233XXXXXXXXX") {

            whatsappTab = window.open("about:blank", "_blank");

        }


        // ==================================
        // SAVE ORDER
        // ==================================

        const saved = saveOrder(order);

        if (!saved) {

            if (whatsappTab && !whatsappTab.closed) {
                whatsappTab.close();
            }

            alert("We could not save this order. Please try again.");

            return;

        }


        // ==================================
        // OPEN WHATSAPP ORDER MESSAGE
        // ==================================

        let whatsappOpened = false;

        if (WHATSAPP_NUMBER && WHATSAPP_NUMBER !== "233XXXXXXXXX") {

            try {

                whatsappOpened = openWhatsAppOrder(
                    order,
                    whatsappTab
                );

            } catch (error) {

                console.error("WhatsApp could not open:", error);

                if (whatsappTab && !whatsappTab.closed) {
                    whatsappTab.close();
                }

            }

        }


        // ==================================
        // DISABLE SUBMIT BUTTON
        // ==================================

        if (submitButton) {

            submitButton.disabled = true;
            submitButton.textContent = "SENDING ORDER...";

        }


        // ==================================
        // SEND BOTH EMAILS
        // ==================================

        const results = await Promise.allSettled([

            sendStoreOrderEmail(order),

            sendCustomerConfirmationEmail(order)

        ]);

        const storeEmailSent =
            results[0].status === "fulfilled" &&
            results[0].value === true;

        const customerEmailSent =
            results[1].status === "fulfilled" &&
            results[1].value === true;


        // ==================================
        // CLEAR CART
        // ==================================

        cart = [];

        saveCart();
        renderCart();

        if (checkoutModal) {
            checkoutModal.classList.remove("active");
        }


        // ==================================
        // SHOW RESULT
        // ==================================

        let message = `Order ${order.id} has been recorded.\n\n`;

        message += storeEmailSent
            ? "✓ Store notification email sent.\n"
            : "✗ Store notification email failed.\n";

        message += customerEmailSent
            ? "✓ Customer confirmation email sent.\n"
            : "✗ Customer confirmation email failed.\n";

        if (WHATSAPP_NUMBER === "233XXXXXXXXX") {

            message += "\nPlease configure your WhatsApp number.";

        } else if (!whatsappOpened) {

            message += "\nWhatsApp may have been blocked by your browser. Please allow pop-ups for this store and try again.";

        } else {

            message += "\nWhatsApp was opened with the order message.";

        }

        alert(message);


        // ==================================
        // RESTORE BUTTON
        // ==================================

        if (submitButton) {

            submitButton.disabled = false;
            submitButton.textContent = "PLACE ORDER";

        }

        checkoutForm.reset();

    });

}


// ==========================================
// MOBILE NAVIGATION
// ==========================================

const menuToggle = document.getElementById("menuToggle");

if (menuToggle) {

    menuToggle.addEventListener("click", () => {

        const nav = document.querySelector(".nav-links");

        if (nav) {
            nav.classList.toggle("active");
        }

    });

}


// ==========================================
// INITIALIZE STORE
// ==========================================

renderProducts();

renderCart();

console.log("NOVA STORE QUICK READY.");