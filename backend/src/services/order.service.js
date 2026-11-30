import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Order from '../models/Order.js';
import { isDatabaseConnected } from '../config/db.js';
import { dispatchWhatsAppNotification } from './whatsapp.service.js';

// Local disk persistence for reliable development & demo (survives restarts)
const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'orders.json');

function ensureDataFile() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (e) {}
}

const inMemoryOrders = new Map();

function saveToDisk() {
  ensureDataFile();
  try {
    const list = Array.from(inMemoryOrders.values());
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (e) {}
}

function loadFromDisk() {
  ensureDataFile();
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const list = JSON.parse(raw);
      for (const item of list) {
        inMemoryOrders.set(item.orderId, item);
      }
    }
  } catch (e) {}
}

function generateOrderId() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let result = 'TD-';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateHandoverCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashHandoverCode(code) {
  return crypto.createHash('sha256').update(code.trim()).digest('hex');
}

// Seed a realistic sample order for instant demo convenience
const sampleOrder = {
  orderId: 'TD-94821',
  sellerName: 'Zehra Boutique (Instagram: @zehra.couture)',
  sellerPhone: '+91 98450 11223',
  sellerUpi: 'zehraboutique@okaxis',
  buyerName: 'Priya Sharma',
  buyerPhone: '+91 98765 88990',
  buyerUpi: 'priya@okhdfcbank',
  deliveryAddress: 'Flat 402, Skyline Residency, Indiranagar',
  city: 'Bengaluru',
  itemTitle: 'Embroidered Kashmiri Pashmina Shawl (Ivory)',
  itemDescription: 'Handcrafted authentic needlework Pashmina, gift packed.',
  itemCategory: 'Ethnic Apparel',
  itemPrice: 2400,
  deliveryFee: 100,
  totalAmount: 2500,
  currency: 'INR',
  handoverCode: '482910',
  handoverCodeHash: hashHandoverCode('482910'),
  status: 'ESCROW_LOCKED',
  paymentMethod: 'UPI',
  paymentRef: 'UPI-MANDATE-402891829401',
  upiUtr: '402891829401',
  settlementUtr: null,
  holdInvoiceHash: 'lnbc250000n1p3x0...',
  courierName: 'Ravi Kumar (Dunzo Partner #48)',
  courierPhone: '+91 91234 56780',
  courierUpi: 'rider.ravi@okaxis',
  attempts: 0,
  timeline: [
    {
      status: 'CREATED',
      timestamp: new Date(Date.now() - 3600000),
      note: 'Seller created payment & delivery escrow link on WhatsApp. Receiving UPI: zehraboutique@okaxis',
      actor: 'SELLER',
    },
    {
      status: 'ESCROW_LOCKED',
      timestamp: new Date(Date.now() - 1800000),
      note: 'Buyer (priya@okhdfcbank) locked ₹2,500 via UPI Pre-Auth Mandate (UTR: 402891829401). Secret Handover OTP issued to buyer.',
      actor: 'BUYER',
    },
  ],
  createdAt: new Date(Date.now() - 3600000),
  updatedAt: new Date(Date.now() - 1800000),
};
inMemoryOrders.set(sampleOrder.orderId, sampleOrder);
// Load all persisted orders from disk
loadFromDisk();

