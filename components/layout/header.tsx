
'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Route } from 'next';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ShoppingCart,
  Menu,
  X,
  Trophy,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/hooks/use-api';
import { useCart } from '@/hooks/use-cart';
import type { Store } from '@/lib/schemas';

interface HeaderProps {
  initialStore?: Store | null;
}

const navItems: {
  label: string;
  href: Route;
  icon?: typeof Trophy;
}[] = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Top Supporters', href: '/top-supporters', icon: Trophy },
];

export function Header({ initialStore }: HeaderProps) {
  const { data: fetchedStore } = useStore();
  const store = fetchedStore || initialStore;
  const cart = useCart();
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);
  const [previousCount, setPreviousCount] = useState(0);

  const cartItemCount = cart.getItemCount();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && cartItemCount > previousCount) {
      setCartPulse(true);
      const timeout = setTimeout(() => setCartPulse(false), 600);
      setPreviousCount(cartItemCount);

      return () => clearTimeout(timeout);
    }

    setPreviousCount(cartItemCount);
  }, [cartItemCount, mounted, previousCount]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#090909]/95 backdrop-blur-xl">
      {/* Premium top accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/70 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[76px] items-center justify-between gap-4">

          {/* BRAND */}
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            {store?.logo ? (
              <div className="relative h-11 w-11 overflow-hidden rounded-xl border border-white/10 transition-all duration-300 group-hover:scale-105 group-hover:border-orange-500/60">
                <Image
                  src={store.logo}
                  alt={store.title || 'RustySpoons'}
                  fill
                  sizes="44px"
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-500/30 bg-gradient-to-br from-orange-500 to-orange-700 text-xl font-black text-white shadow-lg shadow-orange-500/10 transition-transform group-hover:scale-105">
                R
              </div>
            )}

            <div className="flex flex-col leading-none">
              <span className="text-lg font-black tracking-tight text-white sm:text-xl">
                {store?.title || 'RustySpoons'}
              </span>
              <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em] text-orange-500">
                Gaming Community
              </span>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-orange-500/10 text-orange-400'
                      : 'text-white/65 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}

                  {active && (
                    <span className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-orange-500" />
                  )}
                </Link>
              );
            })}

            {store?.menu_links?.map((menuLink, index) => (
              <a
                key={`${menuLink.link}-${index}`}
                href={menuLink.link.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl px-4 py-3 text-sm font-semibold text-white/65 transition-colors hover:bg-white/[0.05] hover:text-orange-400"
              >
                {menuLink.title}
              </a>
            ))}
          </nav>

          {/* CART AND MOBILE BUTTON */}
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/cart"
              className={`group relative flex items-center gap-2 rounded-xl border px-4 py-3 transition-all duration-200 ${
                isActive('/cart')
                  ? 'border-orange-500/40 bg-orange-500/10 text-orange-400'
                  : 'border-white/10 bg-white/[0.04] text-white hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400'
              }`}
            >
              <ShoppingCart className="h-5 w-5 transition-transform group-hover:-rotate-6" />
              <span className="hidden text-sm font-bold sm:inline">Cart</span>

              <AnimatePresence>
                {mounted && cartItemCount > 0 && (
                  <motion.span
                    key={cartItemCount}
                    initial={{ scale: 0 }}
                    animate={{
                      scale: cartPulse ? [1, 1.35, 1] : 1,
                    }}
                    exit={{ scale: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-black text-black shadow-lg shadow-orange-500/30"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white transition-all hover:border-orange-500/50 hover:text-orange-400 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-white/[0.08] lg:hidden"
            >
              <div className="space-y-1 py-4">
                {navItems.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-bold transition-colors ${
                        active
                          ? 'bg-orange-500/10 text-orange-400'
                          : 'text-white/75 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        {Icon && <Icon className="h-4 w-4" />}
                        {item.label}
                      </span>
                      <ChevronRight className="h-4 w-4 opacity-50" />
                    </Link>
                  );
                })}

                {store?.menu_links?.map((menuLink, index) => (
                  <a
                    key={`${menuLink.link}-${index}`}
                    href={menuLink.link.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-bold text-white/75 transition-colors hover:bg-white/[0.05] hover:text-orange-400"
                  >
                    {menuLink.title}
                    <ChevronRight className="h-4 w-4 opacity-50" />
                  </a>
                ))}

                <div className="mt-3 rounded-xl border border-orange-500/15 bg-orange-500/[0.06] px-4 py-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                    RustySpoons
                  </p>
                  <p className="mt-1 text-xs text-white/45">
                    Welcome to the community.
                  </p>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
