import React, { useState } from 'react';
import {
  ShoppingBag,
  Heart,
  Search,
  Filter,
  X,
  Plus,
  Minus,
  Trash2,
  Check,
  Star,
  ArrowRight,
  Shield,
  Truck,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Eye,
  SlidersHorizontal
} from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80&auto=format&fit=crop';

const handleImageError = (e) => {
  e.target.onerror = null;
  e.target.src = FALLBACK_IMAGE;
};

const PRODUCTS = [
  {
    id: 'fash-1',
    title: 'Monochrome Tech Trench Coat',
    category: 'Outerwear',
    price: 320,
    rating: 4.9,
    reviews: 42,
    badge: 'New Drop',
    img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=1200&q=80&auto=format&fit=crop',
    hoverImg: 'https://images.unsplash.com/photo-1544441893-675973e31985?w=1200&q=80&auto=format&fit=crop',
    colors: ['#171717', '#3f3f46', '#a1a1aa'],
    sizes: ['S', 'M', 'L', 'XL'],
    inStock: true,
    desc: 'Water-resistant structured trench coat crafted from recycled technical nylon with high-neck storm collar.'
  },
  {
    id: 'fash-2',
    title: 'Cyber-Minimalist Leather Sneaker',
    category: 'Footwear',
    price: 240,
    rating: 4.8,
    reviews: 89,
    badge: 'Bestseller',
    img: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=1200&q=80&auto=format&fit=crop',
    hoverImg: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1200&q=80&auto=format&fit=crop',
    colors: ['#ffffff', '#000000', '#2563eb'],
    sizes: ['39', '40', '41', '42', '43', '44'],
    inStock: true,
    desc: 'Ergonomic Italian leather low-top sneakers with treaded chunky rubber soles and reflective detailing.'
  },
  {
    id: 'fash-3',
    title: 'Sculptural Convertible Handbag',
    category: 'Accessories',
    price: 450,
    rating: 5.0,
    reviews: 19,
    badge: 'Limited',
    img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1200&q=80&auto=format&fit=crop',
    hoverImg: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=1200&q=80&auto=format&fit=crop',
    colors: ['#000000', '#78350f', '#065f46'],
    sizes: ['One Size'],
    inStock: true,
    desc: 'Handcrafted full-grain calfskin leather bag featuring modular strap clips and matte titanium hardware.'
  },
  {
    id: 'fash-4',
    title: 'Oversized Raw-Hem Hoodie',
    category: 'Outerwear',
    price: 180,
    rating: 4.7,
    reviews: 64,
    badge: 'Popular',
    img: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=1200&q=80&auto=format&fit=crop',
    hoverImg: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=1200&q=80&auto=format&fit=crop',
    colors: ['#18181b', '#52525b', '#e4e4e7'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inStock: true,
    desc: 'Heavyweight 480gsm organic cotton French terry hoodie with dropped shoulders and distressed hems.'
  },
  {
    id: 'fash-5',
    title: 'Asymmetric Pleated Midi Skirt',
    category: 'New Drops',
    price: 210,
    rating: 4.9,
    reviews: 31,
    badge: 'New Drop',
    img: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=1200&q=80&auto=format&fit=crop',
    hoverImg: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200&q=80&auto=format&fit=crop',
    colors: ['#09090b', '#312e81'],
    sizes: ['S', 'M', 'L'],
    inStock: true,
    desc: 'Architectural pleated skirt in Japanese wool blend with high waist zip closure and fluid silhouette.'
  },
  {
    id: 'fash-6',
    title: 'Titanium Shield Sunglasses',
    category: 'Accessories',
    price: 290,
    rating: 4.8,
    reviews: 53,
    badge: 'Trending',
    img: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=1200&q=80&auto=format&fit=crop',
    hoverImg: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?w=1200&q=80&auto=format&fit=crop',
    colors: ['#000000', '#94a3b8'],
    sizes: ['Standard'],
    inStock: true,
    desc: 'Frameless futuristic shield sunglasses with Category 3 UV protection and ultralight titanium arms.'
  },
  {
    id: 'fash-7',
    title: 'Tactical Chelsea Ankle Boots',
    category: 'Footwear',
    price: 360,
    rating: 4.9,
    reviews: 77,
    badge: 'Bestseller',
    img: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=1200&q=80&auto=format&fit=crop',
    hoverImg: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=1200&q=80&auto=format&fit=crop',
    colors: ['#000000', '#451a03'],
    sizes: ['40', '41', '42', '43', '44'],
    inStock: true,
    desc: 'Heavy-duty Chelsea boots with lug soles, elastic side goring, and reinforced rubber toe box.'
  },
  {
    id: 'fash-8',
    title: 'Tailored Wide-Leg Trousers',
    category: 'New Drops',
    price: 260,
    rating: 4.6,
    reviews: 28,
    badge: 'New Drop',
    img: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1200&q=80&auto=format&fit=crop',
    hoverImg: 'https://images.unsplash.com/photo-1495385794356-1507115a5c31?w=1200&q=80&auto=format&fit=crop',
    colors: ['#18181b', '#71717a', '#451a03'],
    sizes: ['S', 'M', 'L', 'XL'],
    inStock: true,
    desc: 'High-waisted double-pleated trousers in crease-resistant virgin wool weave.'
  }
];

const CATEGORIES = ['All', 'New Drops', 'Outerwear', 'Footwear', 'Accessories'];

export default function FashionECommerceTemplate({ onClose, isPreview = false }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(500);
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Drawer State
  const [cart, setCart] = useState([
    {
      product: PRODUCTS[0],
      size: 'M',
      color: '#171717',
      quantity: 1
    }
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' | 'shipping' | 'success'

  // Quick View Modal
  const [quickView, setQuickView] = useState(null);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('#171717');
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  // Wishlist & Toast
  const [wishlist, setWishlist] = useState(['fash-1', 'fash-3']);
  const [toast, setToast] = useState(null);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const toggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast(wishlist.includes(id) ? 'Removed from Wishlist' : 'Saved to Wishlist');
  };

  const handleAddToCart = (product, size = selectedSize, color = selectedColor) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.size === size && item.color === color
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.size === size && item.color === color
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, size, color, quantity: 1 }];
    });
    showToast(`Added ${product.title} (${size}) to Cart`);
    if (quickView) setQuickView(null);
  };

  const updateQuantity = (index, delta) => {
    setCart((prev) =>
      prev
        .map((item, i) => {
          if (i === index) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeShippingThreshold = 500;
  const shippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const finalTotal = Math.max(0, subtotal - discount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'VOGUE20') {
      const disc = Math.round(subtotal * 0.2);
      setDiscount(disc);
      showToast('Promo VOGUE20 applied! (-20%)');
    } else {
      showToast('Invalid Promo Code. Try VOGUE20');
    }
  };

  // Filter & Sort logic
  const filteredProducts = PRODUCTS.filter((p) => {
    const matchesCat = activeCategory === 'All' || p.category === activeCategory;
    const matchesPrice = p.price <= maxPrice;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesPrice && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  return (
    <div
      className="min-h-screen font-sans transition-colors duration-300 relative text-white"
      style={{ backgroundColor: 'var(--bg, #090d16)', color: 'var(--text, #ffffff)' }}
    >
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 z-[100000] bg-[#00d4ff] text-black px-4 py-2.5 rounded-xl font-bold shadow-2xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs uppercase tracking-wider">{toast}</span>
        </div>
      )}

      {/* Top Banner Ticker */}
      <div className="bg-gradient-to-r from-purple-950 via-[#0a0f1d] to-indigo-950 text-xs py-2 px-4 border-b border-white/10 flex items-center justify-between font-mono">
        <div className="flex items-center gap-2 text-[#00d4ff]">
          <span className="w-2 h-2 rounded-full bg-[#00d4ff] animate-ping" />
          <span className="font-bold tracking-wider uppercase">AUTUMN/WINTER '26 RUNWAY DROP</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-gray-300">
          <span>Complimentary Express Shipping over $500</span>
          <span className="text-amber-400">Use code: VOGUE20 for 20% OFF</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Header Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#090d16]/80 border-b border-white/10 px-4 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <h1 className="text-xl md:text-2xl font-black tracking-widest uppercase italic font-mono text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-[#00d4ff]">
              VOGUE & VERTEX
            </h1>
            <nav className="hidden lg:flex items-center gap-6 text-xs font-mono tracking-wider uppercase text-gray-300">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`transition-colors hover:text-[#00d4ff] ${
                    activeCategory === cat ? 'text-[#00d4ff] font-bold border-b border-[#00d4ff]' : ''
                  }`}
                >
                  {cat}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative hidden sm:block">
              <input
                type="text"
                placeholder="Search avant-garde pieces..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-full px-4 py-1.5 pl-9 text-xs focus:outline-none focus:border-[#00d4ff] w-48 lg:w-64 transition-all"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            </div>

            {/* Cart Button */}
            <button
              onClick={() => {
                setIsCartOpen(true);
                setCheckoutStep('cart');
              }}
              className="relative p-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#00d4ff] text-black font-bold text-[10px] flex items-center justify-center">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner Section */}
      <section className="relative h-[420px] md:h-[520px] overflow-hidden border-b border-white/10">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80&auto=format&fit=crop"
          alt="Fashion Hero"
          onError={handleImageError}
          className="w-full h-full object-cover object-top filter brightness-75 scale-105 transition-transform duration-1000 hover:scale-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/50 to-transparent flex items-end p-6 md:p-12">
          <div className="max-w-3xl space-y-4">
            <span className="px-3 py-1 rounded-full bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] font-mono text-xs font-bold uppercase tracking-widest">
              COLLECTION 04 / ARCHIVAL STREETWEAR
            </span>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-none">
              FUTURE HIGH-FASHION BOUTIQUE
            </h2>
            <p className="text-gray-300 text-sm md:text-base max-w-xl font-light">
              Deconstructed silhouettes, technical waterproof textiles, and sculptural tailoring engineered for urban environments.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <button
                onClick={() => setActiveCategory('New Drops')}
                className="px-6 py-3 rounded-full bg-[#00d4ff] text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-[#33e0ff] transition-all"
              >
                <span>EXPLORE NEW DROPS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveCategory('Outerwear')}
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                VIEW OUTERWEAR
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 md:py-12 space-y-8">
        {/* Controls & Filter Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          {/* Categories Pill Selector */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            <SlidersHorizontal className="w-4 h-4 text-[#00d4ff] shrink-0 mr-1" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#00d4ff] text-black font-bold shadow-lg shadow-[#00d4ff]/20'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Price Range & Sorting */}
          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-gray-400">Max Price:</span>
              <input
                type="range"
                min="100"
                max="500"
                step="25"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="accent-[#00d4ff] cursor-pointer w-24 sm:w-32"
              />
              <span className="text-[#00d4ff] font-bold">${maxPrice}</span>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-black/50 border border-white/10 text-white text-xs font-mono rounded-xl px-3 py-1.5 focus:outline-none focus:border-[#00d4ff]"
            >
              <option value="featured">Featured First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center space-y-4 bg-white/5 rounded-3xl border border-white/10">
            <ShoppingBag className="w-12 h-12 text-gray-500 mx-auto" />
            <h3 className="text-lg font-bold text-gray-300">No pieces match your selected filter criteria</h3>
            <button
              onClick={() => {
                setActiveCategory('All');
                setMaxPrice(500);
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-full bg-[#00d4ff] text-black font-bold text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.includes(product.id)}
                onWishlistToggle={() => toggleWishlist(product.id)}
                onQuickView={() => {
                  setQuickView(product);
                  setSelectedSize(product.sizes[0]);
                  setSelectedColor(product.colors[0]);
                  setActiveImgIndex(0);
                }}
                onAddToCart={() => handleAddToCart(product, product.sizes[0], product.colors[0])}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer Features */}
      <footer className="border-t border-white/10 bg-[#060912] mt-16 py-12 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="space-y-2">
            <div className="flex items-center justify-center md:justify-start gap-2 text-[#00d4ff]">
              <Truck className="w-5 h-5" />
              <h4 className="font-bold text-sm uppercase font-mono">Global Express Logistics</h4>
            </div>
            <p className="text-xs text-gray-400">Insured express delivery directly to 120+ countries worldwide.</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-center md:justify-start gap-2 text-[#00d4ff]">
              <Shield className="w-5 h-5" />
              <h4 className="font-bold text-sm uppercase font-mono">Authenticity Guaranteed</h4>
            </div>
            <p className="text-xs text-gray-400">Every garment includes an encrypted NFC authenticity tag.</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-center md:justify-start gap-2 text-[#00d4ff]">
              <RotateCcw className="w-5 h-5" />
              <h4 className="font-bold text-sm uppercase font-mono">30-Day Archival Returns</h4>
            </div>
            <p className="text-xs text-gray-400">Complimentary return concierge with doorstep courier pickup.</p>
          </div>
        </div>
      </footer>

      {/* Quick View Modal */}
      {quickView && (
        <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0c111e] border border-white/15 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl relative grid grid-cols-1 md:grid-cols-2 max-h-[90vh]">
            <button
              onClick={() => setQuickView(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 hover:bg-black text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image Section */}
            <div className="relative h-64 md:h-full bg-black">
              <img
                src={activeImgIndex === 0 ? quickView.img : quickView.hoverImg}
                alt={quickView.title}
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 flex gap-2">
                <button
                  onClick={() => setActiveImgIndex(0)}
                  className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImgIndex === 0 ? 'border-[#00d4ff]' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={quickView.img} alt="Primary" className="w-full h-full object-cover" />
                </button>
                <button
                  onClick={() => setActiveImgIndex(1)}
                  className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImgIndex === 1 ? 'border-[#00d4ff]' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={quickView.hoverImg} alt="Secondary" className="w-full h-full object-cover" />
                </button>
              </div>
            </div>

            {/* Detail Section */}
            <div className="p-6 md:p-8 space-y-6 overflow-y-auto">
              <div>
                <span className="px-2.5 py-1 rounded bg-[#00d4ff]/10 text-[#00d4ff] text-[10px] font-mono font-bold uppercase tracking-wider">
                  {quickView.badge}
                </span>
                <h3 className="text-xl md:text-2xl font-bold mt-2">{quickView.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center text-amber-400">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span className="text-xs font-bold ml-1">{quickView.rating}</span>
                  </div>
                  <span className="text-xs text-gray-400 font-mono">({quickView.reviews} reviews)</span>
                </div>
              </div>

              <p className="text-2xl font-black font-mono text-[#00d4ff]">${quickView.price}</p>
              <p className="text-xs text-gray-300 font-light leading-relaxed">{quickView.desc}</p>

              {/* Color Swatch */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">Select Color</label>
                <div className="flex gap-3">
                  {quickView.colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`w-7 h-7 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                        selectedColor === c ? 'border-[#00d4ff] scale-110' : 'border-white/20'
                      }`}
                      style={{ backgroundColor: c }}
                    >
                      {selectedColor === c && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">Select Size</label>
                <div className="flex flex-wrap gap-2">
                  {quickView.sizes.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-[#00d4ff] text-black border-[#00d4ff] font-bold'
                          : 'bg-white/5 border-white/10 text-gray-300 hover:text-white'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleAddToCart(quickView)}
                className="w-full py-3.5 rounded-2xl bg-[#00d4ff] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#33e0ff] transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>ADD TO SHOPPING CART (${quickView.price})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Shopping Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[99999] bg-black/75 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[#0a0f1d] border-l border-white/10 h-full flex flex-col justify-between shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2 font-mono">
                  <ShoppingBag className="w-5 h-5 text-[#00d4ff]" />
                  <h3 className="font-bold uppercase tracking-wider">YOUR CART ({cart.length})</h3>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Shipping Progress */}
              <div className="py-4 space-y-2 border-b border-white/10">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-gray-400">
                    {subtotal >= freeShippingThreshold
                      ? '🎉 Free Worldwide Shipping unlocked!'
                      : `Add $${freeShippingThreshold - subtotal} for Free Shipping`}
                  </span>
                  <span className="text-[#00d4ff] font-bold">{Math.round(shippingProgress)}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-[#00d4ff] transition-all duration-500"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>

              {/* Cart Step Flow */}
              {checkoutStep === 'cart' && (
                <div className="py-4 space-y-4">
                  {cart.length === 0 ? (
                    <div className="py-12 text-center text-gray-400 space-y-2">
                      <ShoppingBag className="w-10 h-10 mx-auto text-gray-600" />
                      <p className="text-sm font-mono">Your shopping bag is empty.</p>
                    </div>
                  ) : (
                    cart.map((item, idx) => (
                      <div
                        key={`${item.product.id}-${item.size}-${item.color}`}
                        className="flex gap-4 p-3 rounded-2xl bg-white/5 border border-white/10 items-center"
                      >
                        <img
                          src={item.product.img}
                          alt={item.product.title}
                          onError={handleImageError}
                          className="w-16 h-20 object-cover rounded-xl border border-white/10 shrink-0"
                        />
                        <div className="flex-1 space-y-1">
                          <h4 className="text-xs font-bold leading-snug line-clamp-1">{item.product.title}</h4>
                          <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
                            <span>Size: {item.size}</span>
                            <span>•</span>
                            <span className="w-2.5 h-2.5 rounded-full inline-block border border-white/30" style={{ backgroundColor: item.color }} />
                          </div>
                          <p className="text-xs font-bold text-[#00d4ff] font-mono">${item.product.price}</p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => updateQuantity(idx, -1)}
                              className="p-1 rounded bg-white/10 hover:bg-white/20 text-white"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-mono font-bold w-4 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(idx, 1)}
                              className="p-1 rounded bg-white/10 hover:bg-white/20 text-white"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => updateQuantity(idx, -item.quantity)}
                          className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}

                  {/* Promo Code Box */}
                  {cart.length > 0 && (
                    <form onSubmit={handleApplyPromo} className="pt-2 flex gap-2">
                      <input
                        type="text"
                        placeholder="Promo code (VOGUE20)"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#00d4ff] flex-1 uppercase"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono font-bold"
                      >
                        Apply
                      </button>
                    </form>
                  )}
                </div>
              )}

              {checkoutStep === 'shipping' && (
                <div className="py-4 space-y-4 text-xs">
                  <h4 className="font-bold uppercase font-mono text-gray-300">Delivery Information</h4>
                  <div className="space-y-3 font-mono">
                    <input
                      type="text"
                      placeholder="Full Name"
                      defaultValue="Alex Vance"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      defaultValue="alex@voguevertex.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Shipping Address"
                      defaultValue="742 Fashion Boulevard, Suite 400"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="City"
                        defaultValue="New York"
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Postal Code"
                        defaultValue="10001"
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {checkoutStep === 'success' && (
                <div className="py-12 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#00d4ff]/20 text-[#00d4ff] flex items-center justify-center mx-auto border border-[#00d4ff]">
                    <Check className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold uppercase font-mono">Order Confirmed!</h4>
                  <p className="text-xs text-gray-400 font-mono">
                    Order #VV-908234 has been dispatched. A confirmation email was sent with live GPS tracking.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && checkoutStep !== 'success' && (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="space-y-1 font-mono text-xs text-gray-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-white">${subtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#00d4ff]">
                      <span>Discount (20%)</span>
                      <span>-${discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated Shipping</span>
                    <span className="text-white">
                      {subtotal >= freeShippingThreshold ? 'FREE' : '$25'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span className="text-[#00d4ff] font-mono">${finalTotal}</span>
                  </div>
                </div>

                {checkoutStep === 'cart' && (
                  <button
                    onClick={() => setCheckoutStep('shipping')}
                    className="w-full py-3.5 rounded-2xl bg-[#00d4ff] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#33e0ff] transition-all cursor-pointer"
                  >
                    <span>PROCEED TO CHECKOUT (${finalTotal})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {checkoutStep === 'shipping' && (
                  <button
                    onClick={() => {
                      setCheckoutStep('success');
                      setCart([]);
                    }}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-[#00d4ff] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>PAY NOW & COMPLETE ORDER</span>
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ProductCard({ product, isWishlisted, onWishlistToggle, onQuickView, onAddToCart }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="group relative rounded-3xl bg-white/5 border border-white/10 overflow-hidden hover:border-[#00d4ff]/40 transition-all duration-300 flex flex-col justify-between"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-72 overflow-hidden bg-black">
        <img
          src={isHovered ? product.hoverImg : product.img}
          alt={product.title}
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Badge */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[#00d4ff] text-[10px] font-mono font-bold uppercase tracking-wider">
          {product.badge}
        </span>

        {/* Wishlist Button */}
        <button
          onClick={onWishlistToggle}
          className="absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black text-white backdrop-blur-md transition-colors"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
        </button>

        {/* Quick View Hover Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
          <button
            onClick={onQuickView}
            className="flex-1 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
          <button
            onClick={onAddToCart}
            className="p-2 rounded-xl bg-[#00d4ff] hover:bg-[#33e0ff] text-black transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info Content */}
      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-mono uppercase text-gray-400">{product.category}</span>
          <h3 className="text-sm font-bold leading-tight group-hover:text-[#00d4ff] transition-colors">
            {product.title}
          </h3>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <span className="text-base font-black font-mono text-[#00d4ff]">${product.price}</span>
          <div className="flex items-center text-amber-400 text-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span className="ml-1 font-mono font-bold text-gray-300">{product.rating}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
