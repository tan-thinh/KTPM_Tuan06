const USER_API = "http://localhost:3001";
const PRODUCT_API = "http://localhost:3002";
const ORDER_API = "http://localhost:3003";

function setStatus(value) {
    document.getElementById("status").textContent = value;
}

async function request(url, method = "GET", body) {
    const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || "request failed");
    }

    return data;
}

async function loadUsers() {
    const data = await request(`${USER_API}/users`);
    document.getElementById("users").textContent = JSON.stringify(data, null, 2);
}

async function loadProducts() {
    const data = await request(`${PRODUCT_API}/products`);
    document.getElementById("products").textContent = JSON.stringify(data, null, 2);
}

async function loadOrders() {
    const data = await request(`${ORDER_API}/orders`);
    document.getElementById("orders").textContent = JSON.stringify(data, null, 2);
}

async function createUser() {
    try {
        const name = document.getElementById("userName").value;
        const email = document.getElementById("userEmail").value;
        const data = await request(`${USER_API}/users`, "POST", { name, email });
        setStatus(`User created: ${JSON.stringify(data)}`);
        await loadUsers();
    } catch (err) {
        setStatus(err.message);
    }
}

async function createProduct() {
    try {
        const name = document.getElementById("productName").value;
        const price = document.getElementById("productPrice").value;
        const data = await request(`${PRODUCT_API}/products`, "POST", { name, price });
        setStatus(`Product created: ${JSON.stringify(data)}`);
        await loadProducts();
    } catch (err) {
        setStatus(err.message);
    }
}

async function createOrder() {
    try {
        const user_id = Number(document.getElementById("orderUserId").value);
        const product_id = Number(document.getElementById("orderProductId").value);
        const qty = Number(document.getElementById("orderQty").value);
        const data = await request(`${ORDER_API}/orders`, "POST", { user_id, product_id, qty });
        setStatus(`Order created: ${JSON.stringify(data)}`);
        await loadOrders();
    } catch (err) {
        setStatus(err.message);
    }
}

window.addEventListener("DOMContentLoaded", async() => {
    try {
        await Promise.all([loadUsers(), loadProducts(), loadOrders()]);
        setStatus("Ready.");
    } catch (err) {
        setStatus(err.message);
    }
});