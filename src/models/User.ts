import mongoose, { Document, Schema } from 'mongoose';

export enum UserRole {
  ADMIN = 'Admin',
  SALES = 'Sales',
  SANCTION = 'Sanction',
  DISBURSEMENT = 'Disbursement',
  COLLECTION = 'Collection',
  BORROWER = 'Borrower'
}

export enum EmploymentMode {
  SALARIED = 'Salaried',
  SELF_EMPLOYED = 'Self-Employed',
  UNEMPLOYED = 'Unemployed'
}

export interface IUser extends Document {
  email: string;
  password: string;
  role: UserRole;
  fullName?: string;
  pan?: string;
  dateOfBirth?: Date;
  monthlySalary?: number;
  employmentMode?: EmploymentMode;
  salarySlipUrl?: string;
  hasAppliedForLoan: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.BORROWER
    },
    fullName: {
      type: String,
      trim: true
    },
    pan: {
      type: String,
      uppercase: true,
      trim: true
    },
    dateOfBirth: {
      type: Date
    },
    monthlySalary: {
      type: Number
    },
    employmentMode: {
      type: String,
      enum: Object.values(EmploymentMode)
    },
    salarySlipUrl: {
      type: String
    },
    hasAppliedForLoan: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IUser>('User', userSchema);
