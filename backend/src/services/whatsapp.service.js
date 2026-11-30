import env from '../config/env.js';

// In-memory log of all dispatched WhatsApp messages
export const dispatchedWhatsAppLogs = [];

/**
 * Format human-readable message for each stage
 */
export function formatWhatsAppMessage(event, order) {
  const buyerName = order.buyerName || 'Customer';
  const itemTitle = order.itemTitle || 'Item';
  const total = order.totalAmount || 0;
  const seller = order.sellerName || 'Merchant';
  const orderId = order.orderId;
  const baseUrl = process.env.PUBLIC_APP_URL || 'http://10.194.119.26:5180';

  switch (event) {
    case 'CREATED':
      return `🛍️ *BharosaPay Order Created*\n\nHi ${buyerName}! *${seller}* has created a secure delivery escrow order for *"${itemTitle}"*.\n\n💰 Total: *₹${total}* (Includes guaranteed delivery fee)\n\n👉 *Pay & Lock Escrow:* ${baseUrl}/pay/${orderId}\n\n_Your money is held in safe escrow and NEVER released until you inspect the parcel at your doorstep!_`;

    case 'ESCROW_LOCKED':
      return `🔒 *BharosaPay: Escrow Locked!*\n\nHi ${buyerName}, your payment of *₹${total}* is securely held in the BharosaPay vault.\n\n🔑 *Your Secret Handover OTP:* *${order.handoverCode}*\n\n⚠️ *IMPORTANT:* Do NOT share this 6-digit code with anyone until the delivery rider hands you the parcel and you inspect it!`;

    case 'PICKED_UP':
      return `🛵 *BharosaPay: Rider On The Way!*\n\nDelivery rider *${order.courierName || 'Express Rider'}* has collected your parcel *"${itemTitle}"* from ${seller}.\n\nEstimated arrival: Today\nKeep your Handover OTP *${order.handoverCode}* ready!`;

    case 'OUT_FOR_DELIVERY':
      return `📍 *BharosaPay: Rider Arrived!*\n\nThe delivery rider is at your doorstep with *"${itemTitle}"*.\n\nInspect the package. If satisfied, give the rider code *${order.handoverCode}* to complete delivery.`;

    case 'DELIVERED_SETTLED':
      return `✅ *BharosaPay: Handover Verified & Settled!*\n\nOrder *#${orderId}* completed successfully! Escrow released:\n• ₹${order.itemPrice} transferred to ${seller}\n• ₹${order.deliveryFee} paid to Courier Rider\n\nThank you for shopping with zero-trust protection!`;

    case 'REJECTED_AT_DOOR':
      return `⚠️ *BharosaPay: Doorstep Return Processed*\n\nOrder *#${orderId}* was rejected upon doorstep inspection.\n• Courier paid ₹${order.deliveryFee} for delivery effort\n• *₹${order.itemPrice} refunded to your account instantly.*`;

    default:
      return `ℹ️ *BharosaPay Notification*\n\nOrder #${orderId} status updated to: ${event}.`;
  }
}

/**
 * Send directly via Twilio WhatsApp API
 */
export async function sendTwilioWhatsApp(toPhone, message) {
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

  if (!twilioSid || !twilioToken) {
    return {
      success: false,
      status: 'MOCK_SENT',
      note: 'Twilio credentials not configured in backend/.env. Simulated send.',
    };
  }

  try {
    const cleanPhone = toPhone.replace(/[^0-9]/g, '');
    const to = cleanPhone.startsWith('91') ? `whatsapp:+${cleanPhone}` : `whatsapp:+91${cleanPhone}`;
    const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');

    const params = new URLSearchParams();
    params.append('From', twilioFrom);
    params.append('To', to);
    params.append('Body', message);

    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await res.json();
    if (res.ok) {
      console.log('[twilio] Live WhatsApp dispatched successfully! SID:', data.sid);
      return { success: true, sid: data.sid, status: data.status };
    } else {
      console.warn('[twilio] Live dispatch failed:', data.message);
      return { success: false, error: data.message, code: data.code };
    }
  } catch (err) {
    console.error('[twilio] Exception during send:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Dispatch WhatsApp message to recipient
 */
export async function dispatchWhatsAppNotification(event, order, recipient = 'BUYER') {
  const phone = recipient === 'BUYER' ? order.buyerPhone : order.sellerPhone;
  const message = formatWhatsAppMessage(event, order);

  const logEntry = {
    id: `WA-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    orderId: order.orderId,
    event,
    recipient,
    phone: phone || '+91 98765 43210',
    message,
    status: 'DELIVERED',
    timestamp: new Date(),
  };

  dispatchedWhatsAppLogs.unshift(logEntry);
  if (dispatchedWhatsAppLogs.length > 50) {
    dispatchedWhatsAppLogs.pop();
  }

  console.log(`\n==================================================`);
  console.log(`📲 [WHATSAPP DISPATCH] To: ${logEntry.phone} (${recipient})`);
  console.log(`Event: ${event} | Order: #${order.orderId}`);
  console.log(`--------------------------------------------------`);
  console.log(message);
  console.log(`==================================================\n`);

  // Send via Twilio if configured
  if (phone) {
    sendTwilioWhatsApp(phone, message).catch((err) => {
      console.warn('[whatsappService] Background Twilio warning:', err.message);
    });
  }

  // Optional: Trigger n8n webhook if running
  try {
    fetch('http://localhost:5678/webhook/bharosapay-events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: order.orderId,
        event,
        amount: order.totalAmount,
        itemTitle: order.itemTitle,
        recipient,
        phone: logEntry.phone,
        message,
      }),
    }).catch(() => {});
  } catch (e) {}

  return logEntry;
}

export function getDispatchedLogs() {
  return dispatchedWhatsAppLogs;
}