export async function createOrder(data) {
  const orderId = data.orderId || generateOrderId();
  const handoverCode = generateHandoverCode();
  const handoverCodeHash = hashHandoverCode(handoverCode);

  const itemPrice = Number(data.itemPrice);
  const deliveryFee = Number(data.deliveryFee ?? 80);
  const totalAmount = itemPrice + deliveryFee;

  const orderData = {
    orderId,
    sellerName: data.sellerName || 'Social Merchant',
    sellerPhone: data.sellerPhone || '',
    sellerUpi: data.sellerUpi || 'merchant@upi',
    buyerName: data.buyerName || 'Valued Customer',
    buyerPhone: data.buyerPhone || '',
    buyerUpi: data.buyerUpi || 'buyer@okhdfcbank',
    deliveryAddress: data.deliveryAddress || 'Pending Address',
    city: data.city || 'Bengaluru',
    itemTitle: data.itemTitle,
    itemDescription: data.itemDescription || '',
    itemCategory: data.itemCategory || 'General Merchandise',
    itemPrice,
    deliveryFee,
    totalAmount,
    currency: data.currency || 'INR',
    handoverCode,
    handoverCodeHash,
    status: 'CREATED',
    paymentMethod: 'NONE',
    paymentRef: null,
    upiUtr: null,
    settlementUtr: null,
    holdInvoiceHash: null,
    courierName: data.courierName || 'Local Express Rider',
    courierPhone: data.courierPhone || '+91 98765 00000',
    courierUpi: data.courierUpi || 'rider.ravi@okaxis',
    attempts: 0,
    rejectionReason: null,
    disputeReason: null,
    timeline: [
      {
        status: 'CREATED',
        timestamp: new Date(),
        note: `Escrow order created for ₹${totalAmount}. Shareable link generated.`,
        actor: 'SELLER',
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  if (isDatabaseConnected()) {
    try {
      const created = await Order.create(orderData);
      const obj = created.toObject();
      dispatchWhatsAppNotification('CREATED', obj);
      return obj;
    } catch (err) {
      console.warn('[orderService] DB create failed, using memory store:', err.message);
    }
  }

  inMemoryOrders.set(orderId, orderData);
  saveToDisk();
  dispatchWhatsAppNotification('CREATED', orderData);
  return orderData;
}

export async function getOrderById(orderId) {
  if (isDatabaseConnected()) {
    try {
      const order = await Order.findOne({ orderId });
      if (order) return order.toObject();
    } catch (err) {
      console.warn('[orderService] DB query failed, falling back to memory store:', err.message);
    }
  }

  return inMemoryOrders.get(orderId) || null;
}

export async function getAllOrders(filter = {}) {
  if (isDatabaseConnected()) {
    try {
      const orders = await Order.find(filter).sort({ createdAt: -1 });
      return orders.map((o) => o.toObject());
    } catch (err) {
      console.warn('[orderService] DB list failed, falling back to memory store:', err.message);
    }
  }

  return Array.from(inMemoryOrders.values()).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );
}

export async function lockEscrow(orderId, { paymentMethod = 'UPI', paymentRef = null, buyerUpi = null }) {
  const order = await getOrderById(orderId);
  if (!order) throw new Error('Order not found.');

  if (order.status !== 'CREATED') {
    throw new Error(`Cannot lock escrow on order with status: ${order.status}`);
  }

  const upiUtr = `4${Math.floor(10000000000 + Math.random() * 90000000000)}`;
  const generatedRef = paymentRef || `UPI-MANDATE-${upiUtr}`;
  const actualBuyerUpi = buyerUpi || order.buyerUpi || 'buyer@okhdfcbank';

  const updates = {
    status: 'ESCROW_LOCKED',
    paymentMethod,
    paymentRef: generatedRef,
    buyerUpi: actualBuyerUpi,
    upiUtr,
    holdInvoiceHash: `ln_hold_${crypto.randomBytes(8).toString('hex')}`,
    updatedAt: new Date(),
  };

  const timelineEvent = {
    status: 'ESCROW_LOCKED',
    timestamp: new Date(),
    note: `Funds (₹${order.totalAmount}) pre-authorized via ${paymentMethod} (Lien UTR: ${upiUtr}) from ${actualBuyerUpi}. Locked in Escrow Vault. Secret handover OTP issued to buyer.`,
    actor: 'BUYER',
  };

  return await updateOrderState(orderId, updates, timelineEvent);
}

export async function markPickedUp(orderId, courierInfo = {}) {
  const order = await getOrderById(orderId);
  if (!order) throw new Error('Order not found.');

  if (order.status !== 'ESCROW_LOCKED') {
    throw new Error(`Order must be ESCROW_LOCKED before pickup. Current status: ${order.status}`);
  }

  const updates = {
    status: 'PICKED_UP',
    courierName: courierInfo.courierName || order.courierName,
    courierPhone: courierInfo.courierPhone || order.courierPhone,
    updatedAt: new Date(),
  };

  const timelineEvent = {
    status: 'PICKED_UP',
    timestamp: new Date(),
    note: `Parcel picked up from merchant by rider ${updates.courierName}. Courier payout (₹${order.deliveryFee}) guaranteed in escrow.`,
    actor: 'COURIER',
  };

  return await updateOrderState(orderId, updates, timelineEvent);
}

export async function markOutForDelivery(orderId) {
  const order = await getOrderById(orderId);
  if (!order) throw new Error('Order not found.');

  if (order.status !== 'PICKED_UP') {
    throw new Error(`Order must be PICKED_UP before going out for delivery. Status: ${order.status}`);
  }

  const updates = {
    status: 'OUT_FOR_DELIVERY',
    updatedAt: new Date(),
  };

  const timelineEvent = {
    status: 'OUT_FOR_DELIVERY',
    timestamp: new Date(),
    note: 'Courier has arrived at buyer doorstep. Awaiting buyer inspection and OTP.',
    actor: 'COURIER',
  };

  return await updateOrderState(orderId, updates, timelineEvent);
}

export async function verifyHandoverCode(orderId, inputCode) {
  const order = await getOrderById(orderId);
  if (!order) throw new Error('Order not found.');

  if (order.status !== 'PICKED_UP' && order.status !== 'OUT_FOR_DELIVERY') {
    throw new Error(`Order not ready for handover. Current status: ${order.status}`);
  }

  const cleanCode = (inputCode || '').toString().trim();
  const inputHash = hashHandoverCode(cleanCode);

  if (inputHash !== order.handoverCodeHash) {
    const attempts = (order.attempts || 0) + 1;
    if (attempts >= 5) {
      const disputeUpdates = {
        status: 'DISPUTED',
        attempts,
        disputeReason: 'Exceeded 5 incorrect handover OTP attempts. Locked for arbiter review.',
        updatedAt: new Date(),
      };
      const disputeEvent = {
        status: 'DISPUTED',
        timestamp: new Date(),
        note: 'Order locked after 5 failed code attempts. Escrow frozen.',
        actor: 'SYSTEM',
      };
      await updateOrderState(orderId, disputeUpdates, disputeEvent);
      throw new Error('5 failed attempts. Escrow locked for security dispute.');
    }

    await updateOrderState(
      orderId,
      { attempts, updatedAt: new Date() },
      {
        status: order.status,
        timestamp: new Date(),
        note: `Invalid code entered (Attempt ${attempts}/5).`,
        actor: 'COURIER',
      },
    );
    throw new Error(`Invalid 6-digit code. ${5 - attempts} attempts remaining.`);
  }

  // Handover Code matched! Settle escrow
  const settlementUtr = `4${Math.floor(10000000000 + Math.random() * 90000000000)}`;
  const updates = {
    status: 'DELIVERED_SETTLED',
    attempts: 0,
    settlementUtr,
    updatedAt: new Date(),
  };

  const timelineEvent = {
    status: 'DELIVERED_SETTLED',
    timestamp: new Date(),
    note: `Handover verified with OTP! Instant UPI Settlement Executed: ₹${order.itemPrice} transferred to Seller (${order.sellerUpi}) [UTR: ${settlementUtr}], ₹${order.deliveryFee} transferred to Courier (${order.courierUpi || 'rider.ravi@okaxis'}) [UTR: ${settlementUtr}-R].`,
    actor: 'SYSTEM',
  };

  return await updateOrderState(orderId, updates, timelineEvent);
}

export async function rejectAtDoor(orderId, reason = 'Buyer rejected parcel upon doorstep inspection') {
  const order = await getOrderById(orderId);
  if (!order) throw new Error('Order not found.');

  if (order.status !== 'PICKED_UP' && order.status !== 'OUT_FOR_DELIVERY') {
    throw new Error(`Cannot reject parcel at status: ${order.status}`);
  }

  const refundUtr = `4${Math.floor(10000000000 + Math.random() * 90000000000)}`;
  const updates = {
    status: 'REJECTED_AT_DOOR',
    rejectionReason: reason,
    settlementUtr: refundUtr,
    updatedAt: new Date(),
  };

  const timelineEvent = {
    status: 'REJECTED_AT_DOOR',
    timestamp: new Date(),
    note: `Doorstep Rejection Handled: ₹${order.deliveryFee} paid to Courier (${order.courierUpi || 'rider.ravi@okaxis'}), item price ₹${order.itemPrice} refunded to Buyer (${order.buyerUpi || 'buyer@upi'}) [UTR: ${refundUtr}].`,
    actor: 'BUYER',
  };

  return await updateOrderState(orderId, updates, timelineEvent);
}

export async function raiseDispute(orderId, reason) {
  const order = await getOrderById(orderId);
  if (!order) throw new Error('Order not found.');

  const updates = {
    status: 'DISPUTED',
    disputeReason: reason || 'Dispute flagged by participant',
    updatedAt: new Date(),
  };

  const timelineEvent = {
    status: 'DISPUTED',
    timestamp: new Date(),
    note: `Dispute opened: "${reason || 'Under review'}". Escrow held.`,
    actor: 'BUYER',
  };

  return await updateOrderState(orderId, updates, timelineEvent);
}

async function updateOrderState(orderId, updates, timelineEvent) {
  if (isDatabaseConnected()) {
    try {
      const order = await Order.findOne({ orderId });
      if (order) {
        Object.assign(order, updates);
        if (timelineEvent) {
          order.timeline.push(timelineEvent);
        }
        await order.save();
        const obj = order.toObject();
        if (updates.status) {
          dispatchWhatsAppNotification(updates.status, obj);
        }
        return obj;
      }
    } catch (err) {
      console.warn('[orderService] DB update failed, using memory store:', err.message);
    }
  }

  const order = inMemoryOrders.get(orderId);
  if (order) {
    Object.assign(order, updates);
    if (timelineEvent) {
      order.timeline.push(timelineEvent);
    }
    inMemoryOrders.set(orderId, order);
    saveToDisk();
    if (updates.status) {
      dispatchWhatsAppNotification(updates.status, order);
    }
    return order;
  }

  throw new Error('Order not found for update.');
}

export async function getEscrowStats() {
  const orders = await getAllOrders();
  const totalOrders = orders.length;
  const lockedEscrowOrders = orders.filter((o) =>
    ['ESCROW_LOCKED', 'PICKED_UP', 'OUT_FOR_DELIVERY'].includes(o.status),
  );
  const settledOrders = orders.filter((o) => o.status === 'DELIVERED_SETTLED');
  const rejectedOrders = orders.filter((o) => o.status === 'REJECTED_AT_DOOR');

  const totalVolumeEscrowed = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const activeVolumeInEscrow = lockedEscrowOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const courierEarningsProtected = orders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);

  return {
    totalOrders,
    activeEscrowOrders: lockedEscrowOrders.length,
    activeVolumeInEscrow,
    settledOrders: settledOrders.length,
    rejectedOrders: rejectedOrders.length,
    totalVolumeEscrowed,
    courierEarningsProtected,
    rtoLossesPrevented: rejectedOrders.length * 150, // avg return logistics cost saved
  };
}
