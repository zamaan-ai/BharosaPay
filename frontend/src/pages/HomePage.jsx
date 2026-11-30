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
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-20 pb-24 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))]" />

        <div className="container-page relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold shadow-inner">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Eliminating the ₹50,000 Cr COD Deadlock in Social Commerce</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight sm:leading-none">
            Zero-Trust Delivery Escrow for <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">WhatsApp & Instagram</span> Commerce.
          </h1>

          <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Buyers won't pay upfront to strangers. Sellers go bankrupt on Cash-on-Delivery return fees. <b>BharosaPay</b> locks payments in cryptographic escrow and only settles when the buyer verifies the parcel at their doorstep.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/25 hover:opacity-95 transition-all transform hover:-translate-y-0.5"
            >
              <Zap className="h-4 w-4 fill-slate-950" />
              Launch Live 3-Role Simulation
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/seller"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-slate-200 font-bold text-sm hover:bg-slate-800 transition-all"
            >
              <ShoppingBag className="h-4 w-4 text-indigo-400" />
              Merchant Portal
            </Link>
          </div>

          {/* Key Stat Badges */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 text-center">
              <p className="text-2xl font-black text-emerald-400">0%</p>
              <p className="text-xs text-slate-400 mt-1 font-medium">Unpaid Courier Sunk Costs</p>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 text-center">
              <p className="text-2xl font-black text-cyan-400">100%</p>
              <p className="text-xs text-slate-400 mt-1 font-medium">Doorstep Inspection Guarantee</p>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 text-center">
              <p className="text-2xl font-black text-amber-400">3-Second</p>
              <p className="text-xs text-slate-400 mt-1 font-medium">Instant Escrow Settlement</p>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 text-center">
              <p className="text-2xl font-black text-indigo-400">₹0</p>
              <p className="text-xs text-slate-400 mt-1 font-medium">Fake Order Cash Robbery</p>
            </div>
          </div>
        </div>
      </section>

      {/* THE TRIPARTITE PROBLEM SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800 bg-slate-950">
        <div className="container-page max-w-5xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-rose-500 uppercase tracking-widest">
              The Fatal Problem
            </span>
            <h2 className="text-3xl font-black text-white sm:text-4xl">
              The Social Commerce Prisoner's Dilemma
            </h2>
            <p className="text-sm text-slate-400">
              Why 60% of small businesses on Instagram, TikTok, and WhatsApp struggle to survive.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Buyer Problem */}
            <div className="bg-slate-900/70 p-6 rounded-3xl border border-rose-900/40 relative overflow-hidden space-y-3">
              <span className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-rose-500/10 text-rose-400 mb-2">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-bold text-white">The Buyer's Fear</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Refuses to pay advance money to unknown Instagram pages. Ghost accounts, counterfeit goods, and 2-week delays make advance UPI payments feel like gambling.
              </p>
              <div className="text-[11px] font-bold text-rose-400 pt-2 border-t border-slate-800">
                Demand: "Send via Cash-on-Delivery"
              </div>
            </div>

            {/* Seller Problem */}
            <div className="bg-slate-900/70 p-6 rounded-3xl border border-amber-900/40 relative overflow-hidden space-y-3">
              <span className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-amber-500/10 text-amber-400 mb-2">
                <TrendingDown className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-bold text-white">The Seller's Nightmare</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                When sellers offer COD, <b>35% of buyers reject the parcel at the door</b> or change their mind. The merchant loses ₹150 in two-way courier fees on every rejected order.
              </p>
              <div className="text-[11px] font-bold text-amber-400 pt-2 border-t border-slate-800">
                Result: 35% Return-to-Origin (RTO) Bankruptcy
              </div>
            </div>

            {/* Courier Problem */}
            <div className="bg-slate-900/70 p-6 rounded-3xl border border-blue-900/40 relative overflow-hidden space-y-3">
              <span className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-blue-500/10 text-blue-400 mb-2">
                <Truck className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-bold text-white">The Rider's Hazard</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Carrying cash envelopes invites theft, fake currency, and change disputes. When a customer rejects the box, riders often lose their delivery bonus and waste fuel.
              </p>
              <div className="text-[11px] font-bold text-blue-400 pt-2 border-t border-slate-800">
                Result: Unpaid runs & physical cash risk
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW BHAROSAPAY SOLVES IT */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/40 border-b border-slate-800">
        <div className="container-page max-w-5xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
              The Breakthrough Solution
            </span>
            <h2 className="text-3xl font-black text-white sm:text-4xl">
              How the BharosaPay Escrow Protocol Works
            </h2>
            <p className="text-sm text-slate-400">
              Mathematically linking physical parcel inspection to instant ledger settlement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400 font-mono font-black text-sm">
                1
              </span>
              <h4 className="font-bold text-white text-sm">Seller Shares Link</h4>
              <p className="text-xs text-slate-400">
                Seller creates an escrow link on WhatsApp with item price (e.g. ₹2,400) + courier fee (₹100).
              </p>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 font-mono font-black text-sm">
                2
              </span>
              <h4 className="font-bold text-white text-sm">Buyer Locks Escrow</h4>
              <p className="text-xs text-slate-400">
                Buyer pays via UPI or Lightning Hold Invoice. Funds are held in a vault. Buyer receives a secret 6-digit OTP.
              </p>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400 font-mono font-black text-sm">
                3
              </span>
              <h4 className="font-bold text-white text-sm">Guaranteed Pickup</h4>
              <p className="text-xs text-slate-400">
                Courier sees their ₹100 fee is locked in escrow. Courier picks up parcel and delivers to the doorstep.
              </p>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400 font-mono font-black text-sm">
                4
              </span>
              <h4 className="font-bold text-white text-sm">Handover Settlement</h4>
              <p className="text-xs text-slate-400">
                Buyer inspects parcel $\rightarrow$ gives OTP to rider. The vault instantly splits: ₹2,400 to Seller, ₹100 to Rider!
              </p>
            </div>
          </div>

          {/* Doorstep Rejection Callout */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <h4 className="text-base font-bold text-white">What if the buyer rejects the parcel at the door?</h4>
              </div>
              <p className="text-xs text-slate-400 max-w-2xl">
                Unlike COD where the merchant loses everything, in BharosaPay: the courier still gets paid their delivery fee (₹100) from the escrow, while the buyer gets an instant refund of the item price (₹2,400). Nobody is cheated.
              </p>
            </div>
            <Link
              to="/demo"
              className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors"
            >
              Test Doorstep Rejection in Demo
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="py-16 text-center">
        <div className="container-page max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Experience the Complete Multi-Party Flow
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Open the live simulation to test Seller, Buyer, and Courier perspectives simultaneously.
          </p>
          <div className="pt-2">
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/25 transition-transform hover:scale-105"
            >
              <Zap className="h-4 w-4 fill-slate-950" />
              Open Live 3-Role Simulator
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
