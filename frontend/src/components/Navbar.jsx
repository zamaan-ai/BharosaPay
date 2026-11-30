import { Shield, Zap, ShoppingBag, Truck, Lock, Play, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { cn } from '../utils/cn.js';

function navLinkClass({ isActive }) {
  return cn(
    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all',
    isActive
      ? 'bg-gold-500/20 text-gold-300 border border-gold-500/40 shadow-sm shadow-gold-500/10'
      : 'text-cream-200/85 hover:bg-royal-850 hover:text-gold-300',
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-gold-500/25 bg-royal-950/95 backdrop-blur-md shadow-lg shadow-royal-950/20">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
          aria-label="BharosaPay home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 via-gold-500 to-gold-600 text-royal-950 shadow-md shadow-gold-500/25 group-hover:scale-105 transition-transform border border-gold-300/40">
            <Shield className="h-5 w-5 fill-royal-950/20" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-black tracking-tight text-cream-50">
                Bharosa<span className="text-gold-400">Pay</span>
              </span>
              <span className="inline-flex items-center rounded-full bg-royal-900 border border-gold-500/40 px-2 py-0.5 text-[10px] font-bold text-gold-300 shadow-sm">
                <Zap className="mr-0.5 h-2.5 w-2.5 text-gold-400 fill-gold-400" />
                ESCROW
              </span>
            </div>
            <span className="text-[10px] text-cream-300/70 font-medium">Zero-Trust Social Commerce</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-1.5 lg:flex"
          aria-label="Main navigation"
        >
          <NavLink to="/demo" className={navLinkClass}>
            <Play className="h-3.5 w-3.5 text-gold-400 fill-gold-400" />
            Live 3-Role Demo
          </NavLink>
          <NavLink to="/seller" className={navLinkClass}>
            <ShoppingBag className="h-3.5 w-3.5 text-gold-300" />
            Seller Hub
          </NavLink>
          <NavLink to="/buyer" className={navLinkClass}>
            <Lock className="h-3.5 w-3.5 text-gold-300" />
            Buyer Escrow
          </NavLink>
          <NavLink to="/courier" className={navLinkClass}>
            <Truck className="h-3.5 w-3.5 text-gold-300" />
            Courier Pad
          </NavLink>
        </nav>

        {/* Right CTA */}
        <div className="hidden items-center gap-2 sm:flex">
          <Link
            to="/demo"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 px-4 py-2 text-xs font-bold text-royal-950 shadow-md shadow-gold-500/20 hover:brightness-105 border border-gold-300/50 transition-all hover:scale-[1.02]"
          >
            <Zap className="h-3.5 w-3.5 fill-royal-950 text-royal-950" />
            Launch Interactive Simulation
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-cream-200 hover:bg-royal-850 border border-gold-500/20 lg:hidden"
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
        <div className="border-t border-gold-500/25 bg-royal-950 lg:hidden">
          <div className="container-page space-y-1 py-3">
            <NavLink to="/demo" className={({ isActive }) => cn(navLinkClass({ isActive }), 'block')}>
              <Play className="mr-1.5 inline h-3.5 w-3.5 text-gold-400 fill-gold-400" />
              Live 3-Role Simulator
            </NavLink>
            <NavLink to="/seller" className={({ isActive }) => cn(navLinkClass({ isActive }), 'block')}>
              <ShoppingBag className="mr-1.5 inline h-3.5 w-3.5 text-gold-300" />
              Seller Hub
            </NavLink>
            <NavLink to="/buyer" className={({ isActive }) => cn(navLinkClass({ isActive }), 'block')}>
              <Lock className="mr-1.5 inline h-3.5 w-3.5 text-gold-300" />
              Buyer Escrow View
            </NavLink>
            <NavLink to="/courier" className={({ isActive }) => cn(navLinkClass({ isActive }), 'block')}>
              <Truck className="mr-1.5 inline h-3.5 w-3.5 text-gold-300" />
              Courier Handover Pad
            </NavLink>
          </div>
        </div>
      ) : null}
    </header>
  );
}
