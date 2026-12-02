import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    slug: { type: String, required: true },
    nameSnapshot: { type: String, required: true },
    unitPriceInr: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    customisationNote: { type: String, default: '' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true, default: '' },
    fulfillmentType: { type: String, enum: ['pickup', 'delivery'], required: true, default: 'pickup' },
    deliveryAddress: { type: String, trim: true, default: '' },
    items: { type: [orderItemSchema], required: true, validate: [(v) => v.length > 0, 'Order must contain at least one item'] },
    subtotalInr: { type: Number, required: true, min: 0 },
    taxInr: { type: Number, required: true, min: 0 },
    grandTotalInr: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['upi', 'card', 'pay_at_cafe', 'razorpay'], default: 'pay_at_cafe' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
    orderStatus: { type: String, enum: ['preparing', 'ready', 'completed', 'cancelled'], default: 'preparing' },
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ customerPhone: 1 });

export const Order = mongoose.model('Order', orderSchema);
