// API Base URL
const API_BASE_URL = 'http://localhost:5000/api';

// Global variables
let products = [];
let allProducts = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Initialize app without forced login
    loadDashboard();
    loadProducts();
    setupFormListener();
    setupUserFormListener();
    setupSupplierFormListener();
    setupOrderFormListener();
});

// ========== AUTHENTICATION ==========

// Get user info from token (decode JWT)
function getUserFromToken(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Error decoding token:', error);
        return null;
    }
}

// Display user email in navbar
function displayUserEmail(token) {
    const user = getUserFromToken(token);
    if (user && user.email) {
        document.getElementById('userEmail').textContent = 'Welcome, ' + user.email;
    }
}

// Helper function to get authorization headers
function getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

// Show/Hide sections
function showDashboard() {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('dashboard').classList.add('active');
    loadDashboard();
}

function showInventory() {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('inventory').classList.add('active');
    loadProducts();
}

function showUsers() {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('users').classList.add('active');
    loadUsers();
}

function showSuppliers() {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('suppliers').classList.add('active');
    loadSuppliers();
}

function showOrders() {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('orders').classList.add('active');
    loadOrders();
}

// Load dashboard stats
async function loadDashboard() {
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        const stats = await response.json();

        document.getElementById('totalProducts').textContent = stats.totalProducts;
        document.getElementById('inventoryValue').textContent = '$' + stats.totalInventoryValue.toFixed(2);
        document.getElementById('lowStock').textContent = stats.lowStockItems;
        document.getElementById('totalUsers').textContent = stats.totalUsers;
        document.getElementById('totalSuppliers').textContent = stats.totalSuppliers;
        document.getElementById('totalOrders').textContent = stats.totalOrders;
        document.getElementById('pendingOrders').textContent = stats.pendingOrders;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Load all products
async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        allProducts = await response.json();
        products = [...allProducts];
        displayProducts();
        populateCategoryFilter();
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsTable').innerHTML = '<tr><td colspan="6" class="text-center">Error loading products</td></tr>';
    }
}

// Display products in table
function displayProducts() {
    const tableBody = document.getElementById('productsTable');

    if (products.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No products found</td></tr>';
        return;
    }

    tableBody.innerHTML = products.map(product => {
        const totalValue = (product.price * product.quantity).toFixed(2);
        const lowStockClass = product.quantity < 10 ? 'low-stock' : '';

        return `
            <tr class="${lowStockClass}">
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td>$${totalValue}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-edit" onclick="editProduct('${product._id}')">Edit</button>
                        <button class="btn btn-delete" onclick="deleteProduct('${product._id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Populate category filter
function populateCategoryFilter() {
    const categories = [...new Set(allProducts.map(p => p.category))];
    const select = document.getElementById('categoryFilter');
    const currentValue = select.value;

    select.innerHTML = '<option value="">All Categories</option>' +
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');

    select.value = currentValue;
}

// Filter products
function filterProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const categoryTerm = document.getElementById('categoryFilter').value;

    products = allProducts.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                            product.category.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryTerm || product.category === categoryTerm;

        return matchesSearch && matchesCategory;
    });

    displayProducts();
}

// Show add form
function showAddForm() {
    document.getElementById('productId').value = '';
    document.getElementById('formTitle').textContent = 'Add New Product';
    document.getElementById('productForm').reset();
    document.getElementById('formContainer').classList.remove('hidden');
}

// Close form
function closeForm() {
    document.getElementById('formContainer').classList.add('hidden');
}

// Setup form listener
function setupFormListener() {
    document.getElementById('productForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveProduct();
    });
}

// Save product
async function saveProduct() {
    const productId = document.getElementById('productId').value;
    const productData = {
        name: document.getElementById('productName').value,
        category: document.getElementById('category').value,
        price: parseFloat(document.getElementById('price').value),
        quantity: parseInt(document.getElementById('quantity').value),
        description: document.getElementById('description').value
    };

    try {
        const method = productId ? 'PUT' : 'POST';
        const url = productId ? `${API_BASE_URL}/products/${productId}` : `${API_BASE_URL}/products`;

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });

        if (response.ok) {
            alert(productId ? 'Product updated successfully!' : 'Product added successfully!');
            closeForm();
            loadProducts();
            loadDashboard();
        } else {
            alert('Error saving product');
        }
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Error saving product');
    }
}

// Edit product
async function editProduct(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`);
        const product = await response.json();

        document.getElementById('productId').value = product._id;
        document.getElementById('productName').value = product.name;
        document.getElementById('category').value = product.category;
        document.getElementById('price').value = product.price;
        document.getElementById('quantity').value = product.quantity;
        document.getElementById('description').value = product.description || '';

        document.getElementById('formTitle').textContent = 'Edit Product';
        document.getElementById('formContainer').classList.remove('hidden');
    } catch (error) {
        console.error('Error loading product:', error);
        alert('Error loading product');
    }
}

