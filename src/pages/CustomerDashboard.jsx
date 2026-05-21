import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';
import { useCart } from '../context/CartContext';
import { 
  ChefHat, 
  LogOut, 
  Search, 
  MapPin, 
  ShoppingBag, 
  TrendingUp, 
  Filter,
  ThumbsUp
} from 'lucide-react';

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { setIsCartOpen, cartCount } = useCart();
  
  // Fetch user data from localStorage
  const savedUser = localStorage.getItem('registeredUser');
  const user = savedUser ? JSON.parse(savedUser) : { fullName: 'Valued Customer' };

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRestName, setSelectedRestName] = useState('');
  const [showNotification, setShowNotification] = useState(false);

  const fetchRestaurants = () => {
    setLoading(true);
    setError(null);
    fetch('/api/restaurants')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to fetch restaurants');
        }
        return res.json();
      })
      .then((data) => {
        setRestaurants(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching restaurants:', err);
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('authToken');
    navigate('/');
  };

  const handleViewMenu = (restaurantName) => {
    setSelectedRestName(restaurantName);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3500);
  };

  const categories = ["Pizza", "Burgers", "Asian", "Desserts", "Salads", "Healthy"];


  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* Dynamic Toast Notice */}
      {showNotification && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-slate-900 border border-slate-800 text-white rounded-2xl shadow-2xl flex items-center gap-3 animate-slide-in max-w-sm">
          <div className="w-9 h-9 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0">
            <ThumbsUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-orange-400">Opening Menu...</p>
            <p className="text-[11px] font-medium text-slate-300">Fetching live menu items for "{selectedRestName}"!</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-orange-600 bg-clip-text text-transparent">
              BiteDash
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full text-xs font-bold border border-orange-100 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
              Customer Mode
            </span>

            {/* Glowing Interactive Cart Icon */}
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
            
            <button 
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 hover:text-red-500 hover:bg-red-50 border border-slate-200/80 hover:border-red-200 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Portal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-10">
        
        {/* Greetings Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-tr from-slate-900 via-slate-800 to-orange-950 p-8 sm:p-10 rounded-3xl shadow-xl relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 w-72 h-72 bg-orange-500/10 rounded-full blur-2xl"></div>
          <div className="relative z-10 space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight">Browse Local Flavors</h1>
            <p className="text-slate-300 font-medium text-sm">
              Welcome back, <span className="text-orange-400 font-bold">{user.fullName}</span>! What yummy meal would you like to order today?
            </p>
          </div>
          
          <div className="relative z-10 flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3 shrink-0">
            <MapPin className="w-5 h-5 text-orange-400" />
            <div className="text-left">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Delivery Address</p>
              <p className="text-xs font-bold text-white">123 Foodie Lane, Gourmet City</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Search cuisines, specific meals, or favorite partner kitchens..." 
                className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-slate-800 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 shadow-sm transition-all"
              />
            </div>
            <button className="px-6 py-4 bg-white border border-slate-200 hover:border-slate-300 rounded-2xl text-slate-600 hover:text-slate-900 font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer">
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>

          {/* Categories slider */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
            {categories.map((cat, i) => (
              <button 
                key={i} 
                className="px-5 py-2.5 bg-white border border-slate-100 hover:border-orange-500/30 hover:text-orange-500 text-slate-600 rounded-xl text-xs font-bold shadow-sm hover:shadow transition-all whitespace-nowrap cursor-pointer"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Mock Active Delivery Tracker */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-orange-500" />
              <span>Active Order Status</span>
            </h2>
            <span className="text-xs font-bold text-orange-500 bg-orange-50 px-3 py-1 rounded-full border border-orange-100">
              Estimated: 24 mins
            </span>
          </div>

          {/* Timeline steps */}
          <div className="grid grid-cols-3 gap-4 relative">
            <div className="text-center space-y-2 relative z-10">
              <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-orange-500/20 font-bold text-sm">✓</div>
              <p className="text-xs font-bold text-slate-900">Order Placed</p>
              <p className="text-[10px] text-slate-400 font-medium">10:42 PM</p>
            </div>
            
            <div className="text-center space-y-2 relative z-10">
              <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-orange-500/20 font-bold text-sm animate-pulse">2</div>
              <p className="text-xs font-bold text-slate-900">Kitchen Preparing</p>
              <p className="text-[10px] text-slate-400 font-medium">In progress</p>
            </div>

            <div className="text-center space-y-2 relative z-10">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto font-bold text-sm">3</div>
              <p className="text-xs font-bold text-slate-400">Out for Delivery</p>
              <p className="text-[10px] text-slate-400 font-medium">Pending</p>
            </div>

            {/* Connecting lines */}
            <div className="absolute top-5 left-[16.6%] right-[16.6%] h-1 bg-slate-100 -z-0">
              <div className="bg-orange-500 h-full w-[50%] transition-all duration-1000"></div>
            </div>
          </div>
        </div>

        {/* Curated Recommendations List */}
        <div className="space-y-6">
          <h2 className="font-extrabold text-xl text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            <span>Highly Rated Nearby</span>
          </h2>
          
          {/* Responsive Grid or Loading Skeletons */}
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-pulse flex flex-col h-full min-h-[380px]">
                  <div className="aspect-video w-full bg-slate-200" />
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="h-5 bg-slate-200 rounded-lg w-2/3" />
                      <div className="h-3 bg-slate-200 rounded-lg w-1/2" />
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                      <div className="h-4 bg-slate-200 rounded-lg w-1/4" />
                      <div className="h-4 bg-slate-200 rounded-lg w-1/4" />
                    </div>
                    <div className="h-12 bg-slate-200 rounded-2xl w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-100 text-red-700 px-6 py-8 rounded-3xl text-sm font-semibold flex flex-col items-center gap-3 max-w-md mx-auto shadow-sm">
              <p className="font-bold text-base text-red-800">Connection Failed</p>
              <p className="text-center text-slate-500 font-medium text-xs">
                We're having trouble retrieving the list of restaurants from the server. Ensure the backend API is active.
              </p>
              <button 
                onClick={fetchRestaurants} 
                className="mt-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-600/20 cursor-pointer active:scale-95"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurants.map((res, i) => (
                <RestaurantCard
                  key={i}
                  name={res.name}
                  cuisine={res.cuisine}
                  image={res.image}
                  rating={res.rating}
                  deliveryTime={res.deliveryTime || res.delivery_time}
                  deliveryFee={res.deliveryFee || res.delivery_fee}
                  discount={res.discount}
                  isVerified={res.isVerified !== undefined ? res.isVerified : res.is_verified}
                  onViewMenu={() => navigate(`/restaurant/${res.id}/menu`)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
