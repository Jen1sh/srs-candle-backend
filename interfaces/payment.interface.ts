export interface PaymentGateway {
  readonly name: string;
  charge(params: ChargeParams): Promise<ChargeResult>;
  refund(params: RefundParams): Promise<RefundResult>;
}

export interface ChargeParams {
  amount: number;
  currency: string;
  metadata?: Record<string, unknown>;
}

export interface ChargeResult {
  success: boolean;
  transactionId: string;
  error?: string;
  raw: Record<string, unknown>;
}

export interface RefundParams {
  transactionId: string;
  amount?: number;
  reason?: string;
}

export interface RefundResult {
  success: boolean;
  refundTransactionId: string;
  error?: string;
  raw: Record<string, unknown>;
}
