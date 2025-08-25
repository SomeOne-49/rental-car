import { Payment } from '@/api/payments';

export interface PaymentFormProps {
  reservationId?: string;
  customerId: string;
  customerFullName: string;
  pickUpUserId?: string;
  dropOffUserId?: string;
  invoiceId?: string; // Optional invoice ID parameter
  onPaymentAdded?: (payment: Payment) => void;
  editingPayment?: Payment | null;
  readonly?: boolean;
}

export interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservationId?: string;
  customerId: string;
  customerFullName: string;
  pickUpUserId?: string;
  dropOffUserId?: string;
  invoiceId?: string; // Optional invoice ID parameter
  editingPayment?: Payment | null;
  title?: string;
}
