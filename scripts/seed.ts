import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserSchema } from '../apps/user-api/src/user/schemas/user.schema';
import { Product, ProductSchema } from '../libs/lib/src/product/schemas/product.schema';
import { ProductSize, ProductSizeSchema } from '../libs/lib/src/product-variant/schemas/product-size.schema';
import { ProductVariant, ProductVariantSchema } from '../libs/lib/src/product-variant/schemas/product-variant.schema';
import { Address, AddressSchema } from '../apps/user-api/src/address/schemas/address.schema';
import { Order, OrderSchema } from '../libs/lib/src/order/schemas/order.schema';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/srs_candle';

function obj(t: any) { return t as any; }

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('Connected.\n');

  const UserModel = mongoose.model(User.name, UserSchema);
  const ProductModel = mongoose.model(Product.name, ProductSchema);
  const ProductSizeModel = mongoose.model(ProductSize.name, ProductSizeSchema);
  const ProductVariantModel = mongoose.model(ProductVariant.name, ProductVariantSchema);
  const AddressModel = mongoose.model(Address.name, AddressSchema);
  const OrderModel = mongoose.model(Order.name, OrderSchema);

  console.log('Clearing existing data...');
  await Promise.all([
    UserModel.deleteMany({}),
    ProductModel.deleteMany({}),
    ProductSizeModel.deleteMany({}),
    ProductVariantModel.deleteMany({}),
    AddressModel.deleteMany({}),
    OrderModel.deleteMany({}),
  ]);
  console.log('All collections cleared.\n');

  // ──────────────────────────────────────────────
  // 1. USERS
  // ──────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('password123', 10);
  const adminUser = await new UserModel(obj({ name: 'Admin User', email: 'admin@srs.com', username: 'admin', password: hashedPassword, role: 'admin' })).save();
  const regularUser = await new UserModel(obj({ name: 'John Doe', email: 'john@example.com', username: 'johndoe', password: hashedPassword, role: 'user' })).save();
  console.log(`Users: ${adminUser.email} (admin), ${regularUser.email} (user)`);

  // ──────────────────────────────────────────────
  // 2. PRODUCT SIZES
  // ──────────────────────────────────────────────
  const sizeS = await new ProductSizeModel(obj({ name: 'Small', abbreviation: 'S' })).save();
  const sizeM = await new ProductSizeModel(obj({ name: 'Medium', abbreviation: 'M' })).save();
  const sizeL = await new ProductSizeModel(obj({ name: 'Large', abbreviation: 'L' })).save();
  const sizeXL = await new ProductSizeModel(obj({ name: 'X-Large', abbreviation: 'XL' })).save();
  console.log(`Product sizes: ${sizeS.name}, ${sizeM.name}, ${sizeL.name}, ${sizeXL.name}`);

  // ──────────────────────────────────────────────
  // 3. PRODUCTS (some with variants, some without)
  // ──────────────────────────────────────────────
  const vanilla = await new ProductModel(obj({ name: 'Vanilla Scented Candle', coverImage: 'https://picsum.photos/seed/vanilla/400/400', price: 29.99, description: 'Warm vanilla fragrance soy candle', quantity: 100 })).save();
  const lavender = await new ProductModel(obj({ name: 'Lavender Candle', coverImage: 'https://picsum.photos/seed/lavender/400/400', price: 27.99, description: 'Calming lavender aromatherapy candle', quantity: 80 })).save();
  const rose = await new ProductModel(obj({ name: 'Rose Petal Candle', coverImage: 'https://picsum.photos/seed/rose/400/400', price: 31.99, description: 'Romantic rose scented candle', quantity: 60 })).save();
  const tealight = await new ProductModel(obj({ name: 'Unscented Tealight', coverImage: 'https://picsum.photos/seed/tealight/400/400', price: 5.99, description: 'Unscented tealight candles, pack of 10', quantity: 500 })).save();
  const giftSet = await new ProductModel(obj({ name: 'Candle Gift Set', coverImage: 'https://picsum.photos/seed/giftset/400/400', price: 49.99, description: 'Assorted gift set with 3 mini candles', quantity: 30 })).save();
  console.log(`Products: ${vanilla.name}, ${lavender.name}, ${rose.name}, ${tealight.name}, ${giftSet.name}`);

  // ──────────────────────────────────────────────
  // 4. PRODUCT VARIANTS (8 variants across 3 products)
  // ──────────────────────────────────────────────
  const vanillaS = await new ProductVariantModel(obj({ product: vanilla._id, productSize: sizeS._id, quantity: 50, price: 24.99 })).save();
  const vanillaM = await new ProductVariantModel(obj({ product: vanilla._id, productSize: sizeM._id, quantity: 40, price: 29.99 })).save();
  const vanillaL = await new ProductVariantModel(obj({ product: vanilla._id, productSize: sizeL._id, quantity: 30, price: 34.99 })).save();
  const lavS = await new ProductVariantModel(obj({ product: lavender._id, productSize: sizeS._id, quantity: 40, price: 22.99 })).save();
  const lavM = await new ProductVariantModel(obj({ product: lavender._id, productSize: sizeM._id, quantity: 30, price: 27.99 })).save();
  const lavL = await new ProductVariantModel(obj({ product: lavender._id, productSize: sizeL._id, quantity: 20, price: 32.99 })).save();
  const roseS = await new ProductVariantModel(obj({ product: rose._id, productSize: sizeS._id, quantity: 30, price: 26.99 })).save();
  const roseM = await new ProductVariantModel(obj({ product: rose._id, productSize: sizeM._id, quantity: 25, price: 31.99 })).save();
  console.log('Product variants: 8 total');

  // ──────────────────────────────────────────────
  // 5. ADDRESSES
  // ──────────────────────────────────────────────
  await new AddressModel(obj({ user: regularUser._id, name: 'Home', email: 'john@example.com', phone: '+1 555-111-2222', address: '123 Main St', state: 'California', isDefault: true })).save();
  await new AddressModel(obj({ user: regularUser._id, name: 'Office', email: 'john@work.com', phone: '+1 555-333-4444', address: '456 Oak Ave', state: 'New York', isDefault: false })).save();
  console.log(`Addresses: 2 for ${regularUser.email}`);

  // ──────────────────────────────────────────────
  // Helpers
  // ──────────────────────────────────────────────
  function item(product: any, variant: any | null, quantity: number) {
    const unitPrice = variant ? variant.price : product.price;
    return {
      product: product._id.toString(),
      productVariant: variant ? variant._id.toString() : null,
      productName: product.name,
      productImage: product.coverImage,
      quantity,
      unitPrice,
      totalPrice: Math.round(unitPrice * quantity * 100) / 100,
    };
  }

  function addr(name = 'John Doe', email = 'john@example.com', phone = '+1 555-111-2222', address = '123 Main St', state = 'California') {
    return { name, email, phone, address, state };
  }

  function calc(items: { totalPrice: number }[]) {
    const subtotal = Math.round(items.reduce((s, i) => s + i.totalPrice, 0) * 100) / 100;
    const tax = Math.round(subtotal * 0.1 * 100) / 100;
    const shippingCost = subtotal > 50 ? 0 : 9.99;
    const total = Math.round((subtotal + tax + shippingCost) * 100) / 100;
    return { subtotal, tax, shippingCost, total };
  }

  const billing = addr();
  const shipping = addr('John Doe', 'john@example.com', '+1 555-111-2222', '789 Pine Rd', 'California');

  // ──────────────────────────────────────────────
  // 6. ORDERS
  // ──────────────────────────────────────────────

  // Order 1 — confirmed, variant-only, stripe
  const items1 = [item(vanilla, vanillaM, 2), item(lavender, lavS, 1)];
  const fin1 = calc(items1);
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240604-A1B2C',
    items: items1, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'stripe', transactionId: 'stripe_123456789_a1b2c', status: 'completed', amount: fin1.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: 0, refundHistory: [] },
    status: 'confirmed',
    statusHistory: [{ status: 'confirmed', timestamp: new Date(), note: 'Payment successful' }],
    ...fin1,
  })).save();
  console.log('Order 1: ORD-240604-A1B2C — confirmed (variant-only, stripe)');

  // Order 2 — delivered, non-variant only, mastercard
  const items2 = [item(tealight, null, 10), item(giftSet, null, 1)];
  const fin2 = calc(items2);
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240603-D4E5F',
    items: items2, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'mastercard', transactionId: 'mc_123456789_d4e5f', status: 'completed', amount: fin2.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: 0, refundHistory: [] },
    status: 'delivered',
    statusHistory: [
      { status: 'confirmed', timestamp: new Date(Date.now() - 86400000 * 7), note: 'Payment successful' },
      { status: 'processing', timestamp: new Date(Date.now() - 86400000 * 6), note: 'Preparing order' },
      { status: 'shipped', timestamp: new Date(Date.now() - 86400000 * 5), note: 'Package handed to courier' },
      { status: 'delivered', timestamp: new Date(Date.now() - 86400000 * 2), note: 'Package delivered' },
    ],
    ...fin2,
  })).save();
  console.log('Order 2: ORD-240603-D4E5F — delivered (non-variant, mastercard)');

  // Order 3 — processing, mixed items, visacard
  const items3 = [item(vanilla, vanillaL, 1), item(tealight, null, 5)];
  const fin3 = calc(items3);
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240602-G7H8I',
    items: items3, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'visacard', transactionId: 'visa_123456789_g7h8i', status: 'completed', amount: fin3.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: 0, refundHistory: [] },
    status: 'processing',
    statusHistory: [
      { status: 'confirmed', timestamp: new Date(Date.now() - 86400000 * 3), note: 'Payment successful' },
      { status: 'processing', timestamp: new Date(Date.now() - 86400000 * 2), note: 'Preparing order' },
    ],
    ...fin3,
  })).save();
  console.log('Order 3: ORD-240602-G7H8I — processing (mixed items, visacard)');

  // Order 4 — cancelled (with auto-refund), stripe
  const items4 = [item(rose, roseS, 1)];
  const fin4 = calc(items4);
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240601-J9K0L',
    items: items4, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'stripe', transactionId: 'stripe_123456789_j9k0l', status: 'refunded', amount: fin4.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: fin4.total, refundHistory: [{ transactionId: 'stripe_refund_123456789', amount: fin4.total, reason: 'Cancelled by customer', createdAt: new Date(Date.now() - 86400000) }] },
    status: 'cancelled',
    statusHistory: [
      { status: 'confirmed', timestamp: new Date(Date.now() - 86400000 * 2), note: 'Payment successful' },
      { status: 'cancelled', timestamp: new Date(Date.now() - 86400000), note: 'Cancelled by customer — refunded' },
    ],
    ...fin4,
  })).save();
  console.log('Order 4: ORD-240601-J9K0L — cancelled (refunded, stripe)');

  // Order 5 — failed payment, mastercard
  const items5 = [item(lavender, lavL, 1)];
  const fin5 = calc(items5);
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240530-M1N2O',
    items: items5, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'mastercard', transactionId: '', status: 'failed', amount: fin5.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: 0, refundHistory: [] },
    status: 'failed',
    statusHistory: [{ status: 'failed', timestamp: new Date(Date.now() - 86400000 * 4), note: 'Payment failed — Insufficient funds' }],
    ...fin5,
  })).save();
  console.log('Order 5: ORD-240530-M1N2O — failed (mastercard declined)');

  // Order 6 — fully refunded, visacard
  const items6 = [item(vanilla, vanillaS, 3), item(rose, roseM, 1)];
  const fin6 = calc(items6);
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240528-P3Q4R',
    items: items6, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'visacard', transactionId: 'visa_123456789_p3q4r', status: 'refunded', amount: fin6.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: fin6.total, refundHistory: [{ transactionId: 'visa_refund_123456789', amount: fin6.total, reason: 'Customer requested full refund', createdAt: new Date(Date.now() - 86400000 * 5) }] },
    status: 'refunded',
    statusHistory: [
      { status: 'confirmed', timestamp: new Date(Date.now() - 86400000 * 10), note: 'Payment successful' },
      { status: 'refunded', timestamp: new Date(Date.now() - 86400000 * 5), note: 'Full refund processed by admin' },
    ],
    ...fin6,
  })).save();
  console.log('Order 6: ORD-240528-P3Q4R — refunded (full refund, visacard)');

  // Order 7 — pending payment, stripe
  const items7 = [item(giftSet, null, 2)];
  const fin7 = calc(items7);
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240604-S5T6U',
    items: items7, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'stripe', transactionId: '', status: 'pending', amount: fin7.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: 0, refundHistory: [] },
    status: 'pending',
    statusHistory: [{ status: 'pending', timestamp: new Date(), note: 'Awaiting payment confirmation' }],
    ...fin7,
  })).save();
  console.log('Order 7: ORD-240604-S5T6U — pending (stripe, unpaid)');

  // Order 8 — shipped, mastercard
  const items8 = [item(lavender, lavM, 1), item(lavender, lavL, 1), item(giftSet, null, 1)];
  const fin8 = calc(items8);
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240601-V7W8X',
    items: items8, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'mastercard', transactionId: 'mc_123456789_v7w8x', status: 'completed', amount: fin8.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: 0, refundHistory: [] },
    status: 'shipped',
    statusHistory: [
      { status: 'confirmed', timestamp: new Date(Date.now() - 86400000 * 5), note: 'Payment successful' },
      { status: 'processing', timestamp: new Date(Date.now() - 86400000 * 4), note: 'Preparing order' },
      { status: 'shipped', timestamp: new Date(Date.now() - 86400000 * 2), note: 'Package handed to courier' },
    ],
    ...fin8,
  })).save();
  console.log('Order 8: ORD-240601-V7W8X — shipped (in-transit, mastercard)');

  // Order 9 — partially refunded, stripe
  const items9 = [item(vanilla, vanillaM, 2), item(rose, roseS, 2)];
  const fin9 = calc(items9);
  const partialRefundAmount = 20;
  await new OrderModel(obj({
    user: regularUser._id, orderNumber: 'ORD-240529-Y9Z0A',
    items: items9, billingAddress: billing, shippingAddress: shipping,
    payment: { gateway: 'stripe', transactionId: 'stripe_123456789_y9z0a', status: 'partially_refunded', amount: fin9.total, currency: 'USD', gatewayResponse: {} as Record<string, unknown>, refundedAmount: partialRefundAmount, refundHistory: [{ transactionId: 'stripe_refund_123456789', amount: partialRefundAmount, reason: 'Customer complained about scent', createdAt: new Date(Date.now() - 86400000 * 3) }] },
    status: 'confirmed',
    statusHistory: [
      { status: 'confirmed', timestamp: new Date(Date.now() - 86400000 * 7), note: 'Payment successful' },
      { status: 'confirmed', timestamp: new Date(Date.now() - 86400000 * 3), note: `Partial refund of $${partialRefundAmount} processed` },
    ],
    ...fin9,
  })).save();
  console.log('Order 9: ORD-240529-Y9Z0A — partially_refunded (confirmed, stripe)');

  // ──────────────────────────────────────────────
  // SUMMARY
  // ──────────────────────────────────────────────
  console.log('\n═══════════════════════════════════════');
  console.log('  SEED COMPLETE');
  console.log('═══════════════════════════════════════');
  console.log(`  Users:            ${await UserModel.countDocuments()}`);
  console.log(`  Product Sizes:    ${await ProductSizeModel.countDocuments()}`);
  console.log(`  Products:         ${await ProductModel.countDocuments()}`);
  console.log(`  Product Variants: ${await ProductVariantModel.countDocuments()}`);
  console.log(`  Addresses:        ${await AddressModel.countDocuments()}`);
  console.log(`  Orders:           ${await OrderModel.countDocuments()}`);
  console.log('───────────────────────────────────────');
  console.log('  Order statuses:');
  const statuses = await OrderModel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
  for (const s of statuses) console.log(`    ${s._id}: ${s.count}`);
  console.log('───────────────────────────────────────');
  console.log('  Payment gateways:');
  const gateways = await OrderModel.aggregate([{ $group: { _id: '$payment.gateway', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
  for (const g of gateways) console.log(`    ${g._id}: ${g.count}`);
  console.log('═══════════════════════════════════════\n');

  await mongoose.disconnect();
  console.log('Disconnected. Done.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
