import * as orderService from '../services/order.service.js';
import { getDispatchedLogs, sendTwilioWhatsApp } from '../services/whatsapp.service.js';
import { sendSuccess } from '../utils/response.js';
import { ApiError } from '../utils/ApiError.js';

export async function createOrder(req, res, next) {
  try {
    const { itemTitle, itemPrice } = req.body;
    if (!itemTitle || !itemPrice) {
      throw ApiError.badRequest('itemTitle and itemPrice are required.');
    }

    const order = await orderService.createOrder(req.body);
    return sendSuccess(res, 201, 'Escrow order created successfully.', { order });
  } catch (error) {
    next(error);
  }
}

export async function getOrder(req, res, next) {
  try {
    const { orderId } = req.params;
    const order = await orderService.getOrderById(orderId);

    if (!order) {
      throw ApiError.notFound(`Order ${orderId} not found.`);
    }

    return sendSuccess(res, 200, 'Order retrieved successfully.', { order });
  } catch (error) {
    next(error);
  }
}

export async function listOrders(req, res, next) {
  try {
    const orders = await orderService.getAllOrders();
    const stats = await orderService.getEscrowStats();

    return sendSuccess(res, 200, 'Orders retrieved successfully.', { orders, stats });
  } catch (error) {
    next(error);
  }
}

export async function lockEscrow(req, res, next) {
  try {
    const { orderId } = req.params;
    const { paymentMethod, paymentRef, buyerUpi } = req.body;

    const updated = await orderService.lockEscrow(orderId, { paymentMethod, paymentRef, buyerUpi });
    return sendSuccess(res, 200, 'Funds locked into escrow successfully.', { order: updated });
  } catch (error) {
    next(ApiError.badRequest(error.message));
  }
}

export async function markPickup(req, res, next) {
  try {
    const { orderId } = req.params;
    const { courierName, courierPhone } = req.body;

    const updated = await orderService.markPickedUp(orderId, { courierName, courierPhone });
    return sendSuccess(res, 200, 'Order marked as picked up by courier.', { order: updated });
  } catch (error) {
    next(ApiError.badRequest(error.message));
  }
}

export async function markOutForDelivery(req, res, next) {
  try {
    const { orderId } = req.params;
    const updated = await orderService.markOutForDelivery(orderId);
    return sendSuccess(res, 200, 'Order marked as out for delivery at doorstep.', { order: updated });
  } catch (error) {
    next(ApiError.badRequest(error.message));
  }
}

export async function verifyHandover(req, res, next) {
  try {
    const { orderId } = req.params;
    const { code } = req.body;

    if (!code) {
      throw ApiError.badRequest('Handover 6-digit code is required.');
    }

    const updated = await orderService.verifyHandoverCode(orderId, code);
    return sendSuccess(res, 200, 'Handover verified! Escrow settled to seller and courier.', {
      order: updated,
    });
  } catch (error) {
    next(ApiError.badRequest(error.message));
  }
}

export async function rejectAtDoor(req, res, next) {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;

    const updated = await orderService.rejectAtDoor(orderId, reason);
    return sendSuccess(res, 200, 'Doorstep rejection recorded. Escrow split and refund processed.', {
      order: updated,
    });
  } catch (error) {
    next(ApiError.badRequest(error.message));
  }
}

export async function raiseDispute(req, res, next) {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;

    const updated = await orderService.raiseDispute(orderId, reason);
    return sendSuccess(res, 200, 'Dispute raised. Order escrow frozen for arbiter review.', {
      order: updated,
    });
  } catch (error) {
    next(ApiError.badRequest(error.message));
  }
}

export async function testTwilioWhatsApp(req, res, next) {
  try {
    const { phone, message } = req.body;
    if (!phone) {
      throw ApiError.badRequest('Phone number is required (e.g. +919876543210).');
    }

    const result = await sendTwilioWhatsApp(
      phone,
      message || '🚀 Test message from BharosaPay Escrow! Your automated WhatsApp connection is active.'
    );

    return sendSuccess(res, 200, 'Twilio dispatch processed.', { result });
  } catch (error) {
    next(error);
  }
}

export async function getWhatsAppLogs(req, res, next) {
  try {
    const logs = getDispatchedLogs();
    return sendSuccess(res, 200, 'WhatsApp dispatch logs retrieved.', { logs });
  } catch (error) {
    next(error);
  }
}

export async function getStats(req, res, next) {
  try {
    const stats = await orderService.getEscrowStats();
    return sendSuccess(res, 200, 'Escrow statistics retrieved.', { stats });
  } catch (error) {
    next(error);
  }
}