// Delete product
async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Product deleted successfully!');
            loadProducts();
            loadDashboard();
        } else {
            alert('Error deleting product');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product');
    }
}

// ========== USERS MANAGEMENT ==========

// Load all users
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        const users = await response.json();
        displayUsers(users);
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('usersTable').innerHTML = '<tr><td colspan="6" class="text-center">Error loading users</td></tr>';
    }
}

// Display users in table
function displayUsers(users) {
    const tableBody = document.getElementById('usersTable');

    if (users.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No users found</td></tr>';
        return;
    }

    tableBody.innerHTML = users.map(user => `
        <tr>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone || '-'}</td>
            <td>${user.role}</td>
            <td>${user.address || '-'}</td>
            <td>
                <div class="actions">
                    <button class="btn btn-edit" onclick="editUser('${user._id}')">Edit</button>
                    <button class="btn btn-delete" onclick="deleteUser('${user._id}')">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Show add user form
function showAddUserForm() {
    document.getElementById('userId').value = '';
    document.getElementById('userFormTitle').textContent = 'Add New User';
    document.getElementById('userForm').reset();
    document.getElementById('userFormContainer').classList.remove('hidden');
}

// Close user form
function closeUserForm() {
    document.getElementById('userFormContainer').classList.add('hidden');
}

// Setup user form listener
function setupUserFormListener() {
    if (document.getElementById('userForm')) {
        document.getElementById('userForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await saveUser();
        });
    }
}

// Save user
async function saveUser() {
    const userId = document.getElementById('userId').value;
    const userData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        phone: document.getElementById('userPhone').value,
        role: document.getElementById('userRole').value,
        address: document.getElementById('userAddress').value
    };

    try {
        const method = userId ? 'PUT' : 'POST';
        const url = userId ? `${API_BASE_URL}/users/${userId}` : `${API_BASE_URL}/users`;

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            alert(userId ? 'User updated successfully!' : 'User added successfully!');
            closeUserForm();
            loadUsers();
            loadDashboard();
        } else {
            alert('Error saving user');
        }
    } catch (error) {
        console.error('Error saving user:', error);
        alert('Error saving user');
    }
}

// Edit user
async function editUser(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${id}`);
        const user = await response.json();

        document.getElementById('userId').value = user._id;
        document.getElementById('userName').value = user.name;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userPhone').value = user.phone || '';
        document.getElementById('userRole').value = user.role;
        document.getElementById('userAddress').value = user.address || '';

        document.getElementById('userFormTitle').textContent = 'Edit User';
        document.getElementById('userFormContainer').classList.remove('hidden');
    } catch (error) {
        console.error('Error loading user:', error);
        alert('Error loading user');
    }
}

// Delete user
async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('User deleted successfully!');
            loadUsers();
            loadDashboard();
        } else {
            alert('Error deleting user');
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        alert('Error deleting user');
    }
}

// ========== SUPPLIERS MANAGEMENT ==========

// Load all suppliers
async function loadSuppliers() {
    try {
        const response = await fetch(`${API_BASE_URL}/suppliers`);
        const suppliers = await response.json();
        displaySuppliers(suppliers);
        populateSupplierSelect(suppliers);
    } catch (error) {
        console.error('Error loading suppliers:', error);
        document.getElementById('suppliersTable').innerHTML = '<tr><td colspan="6" class="text-center">Error loading suppliers</td></tr>';
    }
}

