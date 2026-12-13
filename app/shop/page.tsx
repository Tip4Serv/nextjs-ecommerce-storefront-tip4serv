
'use client';

import { useProducts, useCategories } from '@/hooks/use-api';
import { useCart } from '@/hooks/use-cart';
import { ProductCard } from '@/components/product/product-card';
import {
  Package,
  Filter,
  AlertCircle,
  RefreshCcw,
  Loader2,
  Search,
  ChevronRight,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect, useRef, useCallback } from 'react';
import type { Category } from '@/lib/schemas';

export default function ShopPage() {
  const cart = useCart();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const observerTarget = useRef<HTMLDivElement>(null);

  const processedDataRef = useRef<{
    page: number;
    category: number | null;
    ids: string;
  }>({ page: 0, category: null, ids: '' });

  useEffect(() => {
    cart.clearIfExpired();
  }, []);

  const { data: categories, error: categoriesError } = useCategories();

  const {
    data: products,
    isLoading,
    error: productsError,
    refetch,
  } = useProducts({
    page: currentPage,
    maxPage: 50,
    onlyEnabled: true,
    category: selectedCategory ?? undefined,
  });

  const categoriesByParent = categories?.categories.reduce((acc, category) => {
    const parentId = category.parent_id ?? 0;

    if (!acc[parentId]) {
      acc[parentId] = [];
    }

    acc[parentId].push(category);

    return acc;
  }, {} as Record<number, typeof categories.categories>);

  const selectedCategoryData = categories?.categories.find(
    (category) => category.id === selectedCategory
  );

  // Reset products when category changes
  useEffect(() => {
    setCurrentPage(1);
    setAllProducts([]);
    setHasMore(true);

    processedDataRef.current = {
      page: 0,
      category: selectedCategory,
      ids: '',
    };
  }, [selectedCategory]);

  // Sidebar category button
  const renderCategoryButton = (category: Category) => {
    const isSelected = selectedCategory === category.id;

    return (
      <button
        key={category.id}
        onClick={() => setSelectedCategory(category.id)}
        aria-pressed={isSelected}
        className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all duration-200 ${
          isSelected
            ? 'border-primary bg-primary/15 text-primary shadow-[0_0_18px_rgba(214,154,69,0.12)]'
            : 'border-transparent bg-transparent text-gray-300 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'
        }`}
      >
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-black/30">
          {category.image ? (
            <Image
              src={category.image}
              alt={`${category.name} category`}
              fill
              sizes="32px"
              className="object-cover transition-transform duration-300 group-hover:scale-110"
            />
          ) : (
            <Package
              className={`h-4 w-4 ${
                isSelected ? 'text-primary' : 'text-gray-400'
              }`}
            />
          )}
        </div>

        <span className="min-w-0 flex-1 text-sm font-semibold">
          {category.name}
        </span>

        {isSelected && <ChevronRight className="h-4 w-4 shrink-0 text-primary" />}
      </button>
    );
  };

  // Append products as pages load
  useEffect(() => {
    if (isLoading || productsError || !products?.products) {
      return;
    }

    if (products.products.length === 0) {
      setHasMore(false);
      return;
    }

    const dataIds = products.products.map((product) => product.id).join(',');

    const dataSignature = {
      page: currentPage,
      category: selectedCategory,
      ids: dataIds,
    };

    if (
      processedDataRef.current.page === dataSignature.page &&
      processedDataRef.current.category === dataSignature.category &&
      processedDataRef.current.ids === dataSignature.ids
    ) {
      return;
    }

    processedDataRef.current = dataSignature;

    setAllProducts((previous) => {
      if (currentPage === 1) {
        return products.products;
      }

      const existingIds = new Set(previous.map((product) => product.id));

      const newProducts = products.products.filter(
        (product) => !existingIds.has(product.id)
      );

      if (newProducts.length === 0) {
        return previous;
      }

      return [...previous, ...newProducts];
    });

    setHasMore(products.products.length === 50);
  }, [
    isLoading,
    productsError,
    products?.products,
    currentPage,
    selectedCategory,
  ]);

  // Load next page
  const handleLoadMore = useCallback(() => {
    if (!isLoading && !productsError && hasMore) {
      setCurrentPage((previous) => previous + 1);
    }
  }, [isLoading, productsError, hasMore]);

  // Infinite scroll
  useEffect(() => {
    if (allProducts.length === 0 || !hasMore || isLoading) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && hasMore) {
          handleLoadMore();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '200px',
      }
    );

    const currentTarget = observerTarget.current;

    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [allProducts.length, isLoading, hasMore, handleLoadMore]);

  // Safely determine which categories to display
  const visibleCategories = (() => {
    if (!categoriesByParent) {
      return [];
    }

    // IMPORTANT: Check for null before using selectedCategory as an object key
    if (selectedCategory === null || !selectedCategoryData) {
      return categoriesByParent[0]?.filter(
        (category) => !category.hide
      ) || [];
    }

    const children = categoriesByParent[selectedCategory];

    if (children?.length) {
      return children.filter((category) => !category.hide);
    }

    const parentId = selectedCategoryData.parent_id;

    if (parentId && categoriesByParent[parentId]) {
      return categoriesByParent[parentId].filter(
        (category) => !category.hide
      );
    }

    return categoriesByParent[0]?.filter(
      (category) => !category.hide
    ) || [];
  })();

  // Search products
  const filteredProducts = allProducts.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description &&
        product.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#101010] py-10 md:py-14">
      <div className="container mx-auto px-4">

        {/* Shop heading */}
        <div className="mb-9">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-primary">
            RR1 RUSTYSPOONS REMASTERED
          </p>

          <h1 className="text-3xl font-black uppercase tracking-tight text-white md:text-5xl">
            THE <span className="text-primary">STORE</span>
          </h1>

          <p className="mt-3 max-w-xl text-sm text-gray-400 md:text-base">
            Gear up, unlock exclusive kits and support the RustySpoons community.
          </p>
        </div>

        {/* Category errors */}
        {categoriesError && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            <AlertCircle className="h-4 w-4" />
            <span>Could not load categories. Showing all products.</span>
          </div>
        )}

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />

            <input
              type="text"
              placeholder="Search kits, bundles and products..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#191919] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition-colors placeholder:text-gray-500 focus:border-primary"
            />
          </div>
        </div>

        {/* Store layout: category sidebar + product grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
          {categories && categories.categories.length > 0 && (
            <aside className="rounded-2xl border border-white/10 bg-[#151515] p-3 lg:sticky lg:top-6">
              <div className="flex items-center gap-2 border-b border-white/10 px-3 pb-3 pt-2">
                <Filter className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-white">
                  Categories
                </h2>
              </div>

              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide lg:flex-col lg:overflow-visible">
                {visibleCategories.map(renderCategoryButton)}
              </div>

              {selectedCategory !== null && (
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="mt-3 w-full border-t border-white/10 px-3 pt-3 text-left text-xs font-semibold text-primary transition-colors hover:text-[#f0c477]"
                >
                  Clear category filter
                </button>
              )}
            </aside>
          )}

          {/* Product results */}
          <section className="min-w-0">
            <div className="mb-5 flex items-center justify-end">
              {!isLoading && !productsError && (
                <span className="rounded-full border border-white/10 bg-[#191919] px-3 py-1.5 text-xs text-gray-400">
                  {filteredProducts.length} products
                </span>
              )}
            </div>

            {isLoading && allProducts.length === 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[...Array(8)].map((_, index) => (
                  <div
                    key={index}
                    className="h-96 animate-pulse rounded-xl border border-white/10 bg-[#191919]"
                  />
                ))}
              </div>
            ) : productsError ? (
              <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-red-400">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  <p className="font-semibold">Could not load products.</p>
                </div>

                <button
                  onClick={() => refetch()}
                  className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm transition-colors hover:border-primary"
                >
                  <RefreshCcw className="h-4 w-4" />
                  Retry
                </button>
              </div>
            ) : filteredProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      hideFeaturedBadge
                    />
                  ))}
                </div>

                {hasMore && (
                  <div
                    ref={observerTarget}
                    className="flex justify-center py-10"
                  >
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#191919] py-20 text-center">
                <Package className="mx-auto mb-4 h-14 w-14 text-gray-600" />

                <p className="mb-4 text-lg font-semibold text-white">
                  {searchQuery
                    ? `No products found matching "${searchQuery}"`
                    : 'No products found in this category'}
                </p>

                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory(null);
                  }}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-black transition-colors hover:bg-[#f0c477]"
                >
                  Show all products
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
