const productFormContainer = document.getElementById('product-form-container');
const reportFormContainer = document.getElementById('report-form-container');
const employeeFormContainer = document.getElementById('employee-form-container');

let allProducts = [];
let allEmployees = [];
let allReports = [];

document.getElementById('toggle-product-btn').addEventListener('click', () => {
    document.getElementById('product-form').reset();
    document.getElementById('product-edit-id').value = "";
    document.getElementById('product-modal-title').innerText = "New Product Details";
    document.getElementById('product-submit-btn').innerText = "Save Product";
    
    productFormContainer.classList.toggle('hidden');
    reportFormContainer.classList.add('hidden');
    employeeFormContainer.classList.add('hidden');
});

document.getElementById('toggle-report-btn').addEventListener('click', () => {
    reportFormContainer.classList.toggle('hidden');
    productFormContainer.classList.add('hidden');
    employeeFormContainer.classList.add('hidden');
    updateEmployeeDropdown(); 
});

document.getElementById('toggle-employee-btn').addEventListener('click', () => {
    document.getElementById('employee-form').reset();
    document.getElementById('employee-edit-id').value = "";
    document.getElementById('employee-modal-title').innerText = "New Employee Details";
    document.getElementById('employee-submit-btn').innerText = "Save Employee";

    employeeFormContainer.classList.toggle('hidden');
    productFormContainer.classList.add('hidden');
    reportFormContainer.classList.add('hidden');
});

function showToast(text, isDelete = false) {
    const toast = document.getElementById('toast-notification');
    toast.innerText = `✨ ${text} ✨`;
    if (isDelete) toast.classList.add('delete-toast');
    else toast.classList.remove('delete-toast');
    
    toast.classList.add('show-toast');
    setTimeout(() => { toast.classList.remove('show-toast'); }, 3000);
}

function updateEmployeeDropdown() {
    const dropdown = document.getElementById('report-employee-id');
    dropdown.innerHTML = "";
    if (allEmployees.length === 0) {
        dropdown.innerHTML = '<option value="">No employees available</option>';
        return;
    }
    allEmployees.forEach(e => {
        dropdown.innerHTML += `<option value="${e.idEmployees}">#${e.idEmployees} - ${e.name}</option>`;
    });
}

function loadDashboardStats() {
    fetch('http://127.0.0.1:8000/stats')
        .then(res => res.json())
        .then(stats => {
            document.getElementById('stat-products').innerText = stats.total_products;
            document.getElementById('stat-low-stock').innerText = stats.low_stock;
            document.getElementById('stat-employees').innerText = stats.total_employees;
            document.getElementById('stat-reports').innerText = stats.total_reports;
            
            const lowStockWidget = document.querySelector('.low-stock-card');
            if (stats.low_stock > 0) lowStockWidget.style.background = "#fff3f3";
            else lowStockWidget.style.background = "#ffffff";
        }).catch(err => console.error("Error loading stats:", err));
}

function loadProducts() {
    fetch('http://127.0.0.1:8000/products')
        .then(res => res.json())
        .then(products => {
            allProducts = products;
            renderProducts(allProducts);
        });
}

function renderProducts(productsList) {
    const tableBody = document.getElementById('products-table');
    tableBody.innerHTML = "";
    productsList.forEach(p => {
        let status = p.low_stock_alert ? '<span class="alert">⚠️ Low Stock</span>' : '<span class="ok">✅ OK</span>';
        tableBody.innerHTML += `
            <tr>
                <td>${p.name}</td>
                <td>${p.sku}</td>
                <td>${p.price} €</td>
                <td>
                    <input type="number" class="stock-input" id="stock-${p.idProducts}" value="${p.stock_quantity}">
                    <button class="save-stock-btn" onclick="updateStock(${p.idProducts})">Update</button>
                </td>
                <td>${status}</td>
                <td>
                    <button class="edit-btn" onclick="openEditProductModal(${p.idProducts})">Edit</button>
                    <button class="delete-btn" onclick="deleteProduct(${p.idProducts})">Delete</button>
                </td>
            </tr>`;
    });
}

