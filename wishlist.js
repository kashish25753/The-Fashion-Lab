
const wishlistGrid = document.getElementById("wishlistGrid");
const wishlistEmpty = document.getElementById("wishlistEmpty");
const wishlistCount = document.getElementById("wishlistCount");

function getWishlist() {
    try {
        const data = JSON.parse(
            localStorage.getItem("fashionLabWishlist") || "[]"
        );
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveWishlist(wishlist) {
    localStorage.setItem(
        "fashionLabWishlist",
        JSON.stringify(wishlist)
    );
}

function getCart() {
    try {
        const data = JSON.parse(
            localStorage.getItem("fashionLabCart") || "[]"
        );
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(
        "fashionLabCart",
        JSON.stringify(cart)
    );
}

function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN");
}

function renderWishlist() {
    const wishlist = getWishlist();

    wishlistGrid.innerHTML = "";

    wishlistCount.textContent =
        `${wishlist.length} Saved ${wishlist.length === 1 ? "Item" : "Items"}`;

    wishlistEmpty.style.display =
        wishlist.length === 0 ? "block" : "none";

    wishlistGrid.style.display =
        wishlist.length === 0 ? "none" : "grid";

    wishlist.forEach(product => {
        const card = document.createElement("article");
        card.className = "wishlist-card";

        const imageBox = document.createElement("div");
        imageBox.className = "wishlist-card-image";

        const image = document.createElement("img");
        image.src = product.image || "images/_.casualjpeg.jpeg";
        image.alt = product.name;
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.src = "images/_.casualjpeg.jpeg";
        }, { once: true });

        image.style.cursor = "pointer";
        image.addEventListener("click", () => {
            window.location.href = `product.html?id=${encodeURIComponent(product.id)}`;
        });

        const removeButton = document.createElement("button");
        removeButton.className = "wishlist-remove";
        removeButton.type = "button";
        removeButton.textContent = "♥";
        removeButton.setAttribute("aria-label", "Remove from wishlist");

        removeButton.addEventListener("click", () => {
            const updatedWishlist = getWishlist().filter(
                item => item.id !== product.id
            );

            saveWishlist(updatedWishlist);
            renderWishlist();
        });

        imageBox.append(image, removeButton);

        const info = document.createElement("div");
        info.className = "wishlist-card-info";

        const category = document.createElement("p");
        category.className = "wishlist-card-category";
        category.textContent = product.category || "Fashion";

        const name = document.createElement("h3");
        name.textContent = product.name;
        name.style.cursor = "pointer";
        name.addEventListener("click", () => {
            window.location.href = `product.html?id=${encodeURIComponent(product.id)}`;
        });

        const price = document.createElement("p");
        price.className = "wishlist-card-price";
        price.textContent = formatPrice(product.price);

        const addButton = document.createElement("button");
        addButton.className = "wishlist-add-cart";
        addButton.type = "button";
        addButton.textContent = "ADD TO BAG";

        addButton.addEventListener("click", () => {
            const cart = getCart();
            const existing = cart.find(
                item => item.id === product.id
            );

            if (existing) {
                existing.quantity = (Number(existing.quantity) || 1) + 1;
            } else {
                cart.push({
                    ...product,
                    quantity: 1
                });
            }

            saveCart(cart);
            addButton.textContent = "ADDED TO BAG ✓";

            setTimeout(() => {
                addButton.textContent = "ADD TO BAG";
            }, 1500);
        });

        info.append(category, name, price, addButton);
        card.append(imageBox, info);

        wishlistGrid.appendChild(card);
    });
}

renderWishlist();
