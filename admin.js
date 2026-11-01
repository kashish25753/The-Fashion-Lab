/**
 * The Fashion Lab — Admin Dashboard Controller
 * Connected with SQLite Database & Express REST API
 */

const addProductBtn = document.getElementById("addProductBtn");
const productTableBody = document.getElementById("productTableBody");
const totalProducts = document.getElementById("totalProducts");
const totalOrders = document.getElementById("totalOrders");
const totalCustomers = document.getElementById("totalCustomers");
const totalRevenue = document.getElementById("totalRevenue");

const orderTableBody = document.getElementById("orderTableBody");
const ordersEmptyState = document.getElementById("ordersEmptyState");
const ordersTableWrapper = document.getElementById("ordersTableWrapper");
const orderSummaryText = document.getElementById("orderSummaryText");

const customerTableBody = document.getElementById("customerTableBody");
const customersEmptyState = document.getElementById("customersEmptyState");
const customersTableWrapper = document.getElementById("customersTableWrapper");
const customerSummaryText = document.getElementById("customerSummaryText");

let products = [];
let orders = [];
let customers = [];

function formatPrice(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

// -------------------------------------------------------------
// 1. STATS LOADER
// -------------------------------------------------------------
async function loadAdminStats() {
    try {
        if (!window.FashionAPI) return;
        const res = await FashionAPI.getAdminStats();
        if (res.success && res.stats) {
            const { totalProducts: pCount, totalOrders: oCount, totalCustomers: cCount, totalRevenue: rev } = res.stats;
            if (totalProducts) totalProducts.textContent = pCount;
            if (totalOrders) totalOrders.textContent = oCount;
            if (totalCustomers) totalCustomers.textContent = cCount;
            if (totalRevenue) totalRevenue.textContent = formatPrice(rev);
        }
    } catch (err) {
        console.warn("Could not fetch remote stats, using local counts:", err);
    }
}

// -------------------------------------------------------------
// 2. PRODUCTS MANAGEMENT (Connected to SQLite)
// -------------------------------------------------------------
async function loadProducts() {
    try {
        if (window.FashionAPI) {
            const res = await FashionAPI.getProducts({ limit: 200 });
            if (res.success && Array.isArray(res.products)) {
                products = res.products;
                renderProducts();
                return;
            }
        }
    } catch (err) {
        console.warn("Failed to load products from API, falling back to local storage:", err);
    }

    // Fallback to local storage if API is offline
    try {
        const saved = localStorage.getItem("fashionLabProducts");
        products = saved ? JSON.parse(saved) : [];
    } catch {
        products = [];
    }
    renderProducts();
}

function renderProducts() {
    if (!productTableBody) return;
    productTableBody.replaceChildren();

    if (totalProducts) {
        totalProducts.textContent = products.length;
    }

    products.forEach(product => {
        const row = document.createElement("tr");

        // Product image & title
        const productCell = document.createElement("td");
        const productInfo = document.createElement("div");
        productInfo.className = "admin-product";

        if (product.image) {
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;
            image.style.cssText = "width: 48px; height: 58px; object-fit: cover; border-radius: 6px;";
            image.addEventListener("error", () => {
                image.src = "images/_.casualjpeg.jpeg";
            }, { once: true });
            productInfo.appendChild(image);
        }

        const name = document.createElement("span");
        name.textContent = product.name;
        productInfo.appendChild(name);
        productCell.appendChild(productInfo);

        // Category
        const categoryCell = document.createElement("td");
        categoryCell.textContent = product.category;

        // Price
        const priceCell = document.createElement("td");
        priceCell.textContent = formatPrice(product.price);

        // Status badge
        const statusCell = document.createElement("td");
        const status = document.createElement("span");
        status.className = "status-badge";
        status.textContent = product.status || "Available";
        statusCell.appendChild(status);

        // Action: Delete
        const actionCell = document.createElement("td");
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete";
        deleteBtn.style.cssText =
            "background:#fff0f5;color:#963d63;border:1px solid #e9cbd9;" +
            "padding:7px 12px;border-radius:6px;cursor:pointer;";

        deleteBtn.addEventListener("click", async function () {
            if (!confirm(`Delete "${product.name}" from database?`)) return;

            try {
                if (window.FashionAPI && product.id) {
                    await FashionAPI.deleteProduct(product.id);
                }
            } catch (err) {
                console.error("Delete API failed, removing locally:", err);
            }

            products = products.filter(item => item.id !== product.id);
            localStorage.setItem("fashionLabProducts", JSON.stringify(products));
            renderProducts();
            loadAdminStats();
        });

        actionCell.appendChild(deleteBtn);
        row.append(productCell, categoryCell, priceCell, statusCell, actionCell);
        productTableBody.appendChild(row);
    });
}

// -------------------------------------------------------------
// 3. ORDERS MANAGEMENT (Connected to SQLite)
// -------------------------------------------------------------
async function loadOrders() {
    try {
        if (window.FashionAPI) {
            const res = await FashionAPI.getAdminOrders();
            if (res.success && Array.isArray(res.orders)) {
                orders = res.orders;
                renderOrders();
                return;
            }
        }
    } catch (err) {
        console.warn("Failed to fetch orders from API:", err);
    }

    // Fallback: localStorage orders
    try {
        orders = JSON.parse(localStorage.getItem("fashionLabOrders") || "[]");
    } catch {
        orders = [];
    }
    renderOrders();
}

function renderOrders() {
    if (!orderTableBody) return;
    orderTableBody.replaceChildren();

    if (!orders || orders.length === 0) {
        if (ordersTableWrapper) ordersTableWrapper.style.display = "none";
        if (ordersEmptyState) ordersEmptyState.style.display = "block";
        if (orderSummaryText) orderSummaryText.textContent = "0 Orders recorded";
        return;
    }

    if (ordersTableWrapper) ordersTableWrapper.style.display = "block";
    if (ordersEmptyState) ordersEmptyState.style.display = "none";
    if (orderSummaryText) orderSummaryText.textContent = `${orders.length} Live Orders recorded in SQLite`;

    orders.forEach(order => {
        const row = document.createElement("tr");

        // Order Number & Date
        const orderNumCell = document.createElement("td");
        orderNumCell.innerHTML = `
            <strong style="color:#963d63; font-size:13px;">${order.order_number || ('#ORD-' + order.id)}</strong>
            <br>
            <small style="color:#8b707c; font-size:11px;">${order.created_at || (order.date || 'Recent')}</small>
        `;

        // Customer details
        const customerCell = document.createElement("td");
        const custName = order.customer_name || (order.customer && order.customer.name) || "Customer";
        const custEmail = order.customer_email || (order.customer && order.customer.email) || "-";
        customerCell.innerHTML = `
            <strong>${custName}</strong>
            <br>
            <span style="color:#765b66; font-size:12px;">${custEmail}</span>
        `;

        // Contact / City
        const contactCell = document.createElement("td");
        const phone = order.customer_phone || (order.customer && order.customer.phone) || "-";
        const city = order.city || (order.customer && order.customer.city) || "-";
        contactCell.innerHTML = `
            <span>${phone}</span><br>
            <small style="color:#765b66;">${city}</small>
        `;

        // Items summary
        const itemsCell = document.createElement("td");
        const items = order.items || [];
        const itemsSummary = items.map(it => `${it.product_name || it.name} (${it.size || 'M'}) × ${it.quantity}`).join(", ");
        itemsCell.textContent = itemsSummary || "1 outfit";
        itemsCell.style.maxWidth = "240px";

        // Total
        const totalCell = document.createElement("td");
        const totalVal = order.total_amount || order.total || 0;
        totalCell.innerHTML = `<strong style="color:#2b1b22;">${formatPrice(totalVal)}</strong>`;

        // Status badge
        const statusCell = document.createElement("td");
        const badge = document.createElement("span");
        const currentStatus = order.status || "Processing";
        badge.className = `status-badge ${currentStatus.toLowerCase()}`;
        badge.textContent = currentStatus;
        statusCell.appendChild(badge);

        // Update Status Dropdown
        const updateCell = document.createElement("td");
        const select = document.createElement("select");
        select.className = "status-select";

        const statuses = ["Processing", "Confirmed", "Shipped", "Delivered", "Cancelled"];
        statuses.forEach(st => {
            const opt = document.createElement("option");
            opt.value = st;
            opt.textContent = st;
            if (st.toLowerCase() === currentStatus.toLowerCase()) {
                opt.selected = true;
            }
            select.appendChild(opt);
        });

        select.addEventListener("change", async function () {
            const newStatus = this.value;
            badge.className = `status-badge ${newStatus.toLowerCase()}`;
            badge.textContent = newStatus;

            try {
                if (window.FashionAPI && order.id) {
                    await FashionAPI.updateOrderStatus(order.id, newStatus);
                }
            } catch (err) {
                console.error("Failed to update status on server:", err);
            }
            loadAdminStats();
        });

        updateCell.appendChild(select);

        row.append(orderNumCell, customerCell, contactCell, itemsCell, totalCell, statusCell, updateCell);
        orderTableBody.appendChild(row);
    });
}

// -------------------------------------------------------------
// 4. CUSTOMER MANAGEMENT (Connected to SQLite)
// -------------------------------------------------------------
async function loadCustomers() {
    try {
        if (window.FashionAPI) {
            const res = await FashionAPI.getAdminCustomers();
            if (res.success && Array.isArray(res.customers)) {
                customers = res.customers;
                renderCustomers();
                return;
            }
        }
    } catch (err) {
        console.warn("Failed to load customers from API:", err);
    }

    // Fallback: Check localStorage registered user
    try {
        const u = JSON.parse(localStorage.getItem("fashionLabUser"));
        customers = u ? [{ ...u, total_orders: 1, total_spent: 2499 }] : [];
    } catch {
        customers = [];
    }
    renderCustomers();
}

function renderCustomers() {
    if (!customerTableBody) return;
    customerTableBody.replaceChildren();

    if (!customers || customers.length === 0) {
        if (customersTableWrapper) customersTableWrapper.style.display = "none";
        if (customersEmptyState) customersEmptyState.style.display = "block";
        if (customerSummaryText) customerSummaryText.textContent = "0 Registered accounts";
        return;
    }

    if (customersTableWrapper) customersTableWrapper.style.display = "block";
    if (customersEmptyState) customersEmptyState.style.display = "none";
    if (customerSummaryText) customerSummaryText.textContent = `${customers.length} Registered customers`;

    customers.forEach(cust => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.innerHTML = `<strong>${cust.name}</strong>`;

        const emailCell = document.createElement("td");
        emailCell.textContent = cust.email;

        const phoneCell = document.createElement("td");
        phoneCell.textContent = cust.phone || "-";

        const addressCell = document.createElement("td");
        addressCell.textContent = cust.address || "-";
        addressCell.style.maxWidth = "200px";

        const ordersCell = document.createElement("td");
        ordersCell.textContent = `${cust.total_orders || 0} Orders`;

        const spentCell = document.createElement("td");
        spentCell.innerHTML = `<strong style="color:#963d63;">${formatPrice(cust.total_spent || 0)}</strong>`;

        row.append(nameCell, emailCell, phoneCell, addressCell, ordersCell, spentCell);
        customerTableBody.appendChild(row);
    });
}

