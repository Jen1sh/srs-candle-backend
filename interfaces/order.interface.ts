export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
  FAILED = 'failed',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  PARTIALLY_REFUNDED = 'partially_refunded',
}

export enum PaymentGateway {
  STRIPE = 'stripe',
  MASTERCARD = 'mastercard',
  VISACARD = 'visacard',
}

export interface AddressInfoResponse {
  name: string;
  email: string;
  phone: string;
  address: string;
  state: string;
}

export interface OrderItemResponse {
  product: string;
  productVariant: string | null;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface RefundEntryResponse {
  transactionId: string;
  amount: number;
  reason?: string;
  createdAt: string;
}

export interface PaymentInfoResponse {
  gateway: string;
  transactionId: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  refundedAmount: number;
  refundHistory: RefundEntryResponse[];
}

export interface StatusHistoryEntryResponse {
  status: string;
  timestamp: string;
  note?: string;
}

export interface OrderResponse {
  _id: string;
  user: string;
  orderNumber: string;
  items: OrderItemResponse[];
  billingAddress: AddressInfoResponse;
  shippingAddress: AddressInfoResponse;
  payment: PaymentInfoResponse;
  status: OrderStatus;
  statusHistory: StatusHistoryEntryResponse[];
  subtotal: number;
  tax: number;
  shippingCost: number;
  total: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderItemRequest {
  productId: string;
  productVariantId?: string;
  quantity: number;
}

export interface CreateOrderAddressRequest {
  name: string;
  email: string;
  phone: string;
  address: string;
  state: string;
}

export interface CreateOrderRequest {
  items: CreateOrderItemRequest[];
  billingAddress: CreateOrderAddressRequest;
  shippingAddress: CreateOrderAddressRequest;
  paymentGateway: PaymentGateway;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  note?: string;
}

export interface RefundOrderRequest {
  amount?: number;
  reason?: string;
}
