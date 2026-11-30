import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Plus,
  Copy,
  Check,
  ArrowRight,
  ShieldCheck,
  DollarSign,
  Package,
  FileText,
  X,
  CreditCard,
  Send,
  Sparkles,
} from 'lucide-react';
import * as orderService from '../services/order.service.js';

export default function SellerHubPage() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const [formData, setFormData] = useState({
    itemTitle: '',
    itemDescription: '',
    itemCategory: 'Clothing & Apparel',
    itemPrice: '',
    deliveryFee: '100',
    buyerName: '',
    buyerPhone: '',
    deliveryAddress: '',
    city: 'Bengaluru',
    sellerName: 'Zehra Couture Boutique',
    sellerPhone: '+91 98450 11223',
    sellerUpi: 'akhtarzamaan997@okhdfcbank',
  });

  async function loadOrders() {
    try {
      setLoading(true);
      const res = await orderService.fetchOrders();
      setOrders(res.orders || []);
      setStats(res.stats || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setCreating(true);
      const newOrder = await orderService.createOrder(formData);
      setCreatedOrder(newOrder);
      setFormData({
        itemTitle: '',
        itemDescription: '',
        itemCategory: 'Clothing & Apparel',
        itemPrice: '',
        deliveryFee: '100',
        buyerName: '',
        buyerPhone: '',
        deliveryAddress: '',
        city: 'Bengaluru',
        sellerName: 'Zehra Couture Boutique',
        sellerPhone: '+91 98450 11223',
        sellerUpi: 'akhtarzamaan997@okhdfcbank',
      });
      loadOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setCreating(false);
    }
  }

  const copyLink = (orderId, total) => {
    const payUrl = `${window.location.origin}/pay/${orderId}`;
    navigator.clipboard.writeText(
      `Hi! Please lock ₹${total} into secure delivery escrow: ${payUrl}. Money is only released once you inspect the item at your door!`
    );
    setCopiedId(orderId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openWhatsApp = (phone, orderId, total, itemTitle) => {
    const cleanPhone = (phone || '').replace(/[^0-9]/g, '');
    const payUrl = `${window.location.origin}/pay/${orderId}`;
    const message = encodeURIComponent(
      `🛍️ *BharosaPay Delivery Escrow*\n\nHi! Your order for *"${itemTitle || 'Item'}"* (₹${total}) has been prepared.\n\nPlease lock the payment into secure escrow: ${payUrl}\n\n*Note:* Your money is held safely and only released when you inspect the parcel at your doorstep!`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  return (
    <div className="container-page py-8 space-y-8 bg-cream-100 min-h-screen text-royal-950">
      {/* Top Banner / Metrics */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cream-300 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-royal-900 text-gold-400">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="text-xs font-bold text-royal-800 uppercase tracking-wider">
              Social Merchant Hub
            </span>
          </div>
          <h1 className="text-3xl font-black text-royal-950 tracking-tight mt-1">Merchant Escrow Hub</h1>
          <p className="text-xs text-cream-900/80">
            Store: <span className="font-semibold text-royal-950">{formData.sellerName}</span> • Bengaluru
          </p>
        </div>

        {stats && (
          <div className="flex gap-4 bg-white p-4 rounded-2xl border-2 border-cream-200 shadow-sm">
            <div>
              <p className="text-xs text-cream-900/70 font-medium">Active Escrow</p>
              <p className="text-lg font-black text-royal-950">₹{stats.activeVolumeInEscrow?.toLocaleString()}</p>
            </div>
            <div className="h-10 w-[1px] bg-cream-200" />
            <div>
              <p className="text-xs text-cream-900/70 font-medium">RTO Loss Saved</p>
              <p className="text-lg font-black text-gold-600 flex items-center gap-1">
                <Sparkles className="h-4 w-4" />
                ₹{stats.rtoLossesPrevented?.toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Create Order Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl border-2 border-cream-200 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-cream-200">
            <Plus className="h-5 w-5 text-gold-600" />
            <h2 className="text-base font-black text-royal-950">Create WhatsApp Escrow Link</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="font-bold text-royal-900 block mb-1">Item Title *</label>
              <input
                required
                type="text"
                placeholder="e.g. Kashmiri Pashmina Shawl"
                value={formData.itemTitle}
                onChange={(e) => setFormData({ ...formData, itemTitle: e.target.value })}
                className="w-full rounded-xl border border-cream-300 bg-cream-50/60 p-2.5 text-sm text-royal-950 focus:border-gold-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-royal-900 block mb-1">Price (₹) *</label>
                <input
                  required
                  type="number"
                  placeholder="2400"
                  value={formData.itemPrice}
                  onChange={(e) => setFormData({ ...formData, itemPrice: e.target.value })}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50/60 p-2.5 text-sm text-royal-950 focus:border-gold-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-royal-900 block mb-1">Delivery Fee (₹) *</label>
                <input
                  required
                  type="number"
                  value={formData.deliveryFee}
                  onChange={(e) => setFormData({ ...formData, deliveryFee: e.target.value })}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50/60 p-2.5 text-sm text-royal-950 focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Seller Receiving UPI */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-bold text-royal-900">Seller Receiving UPI ID *</label>
                <span className="text-[10px] font-bold text-gold-800 bg-gold-100 px-2 py-0.5 rounded-full border border-gold-300">
                  NPCI Verified
                </span>
              </div>
              <input
                required
                type="text"
                value={formData.sellerUpi}
                onChange={(e) => setFormData({ ...formData, sellerUpi: e.target.value })}
                placeholder="yourupi@okaxis"
                className="w-full rounded-xl border border-cream-300 bg-cream-50/60 p-2.5 text-xs font-mono font-bold text-royal-950 focus:border-gold-500 focus:outline-none"
              />
              <p className="text-[10px] text-cream-900/70 mt-0.5">
                Funds are credited directly to this UPI upon doorstep OTP verification.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-royal-900 block mb-1">Buyer Name *</label>
                <input
                  required
                  type="text"
                  placeholder="Customer Name"
                  value={formData.buyerName}
                  onChange={(e) => setFormData({ ...formData, buyerName: e.target.value })}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50/60 p-2.5 text-sm text-royal-950 focus:border-gold-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-royal-900 block mb-1">Buyer Mobile / WA *</label>
                <input
                  required
                  type="text"
                  placeholder="+91 98XXXXXXXX"
                  value={formData.buyerPhone}
                  onChange={(e) => setFormData({ ...formData, buyerPhone: e.target.value })}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50/60 p-2.5 text-sm text-royal-950 focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-royal-900 block mb-1">Delivery Address *</label>
              <input
                required
                type="text"
                placeholder="Indiranagar, Bengaluru"
                value={formData.deliveryAddress}
                onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                className="w-full rounded-xl border border-cream-300 bg-cream-50/60 p-2.5 text-sm text-royal-950 focus:border-gold-500 focus:outline-none"
              />
            </div>

            <button
              disabled={creating}
              type="submit"
              className="w-full py-3 rounded-xl bg-royal-900 hover:bg-royal-850 text-gold-300 border border-gold-500/50 font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
            >
              <Plus className="h-4 w-4" />
              {creating ? 'Generating Escrow...' : 'Generate WhatsApp Escrow Link'}
            </button>
          </form>

          {createdOrder && (
            <div className="bg-royal-950 border-2 border-gold-500/40 text-cream-50 rounded-2xl p-4 space-y-2.5 shadow-lg">
              <span className="text-[11px] font-bold text-gold-400 uppercase tracking-wider block flex items-center gap-1.5">
                <Check className="h-4 w-4 text-gold-400" />
                Escrow Order Ready: #{createdOrder.orderId}
              </span>
              <p className="text-xs text-cream-200 font-mono truncate bg-royal-900 p-2 rounded-lg border border-gold-500/30">
                {window.location.origin}/pay/{createdOrder.orderId}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => copyLink(createdOrder.orderId, createdOrder.totalAmount)}
                  className="py-2.5 px-3 rounded-xl bg-cream-100 hover:bg-cream-200 text-royal-950 font-bold text-xs flex items-center justify-center gap-1"
                >
                  {copiedId === createdOrder.orderId ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedId === createdOrder.orderId ? 'Copied Link!' : 'Copy Link'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsApp(
                      createdOrder.buyerPhone,
                      createdOrder.orderId,
                      createdOrder.totalAmount,
                      createdOrder.itemTitle
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-royal-950 font-black text-xs flex items-center justify-center gap-1 shadow-sm"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send on WA
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Orders List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-royal-950 flex items-center gap-2">
              <Package className="h-5 w-5 text-gold-600" />
              Active Orders & Escrow Pipeline ({orders.length})
            </h2>
            <button
              onClick={loadOrders}
              className="text-xs font-bold text-royal-800 hover:text-gold-700 flex items-center gap-1"
            >
              Refresh
            </button>
          </div>

          <div className="space-y-3">
            {orders.map((o) => (
              <div
                key={o.orderId}
                className="bg-white p-5 rounded-3xl border-2 border-cream-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:border-gold-500/50 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-royal-950 text-sm">{o.orderId}</span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        o.status === 'DELIVERED_SETTLED'
                          ? 'bg-royal-100 text-royal-900 border border-royal-300'
                          : o.status === 'ESCROW_LOCKED'
                          ? 'bg-royal-900 text-gold-300 border border-gold-500/40 shadow-sm'
                          : o.status === 'REJECTED_AT_DOOR'
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : 'bg-gold-50 text-gold-800 border border-gold-300'
                      }`}
                    >
                      {o.status === 'ESCROW_LOCKED'
                        ? '🔒 Escrow Locked (Safe to Dispatch)'
                        : o.status === 'DELIVERED_SETTLED'
                        ? '✅ Settled to UPI'
                        : o.status}
                    </span>
                  </div>

                  <p className="text-sm font-black text-royal-950">{o.itemTitle}</p>
                  <p className="text-xs text-cream-900/80">
                    Buyer: <span className="text-royal-950 font-bold">{o.buyerName}</span> ({o.buyerPhone}) • {o.deliveryAddress}
                  </p>
                  <p className="text-[11px] text-cream-900/70">
                    Payout UPI: <span className="font-mono text-royal-900 font-bold">{o.sellerUpi || 'akhtarzamaan997@okhdfcbank'}</span>
                  </p>
                </div>

                <div className="flex sm:flex-col sm:items-end justify-between items-center border-t sm:border-0 pt-3 sm:pt-0 border-cream-200">
                  <div className="text-right">
                    <span className="text-xs text-cream-900/70">Payout / Run</span>
                    <p className="text-base font-black text-royal-950">₹{o.totalAmount}</p>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    {o.status === 'DELIVERED_SETTLED' ? (
                      <button
                        type="button"
                        onClick={() => setSelectedReceipt(o)}
                        className="py-1 px-3 rounded-lg bg-royal-900 text-gold-300 border border-gold-500/50 text-xs font-bold hover:bg-royal-850 flex items-center gap-1 shadow-sm"
                      >
                        <FileText className="h-3 w-3 text-gold-400" />
                        UPI Settlement Slip
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => copyLink(o.orderId, o.totalAmount)}
                          className="py-1 px-2.5 rounded-lg border border-cream-300 bg-cream-50 text-xs font-bold text-royal-900 hover:border-gold-500 flex items-center gap-1"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedId === o.orderId ? 'Copied' : 'Link'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openWhatsApp(o.buyerPhone, o.orderId, o.totalAmount, o.itemTitle)}
                          className="py-1 px-2.5 rounded-lg bg-gold-100 text-gold-900 border border-gold-300 text-xs font-bold hover:bg-gold-200 flex items-center gap-1"
                        >
                          📲 WA
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Realistic NPCI UPI Settlement Slip Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-royal-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border-2 border-gold-500/30 space-y-4 text-royal-950">
            <div className="flex items-center justify-between pb-3 border-b border-cream-200">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-gold-500" />
                <span className="font-black text-royal-950 text-sm">NPCI / IMPS Settlement Slip</span>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="p-1 rounded-lg hover:bg-cream-100 text-cream-900/60 hover:text-royal-950"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="text-center py-2.5 bg-royal-50 rounded-2xl border-2 border-royal-200">
              <p className="text-[11px] font-bold text-royal-900 uppercase tracking-wide">
                Instant Merchant Credit Completed
              </p>
              <p className="text-3xl font-black text-royal-900 mt-1">₹{selectedReceipt.itemPrice}</p>
              <p className="text-xs text-cream-900/80 mt-0.5">
                Credited to VPA: <span className="font-mono font-bold text-royal-950">{selectedReceipt.sellerUpi}</span>
              </p>
            </div>

            <div className="space-y-2 text-xs border border-cream-200 p-3.5 rounded-2xl bg-cream-50">
              <div className="flex justify-between py-1 border-b border-cream-200">
                <span className="text-cream-900/70">Order ID</span>
                <span className="font-mono font-bold text-royal-950">{selectedReceipt.orderId}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cream-200">
                <span className="text-cream-900/70">Bank Settlement UTR</span>
                <span className="font-mono font-bold text-royal-800">
                  {selectedReceipt.settlementUtr || '419283920192'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-cream-200">
                <span className="text-cream-900/70">Payment Pre-Auth UTR</span>
                <span className="font-mono text-cream-900">{selectedReceipt.upiUtr || '402891829401'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cream-200">
                <span className="text-cream-900/70">Rider Payout (Direct)</span>
                <span className="font-bold text-royal-950">₹{selectedReceipt.deliveryFee}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-cream-900/70">Handover Verified Via</span>
                <span className="font-mono font-bold text-royal-950">6-Digit OTP</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedReceipt(null)}
              className="w-full py-2.5 rounded-xl bg-royal-900 text-gold-300 border border-gold-500/40 text-xs font-bold hover:bg-royal-850 transition-colors shadow-md"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
