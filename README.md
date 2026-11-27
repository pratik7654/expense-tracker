# Expense Tracker (Spring Boot + React + PostgreSQL)

A full-stack expense tracking app with JWT authentication.

## Features
- Register / login with JWT authentication (passwords hashed with BCrypt)
- Add, edit, delete expenses (amount, category, date, note)
- Filter by category and month
- Spending summary by category (SQL GROUP BY) shown as a bar chart
- Every user can only access their own expenses

## Tech Stack
- Backend: Java 17, Spring Boot 3, Spring Security, Spring Data JPA (Hibernate), Bean Validation
- Database: PostgreSQL
- Frontend: React (Vite), React Router, Axios, plain CSS

## Project Structure
```
backend/   controller -> service -> repository -> entity, dto, security, exception
frontend/  src/pages (Login, Register, Dashboard), api.js (Axios + token interceptor)
```

## How to Run

### 1. Database
```sql
CREATE DATABASE expense_tracker;
```

### 2. Backend
1. Open `backend/src/main/resources/application.properties` and set your PostgreSQL password.
2. Run:
```bash
cd backend
mvn spring-boot:run
```
Backend starts on http://localhost:8080 (tables are created automatically).

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## API Endpoints
| Method | URL | Description | Auth |
|--------|-----|-------------|------|
| POST | /api/auth/register | Create account | No |
| POST | /api/auth/login | Login, returns JWT | No |
| GET | /api/expenses?category=&month=yyyy-MM | List expenses (filters optional) | Yes |
| GET | /api/expenses/summary?month=yyyy-MM | Total per category | Yes |
| POST | /api/expenses | Add expense | Yes |
| PUT | /api/expenses/{id} | Update expense | Yes |
| DELETE | /api/expenses/{id} | Delete expense | Yes |

Send the token as: `Authorization: Bearer <token>`

## Future Improvements
Pagination, refresh tokens, unit tests (JUnit + Mockito), Docker, budget alerts.