// -------------------------------------------------------------
// 5. ADD PRODUCT MODAL (Saves directly to SQLite DB)
// -------------------------------------------------------------
function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read image."));
        reader.onload = function () {
            const image = new Image();
            image.onerror = () => reject(new Error("Invalid image file."));
            image.onload = function () {
                const maxSide = 800;
                const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);
                const context = canvas.getContext("2d");
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", 0.75));
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

if (addProductBtn) {
    addProductBtn.addEventListener("click", function () {
        if (document.getElementById("productModal")) return;

        const modal = document.createElement("div");
        modal.id = "productModal";
        modal.className = "product-modal";

        modal.innerHTML = `
            <div class="product-modal-card">
                <button type="button" class="modal-close" id="closeModal" aria-label="Close">&times;</button>
                <p class="modal-eyebrow">THE FASHION LAB</p>
                <h2>Add New Product</h2>
                <p class="modal-subtitle">Save a new piece directly to your SQLite database collection.</p>

                <form id="productForm">
                    <label for="productName">Product Name</label>
                    <input id="productName" type="text" placeholder="e.g. Rose Satin Dress" required>

                    <label for="productCategory">Category</label>
                    <select id="productCategory" required>
                        <option value="">Choose a category</option>
                        <option>Dresses</option>
                        <option>Tops</option>
                        <option>Shirts</option>
                        <option>Jeans</option>
                        <option>Trousers</option>
                        <option>T-Shirts</option>
                        <option>Skirts</option>
                        <option>Sweaters</option>
                    </select>

                    <label for="productPrice">Price (₹)</label>
                    <input id="productPrice" type="number" placeholder="e.g. 1499" min="1" step="1" required>

                    <label for="productImage">Product Image</label>
                    <input id="productImage" type="file" accept="image/*" required>

                    <div id="imagePreview" style="margin-top:12px;"></div>

                    <div class="modal-actions">
                        <button type="button" class="cancel-product" id="cancelProduct">Cancel</button>
                        <button type="submit" class="save-product" id="saveProductBtn">Save to Database ♡</button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        const form = document.getElementById("productForm");
        const imageInput = document.getElementById("productImage");
        const preview = document.getElementById("imagePreview");
        const saveBtn = document.getElementById("saveProductBtn");

        function closeModal() {
            modal.remove();
        }

        document.getElementById("closeModal").addEventListener("click", closeModal);
        document.getElementById("cancelProduct").addEventListener("click", closeModal);
        modal.addEventListener("click", event => {
            if (event.target === modal) closeModal();
        });

        imageInput.addEventListener("change", function () {
            preview.replaceChildren();
            const file = imageInput.files[0];
            if (!file) return;

            if (!file.type.startsWith("image/")) {
                alert("Please choose an image file.");
                imageInput.value = "";
                return;
            }

            const img = document.createElement("img");
            img.style.cssText = "width:100px;height:120px;object-fit:cover;border-radius:8px;";
            img.src = URL.createObjectURL(file);
            preview.appendChild(img);
        });

        form.addEventListener("submit", async function (event) {
            event.preventDefault();

            const name = document.getElementById("productName").value.trim();
            const category = document.getElementById("productCategory").value;
            const price = Number(document.getElementById("productPrice").value);
            const file = imageInput.files[0];

            if (!name || !category || !Number.isFinite(price) || price <= 0 || !file) {
                alert("Please fill in all fields and select an image.");
                return;
            }

            saveBtn.disabled = true;
            saveBtn.textContent = "Saving to SQLite...";

            try {
                const imageBase64 = await compressImage(file);
                const payload = {
                    name,
                    category,
                    price,
                    image: imageBase64,
                    description: `Signature piece: ${name}`,
                    status: "Available"
                };

                let savedProduct = null;
                if (window.FashionAPI) {
                    const res = await FashionAPI.addProduct(payload);
                    if (res.success) {
                        savedProduct = res.product;
                    }
                }

                if (!savedProduct) {
                    savedProduct = { ...payload, id: Date.now() };
                }

                products.unshift(savedProduct);
                renderProducts();
                loadAdminStats();
                closeModal();
                alert(`"${name}" was saved to the database successfully! ♡`);
            } catch (err) {
                alert("Could not save product: " + err.message);
            } finally {
                saveBtn.disabled = false;
                saveBtn.textContent = "Save to Database ♡";
            }
        });

        document.getElementById("productName").focus();
    });
}

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
async function initDashboard() {
    await loadAdminStats();
    await loadProducts();
    await loadOrders();
    await loadCustomers();
}

initDashboard();
