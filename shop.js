const shopGrid = document.getElementById("shopGrid");
const searchInput = document.getElementById("shopSearch");
const shopFilters = document.querySelector(".shop-filters");
const shopCount = document.getElementById("shopCount");
const shopEmpty = document.getElementById("shopEmpty");
const cartCount = document.getElementById("cartCount");
const shopMessage = document.getElementById("shopMessage");

const sizes = ["XS", "S", "M", "L", "XL"];

let activeCategory = "All";


// =================================
// CATEGORY FILTERS
// =================================

function createCategoryFilters() {

    if (!shopFilters || !Array.isArray(products)) return;

    const categories = [
        "All",
        ...new Set(products.map(product => product.category))
    ];

    shopFilters.innerHTML = "";

    categories.forEach(category => {

        const button = document.createElement("button");

        button.type = "button";
        button.dataset.category = category;

        button.textContent =
            category === "All" ? "All Outfits" : category;

        if (category === activeCategory) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {

            activeCategory = category;

            document.querySelectorAll(".shop-filters button")
                .forEach(btn => btn.classList.remove("active"));

            button.classList.add("active");

            renderProducts();

        });

        shopFilters.appendChild(button);

    });
}


// =================================
// HOME PAGE CATEGORY CONNECTION
// =================================

function loadCategoryFromURL() {

    const params = new URLSearchParams(window.location.search);

    const requestedCategory = params.get("category");

    if (!requestedCategory) {
        activeCategory = "All";
        return;
    }

    const matchingCategory = products.find(product =>
        product.category.toLowerCase() === requestedCategory.toLowerCase()
    );

    activeCategory = matchingCategory
        ? matchingCategory.category
        : "All";
}


// =================================
// SIZE GUIDE STYLING
// =================================

const sizeStyle = document.createElement("style");

sizeStyle.textContent = `
.product-size-area {
    margin: 14px 0;
}

.size-label-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 9px;
}

.size-label {
    font-size: 13px;
    font-weight: 600;
}

.size-guide-btn {
    background: none;
    border: none;
    color: #963d63;
    text-decoration: underline;
    cursor: pointer;
    font-size: 12px;
}

.size-options {
    display: flex;
    gap: 7px;
    flex-wrap: wrap;
}

.size-option {
    width: 36px;
    height: 34px;
    border: 1px solid #e5c4d2;
    background: white;
    color: #2b1b22;
    cursor: pointer;
    font-size: 12px;
    transition: 0.2s;
}

.size-option.selected {
    background: #963d63;
    color: white;
    border-color: #963d63;
}

.size-guide-modal {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(30, 10, 20, 0.55);
    z-index: 9999;
    justify-content: center;
    align-items: center;
    padding: 15px;
}

.size-guide-content {
    background: #fff7fa;
    width: 100%;
    max-width: 570px;
    padding: 28px;
    border-radius: 12px;
    position: relative;
    max-height: 85vh;
    overflow-y: auto;
}

.size-guide-content h2 {
    text-align: center;
    color: #963d63;
    margin-bottom: 8px;
}

.size-guide-content > p {
    text-align: center;
    font-size: 13px;
    margin-bottom: 20px;
}

.size-guide-close {
    position: absolute;
    right: 17px;
    top: 12px;
    background: none;
    border: none;
    font-size: 25px;
    cursor: pointer;
    color: #963d63;
}

.size-guide-table {
    width: 100%;
    border-collapse: collapse;
    background: white;
    text-align: center;
    font-size: 13px;
}

.size-guide-table th,
.size-guide-table td {
    padding: 12px 7px;
    border: 1px solid #f0d8e2;
}

.size-guide-table th {
    background: #f4dce6;
    color: #71324d;
}

.size-guide-note {
    margin-top: 16px;
    font-size: 12px;
    color: #765b66;
    line-height: 1.6;
}

@media(max-width: 480px) {
    .size-guide-content {
        padding: 22px 12px;
    }

    .size-guide-table {
        font-size: 11px;
    }

    .size-guide-table th,
    .size-guide-table td {
        padding: 9px 3px;
    }
}
`;

