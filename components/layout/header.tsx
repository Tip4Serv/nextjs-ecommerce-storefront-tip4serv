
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
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import { useStore } from '@/hooks/use-api';
import { useCart } from '@/hooks/use-cart';
import type { Store } from '@/lib/schemas';

interface HeaderProps {
  initialStore?: Store | null;
}

const navigation: {
  label: string;
  href: Route;
  icon?: React.ReactNode;
}[] = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  {
    label: 'Prize Spins',
    href: '/prize-spins' as Route,
    icon: <Sparkles size={15} />,
  },
  {
    label: 'Top Supporters',
    href: '/top-supporters',
    icon: <Trophy size={15} />,
  },
];

export function Header({ initialStore }: HeaderProps) {
  const { data: fetchedStore } = useStore();
  const store = fetchedStore || initialStore;

  const cart = useCart();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const cartItemCount = mounted ? cart.getItemCount() : 0;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#080706]/95 shadow-[0_8px_35px_rgba(0,0,0,0.35)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[76px] items-center justify-between gap-5">

          {/* BRAND */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3"
            aria-label="RustySpoons home"
          >
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-orange-500/30 bg-orange-500/10 shadow-[0_0_22px_rgba(249,115,22,0.10)] transition-all duration-300 group-hover:border-orange-500/70 group-hover:shadow-[0_0_25px_rgba(249,115,22,0.2)]">
              {store?.logo ? (
                <Image
                  src={store.logo}
                  alt={store.title || 'RustySpoons'}
                  fill
                  sizes="44px"
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <span className="text-xl font-black text-orange-400">
                  R
                </span>
              )}
            </div>

            <div className="hidden min-[420px]:block">
              <div className="text-[17px] font-black leading-tight tracking-tight text-white">
                {store?.title || 'RustySpoons Remastered'}
              </div>
              <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em] text-orange-400">
                Gaming Community
              </div>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex items-center gap-2 rounded-xl px-4 py-3 text-[13px] font-bold transition-all duration-200 ${
                    active
                      ? 'bg-orange-500/10 text-orange-400'
                      : 'text-white/65 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}

                  {active && (
                    <motion.span
                      layoutId="navbar-active"
                      className="absolute -bottom-[1px] left-4 right-4 h-[2px] rounded-full bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.8)]"
                    />
                  )}
                </Link>
              );
            })}

            {store?.menu_links?.map((item, index) => (
              <a
                key={`${item.link}-${index}`}
                href={item.link.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl px-4 py-3 text-[13px] font-bold text-white/65 transition-colors hover:bg-white/[0.05] hover:text-orange-400"
              >
                {item.title}
              </a>
            ))}
          </nav>

          {/* DESKTOP CART */}
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Link
              href="/cart"
              className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-orange-500/40 bg-gradient-to-br from-orange-500 to-orange-600 px-5 py-3 text-xs font-black uppercase tracking-wider text-white shadow-[0_5px_20px_rgba(234,88,12,0.15)] transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_8px_28px_rgba(234,88,12,0.3)]"
            >
              <ShoppingCart size={17} />
              Cart

              <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-black/20 px-1.5 text-[10px]">
                {cartItemCount}
              </span>
            </Link>
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="/cart"
              aria-label={`Cart, ${cartItemCount} items`}
              className="relative flex h-10 items-center gap-2 rounded-xl border border-orange-500/30 bg-orange-500/10 px-3 text-orange-400 transition-colors hover:bg-orange-500/20"
            >
              <ShoppingCart size={18} />
              <span className="text-xs font-black">
                {cartItemCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white transition-colors hover:border-orange-500/40 hover:text-orange-400"
            >
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#0b0908] md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6"
            >
              {navigation.map((item) => {
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-4 py-4 text-sm font-bold transition-colors ${
                      active
                        ? 'bg-orange-500/10 text-orange-400'
                        : 'text-white/75 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      {item.label}
                    </span>
                    <ChevronRight size={16} />
                  </Link>
                );
              })}

              {store?.menu_links?.map((item, index) => (
                <a
                  key={`${item.link}-${index}`}
                  href={item.link.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-4 py-4 text-sm font-bold text-white/75 hover:bg-white/[0.04] hover:text-orange-400"
                >
                  {item.title}
                  <ChevronRight size={16} />
                </a>
              ))}

              <div className="pt-3">
                <Link
                  href="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-4 text-xs font-black uppercase tracking-wider text-white shadow-[0_5px_20px_rgba(234,88,12,0.2)]"
                >
                  <ShoppingCart size={16} />
                  Checkout
                  <span className="rounded-md bg-black/20 px-2 py-1">
                    {cartItemCount}
                  </span>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
