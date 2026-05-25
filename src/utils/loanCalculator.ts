export interface LoanCalculation {
  simpleInterest: number;
  totalRepayment: number;
}

/**
 * Calculate loan interest and total repayment
 * Formula: SI = (P × R × T) / (365 × 100)
 * where P = Principal, R = Rate (%), T = Tenure in days
 */
export const calculateLoan = (
  principal: number,
  ratePercent: number,
  tenureInDays: number
): LoanCalculation => {
  const simpleInterest = (principal * ratePercent * tenureInDays) / (365 * 100);
  const totalRepayment = principal + simpleInterest;

  return {
    simpleInterest: Math.round(simpleInterest * 100) / 100, // Round to 2 decimal places
    totalRepayment: Math.round(totalRepayment * 100) / 100
  };
};
