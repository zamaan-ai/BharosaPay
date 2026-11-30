import { Shield, Zap, ShoppingBag, Truck, Lock, Play, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { cn } from '../utils/cn.js';

function navLinkClass({ isActive }) {
  return cn(
    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all',
    isActive
      ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
          aria-label="BharosaPay home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                Bharosa<span className="text-emerald-600">Pay</span>
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                <Zap className="mr-0.5 h-2.5 w-2.5 text-amber-500 fill-amber-500" />
                ESCROW
              </span>
            </div>
            <span className="text-[10px] text-slate-500 font-medium">Zero-Trust Social Commerce</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-1.5 lg:flex"
          aria-label="Main navigation"
        >
          <NavLink to="/demo" className={navLinkClass}>
            <Play className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500" />
            Live 3-Role Demo
          </NavLink>
          <NavLink to="/seller" className={navLinkClass}>
            <ShoppingBag className="h-3.5 w-3.5 text-indigo-500" />
            Seller Hub
          </NavLink>
          <NavLink to="/buyer" className={navLinkClass}>
            <Lock className="h-3.5 w-3.5 text-amber-500" />
            Buyer Escrow
          </NavLink>
          <NavLink to="/courier" className={navLinkClass}>
            <Truck className="h-3.5 w-3.5 text-blue-500" />
            Courier Pad
          </NavLink>
        </nav>

        {/* Right CTA */}
        <div className="hidden items-center gap-2 sm:flex">
          <Link
            to="/demo"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-slate-800 transition-colors"
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            Launch Interactive Simulation
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-expanded={isMenuOpen}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen ? (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <div className="container-page space-y-1 py-3">
            <NavLink to="/demo" className={({ isActive }) => cn(navLinkClass({ isActive }), 'block')}>
              <Play className="mr-1.5 inline h-3.5 w-3.5 text-emerald-500 fill-emerald-500" />
              Live 3-Role Simulator
            </NavLink>
            <NavLink to="/seller" className={({ isActive }) => cn(navLinkClass({ isActive }), 'block')}>
              <ShoppingBag className="mr-1.5 inline h-3.5 w-3.5 text-indigo-500" />
              Seller Hub
            </NavLink>
            <NavLink to="/buyer" className={({ isActive }) => cn(navLinkClass({ isActive }), 'block')}>
              <Lock className="mr-1.5 inline h-3.5 w-3.5 text-amber-500" />
              Buyer Escrow View
            </NavLink>
            <NavLink to="/courier" className={({ isActive }) => cn(navLinkClass({ isActive }), 'block')}>
              <Truck className="mr-1.5 inline h-3.5 w-3.5 text-blue-500" />
              Courier Handover Pad
            </NavLink>
          </div>
        </div>
      ) : null}
    </header>
  );
}
