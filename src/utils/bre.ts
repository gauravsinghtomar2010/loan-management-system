import { EmploymentMode } from '../models/User';

export interface BREInput {
  pan: string;
  dateOfBirth: Date;
  monthlySalary: number;
  employmentMode: EmploymentMode;
}

export interface BREResult {
  isEligible: boolean;
  errors: string[];
}

// PAN format: 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export const runBusinessRuleEngine = (input: BREInput): BREResult => {
  const errors: string[] = [];

  // Rule 1: PAN validation
  if (!PAN_REGEX.test(input.pan)) {
    errors.push('Invalid PAN format. PAN must be in format: 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)');
  }

  // Rule 2: Age validation (between 23 and 50)
  const today = new Date();
  const birthDate = new Date(input.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  if (age < 23 || age > 50) {
    errors.push('Age must be between 23 and 50 years');
  }

  // Rule 3: Salary validation (minimum ₹25,000)
  if (input.monthlySalary < 25000) {
    errors.push('Monthly salary must be at least ₹25,000');
  }

  // Rule 4: Employment validation (cannot be Unemployed)
  if (input.employmentMode === EmploymentMode.UNEMPLOYED) {
    errors.push('Unemployed applicants are not eligible for loans');
  }

  return {
    isEligible: errors.length === 0,
    errors
  };
};
