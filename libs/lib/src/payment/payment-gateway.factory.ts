import { Injectable, BadRequestException } from '@nestjs/common';
import { PaymentGateway } from './interfaces/payment-gateway.interface';
import { StripeGateway } from './gateways/stripe.gateway';
import { MastercardGateway } from './gateways/mastercard.gateway';
import { VisaCardGateway } from './gateways/visacard.gateway';

@Injectable()
export class PaymentGatewayFactory {
  private gateways: Map<string, PaymentGateway>;

  constructor(
    private readonly stripeGateway: StripeGateway,
    private readonly mastercardGateway: MastercardGateway,
    private readonly visaCardGateway: VisaCardGateway,
  ) {
    this.gateways = new Map<string, PaymentGateway>([
      [stripeGateway.name, stripeGateway],
      [mastercardGateway.name, mastercardGateway],
      [visaCardGateway.name, visaCardGateway],
    ]);
  }

  getGateway(name: string): PaymentGateway {
    const gateway = this.gateways.get(name);
    if (!gateway) {
      throw new BadRequestException(`Unsupported payment gateway: "${name}"`);
    }
    return gateway;
  }
}
