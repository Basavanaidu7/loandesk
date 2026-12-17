export type Customer = {
  customerId: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  loanType: string;
  principal: number;
  outstanding: number;
  monthlyPayment: number;
  status: "On track" | "Due soon" | "Overdue";
  nextDue: string;
  joinedAt: string;
  isSample?: boolean;
};
