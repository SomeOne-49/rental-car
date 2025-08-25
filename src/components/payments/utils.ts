import { Payment, PaymentType, PaymentMethod } from '@/api/payments';

/**
 * Format payment type for display
 */
export const formatPaymentType = (type: PaymentType): string => {
  const typeMap: Record<PaymentType, string> = {
    INITIAL: 'Initial Payment',
    INSTALLMENT: 'Installment',
    FINAL: 'Final Payment',
    DEPOSIT: 'Deposit',
    REFUND: 'Refund'
  };
  return typeMap[type] || type;
};

/**
 * Format payment method for display
 */
export const formatPaymentMethod = (method: PaymentMethod): string => {
  const methodMap: Record<PaymentMethod, string> = {
    CASH: 'Cash',
    CARD: 'Card',
    BANK_TRANSFER: 'Bank Transfer'
  };
  return methodMap[method] || method;
};

/**
 * Calculate total amount from payment array
 */
export const calculateTotalAmount = (payments: Payment[]): number => {
  return payments.reduce((total, payment) => total + payment.amount, 0);
};

/**
 * Format currency amount
 */
export const formatCurrency = (amount: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

/**
 * Format date for display
 */
export const formatPaymentDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
