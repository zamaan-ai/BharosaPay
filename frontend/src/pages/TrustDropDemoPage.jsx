import React, { useState, useEffect } from 'react';
import {
  Shield,
  Zap,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertTriangle,
  ShoppingBag,
  Truck,
  Lock,
  Copy,
  ExternalLink,
  RefreshCw,
  XCircle,
  QrCode,
  DollarSign,
  Phone,
  Sparkles,
  ChevronRight,
  Send,
} from 'lucide-react';
import * as orderService from '../services/order.service.js';

export default function TrustDropDemoPage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('TD-94821');
  const [order, setOrder] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeRole, setActiveRole] = useState('SIMULATOR'); // 'SIMULATOR', 'SELLER', 'BUYER', 'COURIER'
  const [courierInputCode, setCourierInputCode] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [waLogs, setWaLogs] = useState([]);
  const [showTwilioModal, setShowTwilioModal] = useState(false);
  const [testPhone, setTestPhone] = useState('+91 98450 11223');
  const [twilioSending, setTwilioSending] = useState(false);
  const [twilioResult, setTwilioResult] = useState(null);

  async function handleSendTwilioTest() {
    try {
      setTwilioSending(true);
      const res = await orderService.sendTestWhatsApp(
        testPhone,
        `🔒 *BharosaPay Live Escrow Alert*\n\nOrder #${order?.orderId} for "${order?.itemTitle}" has been escrow-locked!\n🔑 Secret Handover OTP: *${order?.handoverCode}*\n\n_Your automated Twilio WhatsApp integration is LIVE!_`,
      );
      setTwilioResult(res);
      loadWaLogs();
    } catch (e) {
      setTwilioResult({ success: false, error: e.message });
    } finally {
      setTwilioSending(false);
    }
  }

  async function loadWaLogs() {
    try {
      const logs = await orderService.fetchWhatsAppLogs();
      setWaLogs(logs || []);
    } catch (e) {}
  }

  // Load orders and initial selected order
  async function loadData() {
    try {
      setLoading(true);
      const res = await orderService.fetchOrders();
      setOrders(res.orders || []);
      setStats(res.stats || null);

      const targetId = selectedOrderId || res.orders[0]?.orderId;
      if (targetId) {
        const fetched = await orderService.fetchOrderById(targetId);
        setOrder(fetched);
        setSelectedOrderId(targetId);
      }
      loadWaLogs();
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [selectedOrderId]);

  // Actions
  async function handleLockEscrow(method = 'UPI') {
    try {
      setActionLoading(true);
      const updated = await orderService.lockEscrow(order.orderId, {
        paymentMethod: method,
        paymentRef: `UPI-${Date.now().toString().slice(-6)}`,
      });
      setOrder(updated);
      setActionMessage({ type: 'success', text: `Escrow locked! ₹${updated.totalAmount} secured in ICICI Nodal Vault.` });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  }

  async function handlePickup() {
    try {
      setActionLoading(true);
      const updated = await orderService.markPickup(order.orderId, {
        courierName: 'Ravi Kumar (Express Rider #48)',
        courierPhone: '+91 91234 56780',
      });
      setOrder(updated);
      setActionMessage({ type: 'success', text: 'Courier collected parcel. Rider fee guaranteed in escrow!' });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleArrivedDoor() {
    try {
      setActionLoading(true);
      const updated = await orderService.markOutForDelivery(order.orderId);
      setOrder(updated);
      setActionMessage({ type: 'success', text: 'Courier arrived at doorstep. Awaiting buyer inspection and OTP.' });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleVerifyHandover() {
    try {
      setActionLoading(true);
      const updated = await orderService.verifyHandover(order.orderId, courierInputCode);
      setOrder(updated);
      setCourierInputCode('');
      setActionMessage({
        type: 'success',
        text: `Handover verified! Escrow settled: ₹${updated.itemPrice} to Seller, ₹${updated.deliveryFee} to Courier!`,
      });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRejectAtDoor() {
    try {
      setActionLoading(true);
      const updated = await orderService.rejectAtDoor(
        order.orderId,
        'Buyer inspected item: size/color mismatch, refused handover.',
      );
      setOrder(updated);
      setActionMessage({
        type: 'warning',
        text: `Doorstep return handled: Courier paid ₹${updated.deliveryFee}, Item ₹${updated.itemPrice} refunded to Buyer.`,
      });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  }

  const copyShareLink = () => {
    const payUrl = `${window.location.origin}/pay/${order?.orderId}`;
    navigator.clipboard.writeText(
      `${payUrl} - Pay ₹${order?.totalAmount} into secure escrow. Money only released upon doorstep inspection!`,
    );
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const openWhatsAppDirect = () => {
    const cleanPhone = (order?.buyerPhone || '').replace(/[^0-9]/g, '');
    const payUrl = `${window.location.origin}/pay/${order?.orderId}`;
    const message = encodeURIComponent(
      `🛍️ *BharosaPay Delivery Escrow*\n\nHi ${order?.buyerName || 'Customer'}! Your order for *"${order?.itemTitle}"* (Total: ₹${order?.totalAmount}) has been prepared by ${order?.sellerName}.\n\n👉 *Pay & Lock Escrow:* ${payUrl}\n\n_Note: Funds are held in safe escrow and only released when you inspect the parcel at your doorstep!_`
    );
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${message}` : `https://wa.me/?text=${message}`;
    window.open(url, '_blank');
  };

  const statusColors = {
    CREATED: 'bg-gold-100 text-gold-900 border-gold-300',
    ESCROW_LOCKED: 'bg-royal-900 text-gold-300 border-gold-500/40 shadow-sm',
    PICKED_UP: 'bg-royal-800 text-cream-100 border-royal-700',
    OUT_FOR_DELIVERY: 'bg-royal-850 text-gold-200 border-gold-400',
    DELIVERED_SETTLED: 'bg-royal-100 text-royal-950 border-royal-300 font-bold',
    REJECTED_AT_DOOR: 'bg-rose-100 text-rose-900 border-rose-300 font-bold',
    DISPUTED: 'bg-red-100 text-red-900 border-red-300 font-bold',
  };

  const steps = [
    { key: 'CREATED', label: 'Link Created' },
    { key: 'ESCROW_LOCKED', label: 'Escrow Locked' },
    { key: 'PICKED_UP', label: 'Courier Picked Up' },
    { key: 'OUT_FOR_DELIVERY', label: 'At Doorstep' },
    { key: 'DELIVERED_SETTLED', label: 'Handover & Settled' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === order?.status);

  return (
    <div className="min-h-screen bg-cream-100 text-royal-950 pb-16">
      {/* Top Banner / Hero in Royal Green with Gold accents */}
      <div className="border-b border-gold-500/25 bg-royal-950 px-4 py-6 sm:px-8 text-cream-50">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold-500/20 text-gold-400 border border-gold-500/35">
                <Shield className="h-4 w-4" />
              </span>
              <h1 className="text-xl font-black tracking-tight text-cream-50 sm:text-2xl">
                BharosaPay Interactive Simulation
              </h1>
              <span className="rounded-full bg-royal-900 px-2.5 py-0.5 text-xs font-bold text-gold-300 border border-gold-500/40 shadow-sm">
                LIVE PROTOCOL
              </span>
            </div>
            <p className="text-xs text-cream-200/80 max-w-2xl">
              Zero-Trust Delivery Escrow protocol for WhatsApp & Instagram commerce. Watch how funds lock in the ICICI Nodal Vault, courier fees are guaranteed, and OTP settles the ledger upon physical parcel handover.
            </p>
          </div>

          {/* Quick Stats Pill */}
          {stats && (
            <div className="flex items-center gap-3 bg-royal-900/90 rounded-2xl p-3 border border-gold-500/30 shadow-lg">
              <div className="text-right">
                <p className="text-[10px] text-cream-200/70 uppercase font-semibold">Active In Escrow</p>
                <p className="text-sm font-black text-gold-400">₹{stats.activeVolumeInEscrow?.toLocaleString()}</p>
              </div>
              <div className="h-7 w-[1px] bg-royal-800" />
              <div className="text-right">
                <p className="text-[10px] text-cream-200/70 uppercase font-semibold">RTO Loss Prevented</p>
                <p className="text-sm font-black text-cream-50">₹{stats.rtoLossesPrevented?.toLocaleString()}</p>
              </div>
              <button
                onClick={loadData}
                className="p-1.5 rounded-xl bg-royal-850 hover:bg-royal-800 text-gold-300 border border-gold-500/30 transition-colors"
                title="Refresh order state"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 space-y-6">
        {/* Role Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border-2 border-cream-200 shadow-sm">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              onClick={() => setActiveRole('SIMULATOR')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'SIMULATOR'
                  ? 'bg-royal-900 text-gold-300 border border-gold-500/50 shadow-md'
                  : 'text-royal-950/70 hover:bg-cream-100'
              }`}
            >
              <Sparkles className="h-4 w-4 text-gold-500" />
              Master Simulation
            </button>
            <button
              onClick={() => setActiveRole('SELLER')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'SELLER'
                  ? 'bg-royal-900 text-gold-300 border border-gold-500/50 shadow-md'
                  : 'text-royal-950/70 hover:bg-cream-100'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              Seller View
            </button>
            <button
              onClick={() => setActiveRole('BUYER')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'BUYER'
                  ? 'bg-royal-900 text-gold-300 border border-gold-500/50 shadow-md'
                  : 'text-royal-950/70 hover:bg-cream-100'
              }`}
            >
              <Lock className="h-4 w-4" />
              Buyer Checkout & OTP
            </button>
            <button
              onClick={() => setActiveRole('COURIER')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'COURIER'
                  ? 'bg-royal-900 text-gold-300 border border-gold-500/50 shadow-md'
                  : 'text-royal-950/70 hover:bg-cream-100'
              }`}
            >
              <Truck className="h-4 w-4" />
              Courier Handover Pad
            </button>
          </div>

          {/* Order Selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-cream-900/70 font-bold hidden sm:inline">Active Order:</span>
            <select
              value={order?.orderId || ''}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="bg-cream-50 border-2 border-cream-300 text-royal-950 font-mono font-bold text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-gold-500"
            >
              {orders.map((o) => (
                <option key={o.orderId} value={o.orderId}>
                  {o.orderId} - ₹{o.totalAmount} ({o.status})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Global Action Notification Toast */}
        {actionMessage && (
          <div
            className={`flex items-center justify-between p-3.5 rounded-2xl border-2 text-xs font-bold shadow-sm ${
              actionMessage.type === 'success'
                ? 'bg-royal-50 border-royal-300 text-royal-950'
                : actionMessage.type === 'warning'
                ? 'bg-gold-50 border-gold-300 text-gold-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <span>{actionMessage.text}</span>
            <button onClick={() => setActionMessage(null)} className="text-royal-950 hover:opacity-75">
              ✕
            </button>
          </div>
        )}

        {order ? (
          <>
            {/* Visual State Stepper Bar */}
            <div className="bg-white p-5 rounded-3xl border-2 border-cream-200 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cream-900/60">
                    Order Protocol State
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <h2 className="text-lg font-black text-royal-950">{order.orderId}</h2>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                        statusColors[order.status] || 'bg-cream-100 text-royal-900'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* 2-Way Escrow Ledger Balance */}
                <div className="flex items-center gap-4 bg-cream-50 px-4 py-2 rounded-2xl border border-cream-200">
                  <div>
                    <p className="text-[10px] text-cream-900/70 font-semibold">Seller Item Escrow</p>
                    <p className="text-xs font-bold text-royal-950">₹{order.itemPrice}</p>
                  </div>
                  <div className="h-6 w-[1px] bg-cream-300" />
                  <div>
                    <p className="text-[10px] text-cream-900/70 font-semibold">Courier Guaranteed Fee</p>
                    <p className="text-xs font-bold text-gold-700">₹{order.deliveryFee}</p>
                  </div>
                  <div className="h-6 w-[1px] bg-cream-300" />
                  <div>
                    <p className="text-[10px] text-cream-900/70 font-semibold">Total Escrow Vault</p>
                    <p className="text-sm font-black text-royal-900">₹{order.totalAmount}</p>
                  </div>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="relative pt-2 pb-1">
                <div className="overflow-hidden h-2 text-xs flex rounded-full bg-cream-200">
                  <div
                    style={{
                      width:
                        order.status === 'REJECTED_AT_DOOR' || order.status === 'DISPUTED'
                          ? '100%'
                          : `${Math.max(0, currentStepIndex) * 25}%`,
                    }}
                    className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-500 ${
                      order.status === 'REJECTED_AT_DOOR'
                        ? 'bg-rose-500'
                        : order.status === 'DISPUTED'
                        ? 'bg-red-600'
                        : 'bg-royal-900'
                    }`}
                  />
                </div>
                <div className="grid grid-cols-5 text-center mt-3 text-[10px] font-bold text-cream-900/70">
                  {steps.map((s, idx) => (
                    <div
                      key={s.key}
                      className={
                        idx <= currentStepIndex
                          ? 'text-royal-950 font-black'
                          : order.status === s.key
                          ? 'text-gold-700 font-black'
                          : 'text-cream-900/40'
                      }
                    >
                      {s.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* TAB CONTENT BASED ON ACTIVE ROLE */}
            {activeRole === 'SIMULATOR' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 1. SELLER SIMULATOR CARD */}
                <div className="bg-white p-5 rounded-3xl border-2 border-cream-200 shadow-md flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-black text-royal-900 uppercase tracking-wider">
                        <ShoppingBag className="h-4 w-4 text-gold-600" />
                        1. Seller Action
                      </span>
                      <span className="text-[10px] text-cream-900/70 font-mono">Instagram: @zehra.couture</span>
                    </div>

                    <div className="bg-cream-50 p-3.5 rounded-2xl border border-cream-200 space-y-2 mb-4">
                      <p className="text-sm font-black text-royal-950">{order.itemTitle}</p>
                      <p className="text-xs text-cream-900/70 line-clamp-2">{order.itemDescription}</p>
                      <div className="flex justify-between items-center pt-2 border-t border-cream-200 text-xs font-bold text-royal-950">
                        <span>Item Price: ₹{order.itemPrice}</span>
                        <span>+ Delivery: ₹{order.deliveryFee}</span>
                      </div>
                    </div>

                    <p className="text-xs text-royal-900 mb-2 font-bold">WhatsApp Escrow Payment Link:</p>
                    <div className="flex items-center gap-2 bg-cream-50 p-2.5 rounded-xl border border-cream-300 text-xs text-royal-950 font-mono mb-4">
                      <span className="truncate">{window.location.origin}/pay/{order.orderId}</span>
                      <button
                        onClick={copyShareLink}
                        className="p-1 rounded bg-cream-200 hover:bg-cream-300 text-royal-950"
                        title="Copy link"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-cream-200 space-y-2">
                    <p className="text-[11px] text-cream-900/70 mb-2">
                      {order.status === 'CREATED'
                        ? 'Awaiting buyer to lock funds into escrow.'
                        : 'Buyer has locked funds. Waiting for courier delivery.'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={copyShareLink}
                        className="py-2.5 px-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-royal-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {copiedLink ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        onClick={openWhatsAppDirect}
                        className="py-2.5 px-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-royal-950 font-black text-xs transition-colors shadow-md flex items-center justify-center gap-1.5"
                      >
                        📲 Send on WA
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. BUYER SIMULATOR CARD */}
                <div className="bg-white p-5 rounded-3xl border-2 border-cream-200 shadow-md flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-black text-royal-900 uppercase tracking-wider">
                        <Lock className="h-4 w-4 text-gold-600" />
                        2. Buyer Action
                      </span>
                      <span className="text-[10px] text-cream-900/70">Priya Sharma ({order.city})</span>
                    </div>

                    {order.status === 'CREATED' ? (
                      <div className="bg-gold-50/70 p-4 rounded-2xl border border-gold-200 text-center space-y-3 mb-4">
                        <p className="text-xs text-gold-950 font-bold">
                          Parcel payment required to lock escrow and book courier.
                        </p>
                        <button
                          disabled={actionLoading}
                          onClick={() => handleLockEscrow('UPI')}
                          className="w-full py-2.5 px-3 rounded-xl bg-royal-900 hover:bg-royal-850 text-gold-300 border border-gold-500/40 text-xs font-black shadow-md"
                        >
                          Lock ₹{order.totalAmount} (UPI 2.0 Mandate)
                        </button>
                      </div>
                    ) : (
                      <div className="bg-royal-950 text-cream-50 p-4 rounded-2xl border-2 border-gold-500/40 text-center space-y-2 mb-4 shadow-md">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          ₹{order.totalAmount} Blocked in ICICI Escrow Vault
                        </span>
                        <div className="bg-royal-900 py-2 px-4 rounded-xl border border-gold-500/30">
                          <p className="text-[10px] text-cream-300/70 uppercase tracking-wider font-semibold">
                            Secret Handover OTP
                          </p>
                          <p className="text-2xl font-mono font-black text-gold-400 tracking-widest mt-0.5">
                            {order.handoverCode}
                          </p>
                        </div>
                        <p className="text-[10px] text-cream-300/70">
                          ⚠️ Do not share this code until you inspect the parcel at your doorstep!
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-cream-200">
                    {order.status === 'PICKED_UP' || order.status === 'OUT_FOR_DELIVERY' ? (
                      <button
                        disabled={actionLoading}
                        onClick={handleRejectAtDoor}
                        className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 font-bold text-xs transition-colors"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Doorstep Reject (Auto-Refund ₹{order.itemPrice})
                      </button>
                    ) : (
                      <p className="text-[11px] text-cream-900/60 text-center font-medium">
                        {order.status === 'DELIVERED_SETTLED'
                          ? 'Order successfully completed and verified.'
                          : 'Handover code active until doorstep delivery.'}
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. COURIER SIMULATOR CARD */}
                <div className="bg-white p-5 rounded-3xl border-2 border-cream-200 shadow-md flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-black text-royal-900 uppercase tracking-wider">
                        <Truck className="h-4 w-4 text-gold-600" />
                        3. Courier Action
                      </span>
                      <span className="text-[10px] text-cream-900/70 font-mono">Rider: {order.courierName}</span>
                    </div>

                    <div className="bg-cream-50 p-3.5 rounded-2xl border border-cream-200 space-y-2 mb-4">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-cream-900/70 font-semibold">Guaranteed Courier Payout:</span>
                        <span className="font-black text-royal-900 text-sm">₹{order.deliveryFee}</span>
                      </div>
                      <p className="text-[11px] text-cream-900/70">
                        Dropoff Address: <span className="text-royal-950 font-bold">{order.deliveryAddress}</span>
                      </p>
                    </div>

                    {/* Step buttons */}
                    {order.status === 'ESCROW_LOCKED' && (
                      <button
                        disabled={actionLoading}
                        onClick={handlePickup}
                        className="w-full py-2.5 px-3 rounded-xl bg-royal-900 hover:bg-royal-850 text-gold-300 border border-gold-500/40 font-bold text-xs transition-colors shadow-md"
                      >
                        🛵 Mark Parcel Picked Up from Seller
                      </button>
                    )}

                    {order.status === 'PICKED_UP' && (
                      <button
                        disabled={actionLoading}
                        onClick={handleArrivedDoor}
                        className="w-full py-2.5 px-3 rounded-xl bg-royal-850 hover:bg-royal-800 text-gold-300 border border-gold-400 font-bold text-xs transition-colors shadow-md"
                      >
                        📍 Arrived at Buyer Doorstep
                      </button>
                    )}

                    {(order.status === 'OUT_FOR_DELIVERY' || order.status === 'PICKED_UP') && (
                      <div className="space-y-2 mt-3 pt-3 border-t border-cream-200">
                        <label className="text-[11px] font-bold text-royal-900 block">
                          Enter 6-Digit Buyer Handover OTP:
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="e.g. 482910"
                            value={courierInputCode}
                            onChange={(e) => setCourierInputCode(e.target.value)}
                            className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-1.5 text-center font-mono font-bold text-royal-950 text-sm tracking-widest focus:outline-none focus:border-gold-500"
                          />
                          <button
                            disabled={actionLoading || courierInputCode.length < 6}
                            onClick={handleVerifyHandover}
                            className="py-1.5 px-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 disabled:opacity-40 text-royal-950 font-black text-xs shadow-md"
                          >
                            Verify & Settle
                          </button>
                        </div>
                        <p className="text-[10px] text-cream-900/60">
                          (Demo hint: use code <span className="text-royal-900 font-mono font-black">{order.handoverCode}</span>)
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-cream-200">
                    <div className="flex items-center gap-2 text-[11px] text-cream-900/80">
                      <Shield className="h-3.5 w-3.5 text-royal-800" />
                      <span>Rider fee protected even if buyer rejects at doorstep.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SELLER ROLE DETAIL VIEW */}
            {activeRole === 'SELLER' && (
              <div className="bg-white p-6 rounded-3xl border-2 border-cream-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-cream-200 pb-4">
                  <div>
                    <h3 className="text-lg font-black text-royal-950">Merchant Escrow Console</h3>
                    <p className="text-xs text-cream-900/70">
                      Manage orders, track active in-transit escrow balances, and create new WhatsApp payment links.
                    </p>
                  </div>
                  <button
                    onClick={copyShareLink}
                    className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-royal-900 text-gold-300 text-xs font-bold"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Share Order #{order.orderId}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-cream-50 p-4 rounded-2xl border border-cream-200">
                    <p className="text-xs text-cream-900/70">Item Name</p>
                    <p className="text-base font-black text-royal-950 mt-1">{order.itemTitle}</p>
                    <p className="text-xs text-cream-900/60 mt-0.5">{order.itemCategory}</p>
                  </div>
                  <div className="bg-cream-50 p-4 rounded-2xl border border-cream-200">
                    <p className="text-xs text-cream-900/70">Buyer Delivery Info</p>
                    <p className="text-sm font-black text-royal-950 mt-1">{order.buyerName}</p>
                    <p className="text-xs text-cream-900/70">{order.deliveryAddress}</p>
                  </div>
                  <div className="bg-cream-50 p-4 rounded-2xl border border-cream-200">
                    <p className="text-xs text-cream-900/70">Net Merchant Payout</p>
                    <p className="text-xl font-black text-royal-900 mt-1">₹{order.itemPrice}</p>
                    <p className="text-[11px] text-cream-900/60">Released immediately upon delivery OTP</p>
                  </div>
                </div>
              </div>
            )}

            {/* BUYER ROLE DETAIL VIEW */}
            {activeRole === 'BUYER' && (
              <div className="max-w-md mx-auto bg-white p-6 rounded-3xl border-2 border-cream-200 shadow-2xl space-y-5">
                <div className="text-center">
                  <span className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-royal-100 text-royal-900 border border-royal-200 mb-2">
                    <Lock className="h-6 w-6" />
                  </span>
                  <h3 className="text-lg font-black text-royal-950">BharosaPay Secure Handover</h3>
                  <p className="text-xs text-cream-900/70">Order from @zehra.couture</p>
                </div>

                <div className="bg-cream-50 p-4 rounded-2xl border border-cream-200 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-royal-950 font-bold">{order.itemTitle}</span>
                    <span className="font-black text-royal-950">₹{order.itemPrice}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-cream-900/70">
                    <span>Guaranteed Delivery Fee</span>
                    <span>₹{order.deliveryFee}</span>
                  </div>
                  <div className="pt-2 border-t border-cream-200 flex justify-between items-center">
                    <span className="text-sm font-bold text-royal-950">Total Amount</span>
                    <span className="text-lg font-black text-royal-900">₹{order.totalAmount}</span>
                  </div>
                </div>

                {order.status === 'CREATED' ? (
                  <div className="space-y-3">
                    <button
                      onClick={() => handleLockEscrow('UPI')}
                      className="w-full py-3 rounded-2xl bg-royal-900 hover:bg-royal-850 text-gold-300 font-black text-sm shadow-md border border-gold-500/40"
                    >
                      Pay ₹{order.totalAmount} with UPI Pre-Auth
                    </button>
                  </div>
                ) : (
                  <div className="bg-royal-950 p-5 rounded-2xl border-2 border-gold-400 text-center space-y-3 text-cream-50 shadow-xl">
                    <span className="text-xs uppercase tracking-widest font-black text-gold-400">
                      Your Handover Secret OTP
                    </span>
                    <div className="text-3xl font-mono font-black text-gold-400 tracking-widest py-2 bg-royal-900 rounded-xl border border-gold-500/30">
                      {order.handoverCode}
                    </div>
                    <p className="text-[11px] text-cream-300/80 leading-relaxed">
                      Hand this 6-digit code to the delivery rider <b>ONLY AFTER</b> inspecting your package.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* COURIER ROLE DETAIL VIEW */}
            {activeRole === 'COURIER' && (
              <div className="max-w-md mx-auto bg-white p-6 rounded-3xl border-2 border-cream-200 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-cream-200 pb-3">
                  <div>
                    <h3 className="text-base font-black text-royal-950">Rider Handover Pad</h3>
                    <p className="text-xs text-royal-800 font-bold">Order #{order.orderId}</p>
                  </div>
                  <span className="bg-gold-100 text-gold-900 font-black text-xs px-2.5 py-1 rounded-xl border border-gold-300">
                    Earn: ₹{order.deliveryFee}
                  </span>
                </div>

                <div className="bg-cream-50 p-4 rounded-2xl border border-cream-200 space-y-2 text-xs">
                  <p className="text-cream-900/70">
                    Pickup: <span className="text-royal-950 font-bold">{order.sellerName}</span>
                  </p>
                  <p className="text-cream-900/70">
                    Drop: <span className="text-royal-950 font-bold">{order.deliveryAddress}</span>
                  </p>
                  <p className="text-cream-900/70">
                    Recipient: <span className="text-royal-950 font-bold">{order.buyerName} ({order.buyerPhone})</span>
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-royal-900 block text-center">
                    Enter Recipient Handover OTP:
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="------"
                    value={courierInputCode}
                    onChange={(e) => setCourierInputCode(e.target.value)}
                    className="w-full bg-cream-50 border-2 border-cream-300 focus:border-gold-500 rounded-2xl py-3 text-center font-mono font-black text-2xl tracking-widest text-royal-950 focus:outline-none"
                  />
                  <button
                    disabled={actionLoading || courierInputCode.length < 6}
                    onClick={handleVerifyHandover}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 text-royal-950 font-black text-sm shadow-md border border-gold-300 disabled:opacity-40 transition-all"
                  >
                    Confirm Handover & Unlock Payment
                  </button>
                </div>
              </div>
            )}

            {/* AUDIT LOG & LIVE WHATSAPP STREAM (2-COL) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* AUDIT LOG TIMELINE */}
              <div className="bg-royal-950 text-cream-50 p-5 rounded-3xl border-2 border-gold-500/30 shadow-xl">
                <h4 className="text-xs font-black uppercase tracking-wider text-gold-400 mb-3 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-gold-400" />
                  Immutable Cryptographic State Audit Trail
                </h4>
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {order.timeline?.map((event, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs bg-royal-900/80 p-2.5 rounded-xl border border-gold-500/20">
                      <span className="flex-shrink-0 text-[10px] font-mono text-cream-300/60 pt-0.5">
                        {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="font-bold text-gold-400 uppercase text-[10px] tracking-wider pt-0.5">
                        [{event.status}]
                      </span>
                      <span className="text-cream-100 flex-1">{event.note}</span>
                      <span className="text-[10px] text-cream-300/50 uppercase font-mono">By: {event.actor}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* LIVE WHATSAPP NOTIFICATION STREAM */}
              <div className="bg-white p-5 rounded-3xl border-2 border-cream-200 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-royal-950 flex items-center gap-1.5">
                      <span className="text-base">📲</span>
                      Live WhatsApp Phone Stream (Sent to Buyer)
                    </h4>
                    <span className="text-[10px] bg-royal-100 text-royal-900 font-bold px-2.5 py-0.5 rounded-full border border-royal-200">
                      LIVE DISPATCH
                    </span>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {waLogs.length > 0 ? (
                      waLogs.slice(0, 3).map((log) => (
                        <div
                          key={log.id}
                          className="bg-cream-50 border border-cream-200 rounded-2xl p-3.5 text-xs text-royal-950 shadow-sm relative space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-[10px] text-royal-800 font-mono font-bold">
                            <span>To: {log.phone} ({log.recipient})</span>
                            <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ✓✓</span>
                          </div>
                          <p className="text-[11px] text-cream-900/80 whitespace-pre-line leading-relaxed font-sans">
                            {log.message}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-cream-900/60 text-center py-8">
                        No WhatsApp dispatches recorded yet for this session.
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-cream-200 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setShowTwilioModal(true)}
                    className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-royal-900 text-gold-300 border border-gold-500/40 text-xs font-bold hover:bg-royal-850 transition-colors shadow-sm"
                  >
                    <span>🚀 Live Twilio WhatsApp Dispatch</span>
                  </button>
                  <button
                    onClick={openWhatsAppDirect}
                    className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-gold-100 hover:bg-gold-200 text-gold-900 border border-gold-300 text-xs font-bold transition-colors"
                  >
                    <span>📲 Open in WhatsApp Web</span>
                  </button>
                </div>
              </div>
            </div>

            {/* TWILIO LIVE DISPATCH MODAL */}
            {showTwilioModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-royal-950/80 backdrop-blur-sm p-4">
                <div className="bg-white border-2 border-gold-500/40 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 text-royal-950">
                  <div className="flex items-center justify-between border-b border-cream-200 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">📲</span>
                      <h3 className="text-base font-black text-royal-950">Live Twilio WhatsApp Dispatch</h3>
                    </div>
                    <button
                      onClick={() => setShowTwilioModal(false)}
                      className="text-cream-900/60 hover:text-royal-950 text-lg font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <p className="text-xs text-cream-900/80 leading-relaxed">
                    Send real automated WhatsApp alerts directly to any physical phone number using Twilio's Official WhatsApp API:
                  </p>

                  <div className="space-y-1.5 text-xs">
                    <label className="font-bold text-royal-900 block">Recipient Phone Number (with Country Code):</label>
                    <input
                      type="text"
                      value={testPhone}
                      onChange={(e) => setTestPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-royal-950 font-mono text-sm focus:outline-none focus:border-gold-500"
                    />
                  </div>

                  <div className="bg-cream-50 p-3.5 rounded-xl border border-cream-200 text-[11px] text-cream-900/80 space-y-1">
                    <p className="font-bold text-gold-700">⚡ Twilio Sandbox Notice:</p>
                    <p>
                      To receive sandbox messages on WhatsApp, send <code className="text-royal-950 bg-cream-200 px-1 py-0.5 rounded font-bold">join &lt;your-code&gt;</code> to <b className="text-royal-950">+1 415 523 8886</b> once from your phone.
                    </p>
                  </div>

                  {twilioResult && (
                    <div
                      className={`p-3 rounded-xl border text-xs font-semibold ${
                        twilioResult.success
                          ? 'bg-royal-50 border-royal-300 text-royal-950'
                          : 'bg-gold-50 border-gold-300 text-gold-950'
                      }`}
                    >
                      {twilioResult.success
                        ? `✅ Dispatched via Twilio! Status: ${twilioResult.status} (SID: ${twilioResult.sid?.slice(0, 10)}...)`
                        : `ℹ️ Notice: ${twilioResult.note || twilioResult.error}`}
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      disabled={twilioSending}
                      onClick={handleSendTwilioTest}
                      className="flex-1 py-2.5 rounded-xl bg-royal-900 text-gold-300 border border-gold-500/40 hover:bg-royal-850 font-black text-xs shadow-md flex items-center justify-center gap-1.5"
                    >
                      {twilioSending ? 'Dispatching...' : '🚀 Send Live WhatsApp Alert'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTwilioModal(false)}
                      className="py-2.5 px-4 rounded-xl bg-cream-100 hover:bg-cream-200 text-royal-950 font-bold text-xs"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border-2 border-cream-200">
            <RefreshCw className="h-8 w-8 text-gold-600 animate-spin mx-auto mb-3" />
            <p className="text-sm text-cream-900/70 font-semibold">Loading order state from escrow ledger...</p>
          </div>
        )}
      </div>
    </div>
  );
}
