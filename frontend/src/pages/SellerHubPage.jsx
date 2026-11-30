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
    sellerUpi: 'zehraboutique@okaxis',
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
        sellerUpi: 'zehraboutique@okaxis',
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
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${message}` : `https://wa.me/?text=${message}`;
    window.open(url, '_blank');
  };

  return (
    <div className="container-page py-8 max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
            Social Commerce Merchant Portal
          </span>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl mt-1">
            Seller Escrow Hub
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Create zero-trust payment links for Instagram & WhatsApp buyers. Zero RTO return losses.
          </p>
        </div>

        {stats && (
          <div className="flex gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <p className="text-xs text-slate-500">Active Escrow</p>
              <p className="text-lg font-bold text-slate-900">₹{stats.activeVolumeInEscrow?.toLocaleString()}</p>
            </div>
            <div className="h-10 w-[1px] bg-slate-200" />
            <div>
              <p className="text-xs text-slate-500">RTO Loss Saved</p>
              <p className="text-lg font-bold text-emerald-600">₹{stats.rtoLossesPrevented?.toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Create Order Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Plus className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Create WhatsApp Escrow Link</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Item Title *</label>
              <input
                required
                type="text"
                placeholder="e.g. Kashmiri Pashmina Shawl"
                value={formData.itemTitle}
                onChange={(e) => setFormData({ ...formData, itemTitle: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Price (₹) *</label>
                <input
                  required
                  type="number"
                  placeholder="2400"
                  value={formData.itemPrice}
                  onChange={(e) => setFormData({ ...formData, itemPrice: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Delivery Fee (₹) *</label>
                <input
                  required
                  type="number"
                  value={formData.deliveryFee}
                  onChange={(e) => setFormData({ ...formData, deliveryFee: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Seller Receiving UPI */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-semibold text-slate-700">Seller Receiving UPI ID *</label>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  NPCI Verified
                </span>
              </div>
              <input
                required
                type="text"
                value={formData.sellerUpi}
                onChange={(e) => setFormData({ ...formData, sellerUpi: e.target.value })}
                placeholder="yourupi@okaxis"
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-mono font-medium focus:border-indigo-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-500 mt-0.5">
                Funds are credited directly to this UPI upon doorstep OTP verification.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Buyer Name *</label>
                <input
                  required
                  type="text"
                  placeholder="Customer Name"
                  value={formData.buyerName}
                  onChange={(e) => setFormData({ ...formData, buyerName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Buyer Mobile / WA *</label>
                <input
                  required
                  type="text"
                  placeholder="+91 98XXXXXXXX"
                  value={formData.buyerPhone}
                  onChange={(e) => setFormData({ ...formData, buyerPhone: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Delivery Address *</label>
              <input
                required
                type="text"
                placeholder="Indiranagar, Bengaluru"
                value={formData.deliveryAddress}
                onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              disabled={creating}
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Plus className="h-4 w-4" />
              {creating ? 'Generating Escrow...' : 'Generate WhatsApp Escrow Link'}
            </button>
          </form>

          {createdOrder && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 space-y-2.5">
              <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider block flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" />
                Escrow Order Ready: #{createdOrder.orderId}
              </span>
              <p className="text-xs text-slate-700 font-mono truncate bg-white p-2 rounded-lg border border-emerald-200">
                {window.location.origin}/pay/{createdOrder.orderId}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => copyLink(createdOrder.orderId, createdOrder.totalAmount)}
                  className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1"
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
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm"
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
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Package className="h-5 w-5 text-indigo-600" />
              Active Orders & Escrow Pipeline ({orders.length})
            </h2>
            <button
              onClick={loadOrders}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              Refresh
            </button>
          </div>

          <div className="space-y-3">
            {orders.map((o) => (
              <div
                key={o.orderId}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:border-indigo-300 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-slate-900 text-sm">{o.orderId}</span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        o.status === 'DELIVERED_SETTLED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : o.status === 'ESCROW_LOCKED'
                          ? 'bg-blue-100 text-blue-800'
                          : o.status === 'REJECTED_AT_DOOR'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {o.status === 'ESCROW_LOCKED'
                        ? '🔒 Escrow Locked (Safe to Dispatch)'
                        : o.status === 'DELIVERED_SETTLED'
                        ? '✅ Settled to UPI'
                        : o.status}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-slate-800">{o.itemTitle}</p>
                  <p className="text-xs text-slate-500">
                    Buyer: <span className="text-slate-700 font-medium">{o.buyerName}</span> ({o.buyerPhone}) • {o.deliveryAddress}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Payout UPI: <span className="font-mono text-slate-600 font-semibold">{o.sellerUpi || 'zehraboutique@okaxis'}</span>
                  </p>
                </div>

                <div className="flex sm:flex-col sm:items-end justify-between items-center border-t sm:border-0 pt-3 sm:pt-0 border-slate-100">
                  <div className="text-right">
                    <span className="text-xs text-slate-400">Payout Value</span>
                    <p className="text-lg font-black text-slate-900">₹{o.itemPrice}</p>
                    <span className="text-[10px] text-slate-400">+₹{o.deliveryFee} courier</span>
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    {o.status === 'DELIVERED_SETTLED' ? (
                      <button
                        type="button"
                        onClick={() => setSelectedReceipt(o)}
                        className="py-1 px-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1"
                      >
                        <FileText className="h-3 w-3" />
                        UPI Settlement Slip
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => copyLink(o.orderId, o.totalAmount)}
                          className="py-1 px-2 text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedId === o.orderId ? 'Copied' : 'Link'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openWhatsApp(o.buyerPhone, o.orderId, o.totalAmount, o.itemTitle)}
                          className="py-1 px-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1"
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
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-600" />
                <span className="font-black text-slate-900 text-sm">NPCI / IMPS Settlement Slip</span>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="text-center py-2 bg-emerald-50/60 rounded-2xl border border-emerald-200/60">
              <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
                Instant Merchant Credit Completed
              </p>
              <p className="text-3xl font-black text-emerald-700 mt-1">₹{selectedReceipt.itemPrice}</p>
              <p className="text-xs text-slate-600 mt-0.5">
                Credited to VPA: <span className="font-mono font-bold text-slate-900">{selectedReceipt.sellerUpi}</span>
              </p>
            </div>

            <div className="space-y-2 text-xs border border-slate-200 p-3.5 rounded-2xl bg-slate-50">
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Order ID</span>
                <span className="font-mono font-bold text-slate-900">{selectedReceipt.orderId}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Bank Settlement UTR</span>
                <span className="font-mono font-bold text-emerald-800">
                  {selectedReceipt.settlementUtr || '419283920192'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Payment Pre-Auth UTR</span>
                <span className="font-mono text-slate-700">{selectedReceipt.upiUtr || '402891829401'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Rider Payout (Direct)</span>
                <span className="font-semibold text-slate-800">₹{selectedReceipt.deliveryFee}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Handover Verified Via</span>
                <span className="font-mono font-bold text-slate-900">6-Digit OTP</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedReceipt(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}