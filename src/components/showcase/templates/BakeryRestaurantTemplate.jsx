import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Calendar,
  Clock,
  Users,
  Utensils,
  Plus,
  Minus,
  Trash2,
  X,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  MapPin,
  Phone,
  Heart
} from 'lucide-react';

const DEFAULT_FOOD_FALLBACK =
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&q=80&auto=format&fit=crop';

const MENU_ITEMS = [
  {
    id: 'croissant-butter',
    name: 'French Butter Croissant',
    category: 'Pastries & Viennoiserie',
    price: 4.5,
    tags: ['Organic', 'Bestseller'],
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=1200&q=80&auto=format&fit=crop',
    description: 'Flaky, 84-layer AOP Charentes-Poitou butter croissant baked fresh every morning at 5:00 AM.'
  },
  {
    id: 'pain-chocolat',
    name: 'Valrhona Chocolate Pain au Chocolat',
    category: 'Pastries & Viennoiserie',
    price: 5.25,
    tags: ['Valrhona 70%'],
    image: 'https://images.unsplash.com/photo-1530610476181-d83430b64dcd?w=1200&q=80&auto=format&fit=crop',
    description: 'Laminated Viennoiserie filled with double dark Valrhona chocolate batons.'
  },
  {
    id: 'sourdough-country',
    name: 'Artisan Country Sourdough Batard',
    category: 'Artisan Breads',
    price: 8.5,
    tags: ['36h Fermented', 'Vegan'],
    image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=1200&q=80&auto=format&fit=crop',
    description: 'Crusty loaf made with 100-year-old sourdough starter, stoneground heritage wheat, and sea salt.'
  },
  {
    id: 'baguette-tradition',
    name: 'French Tradition Baguette',
    category: 'Artisan Breads',
    price: 3.95,
    tags: ['Classic French'],
    image: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=1200&q=80&auto=format&fit=crop',
    description: 'Golden, crackling crust with airy, open honeycomb crumb. Perfect for cheese or dipping.'
  },
  {
    id: 'avocado-tartine',
    name: 'Smoked Salmon & Avocado Tartine',
    category: 'Brunch',
    price: 16.5,
    tags: ['Chef Special', 'Organic'],
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80&auto=format&fit=crop',
    description: 'Toasted sourdough topped with house-cured salmon, smashed Hass avocado, poached egg, and dill.'
  },
  {
    id: 'brioche-french-toast',
    name: 'Berry Brioche French Toast',
    category: 'Brunch',
    price: 14.75,
    tags: ['Sweet Favorite'],
    image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=1200&q=80&auto=format&fit=crop',
    description: 'Thick cut house brioche, Madagascar vanilla bean custard, fresh wild berries, and maple syrup.'
  },
  {
    id: 'flat-white-espresso',
    name: 'Single Origin Flat White',
    category: 'Beverages & Coffee',
    price: 4.75,
    tags: ['Ethical Beans'],
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=1200&q=80&auto=format&fit=crop',
    description: 'Double shot of Ethiopian Yirgacheffe espresso with velvety steamed microfoam milk.'
  },
  {
    id: 'matcha-latte',
    name: 'Ceremonial Uji Matcha Latte',
    category: 'Beverages & Coffee',
    price: 5.5,
    tags: ['Antioxidant Rich'],
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=1200&q=80&auto=format&fit=crop',
    description: 'First harvest stoneground Uji matcha whisked with oat milk and subtle blossom honey.'
  }
];