// Display suppliers in table
function displaySuppliers(suppliers) {
    const tableBody = document.getElementById('suppliersTable');

    if (suppliers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No suppliers found</td></tr>';
        return;
    }

    tableBody.innerHTML = suppliers.map(supplier => `
        <tr>
            <td>${supplier.name}</td>
            <td>${supplier.contactPerson || '-'}</td>
            <td>${supplier.email || '-'}</td>
            <td>${supplier.phone}</td>
            <td>${supplier.city || '-'}</td>
            <td>
                <div class="actions">
                    <button class="btn btn-edit" onclick="editSupplier('${supplier._id}')">Edit</button>
                    <button class="btn btn-delete" onclick="deleteSupplier('${supplier._id}')">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Populate supplier dropdown
function populateSupplierSelect(suppliers) {
    const select = document.getElementById('orderSupplier');
    select.innerHTML = '<option value="">-- Select Supplier --</option>' +
        suppliers.map(s => `<option value="${s._id}">${s.name}</option>`).join('');
}

// Show add supplier form
function showAddSupplierForm() {
    document.getElementById('supplierId').value = '';
    document.getElementById('supplierFormTitle').textContent = 'Add New Supplier';
    document.getElementById('supplierForm').reset();
    document.getElementById('supplierFormContainer').classList.remove('hidden');
}

// Close supplier form
function closeSupplierForm() {
    document.getElementById('supplierFormContainer').classList.add('hidden');
}

// Setup supplier form listener
function setupSupplierFormListener() {
    if (document.getElementById('supplierForm')) {
        document.getElementById('supplierForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await saveSupplier();
        });
    }
}

// Save supplier
async function saveSupplier() {
    const supplierId = document.getElementById('supplierId').value;
    const supplierData = {
        name: document.getElementById('supplierName').value,
        contactPerson: document.getElementById('contactPerson').value,
        email: document.getElementById('supplierEmail').value,
        phone: document.getElementById('supplierPhone').value,
        address: document.getElementById('supplierAddress').value,
        city: document.getElementById('supplierCity').value,
        country: document.getElementById('supplierCountry').value,
        paymentTerms: document.getElementById('paymentTerms').value,
        productsSupplied: []
    };

    try {
        const method = supplierId ? 'PUT' : 'POST';
        const url = supplierId ? `${API_BASE_URL}/suppliers/${supplierId}` : `${API_BASE_URL}/suppliers`;

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(supplierData)
        });

        if (response.ok) {
            alert(supplierId ? 'Supplier updated successfully!' : 'Supplier added successfully!');
            closeSupplierForm();
            loadSuppliers();
            loadDashboard();
        } else {
            alert('Error saving supplier');
        }
    } catch (error) {
        console.error('Error saving supplier:', error);
        alert('Error saving supplier');
    }
}

// Edit supplier
async function editSupplier(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/suppliers/${id}`);
        const supplier = await response.json();

        document.getElementById('supplierId').value = supplier._id;
        document.getElementById('supplierName').value = supplier.name;
        document.getElementById('contactPerson').value = supplier.contactPerson || '';
        document.getElementById('supplierEmail').value = supplier.email || '';
        document.getElementById('supplierPhone').value = supplier.phone;
        document.getElementById('supplierAddress').value = supplier.address || '';
        document.getElementById('supplierCity').value = supplier.city || '';
        document.getElementById('supplierCountry').value = supplier.country || '';
        document.getElementById('paymentTerms').value = supplier.paymentTerms || '';

        document.getElementById('supplierFormTitle').textContent = 'Edit Supplier';
        document.getElementById('supplierFormContainer').classList.remove('hidden');
    } catch (error) {
        console.error('Error loading supplier:', error);
        alert('Error loading supplier');
    }
}

// Delete supplier
async function deleteSupplier(id) {
    if (!confirm('Are you sure you want to delete this supplier?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Supplier deleted successfully!');
            loadSuppliers();
            loadDashboard();
        } else {
            alert('Error deleting supplier');
        }
    } catch (error) {
        console.error('Error deleting supplier:', error);
        alert('Error deleting supplier');
    }
}

