# Loan Management System (LMS)

A full-stack loan management platform built with MERN stack, Next.js, and TypeScript. The system enables borrowers to apply for loans through a multi-step application process and prrovides internal executives with role-based dashboards to manage loans throughout their lifecycle.

## 🚀 Features

### Borrower Portal
- **Multi-step Application Flow**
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
- Age: Must be between 23-50 years
- Salary: Minimum ₹25,000/month
- PAN: Valid format (5 letters, 4 digits, 1 letter)
- Employment: Cannot be unemployed

### Role-Based Access Control (RBAC)
- **Admin**: Access to all modules
- **Sales**: Sales module only
- **Sanction**: Sanction module only
- **Disbursement**: Disbursement module only
- **Collection**: Collection module only
- **Borrower**: Application portal only

## 🛠️ Tech Stack

### Backend
- Node.js + Express.js
- TypeScript
- MongoDB + Mongoose
- JWT + bcrypt for authentication
- Multer for file uploads

### Frontend
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- React Hooks

## 📋 Prerequisites

- Node.js (v20.11.0 or higher)
- MongoDB (v6.0 or higher)
- npm or yarn

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd loan-management-system
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
cp .env.example .env

# Update .env with your MongoDB URI and JWT secret
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/loan-management-system
# JWT_SECRET=your_jwt_secret_key_here_change_in_production
# NODE_ENV=development

# Seed the database with test accounts
npm run seed

# Start development server
npm run dev
```

The backend server will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm run dev
```

The frontend will run on `http://localhost:3000`

## 🔑 Test Account Credentials

After running the seed script, use these credentials to test different roles:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@lms.com | password123 |
| Sales | sales@lms.com | password123 |
| Sanction | sanction@lms.com | password123 |
| Disbursement | disbursement@lms.com | password123 |
| Collection | collection@lms.com | password123 |
| Borrower | borrower@lms.com | password123 |

## 📁 Project Structure

```
loan-management-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── upload.ts
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Loan.ts
│   │   │   └── Payment.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── borrower.ts
│   │   │   └── dashboard.ts
│   │   ├── scripts/
│   │   │   └── seed.ts
│   │   ├── utils/
│   │   │   ├── bre.ts
│   │   │   └── loanCalculator.ts
│   │   └── index.ts
│   ├── uploads/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (borrower)/
│   │   ├── (dashboard)/
│   │   └── layout.tsx
│   ├── components/
│   ├── lib/
│   ├── public/
│   └── package.json
└── README.md
```

## 🔄 Loan Lifecycle

```
REGISTERED → APPLIED → SANCTIONED → DISBURSED → CLOSED
                ↓
            REJECTED
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user

### Borrower
- `GET /api/borrower/profile` - Get user profile
- `POST /api/borrower/personal-details` - Submit personal details (runs BRE)
- `POST /api/borrower/upload-salary-slip` - Upload salary slip
- `POST /api/borrower/apply-loan` - Apply for loan
- `GET /api/borrower/loans` - Get user's loans
- `POST /api/borrower/calculate-loan` - Calculate loan preview

### Dashboard - Sales
- `GET /api/dashboard/sales/leads` - Get registered users without loans

### Dashboard - Sanction
- `GET /api/dashboard/sanction/loans` - Get applied loans
- `POST /api/dashboard/sanction/approve/:loanId` - Approve loan
- `POST /api/dashboard/sanction/reject/:loanId` - Reject loan

### Dashboard - Disbursement
- `GET /api/dashboard/disbursement/loans` - Get sanctioned loans
- `POST /api/dashboard/disbursement/disburse/:loanId` - Disburse loan

### Dashboard - Collection
- `GET /api/dashboard/collection/loans` - Get disbursed loans
- `GET /api/dashboard/collection/payments/:loanId` - Get loan payments
- `POST /api/dashboard/collection/payment/:loanId` - Record payment
- `GET /api/dashboard/collection/closed-loans` - Get closed loans

## 💡 Key Features Implementation

### Loan Interest Calculation
```
Simple Interest (SI) = (P × R × T) / (365 × 100)
Total Repayment = Principal + SI

Where:
- P = Principal (Loan Amount)
- R = Interest Rate (12% p.a.)
- T = Tenure in days (30-365)
```

### Payment Tracking
- Each payment requires a unique UTR number
- Outstanding balance is automatically calculated
- Loan auto-closes when total repayment is reached

### File Upload
- Accepts: PDF, JPG, PNG
- Max size: 5 MB
- Stored in `/uploads` directory

## 🧪 Testing the Application

### Complete Flow Test
1. **Borrower Registration & Application**
   - Sign up as a new borrower
   - Fill personal details (ensure BRE validation passes)
   - Upload salary slip
   - Configure and apply for loan

2. **Sales Module**
   - Login as sales executive
   - View registered leads

3. **Sanction Module**
   - Login as sanction executive
   - Review and approve/reject loan

4. **Disbursement Module**
   - Login as disbursement executive
   - Disburse approved loan

5. **Collection Module**
   - Login as collection executive
   - Record payments with unique UTR
   - Verify loan auto-closes when fully paid

## 🚀 Production Build

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

## 📝 Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/loan-management-system
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🔒 Security Features

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens with 7-day expiration
- Role-based access control on both frontend and backend
- Input validation and sanitization
- File upload restrictions (type and size)

## 📈 Database Schema

### User Collection
- email, password, role, fullName, pan, dateOfBirth
- monthlySalary, employmentMode, salarySlipUrl
- hasAppliedForLoan, timestamps

### Loan Collection
- userId (ref), loanAmount, tenure, interestRate
- simpleInterest, totalRepayment, amountPaid, outstandingBalance
- status, rejectionReason, appliedAt, sanctionedAt, disbursedAt, closedAt
- timestamps

### Payment Collection
- loanId (ref), utrNumber (unique), amount, paymentDate
- timestamps

## 🤝 Contributing

This is an assignment project. For any issues or suggestions, please contact the development team.

## 📄 License

ISC

## 👨‍💻 Author

Gaurav Tomar

---

**Note**: This is a demonstration project for a full-stack loan management system. Ensure MongoDB is running before starting the application.
#   l o a n - m a n a g e m e n t - s y s t e m 
 
 #   l o a n - m a n a g e m e n t - s y s t e m 
 
 
