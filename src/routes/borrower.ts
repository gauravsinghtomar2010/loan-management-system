import express, { Response } from 'express';
import User, { EmploymentMode } from '../models/User';
import Loan, { LoanStatus } from '../models/Loan';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { UserRole } from '../models/User';
import { upload } from '../middleware/upload';
import { runBusinessRuleEngine } from '../utils/bre';
import { calculateLoan } from '../utils/loanCalculator';

const router = express.Router();

// Get current user profile
router.get('/profile', authenticate, authorize(UserRole.BORROWER), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update personal details and run BRE
router.post('/personal-details', authenticate, authorize(UserRole.BORROWER), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fullName, pan, dateOfBirth, monthlySalary, employmentMode } = req.body;

    // Validate required fields
    if (!fullName || !pan || !dateOfBirth || !monthlySalary || !employmentMode) {
      res.status(400).json({ message: 'All fields are required' });
      return;
    }

    // Run Business Rule Engine
    const breResult = runBusinessRuleEngine({
      pan: pan.toUpperCase(),
      dateOfBirth: new Date(dateOfBirth),
      monthlySalary: Number(monthlySalary),
      employmentMode: employmentMode as EmploymentMode
    });

    if (!breResult.isEligible) {
      res.status(400).json({
        message: 'Application rejected by Business Rule Engine',
        errors: breResult.errors
      });
      return;
    }

    // Update user details
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        fullName,
        pan: pan.toUpperCase(),
        dateOfBirth: new Date(dateOfBirth),
        monthlySalary: Number(monthlySalary),
        employmentMode
      },
      { new: true }
    ).select('-password');

    res.status(200).json({
      message: 'Personal details updated successfully. BRE validation passed.',
      user
    });
  } catch (error) {
    console.error('Update personal details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload salary slip
router.post('/upload-salary-slip', authenticate, authorize(UserRole.BORROWER), upload.single('salarySlip'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    const salarySlipUrl = `/uploads/${req.file.filename}`;

    // Update user with salary slip URL
    const user = await User.findByIdAndUpdate(
      req.userId,
      { salarySlipUrl },
      { new: true }
    ).select('-password');

    res.status(200).json({
      message: 'Salary slip uploaded successfully',
      salarySlipUrl,
      user
    });
  } catch (error) {
    console.error('Upload salary slip error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Apply for loan
router.post('/apply-loan', authenticate, authorize(UserRole.BORROWER), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanAmount, tenure } = req.body;

    // Validate input
    if (!loanAmount || !tenure) {
      res.status(400).json({ message: 'Loan amount and tenure are required' });
      return;
    }

    const amount = Number(loanAmount);
    const tenureDays = Number(tenure);

    // Validate ranges
    if (amount < 50000 || amount > 500000) {
      res.status(400).json({ message: 'Loan amount must be between ₹50,000 and ₹5,00,000' });
      return;
    }

    if (tenureDays < 30 || tenureDays > 365) {
      res.status(400).json({ message: 'Tenure must be between 30 and 365 days' });
      return;
    }

    // Check if user has completed personal details
    const user = await User.findById(req.userId);
    if (!user || !user.fullName || !user.pan || !user.salarySlipUrl) {
      res.status(400).json({ message: 'Please complete all previous steps before applying for loan' });
      return;
    }

    // Calculate loan details
    const interestRate = 12; // Fixed 12% p.a.
    const calculation = calculateLoan(amount, interestRate, tenureDays);

    // Create loan application
    const loan = new Loan({
      userId: req.userId,
      loanAmount: amount,
      tenure: tenureDays,
      interestRate,
      simpleInterest: calculation.simpleInterest,
      totalRepayment: calculation.totalRepayment,
      outstandingBalance: calculation.totalRepayment,
      status: LoanStatus.APPLIED,
      appliedAt: new Date()
    });

    await loan.save();

    // Update user's hasAppliedForLoan flag
    await User.findByIdAndUpdate(req.userId, { hasAppliedForLoan: true });

    res.status(201).json({
      message: 'Loan application submitted successfully',
      loan
    });
  } catch (error) {
    console.error('Apply loan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's loans
router.get('/loans', authenticate, authorize(UserRole.BORROWER), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const loans = await Loan.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ loans });
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Calculate loan (for preview)
router.post('/calculate-loan', authenticate, authorize(UserRole.BORROWER), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanAmount, tenure } = req.body;

    if (!loanAmount || !tenure) {
      res.status(400).json({ message: 'Loan amount and tenure are required' });
      return;
    }

    const calculation = calculateLoan(Number(loanAmount), 12, Number(tenure));
    res.status(200).json(calculation);
  } catch (error) {
    console.error('Calculate loan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
