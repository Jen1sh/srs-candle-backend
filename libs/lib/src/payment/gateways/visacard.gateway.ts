import { Injectable } from '@nestjs/common';
import {
  PaymentGateway,
  ChargeParams,
  ChargeResult,
  RefundParams,
  RefundResult,
} from '../interfaces/payment-gateway.interface';

@Injectable()
export class VisaCardGateway implements PaymentGateway {
  readonly name = 'visacard';

  charge(params: ChargeParams): Promise<ChargeResult> {
    const success = Math.random() > 0.1;
    return Promise.resolve({
      success,
      transactionId: success
        ? `visa_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
        : '',
      error: success ? undefined : 'Card expired',
      raw: { simulated: true, ...params },
    });
  }

  refund(params: RefundParams): Promise<RefundResult> {
    return Promise.resolve({
      success: true,
      refundTransactionId: `visa_refund_${Date.now()}`,
      raw: { simulated: true, ...params },
    });
  }
}