document.head.appendChild(sizeStyle);


// =================================
// SIZE GUIDE POPUP
// =================================

const sizeModal = document.createElement("div");

sizeModal.className = "size-guide-modal";

sizeModal.innerHTML = `
    <div class="size-guide-content">

        <button class="size-guide-close" type="button">&times;</button>

        <h2>Size Guide ♡</h2>

        <p>Find your perfect fit at The Fashion Lab.</p>

        <table class="size-guide-table">

            <thead>
                <tr>
                    <th>Size</th>
                    <th>Bust</th>
                    <th>Waist</th>
                    <th>Hip</th>
                </tr>
            </thead>

            <tbody>
                <tr><td>XS</td><td>30–32"</td><td>24–26"</td><td>33–35"</td></tr>
                <tr><td>S</td><td>32–34"</td><td>26–28"</td><td>35–37"</td></tr>
                <tr><td>M</td><td>34–36"</td><td>28–30"</td><td>37–39"</td></tr>
                <tr><td>L</td><td>36–38"</td><td>30–32"</td><td>39–41"</td></tr>
                <tr><td>XL</td><td>38–40"</td><td>32–34"</td><td>41–43"</td></tr>
            </tbody>

        </table>

        <p class="size-guide-note">
            Measurements are approximate body measurements in inches.
            1 inch = 2.54 cm. Actual fit may vary depending on the outfit
            and fabric.
        </p>

    </div>
`;

document.body.appendChild(sizeModal);

function openSizeGuide() {
    sizeModal.style.display = "flex";
}

function closeSizeGuide() {
    sizeModal.style.display = "none";
}

sizeModal.querySelector(".size-guide-close")
    .addEventListener("click", closeSizeGuide);

sizeModal.addEventListener("click", event => {
    if (event.target === sizeModal) {
        closeSizeGuide();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeSizeGuide();
    }
});


// =================================
// CART FUNCTIONS
// =================================

function getCart() {

    try {
        const cart = JSON.parse(
            localStorage.getItem("fashionLabCart") || "[]"
        );

        return Array.isArray(cart) ? cart : [];

    } catch {
        return [];
    }
}

function getWishlist() {

    try {
        const wishlist = JSON.parse(
            localStorage.getItem("fashionLabWishlist") || "[]"
        );

        return Array.isArray(wishlist) ? wishlist : [];

    } catch {
        return [];
    }
}

function updateCartCount() {

    if (!cartCount) return;

    const cart = getCart();

    const total = cart.reduce(
        (sum, item) => sum + (Number(item.quantity) || 1),
        0
    );

    cartCount.textContent = total;
}


// =================================
// SHOW MESSAGE
// =================================

function showMessage(message) {

    if (!shopMessage) return;

    shopMessage.textContent = message;
    shopMessage.classList.add("show");

    setTimeout(() => {
        shopMessage.classList.remove("show");
    }, 2000);
}


// =================================
// ADD TO CART
// =================================

function addToCart(product, selectedSize) {

    if (!selectedSize) {
        showMessage("Please select a size first!");
        return;
    }

    const cart = getCart();

    const existing = cart.find(item =>
        item.id === product.id &&
        item.size === selectedSize
    );

    if (existing) {

        existing.quantity =
            (Number(existing.quantity) || 1) + 1;

    } else {

        cart.push({
            ...product,
            size: selectedSize,
            quantity: 1
        });

    }

    localStorage.setItem(
        "fashionLabCart",
        JSON.stringify(cart)
    );

    updateCartCount();

    showMessage(
        `${product.name} (${selectedSize}) added to your bag!`
    );
}


// =================================
// WISHLIST
// =================================

function toggleWishlist(product) {

    let wishlist = getWishlist();

    const exists = wishlist.some(
        item => item.id === product.id
    );

    if (exists) {

        wishlist = wishlist.filter(
            item => item.id !== product.id
        );

        showMessage("Removed from wishlist");

    } else {

        wishlist.push(product);

        showMessage("Added to wishlist!");

    }

    localStorage.setItem(
        "fashionLabWishlist",
        JSON.stringify(wishlist)
    );

    renderProducts();
}


