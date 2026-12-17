import React, { useMemo, useState } from 'react';
import { X, Search, Plus, Minus, ShoppingBag, Compass, Sparkles } from 'lucide-react';
import {
  BAKERY_PRODUCTS,
  CATEGORY_TABS,
  formatEgp,
  type BakeryProduct,
  type ProductCategory,
} from '../data/products';

interface ShopDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  breadAvailable: boolean;
  onEnableBread: () => void;
  onAdd: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onOpenCheckout: () => void;
  onVisitNode: (nodeId: number) => void;
}

export const ShopDrawer: React.FC<ShopDrawerProps> = ({
  open,
  onClose,
  cart,
  breadAvailable,
  onEnableBread,
  onAdd,
  onDecrement,
  onOpenCheckout,
  onVisitNode,
}) => {
  const [category, setCategory] = useState<ProductCategory>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = BAKERY_PRODUCTS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.priceEgp - b.priceEgp);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    }
    return list;
  }, [category, query, sortBy]);

  const { totalCount, subtotal } = useMemo(() => {
    let count = 0;
    let sum = 0;
    for (const p of BAKERY_PRODUCTS) {
      const qty = cart[p.id] || 0;
      if (qty > 0) {
        count += qty;
        sum += qty * p.priceEgp;
      }
    }
    return { totalCount: count, subtotal: sum };
  }, [cart]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center p-0 sm:p-5 md:p-8"
      style={{ backgroundColor: 'rgba(42, 28, 18, 0.58)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="متجر ميزون لوفان"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex h-full w-full max-w-6xl flex-col overflow-hidden sm:h-[90vh] sm:rounded-2xl"
        style={{
          backgroundColor: 'var(--paper)',
          color: 'var(--ink)',
          boxShadow: '0 24px 64px rgba(30, 16, 6, 0.36)',
        }}
      >
        {/* Top Header */}
        <div
          className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5"
          style={{
            backgroundColor: 'var(--cream)',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <div>
            <h2
              className="d m-0 text-2xl sm:text-4xl"
              style={{ color: 'var(--cocoa)' }}
            >
              متجر ميزون لوفان
            </h2>
            <p className="m-0 mt-1 text-xs sm:text-sm" style={{ color: 'rgba(42, 28, 18, 0.72)' }}>
              مخبوزات فرنسية طازجة بالخميرة الطبيعية · الأسعار بالجنيه المصري · توصيل مجاني للطلبات فوق 500 ج.م
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المتجر"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 transition-colors"
            style={{ backgroundColor: 'rgba(90, 52, 24, 0.1)', color: 'var(--cocoa)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Notice if Fresh Bread switch is turned off */}
        {!breadAvailable && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm sm:px-8"
            style={{ backgroundColor: 'var(--butter)', color: 'var(--ink)' }}
          >
            <span className="font-bold">
              مفتاح «الخبز الطازج» مغلق حالياً في الجولة ثلاثية الأبعاد، لذا الطلبات متوقفة حتى السابعة صباحاً.
            </span>
            <button
              type="button"
              onClick={onEnableBread}
              className="cursor-pointer rounded-full border-0 px-4 py-1.5 text-xs font-extrabold transition-colors"
              style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
            >
              تشغيل الخبز الطازج الآن
            </button>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div
          className="flex flex-col gap-3 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between"
          style={{
            backgroundColor: 'var(--cream)',
            borderBottom: '1px solid var(--line)',
          }}
        >
          {/* Category Segmented Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border-0 px-4 py-2 text-xs font-extrabold transition-colors sm:text-sm"
                  style={{
                    backgroundColor: active ? 'var(--cocoa)' : 'rgba(90, 52, 24, 0.08)',
                    color: active ? 'var(--cream)' : 'var(--cocoa)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search
                size={16}
                className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2"
                style={{ color: 'rgba(90, 52, 24, 0.55)' }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن كرواسون، خبز، قهوة..."
                className="w-full rounded-full py-2 pr-10 pl-4 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--paper)',
                  border: '1px solid var(--line)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              aria-label="ترتيب المنتجات"
              className="cursor-pointer rounded-full px-3.5 py-2 text-xs font-bold outline-none sm:text-sm"
              style={{
                backgroundColor: 'var(--paper)',
                border: '1px solid var(--line)',
                color: 'var(--cocoa)',
              }}
            >
              <option value="featured">المختارات الأولى</option>
              <option value="price-asc">الأقل سعراً</option>
              <option value="price-desc">الأعلى سعراً</option>
            </select>
          </div>
        </div>

        {/* Scrollable Product Grid */}
        <div className="warm-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="d text-3xl" style={{ color: 'var(--cocoa)' }}>
                لم نجد منتجاً بهذا الاسم
              </p>
              <p className="mt-2 text-sm" style={{ color: 'rgba(42, 28, 18, 0.7)' }}>
                جرّب البحث بكلمة أخرى أو تصفح جميع أقسام المخبز.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="mt-4 cursor-pointer rounded-full border-0 px-6 py-2.5 text-sm font-extrabold"
                style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
              >
                عرض جميع المخبوزات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product: BakeryProduct) => {
                const qty = cart[product.id] || 0;
                const imgBroken = brokenImages[product.id];

                return (
                  <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
                    style={{
                      backgroundColor: 'var(--cream)',
                      boxShadow: '0 6px 22px rgba(42, 28, 18, 0.08)',
                    }}
                  >
                    {/* 4:3 Product Image */}
                    <div
                      className="relative aspect-[4/3] w-full overflow-hidden"
                      style={{ backgroundColor: 'var(--paper)' }}
                    >
                      {!imgBroken ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                          <Sparkles size={26} style={{ color: 'var(--cocoa)' }} />
                          <span className="d mt-2 text-xl" style={{ color: 'var(--cocoa)' }}>
                            {product.name}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <div
                        className="flex items-center justify-between gap-2 text-xs font-bold"
                        style={{ color: 'rgba(90, 52, 24, 0.68)' }}
                      >
                        <span>{product.categoryLabel}</span>
                        <span>{product.weightOrSize}</span>
                      </div>

                      <h3
                        className="d m-0 mt-1.5 text-2xl leading-snug"
                        style={{ color: 'var(--cocoa)' }}
                      >
                        {product.name}
                      </h3>

                      <p
                        className="m-0 mt-2 flex-1 text-sm leading-relaxed"
                        style={{ color: 'rgba(42, 28, 18, 0.84)' }}
                      >
                        {product.description}
                      </p>

                      <div
                        className="mt-3 text-xs font-medium"
                        style={{ color: 'rgba(90, 52, 24, 0.72)' }}
                      >
                        {product.bakingNote}
                      </div>

                      {/* Price & Actions */}
                      <div
                        className="mt-4 flex items-center justify-between gap-3 pt-4"
                        style={{ borderTop: '1px solid var(--line)' }}
                      >
                        <div>
                          <div
                            className="tabular-nums text-xl font-extrabold"
                            style={{ color: 'var(--cocoa)' }}
                          >
                            {formatEgp(product.priceEgp)}
                          </div>
                          {product.inTourNode !== undefined && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onVisitNode(product.inTourNode!);
                              }}
                              className="mt-0.5 inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-xs font-bold underline decoration-dotted underline-offset-4"
                              style={{ color: 'rgba(90, 52, 24, 0.75)' }}
                            >
                              <Compass size={12} />
                              شاهدها في الجولة
                            </button>
                          )}
                        </div>

                        {qty > 0 ? (
                          <div
                            className="inline-flex items-center gap-2 rounded-full p-1"
                            style={{ backgroundColor: 'var(--paper)' }}
                          >
                            <button
                              type="button"
                              onClick={() => onDecrement(product.id)}
                              aria-label={`تقليل كمية ${product.name}`}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 transition-colors"
                              style={{ backgroundColor: 'var(--cream)', color: 'var(--cocoa)' }}
                            >
                              <Minus size={15} />
                            </button>
                            <span
                              className="tabular-nums min-w-6 text-center text-sm font-extrabold"
                              style={{ color: 'var(--ink)' }}
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              disabled={!breadAvailable}
                              onClick={() => onAdd(product.id)}
                              aria-label={`زيادة كمية ${product.name}`}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 transition-colors disabled:opacity-45"
                              style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
                            >
                              <Plus size={15} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!breadAvailable}
                            onClick={() => onAdd(product.id)}
                            className="cursor-pointer whitespace-nowrap rounded-full border-0 px-4 py-2.5 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                            style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
                          >
                            {breadAvailable ? 'أضف للصندوق' : 'يعود السابعة'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Footer Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8 sm:py-4"
          style={{
            backgroundColor: 'var(--cream)',
            borderTop: '1px solid var(--line)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--butter)', color: 'var(--ink)' }}
            >
              <ShoppingBag size={18} />
            </div>
            <div>
              <div className="text-xs font-bold" style={{ color: 'rgba(90, 52, 24, 0.72)' }}>
                {totalCount > 0 ? `${totalCount} قطعة في صندوقك` : 'صندوقك فارغ حالياً'}
              </div>
              <div className="tabular-nums text-lg font-extrabold" style={{ color: 'var(--cocoa)' }}>
                {formatEgp(subtotal)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border-0 px-4 py-2.5 text-sm font-bold transition-colors"
              style={{ backgroundColor: 'rgba(90, 52, 24, 0.1)', color: 'var(--cocoa)' }}
            >
              العودة للجولة
            </button>
            <button
              type="button"
              disabled={totalCount === 0}
              onClick={() => {
                onClose();
                onOpenCheckout();
              }}
              className="cursor-pointer rounded-full border-0 px-6 py-2.5 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-45"
              style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
            >
              إتمام الطلب والدفع
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
