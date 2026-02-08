
# MedPulse HMS - Full Stack Run Guide

## 1. Backend Setup (Flask)
- Ensure Python is installed.
- Install dependencies: `pip install flask flask-sqlalchemy flask-cors`
- Run the server: `python app.py`
- The backend will run on `http://localhost:5000` and create `hospital.db` automatically.

## 2. Frontend Setup (React)
- This project uses an ESM-based React configuration.
- To run, simply serve the files via any static web server (like VS Code Live Server).
- The frontend is configured to point to `localhost:5000`.

## 3. Interview Explanation
**Q: Why choose Flask and SQLite?**
*A: Flask is a lightweight micro-framework perfect for rapid development of REST APIs. SQLite is serverless and zero-configuration, making it ideal for hospital management systems where data persistence is needed without the overhead of a large database server like PostgreSQL.*

**Q: How is security handled?**
*A: Role-based access control (RBAC) is enforced at both the API level and the UI routing layer. In a production environment, we would also implement JWT tokens for session validation.*

## 4. API Documentation
- `POST /api/login`: Validates user and returns role.
- `GET /api/stats/admin`: Returns summary counts for the dashboard.
- `GET /api/doctors`: Lists available doctors with optional department filter.
- `POST /api/appointments`: Saves a new appointment to the SQLite database.
