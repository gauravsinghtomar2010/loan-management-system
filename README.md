# Loan Management System (LMS)

A full-stack loan management platform built with MERN stack, Next.js, and TypeScript. The system enables borrowers to apply for loans through a multi-step application process and provides internal executives with role-based dashboards to manage loans throughout their lifecycle.

---

## 🚀 Features

### Borrower Portal

- Multi-step Application Flow
  1. Sign Up / Login with JWT authentication
  2. Personal Details with Business Rule Engine (BRE) validation
  3. Salary Slip Upload (PDF/JPG/PNG, max 5MB)
  4. Loan Configuration with live interest calculation

### Operations Dashboard

- **Sales Module**: Track registered users who haven't applied for loans
- **Sanction Module**: Review and approve/reject loan applications
- **Disbursement Module**: Disburse sanctioned loans
- **Collection Module**: Record payments and auto-close fully paid loans

### Business Rule Engine (BRE)

Validates applicant eligibility based on:

- Age: Must be between 23–50 years
- Salary: Minimum ₹25,000/month
- PAN: Valid format (5 letters, 4 digits, 1 letter)
- Employment: Cannot be unemployed

### Role-Based Access Control (RBAC)

- Admin
- Sales
- Sanction
- Disbursement
- Collection
- Borrower

---

## 🛠️ Tech Stack

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- Multer

### Frontend

- Next.js 16
- React
- TypeScript
- Tailwind CSS

---

## 🔧 Installation

### Clone Repository

```bash
git clone https://github.com/gauravsinghtomar2010/loan-management-system.git
cd loan-management-system
```

### Backend Setup

```bash
cd backend
npm install
npm run seed
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Test Credentials

| Role | Email | Password |
|------|------|------|
| Admin | admin@lms.com | password123 |
| Sales | sales@lms.com | password123 |
| Sanction | sanction@lms.com | password123 |
| Disbursement | disbursement@lms.com | password123 |
| Collection | collection@lms.com | password123 |
| Borrower | borrower@lms.com | password123 |

---

## 🔄 Loan Lifecycle

```text
REGISTERED → APPLIED → SANCTIONED → DISBURSED → CLOSED
                ↓
            REJECTED
```

---

## 🔒 Security Features

- JWT Authentication
- bcrypt Password Hashing
- Role-Based Access Control
- Input Validation
- File Upload Restrictions

---

## 👨‍💻 Author

Gaurav Tomar
