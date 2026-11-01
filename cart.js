

const cartItems = document.getElementById("cartItems");
const emptyCart = document.getElementById("emptyCart");
const cartSummary = document.getElementById("cartSummary");
const cartItemCount = document.getElementById("cartItemCount");
const cartSubtotal = document.getElementById("cartSubtotal");

const deliveryCharge = 99;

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
    localStorage.setItem("fashionLabCart", JSON.stringify(cart));
}

function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN");
}

function renderCart() {
    const cart = getCart();

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        emptyCart.style.display = "block";
        cartSummary.style.display = "none";
        cartItemCount.textContent = "0 Items";
        return;
    }

    emptyCart.style.display = "none";
    cartSummary.style.display = "block";

    let subtotal = 0;
    let totalItems = 0;

    cart.forEach((item, index) => {
        const quantity = Number(item.quantity) || 1;
        const price = Number(item.price) || 0;

        subtotal += price * quantity;
        totalItems += quantity;

        const cartCard = document.createElement("div");
        cartCard.className = "cart-item";

        const image = document.createElement("img");
        image.src = item.image || "images/_.casualjpeg.jpeg";
        image.alt = item.name || "Fashion outfit";
        image.className = "cart-item-image";

        image.style.cursor = "pointer";
        image.addEventListener("click", () => {
            if (item.id) window.location.href = `product.html?id=${encodeURIComponent(item.id)}`;
        });

        image.addEventListener("error", () => {
            image.src = "images/_.casualjpeg.jpeg";
        }, { once: true });

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const name = document.createElement("h3");
        name.textContent = item.name || "Fashion Outfit";
        name.style.cursor = "pointer";
        name.addEventListener("click", () => {
            if (item.id) window.location.href = `product.html?id=${encodeURIComponent(item.id)}`;
        });

        const category = document.createElement("p");
        category.textContent = item.category || "Fashion";

        const size = document.createElement("p");
        size.className = "cart-item-size";
        size.textContent = "Size: " + (item.size || "Not selected");

        const priceText = document.createElement("p");
        priceText.textContent = formatPrice(price);

        const quantityBox = document.createElement("div");
        quantityBox.className = "quantity-controls";

        const minusButton = document.createElement("button");
        minusButton.textContent = "−";
        minusButton.type = "button";

        const quantityText = document.createElement("span");
        quantityText.textContent = quantity;

        const plusButton = document.createElement("button");
        plusButton.textContent = "+";
        plusButton.type = "button";

        minusButton.addEventListener("click", () => {
            const updatedCart = getCart();

            if (updatedCart[index].quantity > 1) {
                updatedCart[index].quantity--;
            } else {
                updatedCart.splice(index, 1);
            }

            saveCart(updatedCart);
            renderCart();
        });

        plusButton.addEventListener("click", () => {
            const updatedCart = getCart();

            updatedCart[index].quantity =
                (Number(updatedCart[index].quantity) || 1) + 1;

            saveCart(updatedCart);
            renderCart();
        });

        quantityBox.append(minusButton, quantityText, plusButton);

        const removeButton = document.createElement("button");
        removeButton.className = "remove-item";
        removeButton.textContent = "Remove";
        removeButton.type = "button";

        removeButton.addEventListener("click", () => {
            const updatedCart = getCart();
            updatedCart.splice(index, 1);
            saveCart(updatedCart);
            renderCart();
        });

        details.append(
            name,
            category,
            size,
            priceText,
            quantityBox,
            removeButton
        );

        cartCard.append(image, details);
        cartItems.appendChild(cartCard);
    });

    const delivery = subtotal >= 2999 ? 0 : deliveryCharge;
    const total = subtotal + delivery;

    cartItemCount.textContent =
        `${totalItems} ${totalItems === 1 ? "Item" : "Items"}`;

    cartSubtotal.textContent = formatPrice(subtotal);

    const deliveryElement = document.getElementById("deliveryCharge");
    const totalElement = document.getElementById("cartTotal");

    if (deliveryElement) {
        deliveryElement.textContent =
            delivery === 0 ? "FREE" : formatPrice(delivery);
    }

    if (totalElement) {
        totalElement.textContent = formatPrice(total);
    }
}

// PROCEED TO CHECKOUT
function proceedToCheckout() {
    const cart = getCart();

    if (cart.length === 0) {
        alert("Your bag is empty!");
        return;
    }

    window.location.href = "checkout.html";
}

const checkoutButton = document.getElementById("checkoutBtn");

if (checkoutButton) {
    checkoutButton.addEventListener("click", proceedToCheckout);
}

renderCart();
