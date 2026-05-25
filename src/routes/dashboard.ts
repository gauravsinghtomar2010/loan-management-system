import express, { Response } from 'express';
import User, { UserRole } from '../models/User';
import Loan, { LoanStatus } from '../models/Loan';
import Payment from '../models/Payment';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();

// SALES MODULE - Get users who registered but haven't applied for loan
router.get('/sales/leads', authenticate, authorize(UserRole.ADMIN, UserRole.SALES), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const leads = await User.find({
      role: UserRole.BORROWER,
      hasAppliedForLoan: false
    }).select('-password').sort({ createdAt: -1 });

    res.status(200).json({ leads });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// SANCTION MODULE - Get applied loans
router.get('/sanction/loans', authenticate, authorize(UserRole.ADMIN, UserRole.SANCTION), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const loans = await Loan.find({
      status: LoanStatus.APPLIED
    }).populate('userId', '-password').sort({ appliedAt: -1 });

    res.status(200).json({ loans });
  } catch (error) {
    console.error('Get sanction loans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// SANCTION MODULE - Approve loan
router.post('/sanction/approve/:loanId', authenticate, authorize(UserRole.ADMIN, UserRole.SANCTION), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanId } = req.params;

    const loan = await Loan.findById(loanId);
    if (!loan) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    if (loan.status !== LoanStatus.APPLIED) {
      res.status(400).json({ message: 'Only applied loans can be sanctioned' });
      return;
    }

    loan.status = LoanStatus.SANCTIONED;
    loan.sanctionedAt = new Date();
    await loan.save();

    res.status(200).json({
      message: 'Loan sanctioned successfully',
      loan
    });
  } catch (error) {
    console.error('Approve loan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// SANCTION MODULE - Reject loan
router.post('/sanction/reject/:loanId', authenticate, authorize(UserRole.ADMIN, UserRole.SANCTION), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanId } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason) {
      res.status(400).json({ message: 'Rejection reason is required' });
      return;
    }

    const loan = await Loan.findById(loanId);
    if (!loan) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    if (loan.status !== LoanStatus.APPLIED) {
      res.status(400).json({ message: 'Only applied loans can be rejected' });
      return;
    }

    loan.status = LoanStatus.REJECTED;
    loan.rejectionReason = rejectionReason;
    await loan.save();

    res.status(200).json({
      message: 'Loan rejected successfully',
      loan
    });
  } catch (error) {
    console.error('Reject loan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// DISBURSEMENT MODULE - Get sanctioned loans
router.get('/disbursement/loans', authenticate, authorize(UserRole.ADMIN, UserRole.DISBURSEMENT), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const loans = await Loan.find({
      status: LoanStatus.SANCTIONED
    }).populate('userId', '-password').sort({ sanctionedAt: -1 });

    res.status(200).json({ loans });
  } catch (error) {
    console.error('Get disbursement loans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// DISBURSEMENT MODULE - Disburse loan
router.post('/disbursement/disburse/:loanId', authenticate, authorize(UserRole.ADMIN, UserRole.DISBURSEMENT), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanId } = req.params;

    const loan = await Loan.findById(loanId);
    if (!loan) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    if (loan.status !== LoanStatus.SANCTIONED) {
      res.status(400).json({ message: 'Only sanctioned loans can be disbursed' });
      return;
    }

    loan.status = LoanStatus.DISBURSED;
    loan.disbursedAt = new Date();
    await loan.save();

    res.status(200).json({
      message: 'Loan disbursed successfully',
      loan
    });
  } catch (error) {
    console.error('Disburse loan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// COLLECTION MODULE - Get disbursed loans
router.get('/collection/loans', authenticate, authorize(UserRole.ADMIN, UserRole.COLLECTION), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const loans = await Loan.find({
      status: LoanStatus.DISBURSED
    }).populate('userId', '-password').sort({ disbursedAt: -1 });

    res.status(200).json({ loans });
  } catch (error) {
    console.error('Get collection loans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// COLLECTION MODULE - Get payments for a loan
router.get('/collection/payments/:loanId', authenticate, authorize(UserRole.ADMIN, UserRole.COLLECTION), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanId } = req.params;

    const payments = await Payment.find({ loanId }).sort({ paymentDate: -1 });

    res.status(200).json({ payments });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// COLLECTION MODULE - Record payment
router.post('/collection/payment/:loanId', authenticate, authorize(UserRole.ADMIN, UserRole.COLLECTION), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanId } = req.params;
    const { utrNumber, amount, paymentDate } = req.body;

    // Validate input
    if (!utrNumber || !amount || !paymentDate) {
      res.status(400).json({ message: 'UTR number, amount, and payment date are required' });
      return;
    }

    const paymentAmount = Number(amount);
    if (paymentAmount <= 0) {
      res.status(400).json({ message: 'Payment amount must be greater than 0' });
      return;
    }

    // Check if loan exists and is disbursed
    const loan = await Loan.findById(loanId);
    if (!loan) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    if (loan.status !== LoanStatus.DISBURSED) {
      res.status(400).json({ message: 'Can only record payments for disbursed loans' });
      return;
    }

    // Check if UTR number already exists
    const existingPayment = await Payment.findOne({ utrNumber: utrNumber.toUpperCase() });
    if (existingPayment) {
      res.status(400).json({ message: 'UTR number already exists. Each UTR must be unique.' });
      return;
    }

    // Validate payment amount doesn't exceed outstanding balance
    if (paymentAmount > loan.outstandingBalance) {
      res.status(400).json({
        message: `Payment amount (₹${paymentAmount}) exceeds outstanding balance (₹${loan.outstandingBalance})`
      });
      return;
    }

    // Create payment record
    const payment = new Payment({
      loanId,
      utrNumber: utrNumber.toUpperCase(),
      amount: paymentAmount,
      paymentDate: new Date(paymentDate)
    });

    await payment.save();

    // Update loan
    loan.amountPaid += paymentAmount;
    loan.outstandingBalance -= paymentAmount;

    // Check if loan is fully paid
    if (loan.outstandingBalance <= 0.01) { // Using small threshold for floating point comparison
      loan.status = LoanStatus.CLOSED;
      loan.closedAt = new Date();
      loan.outstandingBalance = 0;
    }

    await loan.save();

    res.status(201).json({
      message: loan.status === LoanStatus.CLOSED ? 'Payment recorded. Loan closed successfully!' : 'Payment recorded successfully',
      payment,
      loan
    });
  } catch (error) {
    console.error('Record payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all closed loans (for admin/collection)
router.get('/collection/closed-loans', authenticate, authorize(UserRole.ADMIN, UserRole.COLLECTION), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const loans = await Loan.find({
      status: LoanStatus.CLOSED
    }).populate('userId', '-password').sort({ closedAt: -1 });

    res.status(200).json({ loans });
  } catch (error) {
    console.error('Get closed loans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
