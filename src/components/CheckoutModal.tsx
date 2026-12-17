import React, { useMemo, useState } from 'react';
import {
  X,
  Check,
  Copy,
  CreditCard,
  Smartphone,
  Banknote,
  Building2,
  Receipt,
  Truck,
  Store,
  ShieldCheck,
} from 'lucide-react';
import { BAKERY_PRODUCTS, formatEgp } from '../data/products';

export type EgyptianPaymentMethod = 'instapay' | 'wallet' | 'card' | 'fawry' | 'cod';

export interface SavedOrderReceipt {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  fulfillment: 'delivery' | 'pickup';
  area?: string;
  address?: string;
  slot: string;
  paymentMethod: EgyptianPaymentMethod;
  paymentLabel: string;
  fawryCode?: string;
  walletProvider?: string;
  items: { id: string; name: string; qty: number; priceEgp: number }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
}

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  onOrderComplete: (receipt: SavedOrderReceipt) => void;
}

const CAIRO_GIZA_AREAS = [
  'الزمالك — القاهرة',
  'المعادي — القاهرة',
  'التجمع الخامس — القاهرة الجديدة',
  'مصر الجديدة — القاهرة',
  'مدينة نصر — القاهرة',
  'الشيخ زايد — الجيزة',
  'السادس من أكتوبر — الجيزة',
  'المهندسين والدقي — الجيزة',
];

