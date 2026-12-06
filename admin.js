/* =========================================
   NOVA STORE QUICK
   ADMIN PANEL + ORDER MANAGEMENT
========================================= */


// =========================================
// SETTINGS
// =========================================

const ADMIN_PASSWORD = "novaclicks";

const STORAGE_KEY = "nova_store_quick_products";

const ORDERS_KEY = "nova_store_quick_orders";


// =========================================
// ADMIN LOGIN
// =========================================

const enteredPassword = prompt(
    "NOVA STORE ADMIN\n\nEnter your password:"
);

if (enteredPassword !== ADMIN_PASSWORD) {

    alert("Access denied!");

    window.location.href = "index.html";

    throw new Error("Admin access denied.");

}


// =========================================
// ELEMENTS
// =========================================

const productForm = document.getElementById("productForm");

const productList = document.getElementById("productList");

const adminMessage = document.getElementById("adminMessage");

const imageInput = document.getElementById("productImage");

const imagePreview = document.getElementById("imagePreview");

const fileName = document.getElementById("fileName");

const totalProducts = document.getElementById("totalProducts");

const totalOrders = document.getElementById("totalOrders");

const pendingOrders = document.getElementById("pendingOrders");

const ordersList = document.getElementById("ordersList");

const refreshOrders = document.getElementById("refreshOrders");


// =========================================
// SELECTED IMAGE
// =========================================

let selectedImage = "";


// =========================================
// STORAGE HELPERS
// =========================================

