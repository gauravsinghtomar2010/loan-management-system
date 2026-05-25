import mongoose, { Document, Schema } from 'mongoose';

export enum LoanStatus {
  PENDING = 'Pending',
  APPLIED = 'Applied',
  SANCTIONED = 'Sanctioned',
  REJECTED = 'Rejected',
  DISBURSED = 'Disbursed',
  CLOSED = 'Closed'
}

export interface ILoan extends Document {
  userId: mongoose.Types.ObjectId;
  loanAmount: number;
  tenure: number; // in days
  interestRate: number; // percentage
  simpleInterest: number;
  totalRepayment: number;
  amountPaid: number;
  outstandingBalance: number;
  status: LoanStatus;
  rejectionReason?: string;
  appliedAt?: Date;
  sanctionedAt?: Date;
  disbursedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const loanSchema = new Schema<ILoan>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    loanAmount: {
      type: Number,
      required: true,
      min: 50000,
      max: 500000
    },
    tenure: {
      type: Number,
      required: true,
      min: 30,
      max: 365
    },
    interestRate: {
      type: Number,
      required: true,
      default: 12
    },
    simpleInterest: {
      type: Number,
      required: true
    },
    totalRepayment: {
      type: Number,
      required: true
    },
    amountPaid: {
      type: Number,
      default: 0
    },
    outstandingBalance: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: Object.values(LoanStatus),
      default: LoanStatus.APPLIED
    },
    rejectionReason: {
      type: String
    },
    appliedAt: {
      type: Date
    },
    sanctionedAt: {
      type: Date
    },
    disbursedAt: {
      type: Date
    },
    closedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<ILoan>('Loan', loanSchema);