const PAYMENT_OPTIONS: {
  id: EgyptianPaymentMethod;
  title: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'instapay',
    title: 'إنستا باي (InstaPay)',
    desc: 'تحويل فوري بالجنيه المصري بدون رسوم إضافية',
    icon: <Building2 size={18} />,
  },
  {
    id: 'wallet',
    title: 'المحافظ الإلكترونية',
    desc: 'فودافون كاش · أورنج كاش · اتصالات كاش · WE Pay',
    icon: <Smartphone size={18} />,
  },
  {
    id: 'card',
    title: 'بطاقة بنكية أو ميزة',
    desc: 'Meeza · Visa · Mastercard بعملة الجنيه المصري',
    icon: <CreditCard size={18} />,
  },
  {
    id: 'fawry',
    title: 'فوري (Fawry Pay)',
    desc: 'كود مرجعي للدفع من أي منفذ فوري أو تطبيق myFawry',
    icon: <Receipt size={18} />,
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام',
    desc: 'نقداً أو بالبطاقة عند وصول المندوب لباب المنزل',
    icon: <Banknote size={18} />,
  },
];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  onClose,
  cart,
  onOrderComplete,
}) => {
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<EgyptianPaymentMethod>('instapay');

  // Form inputs
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState(CAIRO_GIZA_AREAS[0]);
  const [address, setAddress] = useState('');
  const [slot, setSlot] = useState('صباحاً 7:00 – 10:00 (ساخن من الفرن)');

  // Payment-specific fields
  const [instapayHandle, setInstapayHandle] = useState('');
  const [walletProvider, setWalletProvider] = useState('فودافون كاش');
  const [walletNumber, setWalletNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  const [formError, setFormError] = useState('');
  const [copiedText, setCopiedText] = useState('');
  const [receipt, setReceipt] = useState<SavedOrderReceipt | null>(null);

  const items = useMemo(() => {
    return BAKERY_PRODUCTS.filter((p) => (cart[p.id] || 0) > 0).map((p) => ({
      id: p.id,
      name: p.name,
      qty: cart[p.id],
      priceEgp: p.priceEgp,
    }));
  }, [cart]);

  const subtotal = useMemo(
    () => items.reduce((acc, it) => acc + it.qty * it.priceEgp, 0),
    [items],
  );
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const deliveryFee = fulfillment === 'pickup' ? 0 : subtotal >= 500 ? 0 : 45;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const fawryPreviewCode = useMemo(() => {
    return `982${Math.floor(1000000 + Math.random() * 8999999)}`;
  }, [open]);

  if (!open) return null;

  const handleCopy = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedText(val);
    setTimeout(() => setCopiedText(''), 1800);
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'LEVAIN10' || code === 'PARIS10' || code === 'مخبز10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('الكود غير صحيح. جرّب كود LEVAIN10 لخصم 10%');
    }
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('الصندوق فارغ، أضف منتجاتك أولاً.');
      return;
    }
    if (name.trim().length < 2) {
      setFormError('يرجى إدخال الاسم الكامل.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015 (11 رقم).');
      return;
    }
    if (fulfillment === 'delivery' && address.trim().length < 5) {
      setFormError('يرجى إدخال العنوان التفصيلي للتوصيل.');
      return;
    }
    if (paymentMethod === 'wallet' && !/^01[0125]\d{8}$/.test(walletNumber.replace(/\s+/g, ''))) {
      setFormError('يرجى إدخال رقم المحفظة الإلكترونية المكون من 11 رقم.');
      return;
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16 || cardExpiry.length < 5 || cardCvv.replace(/\D/g, '').length < 3) {
        setFormError('يرجى التحقق من بيانات البطاقة البنكية (16 رقم، تاريخ الانتهاء، ورمز CVV).');
        return;
      }
    }

    const payObj = PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)!;
    const orderNum = `ML-${Math.floor(1000 + Math.random() * 8999)}`;
    const saved: SavedOrderReceipt = {
      orderNumber: orderNum,
      createdAt: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      customerName: name.trim(),
      phone: cleanPhone,
      fulfillment,
      area: fulfillment === 'delivery' ? area : undefined,
      address: fulfillment === 'delivery' ? address.trim() : undefined,
      slot,
      paymentMethod,
      paymentLabel:
        paymentMethod === 'wallet' ? `${payObj.title} (${walletProvider})` : payObj.title,
      fawryCode: paymentMethod === 'fawry' ? fawryPreviewCode : undefined,
      walletProvider: paymentMethod === 'wallet' ? walletProvider : undefined,
      items,
      subtotal,
      discount,
      deliveryFee,
      total,
    };

    setReceipt(saved);
    onOrderComplete(saved);
  };

  const closeAndReset = () => {
    setReceipt(null);
    setFormError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center p-0 sm:p-4 md:p-6"
      style={{ backgroundColor: 'rgba(42, 28, 18, 0.62)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الطلب والدفع"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAndReset();
      }}
    >
      <div
        className="relative flex h-full w-full max-w-5xl flex-col overflow-hidden sm:h-auto sm:max-h-[92vh] sm:rounded-2xl"
        style={{
          backgroundColor: 'var(--paper)',
          color: 'var(--ink)',
          boxShadow: '0 24px 64px rgba(30, 16, 6, 0.4)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-4 px-5 py-4 sm:px-7"
          style={{
            backgroundColor: 'var(--cream)',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <div>
            <h2 className="d m-0 text-2xl sm:text-3xl" style={{ color: 'var(--cocoa)' }}>
              {receipt ? 'تأكيد طلبك من ميزون لوفان' : 'إتمام الطلب والدفع المحلي'}
            </h2>
            <p className="m-0 mt-0.5 text-xs sm:text-sm" style={{ color: 'rgba(42, 28, 18, 0.7)' }}>
              {receipt
                ? `رقم الطلب #${receipt.orderNumber} · تم الاستلام بنجاح`
                : 'ندعم الدفع بالجنيه المصري عبر إنستا باي، فودافون كاش، ميزة، فوري، وعند الاستلام'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeAndReset}
            aria-label="إغلاق نافذة الدفع"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-0"
            style={{ backgroundColor: 'rgba(90, 52, 24, 0.1)', color: 'var(--cocoa)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="warm-scroll flex-1 overflow-y-auto p-5 sm:p-7">
          {receipt ? (
            /* Confirmation Receipt View */
            <div className="mx-auto max-w-2xl space-y-5">
              <div
                className="rounded-2xl p-6 text-center"
                style={{ backgroundColor: 'var(--cream)', boxShadow: '0 8px 24px rgba(42, 28, 18, 0.08)' }}
              >
                <div
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
                  style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
                >
                  <Check size={28} />
                </div>
                <h3 className="d m-0 mt-4 text-3xl" style={{ color: 'var(--cocoa)' }}>
                  نراك قريباً يا {receipt.customerName}
                </h3>
                <p className="m-0 mt-2 text-sm leading-relaxed" style={{ color: 'rgba(42, 28, 18, 0.8)' }}>
                  تم تسجيل طلبك رقم <strong className="tabular-nums">#{receipt.orderNumber}</strong> بطريقة الدفع:{' '}
                  <strong>{receipt.paymentLabel}</strong>.
                </p>

                {receipt.fawryCode && (
                  <div
                    className="mx-auto mt-4 flex max-w-sm items-center justify-between rounded-xl px-4 py-3"
                    style={{ backgroundColor: 'var(--butter)', color: 'var(--ink)' }}
                  >
                    <div className="text-right">
                      <div className="text-xs font-bold">كود فوري المرجعي (صالح 24 ساعة)</div>
                      <div className="tabular-nums text-lg font-extrabold tracking-wider">
                        {receipt.fawryCode}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(receipt.fawryCode!)}
                      className="flex cursor-pointer items-center gap-1 rounded-full border-0 px-3 py-1.5 text-xs font-extrabold"
                      style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
                    >
                      <Copy size={13} />
                      {copiedText === receipt.fawryCode ? 'تم النسخ' : 'نسخ'}
                    </button>
                  </div>
                )}

                {receipt.paymentMethod === 'instapay' && (
                  <div
                    className="mx-auto mt-4 flex max-w-sm items-center justify-between rounded-xl px-4 py-3"
                    style={{ backgroundColor: 'var(--paper)', border: '1px solid var(--line)' }}
                  >
                    <div className="text-right">
                      <div className="text-xs font-bold" style={{ color: 'var(--cocoa)' }}>
                        عنوان التحويل على InstaPay
                      </div>
                      <div className="text-sm font-extrabold" dir="ltr">
                        maisonlevain@instapay
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('maisonlevain@instapay')}
                      className="flex cursor-pointer items-center gap-1 rounded-full border-0 px-3 py-1.5 text-xs font-extrabold"
                      style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
                    >
                      <Copy size={13} />
                      {copiedText === 'maisonlevain@instapay' ? 'تم النسخ' : 'نسخ'}
                    </button>
                  </div>
                )}
              </div>

              <div
                className="rounded-2xl p-6"
                style={{ backgroundColor: 'var(--cream)', border: '1px solid var(--line)' }}
              >
                <div className="flex flex-wrap justify-between gap-2 pb-3 text-sm" style={{ borderBottom: '1px solid var(--line)' }}>
                  <span>
                    <strong>طريقة الاستلام:</strong>{' '}
                    {receipt.fulfillment === 'delivery'
                      ? `توصيل إلى ${receipt.area} — ${receipt.address}`
                      : 'استلام مباشر من منصة العرض في المخبز'}
                  </span>
                  <span>
                    <strong>الموعد:</strong> {receipt.slot}
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {receipt.items.map((it) => (
                    <div key={it.id} className="flex items-center justify-between text-sm">
                      <span>
                        {it.name} × <span className="tabular-nums font-bold">{it.qty}</span>
                      </span>
                      <span className="tabular-nums font-bold">{formatEgp(it.qty * it.priceEgp)}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-1.5 pt-3 text-sm" style={{ borderTop: '1px solid var(--line)' }}>
                  <div className="flex justify-between">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums">{formatEgp(receipt.subtotal)}</span>
                  </div>
                  {receipt.discount > 0 && (
                    <div className="flex justify-between font-bold" style={{ color: '#2F6B3C' }}>
                      <span>خصم الكود الترويجي (10%)</span>
                      <span className="tabular-nums">− {formatEgp(receipt.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>رسوم التوصيل</span>
                    <span className="tabular-nums">
                      {receipt.deliveryFee === 0 ? 'مجاناً' : formatEgp(receipt.deliveryFee)}
                    </span>
                  </div>
                  <div
                    className="flex justify-between pt-2 text-lg font-extrabold"
                    style={{ color: 'var(--cocoa)', borderTop: '1px solid var(--line)' }}
                  >
                    <span>الإجمالي النهائي</span>
                    <span className="tabular-nums">{formatEgp(receipt.total)}</span>
                  </div>
                </div>

                <p
                  className="m-0 mt-4 rounded-xl px-3.5 py-2.5 text-xs"
                  style={{ backgroundColor: 'var(--paper)', color: 'rgba(42, 28, 18, 0.78)' }}
                >
                  ملاحظة: هذا موقع عرض وتجربة تسوق تفاعلية؛ لم يتم خصم أي مبالغ مالية حقيقية.
                </p>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={closeAndReset}
                  className="cursor-pointer rounded-full border-0 px-8 py-3 text-sm font-extrabold"
                  style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
                >
                  العودة إلى جولة المخبز
                </button>
              </div>
            </div>
          ) : (
            /* Checkout Form & Summary Split */
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Right Column: Details & Payment (7 cols) */}
              <div className="space-y-5 lg:col-span-7">
                {/* 1. Fulfillment */}
                <section
                  className="rounded-2xl p-5"
                  style={{ backgroundColor: 'var(--cream)' }}
                >
                  <h3 className="d m-0 mb-3 text-2xl" style={{ color: 'var(--cocoa)' }}>
                    ١. طريقة الاستلام
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setFulfillment('delivery')}
                      className="flex cursor-pointer items-center gap-3 rounded-xl p-3.5 text-right transition-colors"
                      style={{
                        backgroundColor: fulfillment === 'delivery' ? 'var(--cocoa)' : 'var(--paper)',
                        color: fulfillment === 'delivery' ? 'var(--cream)' : 'var(--ink)',
                        border: '1px solid var(--line)',
                      }}
                    >
                      <Truck size={20} className="shrink-0" />
                      <div>
                        <div className="text-sm font-extrabold">توصيل للمنزل</div>
                        <div className="text-xs opacity-80">
                          {subtotal >= 500 ? 'مجاناً لطلبك' : '45 ج.م (مجاني فوق 500 ج.م)'}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillment('pickup')}
                      className="flex cursor-pointer items-center gap-3 rounded-xl p-3.5 text-right transition-colors"
                      style={{
                        backgroundColor: fulfillment === 'pickup' ? 'var(--cocoa)' : 'var(--paper)',
                        color: fulfillment === 'pickup' ? 'var(--cream)' : 'var(--ink)',
                        border: '1px solid var(--line)',
                      }}
                    >
                      <Store size={20} className="shrink-0" />
                      <div>
                        <div className="text-sm font-extrabold">استلام من المخبز</div>
                        <div className="text-xs opacity-80">مجاناً · يُجهز على منصة العرض</div>
                      </div>
                    </button>
                  </div>

                  {/* Customer Info */}
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold" style={{ color: 'var(--cocoa)' }}>
                        الاسم الكامل *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="مثال: أحمد محمود"
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--paper)',
                          border: '1px solid var(--line)',
                          color: 'var(--ink)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold" style={{ color: 'var(--cocoa)' }}>
                        رقم الموبايل المصري *
                      </label>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01012345678"
                        className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--paper)',
                          border: '1px solid var(--line)',
                          color: 'var(--ink)',
                        }}
                      />
                    </div>
                  </div>

                  {fulfillment === 'delivery' && (
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold" style={{ color: 'var(--cocoa)' }}>
                          المنطقة (القاهرة والجيزة)
                        </label>
                        <select
                          value={area}
                          onChange={(e) => setArea(e.target.value)}
                          className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                          style={{
                            backgroundColor: 'var(--paper)',
                            border: '1px solid var(--line)',
                            color: 'var(--ink)',
                          }}
                        >
                          {CAIRO_GIZA_AREAS.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold" style={{ color: 'var(--cocoa)' }}>
                          العنوان التفصيلي *
                        </label>
                        <input
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="الشارع، رقم العمارة، الدور والشقة"
                          className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                          style={{
                            backgroundColor: 'var(--paper)',
                            border: '1px solid var(--line)',
                            color: 'var(--ink)',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="mt-3">
                    <label className="mb-1 block text-xs font-bold" style={{ color: 'var(--cocoa)' }}>
                      موعد {fulfillment === 'delivery' ? 'التوصيل' : 'الاستلام'} المفضل
                    </label>
                    <select
                      value={slot}
                      onChange={(e) => setSlot(e.target.value)}
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--paper)',
                        border: '1px solid var(--line)',
                        color: 'var(--ink)',
                      }}
                    >
                      <option value="صباحاً 7:00 – 10:00 (ساخن من الفرن)">صباحاً 7:00 – 10:00 (ساخن من الفرن)</option>
                      <option value="ظهراً 12:00 – 3:00">ظهراً 12:00 – 3:00</option>
                      <option value="مساءً 4:00 – 6:00">مساءً 4:00 – 6:00</option>
                    </select>
                  </div>
                </section>

                {/* 2. Egyptian Payment Methods */}
                <section
                  className="rounded-2xl p-5"
                  style={{ backgroundColor: 'var(--cream)' }}
                >
                  <h3 className="d m-0 mb-3 text-2xl" style={{ color: 'var(--cocoa)' }}>
                    ٢. وسيلة الدفع بالجنيه المصري
                  </h3>
                  <div className="space-y-2.5">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const active = paymentMethod === opt.id;
                      return (
                        <div key={opt.id}>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3 text-right transition-colors"
                            style={{
                              backgroundColor: active ? 'rgba(90, 52, 24, 0.1)' : 'var(--paper)',
                              border: active ? '2px solid var(--cocoa)' : '1px solid var(--line)',
                              color: 'var(--ink)',
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                                style={{
                                  backgroundColor: active ? 'var(--cocoa)' : 'var(--cream)',
                                  color: active ? 'var(--cream)' : 'var(--cocoa)',
                                }}
                              >
                                {opt.icon}
                              </span>
                              <div>
                                <div className="text-sm font-extrabold" style={{ color: 'var(--cocoa)' }}>
                                  {opt.title}
                                </div>
                                <div className="text-xs" style={{ color: 'rgba(42, 28, 18, 0.72)' }}>
                                  {opt.desc}
                                </div>
                              </div>
                            </div>
                            <span
                              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                              style={{
                                border: '2px solid var(--cocoa)',
                                backgroundColor: active ? 'var(--cocoa)' : 'transparent',
                                color: 'var(--cream)',
                              }}
                            >
                              {active && <Check size={12} />}
                            </span>
                          </button>

                          {/* Dynamic Details per Payment Method */}
                          {active && paymentMethod === 'instapay' && (
                            <div
                              className="mt-2 space-y-2.5 rounded-xl p-4 text-sm"
                              style={{ backgroundColor: 'var(--paper)', border: '1px solid var(--line)' }}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>
                                  حوّل <strong>{formatEgp(total)}</strong> إلى عنواننا على إنستا باي:
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy('maisonlevain@instapay')}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 py-1 text-xs font-extrabold"
                                  style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
                                >
                                  <span dir="ltr">maisonlevain@instapay</span>
                                  <Copy size={12} />
                                  {copiedText === 'maisonlevain@instapay' && '✓'}
                                </button>
                              </div>
                              <input
                                type="text"
                                value={instapayHandle}
                                onChange={(e) => setInstapayHandle(e.target.value)}
                                placeholder="عنوان حسابك على إنستا باي أو رقم التحويل (اختياري)"
                                className="w-full rounded-lg px-3 py-2 text-xs outline-none"
                                style={{
                                  backgroundColor: 'var(--cream)',
                                  border: '1px solid var(--line)',
                                  color: 'var(--ink)',
                                }}
                              />
                            </div>
                          )}

                          {active && paymentMethod === 'wallet' && (
                            <div
                              className="mt-2 grid grid-cols-1 gap-2.5 rounded-xl p-4 sm:grid-cols-2"
                              style={{ backgroundColor: 'var(--paper)', border: '1px solid var(--line)' }}
                            >
                              <select
                                value={walletProvider}
                                onChange={(e) => setWalletProvider(e.target.value)}
                                className="rounded-lg px-3 py-2 text-xs font-bold outline-none"
                                style={{
                                  backgroundColor: 'var(--cream)',
                                  border: '1px solid var(--line)',
                                  color: 'var(--ink)',
                                }}
                              >
                                <option value="فودافون كاش">فودافون كاش (Vodafone Cash)</option>
                                <option value="أورنج كاش">أورنج كاش (Orange Cash)</option>
                                <option value="اتصالات كاش">اتصالات كاش (e& Money)</option>
                                <option value="WE Pay">وي باي (WE Pay)</option>
                              </select>
                              <input
                                type="tel"
                                dir="ltr"
                                value={walletNumber}
                                onChange={(e) => setWalletNumber(e.target.value)}
                                placeholder="رقم المحفظة: 010xxxxxxxx"
                                className="rounded-lg px-3 py-2 text-left text-xs outline-none"
                                style={{
                                  backgroundColor: 'var(--cream)',
                                  border: '1px solid var(--line)',
                                  color: 'var(--ink)',
                                }}
                              />
                            </div>
                          )}

                          {active && paymentMethod === 'card' && (
                            <div
                              className="mt-2 space-y-2.5 rounded-xl p-4"
                              style={{ backgroundColor: 'var(--paper)', border: '1px solid var(--line)' }}
                            >
                              <input
                                type="text"
                                inputMode="numeric"
                                dir="ltr"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                                placeholder="رقم البطاقة (ميزة / Visa / Mastercard)"
                                className="w-full rounded-lg px-3 py-2 text-left text-xs tracking-wider outline-none"
                                style={{
                                  backgroundColor: 'var(--cream)',
                                  border: '1px solid var(--line)',
                                  color: 'var(--ink)',
                                }}
                              />
                              <div className="grid grid-cols-2 gap-2.5">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  dir="ltr"
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                                  placeholder="MM/YY"
                                  className="rounded-lg px-3 py-2 text-left text-xs outline-none"
                                  style={{
                                    backgroundColor: 'var(--cream)',
                                    border: '1px solid var(--line)',
                                    color: 'var(--ink)',
                                  }}
                                />
                                <input
                                  type="password"
                                  inputMode="numeric"
                                  maxLength={4}
                                  dir="ltr"
                                  value={cardCvv}
                                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                                  placeholder="CVV"
                                  className="rounded-lg px-3 py-2 text-left text-xs outline-none"
                                  style={{
                                    backgroundColor: 'var(--cream)',
                                    border: '1px solid var(--line)',
                                    color: 'var(--ink)',
                                  }}
                                />
                              </div>
                            </div>
                          )}

                          {active && paymentMethod === 'fawry' && (
                            <div
                              className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl p-4 text-xs"
                              style={{ backgroundColor: 'var(--paper)', border: '1px solid var(--line)' }}
                            >
                              <span>
                                عند تأكيد الطلب سيصدر لك كود الدفع المرجعي لفوري فوراً بقيمة{' '}
                                <strong>{formatEgp(total)}</strong>.
                              </span>
                              <span className="tabular-nums font-extrabold" style={{ color: 'var(--cocoa)' }}>
                                كود متوقع: {fawryPreviewCode}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Left Column: Order Summary (5 cols) */}
              <div className="lg:col-span-5">
                <div
                  className="sticky top-0 rounded-2xl p-5"
                  style={{ backgroundColor: 'var(--cream)' }}
                >
                  <h3 className="d m-0 mb-3 text-2xl" style={{ color: 'var(--cocoa)' }}>
                    ملخص الصندوق
                  </h3>

                  <div className="max-h-56 space-y-2.5 overflow-y-auto pl-1">
                    {items.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-center justify-between gap-2 pb-2 text-sm"
                        style={{ borderBottom: '1px solid var(--line)' }}
                      >
                        <div>
                          <div className="font-bold">{it.name}</div>
                          <div className="tabular-nums text-xs" style={{ color: 'rgba(90, 52, 24, 0.7)' }}>
                            {formatEgp(it.priceEgp)} × {it.qty}
                          </div>
                        </div>
                        <div className="tabular-nums font-extrabold" style={{ color: 'var(--cocoa)' }}>
                          {formatEgp(it.priceEgp * it.qty)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Promo Code */}
                  <div className="mt-4">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="كود خصم (جرّب LEVAIN10)"
                        className="flex-1 rounded-full px-3.5 py-2 text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--paper)',
                          border: '1px solid var(--line)',
                          color: 'var(--ink)',
                        }}
                      />
                      <button
                        type="button"
                        onClick={applyPromo}
                        className="cursor-pointer rounded-full border-0 px-4 py-2 text-xs font-extrabold"
                        style={{ backgroundColor: 'rgba(90, 52, 24, 0.14)', color: 'var(--cocoa)' }}
                      >
                        تطبيق
                      </button>
                    </div>
                    {promoApplied && (
                      <p className="m-0 mt-1.5 text-xs font-bold" style={{ color: '#2F6B3C' }}>
                        تم تفعيل خصم 10% بنجاح!
                      </p>
                    )}
                    {promoError && (
                      <p className="m-0 mt-1.5 text-xs font-bold" style={{ color: '#A3321F' }}>
                        {promoError}
                      </p>
                    )}
                  </div>

                  {/* Totals */}
                  <div className="mt-4 space-y-2 pt-3 text-sm" style={{ borderTop: '1px solid var(--line)' }}>
                    <div className="flex justify-between">
                      <span>المجموع الفرعي</span>
                      <span className="tabular-nums font-bold">{formatEgp(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between font-bold" style={{ color: '#2F6B3C' }}>
                        <span>خصم LEVAIN10</span>
                        <span className="tabular-nums">− {formatEgp(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>التوصيل</span>
                      <span className="tabular-nums font-bold">
                        {deliveryFee === 0 ? 'مجاناً' : formatEgp(deliveryFee)}
                      </span>
                    </div>
                    <div
                      className="flex justify-between pt-2.5 text-xl font-extrabold"
                      style={{ color: 'var(--cocoa)', borderTop: '1px solid var(--line)' }}
                    >
                      <span>الإجمالي</span>
                      <span className="tabular-nums">{formatEgp(total)}</span>
                    </div>
                  </div>

                  {formError && (
                    <div
                      className="mt-3 rounded-xl px-3.5 py-2.5 text-xs font-bold"
                      style={{ backgroundColor: 'rgba(163, 50, 31, 0.12)', color: '#8E2514' }}
                    >
                      {formError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="mt-4 w-full cursor-pointer rounded-full border-0 py-3.5 text-sm font-extrabold transition-colors"
                    style={{ backgroundColor: 'var(--cocoa)', color: 'var(--cream)' }}
                  >
                    تأكيد الطلب ({formatEgp(total)})
                  </button>

                  <div
                    className="mt-3 flex items-center justify-center gap-1.5 text-xs"
                    style={{ color: 'rgba(42, 28, 18, 0.68)' }}
                  >
                    <ShieldCheck size={14} />
                    <span>معاملة آمنة · جميع الأسعار شاملة الضريبة بالجنيه المصري</span>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