// =================================
// OPEN PRODUCT DETAILS
// =================================

function openProductPage(product) {

    window.location.href =
        `product.html?id=${encodeURIComponent(product.id)}`;

}


// =================================
// RENDER PRODUCTS
// =================================

function renderProducts() {

    if (!shopGrid || !Array.isArray(products)) return;

    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filteredProducts = products.filter(product => {

        const matchesCategory =
            activeCategory === "All" ||
            product.category === activeCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;

    });

    shopGrid.innerHTML = "";

    filteredProducts.forEach(product => {

        const wishlist = getWishlist();

        const isWishlisted = wishlist.some(
            item => item.id === product.id
        );

        const card = document.createElement("article");

        card.className = "shop-card";

        card.innerHTML = `
            <div class="shop-card-image">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                >

                <button
                    class="wishlist-btn"
                    type="button"
                    aria-label="Toggle wishlist"
                >
                    ${isWishlisted ? "♥" : "♡"}
                </button>

            </div>

            <div class="shop-card-info">

                <p class="shop-card-category">
                    ${product.category}
                </p>

                <h3>${product.name}</h3>

                <p class="shop-card-price">
                    ₹${product.price}
                </p>

                <div class="product-size-area">

                    <div class="size-label-row">

                        <span class="size-label">
                            Select Size
                        </span>

                        <button
                            class="size-guide-btn"
                            type="button"
                        >
                            Size Guide
                        </button>

                    </div>

                    <div class="size-options">

                        ${sizes.map(size => `
                            <button
                                type="button"
                                class="size-option"
                                data-size="${size}"
                            >
                                ${size}
                            </button>
                        `).join("")}

                    </div>

                </div>

                <button class="add-to-bag" type="button">
                    Add to Bag
                </button>

            </div>
        `;


        // IMAGE CLICK - OPEN PRODUCT PAGE

        const image = card.querySelector("img");

        image.style.cursor = "pointer";

        image.addEventListener("click", () => {
            openProductPage(product);
        });

        image.addEventListener("error", () => {
            image.style.display = "none";
            image.parentElement.classList.add("image-unavailable");
        });


        // PRODUCT NAME CLICK

        const productTitle = card.querySelector("h3");

        productTitle.style.cursor = "pointer";

        productTitle.addEventListener("click", () => {
            openProductPage(product);
        });


        // SIZE SELECTION

        let selectedSize = "";

        const sizeButtons = card.querySelectorAll(".size-option");

        sizeButtons.forEach(button => {

            button.addEventListener("click", () => {

                selectedSize = button.dataset.size;

                sizeButtons.forEach(btn => {
                    btn.classList.remove("selected");
                });

                button.classList.add("selected");

            });

        });


        // SIZE GUIDE

        card.querySelector(".size-guide-btn")
            .addEventListener("click", openSizeGuide);


        // ADD TO BAG

        card.querySelector(".add-to-bag")
            .addEventListener("click", () => {
                addToCart(product, selectedSize);
            });


        // WISHLIST

        card.querySelector(".wishlist-btn")
            .addEventListener("click", () => {
                toggleWishlist(product);
            });


        shopGrid.appendChild(card);

    });


    if (shopCount) {
        shopCount.textContent =
            `Showing ${filteredProducts.length} outfits`;
    }

    if (shopEmpty) {
        shopEmpty.style.display =
            filteredProducts.length ? "none" : "block";
    }

}


// =================================
// SEARCH
// =================================

if (searchInput) {
    searchInput.addEventListener("input", renderProducts);
}


// =================================
// INITIAL LOAD & LIVE DB SYNC
// =================================

loadCategoryFromURL();
createCategoryFilters();
renderProducts();
updateCartCount();

// Sync with live SQLite database
if (window.FashionAPI) {
    FashionAPI.getProducts({ limit: 300 }).then(res => {
        if (res && res.success && Array.isArray(res.products) && res.products.length > 0) {
            products = res.products;
            createCategoryFilters();
            renderProducts();
        }
    }).catch(err => {
        console.warn("Using offline products.js fallback:", err);
    });
}