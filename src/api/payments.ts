import { axios } from './axios';
import { PaginatedResponseModel, ResponseModel } from './response';
import { Paginated } from './common';

// API types based on the provided endpoints
export type PaymentType = 'INITIAL' | 'INSTALLMENT' | 'FINAL' | 'DEPOSIT' | 'REFUND';
export type PaymentMethod = 'CASH' | 'CARD' | 'BANK_TRANSFER';

export interface Payment {
  id?: string;
  type: PaymentType;
  method: PaymentMethod;
  notes: string;
  amount: number;
  paymentDate: string;
  invoiceId: string;
  reservationId: string;
  customerId: string;
  customerFullName: string;
  pickUpUserId: string;
  dropOffUserId: string;
}

export interface PaymentStats {
  total: number;
  totalPaid: number;
  totalRefund: number;
  cashRevenue: number;
  cardRevenue: number;
  bankTransferRevenue: number;
  totalAmount: number;
  totalPaidAmount: number;
  totalRefundAmount: number;
  cashAmount: number;
  cardAmount: number;
  bankTransferAmount: number;
}

// API service functions based on the provided endpoints
export const paymentApi = {
  // GET /api/invoices/payments/index?page=0&offset=0&size={{page_limit}}&search=&sort=paymentDate,asc
  getPayments: async (
    params: {
      page?: number;
      offset?: number;
      size?: number;
      search?: string;
      sort?: string;
    } = {}
  ) => {
    const { page = 0, offset = 0, size = 20, search = '', sort = 'paymentDate,asc' } = params;
    const response = await axios.get<PaginatedResponseModel<Payment>>(
      '/api/invoices/payments/index',
      {
        params: { page, offset, size, search, sort }
      }
    );
    return {
      content: response.data.result?.content || [],
      totalElements: response.data.result?.totalElements || 0,
      totalPages: response.data.result?.totalPages || 0,
      size: response.data.result?.size || 0,
      number: response.data.result?.number || 0
    };
  },

  // GET /api/invoices/payments/get-by-reservation-id/:reservationId?page=0&offset=0&size={{page_limit}}&sort=paymentDate,asc
  getPaymentsByReservationId: async (
    reservationId: string,
    params: any = {}
  ): Promise<Paginated<Payment>> => {
    const requestParams = {
      page: params.pageIndex || 0,
      size: params.pageSize || 10,
      offset: 0,
      sort: params.sorting?.[0]
        ? `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
        : 'paymentDate,desc'
    };

    const response = await axios.get<PaginatedResponseModel<Payment>>(
      `/api/invoices/payments/get-by-reservation-id/${reservationId}`,
      {
        params: requestParams
      }
    );

    return {
      data: response.data.result?.content || [],
      totalCount: response.data.result?.totalElements || 0,
      offset: response.data.result?.number || 0
    };
  },

  // GET /api/invoices/payments/get-by-customer-id/:customerId?page=0&offset=0&size={{page_limit}}&sort=paymentDate,asc
  getPaymentsByCustomerId: async (
    customerId: string,
    params: {
      page?: number;
      offset?: number;
      size?: number;
      sort?: string;
    } = {}
  ) => {
    const { page = 0, offset = 0, size = 20, sort = 'paymentDate,asc' } = params;
    const response = await axios.get<PaginatedResponseModel<Payment>>(
      `/api/invoices/payments/get-by-customer-id/${customerId}`,
      {
        params: { page, offset, size, sort }
      }
    );
    return {
      content: response.data.result?.content || [],
      totalElements: response.data.result?.totalElements || 0,
      totalPages: response.data.result?.totalPages || 0,
      size: response.data.result?.size || 0,
      number: response.data.result?.number || 0
    };
  },

  // GET /api/invoices/payments/show/:paymentId
  getPaymentById: async (paymentId: string): Promise<Payment> => {
    const response = await axios.get<ResponseModel<Payment>>(
      `/api/invoices/payments/show/${paymentId}`
    );
    return response.data.result;
  },

  // GET /api/invoices/payments/delete/:paymentId
  deletePayment: async (paymentId: string): Promise<void> => {
    await axios.get(`/api/invoices/payments/delete/${paymentId}`);
  },

  // POST /api/invoices/payments/create
  createPayment: async (payment: Omit<Payment, 'id'>): Promise<Payment> => {
    const response = await axios.post<ResponseModel<Payment>>(
      '/api/invoices/payments/create',
      payment
    );
    return response.data.result;
  },

  // PUT /api/invoices/payments/update
  updatePayment: async (payment: Payment): Promise<Payment> => {
    const response = await axios.put<ResponseModel<Payment>>(
      '/api/invoices/payments/update',
      payment
    );
    return response.data.result;
  },

  getPaymentsStats: async (
    params: {
      dateFilter?: 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH' | 'THIS_YEAR';
      customerId?: string;
      reservationId?: string;
    } = {}
  ): Promise<PaymentStats> => {
    const stats = await axios.get<ResponseModel<PaymentStats>>('api/invoices/payments/stats', {
      params
    });
    return stats.data.result;
  }
};
