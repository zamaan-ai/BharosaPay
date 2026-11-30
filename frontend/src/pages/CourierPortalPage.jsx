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
    <div className="container-page py-8 max-w-lg mx-auto space-y-6">
      {/* Header and Rider UPI Wallet Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Rider Guaranteed Delivery Pad
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5">Courier Handover</h1>
        </div>
        <div className="bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-2xl text-right">
          <p className="text-[10px] text-blue-700 font-bold uppercase flex items-center justify-end gap-1">
            <Wallet className="h-3 w-3" /> Payout / Run
          </p>
          <p className="text-base font-black text-blue-900">₹{order?.deliveryFee || 100}</p>
        </div>
      </div>

      {/* Rider UPI Info Bar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-slate-500 font-medium">Payout VPA:</span>
          <span className="font-mono font-bold text-slate-800">{courierUpi}</span>
        </div>
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
          Instant UPI
        </span>
      </div>

      {/* Order Search / Quick Switch */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-2">Order ID:</label>
        <input
          type="text"
          value={orderId}
          onChange={(e) => setOrderId(e.target.value.toUpperCase())}
          placeholder="TD-XXXXX"
          className="flex-1 font-mono font-bold text-slate-900 text-sm px-2 py-1 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 uppercase"
        />
        <button
          onClick={() => loadOrder(orderId)}
          className="py-1.5 px-3 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition-colors"
        >
          Look Up
        </button>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-semibold ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
          <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Retrieving courier route details...</p>
        </div>
      ) : order ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <p className="font-mono font-bold text-slate-900 text-sm">Order #{order.orderId}</p>
              <p className="text-xs text-slate-500">{order.itemTitle}</p>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                order.status === 'DELIVERED_SETTLED'
                  ? 'bg-emerald-100 text-emerald-800'
                  : order.status === 'ESCROW_LOCKED'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-slate-100 text-slate-800'
              }`}
            >
              {order.status}
            </span>
          </div>

          {/* Route info */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-bold text-slate-800">Merchant Pickup:</p>
                <p className="text-slate-600">{order.sellerName} ({order.sellerPhone})</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 pt-2.5 border-t border-slate-200">
              <MapPin className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-bold text-slate-800">Buyer Dropoff:</p>
                <p className="text-slate-600">{order.buyerName} — {order.deliveryAddress}</p>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">Phone: {order.buyerPhone}</p>
              </div>
            </div>
          </div>

          {/* Stepper actions */}
          {order.status === 'CREATED' && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-1">
              <p className="text-xs font-bold text-amber-900">Awaiting Buyer Escrow Pre-Auth</p>
              <p className="text-[11px] text-amber-700">
                Buyer must lock funds before merchant can hand over parcel.
              </p>
            </div>
          )}

          {order.status === 'ESCROW_LOCKED' && (
            <button
              disabled={actionLoading}
              onClick={handlePickup}
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Truck className="h-4 w-4" />
              Pick Up Parcel from Merchant
            </button>
          )}

          {order.status === 'PICKED_UP' && (
            <button
              disabled={actionLoading}
              onClick={handleArrivedDoor}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <MapPin className="h-4 w-4" />
              Confirm Arrival at Buyer Doorstep
            </button>
          )}

          {(order.status === 'OUT_FOR_DELIVERY' || order.status === 'PICKED_UP') && (
            <div className="space-y-3 pt-2">
              <div className="text-center space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  Ask Buyer for 6-Digit Handover Code:
                </label>
                <p className="text-[11px] text-slate-500">
                  Allow customer to inspect the package, then enter the OTP they provide:
                </p>
              </div>

              <input
                type="text"
                maxLength={6}
                placeholder="------"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full rounded-2xl border-2 border-slate-300 focus:border-emerald-600 py-3 text-center font-mono font-black text-3xl tracking-widest text-slate-900 focus:outline-none"
              />

              <button
                disabled={actionLoading || code.length < 6}
                onClick={handleVerify}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-extrabold text-sm shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4" />
                Verify Handover & Collect ₹{order.deliveryFee}
              </button>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <p className="text-[11px] text-slate-500">
                  Stage Demo Secret Code: <span className="font-mono font-bold text-slate-900">{order.handoverCode}</span>
                </p>
              </div>
            </div>
          )}

          {order.status === 'DELIVERED_SETTLED' && (
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-5 text-center space-y-2">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <p className="font-black text-emerald-900 text-base">Delivery Verified & Settled!</p>
              <p className="text-xs text-emerald-800">
                <b>₹{order.deliveryFee}</b> has been credited instantly to your UPI VPA:
              </p>
              <div className="bg-white py-2 px-4 rounded-xl border border-emerald-200 font-mono text-xs font-bold text-slate-900 inline-block">
                {courierUpi} • UTR: {order.settlementUtr || '419283920192'}-R
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}