import { Module } from '@nestjs/common';
import { StripeGateway } from './gateways/stripe.gateway';
import { MastercardGateway } from './gateways/mastercard.gateway';
import { VisaCardGateway } from './gateways/visacard.gateway';
import { PaymentGatewayFactory } from './payment-gateway.factory';

@Module({
  providers: [StripeGateway, MastercardGateway, VisaCardGateway, PaymentGatewayFactory],
  exports: [PaymentGatewayFactory],
})
export class PaymentModule {}
