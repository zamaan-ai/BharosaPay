import { Shield, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-gold-500/20 bg-royal-950 text-cream-200/80">
      <div className="container-page flex flex-col gap-4 py-8 text-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gold-500/20 text-gold-400 border border-gold-500/30">
            <Shield className="h-3.5 w-3.5" />
          </div>
          <p className="font-medium text-cream-100">
            Bharosa<span className="text-gold-400 font-bold">Pay</span> — Zero-Trust Delivery Escrow for Social Commerce.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to="/" className="text-cream-300 hover:text-gold-300 transition-colors">
            Home
          </Link>
          <Link to="/seller" className="text-cream-300 hover:text-gold-300 transition-colors">
            Seller Hub
          </Link>
          <Link to="/courier" className="text-cream-300 hover:text-gold-300 transition-colors">
            Courier Pad
          </Link>
          <Link to="/demo" className="text-gold-400 font-semibold hover:text-gold-300 transition-colors flex items-center gap-1">
            <Sparkles className="h-3 w-3" /> Live Demo
          </Link>
          <span className="hidden h-3 w-px bg-gold-500/30 sm:block" aria-hidden="true" />
          <span className="text-cream-400/60 font-mono text-[11px]">RBI Tripartite Nodal Architecture</span>
        </div>
      </div>
    </footer>
  );
}
