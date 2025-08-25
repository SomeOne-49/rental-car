# Payment Components

This directory contains reusable payment management components for handling reservation payments using the invoice payments API.

## Components

### PaymentForm
A comprehensive form component for managing payments for a reservation:
- Displays existing payments for a reservation
- Allows adding new payments with type, method, amount, date, and notes
- Real-time payment list updates
- Form validation using Formik and Yup
- Integration with the invoice payments API

**Props:**
- `reservationId` - ID of the reservation to manage payments for
- `customerId` - Customer ID associated with the payments
- `customerFullName` - Customer's full name
- `invoiceId` - Invoice ID for the payments
- `pickUpUserId` - (Optional) ID of user handling pickup
- `dropOffUserId` - (Optional) ID of user handling dropoff
- `onPaymentAdded` - (Optional) Callback when a new payment is added
- `readonly` - (Optional) Whether the form is read-only

### PaymentModal
A modal wrapper for the PaymentForm component:
- Modal overlay and backdrop
- Close button and modal controls
- Responsive modal sizing
- Same props as PaymentForm for payment management

## API Integration

The components use the following API endpoints:

1. **GET** `/api/invoices/payments/get-by-reservation-id/:reservationId` - Load payments for a reservation
2. **POST** `/api/invoices/payments/create` - Create a new payment
3. **GET** `/api/invoices/payments/delete/:paymentId` - Delete a payment

## Payment Types

- `INITIAL` - Initial payment
- `INSTALLMENT` - Installment payment  
- `FINAL` - Final payment
- `DEPOSIT` - Deposit payment
- `REFUND` - Refund payment

## Payment Methods

- `CASH` - Cash payment
- `CARD` - Card payment
- `BANK_TRANSFER` - Bank transfer payment

## Usage Examples

### Embedded in a Form
```tsx
import { PaymentForm } from '@/components/payments';

const ReservationForm = () => {
  return (
    <div>
      {/* Other form fields */}
      
      <PaymentForm
        reservationId="reservation-123"
        customerId="customer-456"
        customerFullName="John Doe"
        invoiceId="invoice-789"
        onPaymentAdded={(payment) => {
          console.log('New payment added:', payment);
        }}
      />
    </div>
  );
};
```

### As a Modal
```tsx
import { PaymentModal } from '@/components/payments';

const ReservationDetails = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsModalOpen(true)}>
        Manage Payments
      </button>
      
      <PaymentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        reservationId="reservation-123"
        customerId="customer-456"
        customerFullName="John Doe"
        invoiceId="invoice-789"
      />
    </div>
  );
};
```

## Features

- **Real-time Updates**: Payment list updates immediately when payments are added or deleted
- **Form Validation**: Comprehensive validation for all payment fields
- **Error Handling**: User-friendly error messages and loading states
- **Responsive Design**: Works on all device sizes
- **Internationalization**: Full i18n support with FormattedMessage
- **Accessibility**: Proper ARIA labels and keyboard navigation
- **API Integration**: Direct integration with backend payment endpoints

## Styling

The components use the existing Metronic design system with:
- Card layouts for structured content
- Form controls with proper styling
- Button states and loading indicators
- Color coding for payment types and amounts
- Responsive grid layouts