// ========== ORDERS MANAGEMENT ==========

// Load all orders
async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/orders`);
        const orders = await response.json();
        displayOrders(orders);
        loadSuppliers();
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('ordersTable').innerHTML = '<tr><td colspan="7" class="text-center">Error loading orders</td></tr>';
    }
}

// Display orders in table
function displayOrders(orders) {
    const tableBody = document.getElementById('ordersTable');

    if (orders.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center">No orders found</td></tr>';
        return;
    }

    tableBody.innerHTML = orders.map(order => `
        <tr>
            <td>${order.orderNumber}</td>
            <td>${order.orderType}</td>
            <td>${order.supplierId?.name || '-'}</td>
            <td>$${order.totalAmount?.toFixed(2) || '0.00'}</td>
            <td><span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span></td>
            <td>${new Date(order.orderDate).toLocaleDateString()}</td>
            <td>
                <div class="actions">
                    <button class="btn btn-edit" onclick="editOrder('${order._id}')">Edit</button>
                    <button class="btn btn-delete" onclick="deleteOrder('${order._id}')">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Show add order form
function showAddOrderForm() {
    document.getElementById('orderId').value = '';
    document.getElementById('orderFormTitle').textContent = 'Add New Order';
    document.getElementById('orderForm').reset();
    document.getElementById('orderFormContainer').classList.remove('hidden');
}

// Close order form
function closeOrderForm() {
    document.getElementById('orderFormContainer').classList.add('hidden');
}

// Setup order form listener
function setupOrderFormListener() {
    if (document.getElementById('orderForm')) {
        document.getElementById('orderForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await saveOrder();
        });
    }
}

// Save order
async function saveOrder() {
    const orderId = document.getElementById('orderId').value;
    const orderData = {
        orderNumber: document.getElementById('orderNumber').value,
        orderType: document.getElementById('orderType').value,
        supplierId: document.getElementById('orderSupplier').value || null,
        status: document.getElementById('orderStatus').value,
        deliveryDate: document.getElementById('orderDeliveryDate').value,
        totalAmount: parseFloat(document.getElementById('orderTotalAmount').value) || 0,
        notes: document.getElementById('orderNotes').value,
        items: []
    };

    try {
        const method = orderId ? 'PUT' : 'POST';
        const url = orderId ? `${API_BASE_URL}/orders/${orderId}` : `${API_BASE_URL}/orders`;

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            alert(orderId ? 'Order updated successfully!' : 'Order added successfully!');
            closeOrderForm();
            loadOrders();
            loadDashboard();
        } else {
            alert('Error saving order');
        }
    } catch (error) {
        console.error('Error saving order:', error);
        alert('Error saving order');
    }
}

// Edit order
async function editOrder(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${id}`);
        const order = await response.json();

        document.getElementById('orderId').value = order._id;
        document.getElementById('orderNumber').value = order.orderNumber;
        document.getElementById('orderType').value = order.orderType;
        document.getElementById('orderSupplier').value = order.supplierId?._id || '';
        document.getElementById('orderStatus').value = order.status;
        document.getElementById('orderDeliveryDate').value = order.deliveryDate ? order.deliveryDate.split('T')[0] : '';
        document.getElementById('orderTotalAmount').value = order.totalAmount || '';
        document.getElementById('orderNotes').value = order.notes || '';

        document.getElementById('orderFormTitle').textContent = 'Edit Order';
        document.getElementById('orderFormContainer').classList.remove('hidden');
    } catch (error) {
        console.error('Error loading order:', error);
        alert('Error loading order');
    }
}

// Delete order
async function deleteOrder(id) {
    if (!confirm('Are you sure you want to delete this order?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Order deleted successfully!');
            loadOrders();
            loadDashboard();
        } else {
            alert('Error deleting order');
        }
    } catch (error) {
        console.error('Error deleting order:', error);
        alert('Error deleting order');
    }
}

// ========== LOGOUT ==========

