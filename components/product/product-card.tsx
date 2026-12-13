'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Zap, Check, ArrowRight, Package } from 'lucide-react';
import type { ProductGeneral } from '@/lib/schemas';
import { useCart } from '@/hooks/use-cart';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useProduct } from '@/hooks/use-api';
import { CustomFieldsModal } from './custom-fields-modal';
import { useRouter } from 'next/navigation';

type ProductCardProps = {
  product: ProductGeneral;
  hideFeaturedBadge?: boolean;
};

const formatGBP = (price: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(price);

export function ProductCard({ product, hideFeaturedBadge = false }: ProductCardProps) {
  const cart = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [needsCustomFields, setNeedsCustomFields] = useState(false);
  const { data: detailedProduct } = useProduct(product.slug);

  const isOutOfStock = typeof product.stock === 'number' && product.stock === 0;

  useEffect(() => {
    if (detailedProduct) {
      const hasCustomFields =
        'custom_fields' in detailedProduct &&
        detailedProduct.custom_fields &&
        detailedProduct.custom_fields.length > 0;
      const isSubscriptionWithChoice =
        detailedProduct.subscription && detailedProduct.onetime_sub === true;
      const isDonation =
        'donation' in detailedProduct && detailedProduct.donation === true;
      const hasServerChoice =
        'server_choice' in detailedProduct && detailedProduct.server_choice === true;

      setNeedsCustomFields(
        Boolean(hasCustomFields || isSubscriptionWithChoice || isDonation || hasServerChoice)
      );
    }
  }, [detailedProduct]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();

    if (isOutOfStock) return;

    if (needsCustomFields && detailedProduct) {
      setShowModal(true);
      return;
    }

    const subscriptionType = product.subscription ? 'recurring' : undefined;
    const currentInCart =
      cart.items.find((item) => item.product.id === product.id)?.quantity || 0;

    if (typeof product.stock === 'number' && currentInCart + 1 > product.stock) {
      setAdded(false);
      return;
    }

    cart.addItem(product, 1, {}, subscriptionType);

    if (product.subscription && !needsCustomFields) {
      router.push('/cart');
      return;
    }

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const stripHtml = (html: string) => html.replace(/<[^>]*>/g, '').trim();

  const CardContent = (
    <div
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-[#171411] shadow-[0_8px_28px_rgba(0,0,0,0.28)] transition-all duration-300 ${
        isOutOfStock
          ? 'cursor-not-allowed border-white/10 opacity-60 grayscale'
          : 'border-white/10 hover:-translate-y-1 hover:border-[#d96b32]/70 hover:shadow-[0_14px_38px_rgba(217,107,50,0.13)]'
      }`}
    >
      {/* Subtle ember highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-px bg-gradient-to-r from-transparent via-[#e4773c]/70 to-transparent opacity-60" />

      {/* Product labels */}
      <div className="absolute right-3 top-3 z-10 flex max-w-[75%] flex-col items-end gap-2">
        {product.subscription &&
          product.recurring_discount === false &&
          product.old_price &&
          product.old_price > product.price &&
          product.period_num &&
          product.duration_periodicity && (
            <span className="rounded-full border border-[#d96b32]/50 bg-black/75 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#ffad72] backdrop-blur">
              {product.period_num} {product.duration_periodicity}
              {product.period_num > 1 ? 's' : ''} at {formatGBP(product.old_price)}
            </span>
          )}

        {product.featured && !hideFeaturedBadge && (
          <span className="rounded-full border border-[#d96b32]/60 bg-[#a9431d]/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white shadow-lg">
            Featured
          </span>
        )}

        {product.percent_off && product.percent_off > 0 && product.price > 0 && (
          <span className="rounded-full border border-emerald-400/40 bg-emerald-950/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
            Save {product.percent_off}%
          </span>
        )}

        {typeof product.stock === 'number' && (
          <span
            className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur ${
              product.stock === 0
                ? 'border-red-500/40 bg-red-950/90 text-red-300'
                : 'border-white/15 bg-black/75 text-gray-300'
            }`}
          >
            {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        )}
      </div>

      {/* Image area */}
      <div className="relative h-56 w-full overflow-hidden border-b border-white/[0.06] bg-[radial-gradient(ellipse_at_center,_rgba(190,83,39,0.13)_0%,_rgba(25,21,18,0.2)_48%,_rgba(10,10,10,0.5)_100%)] sm:h-60">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.035),transparent_45%,rgba(217,107,50,0.04))]" />
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className={`object-contain p-4 transition-transform duration-500 ${
              isOutOfStock ? '' : 'group-hover:scale-[1.06]'
            }`}
            unoptimized
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#d96b32]/20 bg-black/30">
              <Package className="h-10 w-10 text-[#d96b32]/60" />
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#171411] to-transparent" />
      </div>

      {/* Product information */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="min-h-[3.25rem]">
          <h3
            className={`line-clamp-2 text-base font-extrabold leading-snug tracking-wide text-white transition-colors sm:text-lg ${
              isOutOfStock ? '' : 'group-hover:text-[#ffad72]'
            }`}
          >
            {product.name}
          </h3>
        </div>

        <div className="min-h-[2.5rem] text-sm leading-relaxed text-gray-400">
          {product.small_description ? (
            <p className="line-clamp-2">
              {stripHtml(product.small_description)}
            </p>
          ) : (
            <span className="invisible">Product description</span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/[0.08] pt-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-2xl font-black tracking-tight text-[#f0783e] sm:text-[1.7rem]">
                {product.price > 0 ? formatGBP(product.price) : 'Free'}
              </span>

              {product.subscription &&
              product.recurring_discount === false &&
              product.old_price &&
              product.old_price > product.price ? (
                <>
                  <span className="text-xs text-gray-500">then</span>
                  <span className="text-sm text-gray-400">
                    {formatGBP(product.old_price)}
                  </span>
                  {product.period_num && product.duration_periodicity && (
                    <span className="text-xs text-gray-500">
                      / {product.period_num > 1 ? `${product.period_num} ` : ''}
                      {product.duration_periodicity}
                      {product.period_num > 1 ? 's' : ''}
                    </span>
                  )}
                </>
              ) : (
                <>
                  {product.subscription &&
                    product.period_num &&
                    product.duration_periodicity && (
                      <span className="text-xs text-gray-400">
                        / {product.period_num > 1 ? `${product.period_num} ` : ''}
                        {product.duration_periodicity}
                        {product.period_num > 1 ? 's' : ''}
                      </span>
                    )}
                  {product.old_price &&
                    product.old_price > 0 &&
                    product.old_price > product.price && (
                      <span className="text-sm text-gray-500 line-through">
                        {formatGBP(product.old_price)}
                      </span>
                    )}
                </>
              )}
            </div>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-600">
              {product.subscription ? 'Subscription' : 'One-time purchase'}
            </p>
          </div>

          <motion.button
            onClick={handleAddToCart}
            whileHover={isOutOfStock ? undefined : { scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            animate={added ? { scale: [1, 1.12, 1] } : {}}
            transition={{ duration: 0.25 }}
            className={`flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition-all ${
              isOutOfStock
                ? 'cursor-not-allowed bg-gray-700 text-gray-400'
                : added
                  ? 'bg-emerald-600 shadow-emerald-900/30'
                  : 'bg-gradient-to-r from-[#c65327] to-[#ed793d] shadow-[#b84d25]/20 hover:from-[#df6632] hover:to-[#ff9455] hover:shadow-[#d96b32]/30'
            }`}
            aria-label={
              product.subscription && !needsCustomFields
                ? 'Subscribe'
                : 'Add to cart'
            }
            disabled={isOutOfStock}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added</span>
              </>
            ) : product.subscription && !needsCustomFields ? (
              <>
                <ArrowRight className="h-4 w-4" />
                <span>Subscribe</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Add</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="h-full"
    >
      {isOutOfStock ? (
        CardContent
      ) : (
        <Link href={`/product/${product.slug}`} className="block h-full">
          {CardContent}
        </Link>
      )}

      {needsCustomFields && detailedProduct && (
        <CustomFieldsModal
          product={detailedProduct}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
        />
      )}
    </motion.div>
  );
}
