import React, { useState, useEffect } from 'react';
import {
  Truck,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Phone,
  Lock,
  RefreshCw,
  Wallet,
  ArrowRight,
  DollarSign,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import * as orderService from '../services/order.service.js';

export default function CourierPortalPage() {
  const [orderId, setOrderId] = useState('TD-94821');
  const [order, setOrder] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [courierUpi, setCourierUpi] = useState('rider.ravi@okaxis');
  const [walletBalance, setWalletBalance] = useState(100);

  async function loadOrder(id) {
    if (!id) return;
    try {
      setLoading(true);
      const res = await orderService.fetchOrderById(id);
      setOrder(res);
      if (res?.courierUpi) setCourierUpi(res.courierUpi);
      if (res?.status === 'DELIVERED_SETTLED') {
        setWalletBalance((prev) => prev + (res.deliveryFee || 100));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder(orderId);
  }, [orderId]);

  async function handlePickup() {
    try {
      setActionLoading(true);
      const updated = await orderService.markPickup(order.orderId, {
        courierName: 'Ravi Kumar (Express Rider)',
        courierPhone: '+91 91234 56780',
        courierUpi,
      });
      setOrder(updated);
      setMessage({
        type: 'success',
        text: `Parcel picked up! Delivery fee of ₹${updated.deliveryFee} is guaranteed in Escrow.`,
      });
    } catch (e) {
      setMessage({ type: 'error', text: e.message });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleArrivedDoor() {
    try {
      setActionLoading(true);
      const updated = await orderService.markOutForDelivery(order.orderId);
      setOrder(updated);
      setMessage({
        type: 'success',
        text: 'Arrived at doorstep! Allow buyer to inspect parcel, then enter their 6-digit OTP.',
      });
    } catch (e) {
      setMessage({ type: 'error', text: e.message });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleVerify() {
    try {
      setActionLoading(true);
      const updated = await orderService.verifyHandover(order.orderId, code);
      setOrder(updated);
      setCode('');
      setWalletBalance((prev) => prev + updated.deliveryFee);
      setMessage({
        type: 'success',
        text: `Handover verified! ₹${updated.deliveryFee} credited instantly to your UPI (${courierUpi}) via NPCI IMPS!`,
      });
    } catch (e) {
      setMessage({ type: 'error', text: e.message });
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="container-page py-8 max-w-lg mx-auto space-y-6 bg-cream-100 min-h-screen text-royal-950">
      {/* Header and Rider UPI Wallet Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-royal-900 bg-gold-100 border border-gold-300 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Rider Guaranteed Delivery Pad
          </span>
          <h1 className="text-2xl font-black text-royal-950 mt-1">Courier Handover</h1>
        </div>
        <div className="bg-royal-950 border-2 border-gold-500/40 text-cream-50 px-4 py-2 rounded-2xl text-right shadow-md">
          <p className="text-[10px] text-gold-400 font-bold uppercase flex items-center justify-end gap-1">
            <Wallet className="h-3 w-3" /> Payout / Run
          </p>
          <p className="text-base font-black text-cream-50">₹{order?.deliveryFee || 100}</p>
        </div>
      </div>

      {/* Rider UPI Info Bar */}
      <div className="bg-white p-3.5 rounded-2xl border-2 border-cream-200 shadow-sm flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-gold-500 animate-pulse" />
          <span className="text-cream-900/70 font-semibold">Payout VPA:</span>
          <span className="font-mono font-bold text-royal-950">{courierUpi}</span>
        </div>
        <span className="text-[10px] font-bold text-royal-900 bg-royal-100 px-2.5 py-0.5 rounded-full border border-royal-200">
          Instant UPI
        </span>
      </div>

      {/* Order Search / Quick Switch */}
      <div className="bg-white p-3.5 rounded-2xl border-2 border-cream-200 shadow-sm flex items-center gap-2">
        <label className="text-xs font-bold text-royal-800 uppercase tracking-wider pl-2">Order ID:</label>
        <input
          type="text"
          value={orderId}
          onChange={(e) => setOrderId(e.target.value.toUpperCase())}
          placeholder="TD-XXXXX"
          className="flex-1 font-mono font-black text-royal-950 text-sm px-2.5 py-1 rounded-xl border border-cream-300 bg-cream-50/50 focus:outline-none focus:border-gold-500 uppercase"
        />
        <button
          onClick={() => loadOrder(orderId)}
          className="py-1.5 px-4 bg-royal-900 text-gold-300 border border-gold-500/40 text-xs font-bold rounded-xl hover:bg-royal-850 transition-colors shadow-sm"
        >
          Look Up
        </button>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-2xl border-2 text-xs font-bold shadow-sm ${
            message.type === 'success'
              ? 'bg-royal-50 border-royal-300 text-royal-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 bg-white rounded-3xl border-2 border-cream-200 shadow-sm">
          <RefreshCw className="h-8 w-8 text-gold-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-cream-900/70 font-semibold">Retrieving courier route details...</p>
        </div>
      ) : order ? (
        <div className="bg-white rounded-3xl border-2 border-cream-200 shadow-xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-cream-200">
            <div>
              <p className="font-mono font-black text-royal-950 text-sm">Order #{order.orderId}</p>
              <p className="text-xs text-cream-900/70">{order.itemTitle}</p>
            </div>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                order.status === 'DELIVERED_SETTLED'
                  ? 'bg-royal-100 text-royal-900 border border-royal-300'
                  : order.status === 'ESCROW_LOCKED'
                  ? 'bg-royal-900 text-gold-300 border border-gold-500/40 shadow-sm'
                  : 'bg-cream-100 text-royal-900 border border-cream-300'
              }`}
            >
              {order.status}
            </span>
          </div>

          {/* Route info */}
          <div className="bg-cream-50 p-4 rounded-2xl border border-cream-200 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-gold-700 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-bold text-royal-950">Merchant Pickup:</p>
                <p className="text-cream-900/80">{order.sellerName} ({order.sellerPhone})</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 pt-2.5 border-t border-cream-200">
              <MapPin className="h-4 w-4 text-royal-800 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-bold text-royal-950">Buyer Dropoff:</p>
                <p className="text-cream-900/80">{order.buyerName} — {order.deliveryAddress}</p>
                <p className="text-[11px] text-cream-900/60 font-mono mt-0.5">Phone: {order.buyerPhone}</p>
              </div>
            </div>
          </div>

          {/* Stepper actions */}
          {order.status === 'CREATED' && (
            <div className="p-4 rounded-2xl bg-gold-50/80 border-2 border-gold-200 text-center space-y-1">
              <p className="text-xs font-bold text-gold-950">Awaiting Buyer Escrow Pre-Auth</p>
              <p className="text-[11px] text-cream-900/80">
                Buyer must lock funds before merchant can hand over parcel.
              </p>
            </div>
          )}

          {order.status === 'ESCROW_LOCKED' && (
            <button
              disabled={actionLoading}
              onClick={handlePickup}
              className="w-full py-3.5 rounded-2xl bg-royal-900 hover:bg-royal-850 text-gold-300 border border-gold-500/50 font-black text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Truck className="h-4 w-4" />
              Confirm Pickup from Merchant
            </button>
          )}

          {order.status === 'PICKED_UP' && (
            <button
              disabled={actionLoading}
              onClick={handleArrivedDoor}
              className="w-full py-3.5 rounded-2xl bg-royal-850 hover:bg-royal-800 text-gold-300 border border-gold-400 font-black text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <MapPin className="h-4 w-4" />
              Confirm Arrival at Buyer Doorstep
            </button>
          )}

          {(order.status === 'OUT_FOR_DELIVERY' || order.status === 'PICKED_UP') && (
            <div className="space-y-3 pt-2">
              <div className="text-center space-y-1">
                <label className="text-xs font-black text-royal-950 block">
                  Ask Buyer for 6-Digit Handover Code:
                </label>
                <p className="text-[11px] text-cream-900/70">
                  Allow customer to inspect the package, then enter the OTP they provide:
                </p>
              </div>

              <input
                type="text"
                maxLength={6}
                placeholder="------"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full rounded-2xl border-2 border-cream-300 focus:border-gold-500 py-3 text-center font-mono font-black text-3xl tracking-widest text-royal-950 bg-cream-50/50 focus:outline-none"
              />

              <button
                disabled={actionLoading || code.length < 6}
                onClick={handleVerify}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 text-royal-950 font-black text-sm shadow-xl border border-gold-300 disabled:opacity-40 transition-all flex items-center justify-center gap-2 hover:brightness-105"
              >
                <CheckCircle2 className="h-4 w-4 fill-royal-950/20" />
                Verify Handover & Collect ₹{order.deliveryFee}
              </button>

              <div className="p-2.5 rounded-xl bg-cream-50 border border-cream-200 text-center">
                <p className="text-[11px] text-cream-900/70">
                  Stage Demo Secret Code: <span className="font-mono font-black text-royal-950">{order.handoverCode}</span>
                </p>
              </div>
            </div>
          )}

          {order.status === 'DELIVERED_SETTLED' && (
            <div className="bg-royal-950 border-2 border-gold-400 text-cream-50 rounded-3xl p-6 text-center space-y-2 shadow-2xl">
              <CheckCircle2 className="h-10 w-10 text-gold-400 mx-auto" />
              <p className="font-black text-cream-50 text-base">Delivery Verified & Settled!</p>
              <p className="text-xs text-cream-200/80">
                <b className="text-gold-400">₹{order.deliveryFee}</b> has been credited instantly to your UPI VPA:
              </p>
              <div className="bg-royal-900 py-2 px-4 rounded-xl border border-gold-500/40 font-mono text-xs font-bold text-gold-300 inline-block shadow-inner">
                {courierUpi} • UTR: {order.settlementUtr || '419283920192'}-R
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
