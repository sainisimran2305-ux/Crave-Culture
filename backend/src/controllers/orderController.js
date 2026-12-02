import crypto from 'crypto';
import mongoose from 'mongoose';
import { MenuItem } from '../models/MenuItem.js';
import { Order } from '../models/Order.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { env } from '../config/env.js';

const generateUniqueOrderCode = async () => {
  for (let i = 0; i < 8; i += 1) {
    const code = `CC-${Math.floor(100000 + Math.random() * 900000)}`;
    const exists = await Order.exists({ orderCode: code });
    if (!exists) return code;
  }
  return `CC-${Date.now().toString().slice(-6)}`;
};

export const getPaymentConfig = (_req, res) => {
  const razorpayConfigured = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
  res.json({
    razorpayEnabled: razorpayConfigured,
    razorpayKeyId: razorpayConfigured ? env.RAZORPAY_KEY_ID : null,
  });
};

export const createOrder = async (req, res, next) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail = '',
      fulfillmentType = 'pickup',
      deliveryAddress = '',
      paymentMethod = 'pay_at_cafe',
      items,
    } = req.body;

    if (!customerName || !String(customerName).trim()) {
      return res.status(400).json({ error: 'Full name is required' });
    }
    const cleanPhone = String(customerPhone || '').trim();
    if (!/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit phone number' });
    }
    if (!['pickup', 'delivery'].includes(fulfillmentType)) {
      return res.status(400).json({ error: 'Invalid fulfillment method' });
    }
    if (fulfillmentType === 'delivery' && !String(deliveryAddress || '').trim()) {
      return res.status(400).json({ error: 'Delivery address is required for local delivery' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Please add at least one dish to your order' });
    }

    // Authoritative server-side lookup for all items
    const resolvedItems = [];
    let subtotalInr = 0;

    for (const entry of items) {
      const qty = Number(entry.quantity || entry.qty || 0);
      if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
        return res.status(400).json({ error: 'Item quantity must be between 1 and 50' });
      }

      const identifier = entry.menuItemId || entry.id || entry.slug;
      let menuItem = null;
      if (identifier && mongoose.Types.ObjectId.isValid(identifier)) {
        menuItem = await MenuItem.findById(identifier);
      }
      if (!menuItem && (entry.slug || entry.id)) {
        menuItem = await MenuItem.findOne({ slug: String(entry.slug || entry.id).toLowerCase() });
      }
      if (!menuItem || !menuItem.isAvailable) {
        return res.status(400).json({
          error: `Dish "${entry.name || identifier}" is currently unavailable`,
        });
      }

      subtotalInr += menuItem.priceInr * qty;
      resolvedItems.push({
        menuItem: menuItem._id,
        slug: menuItem.slug,
        nameSnapshot: menuItem.name,
        unitPriceInr: menuItem.priceInr,
        quantity: qty,
        customisationNote: String(entry.customisationNote || '').trim(),
      });
    }

    const settings = await SiteSettings.findOne({ key: 'default' });
    const gstRate = settings?.gstRatePercent ?? 5;
    const taxInr = Math.round((subtotalInr * gstRate) / 100);
    const grandTotalInr = subtotalInr + taxInr;
    const orderCode = await generateUniqueOrderCode();

    const razorpayConfigured = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
    let razorpayOrder = null;
    let initialPaymentStatus = paymentMethod === 'upi' || paymentMethod === 'card' ? 'paid' : 'pending';

    if (paymentMethod === 'razorpay' && razorpayConfigured) {
      const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64');
      const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: grandTotalInr * 100,
          currency: 'INR',
          receipt: orderCode,
        }),
      });
      if (!rzpResponse.ok) {
        const errBody = await rzpResponse.text();
        throw new Error(`Razorpay order creation failed: ${errBody}`);
      }
      razorpayOrder = await rzpResponse.json();
      initialPaymentStatus = 'pending';
    }

    const order = await Order.create({
      orderCode,
      user: req.user ? req.user._id : null,
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      customerEmail: (customerEmail || req.user?.email || '').trim().toLowerCase(),
      fulfillmentType,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress.trim() : '',
      items: resolvedItems,
      subtotalInr,
      taxInr,
      grandTotalInr,
      paymentMethod,
      paymentStatus: initialPaymentStatus,
      orderStatus: 'preparing',
      razorpayOrderId: razorpayOrder?.id || null,
    });

    return res.status(201).json({
      order,
      razorpayOrder,
      razorpayKeyId: razorpayOrder ? env.RAZORPAY_KEY_ID : null,
    });
  } catch (err) {
    return next(err);
  }
};

export const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!env.RAZORPAY_KEY_SECRET) {
      return res.status(400).json({ error: 'Razorpay is not configured on this server' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Payment signature verification failed' });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus: 'paid', razorpayPaymentId: razorpay_payment_id },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.json({ order, verified: true });
  } catch (err) {
    return next(err);
  }
};

export const trackOrder = async (req, res, next) => {
  try {
    const code = String(req.params.orderCode || '').trim().toUpperCase();
    const order = await Order.findOne({ orderCode: code });
    if (!order) {
      return res.status(404).json({ error: `No order found with ID ${code}` });
    }

    return res.json({
      order: {
        orderCode: order.orderCode,
        customerName: order.customerName,
        fulfillmentType: order.fulfillmentType,
        items: order.items,
        subtotalInr: order.subtotalInr,
        taxInr: order.taxInr,
        grandTotalInr: order.grandTotalInr,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        createdAt: order.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [
        { user: req.user._id },
        ...(req.user.email ? [{ customerEmail: req.user.email }] : []),
      ],
    }).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { orderStatus: status } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body;
    const updates = {};

    if (orderStatus) {
      if (!['preparing', 'ready', 'completed', 'cancelled'].includes(orderStatus)) {
        return res.status(400).json({ error: 'Invalid order status' });
      }
      updates.orderStatus = orderStatus;
    }
    if (paymentStatus) {
      if (!['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
        return res.status(400).json({ error: 'Invalid payment status' });
      }
      updates.paymentStatus = paymentStatus;
    }

    const order = await Order.findByIdAndUpdate(id, updates, { new: true });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.json({ order });
  } catch (err) {
    return next(err);
  }
};
