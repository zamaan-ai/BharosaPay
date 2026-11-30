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
  Sparkles,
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
    <div className="container-page py-6 max-w-xl mx-auto space-y-5 bg-cream-100 min-h-screen text-royal-950">
      {/* Search Header */}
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

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border-2 text-xs font-bold shadow-sm ${
            feedback.type === 'success'
              ? 'bg-royal-50 border-royal-300 text-royal-950'
              : feedback.type === 'warning'
              ? 'bg-gold-50 border-gold-300 text-gold-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 bg-white rounded-3xl border-2 border-cream-200 shadow-sm">
          <RefreshCw className="h-8 w-8 text-gold-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-cream-900/70 font-semibold">Checking BharosaPay Escrow Ledger...</p>
        </div>
      ) : order ? (
        <div className="bg-white rounded-3xl border-2 border-cream-200 shadow-xl overflow-hidden">
          {/* Header Banner - Royal Green & Gold */}
          <div className="bg-royal-950 p-6 text-cream-50 text-center relative border-b border-gold-500/30">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-royal-900 border border-gold-500/40 text-[11px] font-bold tracking-wide uppercase mb-2 text-gold-300 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-gold-400" />
              RBI Escrow Nodal Protection
            </div>
            <h1 className="text-2xl font-black tracking-tight text-cream-50">Zero-Trust Delivery Escrow</h1>
            <p className="text-xs text-cream-200/80 mt-0.5">
              Social Merchant: <span className="font-bold text-cream-50">{order.sellerName}</span>
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* The Authentic Escrow Protection Callout */}
            <div className="bg-gold-50/70 border-2 border-gold-300 rounded-2xl p-4 text-xs space-y-2 text-gold-950 shadow-sm">
              <div className="flex items-center gap-2 font-black">
                <ShieldAlert className="h-4 w-4 text-gold-700 flex-shrink-0" />
                <span>Zero-Trust Escrow Rules:</span>
              </div>
              <p className="text-[11px] text-cream-900 leading-relaxed font-medium">
                • <b>Funds are NOT paid to the seller:</b> Your ₹{order.totalAmount} is held in the <b>{escrowVaultDetails.nodalBank}</b>.<br />
                • <b>Seller Receives ₹0 Upfront:</b> The merchant cannot touch a single rupee until you physically inspect the parcel at your doorstep.<br />
                • <b>Automatic Doorstep Settlement:</b> When you give your secret 6-digit OTP to the courier rider, the bank releases ₹{order.itemPrice} to the seller and ₹{order.deliveryFee} to the courier.
              </p>
            </div>

            {/* Parcel & Financial Split Breakdown */}
            <div className="bg-cream-50 p-4 rounded-2xl border border-cream-200 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-black text-royal-950 text-sm">{order.itemTitle}</h3>
                  <p className="text-xs text-cream-900/70">{order.itemCategory}</p>
                </div>
                <span className="font-black text-royal-950 text-base">₹{order.itemPrice}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-cream-900/80 pt-2 border-t border-cream-200">
                <span className="flex items-center gap-1 font-medium">
                  Guaranteed Courier Delivery Fee
                  <span className="text-[10px] bg-royal-100 text-royal-900 border border-royal-200 px-1.5 py-0.5 rounded font-bold">RTO Protected</span>
                </span>
                <span className="font-bold">₹{order.deliveryFee}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-cream-200 text-sm font-bold">
                <span className="text-royal-950">Total Escrow Pre-Auth Hold</span>
                <span className="text-xl font-black text-royal-900">₹{order.totalAmount}</span>
              </div>
            </div>

            {/* State A: CREATED -> Authorize UPI Mandate */}
            {order.status === 'CREATED' ? (
              <div className="space-y-5">
                {/* Official Bank Escrow Vault Details Card */}
                <div className="bg-royal-950 text-cream-50 p-5 rounded-3xl space-y-3.5 shadow-xl border-2 border-gold-500/35">
                  <div className="flex items-center justify-between text-[11px] pb-2.5 border-b border-royal-800">
                    <span className="font-bold text-gold-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="h-4 w-4" /> Bank Escrow Custody Details
                    </span>
                    <span className="bg-gold-500/20 text-gold-300 border border-gold-500/40 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold">
                      UPI 2.0 Pre-Auth
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-royal-800">
                      <span className="text-cream-300/70">Escrow Custodian:</span>
                      <span className="font-bold text-cream-50">{escrowVaultDetails.nodalBank}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-royal-800">
                      <span className="text-cream-300/70">Vault Account:</span>
                      <span className="font-mono text-gold-400 font-bold">{escrowVaultDetails.vpa}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-royal-800">
                      <span className="text-cream-300/70">Seller Payout (On Handover):</span>
                      <span className="font-mono text-cream-200">{order.sellerUpi}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-cream-300/70">Total Lien Amount:</span>
                      <span className="text-gold-400 font-black text-sm">₹{order.totalAmount}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-cream-200/80 text-center leading-relaxed pt-1">
                    🔒 Funds will be blocked in your bank via an <b>RBI Single-Block Mandate</b>. The seller receives ₹0 until delivery is verified.
                  </p>
                </div>

                {/* Buyer UPI ID Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-royal-900 block">Your Debiting UPI ID / VPA:</label>
                  <input
                    type="text"
                    value={buyerUpi}
                    onChange={(e) => setBuyerUpi(e.target.value)}
                    placeholder="e.g. yourname@okhdfcbank"
                    className="w-full rounded-xl border border-cream-300 bg-cream-50/50 p-2.5 text-xs font-mono font-bold text-royal-950 focus:outline-none focus:border-gold-500"
                  />
                  <p className="text-[10px] text-cream-900/70">
                    A temporary pre-auth lien is placed on this account. Debited only after doorstep inspection.
                  </p>
                </div>

                {/* Primary Authorization Actions */}
                <div className="space-y-2.5 pt-1">
                  <button
                    disabled={locking}
                    onClick={openPinModal}
                    className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 hover:brightness-105 text-royal-950 font-black text-base shadow-xl border border-gold-300 transition-all flex items-center justify-center gap-2 transform active:scale-95"
                  >
                    <Lock className="h-5 w-5 fill-royal-950/20" />
                    Authorize ₹{order.totalAmount} UPI Pre-Auth Mandate
                  </button>

                  <button
                    disabled={locking}
                    onClick={() => executeLock('UPI')}
                    className="w-full py-2.5 rounded-xl bg-cream-200 hover:bg-cream-300 text-royal-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <CheckCircle className="h-3.5 w-3.5 text-royal-800" />
                    Quick 1-Click Simulation (Skip PIN Entry)
                  </button>
                </div>
              </div>
            ) : (
              /* State B: ESCROW LOCKED -> Official NPCI Escrow Receipt + 6-digit Secret OTP */
              <div className="space-y-5">
                {/* Official Escrow Badge */}
                <div className="bg-royal-50 border-2 border-royal-200 p-4 rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-black text-royal-950">
                      <CheckCircle2 className="h-4 w-4 text-royal-800" />
                      ₹{order.totalAmount} Pre-Auth Lien Placed
                    </span>
                    <span className="text-[10px] font-mono bg-royal-100 text-royal-900 px-2 py-0.5 rounded font-bold border border-royal-300">
                      Lien UTR: {order.upiUtr || '402891829401'}
                    </span>
                  </div>
                  <div className="text-xs text-cream-900 space-y-1 bg-white p-3 rounded-xl border border-cream-200">
                    <p className="font-bold text-royal-950">Vault Custody Proof:</p>
                    <p className="text-[11px] text-cream-900/80">
                      • <b>Seller has received ₹0.</b><br />
                      • Funds are safely locked in <b>{escrowVaultDetails.nodalBank}</b>.<br />
                      • Payout releases only when you give the 6-digit OTP to the courier at your door.
                    </p>
                  </div>
                </div>

                {/* THE SECRET HANDOVER OTP CARD */}
                <div className="bg-royal-950 border-2 border-gold-400 p-6 rounded-3xl text-center space-y-3.5 shadow-2xl relative overflow-hidden text-cream-50">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-[10px] font-black uppercase tracking-wider border border-gold-500/40">
                    <Sparkles className="h-3.5 w-3.5 text-gold-400" />
                    Doorstep Verification Secret
                  </div>
                  <h4 className="text-sm font-bold text-cream-200">Your Secret Handover OTP</h4>

                  <div className="py-2">
                    <span className="text-4xl sm:text-5xl font-mono font-black tracking-widest text-gold-400 select-all drop-shadow-md">
                      {order.handoverCode || '482910'}
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyCode(order.handoverCode || '482910')}
                      className="py-1.5 px-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-royal-950 font-black text-xs hover:brightness-105 flex items-center gap-1.5 transition-all shadow-md"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedCode ? 'Copied OTP!' : 'Copy OTP'}
                    </button>
                  </div>

                  <div className="bg-royal-900/90 border border-gold-500/30 p-2.5 rounded-xl">
                    <p className="text-[11px] text-gold-300 leading-tight font-medium">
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
                  <div className="bg-royal-50 border-2 border-royal-200 p-4 rounded-2xl text-center space-y-1">
                    <CheckCircle2 className="h-6 w-6 text-royal-800 mx-auto" />
                    <p className="text-xs font-bold text-royal-950">Delivery Verified & Settled!</p>
                    <p className="text-[11px] text-royal-800">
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
        <div className="fixed inset-0 z-50 bg-royal-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border-2 border-gold-500/40 space-y-4 text-royal-950">
            <div className="flex items-center justify-between pb-3 border-b border-cream-200">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-gold-500" />
                <span className="font-black text-royal-950 text-sm">NPCI UPI 2.0 Gateway</span>
              </div>
              <span className="text-[10px] font-bold text-royal-800 bg-royal-100 px-2 py-0.5 rounded-full border border-royal-200 uppercase tracking-wider">
                RBI Mandate
              </span>
            </div>

            <div className="text-center py-2.5 bg-cream-50 rounded-2xl border border-cream-200 p-3">
              <p className="text-[11px] text-cream-900/70">Creating Single-Block Escrow Lien to</p>
              <p className="font-black text-royal-950 text-sm">{escrowVaultDetails.nodalBank}</p>
              <p className="text-2xl font-black text-royal-900 mt-1">₹{order?.totalAmount}</p>
              <p className="text-[10px] text-cream-900/60 font-mono mt-0.5">VPA: {escrowVaultDetails.vpa}</p>
            </div>

            <form onSubmit={handleConfirmPin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-royal-900 block mb-1 text-center">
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
                  className="w-full text-center tracking-widest text-2xl font-mono py-2.5 rounded-xl border-2 border-cream-300 focus:border-gold-500 focus:outline-none"
                />
                {pinError && <p className="text-[11px] text-rose-600 text-center mt-1">{pinError}</p>}
                <p className="text-[10px] text-cream-900/60 text-center mt-1">
                  (Stage Rehearsal: Enter any digits e.g. <span className="font-mono font-bold text-royal-950">1234</span>)
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-cream-100 text-royal-950 text-xs font-bold hover:bg-cream-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-royal-900 text-gold-300 border border-gold-500/50 text-xs font-bold hover:bg-royal-850 shadow-md"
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
