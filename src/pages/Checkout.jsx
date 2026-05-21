import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { 
  ArrowLeft, 
  ShoppingBag, 
  MapPin, 
  Mail, 
  User, 
  CreditCard, 
  ShieldCheck, 
  ChefHat, 
  ThumbsUp, 
  AlertCircle 
} from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, activeRestaurant, cartTotal, clearCart } = useCart();

  // Load customer details from session storage
  const savedUser = localStorage.getItem('registeredUser');
  const user = savedUser ? JSON.parse(savedUser) : { fullName: '', email: '' };

  const [formData, setFormData] = useState({
    customerName: user.fullName || '',
    customerEmail: user.email || '',
    deliveryAddress: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null); // Stores created order details

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.customerName.trim()) newErrors.customerName = 'Full Name is required';
    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
      newErrors.customerEmail = 'Please enter a valid email address';
    }
    if (!formData.deliveryAddress.trim()) {
      newErrors.deliveryAddress = 'Delivery Address is required';
    } else if (formData.deliveryAddress.trim().length < 10) {
      newErrors.deliveryAddress = 'Please enter a complete, detailed address';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (cartItems.length === 0) return;

    setIsSubmitting(true);

    const payload = {
      restaurant_id: activeRestaurant.id,
      customer_name: formData.customerName,
      customer_email: formData.customerEmail,
      delivery_address: formData.deliveryAddress,
      total_price: cartTotal,
      items: cartItems.map(item => ({
        menu_item_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }))
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        let errMsg = 'Failed to place order';
        try {
          const errorData = await response.json();
          errMsg = errorData.detail || errMsg;
        } catch (e) {
          errMsg = `Server Error (${response.status}): Could not place order.`;
        }
        throw new Error(errMsg);
      }

      let createdOrder;
      try {
        createdOrder = await response.json();
      } catch (e) {
        throw new Error('Failed to parse order success response.');
      }
      setOrderSuccess(createdOrder);
      
      // Clear Cart Context
      clearCart();
    } catch (err) {
      console.error('Order submission error:', err);
      setErrors({ submit: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-8 shadow-2xl relative overflow-hidden animate-scale-up">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
          
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/30 mx-auto animate-bounce">
            <ChefHat className="w-10 h-10 text-white" />
          </div>

          <div className="space-y-3">
            <h3 className="text-3xl font-black bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
              Order Placed Successfully!
            </h3>
            <p className="text-sm font-bold text-slate-200">
              Kitchen Preparation in progress.
            </p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Your order from <span className="text-orange-400 font-bold">{activeRestaurant?.name || 'the kitchen'}</span> has been confirmed.
            </p>
          </div>

          {/* Order Details Receipt Box */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 text-left space-y-3.5 text-xs text-slate-300">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <span className="font-bold uppercase tracking-wider text-slate-500 text-[10px]">Order Reference</span>
              <span className="font-mono text-orange-400 font-bold">BD-{orderSuccess.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Customer Name</span>
              <span className="font-semibold text-white">{orderSuccess.customer_name}</span>
            </div>
            <div className="flex justify-between">
              <span>Deliver To</span>
              <span className="font-semibold text-white max-w-[200px] text-right truncate" title={orderSuccess.delivery_address}>
                {orderSuccess.delivery_address}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-800">
              <span className="font-bold text-slate-400">Total Paid</span>
              <span className="font-black text-sm text-orange-400">${orderSuccess.total_price.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden relative">
              <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-orange-500 to-red-500 animate-loading-bar w-full"></div>
            </div>
            
            <button 
              onClick={() => navigate('/customer-dashboard')}
              className="w-full py-4 bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-sm rounded-xl transition-all cursor-pointer shadow active:scale-95 flex items-center justify-center gap-1.5"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      
      {/* Navigation Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <button 
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 hover:text-orange-500 bg-slate-50 hover:bg-orange-50/50 border border-slate-200/50 rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>

          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/customer-dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-600 to-red-500 flex items-center justify-center shadow">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight bg-gradient-to-r from-slate-900 to-orange-600 bg-clip-text text-transparent">
              BiteDash
            </span>
          </div>

          <div className="w-24"></div> {/* Spacer balance */}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 w-full flex-1">
        
        {cartItems.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center max-w-md mx-auto space-y-6 shadow-xl shadow-slate-200/30">
            <div className="w-16 h-16 rounded-full bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-slate-300 mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Your cart is empty</h3>
              <p className="text-xs text-slate-400 font-medium mt-1">Please add items to your cart before proceeding to checkout.</p>
            </div>
            <button 
              onClick={() => navigate('/customer-dashboard')}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-extrabold text-xs rounded-xl shadow-md hover:shadow-orange-500/20 transition-all cursor-pointer active:scale-95"
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: CUSTOMER DETAILS FORM */}
            <form onSubmit={handlePlaceOrder} className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/30 space-y-6">
              <div>
                <h2 className="font-extrabold text-xl text-slate-900">Delivery Information</h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">Provide your delivery location and contact details below.</p>
              </div>

              {errors.submit && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-800 rounded-xl text-xs font-semibold flex gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                  <span>{errors.submit}</span>
                </div>
              )}

              {/* Customer Name Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="customerName">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="customerName"
                    id="customerName"
                    value={formData.customerName}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:outline-none transition-all ${
                      errors.customerName ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10'
                    }`}
                  />
                </div>
                {errors.customerName && <p className="text-xs font-bold text-red-500">{errors.customerName}</p>}
              </div>

              {/* Customer Email Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="customerEmail">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    name="customerEmail"
                    id="customerEmail"
                    value={formData.customerEmail}
                    onChange={handleInputChange}
                    placeholder="you@example.com"
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:outline-none transition-all ${
                      errors.customerEmail ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10'
                    }`}
                  />
                </div>
                {errors.customerEmail && <p className="text-xs font-bold text-red-500">{errors.customerEmail}</p>}
              </div>

              {/* Delivery Address Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="deliveryAddress">Delivery Address</label>
                <div className="relative">
                  <div className="absolute top-3 left-3.5 text-slate-400">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <textarea
                    name="deliveryAddress"
                    id="deliveryAddress"
                    value={formData.deliveryAddress}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Enter your complete apartment, street address, postal code, and delivery notes..."
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:outline-none transition-all resize-none ${
                      errors.deliveryAddress ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10'
                    }`}
                  />
                </div>
                {errors.deliveryAddress && <p className="text-xs font-bold text-red-500">{errors.deliveryAddress}</p>}
              </div>

              {/* Payment Mock Info */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-500 flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-xs font-bold text-slate-800">Cash on Delivery (COD)</p>
                  <p className="text-[10px] font-semibold text-slate-400">Pay safely in cash or cards when the rider arrives.</p>
                </div>
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-4 text-white font-extrabold text-sm rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 cursor-pointer active:scale-95 ${
                  isSubmitting ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing Gourmet Order...</span>
                  </>
                ) : (
                  <span>Place Order (${cartTotal.toFixed(2)})</span>
                )}
              </button>
            </form>

            {/* RIGHT COLUMN: ORDER SUMMARY */}
            <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/30 space-y-6">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">Order Summary</h2>
                {activeRestaurant && (
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                    From {activeRestaurant.name}
                  </p>
                )}
              </div>

              {/* Item List */}
              <div className="divide-y divide-slate-100 max-h-[280px] overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-3 flex gap-3 items-center">
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-50"
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <h4 className="font-bold text-xs text-slate-800 line-clamp-1">{item.name}</h4>
                      <p className="text-[10px] font-semibold text-slate-400">{item.quantity}x @ ${item.price.toFixed(2)}</p>
                    </div>
                    <span className="font-extrabold text-xs text-slate-800">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Prices calculations */}
              <div className="space-y-2 pt-4 border-t border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <div className="flex justify-between items-center">
                  <span>Subtotal</span>
                  <span className="font-black text-slate-950">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Delivery fee</span>
                  <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-black">FREE</span>
                </div>
                <div className="h-px bg-slate-100 my-2" />
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-sm text-slate-800">Total</span>
                  <span className="font-black text-lg text-orange-600">${cartTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
