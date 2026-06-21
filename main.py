from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import mysql.connector

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="Enter_Your_Password",
        database="mydb"
    )

class ProductCreate(BaseModel):
    name: str
    sku: str
    stock_quantity: int
    price: float
    min_required_stock: int

class EmployeeCreate(BaseModel):
    name: str
    email: str
    role: str

class ReportCreate(BaseModel):
    title: str
    content: str
    employee_id: int

@app.get("/stats")
def get_stats():
    connection = get_db_connection()
    try:
        with connection.cursor(dictionary=True) as cursor:
            cursor.execute("SELECT COUNT(*) AS total FROM products")
            total_products = cursor.fetchone()["total"]
            
            cursor.execute("SELECT COUNT(*) AS total FROM products WHERE stock_quantity < min_required_stock")
            low_stock = cursor.fetchone()["total"]
            
            cursor.execute("SELECT COUNT(*) AS total FROM employees")
            total_employees = cursor.fetchone()["total"]
            
            cursor.execute("SELECT COUNT(*) AS total FROM reports")
            total_reports = cursor.fetchone()["total"]
            
            return {
                "total_products": total_products,
                "low_stock": low_stock,
                "total_employees": total_employees,
                "total_reports": total_reports
            }
    finally:
        connection.close()

@app.get("/products")
def get_products():
    connection = get_db_connection()
    try:
        with connection.cursor(dictionary=True) as cursor:
            cursor.execute("SELECT * FROM products")
            products = cursor.fetchall()
            for p in products:
                p["low_stock_alert"] = p["stock_quantity"] < p["min_required_stock"]
            return products
    finally:
        connection.close()

@app.post("/products")
def create_product(product: ProductCreate):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = "INSERT INTO products (name, sku, stock_quantity, price, min_required_stock) VALUES (%s, %s, %s, %s, %s)"
            cursor.execute(sql, (product.name, product.sku, product.stock_quantity, product.price, product.min_required_stock))
            connection.commit()
            return {"message": "Product created successfully!"}
    finally:
        connection.close()

@app.put("/products/{product_id}/stock")
def update_stock(product_id: int, stock_quantity: int):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute("UPDATE products SET stock_quantity = %s WHERE idProducts = %s", (stock_quantity, product_id))
            connection.commit()
            return {"message": "Stock updated successfully!"}
    finally:
        connection.close()

@app.put("/products/{product_id}")
def update_product(product_id: int, product: ProductCreate):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = """
                UPDATE products 
                SET name = %s, sku = %s, stock_quantity = %s, price = %s, min_required_stock = %s 
                WHERE idProducts = %s
            """
            cursor.execute(sql, (product.name, product.sku, product.stock_quantity, product.price, product.min_required_stock, product_id))
            connection.commit()
            return {"message": "Product updated successfully!"}
    finally:
        connection.close()

@app.delete("/products/{product_id}")
def delete_product(product_id: int):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute("DELETE FROM products WHERE idProducts = %s", (product_id,))
            connection.commit()
            return {"message": "Product deleted successfully!"}
    finally:
        connection.close()

@app.get("/employees")
def get_employees():
    connection = get_db_connection()
    try:
        with connection.cursor(dictionary=True) as cursor:
            cursor.execute("SELECT * FROM employees")
            return cursor.fetchall()
    finally:
        connection.close()

@app.post("/employees")
def create_employee(employee: EmployeeCreate):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = "INSERT INTO employees (name, email, role) VALUES (%s, %s, %s)"
            cursor.execute(sql, (employee.name, employee.email, employee.role))
            connection.commit()
            return {"message": "Employee created successfully!"}
    finally:
        connection.close()

@app.put("/employees/{employee_id}")
def update_employee(employee_id: int, employee: EmployeeCreate):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = "UPDATE employees SET name = %s, email = %s, role = %s WHERE idEmployees = %s"
            cursor.execute(sql, (employee.name, employee.email, employee.role, employee_id))
            connection.commit()
            return {"message": "Employee updated successfully!"}
    finally:
        connection.close()

@app.delete("/employees/{employee_id}")
def delete_employee(employee_id: int):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute("DELETE FROM employees WHERE idEmployees = %s", (employee_id,))
            connection.commit()
            return {"message": "Employee deleted successfully!"}
    finally:
        connection.close()

@app.get("/reports")
def get_reports():
    connection = get_db_connection()
    try:
        with connection.cursor(dictionary=True) as cursor:
            sql = """
                SELECT r.idReports, r.title, r.content, r.employee_id, 
                       DATE_FORMAT(r.created_at, '%d/%m/%Y %H:%i') AS date_submitted,
                       e.name AS employee_name 
                FROM reports r
                LEFT JOIN employees e ON r.employee_id = e.idEmployees
                ORDER BY r.created_at DESC
            """
            cursor.execute(sql)
            return cursor.fetchall()
    finally:
        connection.close()

@app.post("/reports")
def create_report(report: ReportCreate):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = "INSERT INTO reports (title, content, employee_id, created_at) VALUES (%s, %s, %s, NOW())"
            cursor.execute(sql, (report.title, report.content, report.employee_id))
            connection.commit()
            return {"message": "Report submitted successfully!"}
    finally:
        connection.close()

@app.delete("/reports/{report_id}")
def delete_report(report_id: int):
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute("DELETE FROM reports WHERE idReports = %s", (report_id,))
            connection.commit()
            return {"message": "Report deleted successfully!"}
    finally:
        connection.close()