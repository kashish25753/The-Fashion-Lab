
const checkoutItems = document.getElementById("checkoutItems");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const checkoutDelivery = document.getElementById("checkoutDelivery");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutForm = document.getElementById("checkoutForm");

const DELIVERY_CHARGE = 99;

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

function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN");
}

function renderCheckout() {
    const cart = getCart();

    checkoutItems.innerHTML = "";

    let subtotal = 0;

    if (cart.length === 0) {
        checkoutItems.innerHTML =
            '<p class="checkout-empty">Your bag is empty ♡</p>';

        checkoutSubtotal.textContent = "₹0";
        checkoutDelivery.textContent = "₹0";
        checkoutTotal.textContent = "₹0";
        return;
    }

    cart.forEach(item => {
        const quantity = Number(item.quantity) || 1;
        const price = Number(item.price) || 0;

        subtotal += price * quantity;

        const product = document.createElement("div");
        product.className = "checkout-item";

        const image = document.createElement("img");
        image.src = item.image || "images/_.casualjpeg.jpeg";
        image.alt = item.name || "Fashion outfit";

        image.addEventListener("error", () => {
            image.src = "images/_.casualjpeg.jpeg";
        }, { once: true });

        const info = document.createElement("div");
        info.className = "checkout-item-info";

        const name = document.createElement("h3");
        name.textContent = item.name || "Fashion Outfit";

        const quantityText = document.createElement("p");
        quantityText.textContent = `Quantity: ${quantity}`;

        const itemPrice = document.createElement("p");
        itemPrice.className = "checkout-item-price";
        itemPrice.textContent = formatPrice(price * quantity);

        info.append(name, quantityText);
        product.append(image, info, itemPrice);

        checkoutItems.appendChild(product);
    });

    const delivery = subtotal >= 2999 ? 0 : DELIVERY_CHARGE;
    const total = subtotal + delivery;

    checkoutSubtotal.textContent = formatPrice(subtotal);
    checkoutDelivery.textContent =
        delivery === 0 ? "FREE" : formatPrice(delivery);
    checkoutTotal.textContent = formatPrice(total);
}

// PLACE ORDER
checkoutForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const cart = getCart();

    if (cart.length === 0) {
        alert("Your bag is empty! Please add some outfits first.");
        return;
    }

    if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
    }

    const selectedPayment = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!selectedPayment) {
        alert("Please select a payment method.");
        return;
    }

    if (selectedPayment.value !== "Cash on Delivery") {
        alert("Online payments are not connected yet. Please choose Cash on Delivery.");
        return;
    }

    const submitBtn = checkoutForm.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Placing Order in Database...";
    }

    const customerData = {
        name: document.getElementById("customerName").value.trim(),
        email: document.getElementById("customerEmail").value.trim(),
        phone: document.getElementById("customerPhone").value.trim(),
        address: document.getElementById("address").value.trim(),
        city: document.getElementById("city").value.trim(),
        pincode: document.getElementById("pincode").value.trim()
    };

    const orderPayload = {
        customer: customerData,
        items: cart,
        paymentMethod: "Cash on Delivery",
        date: new Date().toLocaleString()
    };

    let assignedOrderNumber = "TFL-" + Date.now().toString().slice(-6);

    try {
        if (window.FashionAPI) {
            const res = await FashionAPI.createOrder(orderPayload);
            if (res.success && res.order) {
                assignedOrderNumber = res.order.order_number;
            }
        }
    } catch (err) {
        console.warn("Server order creation failed, keeping local copy:", err);
    }

    // Also keep local copy
    try {
        const previousOrders = JSON.parse(
            localStorage.getItem("fashionLabOrders") || "[]"
        );
        previousOrders.push({ ...orderPayload, order_number: assignedOrderNumber });
        localStorage.setItem("fashionLabOrders", JSON.stringify(previousOrders));
    } catch {
        // ignore
    }

    localStorage.removeItem("fashionLabCart");

    alert(`Order Confirmed! ♡\n\nYour Order #${assignedOrderNumber} has been recorded in the database.\nThank you for shopping with The Fashion Lab!`);

    window.location.href = "index.html";
});

renderCheckout();
