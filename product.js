/**
 * The Fashion Lab — Product Details Page Controller
 * Connected with SQLite Database & High-End Gallery Interaction
 */

const productDetails = document.getElementById("productDetails");
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

let currentProduct = null;
let selectedSize = "";
let zoomLevel = 1;

let cart = [];
let wishlist = [];

try {
    cart = JSON.parse(localStorage.getItem("fashionLabCart")) || [];
    wishlist = JSON.parse(localStorage.getItem("fashionLabWishlist")) || [];
} catch {
    cart = [];
    wishlist = [];
}

// UPDATE CART COUNT
function updateCartCount() {
    const cartCount = document.getElementById("cartCount");
    if (cartCount) {
        cartCount.textContent = cart.reduce(
            (total, item) => total + (Number(item.quantity) || 1),
            0
        );
    }
}

// RENDER PRODUCT INTERFACE
function renderProduct(product) {
    currentProduct = product;

    productDetails.innerHTML = `
        <div class="details-layout">

            <div class="details-image-box" id="detailsImageBox" title="Click to zoom">
                <img
                    src="${product.image}"
                    alt="${product.name}"
                    class="details-image"
                    id="detailsMainImage"
                >
            </div>

            <div class="details-info">

                <p class="details-category">${product.category}</p>

                <h1 class="details-name">${product.name}</h1>

                <p class="details-price">₹${Number(product.price).toLocaleString("en-IN")}</p>

                <p class="details-description">
                    ${product.description || 'Discover your new favourite outfit from The Fashion Lab. Handcrafted with exquisite fabric, elegant silhouette, and tailored comfort for every occasion.'}
                </p>

                <h3 class="details-size-title" style="font-size: 14px; font-weight: 600; margin-bottom: 10px;">Select Size</h3>

                <div class="details-sizes">
                    ${["XS", "S", "M", "L", "XL"].map(size => `
                        <button
                            type="button"
                            class="details-size ${selectedSize === size ? 'selected' : ''}"
                            data-size="${size}"
                        >${size}</button>
                    `).join("")}
                </div>

                <button
                    type="button"
                    class="details-size-guide"
                    id="detailsSizeGuide"
                >Size Guide ♡</button>

                <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 25px;">
                    <button
                        type="button"
                        class="details-add-btn"
                        id="detailsAddBtn"
                    >ADD TO BAG 🛍</button>

                    <button
                        type="button"
                        class="details-wishlist-btn"
                        id="detailsWishlistBtn"
                    >♡ ADD TO WISHLIST</button>
                </div>

                <p class="details-message" id="detailsMessage" style="margin-top: 15px; font-size: 13px; font-weight: 600; color: #963d63; min-height: 20px;"></p>

            </div>
        </div>
    `;

    // IMAGE ERROR FALLBACK
    const mainImage = document.getElementById("detailsMainImage");
    if (mainImage) {
        mainImage.addEventListener("error", function () {
            this.src = "images/_.casualjpeg.jpeg";
        }, { once: true });
    }

    // IMAGE ZOOM FUNCTIONALITY
    const zoomModal = document.getElementById("zoomModal");
    const zoomImage = document.getElementById("zoomImage");

    function openZoom() {
        if (!zoomModal || !zoomImage) return;
        zoomImage.src = product.image;
        zoomLevel = 1;
        zoomImage.style.transform = `scale(${zoomLevel})`;
        zoomModal.classList.add("open");
    }

    function closeZoom() {
        if (!zoomModal || !zoomImage) return;
        zoomModal.classList.remove("open");
        zoomImage.src = "";
    }

    const imageBox = document.getElementById("detailsImageBox");
    if (imageBox) imageBox.addEventListener("click", openZoom);

    const zoomClose = document.getElementById("zoomClose");
    if (zoomClose) zoomClose.addEventListener("click", closeZoom);

    const zoomIn = document.getElementById("zoomIn");
    if (zoomIn) {
        zoomIn.addEventListener("click", function () {
            zoomLevel = Math.min(zoomLevel + 0.3, 3);
            zoomImage.style.transform = `scale(${zoomLevel})`;
        });
    }

    const zoomOut = document.getElementById("zoomOut");
    if (zoomOut) {
        zoomOut.addEventListener("click", function () {
            zoomLevel = Math.max(zoomLevel - 0.3, 1);
            zoomImage.style.transform = `scale(${zoomLevel})`;
        });
    }

    if (zoomModal) {
        zoomModal.addEventListener("click", function (event) {
            if (event.target === zoomModal) closeZoom();
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeZoom();
    });

    // SIZE SELECTION
    const sizeButtons = document.querySelectorAll(".details-size");
    sizeButtons.forEach(button => {
        button.addEventListener("click", function () {
            sizeButtons.forEach(btn => btn.classList.remove("selected"));
            this.classList.add("selected");
            selectedSize = this.dataset.size;
        });
    });

    // SIZE GUIDE
    const sizeGuideBtn = document.getElementById("detailsSizeGuide");
    if (sizeGuideBtn) {
        sizeGuideBtn.addEventListener("click", function () {
            alert(
                "THE FASHION LAB — SIZE GUIDE\n(Body measurements in inches)\n\n" +
                "XS: Bust 30-32 | Waist 24-26 | Hip 33-35\n" +
                "S:  Bust 32-34 | Waist 26-28 | Hip 35-37\n" +
                "M:  Bust 34-36 | Waist 28-30 | Hip 37-39\n" +
                "L:  Bust 36-38 | Waist 30-32 | Hip 39-41\n" +
                "XL: Bust 38-40 | Waist 32-34 | Hip 41-43\n\n" +
                "Tip: Fabrics are tailored with comfortable luxury give."
            );
        });
    }

    // ADD TO BAG
    const addBtn = document.getElementById("detailsAddBtn");
    if (addBtn) {
        addBtn.addEventListener("click", function () {
            const message = document.getElementById("detailsMessage");

            if (!selectedSize) {
                message.textContent = "Please select a size first ♡";
                return;
            }

            const existingItem = cart.find(
                item => String(item.id) === String(product.id) && item.size === selectedSize
            );

            if (existingItem) {
                existingItem.quantity = (Number(existingItem.quantity) || 1) + 1;
            } else {
                cart.push({
                    ...product,
                    size: selectedSize,
                    quantity: 1
                });
            }

            localStorage.setItem("fashionLabCart", JSON.stringify(cart));
            updateCartCount();

            addBtn.textContent = "ADDED TO BAG ✓";
            message.textContent = `Added ${product.name} (${selectedSize}) to your bag ♡`;

            setTimeout(() => {
                addBtn.textContent = "ADD TO BAG 🛍";
            }, 2000);
        });
    }

    // ADD TO WISHLIST
    const wishlistBtn = document.getElementById("detailsWishlistBtn");
    if (wishlistBtn) {
        wishlistBtn.addEventListener("click", function () {
            const message = document.getElementById("detailsMessage");

            const alreadyAdded = wishlist.some(
                item => String(item.id) === String(product.id)
            );

            if (alreadyAdded) {
                message.textContent = "Already in your wishlist ♡";
                return;
            }

            wishlist.push(product);
            localStorage.setItem("fashionLabWishlist", JSON.stringify(wishlist));

            wishlistBtn.textContent = "♥ SAVED IN WISHLIST";
            message.textContent = `Saved to your wishlist ♡`;
        });
    }
}

// INITIALIZATION & FETCH
async function loadProductDetails() {
    if (!productId) {
        productDetails.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <h2 style="font-family: var(--font-serif); font-size: 32px; color: #963d63; margin-bottom: 12px;">No outfit selected ♡</h2>
                <p style="color: #765b66; margin-bottom: 25px;">Please choose an outfit from our luxury collection.</p>
                <a href="shop.html" class="explore-btn">Explore Collection →</a>
            </div>
        `;
        return;
    }

    // Check products array if available
    if (typeof products !== "undefined" && Array.isArray(products)) {
        const found = products.find(p => String(p.id) === String(productId));
        if (found) {
            renderProduct(found);
            return;
        }
    }

    // Fetch from backend API
    try {
        if (window.FashionAPI) {
            const res = await FashionAPI.getProduct(productId);
            if (res && res.success && res.product) {
                renderProduct(res.product);
                return;
            }
        }
    } catch (err) {
        console.warn("Could not fetch product from API:", err);
    }

    // Not found
    productDetails.innerHTML = `
        <div style="text-align: center; padding: 60px 20px;">
            <h2 style="font-family: var(--font-serif); font-size: 32px; color: #963d63; margin-bottom: 12px;">Outfit Not Found ♡</h2>
            <p style="color: #765b66; margin-bottom: 25px;">The piece you are looking for is currently unavailable.</p>
            <a href="shop.html" class="explore-btn">Back to Shop →</a>
        </div>
    `;
}

loadProductDetails();
updateCartCount();
