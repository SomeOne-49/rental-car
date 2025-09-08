import { axios } from './axios';
import { ResponseModel } from './response';

// Invoice types based on the OpenAPI specification
export interface InvoiceItem {
  id: string;
  reservationId: string;
  reservationItemId: string;
  invoiceId: string;
  name: string;
  price: number;
  quantity: number;
  discount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  status: string;
  plate: string;
  brand: string;
  model: string;
  modelYear: number;
  discount: number;
  totalAmount: number;
  issueDate: string;
  dueDate: string;
  reservationId: string;
  customerId: string;
  customerFullName: string;
  pickUpUserId: string;
  dropOffUserId: string;
  invoiceItems: InvoiceItem[];
  createdAt: string;
  updatedAt: string;
}

// Invoice API service functions based on the OpenAPI specification
export const invoiceApi = {
  // GET /api/invoices/find-by-reservation-id/{reservationId}
  getInvoiceByReservationId: async (reservationId: string): Promise<Invoice | null> => {
    try {
      const response = await axios.get<ResponseModel<Invoice>>(
        `/api/invoices/get-by-reservation-id/${reservationId}`
      );
      return response.data.result || null;
    } catch (error) {
      console.error('Failed to fetch invoice for reservation:', error);
      return null;
    }
  },

  // GET /api/invoices/show/{id}
  getInvoiceById: async (invoiceId: string): Promise<Invoice | null> => {
    try {
      const response = await axios.get<ResponseModel<Invoice>>(`/api/invoices/show/${invoiceId}`);
      return response.data.result || null;
    } catch (error) {
      console.error('Failed to fetch invoice:', error);
      return null;
    }
  }
};