function openEditProductModal(id) {
    const product = allProducts.find(p => p.idProducts === id);
    if (!product) return;

    document.getElementById('product-edit-id').value = product.idProducts;
    document.getElementById('name').value = product.name;
    document.getElementById('sku').value = product.sku;
    document.getElementById('stock').value = product.stock_quantity;
    document.getElementById('price').value = product.price;
    document.getElementById('min-stock').value = product.min_required_stock;

    document.getElementById('product-modal-title').innerText = "✏️ Edit Product Details";
    document.getElementById('product-submit-btn').innerText = "Update Product";
    productFormContainer.classList.remove('hidden');
}

function filterProducts() {
    const searchText = document.getElementById('search-input').value.toLowerCase();
    const showLowStockOnly = document.getElementById('low-stock-checkbox').checked;

    const filtered = allProducts.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchText) || p.sku.toLowerCase().includes(searchText);
        const matchesStock = showLowStockOnly ? p.low_stock_alert : true;
        return matchesSearch && matchesStock;
    });
    renderProducts(filtered);
}

document.getElementById('search-input').addEventListener('input', filterProducts);
document.getElementById('low-stock-checkbox').addEventListener('change', filterProducts);

function updateStock(id) {
    const newStock = document.getElementById(`stock-${id}`).value;
    fetch(`http://127.0.0.1:8000/products/${id}/stock?stock_quantity=${newStock}`, { method: 'PUT' })
    .then(res => res.json())
    .then(data => {
        loadProducts();
        loadDashboardStats(); 
        showToast(data.message || "Stock updated successfully!", false);
    });
}

function deleteProduct(id) {
    if (confirm("Are you sure you want to delete this product?")) {
        fetch(`http://127.0.0.1:8000/products/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(data => {
            loadProducts();
            loadDashboardStats(); 
            showToast(data.message || "Product deleted successfully!", true);
        });
    }
}

function loadReports() {
    fetch('http://127.0.0.1:8000/reports')
        .then(res => res.json())
        .then(reports => {
            allReports = reports;
            renderReports(allReports);
        }).catch(err => console.error("Error loading reports:", err));
}

function renderReports(reportsList) {
    const tableBody = document.getElementById('reports-table');
    tableBody.innerHTML = "";
    reportsList.forEach(r => {
        let empName = r.employee_name ? r.employee_name : `ID: ${r.employee_id}`;
        let displayDate = r.date_submitted ? r.date_submitted : "N/A"; 
        
        tableBody.innerHTML += `
            <tr>
                <td>${r.title}</td>
                <td>${r.content}</td>
                <td><strong>${empName}</strong></td>
                <td style="color: #6c757d; font-size: 14px;">${displayDate}</td>
                <td>
                    <button class="delete-btn" onclick="deleteReport(${r.idReports})">Delete</button>
                </td>
            </tr>`;
    });
}

function filterReports() {
    const searchText = document.getElementById('search-reports-input').value.toLowerCase();
    const filtered = allReports.filter(r => {
        const empName = r.employee_name ? r.employee_name.toLowerCase() : "";
        return r.title.toLowerCase().includes(searchText) || r.content.toLowerCase().includes(searchText) || empName.includes(searchText);
    });
    renderReports(filtered);
}
document.getElementById('search-reports-input').addEventListener('input', filterReports);

function deleteReport(id) {
    if (confirm("Are you sure you want to delete this report?")) {
        fetch(`http://127.0.0.1:8000/reports/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(data => {
            loadReports();
            loadDashboardStats(); 
            showToast(data.message || "Report deleted successfully!", true);
        });
    }
}

