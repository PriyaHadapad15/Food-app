import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { 
  ArrowLeft, 
  Star, 
  Clock, 
  MapPin, 
  ShoppingBag, 
  ChefHat, 
  Plus, 
  Minus, 
  ShieldCheck, 
  AlertTriangle 
} from 'lucide-react';

export default function Menu() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    cartItems, 
    addToCart, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    setIsCartOpen, 
    cartCount 
  } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Single-Restaurant Conflict Modal State
  const [showConflictModal, setShowConflictModal] = useState(false);
  const [pendingItem, setPendingItem] = useState(null);

  useEffect(() => {
    const fetchMenuAndRestaurant = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch restaurant details
        const restRes = await fetch(`/api/restaurants/${id}`);
        if (!restRes.ok) throw new Error('Restaurant details not found');
        const restData = await restRes.json();
        setRestaurant(restData);

        // Fetch menu items
        const menuRes = await fetch(`/api/restaurants/${id}/menu`);
        if (!menuRes.ok) throw new Error('Failed to load menu items');
        const menuData = await menuRes.json();
        setMenuItems(menuData);
      } catch (err) {
        console.error('Error fetching menu details:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuAndRestaurant();
  }, [id]);

  const handleAddItem = (item) => {
    const result = addToCart(item, restaurant);
    if (result && result.conflict) {
      setPendingItem(item);
      setShowConflictModal(true);
    }
  };

  const handleResolveConflict = () => {
    if (pendingItem && restaurant) {
      clearCart();
      addToCart(pendingItem, restaurant);
    }
    setShowConflictModal(false);
    setPendingItem(null);
  };

  // Helper to find quantity in cart
  const getItemQuantity = (itemId) => {
    const item = cartItems.find((i) => i.id === itemId);
    return item ? item.quantity : 0;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      
      {/* 1. SINGLE-RESTAURANT CONFLICT MODAL */}
      {showConflictModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowConflictModal(false)}
          />
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full relative z-10 shadow-2xl border border-slate-100 flex flex-col items-center text-center space-y-4 animate-scale-up">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Replace Cart Items?</h3>
              <p className="text-xs text-slate-500 font-medium mt-2">
                Your cart currently contains items from another kitchen. Ordering from multiple restaurants simultaneously is not supported.
              </p>
            </div>
            <div className="w-full flex gap-3 pt-2">
              <button 
                onClick={() => setShowConflictModal(false)}
                className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold text-xs rounded-xl hover:bg-slate-50 cursor-pointer active:scale-95 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleResolveConflict}
                className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl shadow-md shadow-orange-500/10 cursor-pointer active:scale-95 transition-all"
              >
                Clear & Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. NAVIGATION HEADER */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <button 
            onClick={() => navigate('/customer-dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 hover:text-orange-500 bg-slate-50 hover:bg-orange-50/50 border border-slate-200/50 rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-600 to-red-500 flex items-center justify-center shadow">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight bg-gradient-to-r from-slate-900 to-orange-600 bg-clip-text text-transparent">
              BiteDash
            </span>
          </div>

          {/* Floating Cart Button in Header */}
          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative w-11 h-11 rounded-xl bg-white border border-slate-200 hover:border-orange-500 text-slate-600 hover:text-orange-500 flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-orange-500 to-red-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full border-2 border-white flex items-center justify-center animate-bounce shadow">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* 3. MAIN CONTENT BODY */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 space-y-8">
        
        {loading ? (
          /* LOADING SHIMMER SKELTON SCRIPT */
          <div className="space-y-8">
            <div className="bg-white rounded-3xl h-60 animate-pulse border border-slate-100 shadow-sm overflow-hidden" />
            <div className="space-y-4">
              <div className="h-6 bg-slate-200 rounded-lg w-1/4 animate-pulse" />
              <div className="grid md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm animate-pulse h-32 flex gap-4">
                    <div className="w-24 h-24 bg-slate-200 rounded-2xl shrink-0" />
                    <div className="flex-1 space-y-3 py-1">
                      <div className="h-4 bg-slate-200 rounded w-2/3" />
                      <div className="h-3 bg-slate-200 rounded w-5/6" />
                      <div className="h-4 bg-slate-200 rounded w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : error ? (
          /* ERROR SCREEN STATE */
          <div className="bg-red-50 border border-red-100 text-red-700 px-6 py-10 rounded-3xl text-sm font-semibold flex flex-col items-center gap-3 max-w-md mx-auto shadow-sm text-center">
            <p className="font-bold text-base text-red-800">Menu Loading Failed</p>
            <p className="text-slate-500 font-medium text-xs">
              We couldn't load the menu for this kitchen. Ensure your backend server is healthy and re-try.
            </p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-600/20 cursor-pointer active:scale-95"
            >
              Reload Page
            </button>
          </div>
        ) : (
          /* RENDER SUCCESS STATE */
          <div className="space-y-8">
            
            {/* Restaurant Hero Visual Banner */}
            <div className="relative rounded-3xl overflow-hidden border border-slate-100 shadow-xl bg-slate-900 text-white h-64 md:h-72 flex flex-col justify-end">
              <img 
                src={restaurant.image} 
                alt={restaurant.name}
                className="absolute inset-0 w-full h-full object-cover opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
              
              <div className="relative z-10 p-6 md:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  {restaurant.discount && (
                    <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full shadow animate-pulse">
                      {restaurant.discount}
                    </span>
                  )}
                  {restaurant.is_verified && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Top Kitchen</span>
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-left">
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight">{restaurant.name}</h1>
                  <p className="text-slate-300 font-semibold text-xs md:text-sm">{restaurant.cuisine}</p>
                </div>

                {/* Info Badges */}
                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/10 text-xs font-bold text-slate-200">
                  <span className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
                    <span>{restaurant.rating} Rating</span>
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-500" />
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>{restaurant.delivery_time}</span>
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-500" />
                  <span className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-md">
                    <MapPin className="w-3.5 h-3.5 text-orange-400" />
                    <span>{restaurant.delivery_fee === 'Free' ? 'Free Delivery' : `${restaurant.delivery_fee} Delivery`}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Menu Items Grid */}
            <div className="space-y-6">
              <h2 className="font-extrabold text-xl text-slate-900 border-b border-slate-200 pb-3 text-left">
                Gourmet Menu
              </h2>

              <div className="grid md:grid-cols-2 gap-6">
                {menuItems.map((item) => {
                  const qty = getItemQuantity(item.id);

                  return (
                    <div 
                      key={item.id} 
                      className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm hover:shadow-md hover:border-orange-500/10 transition-all duration-300 flex gap-4 relative"
                    >
                      {/* Dish Image */}
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-24 h-24 rounded-2xl object-cover shrink-0 bg-slate-100 border border-slate-50 shadow-sm"
                      />

                      {/* Details */}
                      <div className="flex-1 flex flex-col justify-between text-left min-w-0">
                        <div className="space-y-1">
                          <h3 className="font-extrabold text-sm text-slate-900 line-clamp-1">{item.name}</h3>
                          <p className="text-[11px] font-medium text-slate-400 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-50">
                          <span className="text-sm font-black text-orange-600">
                            ${item.price.toFixed(2)}
                          </span>

                          {/* Morphing Add to Cart / Quantity Selector */}
                          {qty > 0 ? (
                            <div className="flex items-center border border-orange-200 bg-orange-50/50 rounded-xl p-0.5 shadow-sm">
                              <button 
                                onClick={() => removeFromCart(item.id)}
                                className="p-1.5 hover:bg-orange-100 text-orange-600 rounded-lg transition-colors cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-3 text-xs font-black text-orange-600">{qty}</span>
                              <button 
                                onClick={() => updateQuantity(item.id, qty + 1)}
                                className="p-1.5 hover:bg-orange-100 text-orange-600 rounded-lg transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => handleAddItem(item)}
                              className="px-4 py-2 border border-orange-500 hover:bg-orange-500 text-orange-500 hover:text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer active:scale-95 flex items-center gap-1 shadow-sm shadow-orange-500/5 hover:shadow-orange-500/10"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Cart</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
