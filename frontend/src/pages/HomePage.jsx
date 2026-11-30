import React from 'react';
import {
  Shield,
  Zap,
  CheckCircle2,
  Lock,
  Truck,
  ShoppingBag,
  ArrowRight,
  TrendingDown,
  Repeat,
  AlertTriangle,
  Sparkles,
  DollarSign,
  ChevronRight,
  QrCode,
  Layers,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-cream-100 text-royal-950 overflow-hidden">
      {/* ROYAL GREEN HERO SECTION */}
      <section className="relative pt-20 pb-24 px-4 sm:px-6 lg:px-8 border-b border-gold-500/25 bg-royal-950 text-cream-50">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(230,175,29,0.18),rgba(4,27,18,0))]" />

        <div className="container-page relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-royal-900/90 border border-gold-500/40 text-gold-300 text-xs font-semibold shadow-inner shadow-gold-500/10">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" />
            <span>Eliminating the ₹50,000 Cr COD Deadlock in Social Commerce</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-cream-50 max-w-4xl mx-auto leading-tight sm:leading-none">
            Zero-Trust Delivery Escrow for <span className="bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 bg-clip-text text-transparent">WhatsApp & Instagram</span> Commerce.
          </h1>

          <p className="text-base sm:text-lg text-cream-200/80 max-w-2xl mx-auto leading-relaxed">
            Buyers won't pay upfront to strangers. Sellers go bankrupt on Cash-on-Delivery return fees. <b className="text-cream-50">BharosaPay</b> locks payments in an RBI-regulated bank escrow vault and only settles when the buyer verifies the parcel at their doorstep.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 text-royal-950 font-black text-sm shadow-xl shadow-gold-900/40 hover:brightness-105 transition-all transform hover:-translate-y-0.5 border border-gold-300"
            >
              <Zap className="h-4 w-4 fill-royal-950 text-royal-950" />
              Launch Live 3-Role Simulation
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/seller"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-royal-900 border border-gold-500/30 text-cream-100 font-bold text-sm hover:bg-royal-850 hover:border-gold-400 transition-all"
            >
              <ShoppingBag className="h-4 w-4 text-gold-400" />
              Merchant Portal
            </Link>
          </div>

          {/* Key Stat Badges with Gold Highlighting */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="bg-royal-900/80 p-4 rounded-2xl border border-gold-500/25 text-center shadow-lg">
              <p className="text-2xl font-black text-gold-400">0%</p>
              <p className="text-xs text-cream-200/70 mt-1 font-medium">Unpaid Courier Sunk Costs</p>
            </div>
            <div className="bg-royal-900/80 p-4 rounded-2xl border border-gold-500/25 text-center shadow-lg">
              <p className="text-2xl font-black text-cream-50">100%</p>
              <p className="text-xs text-cream-200/70 mt-1 font-medium">Doorstep Inspection Guarantee</p>
            </div>
            <div className="bg-royal-900/80 p-4 rounded-2xl border border-gold-500/25 text-center shadow-lg">
              <p className="text-2xl font-black text-gold-400">3-Second</p>
              <p className="text-xs text-cream-200/70 mt-1 font-medium">Instant Bank Settlement</p>
            </div>
            <div className="bg-royal-900/80 p-4 rounded-2xl border border-gold-500/25 text-center shadow-lg">
              <p className="text-2xl font-black text-cream-50">₹0</p>
              <p className="text-xs text-cream-200/70 mt-1 font-medium">Fake Order Cash Robbery</p>
            </div>
          </div>
        </div>
      </section>

      {/* CREAM SECTION: THE TRIPARTITE PROBLEM */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-cream-300 bg-cream-50">
        <div className="container-page max-w-5xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-royal-700 uppercase tracking-widest bg-royal-100 px-3 py-1 rounded-full border border-royal-600/20">
              The Fatal Market Flaw
            </span>
            <h2 className="text-3xl font-black text-royal-950 sm:text-4xl">
              The Social Commerce Prisoner's Dilemma
            </h2>
            <p className="text-sm text-cream-900/80">
              India's ₹4,00,000 Cr social commerce boom is handicapped because neither buyer, seller, nor courier can trust one another.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Buyer Vulnerability */}
            <div className="bg-white p-6 rounded-3xl border-2 border-cream-200 shadow-sm space-y-4 hover:border-gold-500/40 transition-all">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 border border-royal-200 text-royal-800">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-royal-950">1. The Buyer's Dilemma</h3>
              <p className="text-xs text-cream-900/80 leading-relaxed">
                Paying upfront to an unverified Instagram seller is suicide. If the package arrives empty or with counterfeit goods, bank chargebacks take months and sellers simply block the buyer.
              </p>
              <div className="p-3 bg-cream-100 rounded-xl border border-cream-200 text-[11px] text-royal-900 font-medium">
                👉 Result: Buyers demand <b>Cash-on-Delivery (COD)</b> or abandon purchase entirely.
              </div>
            </div>

            {/* Seller Vulnerability */}
            <div className="bg-white p-6 rounded-3xl border-2 border-cream-200 shadow-sm space-y-4 hover:border-gold-500/40 transition-all">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-50 border border-gold-200 text-gold-700">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-royal-950">2. The Merchant's Nightmare</h3>
              <p className="text-xs text-cream-900/80 leading-relaxed">
                COD orders have a catastrophic <b>35-40% Return-to-Origin (RTO)</b> rate. Uncommitted buyers reject parcels at their doorstep on a whim, bleeding small merchants ₹150–₹300 in two-way shipping costs.
              </p>
              <div className="p-3 bg-cream-100 rounded-xl border border-cream-200 text-[11px] text-royal-900 font-medium">
                👉 Result: High-volume sellers bleed profits and go bankrupt on courier fees.
              </div>
            </div>

            {/* Courier Vulnerability */}
            <div className="bg-white p-6 rounded-3xl border-2 border-cream-200 shadow-sm space-y-4 hover:border-gold-500/40 transition-all">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-100 border border-royal-300 text-royal-900">
                <Truck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-royal-950">3. The Courier's Trap</h3>
              <p className="text-xs text-cream-900/80 leading-relaxed">
                Delivery riders spend 30+ minutes navigating traffic, only to get zero payout when a COD customer cancels at the doorstep. The delivery partner gets trapped in disputes and unpaid runs.
              </p>
              <div className="p-3 bg-cream-100 rounded-xl border border-cream-200 text-[11px] text-royal-900 font-medium">
                👉 Result: Logistics partners deprioritize social commerce deliveries.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROYAL GREEN SECTION: HOW BHAROSAPAY WORKS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-gold-500/25 bg-royal-950 text-cream-50">
        <div className="container-page max-w-5xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-gold-400 uppercase tracking-widest">
              The Cryptographic Solution
            </span>
            <h2 className="text-3xl font-black text-cream-50 sm:text-4xl">
              How BharosaPay Tripartite Escrow Works
            </h2>
            <p className="text-sm text-cream-200/80">
              Mathematically linking physical parcel inspection to instant bank ledger settlement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-royal-900/90 p-5 rounded-2xl border border-gold-500/30 space-y-3 shadow-md">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-500/20 text-gold-300 border border-gold-500/40 font-mono font-black text-sm">
                1
              </span>
              <h4 className="font-bold text-cream-50 text-sm">Seller Shares Link</h4>
              <p className="text-xs text-cream-200/70">
                Seller creates an escrow link on WhatsApp with item price (e.g. ₹2,400) + courier fee (₹100).
              </p>
            </div>

            <div className="bg-royal-900/90 p-5 rounded-2xl border border-gold-500/30 space-y-3 shadow-md">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-500/20 text-gold-300 border border-gold-500/40 font-mono font-black text-sm">
                2
              </span>
              <h4 className="font-bold text-cream-50 text-sm">Buyer Locks Escrow</h4>
              <p className="text-xs text-cream-200/70">
                Buyer authorizes via UPI 2.0 Mandate. Funds lock in ICICI Bank Escrow Vault. Buyer receives a secret 6-digit OTP.
              </p>
            </div>

            <div className="bg-royal-900/90 p-5 rounded-2xl border border-gold-500/30 space-y-3 shadow-md">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-500/20 text-gold-300 border border-gold-500/40 font-mono font-black text-sm">
                3
              </span>
              <h4 className="font-bold text-cream-50 text-sm">Guaranteed Pickup</h4>
              <p className="text-xs text-cream-200/70">
                Courier sees their ₹100 fee is guaranteed in escrow. Courier picks up parcel and delivers to the doorstep.
              </p>
            </div>

            <div className="bg-royal-900/90 p-5 rounded-2xl border border-gold-500/30 space-y-3 shadow-md">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-500/20 text-gold-300 border border-gold-500/40 font-mono font-black text-sm">
                4
              </span>
              <h4 className="font-bold text-cream-50 text-sm">Handover Settlement</h4>
              <p className="text-xs text-cream-200/70">
                Buyer inspects parcel $\rightarrow$ gives OTP to rider. The vault instantly splits: ₹2,400 to Seller, ₹100 to Rider!
              </p>
            </div>
          </div>

          {/* Doorstep Rejection Callout with Gold Highlighting */}
          <div className="bg-royal-900 p-6 rounded-3xl border-2 border-gold-500/40 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-gold-400 animate-pulse" />
                <h4 className="text-base font-bold text-cream-50">What if the buyer rejects the parcel at the door?</h4>
              </div>
              <p className="text-xs text-cream-200/80 max-w-2xl">
                Unlike COD where the merchant loses everything, in BharosaPay: the courier still gets paid their delivery fee (₹100) from the escrow, while the buyer gets an instant refund of the item price (₹2,400). Nobody is cheated.
              </p>
            </div>
            <Link
              to="/demo"
              className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 text-royal-950 font-black text-xs shadow-md border border-gold-300 hover:brightness-105 transition-all"
            >
              Test Doorstep Rejection in Demo
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CREAM FOOTER CTA */}
      <section className="py-16 text-center bg-cream-100">
        <div className="container-page max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black text-royal-950">
            Experience the Complete Multi-Party Flow
          </h2>
          <p className="text-xs sm:text-sm text-cream-900/80">
            Open the live simulation to test Seller, Buyer, and Courier perspectives simultaneously.
          </p>
          <div className="pt-2">
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-royal-900 hover:bg-royal-850 text-gold-300 border-2 border-gold-500 font-black text-sm shadow-xl shadow-royal-950/20 transition-transform hover:scale-105"
            >
              <Zap className="h-4 w-4 fill-gold-400 text-gold-400" />
              Open Live 3-Role Simulator
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
