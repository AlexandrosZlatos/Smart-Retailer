# 📦 Smart Retailer Dashboard

A complete full-stack (CRUD) web application designed for managing store inventory, tracking employees, and submitting operational reports. The system features real-time statistics, automated low-stock alerts, and data export capabilities.

## 🚀 Features

* **Live Dashboard Stats:** Top-level widgets displaying real-time metrics for total products, low-stock alerts, active team members, and total submitted reports.
* **Product Management (CRUD):** Full inventory control (Create, Read, Update, Delete) along with instant inline stock quantity updates directly from the data table.
* **Employee & Team Tracking:** Add, view, and edit store employees, their contact details, and specific operational roles.
* **Smart Reports:** Employee reporting system with automated submission timestamps, linked directly to the submitting team member.
* **Advanced Filtering & Live Search:** Uniform and clean search inputs for instantly filtering products (by name/SKU/low stock) and tracking specific reports.
* **Export to CSV:** One-click functionality to download all reports into a `.csv` file (fully compatible with Microsoft Excel) with native support for special characters.
* **Toast Notifications:** Clean, centered, animated pop-ups providing instant visual feedback for every user action (successful save, update, or deletion).

## 🛠️ Tech Stack

* **Backend:** Python, FastAPI, Uvicorn
* **Database:** MySQL (`mysql-connector`)
* **Frontend:** Vanilla JavaScript, HTML5, CSS3 (Custom Responsive Layout)

## 💻 Installation & Setup

### 1. Database Setup
Ensure you have MySQL installed and a database named `mydb` created, including the required tables (`products`, `employees`, `reports`).

### 2. Backend Configuration
1. Open the `main.py` file.
2. In the `get_db_connection()` function, replace `"YOUR_DB_PASSWORD"` with your local MySQL password:
   ```python
   password="your_local_password"
