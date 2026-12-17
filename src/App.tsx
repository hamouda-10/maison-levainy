import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Store } from 'lucide-react';
import {
  NODES,
  PINS,
  ROOM_CHIPS,
  SWITCH_LABELS,
  resizePhotoUrl,
  type PinSpec,
  type SwitchKey,
} from './data/bakeryData';
import { formatEgp } from './data/products';
import { BakeryEngine, type EngineSnapshot, type PinProjectedPos } from './engine/bakeryEngine';
import { BoxPanel } from './components/BoxPanel';
import { ShopDrawer } from './components/ShopDrawer';
import { CheckoutModal, type SavedOrderReceipt } from './components/CheckoutModal';

const CART_STORAGE_KEY = 'maison_levain_cart_v1';
const ORDER_STORAGE_KEY = 'maison_levain_last_order_v1';

const INITIAL_SNAPSHOT: EngineSnapshot = {
  pos: 1,
  currentNode: 1,
  settledNode: 1,
  isWalking: false,
  lastRoomNode: 2,
  switches: {
    lights: true,
    ovens: true,
    lamps: true,
    bread: true,
    door: true,
  },
  decodingClip: null,
  minimap: { x: 0.481, y: 0.93, heading: 0 },
  loadProgress: 0.2,
  loaderReady: false,
  hasInteractedCount: 0,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BakeryEngine | null>(null);
  const pinElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const chipRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const pinCoordsRef = useRef<Record<string, { x: number; y: number }>>({});

  const [snap, setSnap] = useState<EngineSnapshot>(INITIAL_SNAPSHOT);
  const [settledNode, setSettledNode] = useState<number | null>(1);
  const [openPinId, setOpenPinId] = useState<string | null>(null);
  const [openPinCorner, setOpenPinCorner] = useState<string>('pos-up-right');
  const [addedPinId, setAddedPinId] = useState<string | null>(null);

  const [boxOpen, setBoxOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quickReserved, setQuickReserved] = useState(false);
  const [badgePopKey, setBadgePopKey] = useState(0);

  const [cart, setCart] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const [lastOrder, setLastOrder] = useState<SavedOrderReceipt | null>(() => {
    try {
      const raw = localStorage.getItem(ORDER_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return null;
  });

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  // Sync body.walk class
  useEffect(() => {
    if (snap.isWalking) {
      document.body.classList.add('walk');
    } else {
      document.body.classList.remove('walk');
    }
    return () => {
      document.body.classList.remove('walk');
    };
  }, [snap.isWalking]);

  // Block engine keyboard/drag when modal overlays are open
  useEffect(() => {
    engineRef.current?.setModalBlocked(shopOpen || checkoutOpen);
  }, [shopOpen, checkoutOpen]);

  // Close open pin when walking away
  useEffect(() => {
    if (settledNode === null) {
      setOpenPinId(null);
    }
  }, [settledNode]);

  // Scroll current room chip into center on mobile
  useEffect(() => {
    if (window.innerWidth <= 820 && snap.currentNode >= 2) {
      chipRefs.current[snap.currentNode]?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [snap.currentNode]);

  // Mount WebGL Bakery Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let engine: BakeryEngine | null = null;
    try {
      engine = new BakeryEngine(canvas, {
        onStateChange: (nextSnap) => {
          setSnap(nextSnap);
        },
        onPinsProject: (projected: PinProjectedPos[], settled: number | null) => {
          setSettledNode((prev) => (prev === settled ? prev : settled));
          const map: Record<string, PinProjectedPos> = {};
          for (const item of projected) {
            map[item.id] = item;
            pinCoordsRef.current[item.id] = { x: item.x, y: item.y };
          }
          for (const pin of PINS) {
            const el = pinElsRef.current[pin.id];
            if (!el) continue;
            const proj = map[pin.id];
            if (proj && proj.inView) {
              el.style.transform = `translate3d(${proj.x.toFixed(1)}px, ${proj.y.toFixed(1)}px, 0)`;
              el.classList.add('visible');
            } else {
              el.classList.remove('visible');
            }
          }
        },
        onSceneClick: () => {
          setOpenPinId(null);
          setBoxOpen(false);
        },
      });
      engineRef.current = engine;
    } catch (err) {
      console.error('WebGL initialization failed:', err);
    }

    return () => {
      engine?.destroy();
      engineRef.current = null;
    };
  }, []);

  // Escape key cascade: checkout -> shop -> box -> pin card -> 3D view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (checkoutOpen) {
        setCheckoutOpen(false);
      } else if (shopOpen) {
        setShopOpen(false);
      } else if (boxOpen) {
        setBoxOpen(false);
      } else if (openPinId) {
        setOpenPinId(null);
      } else if (snap.currentNode !== 1) {
        engineRef.current?.goToNode(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checkoutOpen, shopOpen, boxOpen, openPinId, snap.currentNode]);

  const handleAddToCart = useCallback((productId: string, pinId?: string) => {
    setQuickReserved(false);
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
    setBadgePopKey((k) => k + 1);
    if (pinId) {
      setAddedPinId(pinId);
      setTimeout(() => {
        setAddedPinId((curr) => (curr === pinId ? null : curr));
      }, 900);
    }
  }, []);

  const handleDecrementCart = useCallback((productId: string) => {
    setCart((prev) => {
      const curr = prev[productId] || 0;
      if (curr <= 1) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: curr - 1 };
    });
  }, []);

  const handleQuickReserve = useCallback(() => {
    setCart({});
    setQuickReserved(true);
  }, []);

  const handleOrderComplete = useCallback((receipt: SavedOrderReceipt) => {
    setCart({});
    setLastOrder(receipt);
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(receipt));
    } catch {
      // ignore
    }
  }, []);

  const handlePinDotClick = useCallback((pin: PinSpec) => {
    setBoxOpen(false);
    setOpenPinId((prev) => {
      if (prev === pin.id) return null;
      const coord = pinCoordsRef.current[pin.id];
      const W = window.innerWidth;
      const H = window.innerHeight;
      if (W <= 820) {
        engineRef.current?.centerOnPin(pin.x);
      }
      const isRightHalf = coord ? coord.x > W * 0.62 : false;
      const isTopPart = coord ? coord.y < H * 0.36 : false;
      const corner = isTopPart
        ? isRightHalf
          ? 'pos-down-left'
          : 'pos-down-right'
        : isRightHalf
          ? 'pos-up-left'
          : 'pos-up-right';
      setOpenPinCorner(corner);
      return pin.id;
    });
  }, []);

  const totalItems = useMemo(
    () => Object.values(cart).reduce((sum, n) => sum + n, 0),
    [cart],
  );

  const activeNodeSpec = NODES[snap.currentNode] ?? NODES[1];
  const visibleSwitches = activeNodeSpec.switches;
  const headingWalkBottom = `calc(${142 + 42 * visibleSwitches.length} * var(--u))`;

  // Minimap SVG coordinates (plan cropped x: 0.133..0.867, y: 0.065..0.935)
  const minimapPlanUrl = useMemo(() => resizePhotoUrl(NODES[0].photos.base, 900), []);
  const mmX = ((snap.minimap.x - 0.133) / 0.734) * 300;
  const mmY = ((snap.minimap.y - 0.065) / 0.87) * 200;

  // View tab active state
  const activeViewTab: '3d' | 'walk' | 'plan' | 'shop' = shopOpen
    ? 'shop'
    : snap.currentNode === 0
      ? 'plan'
      : snap.isWalking
        ? 'walk'
        : '3d';

  const showHint =
    !shopOpen &&
    !checkoutOpen &&
    (snap.decodingClip !== null || (snap.isWalking && snap.hasInteractedCount < 3));

  const activeNodePins = useMemo(
    () => (settledNode !== null ? PINS.filter((p) => p.node === settledNode) : []),
    [settledNode],
  );

  return (
    <>
      {/* Layer 1: Full-Viewport WebGL 1 Canvas */}
      <canvas ref={canvasRef} className="bakery-canvas" aria-label="جولة تفاعلية ثلاثية الأبعاد داخل مخبز ميزون لوفان" />

      {/* Layer 2: Walk Shade Overlay */}
      <div className="shade" aria-hidden="true" />

      {/* Layer 3: Interactive Pins */}
      <div className="pins-layer">
        {activeNodePins.map((pin) => {
          const isOpen = openPinId === pin.id;
          const isAdded = addedPinId === pin.id;
          const breadOn = snap.switches.bread;

          return (
            <div
              key={pin.id}
              ref={(el) => {
                pinElsRef.current[pin.id] = el;
              }}
              className={`pin-wrap ${isOpen ? 'open' : ''}`}
            >
              {pin.type === 'room' ? (
                <button
                  type="button"
                  className="pin-tag"
                  onClick={() => {
                    setOpenPinId(null);
                    setBoxOpen(false);
                    if (pin.targetNode !== undefined) {
                      engineRef.current?.goToNode(pin.targetNode);
                    }
                  }}
                >
                  {pin.title}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="pin-dot-btn"
                    aria-label={pin.title}
                    aria-expanded={isOpen}
                    onClick={() => handlePinDotClick(pin)}
                  >
                    <span className="pin-dot-circle" />
                  </button>

                  {isOpen && (
                    <div className={`pin-card ${openPinCorner}`} role="dialog" aria-label={pin.title}>
                      <h3 className="pin-card-title">{pin.title}</h3>
                      <p className="pin-card-text">{pin.text}</p>
                      {pin.priceEgp !== undefined && pin.productId && (
                        <div className="pin-card-footer">
                          <span className="pin-card-price tabular-nums">{formatEgp(pin.priceEgp)}</span>
                          <button
                            type="button"
                            className="pin-add-btn"
                            disabled={!breadOn}
                            onClick={() => handleAddToCart(pin.productId!, pin.id)}
                          >
                            {!breadOn ? 'يعود السابعة' : isAdded ? 'تمت الإضافة ✓' : 'أضف للصندوق'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Layer 4: Interface Chrome */}
      <div className="ui-layer">
        {/* Logo */}
        <button
          type="button"
          className="logo-btn"
          onClick={() => {
            setShopOpen(false);
            setBoxOpen(false);
            setOpenPinId(null);
            engineRef.current?.goToNode(1);
          }}
        >
          ميزون لوفان
        </button>

        {/* Center View Tabs */}
        <nav className="view-tabs" aria-label="أوضاع العرض">
          <button
            type="button"
            className="view-tab"
            aria-pressed={activeViewTab === '3d'}
            onClick={() => {
              setShopOpen(false);
              setBoxOpen(false);
              engineRef.current?.goToNode(1);
            }}
          >
            المخبز ثلاثي الأبعاد
          </button>
          <button
            type="button"
            className="view-tab"
            aria-pressed={activeViewTab === 'walk'}
            onClick={() => {
              setShopOpen(false);
              setBoxOpen(false);
              engineRef.current?.goToNode(snap.lastRoomNode);
            }}
          >
            تجوّل بالداخل
          </button>
          <button
            type="button"
            className="view-tab"
            aria-pressed={activeViewTab === 'plan'}
            onClick={() => {
              setShopOpen(false);
              setBoxOpen(false);
              engineRef.current?.goToNode(0);
            }}
          >
            المخطط
          </button>
          <button
            type="button"
            className="view-tab"
            aria-pressed={activeViewTab === 'shop'}
            onClick={() => {
              setBoxOpen(false);
              setOpenPinId(null);
              setShopOpen(true);
            }}
          >
            <Store size={14} />
            المتجر
          </button>
        </nav>

        {/* Box Button */}
        <button
          type="button"
          className="box-btn"
          aria-expanded={boxOpen}
          onClick={() => {
            setShopOpen(false);
            setOpenPinId(null);
            setQuickReserved(false);
            setBoxOpen((v) => !v);
          }}
        >
          <span>صندوقك</span>
          <span key={badgePopKey} className={`box-count ${badgePopKey > 0 ? 'pop' : ''}`}>
            {totalItems}
          </span>
        </button>

        {/* Minimap */}
        <button
          type="button"
          className="minimap-btn"
          aria-label="افتح المخطط الكامل"
          onClick={() => {
            setBoxOpen(false);
            setOpenPinId(null);
            engineRef.current?.goToNode(0);
          }}
        >
          <img
            src={minimapPlanUrl}
            alt="خريطة مخبز ميزون لوفان"
            className="minimap-img"
            referrerPolicy="no-referrer"
          />
          <svg className="minimap-svg" viewBox="0 0 300 200" aria-hidden="true">
            <g transform={`translate(${mmX.toFixed(1)}, ${mmY.toFixed(1)})`}>
              <path
                d="M0 0 L-26 -46 A53 53 0 0 1 26 -46Z"
                fill="rgba(251, 244, 226, 0.78)"
                transform={`rotate(${snap.minimap.heading.toFixed(1)})`}
              />
              <circle r="8.5" fill="#5A3418" stroke="#FBF4E2" strokeWidth="3.5" />
            </g>
          </svg>
        </button>

        {/* Heading & Description (aria-live) */}
        <div
          className="heading-block"
          aria-live="polite"
          style={{ ['--heading-walk-bottom' as string]: headingWalkBottom }}
        >
          <h1 key={`h-${activeNodeSpec.id}`} className="heading-title anim">
            {activeNodeSpec.heading}
          </h1>
          <p key={`p-${activeNodeSpec.id}`} className="heading-desc anim">
            {activeNodeSpec.desc}
          </p>
        </div>

        {/* Switch Panel */}
        <div
          className={`switches-panel ${visibleSwitches.length === 0 ? 'hidden-panel' : ''}`}
          aria-label="مفاتيح التحكم في المخبز"
        >
          {visibleSwitches.map((key: SwitchKey) => {
            const isOn = snap.switches[key];
            return (
              <button
                key={key}
                type="button"
                role="switch"
                aria-checked={isOn}
                className="switch-row"
                onClick={() => engineRef.current?.toggleSwitch(key)}
              >
                <span>{SWITCH_LABELS[key]}</span>
                <span className="switch-track" aria-hidden="true">
                  <span className="switch-knob" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Hint Pill */}
        <div className={`hint-pill ${showHint ? 'visible' : ''}`} aria-live="polite">
          {snap.decodingClip ? (
            <span className="tabular-nums">جارٍ فتح الطريق {snap.decodingClip.progress}%</span>
          ) : (
            <>
              <span className="hint-keycap">WASD</span>
              <span className="hidden sm:inline">للمشي والتنقل. اسحب للنظر حولك.</span>
              <span className="sm:hidden">اسحب للنظر حولك</span>
            </>
          )}
        </div>

        {/* Room Chips */}
        <nav className="room-chips" aria-label="غرف المخبز">
          {ROOM_CHIPS.map((chip) => {
            const active = snap.currentNode === chip.node;
            return (
              <button
                key={chip.node}
                ref={(el) => {
                  chipRefs.current[chip.node] = el;
                }}
                type="button"
                className="room-chip"
                aria-current={active ? 'location' : undefined}
                onClick={() => {
                  setShopOpen(false);
                  setBoxOpen(false);
                  setOpenPinId(null);
                  engineRef.current?.goToNode(chip.node);
                }}
              >
                {chip.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Box Dropdown Panel (z 12) */}
      <BoxPanel
        open={boxOpen}
        cart={cart}
        breadAvailable={snap.switches.bread}
        lastOrder={lastOrder}
        quickReserved={quickReserved}
        onAdd={(id) => handleAddToCart(id)}
        onDecrement={handleDecrementCart}
        onGoToCounter={() => {
          setBoxOpen(false);
          engineRef.current?.goToNode(3);
        }}
        onOpenShop={() => {
          setBoxOpen(false);
          setShopOpen(true);
        }}
        onOpenCheckout={() => {
          setBoxOpen(false);
          setCheckoutOpen(true);
        }}
        onQuickReserve={handleQuickReserve}
      />

      {/* Full Arabic Bakery Shop Modal (z 20) */}
      <ShopDrawer
        open={shopOpen}
        onClose={() => setShopOpen(false)}
        cart={cart}
        breadAvailable={snap.switches.bread}
        onEnableBread={() => engineRef.current?.setSwitch('bread', true)}
        onAdd={(id) => handleAddToCart(id)}
        onDecrement={handleDecrementCart}
        onOpenCheckout={() => setCheckoutOpen(true)}
        onVisitNode={(nodeId) => engineRef.current?.goToNode(nodeId)}
      />

      {/* Egyptian Multi-Payment Checkout Modal (z 20) */}
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        onOrderComplete={handleOrderComplete}
      />

      {/* Full-Screen Loader (z 30) */}
      <div className={`loader-screen ${snap.loaderReady ? 'done' : ''}`} aria-hidden={snap.loaderReady}>
        <div className="loader-word" style={{ ['--prog' as string]: snap.loadProgress }}>
          <span>ميزون لوفان</span>
          <span className="loader-word-fill" aria-hidden="true">
            ميزون لوفان
          </span>
        </div>
      </div>
    </>
  );
}
