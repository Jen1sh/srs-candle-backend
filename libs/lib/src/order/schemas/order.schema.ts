import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { OrderStatus, PaymentStatus } from '../enums/order.enum';

export type AddressInfo = {
  name: string;
  email: string;
  phone: string;
  address: string;
  state: string;
};

export type OrderItem = {
  product: string;
  productVariant?: string | null;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type PaymentInfo = {
  gateway: string;
  transactionId: string;
  status: string;
  amount: number;
  currency: string;
  gatewayResponse: Record<string, unknown>;
  refundedAmount: number;
  refundHistory: RefundEntry[];
};

export type RefundEntry = {
  transactionId: string;
  amount: number;
  reason?: string;
  createdAt: Date;
};

export type StatusHistoryEntry = {
  status: string;
  timestamp: Date;
  note?: string;
};

const addressRaw = {
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  state: { type: String, required: true },
};

const itemRaw = {
  product: { type: MongooseSchema.Types.ObjectId, ref: 'Product', required: true },
  productVariant: { type: MongooseSchema.Types.ObjectId, ref: 'ProductVariant', default: null },
  productName: { type: String, required: true },
  productImage: { type: String, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
};

const refundEntryRaw = {
  transactionId: { type: String, required: true },
  amount: { type: Number, required: true },
  reason: { type: String },
  createdAt: { type: Date, default: Date.now },
};

const paymentRaw = {
  gateway: { type: String, required: true },
  transactionId: { type: String, default: '' },
  status: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  gatewayResponse: { type: Object, default: {} },
  refundedAmount: { type: Number, default: 0 },
  refundHistory: { type: [refundEntryRaw], default: [] },
};

const statusEntryRaw = {
  status: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note: { type: String },
};

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Order extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  user: string;

  @Prop({ required: true, unique: true })
  orderNumber: string;

  @Prop({ type: [itemRaw], required: true })
  items: OrderItem[];

  @Prop({ type: addressRaw, required: true })
  billingAddress: AddressInfo;

  @Prop({ type: addressRaw, required: true })
  shippingAddress: AddressInfo;

  @Prop({ type: paymentRaw, required: true })
  payment: PaymentInfo;

  @Prop({ type: String, enum: Object.values(OrderStatus), default: OrderStatus.PENDING })
  status: string;

  @Prop({ type: [statusEntryRaw], default: [] })
  statusHistory: StatusHistoryEntry[];

  @Prop({ required: true })
  subtotal: number;

  @Prop({ required: true })
  tax: number;

  @Prop({ required: true })
  shippingCost: number;

  @Prop({ required: true })
  total: number;

  @Prop({ type: String })
  notes?: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
