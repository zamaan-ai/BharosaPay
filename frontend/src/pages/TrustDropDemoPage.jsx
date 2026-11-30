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
      setActionMessage({ type: 'success', text: `Escrow locked! ₹${updated.totalAmount} secured in conditional hold.` });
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
      setActionMessage({ type: 'success', text: 'Courier arrived at doorstep. Awaiting buyer inspection and PIN.' });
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
    CREATED: 'bg-amber-100 text-amber-800 border-amber-300',
    ESCROW_LOCKED: 'bg-blue-100 text-blue-800 border-blue-300',
    PICKED_UP: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    OUT_FOR_DELIVERY: 'bg-purple-100 text-purple-800 border-purple-300',
    DELIVERED_SETTLED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    REJECTED_AT_DOOR: 'bg-rose-100 text-rose-800 border-rose-300',
    DISPUTED: 'bg-red-100 text-red-800 border-red-300',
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
    <div className="min-h-screen bg-slate-900 text-slate-100 pb-16">
      {/* Top Banner / Hero */}
      <div className="border-b border-slate-800 bg-slate-950/60 px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Shield className="h-4 w-4" />
              </span>
              <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                BharosaPay Interactive Simulation
              </h1>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                LIVE PROTOCOL
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-2xl">
              Zero-Trust Delivery Escrow protocol for WhatsApp & Instagram commerce. Watch how money locks, rider fees are guaranteed, and OTP settles the ledger upon physical parcel handover.
            </p>
          </div>

          {/* Quick Stats Pill */}
          {stats && (
            <div className="flex items-center gap-3 bg-slate-800/80 rounded-xl p-2.5 border border-slate-700/60">
              <div className="text-right">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Active In Escrow</p>
                <p className="text-sm font-bold text-emerald-400">₹{stats.activeVolumeInEscrow?.toLocaleString()}</p>
              </div>
              <div className="h-7 w-[1px] bg-slate-700" />
              <div className="text-right">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">RTO Loss Prevented</p>
                <p className="text-sm font-bold text-amber-400">₹{stats.rtoLossesPrevented?.toLocaleString()}</p>
              </div>
              <button
                onClick={loadData}
                className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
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
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-2 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              onClick={() => setActiveRole('SIMULATOR')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'SIMULATOR'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Master Simulation
            </button>
            <button
              onClick={() => setActiveRole('SELLER')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'SELLER'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              Seller View
            </button>
            <button
              onClick={() => setActiveRole('BUYER')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'BUYER'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Lock className="h-4 w-4" />
              Buyer Checkout & OTP
            </button>
            <button
              onClick={() => setActiveRole('COURIER')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'COURIER'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Truck className="h-4 w-4" />
              Courier Handover Pad
            </button>
          </div>

          {/* Order Selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold hidden sm:inline">Active Order:</span>
            <select
              value={order?.orderId || ''}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-emerald-400 font-mono font-bold text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-emerald-500"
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
            className={`flex items-center justify-between p-3.5 rounded-xl border text-xs font-medium ${
              actionMessage.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-600/40 text-emerald-300'
                : actionMessage.type === 'warning'
                ? 'bg-amber-950/60 border-amber-600/40 text-amber-300'
                : 'bg-rose-950/60 border-rose-600/40 text-rose-300'
            }`}
          >
            <span>{actionMessage.text}</span>
            <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white">
              ✕
            </button>
          </div>
        )}

        {order ? (
          <>
            {/* Visual State Stepper Bar */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Order Protocol State
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <h2 className="text-lg font-black text-white">{order.orderId}</h2>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold border ${
                        statusColors[order.status] || 'bg-slate-800 text-slate-200'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* 2-Way Escrow Ledger Balance */}
                <div className="flex items-center gap-4 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
                  <div>
                    <p className="text-[10px] text-slate-400">Seller Item Escrow</p>
                    <p className="text-xs font-bold text-indigo-400">₹{order.itemPrice}</p>
                  </div>
                  <div className="h-6 w-[1px] bg-slate-800" />
                  <div>
                    <p className="text-[10px] text-slate-400">Courier Guaranteed Fee</p>
                    <p className="text-xs font-bold text-blue-400">₹{order.deliveryFee}</p>
                  </div>
                  <div className="h-6 w-[1px] bg-slate-800" />
                  <div>
                    <p className="text-[10px] text-slate-400">Total Escrow Vault</p>
                    <p className="text-sm font-black text-emerald-400">₹{order.totalAmount}</p>
                  </div>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="relative pt-2 pb-1">
                <div className="overflow-hidden h-1.5 text-xs flex rounded bg-slate-800">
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
                        : 'bg-emerald-500'
                    }`}
                  />
                </div>
                <div className="grid grid-cols-5 text-center mt-3 text-[10px] font-semibold text-slate-400">
                  {steps.map((s, idx) => (
                    <div
                      key={s.key}
                      className={
                        idx <= currentStepIndex
                          ? 'text-emerald-400 font-bold'
                          : order.status === s.key
                          ? 'text-white'
                          : 'text-slate-600'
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
                <div className="bg-slate-950 p-5 rounded-2xl border border-indigo-900/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                        <ShoppingBag className="h-4 w-4" />
                        1. Seller Action
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">Instagram: @zehra.couture</span>
                    </div>

                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-2 mb-4">
                      <p className="text-sm font-bold text-white">{order.itemTitle}</p>
                      <p className="text-xs text-slate-400 line-clamp-2">{order.itemDescription}</p>
                      <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-xs">
                        <span className="text-slate-400">Item Price: ₹{order.itemPrice}</span>
                        <span className="text-slate-400">+ Delivery: ₹{order.deliveryFee}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 mb-2 font-medium">WhatsApp Escrow Payment Link:</p>
                    <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-lg border border-slate-800 text-xs text-slate-400 font-mono mb-4">
                      <span className="truncate">{window.location.origin}/pay/{order.orderId}</span>
                      <button
                        onClick={copyShareLink}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                        title="Copy link"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 space-y-2">
                    <p className="text-[11px] text-slate-400 mb-2">
                      {order.status === 'CREATED'
                        ? 'Awaiting buyer to lock funds into escrow.'
                        : 'Buyer has locked funds. Waiting for courier delivery.'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={copyShareLink}
                        className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {copiedLink ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        onClick={openWhatsAppDirect}
                        className="py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-md shadow-emerald-600/30 flex items-center justify-center gap-1.5"
                      >
                        📲 Send on WA
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. BUYER SIMULATOR CARD */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-amber-900/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider">
                        <Lock className="h-4 w-4" />
                        2. Buyer Action
                      </span>
                      <span className="text-[10px] text-slate-500">Priya Sharma ({order.city})</span>
                    </div>

                    {order.status === 'CREATED' ? (
                      <div className="bg-slate-900/90 p-4 rounded-xl border border-amber-900/40 text-center space-y-3 mb-4">
                        <p className="text-xs text-amber-300 font-medium">
                          Parcel payment required to lock escrow and book courier.
                        </p>
                        <div className="flex gap-2">
                          <button
                            disabled={actionLoading}
                            onClick={() => handleLockEscrow('UPI')}
                            className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
                          >
                            Lock ₹{order.totalAmount} (UPI Mandate)
                          </button>
                          <button
                            disabled={actionLoading}
                            onClick={() => handleLockEscrow('LIGHTNING')}
                            className="flex-1 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-600/20"
                          >
                            ⚡ Lightning Hold
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-emerald-950/40 p-4 rounded-xl border border-emerald-500/30 text-center space-y-2 mb-4">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          ₹{order.totalAmount} Blocked in ICICI Escrow Vault
                        </span>
                        <div className="bg-slate-900 py-2 px-4 rounded-lg border border-slate-800">
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                            Secret Handover OTP
                          </p>
                          <p className="text-2xl font-mono font-black text-amber-400 tracking-widest mt-0.5">
                            {order.handoverCode}
                          </p>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          ⚠️ Do not share this code until you inspect the parcel at your doorstep!
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-800/80">
                    {order.status === 'PICKED_UP' || order.status === 'OUT_FOR_DELIVERY' ? (
                      <button
                        disabled={actionLoading}
                        onClick={handleRejectAtDoor}
                        className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-700/50 text-rose-300 font-bold text-xs transition-colors"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Doorstep Reject (Auto-Refund ₹{order.itemPrice})
                      </button>
                    ) : (
                      <p className="text-[11px] text-slate-500 text-center">
                        {order.status === 'DELIVERED_SETTLED'
                          ? 'Order successfully completed and verified.'
                          : 'Handover code active until doorstep delivery.'}
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. COURIER SIMULATOR CARD */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-blue-900/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-blue-400 uppercase tracking-wider">
                        <Truck className="h-4 w-4" />
                        3. Courier Action
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">Rider: {order.courierName}</span>
                    </div>

                    <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3 mb-4">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Guaranteed Courier Payout:</span>
                        <span className="font-bold text-blue-400 text-sm">₹{order.deliveryFee}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Dropoff Address: <span className="text-slate-200">{order.deliveryAddress}</span>
                      </p>
                    </div>

                    {/* Step buttons */}
                    {order.status === 'ESCROW_LOCKED' && (
                      <button
                        disabled={actionLoading}
                        onClick={handlePickup}
                        className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors shadow-md shadow-blue-600/20"
                      >
                        🛵 Mark Parcel Picked Up from Seller
                      </button>
                    )}

                    {order.status === 'PICKED_UP' && (
                      <button
                        disabled={actionLoading}
                        onClick={handleArrivedDoor}
                        className="w-full py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors shadow-md shadow-purple-600/20"
                      >
                        📍 Arrived at Buyer Doorstep
                      </button>
                    )}

                    {(order.status === 'OUT_FOR_DELIVERY' || order.status === 'PICKED_UP') && (
                      <div className="space-y-2 mt-3 pt-3 border-t border-slate-800">
                        <label className="text-[11px] font-semibold text-slate-300 block">
                          Enter 6-Digit Buyer Handover OTP:
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="e.g. 482910"
                            value={courierInputCode}
                            onChange={(e) => setCourierInputCode(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-center font-mono font-bold text-white text-sm tracking-widest focus:outline-none focus:border-blue-500"
                          />
                          <button
                            disabled={actionLoading || courierInputCode.length < 6}
                            onClick={handleVerifyHandover}
                            className="py-1.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs"
                          >
                            Verify & Settle
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-500">
                          (Demo hint: use code <span className="text-amber-400 font-mono font-bold">{order.handoverCode}</span>)
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-800/80">
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <Shield className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Rider fee protected even if buyer rejects at doorstep.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SELLER ROLE DETAIL VIEW */}
            {activeRole === 'SELLER' && (
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">Merchant Escrow Console</h3>
                    <p className="text-xs text-slate-400">
                      Manage orders, track active in-transit escrow balances, and create new WhatsApp payment links.
                    </p>
                  </div>
                  <button
                    onClick={copyShareLink}
                    className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Share Order #{order.orderId}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <p className="text-xs text-slate-400">Item Name</p>
                    <p className="text-base font-bold text-white mt-1">{order.itemTitle}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{order.itemCategory}</p>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <p className="text-xs text-slate-400">Buyer Delivery Info</p>
                    <p className="text-sm font-bold text-white mt-1">{order.buyerName}</p>
                    <p className="text-xs text-slate-400">{order.deliveryAddress}</p>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <p className="text-xs text-slate-400">Net Merchant Payout</p>
                    <p className="text-xl font-black text-emerald-400 mt-1">₹{order.itemPrice}</p>
                    <p className="text-[11px] text-slate-500">Released immediately upon delivery OTP</p>
                  </div>
                </div>
              </div>
            )}

            {/* BUYER ROLE DETAIL VIEW */}
            {activeRole === 'BUYER' && (
              <div className="max-w-md mx-auto bg-slate-950 p-6 rounded-3xl border border-amber-900/40 shadow-2xl space-y-5">
                <div className="text-center">
                  <span className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-2">
                    <Lock className="h-6 w-6" />
                  </span>
                  <h3 className="text-lg font-black text-white">BharosaPay Secure Handover</h3>
                  <p className="text-xs text-slate-400">Order from @zehra.couture</p>
                </div>

                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-300 font-medium">{order.itemTitle}</span>
                    <span className="font-bold text-white">₹{order.itemPrice}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Guaranteed Delivery Fee</span>
                    <span>₹{order.deliveryFee}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                    <span className="text-sm font-bold text-white">Total Amount</span>
                    <span className="text-lg font-black text-emerald-400">₹{order.totalAmount}</span>
                  </div>
                </div>

                {order.status === 'CREATED' ? (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-300 text-center">
                      Lock money into conditional escrow using your favorite payment method:
                    </p>
                    <button
                      onClick={() => handleLockEscrow('UPI')}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-600/30"
                    >
                      Pay ₹{order.totalAmount} with GPay / PhonePe UPI
                    </button>
                    <button
                      onClick={() => handleLockEscrow('LIGHTNING')}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-semibold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Zap className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                      Pay via Bitcoin Lightning Hold Invoice
                    </button>
                  </div>
                ) : (
                  <div className="bg-gradient-to-b from-slate-900 to-slate-950 p-5 rounded-2xl border border-amber-500/30 text-center space-y-3">
                    <span className="text-xs uppercase tracking-widest font-bold text-amber-400">
                      Your Handover Secret OTP
                    </span>
                    <div className="text-3xl font-mono font-black text-white tracking-widest py-2 bg-slate-950 rounded-xl border border-slate-800">
                      {order.handoverCode}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Hand this 6-digit code to the delivery rider <b>ONLY AFTER</b> inspecting your package. Providing the code releases the escrow.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* COURIER ROLE DETAIL VIEW */}
            {activeRole === 'COURIER' && (
              <div className="max-w-md mx-auto bg-slate-950 p-6 rounded-3xl border border-blue-900/40 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white">Rider Handover Pad</h3>
                    <p className="text-xs text-blue-400">Order #{order.orderId}</p>
                  </div>
                  <span className="bg-blue-500/20 text-blue-300 font-bold text-xs px-2.5 py-1 rounded-lg border border-blue-500/30">
                    Earn: ₹{order.deliveryFee}
                  </span>
                </div>

                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <p className="text-slate-400">
                    Pickup: <span className="text-white font-medium">{order.sellerName}</span>
                  </p>
                  <p className="text-slate-400">
                    Drop: <span className="text-white font-medium">{order.deliveryAddress}</span>
                  </p>
                  <p className="text-slate-400">
                    Recipient: <span className="text-white font-medium">{order.buyerName} ({order.buyerPhone})</span>
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-semibold text-slate-300 block text-center">
                    Enter Recipient Handover OTP:
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="------"
                    value={courierInputCode}
                    onChange={(e) => setCourierInputCode(e.target.value)}
                    className="w-full bg-slate-900 border-2 border-slate-700 focus:border-blue-500 rounded-2xl py-3 text-center font-mono font-black text-2xl tracking-widest text-white focus:outline-none"
                  />
                  <button
                    disabled={actionLoading || courierInputCode.length < 6}
                    onClick={handleVerifyHandover}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all"
                  >
                    Confirm Handover & Unlock Payment
                  </button>
                </div>
              </div>
            )}

            {/* AUDIT LOG & LIVE WHATSAPP STREAM (2-COL) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* AUDIT LOG TIMELINE */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-emerald-400" />
                  Immutable Cryptographic State Audit Trail
                </h4>
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {order.timeline?.map((event, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60">
                      <span className="flex-shrink-0 text-[10px] font-mono text-slate-500 pt-0.5">
                        {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="font-bold text-emerald-400 uppercase text-[10px] tracking-wider pt-0.5">
                        [{event.status}]
                      </span>
                      <span className="text-slate-300 flex-1">{event.note}</span>
                      <span className="text-[10px] text-slate-500 uppercase font-mono">By: {event.actor}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* LIVE WHATSAPP NOTIFICATION STREAM */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-emerald-900/40 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <span className="text-base">📲</span>
                      Live WhatsApp Phone Stream (Sent to Buyer)
                    </h4>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                      LIVE DISPATCH
                    </span>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {waLogs.length > 0 ? (
                      waLogs.slice(0, 3).map((log) => (
                        <div
                          key={log.id}
                          className="bg-emerald-950/60 border border-emerald-700/50 rounded-2xl p-3.5 text-xs text-slate-100 shadow-sm relative space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-[10px] text-emerald-400 font-mono">
                            <span>To: {log.phone} ({log.recipient})</span>
                            <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ✓✓</span>
                          </div>
                          <p className="whitespace-pre-line leading-relaxed text-slate-200 text-[11px] font-sans">
                            {log.message}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="bg-emerald-950/40 border border-emerald-800/40 rounded-2xl p-4 text-xs text-slate-200 space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-emerald-400 font-mono">
                          <span>To: {order.buyerPhone} (BUYER)</span>
                          <span>Just now • ✓✓</span>
                        </div>
                        <p className="whitespace-pre-line leading-relaxed text-[11px]">
                          {`🔒 *BharosaPay: Escrow Locked!*\n\nHi ${order.buyerName}, your payment of *₹${order.totalAmount}* is securely held in the BharosaPay vault.\n\n🔑 *Your Secret Handover OTP:* *${order.handoverCode}*\n\n⚠️ *Do NOT share this code until you inspect the parcel!*`}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 mt-3 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setShowTwilioModal(true)}
                    className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
                  >
                    <span>⚡ Twilio WhatsApp Dispatch</span>
                  </button>
                  <button
                    onClick={openWhatsAppDirect}
                    className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                  >
                    <span>📲 Open in WhatsApp Web</span>
                  </button>
                </div>
              </div>
            </div>

            {/* TWILIO LIVE DISPATCH MODAL */}
            {showTwilioModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
                <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">📲</span>
                      <h3 className="text-base font-bold text-white">Live Twilio WhatsApp Dispatch</h3>
                    </div>
                    <button
                      onClick={() => setShowTwilioModal(false)}
                      className="text-slate-400 hover:text-white text-lg font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Send real automated WhatsApp alerts directly to any physical phone number using Twilio's Official WhatsApp API:
                  </p>

                  <div className="space-y-1.5 text-xs">
                    <label className="font-semibold text-slate-300 block">Recipient Phone Number (with Country Code):</label>
                    <input
                      type="text"
                      value={testPhone}
                      onChange={(e) => setTestPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
                    <p className="font-bold text-amber-400">⚡ Twilio Sandbox Notice:</p>
                    <p>
                      To receive sandbox messages on WhatsApp, send <code className="text-white bg-slate-800 px-1 py-0.5 rounded">join &lt;your-code&gt;</code> to <b className="text-white">+1 415 523 8886</b> once from your phone.
                    </p>
                  </div>

                  {twilioResult && (
                    <div
                      className={`p-3 rounded-xl border text-xs font-semibold ${
                        twilioResult.success
                          ? 'bg-emerald-950 border-emerald-600 text-emerald-300'
                          : 'bg-amber-950 border-amber-600 text-amber-300'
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
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 flex items-center justify-center gap-1.5"
                    >
                      {twilioSending ? 'Dispatching...' : '🚀 Send Live WhatsApp Alert'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTwilioModal(false)}
                      className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-slate-950 rounded-2xl border border-slate-800">
            <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-400">Loading order state from blockchain/escrow ledger...</p>
          </div>
        )}
      </div>
    </div>
  );
}
