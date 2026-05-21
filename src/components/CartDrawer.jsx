import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { 
  X, 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ChefHat 
} from 'lucide-react';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { 
    cartItems, 
    activeRestaurant, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart, 
    clearCart, 
    cartTotal 
  } = useCart();

  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };


  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Visual Backdrop Overlay */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-500"
        onClick={() => !checkoutSuccess && setIsCartOpen(false)}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md transform transition-all duration-500 ease-out">
          <div className="h-full flex flex-col bg-white/95 backdrop-blur-md shadow-2xl border-l border-slate-100 relative">
            
            {/* Success Checkout Splash Screen */}
            {checkoutSuccess && (
              <div className="absolute inset-0 z-50 bg-slate-950 text-white flex flex-col items-center justify-center p-8 text-center space-y-6 animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/30 animate-bounce">
                  <ChefHat className="w-10 h-10 text-white" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">Order Received!</h3>
                  <p className="text-sm font-bold text-slate-200">BiteDash is notifying the kitchen.</p>
                  <p className="text-xs text-slate-400 max-w-xs">
                    Your gourmet order from <span className="text-orange-400 font-bold">{activeRestaurant?.name}</span> is being prepared with fresh ingredients!
                  </p>
                </div>
                <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden relative">
                  <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-orange-500 to-red-500 animate-loading-bar w-full"></div>
                </div>
              </div>
            )}

            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-extrabold text-slate-900 text-lg">Your Cart</h2>
                  {activeRestaurant && (
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider line-clamp-1">
                      From {activeRestaurant.name}
                    </p>
                  )}
                </div>
              </div>

              <button 
                onClick={() => setIsCartOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/50 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-slate-300">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-700 text-sm">Your cart is empty</p>
                    <p className="text-[11px] text-slate-400 font-medium">Add some tasty treats from your favorite kitchen to get started!</p>
                  </div>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4 p-3 bg-slate-50/50 border border-slate-100 rounded-2xl group hover:shadow-md hover:border-orange-500/10 hover:bg-white transition-all duration-300">
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-slate-100"
                    />
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900 line-clamp-1 group-hover:text-orange-500 transition-colors">
                          {item.name}
                        </h4>
                        <p className="text-[11px] font-bold text-slate-400">${item.price.toFixed(2)} each</p>
                      </div>
                      
                      {/* Quantity modifiers */}
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-slate-200 bg-white rounded-lg p-0.5 shadow-sm">
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            className="p-1 hover:bg-slate-50 text-slate-400 hover:text-orange-500 rounded transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-black text-slate-800">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 hover:bg-slate-50 text-slate-400 hover:text-orange-500 rounded transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button 
                          onClick={() => updateQuantity(item.id, 0)}
                          className="text-slate-300 hover:text-red-500 transition-colors cursor-pointer p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Total / Checkout Footer */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-slate-100 bg-slate-50/50 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <span>Subtotal</span>
                    <span className="font-black text-slate-900">${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <span>Delivery</span>
                    <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-black">FREE</span>
                  </div>
                  <div className="h-px bg-slate-200/50 my-2" />
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-sm text-slate-800">Total Price</span>
                    <span className="font-black text-xl text-orange-600">${cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  onClick={handleCheckout}
                  className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-extrabold text-sm rounded-2xl shadow-lg hover:shadow-orange-500/20 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-95 group"
                >
                  <span>Place Gourmet Order</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
