import mongoose from 'mongoose';

const timelineEventSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
    actor: { type: String, default: 'SYSTEM' },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    sellerName: {
      type: String,
      required: true,
      trim: true,
    },
    sellerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    sellerUpi: {
      type: String,
      default: 'seller@okaxis',
      trim: true,
    },
    buyerName: {
      type: String,
      required: true,
      trim: true,
    },
    buyerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    buyerUpi: {
      type: String,
      default: 'buyer@okhdfcbank',
      trim: true,
    },
    deliveryAddress: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      default: 'Bengaluru',
    },
    itemTitle: {
      type: String,
      required: true,
    },
    itemDescription: {
      type: String,
      default: '',
    },
    itemCategory: {
      type: String,
      default: 'Clothing & Apparel',
    },
    itemPrice: {
      type: Number,
      required: true,
      min: 1,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
      default: 80,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    handoverCode: {
      type: String,
      required: true,
    },
    handoverCodeHash: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: [
        'CREATED',
        'ESCROW_LOCKED',
        'PICKED_UP',
        'OUT_FOR_DELIVERY',
        'DELIVERED_SETTLED',
        'REJECTED_AT_DOOR',
        'DISPUTED',
      ],
      default: 'CREATED',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'LIGHTNING', 'CARD', 'NONE'],
      default: 'NONE',
    },
    paymentRef: {
      type: String,
      default: null,
    },
    upiUtr: {
      type: String,
      default: null,
    },
    settlementUtr: {
      type: String,
      default: null,
    },
    holdInvoiceHash: {
      type: String,
      default: null,
    },
    courierName: {
      type: String,
      default: 'Express Local Rider',
    },
    courierPhone: {
      type: String,
      default: '+91 98765 43210',
    },
    courierUpi: {
      type: String,
      default: 'rider.ravi@okaxis',
      trim: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    disputeReason: {
      type: String,
      default: null,
    },
    timeline: [timelineEventSchema],
  },
  {
    timestamps: true,
  },
);

const Order = mongoose.model('Order', orderSchema);

export default Order;
