# Ecommerce-Store

A modern Django e-commerce storefront featuring a glossy black-and-yellow UI, live search, filtering and sorting, quick-view product modal, localStorage-backed slide-over cart drawer, and local SVG product artwork.

## Tech Stack

- **Backend:** Python, Django 6.1.4, SQLite, WhiteNoise, Pillow
- **Frontend:** Django Templates, Vanilla CSS (custom design tokens & glassmorphism), Vanilla JavaScript

## Local Setup & Run

1. **Create and activate a virtual environment**
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

2. **Install dependencies**
   ```powershell
   pip install -r requirements.txt
   ```

3. **Apply database migrations and seed sample products**
   ```powershell
   python manage.py migrate
   python manage.py seed_products
   ```

4. **Run the development server**
   ```powershell
   python manage.py runserver
   ```

5. Open `http://127.0.0.1:8000/` in your browser.
