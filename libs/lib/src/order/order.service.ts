import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, AddressInfo, OrderItem } from './schemas/order.schema';
import { CreateOrderDto } from './dtos/create-order.dto';
import { UpdateOrderStatusDto } from './dtos/update-order-status.dto';
import { RefundOrderDto } from './dtos/refund-order.dto';
import { OrderStatus, PaymentStatus } from './enums/order.enum';
import { PaymentGatewayFactory } from '../payment/payment-gateway.factory';
import { Product } from '../product/schemas/product.schema';
import { ProductVariant } from '../product-variant/schemas/product-variant.schema';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(ProductVariant.name) private productVariantModel: Model<ProductVariant>,
    private readonly paymentGatewayFactory: PaymentGatewayFactory,
  ) {}

  async create(userId: string, dto: CreateOrderDto) {
    const items: OrderItem[] = [];
    let subtotal = 0;

    for (const itemDto of dto.items) {
      const product = await this.productModel.findById(itemDto.productId).exec();
      if (!product) {
        throw new NotFoundException(`Product with ID "${itemDto.productId}" not found`);
      }

      let unitPrice = product.price;

      if (itemDto.productVariantId) {
        const variant = await this.productVariantModel.findById(itemDto.productVariantId).exec();
        if (!variant) {
          throw new NotFoundException(
            `Product variant with ID "${itemDto.productVariantId}" not found`,
          );
        }
        if (variant.product.toString() !== itemDto.productId) {
          throw new BadRequestException('Product variant does not belong to the specified product');
        }
        if (variant.quantity < itemDto.quantity) {
          throw new BadRequestException(`Insufficient stock for variant of "${product.name}"`);
        }
        unitPrice = variant.price;
      } else {
        if (product.quantity < itemDto.quantity) {
          throw new BadRequestException(`Insufficient stock for "${product.name}"`);
        }
      }

      const totalPrice = unitPrice * itemDto.quantity;
      subtotal += totalPrice;

      items.push({
        product: product._id.toString(),
        productVariant: itemDto.productVariantId || null,
        productName: product.name,
        productImage: product.coverImage,
        quantity: itemDto.quantity,
        unitPrice,
        totalPrice,
      });
    }

    const tax = Math.round(subtotal * 0.1 * 100) / 100;
    const shippingCost = subtotal > 50 ? 0 : 9.99;
    const total = Math.round((subtotal + tax + shippingCost) * 100) / 100;
    const orderNumber = this.generateOrderNumber();

    const gateway = this.paymentGatewayFactory.getGateway(dto.paymentGateway);
    const chargeResult = await gateway.charge({
      amount: total,
      currency: 'USD',
      metadata: { orderNumber, userId },
    });

    const paymentStatus = chargeResult.success ? PaymentStatus.COMPLETED : PaymentStatus.FAILED;
    const orderStatus = chargeResult.success ? OrderStatus.CONFIRMED : OrderStatus.FAILED;

    const order = await this.orderModel.create({
      user: userId,
      orderNumber,
      items,
      billingAddress: dto.billingAddress as AddressInfo,
      shippingAddress: dto.shippingAddress as AddressInfo,
      payment: {
        gateway: dto.paymentGateway,
        transactionId: chargeResult.transactionId,
        status: paymentStatus,
        amount: total,
        currency: 'USD',
        gatewayResponse: chargeResult.raw,
        refundedAmount: 0,
        refundHistory: [],
      },
      status: orderStatus,
      statusHistory: [
        {
          status: orderStatus,
          timestamp: new Date(),
          note: chargeResult.success ? 'Payment successful' : 'Payment failed',
        },
      ],
      subtotal,
      tax,
      shippingCost,
      total,
    });

    if (chargeResult.success) {
      await this.adjustStock(items, -1);
    }

    return order;
  }

  async findAllByUser(userId: string) {
    return await this.orderModel.find({ user: userId }).sort({ createdAt: -1 }).exec();
  }

  async findAll(page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.orderModel.find().sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      this.orderModel.countDocuments().exec(),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(userId: string, id: string) {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }
    if (order.user.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return order;
  }

  async findOneAdmin(id: string) {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }
    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const order = await this.findOneAdmin(id);
    const validTransitions: Record<string, string[]> = {
      [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
      [OrderStatus.DELIVERED]: [],
      [OrderStatus.CANCELLED]: [],
      [OrderStatus.REFUNDED]: [],
      [OrderStatus.FAILED]: [OrderStatus.CONFIRMED],
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
    };

    const allowed = validTransitions[order.status as OrderStatus] || [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(`Cannot transition from "${order.status}" to "${dto.status}"`);
    }

    if (
      (dto.status as OrderStatus) === OrderStatus.CANCELLED &&
      (order.status as OrderStatus) !== OrderStatus.FAILED
    ) {
      if (order.payment.refundedAmount < order.payment.amount) {
        await this.processRefund(
          order,
          order.payment.amount - order.payment.refundedAmount,
          'Order cancelled',
        );
      }
    }

    const historyEntry = { status: dto.status, timestamp: new Date(), note: dto.note };
    const updated = await this.orderModel
      .findByIdAndUpdate(
        id,
        {
          $set: { status: dto.status },
          $push: { statusHistory: historyEntry },
        },
        { new: true },
      )
      .exec();
    return updated!;
  }

  async cancel(userId: string, id: string) {
    const order = await this.findOne(userId, id);
    const cancellableStatuses = [OrderStatus.PENDING, OrderStatus.CONFIRMED];
    if (!cancellableStatuses.includes(order.status as OrderStatus)) {
      throw new BadRequestException(`Cannot cancel order in "${order.status}" status`);
    }

    if (
      (order.payment.status as PaymentStatus) === PaymentStatus.COMPLETED ||
      (order.payment.status as PaymentStatus) === PaymentStatus.PARTIALLY_REFUNDED
    ) {
      const remaining = order.payment.amount - order.payment.refundedAmount;
      if (remaining > 0) {
        await this.processRefund(order, remaining, 'Cancelled by customer');
      }
    }

    const historyEntry = {
      status: OrderStatus.CANCELLED,
      timestamp: new Date(),
      note: 'Cancelled by customer',
    };
    const updated = await this.orderModel
      .findByIdAndUpdate(
        id,
        {
          $set: { status: OrderStatus.CANCELLED },
          $push: { statusHistory: historyEntry },
        },
        { new: true },
      )
      .exec();
    return updated!;
  }

  async refund(id: string, dto: RefundOrderDto) {
    const order = await this.findOneAdmin(id);
    const refundableStatuses = [
      OrderStatus.CONFIRMED,
      OrderStatus.PROCESSING,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
    ];
    if (!refundableStatuses.includes(order.status as OrderStatus)) {
      throw new BadRequestException(`Cannot refund order in "${order.status}" status`);
    }

    const refundAmount = dto.amount ?? order.payment.amount - order.payment.refundedAmount;
    const maxRefundable = order.payment.amount - order.payment.refundedAmount;
    if (refundAmount <= 0 || refundAmount > maxRefundable) {
      throw new BadRequestException(`Refund amount must be between 0 and ${maxRefundable}`);
    }

    await this.processRefund(order, refundAmount, dto.reason);

    const newRefunded = order.payment.refundedAmount + refundAmount;
    const newPaymentStatus =
      newRefunded >= order.payment.amount
        ? PaymentStatus.REFUNDED
        : PaymentStatus.PARTIALLY_REFUNDED;
    const newOrderStatus =
      newRefunded >= order.payment.amount ? OrderStatus.REFUNDED : order.status;

    const historyEntry = {
      status: newOrderStatus,
      timestamp: new Date(),
      note: `Refund of $${refundAmount} processed`,
    };

    const updated = await this.orderModel
      .findByIdAndUpdate(
        id,
        {
          $set: {
            status: newOrderStatus,
            'payment.status': newPaymentStatus,
            'payment.refundedAmount': newRefunded,
          },
          $push: { statusHistory: historyEntry },
        },
        { new: true },
      )
      .exec();
    return updated!;
  }

  private async processRefund(order: Order, amount: number, reason?: string) {
    const gateway = this.paymentGatewayFactory.getGateway(order.payment.gateway);
    const result = await gateway.refund({
      transactionId: order.payment.transactionId,
      amount,
      reason,
    });

    if (!result.success) {
      throw new BadRequestException(`Refund failed: ${result.error}`);
    }

    const refundEntry = {
      transactionId: result.refundTransactionId,
      amount,
      reason: reason || '',
      createdAt: new Date(),
    };

    await this.orderModel
      .findByIdAndUpdate(order._id, {
        $push: { 'payment.refundHistory': refundEntry },
      })
      .exec();
  }

  private async adjustStock(items: OrderItem[], multiplier: number) {
    for (const item of items) {
      const adjustment = item.quantity * multiplier;
      await this.productModel
        .findByIdAndUpdate(item.product, { $inc: { quantity: -adjustment } })
        .exec();

      if (item.productVariant) {
        await this.productVariantModel
          .findByIdAndUpdate(item.productVariant, { $inc: { quantity: -adjustment } })
          .exec();
      }
    }
  }

  private generateOrderNumber(): string {
    const now = new Date();
    const yy = now.getFullYear().toString().slice(2);
    const mm = (now.getMonth() + 1).toString().padStart(2, '0');
    const dd = now.getDate().toString().padStart(2, '0');
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let random = '';
    for (let i = 0; i < 5; i++) {
      random += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `ORD-${yy}${mm}${dd}-${random}`;
  }
}