function readStorage(key) {

    try {

        const data = JSON.parse(
            localStorage.getItem(key) || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch (error) {

        console.error("Storage error:", error);

        return [];

    }

}


function getProducts() {

    return readStorage(STORAGE_KEY);

}


function getOrders() {

    return readStorage(ORDERS_KEY);

}


function saveProducts(products) {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(products)
    );

}


function saveOrders(orders) {

    localStorage.setItem(
        ORDERS_KEY,
        JSON.stringify(orders)
    );

}


// =========================================
// IMAGE UPLOAD
// =========================================

if (imageInput) {

    imageInput.addEventListener("change", function() {

        const file = this.files[0];

        if (!file) {

            selectedImage = "";

            fileName.textContent = "No image selected";

            imagePreview.style.display = "none";

            return;

        }


        if (!file.type.startsWith("image/")) {

            alert("Please select a valid image.");

            this.value = "";

            return;

        }


        if (file.size > 2 * 1024 * 1024) {

            alert("Image must be smaller than 2MB.");

            this.value = "";

            return;

        }


        const reader = new FileReader();


        reader.onload = function(event) {

            selectedImage = event.target.result;

            imagePreview.src = selectedImage;

            imagePreview.style.display = "block";

            fileName.textContent = file.name;

        };


        reader.onerror = function() {

            alert("Could not read this image.");

        };


        reader.readAsDataURL(file);

    });

}


// =========================================
// ADD PRODUCT
// =========================================

if (productForm) {

    productForm.addEventListener("submit", function(event) {

        event.preventDefault();


        const name = document.getElementById("productName").value.trim();

        const category = document.getElementById("productCategory").value;

        const price = Number(document.getElementById("productPrice").value);

        const oldPrice = Number(
            document.getElementById("productOldPrice").value
        ) || 0;

        const stock = Number(
            document.getElementById("productStock").value
        );

        const badge = document.getElementById("productBadge").value.trim();


        if (!name || price <= 0 || stock < 0) {

            adminMessage.textContent =
                "Please enter valid product information.";

            return;

        }


        if (oldPrice > 0 && oldPrice <= price) {

            adminMessage.textContent =
                "Previous price must be higher than selling price.";

            return;

        }


        if (!selectedImage) {

            adminMessage.textContent =
                "Please choose a product image.";

            return;

        }


        const newProduct = {

            id: "nova-" + Date.now(),

            name: name,

            category: category,

            price: price,

            oldPrice: oldPrice,

            stock: stock,

            badge: badge,

            image: selectedImage,

            featured: false

        };


        const products = getProducts();

        products.push(newProduct);


        try {

            saveProducts(products);

        } catch (error) {

            adminMessage.textContent =
                "Storage is full. Try a smaller image.";

            return;

        }


        productForm.reset();

        selectedImage = "";

        imagePreview.src = "";

        imagePreview.style.display = "none";

        fileName.textContent = "No image selected";

        document.getElementById("productStock").value = 1;


        adminMessage.textContent =
            "SUCCESS! Product added successfully.";


        displayProducts();

        updateDashboardStats();

    });

}


// =========================================
// DISPLAY PRODUCTS
// =========================================

function displayProducts() {

    if (!productList) return;

    const products = getProducts();

    productList.innerHTML = "";


    if (products.length === 0) {

        productList.innerHTML = `
            <p class="empty-message">
                No products added yet.
            </p>
        `;

        return;

    }


    products.forEach(function(product) {

        const row = document.createElement("div");

        row.className = "product-row";


        const details = document.createElement("div");


        const title = document.createElement("strong");

        title.textContent = product.name;


        const information = document.createElement("small");

        information.textContent =
            product.category +
            " | GH₵" + Number(product.price).toFixed(2) +
            " | Stock: " + product.stock;


        details.appendChild(title);

        details.appendChild(information);


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";

        deleteButton.textContent = "Delete";


        deleteButton.addEventListener("click", function() {

            deleteProduct(product.id);

        });


        row.appendChild(details);

        row.appendChild(deleteButton);

        productList.appendChild(row);

    });

}


// =========================================
// DELETE PRODUCT
// =========================================

function deleteProduct(productId) {

    const confirmed = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;


    const products = getProducts().filter(function(product) {

        return String(product.id) !== String(productId);

    });


    saveProducts(products);

    adminMessage.textContent =
        "Product deleted successfully.";

    displayProducts();

    updateDashboardStats();

}


// =========================================
// ORDER MANAGEMENT
// =========================================

function displayOrders() {

    if (!ordersList) return;

    const orders = getOrders();

    ordersList.innerHTML = "";


    if (orders.length === 0) {

        ordersList.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-box-open"></i>
                <p>No orders have been received yet.</p>
            </div>
        `;

        updateDashboardStats();

        return;

    }


    orders.slice().reverse().forEach(function(order) {

        const row = document.createElement("div");

        row.className = "order-row";


        const orderTop = document.createElement("div");

        orderTop.className = "order-top";


        const orderNumber = document.createElement("strong");

        orderNumber.textContent =
            "ORDER #" + String(order.id || "UNKNOWN");


        const status = document.createElement("span");

        status.className = "order-status";

        status.textContent = order.status || "Pending";


        orderTop.appendChild(orderNumber);

        orderTop.appendChild(status);


        const details = document.createElement("div");

        details.className = "order-details";


        const customer = document.createElement("p");

        customer.innerHTML = "<strong>Customer:</strong> ";

        customer.appendChild(
            document.createTextNode(order.customerName || "Not provided")
        );


        const phone = document.createElement("p");

        phone.innerHTML = "<strong>Phone:</strong> ";

        phone.appendChild(
            document.createTextNode(order.phone || "Not provided")
        );


        const address = document.createElement("p");

        address.innerHTML = "<strong>Delivery address:</strong> ";

        address.appendChild(
            document.createTextNode(order.address || "Not provided")
        );


        const items = document.createElement("p");

        items.innerHTML = "<strong>Products:</strong> ";

        const itemText = Array.isArray(order.items)
            ? order.items.map(item =>
                `${item.name || "Product"} x ${item.quantity || 1}`
            ).join(", ")
            : "Order details unavailable";

        items.appendChild(document.createTextNode(itemText));


        const amount = document.createElement("p");

        amount.innerHTML = "<strong>Total:</strong> ";

        amount.appendChild(
            document.createTextNode(
                "GH₵" + Number(order.total || 0).toLocaleString()
            )
        );


        const date = document.createElement("p");

        date.innerHTML = "<strong>Date:</strong> ";

        date.appendChild(
            document.createTextNode(
                order.date || "Not provided"
            )
        );


        details.appendChild(customer);

        details.appendChild(phone);

        details.appendChild(address);

        details.appendChild(items);

        details.appendChild(amount);

        details.appendChild(date);


        const actions = document.createElement("div");

        actions.className = "order-actions";


        const statusSelect = document.createElement("select");

        const statuses = [
            "Pending",
            "Confirmed",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];


        statuses.forEach(function(value) {

            const option = document.createElement("option");

            option.value = value;

            option.textContent = value;

            if ((order.status || "Pending") === value) {
                option.selected = true;
            }

            statusSelect.appendChild(option);

        });


        statusSelect.addEventListener("change", function() {

            updateOrderStatus(order.id, this.value);

        });


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-order";

        deleteButton.textContent = "Delete Order";


        deleteButton.addEventListener("click", function() {

            deleteOrder(order.id);

        });


        actions.appendChild(statusSelect);

        actions.appendChild(deleteButton);


        row.appendChild(orderTop);

        row.appendChild(details);

        row.appendChild(actions);


        ordersList.appendChild(row);

    });


    updateDashboardStats();

}


// =========================================
// UPDATE ORDER STATUS
// =========================================

function updateOrderStatus(orderId, newStatus) {

    const orders = getOrders();

    const order = orders.find(function(item) {

        return String(item.id) === String(orderId);

    });


    if (!order) return;

    order.status = newStatus;


    try {

        saveOrders(orders);

        displayOrders();

    } catch (error) {

        alert("Could not update order status.");

    }

}


// =========================================
// DELETE ORDER
// =========================================

function deleteOrder(orderId) {

    const confirmed = confirm(
        "Are you sure you want to delete this order?"
    );

    if (!confirmed) return;


    const orders = getOrders().filter(function(order) {

        return String(order.id) !== String(orderId);

    });


    saveOrders(orders);

    displayOrders();

}


// =========================================
// DASHBOARD STATISTICS
// =========================================

function updateDashboardStats() {

    const products = getProducts();

    const orders = getOrders();


    const pending = orders.filter(function(order) {

        return (order.status || "Pending") === "Pending";

    });


    const delivered = orders.filter(function(order) {

        return order.status === "Delivered";

    });


    if (totalProducts) {
        totalProducts.textContent = products.length;
    }


    if (totalOrders) {
        totalOrders.textContent = orders.length;
    }


    if (pendingOrders) {
        pendingOrders.textContent = pending.length;
    }


    const allOrdersCount = document.getElementById("allOrdersCount");

    const pendingOrdersCount = document.getElementById("pendingOrdersCount");

    const deliveredOrdersCount = document.getElementById("deliveredOrdersCount");


    if (allOrdersCount) {
        allOrdersCount.textContent = orders.length;
    }


    if (pendingOrdersCount) {
        pendingOrdersCount.textContent = pending.length;
    }


    if (deliveredOrdersCount) {
        deliveredOrdersCount.textContent = delivered.length;
    }

}


// =========================================
// REFRESH ORDERS
// =========================================

if (refreshOrders) {

    refreshOrders.addEventListener("click", function() {

        displayOrders();

        alert("Orders refreshed.");

    });

}


// =========================================
// START ADMIN
// =========================================

displayProducts();

displayOrders();

updateDashboardStats();


console.log("NOVA STORE ADMIN READY.");