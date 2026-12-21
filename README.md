# SettleUp — Group Expense Splitter & Settlement Tracker

Stack: Spring Boot 3.3 (Java 17) · MySQL 8 · Hibernate/JPA · Spring Security with JWT in an HttpOnly cookie · React 18 + Vite.

## Features
- Register/login (JWT stored in an HttpOnly, SameSite=Strict cookie; JavaScript never sees the token)
- Create groups, add members by email
- Add expenses: pick who paid, split **equally**, by **exact amounts**, or by **percentages**
- Live balances per member (auto-refresh every few seconds)
- **Simplify Debts**: computes the minimum-style set of payments that clears everyone
- **Settle Up**: record a payment (per suggested transfer or custom amount) which resets balances

## 1. Database
Either run `database/schema.sql` in MySQL, or just start the backend (Hibernate creates the tables).

## 2. Backend
```bash
cd backend
export DB_USER=root DB_PASS=yourpassword JWT_SECRET="a-very-long-random-secret-of-32+chars"
mvn spring-boot:run          # http://localhost:8080
```

## 3. Frontend
```bash
cd frontend
npm install
npm run dev                  # http://localhost:5173  (/api is proxied to 8080)
```

## Notes
- Debt simplification uses the greedy largest-creditor/largest-debtor matching. It always produces at most N-1 payments; the exact minimum count is an NP-hard problem for large groups.
- Set `app.cookie.secure=true` and serve over HTTPS in production.
- Before production: add rate limiting on login, refresh tokens, and automated tests.
