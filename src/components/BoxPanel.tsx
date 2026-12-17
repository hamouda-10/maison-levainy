import React from 'react';
import { Minus, Plus, Store, Receipt } from 'lucide-react';
import { BAKERY_PRODUCTS, formatEgp } from '../data/products';
import type { SavedOrderReceipt } from './CheckoutModal';

interface BoxPanelProps {
  open: boolean;
  cart: Record<string, number>;
  breadAvailable: boolean;
  lastOrder: SavedOrderReceipt | null;
  quickReserved: boolean;
  onAdd: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onGoToCounter: () => void;
  onOpenShop: () => void;
  onOpenCheckout: () => void;
  onQuickReserve: () => void;
}

export const BoxPanel: React.FC<BoxPanelProps> = ({
  open,
  cart,
  breadAvailable,
  lastOrder,
  quickReserved,
  onAdd,
  onDecrement,
  onGoToCounter,
  onOpenShop,
  onOpenCheckout,
  onQuickReserve,
}) => {
  const items = BAKERY_PRODUCTS.filter((p) => (cart[p.id] || 0) > 0);
  const subtotal = items.reduce((sum, p) => sum + p.priceEgp * (cart[p.id] || 0), 0);
  const remainingForFree = Math.max(0, 500 - subtotal);

  return (
    <aside
      className={`box-panel warm-scroll ${open ? 'open' : ''}`}
      aria-label="صندوق المشتريات"
      aria-hidden={!open}
    >
      {quickReserved ? (
        <div>
          <h2 className="d m-0 text-3xl" style={{ color: 'var(--cocoa)' }}>
            نراك في السابعة.
          </h2>
          <p className="m-0 mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
            تم حجز صندوقك على منصة العرض حتى الساعة 10:00 صباحاً. هذا عرض تفاعلي، ولم يتم تسجيل طلب فعلي.
          </p>
          <button
            type="button"
            onClick={onOpenShop}
            className="mt-4 w-full cursor-pointer rounded-full border-0 py-3 text-sm font-extrabold"
            style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
          >
            تصفح المتجر الكامل
          </button>
        </div>
      ) : items.length === 0 ? (
        <div>
          <h2 className="d m-0 text-3xl" style={{ color: 'var(--cocoa)' }}>
            لا يزال فارغاً.
          </h2>
          <p className="m-0 mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
            انتقل إلى منصة العرض واضغط على أي نقطة لاختيار مخبوزاتك، أو تصفح متجر ميزون لوفان الكامل.
          </p>

          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onGoToCounter}
              className="w-full cursor-pointer rounded-full border-0 py-3 text-sm font-extrabold transition-colors"
              style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
            >
              اذهب إلى منصة العرض
            </button>
            <button
              type="button"
              onClick={onOpenShop}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 py-2.5 text-sm font-extrabold transition-colors"
              style={{ backgroundColor: 'rgba(90, 52, 24, 0.1)', color: 'var(--cocoa)' }}
            >
              <Store size={15} />
              تصفح جميع المخبوزات (16 منتج)
            </button>
          </div>

          {lastOrder && (
            <div
              className="mt-4 rounded-xl p-3 text-xs"
              style={{ backgroundColor: 'var(--paper)', border: '1px solid var(--line)' }}
            >
              <div className="flex items-center gap-1.5 font-extrabold" style={{ color: 'var(--cocoa)' }}>
                <Receipt size={14} />
                آخر طلب مسجل #{lastOrder.orderNumber}
              </div>
              <div className="mt-1 opacity-85">
                {lastOrder.paymentLabel} · الإجمالي {formatEgp(lastOrder.total)}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--line)' }}>
            <h2 className="d m-0 text-3xl" style={{ color: 'var(--cocoa)' }}>
              صندوقك
            </h2>
            <button
              type="button"
              onClick={onOpenShop}
              className="cursor-pointer border-0 bg-transparent p-0 text-xs font-extrabold underline decoration-dotted underline-offset-4"
              style={{ color: 'var(--cocoa)' }}
            >
              إضافة المزيد
            </button>
          </div>

          <div>
            {items.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div
                  key={item.id}
                  className="flex min-h-[54px] items-center justify-between gap-2 py-2.5"
                  style={{ borderBottom: '1px solid var(--line)' }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold" style={{ color: 'var(--ink)' }}>
                      {item.name}
                    </div>
                    <div className="tabular-nums text-xs" style={{ color: 'rgba(90, 52, 24, 0.72)' }}>
                      {formatEgp(item.priceEgp * qty)}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onDecrement(item.id)}
                      aria-label={`تقليل ${item.name}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 transition-colors sm:h-8 sm:w-8"
                      style={{ backgroundColor: 'rgba(90, 52, 24, 0.1)', color: 'var(--cocoa)' }}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="tabular-nums min-w-5 text-center text-sm font-extrabold">
                      {qty}
                    </span>
                    <button
                      type="button"
                      disabled={!breadAvailable}
                      onClick={() => onAdd(item.id)}
                      aria-label={`زيادة ${item.name}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 transition-colors disabled:opacity-40 sm:h-8 sm:w-8"
                      style={{ backgroundColor: 'rgba(90, 52, 24, 0.1)', color: 'var(--cocoa)' }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Free delivery hint */}
          <div className="mt-3 text-xs font-medium" style={{ color: 'rgba(90, 52, 24, 0.78)' }}>
            {remainingForFree === 0
              ? 'طلبك مؤهل للتوصيل المجاني داخل القاهرة والجيزة.'
              : `أضف بقيمة ${formatEgp(remainingForFree)} للحصول على توصيل مجاني.`}
          </div>

          {/* Total row */}
          <div
            className="mt-3 flex items-center justify-between pt-3 text-lg font-extrabold"
            style={{ color: 'var(--cocoa)', borderTop: '1px solid var(--line)' }}
          >
            <span>الإجمالي</span>
            <span className="tabular-nums">{formatEgp(subtotal)}</span>
          </div>

          {/* Checkout + Quick Reserve */}
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={onOpenCheckout}
              className="w-full cursor-pointer rounded-full border-0 py-3 text-sm font-extrabold transition-colors"
              style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
            >
              إتمام الطلب والدفع (ج.م)
            </button>
            <button
              type="button"
              onClick={onQuickReserve}
              className="w-full cursor-pointer rounded-full border-0 py-2.5 text-xs font-extrabold transition-colors"
              style={{ backgroundColor: 'rgba(90, 52, 24, 0.1)', color: 'var(--cocoa)' }}
            >
              حجز سريع للاستلام الساعة 7:00
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
