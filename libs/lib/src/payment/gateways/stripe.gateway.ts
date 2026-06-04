import { Injectable } from '@nestjs/common';
import {
  PaymentGateway,
  ChargeParams,
  ChargeResult,
  RefundParams,
  RefundResult,
} from '../interfaces/payment-gateway.interface';

@Injectable()
export class StripeGateway implements PaymentGateway {
  readonly name = 'stripe';

  charge(params: ChargeParams): Promise<ChargeResult> {
    const success = Math.random() > 0.1;
    return Promise.resolve({
      success,
      transactionId: success
        ? `stripe_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
        : '',
      error: success ? undefined : 'Card declined',
      raw: { simulated: true, ...params },
    });
  }

  refund(params: RefundParams): Promise<RefundResult> {
    return Promise.resolve({
      success: true,
      refundTransactionId: `stripe_refund_${Date.now()}`,
      raw: { simulated: true, ...params },
    });
  }
}