export default function BakeryRestaurantTemplate({ onClose }) {
  // State
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([
    { ...MENU_ITEMS[0], quantity: 2 },
    { ...MENU_ITEMS[2], quantity: 1 }
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [dietaryNotes, setDietaryNotes] = useState('');
  
  // Checkout modal
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderAddress, setOrderAddress] = useState('');
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [orderNum, setOrderNum] = useState('');

  // Reservation State
  const [resDate, setResDate] = useState('2026-09-12');
  const [resTime, setResTime] = useState('7:00 PM');
  const [resArea, setResArea] = useState('Garden Patio');
  const [resGuests, setResGuests] = useState(4);
  const [resName, setResName] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resEmail, setResEmail] = useState('');
  const [resConfirmed, setResConfirmed] = useState(false);
  const [resId, setResId] = useState('');

  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_FOOD_FALLBACK;
  };

  const filteredMenuItems = useMemo(() => {
    if (selectedCategory === 'All') return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const addToCart = (item) => {
    const existing = cart.find((i) => i.id === item.id);
    if (existing) {
      setCart(cart.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    setIsCartOpen(true);
  };

  const updateQuantity = (id, delta) => {
    setCart(
      cart
        .map((item) => {
          if (item.id === id) {
            const newQ = item.quantity + delta;
            return newQ > 0 ? { ...item, quantity: newQ } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cart]);

  const cartTax = cartSubtotal * 0.08;
  const deliveryFee = cartSubtotal > 35 || cartSubtotal === 0 ? 0 : 3.99;
  const cartTotal = cartSubtotal + cartTax + deliveryFee;

  const totalCartCount = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.quantity, 0);
  }, [cart]);

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    if (!orderName || !orderPhone) return;
    setOrderNum('ORD-' + Math.floor(1000 + Math.random() * 9000));
    setOrderConfirmed(true);
  };

  const handleReserveSubmit = (e) => {
    e.preventDefault();
    if (!resName || !resPhone) return;
    setResId('RES-' + Math.floor(10000 + Math.random() * 90000));
    setResConfirmed(true);
  };

  return (
    <div
      className="min-h-screen font-sans text-stone-100 relative selection:bg-amber-600 selection:text-white"
      style={{
        backgroundColor: 'var(--bg, #0c0a09)',
        color: 'var(--text, #fafaf9)'
      }}
    >
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-stone-950/90 backdrop-blur-md border-b border-amber-900/30 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white shadow-lg shadow-amber-900/30">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-serif font-bold text-amber-100 tracking-wider">ARTISAN CRUST</h1>
            <p className="text-[10px] font-mono tracking-widest text-amber-500 uppercase">Organic Bakery & Bistro</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-xs font-medium text-stone-300">
          <a href="#menu" className="hover:text-amber-400 transition-colors">Pastry & Breads</a>
          <a href="#bistro" className="hover:text-amber-400 transition-colors">Bistro Dining</a>
          <a href="#about" className="hover:text-amber-400 transition-colors">Our Sourdough Story</a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setIsReserveModalOpen(true);
              setResConfirmed(false);
            }}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 transition-all shadow-md shadow-amber-900/30"
          >
            Reserve Table
          </button>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 rounded-xl bg-stone-900 border border-white/10 hover:border-amber-500/50 text-stone-200 transition-all flex items-center gap-2 px-3 text-xs"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span className="font-mono font-bold">${cartSubtotal.toFixed(2)}</span>
            {totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-500 text-stone-950 font-mono text-[10px] font-extrabold flex items-center justify-center shadow-md">
                {totalCartCount}
              </span>
            )}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-stone-300 transition-colors"
              title="Close Template"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&q=80&auto=format&fit=crop"
            alt="Artisan Bakery Hero"
            onError={(e) => handleImageError(e, DEFAULT_FOOD_FALLBACK)}
            className="w-full h-full object-cover brightness-[0.35]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0a09] via-transparent to-[#0c0a09]/50" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center space-y-5 py-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-amber-600/40 bg-amber-900/20 text-amber-400 text-xs font-mono tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" /> French Viennoiserie & Sourdough Studio
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-stone-100 tracking-tight leading-tight">
            Baked with Passion, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600">
              Served with Elegance
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
            Slow-fermented organic breads, delicate French pastries, and artisanal coffee crafted fresh daily by Master Baker Laurent Dubois.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href="#menu"
              className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-900/40 flex items-center gap-2"
            >
              Explore Menu <ChevronRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => {
                setIsReserveModalOpen(true);
                setResConfirmed(false);
              }}
              className="px-6 py-3 rounded-xl bg-stone-900/80 border border-amber-600/40 hover:bg-stone-800 text-stone-200 font-bold text-xs uppercase tracking-wider transition-all backdrop-blur-sm"
            >
              Book a Dining Table
            </button>
          </div>
        </div>
      </section>

      {/* Menu Filter & Product Grid */}
      <section id="menu" className="max-w-7xl mx-auto px-4 lg:px-8 py-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-800 pb-6">
          <div>
            <span className="text-xs font-mono text-amber-500 tracking-widest uppercase">OUR MENU</span>
            <h3 className="text-2xl sm:text-4xl font-serif font-bold text-white mt-1">Artisanal Specialties</h3>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Pastries & Viennoiserie', 'Artisan Breads', 'Brunch', 'Beverages & Coffee'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-900/30'
                    : 'bg-stone-900 border border-stone-800 text-stone-300 hover:border-amber-600/40 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredMenuItems.map((item) => (
            <div
              key={item.id}
              className="group bg-stone-900/50 border border-stone-800 rounded-2xl overflow-hidden hover:border-amber-600/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-stone-950">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => handleImageError(e, DEFAULT_FOOD_FALLBACK)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                    {item.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="bg-stone-950/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[9px] font-mono text-amber-400 border border-amber-500/30"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                      {item.name}
                    </h4>
                    <span className="text-sm font-bold font-mono text-amber-400">${item.price.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-stone-400 font-light leading-relaxed line-clamp-2">{item.description}</p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  onClick={() => addToCart(item)}
                  className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-amber-600 text-stone-200 hover:text-stone-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 group-hover:shadow-md"
                >
                  <Plus className="w-4 h-4" /> Add to Order
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Slide-out Order Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-stone-900 border-l border-stone-800 h-full flex flex-col justify-between p-6 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-stone-800 pb-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <ShoppingBag className="w-5 h-5" />
                  <h3 className="text-base font-serif font-bold text-white">Your Order Cart</h3>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-12 text-center text-stone-500 text-xs font-mono space-y-2">
                  <Utensils className="w-8 h-8 mx-auto text-stone-700" />
                  <p>Your order cart is empty.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-stone-950 border border-stone-800 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => handleImageError(e, DEFAULT_FOOD_FALLBACK)}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div>
                          <div className="font-semibold text-white">{item.name}</div>
                          <div className="text-[10px] text-amber-400 font-mono">${item.price.toFixed(2)} each</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-6 h-6 rounded bg-stone-800 hover:bg-stone-700 text-white flex items-center justify-center font-bold"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono text-xs font-bold px-1 text-white">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-6 h-6 rounded bg-stone-800 hover:bg-stone-700 text-white flex items-center justify-center font-bold"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-stone-800 pt-4 space-y-4">
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-stone-400">
                    <span>Subtotal:</span>
                    <span className="text-white">${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-stone-400">
                    <span>Tax (8%):</span>
                    <span className="text-white">${cartTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-stone-400">
                    <span>Delivery Fee:</span>
                    <span className="text-white">{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-stone-200 font-bold border-t border-stone-800 pt-2 text-sm">
                    <span>Total:</span>
                    <span className="text-amber-400">${cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Special Dietary Notes</label>
                  <input
                    type="text"
                    value={dietaryNotes}
                    onChange={(e) => setDietaryNotes(e.target.value)}
                    placeholder="e.g. Extra toasted, allergy alerts..."
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                    setOrderConfirmed(false);
                  }}
                  className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-900/40"
                >
                  Proceed to Checkout (${cartTotal.toFixed(2)})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-stone-900 border border-amber-600/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {!orderConfirmed ? (
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-amber-500 tracking-widest uppercase">ONLINE ORDER</span>
                  <h3 className="text-xl font-serif font-bold text-white">Delivery / Pickup Details</h3>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={orderName}
                    onChange={(e) => setOrderName(e.target.value)}
                    placeholder="Chef Camille Laurent"
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={orderPhone}
                    onChange={(e) => setOrderPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Delivery Address</label>
                  <input
                    type="text"
                    value={orderAddress}
                    onChange={(e) => setOrderAddress(e.target.value)}
                    placeholder="742 Evergreen Terrace, Suite 4B"
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 text-xs font-mono space-y-1">
                  <div className="flex justify-between text-stone-400">
                    <span>Items Count:</span>
                    <span className="text-white">{totalCartCount} items</span>
                  </div>
                  <div className="flex justify-between text-amber-400 font-bold">
                    <span>Total Amount:</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-900/40"
                >
                  Place Order Now
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-serif font-bold text-white">Order Successfully Placed!</h3>
                <p className="text-xs text-stone-300 max-w-xs mx-auto">
                  Your fresh baking items are being prepared. Order Ref: <span className="text-amber-400 font-mono font-bold">{orderNum}</span>.
                </p>
                <button
                  onClick={() => {
                    setIsCheckoutOpen(false);
                    setCart([]);
                  }}
                  className="px-6 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold"
                >
                  Return to Menu
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table Reservation Modal */}
      {isReserveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-stone-900 border border-amber-600/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <button
              onClick={() => setIsReserveModalOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {!resConfirmed ? (
              <form onSubmit={handleReserveSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-amber-500 tracking-widest uppercase">BISTRO DINING</span>
                  <h3 className="text-xl font-serif font-bold text-white">Table Reservation</h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Date</label>
                    <input
                      type="date"
                      value={resDate}
                      onChange={(e) => setResDate(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Time Slot</label>
                    <select
                      value={resTime}
                      onChange={(e) => setResTime(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      {['12:00 PM', '1:30 PM', '6:00 PM', '7:30 PM', '9:00 PM'].map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Seating Area</label>
                    <select
                      value={resArea}
                      onChange={(e) => setResArea(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="Main Dining">Main Dining</option>
                      <option value="Garden Patio">Garden Patio</option>
                      <option value="Chef's Counter">Chef's Counter</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Guests ({resGuests})</label>
                    <input
                      type="range"
                      min="1"
                      max="12"
                      value={resGuests}
                      onChange={(e) => setResGuests(parseInt(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Guest Name *</label>
                  <input
                    type="text"
                    required
                    value={resName}
                    onChange={(e) => setResName(e.target.value)}
                    placeholder="Henri Matisse"
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={resPhone}
                    onChange={(e) => setResPhone(e.target.value)}
                    placeholder="+1 (555) 987-6543"
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-900/40"
                >
                  Confirm Table Reservation
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-serif font-bold text-white">Table Reserved!</h3>
                <p className="text-xs text-stone-300">
                  Confirmation Code: <span className="text-amber-400 font-mono font-bold">{resId}</span>
                </p>
                <div className="p-3 rounded-xl bg-stone-950 text-xs font-mono text-stone-300 text-left space-y-1">
                  <div>Name: {resName}</div>
                  <div>Date: {resDate} @ {resTime}</div>
                  <div>Area: {resArea} ({resGuests} Guests)</div>
                </div>
                <button
                  onClick={() => setIsReserveModalOpen(false)}
                  className="px-6 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-stone-800 bg-stone-950 py-10 px-4 text-center text-xs text-stone-500 space-y-2">
        <p className="font-serif text-stone-400">Artisan Crust & Bistro — Organic Sourdough & Gourmet Dining</p>
        <p className="font-mono text-[10px]">© 2026 Artisan Crust Ltd. All rights reserved.</p>
      </footer>
    </div>
  );
}