function loadEmployees() {
    fetch('http://127.0.0.1:8000/employees')
        .then(res => res.json())
        .then(employees => {
            allEmployees = employees;
            const tableBody = document.getElementById('employees-table');
            tableBody.innerHTML = "";
            allEmployees.forEach(e => {
                tableBody.innerHTML += `
                    <tr>
                        <td><strong># ${e.idEmployees}</strong></td>
                        <td>${e.name}</td>
                        <td>${e.email}</td>
                        <td><span class="ok">${e.role}</span></td>
                        <td>
                            <button class="edit-btn" onclick="openEditEmployeeModal(${e.idEmployees})">Edit</button>
                            <button class="delete-btn" onclick="deleteEmployee(${e.idEmployees})">Delete</button>
                        </td>
                    </tr>`;
                });
            updateEmployeeDropdown();
        }).catch(err => console.error("Error loading employees:", err));
}

function openEditEmployeeModal(id) {
    const emp = allEmployees.find(e => e.idEmployees === id);
    if (!emp) return;

    document.getElementById('employee-edit-id').value = emp.idEmployees;
    document.getElementById('employee-name').value = emp.name;
    document.getElementById('employee-email').value = emp.email;
    document.getElementById('role').value = emp.role;

    document.getElementById('employee-modal-title').innerText = "✏️ Edit Employee Details";
    document.getElementById('employee-submit-btn').innerText = "Update Employee";
    employeeFormContainer.classList.remove('hidden');
}

function deleteEmployee(id) {
    if (confirm("Are you sure you want to delete this employee?")) {
        fetch(`http://127.0.0.1:8000/employees/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(data => {
            loadEmployees();
            loadDashboardStats(); 
            showToast(data.message || "Employee deleted successfully!", true);
        });
    }
}

document.getElementById('product-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const editId = document.getElementById('product-edit-id').value;
    
    const data = {
        name: document.getElementById('name').value,
        sku: document.getElementById('sku').value,
        stock_quantity: parseInt(document.getElementById('stock').value),
        price: parseFloat(document.getElementById('price').value),
        min_required_stock: parseInt(document.getElementById('min-stock').value)
    };

    const url = editId ? `http://127.0.0.1:8000/products/${editId}` : 'http://127.0.0.1:8000/products';
    const method = editId ? 'PUT' : 'POST';

    fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById('product-form').reset();
        productFormContainer.classList.add('hidden');
        loadProducts();
        loadDashboardStats(); 
        showToast(data.message, false);
    });
});

document.getElementById('employee-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const editId = document.getElementById('employee-edit-id').value;

    const data = {
        name: document.getElementById('employee-name').value,
        email: document.getElementById('employee-email').value,
        role: document.getElementById('role').value
    };

    const url = editId ? `http://127.0.0.1:8000/employees/${editId}` : 'http://127.0.0.1:8000/employees';
    const method = editId ? 'PUT' : 'POST';

    fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById('employee-form').reset();
        employeeFormContainer.classList.add('hidden');
        loadEmployees();
        loadDashboardStats(); 
        showToast(data.message, false);
    });
});

document.getElementById('report-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('report-title').value,
        content: document.getElementById('report-content').value,
        employee_id: parseInt(document.getElementById('report-employee-id').value)
    };
    fetch('http://127.0.0.1:8000/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById('report-form').reset();
        reportFormContainer.classList.add('hidden');
        loadReports();
        loadDashboardStats(); 
        showToast(data.message, false);
    });
});

document.getElementById('export-reports-btn').addEventListener('click', () => {
    if (allReports.length === 0) {
        alert("No reports available to export!");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; 
    csvContent += "ID,Title,Content,Employee,Date Submitted\n";

    allReports.forEach(r => {
        let empName = r.employee_name ? r.employee_name : `ID: ${r.employee_id}`;
        let date = r.date_submitted ? r.date_submitted : "N/A";
        
        let title = r.title.replace(/"/g, '""');
        let content = r.content.replace(/"/g, '""');

        csvContent += `${r.idReports},"${title}","${content}","${empName}","${date}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "employee_reports.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});

loadProducts();
loadEmployees();
loadReports();
loadDashboardStats();