import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Lock,
  ShieldCheck,
  CheckCircle2,
  Zap,
  AlertCircle,
  RefreshCw,
  XCircle,
  Smartphone,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Copy,
  Check,
  Building2,
  CheckCircle,
} from 'lucide-react';
import * as orderService from '../services/order.service.js';

export default function BuyerEscrowPage() {
  const { orderId: paramOrderId } = useParams();
  const [orderId, setOrderId] = useState(paramOrderId || 'TD-94821');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locking, setLocking] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [buyerUpi, setBuyerUpi] = useState('priya@okhdfcbank');
  const [showPinModal, setShowPinModal] = useState(false);
  const [upiPin, setUpiPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Official RBI-Regulated Escrow Nodal Architecture (ICICI Bank E-Escrow)
  const escrowVaultDetails = {
    nodalBank: 'ICICI Bank Ltd (E-Escrow Services)',
    vaultName: 'BharosaPay Tripartite Escrow Nodal Account',
    accountType: 'RBI Regulated P2P Escrow Trust',
    vpa: 'bharosapay.vault@icicibank',
  };

  async function loadOrder(id) {
    if (!id) return;
    try {
      setLoading(true);
      const res = await orderService.fetchOrderById(id);
      setOrder(res);
      if (res?.buyerUpi) setBuyerUpi(res.buyerUpi);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Could not load order. Check Order ID.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (orderId) {
      loadOrder(orderId);
    }
  }, [orderId]);

  function openPinModal() {
    setUpiPin('');
    setPinError('');
    setShowPinModal(true);
  }

  async function handleConfirmPin(e) {
    e.preventDefault();
    if (upiPin.length < 4) {
      setPinError('Please enter your 4 or 6 digit UPI PIN');
      return;
    }
    setShowPinModal(false);
    await executeLock('UPI');
  }

  async function executeLock(method = 'UPI') {
    try {
      setLocking(true);
      const updated = await orderService.lockEscrow(order.orderId, {
        paymentMethod: method,
        buyerUpi,
        paymentRef: `UPI-MANDATE-${Date.now().toString().slice(-8)}`,
      });
      setOrder(updated);
      setFeedback({
        type: 'success',
        text: `₹${updated.totalAmount} locked in ICICI Bank Escrow Vault! Funds are NOT with the seller. Your Secret Handover OTP is ready.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLocking(false);
    }
  }

  async function handleReject() {
    if (
      !window.confirm(
        `Are you sure you want to reject this item? Courier fee (₹${order.deliveryFee}) will be paid to the rider, and item amount (₹${order.itemPrice}) will be refunded immediately.`
      )
    ) {
      return;
    }
    try {
      setLocking(true);
      const updated = await orderService.rejectAtDoor(
        order.orderId,
        'Buyer rejected parcel at doorstep inspection.'
      );
      setOrder(updated);
      setFeedback({
        type: 'warning',
        text: `Item rejected. Courier paid ₹${updated.deliveryFee}, Item price ₹${updated.itemPrice} refunded to ${updated.buyerUpi || 'your UPI'}.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLocking(false);
    }
  }

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="container-page py-6 max-w-xl mx-auto space-y-5">
      {/* Search Header */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-2">Order ID:</label>
        <input
          type="text"
          value={orderId}
          onChange={(e) => setOrderId(e.target.value.toUpperCase())}
          placeholder="TD-XXXXX"
          className="flex-1 font-mono font-bold text-slate-900 text-sm px-2 py-1 rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 uppercase"
        />
        <button
          onClick={() => loadOrder(orderId)}
          className="py-1.5 px-3 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition-colors"
        >
          Look Up
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : feedback.type === 'warning'
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
          <RefreshCw className="h-8 w-8 text-emerald-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Checking BharosaPay Escrow Ledger...</p>
        </div>
      ) : order ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 p-6 text-white text-center relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-[11px] font-bold tracking-wide uppercase mb-2">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              RBI Escrow Nodal Protection
            </div>
            <h1 className="text-2xl font-black tracking-tight">Zero-Trust Delivery Escrow</h1>
            <p className="text-xs text-emerald-100 mt-0.5">
              Social Merchant: <span className="font-bold text-white">{order.sellerName}</span>
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* The Authentic Escrow Protection Callout */}
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 text-amber-950 font-bold">
                <ShieldAlert className="h-4 w-4 text-amber-600 flex-shrink-0" />
                <span>Zero-Trust Escrow Rules:</span>
              </div>
              <p className="text-[11px] text-amber-900 leading-relaxed">
                • <b>Funds are NOT paid to the seller:</b> Your ₹{order.totalAmount} is held in the <b>{escrowVaultDetails.nodalBank}</b>.<br />
                • <b>Seller Receives ₹0 Upfront:</b> The merchant cannot touch a single rupee until you physically inspect the parcel at your doorstep.<br />
                • <b>Automatic Doorstep Settlement:</b> When you give your secret 6-digit OTP to the courier rider, the bank releases ₹{order.itemPrice} to the seller and ₹{order.deliveryFee} to the courier.
              </p>
            </div>

            {/* Parcel & Financial Split Breakdown */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{order.itemTitle}</h3>
                  <p className="text-xs text-slate-500">{order.itemCategory}</p>
                </div>
                <span className="font-black text-slate-900 text-base">₹{order.itemPrice}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-600 pt-2 border-t border-slate-200">
                <span className="flex items-center gap-1">
                  Guaranteed Courier Delivery Fee
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">RTO Protected</span>
                </span>
                <span className="font-semibold">₹{order.deliveryFee}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-sm font-bold">
                <span className="text-slate-900">Total Escrow Pre-Auth Hold</span>
                <span className="text-xl font-black text-emerald-600">₹{order.totalAmount}</span>
              </div>
            </div>

            {/* State A: CREATED -> Authorize UPI Mandate */}
            {order.status === 'CREATED' ? (
              <div className="space-y-5">
                {/* Official Bank Escrow Vault Details Card */}
                <div className="bg-slate-900 text-white p-5 rounded-3xl space-y-3.5 shadow-xl border border-slate-800">
                  <div className="flex items-center justify-between text-[11px] pb-2.5 border-b border-slate-800">
                    <span className="font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="h-4 w-4" /> Bank Escrow Custody Details
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold">
                      UPI 2.0 Pre-Auth
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Escrow Custodian:</span>
                      <span className="font-semibold text-white">{escrowVaultDetails.nodalBank}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Vault Account:</span>
                      <span className="font-mono text-emerald-400 font-bold">{escrowVaultDetails.vpa}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Seller Payout (On Handover):</span>
                      <span className="font-mono text-slate-300">{order.sellerUpi}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">Total Lien Amount:</span>
                      <span className="text-emerald-400 font-black text-sm">₹{order.totalAmount}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 text-center leading-relaxed pt-1">
                    🔒 The funds will be blocked in your account via an <b>RBI Single-Block Mandate</b>. The seller receives ₹0 until delivery is verified.
                  </p>
                </div>

                {/* Buyer UPI ID Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">Your Debiting UPI ID / VPA:</label>
                  <input
                    type="text"
                    value={buyerUpi}
                    onChange={(e) => setBuyerUpi(e.target.value)}
                    placeholder="e.g. yourname@okhdfcbank"
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-mono font-medium focus:outline-none focus:border-emerald-600"
                  />
                  <p className="text-[10px] text-slate-500">
                    A temporary pre-auth lien is placed on this account. Debited only after doorstep inspection.
                  </p>
                </div>

                {/* Primary Authorization Actions */}
                <div className="space-y-2.5 pt-1">
                  <button
                    disabled={locking}
                    onClick={openPinModal}
                    className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-base shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2 transform active:scale-95"
                  >
                    <Lock className="h-5 w-5" />
                    Authorize ₹{order.totalAmount} UPI Pre-Auth Mandate
                  </button>

                  <button
                    disabled={locking}
                    onClick={() => executeLock('UPI')}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                    Quick 1-Click Simulation (Skip PIN Entry)
                  </button>
                </div>
              </div>
            ) : (
              /* State B: ESCROW LOCKED -> Official NPCI Escrow Receipt + 6-digit Secret OTP */
              <div className="space-y-5">
                {/* Official Escrow Badge */}
                <div className="bg-emerald-50 border-2 border-emerald-400/80 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 uppercase tracking-wide">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ₹{order.totalAmount} Blocked in ICICI Escrow Vault
                    </span>
                    <span className="text-[10px] font-mono bg-emerald-200/70 text-emerald-900 px-2 py-0.5 rounded font-bold">
                      Lien UTR: {order.upiUtr || '402891829401'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-700 space-y-1 bg-white p-3 rounded-xl border border-emerald-200">
                    <p className="font-semibold text-slate-900">Vault Custody Proof:</p>
                    <p className="text-[11px] text-slate-600">
                      • <b>Seller has received ₹0.</b><br />
                      • Funds are safely locked in <b>{escrowVaultDetails.nodalBank}</b>.<br />
                      • Payout releases only when you give the 6-digit OTP to the courier at your door.
                    </p>
                  </div>
                </div>

                {/* Secret Handover Code Card */}
                <div className="bg-gradient-to-b from-amber-50 to-amber-100/60 border-2 border-amber-400 rounded-3xl p-5 text-center space-y-3 shadow-inner">
                  <span className="inline-block text-[11px] font-black text-amber-900 uppercase tracking-wider bg-amber-200/80 px-3 py-1 rounded-full">
                    🔑 Your Secret Handover OTP
                  </span>
                  <div className="bg-white py-3.5 px-6 rounded-2xl border border-amber-300 shadow-sm flex items-center justify-center gap-3">
                    <span className="font-mono font-black text-3xl sm:text-4xl text-slate-900 tracking-widest">
                      {order.handoverCode}
                    </span>
                    <button
                      onClick={() => copyCode(order.handoverCode)}
                      className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
                      title="Copy Code"
                    >
                      {copiedCode ? <Check className="h-5 w-5 text-emerald-600" /> : <Copy className="h-5 w-5" />}
                    </button>
                  </div>
                  <div className="bg-rose-50 border border-rose-200 p-2.5 rounded-xl text-left flex items-start gap-2">
                    <ShieldAlert className="h-4 w-4 text-rose-600 mt-0.5 flex-shrink-0" />
                    <p className="text-[11px] text-rose-900 leading-tight font-medium">
                      <b>CRITICAL:</b> Do <b>NOT</b> share this code until the courier hands you the parcel and you inspect it!
                    </p>
                  </div>
                </div>

                {/* Doorstep Rejection Option */}
                {(order.status === 'PICKED_UP' || order.status === 'OUT_FOR_DELIVERY') && (
                  <div className="pt-2">
                    <button
                      disabled={locking}
                      onClick={handleReject}
                      className="w-full py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-300 transition-colors flex items-center justify-center gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Doorstep Inspection Failed? Reject Parcel & Refund ₹{order.itemPrice}
                    </button>
                  </div>
                )}

                {order.status === 'DELIVERED_SETTLED' && (
                  <div className="bg-emerald-50 border border-emerald-300 p-4 rounded-2xl text-center space-y-1">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600 mx-auto" />
                    <p className="text-xs font-bold text-emerald-900">Delivery Verified & Settled!</p>
                    <p className="text-[11px] text-emerald-700">
                      Settlement UTR: <span className="font-mono font-bold">{order.settlementUtr || '419283920192'}</span>
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* Authentic NPCI UPI Mandate Gateway Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-600" />
                <span className="font-black text-slate-900 text-sm">NPCI UPI 2.0 Gateway</span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">RBI Mandate</span>
            </div>

            <div className="text-center py-2 bg-slate-50 rounded-2xl border border-slate-200/80 p-3">
              <p className="text-[11px] text-slate-500">Creating Single-Block Escrow Lien to</p>
              <p className="font-black text-slate-900 text-sm">{escrowVaultDetails.nodalBank}</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">₹{order?.totalAmount}</p>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">VPA: {escrowVaultDetails.vpa}</p>
            </div>

            <form onSubmit={handleConfirmPin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1 text-center">
                  Enter 4 or 6 Digit UPI PIN:
                </label>
                <input
                  autoFocus
                  type="password"
                  maxLength={6}
                  value={upiPin}
                  onChange={(e) => {
                    setUpiPin(e.target.value.replace(/[^0-9]/g, ''));
                    setPinError('');
                  }}
                  placeholder="••••"
                  className="w-full text-center tracking-widest text-2xl font-mono py-2.5 rounded-xl border-2 border-slate-300 focus:border-emerald-600 focus:outline-none"
                />
                {pinError && <p className="text-[11px] text-rose-600 text-center mt-1">{pinError}</p>}
                <p className="text-[10px] text-slate-400 text-center mt-1">
                  (Stage Rehearsal: Enter any digits e.g. <span className="font-mono font-bold">1234</span>)
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-md"
                >
                  Authorize Lien Hold
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}