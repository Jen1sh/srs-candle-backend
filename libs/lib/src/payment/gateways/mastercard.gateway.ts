import { Injectable } from '@nestjs/common';
import {
  PaymentGateway,
  ChargeParams,
  ChargeResult,
  RefundParams,
  RefundResult,
} from '../interfaces/payment-gateway.interface';

@Injectable()
export class MastercardGateway implements PaymentGateway {
  readonly name = 'mastercard';

  charge(params: ChargeParams): Promise<ChargeResult> {
    const success = Math.random() > 0.1;
    return Promise.resolve({
      success,
      transactionId: success
        ? `mc_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
        : '',
      error: success ? undefined : 'Insufficient funds',
      raw: { simulated: true, ...params },
    });
  }

  refund(params: RefundParams): Promise<RefundResult> {
    return Promise.resolve({
      success: true,
      refundTransactionId: `mc_refund_${Date.now()}`,
      raw: { simulated: true, ...params },
    });
  }
}
