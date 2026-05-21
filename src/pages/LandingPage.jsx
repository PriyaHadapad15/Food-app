import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChefHat, 
  Clock, 
  ShieldCheck, 
  Menu, 
  X, 
  ChevronRight, 
  Star, 
  MapPin, 
  Search, 
  ArrowRight, 
  ShoppingBag, 
  ThumbsUp, 
  Compass, 
  Smartphone 
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [searchSuccess, setSearchSuccess] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Address search submit handler
  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (address.trim()) {
      setSearchSuccess(true);
      setTimeout(() => setSearchSuccess(false), 3000);
    }
  };

  // Newsletter subscribe handler
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterSubscribed(false), 4000);
    }
  };

  const features = [
    {
      icon: <Clock className="w-8 h-8 text-orange-500" />,
      title: "Super Fast Delivery",
      description: "Hot, freshly prepared food delivered directly to your doorstep in 30 minutes or less.",
      badge: "Average 24 mins"
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-orange-500" />,
      title: "Trusted Restaurants",
      description: "Strict quality checks on all partner kitchens. Taste, hygiene, and perfection guaranteed.",
      badge: "A+ Hygiene Rating"
    },
    {
      icon: <Compass className="w-8 h-8 text-orange-500" />,
      title: "No Minimum Order",
      description: "Order just for yourself or the whole office. No order restrictions or minimum value requirements.",
      badge: "No minimums"
    }
  ];

  const popularDishes = [
    {
      name: "Truffle Mushroom Burger",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
      price: "$14.99",
      rating: "4.9",
      reviews: "1.2k+",
      tag: "Best Seller",
      time: "20-25 min"
    },
    {
      name: "Neapolitan Burrata Pizza",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
      price: "$18.50",
      rating: "4.8",
      reviews: "950+",
      tag: "Trending",
      time: "15-20 min"
    },
    {
      name: "Avocado Quinoa Power Bowl",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
      price: "$12.99",
      rating: "4.7",
      reviews: "820+",
      tag: "Healthy Choice",
      time: "10-15 min"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* RESPONSIVE NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 transition-all duration-300">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => navigate('/')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:rotate-12 transition-transform duration-300">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-orange-600 bg-clip-text text-transparent">
              BiteDash
            </span>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-orange-500 transition-colors">Features</a>
            <a href="#menu" className="text-sm font-medium text-slate-600 hover:text-orange-500 transition-colors">Explore Menu</a>
            <a href="#about" className="text-sm font-medium text-slate-600 hover:text-orange-500 transition-colors">About Us</a>
          </div>

          {/* Nav CTAs */}
          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 hover:text-orange-500 border border-slate-200 hover:border-orange-500/30 rounded-xl transition-all duration-300"
            >
              Login
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md shadow-orange-500/10 hover:shadow-lg hover:shadow-orange-500/20 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Sign Up
            </button>
          </div>

          {/* Hamburger Menu Icon */}
          <div className="md:hidden">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-orange-500 hover:bg-slate-50 rounded-lg transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-slate-100 py-6 px-4 shadow-xl flex flex-col gap-4 animate-slide-in">
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 text-slate-700 font-medium hover:bg-orange-50 hover:text-orange-500 rounded-lg transition-all"
            >
              Features
            </a>
            <a 
              href="#menu" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 text-slate-700 font-medium hover:bg-orange-50 hover:text-orange-500 rounded-lg transition-all"
            >
              Explore Menu
            </a>
            <a 
              href="#about" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 text-slate-700 font-medium hover:bg-orange-50 hover:text-orange-500 rounded-lg transition-all"
            >
              About Us
            </a>
            <hr className="border-slate-100 my-2" />
            <div className="flex flex-col gap-3 px-4">
              <button 
                onClick={() => { setMobileMenuOpen(false); navigate('/login'); }}
                className="w-full py-3 text-center text-slate-700 font-semibold border border-slate-200 rounded-xl hover:text-orange-500 hover:border-orange-500 transition-colors"
              >
                Login
              </button>
              <button 
                onClick={() => { setMobileMenuOpen(false); navigate('/register'); }}
                className="w-full py-3 text-center text-white font-semibold bg-gradient-to-r from-orange-500 to-red-500 rounded-xl hover:from-orange-600 hover:to-red-600 transition-all shadow-md shadow-orange-500/10"
              >
                Sign Up
              </button>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative py-12 md:py-24 bg-gradient-to-b from-orange-50/50 via-white to-white overflow-hidden">
        {/* Soft Background Decorative Blobs */}
        <div className="absolute top-10 right-0 w-80 h-80 bg-red-400/10 rounded-full blur-3xl -z-10 animate-pulse-soft"></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-orange-400/10 rounded-full blur-3xl -z-10"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="space-y-8 text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-100 rounded-full px-4 py-1.5 text-orange-600 text-sm font-semibold shadow-sm animate-pulse-soft mx-auto md:mx-0">
              <ShoppingBag className="w-4 h-4" />
              <span>Get 50% Off Your First 3 Orders!</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Hot, Fresh Food <br className="hidden lg:block"/>
              Delivered <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">Directly</span> to You
            </h1>

            <p className="text-lg text-slate-600 max-w-lg mx-auto md:mx-0 font-normal">
              Skip the kitchen stress! BiteDash delivers absolute restaurant favorites, piping-hot home cooked meals, and street delicacies in just under 30 minutes. 
            </p>

            {/* Address Search Form */}
            <form onSubmit={handleAddressSubmit} className="relative max-w-xl mx-auto md:mx-0 bg-white p-2 rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col sm:flex-row gap-2 transition-all focus-within:ring-2 focus-within:ring-orange-500/20">
              <div className="flex-1 flex items-center gap-3 px-3">
                <MapPin className="w-5 h-5 text-orange-500 shrink-0" />
                <input 
                  type="text" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your delivery address..."
                  className="w-full bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none text-sm font-medium py-3 sm:py-0"
                  required
                />
              </div>
              <button 
                type="submit"
                className="py-3 px-6 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold text-sm rounded-xl hover:from-orange-600 hover:to-red-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 cursor-pointer active:scale-95"
              >
                <Search className="w-4 h-4" />
                <span>Find Food</span>
              </button>
            </form>

            {/* Live Search Alert feedback */}
            {searchSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-sm font-medium animate-slide-in max-w-xl mx-auto md:mx-0 flex items-center gap-2">
                <ThumbsUp className="w-4 h-4" />
                <span>Locating high-rating restaurants near "{address}"... Let's explore!</span>
              </div>
            )}

            {/* CTAs Group */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <button 
                onClick={() => {
                  const target = document.getElementById('menu');
                  target?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-8 py-4 font-bold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 hover:-translate-y-0.5 cursor-pointer"
              >
                Explore Menu
              </button>
              <button 
                onClick={() => navigate('/login')}
                className="px-8 py-4 font-bold text-slate-700 bg-white border border-slate-200 hover:border-orange-500/30 hover:text-orange-500 rounded-2xl transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                Login to Order
              </button>
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-slate-100">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">500+</p>
                <p className="text-xs sm:text-sm font-medium text-slate-500">Partner Kitchens</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">20 min</p>
                <p className="text-xs sm:text-sm font-medium text-slate-500">Avg Delivery Time</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">4.9 ★</p>
                <p className="text-xs sm:text-sm font-medium text-slate-500">User Ratings</p>
              </div>
            </div>
          </div>

          {/* Hero Right Visuals (Premium illustration representations) */}
          <div className="relative flex justify-center items-center">
            {/* Soft decorative backdrops */}
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/10 to-red-500/10 rounded-full filter blur-2xl animate-pulse-soft"></div>
            
            {/* Primary floating dish mockup card */}
            <div className="relative z-10 w-full max-w-md bg-white p-6 rounded-3xl border border-slate-100 shadow-2xl shadow-slate-300/60 transform rotate-1 animate-float">
              <div className="relative rounded-2xl overflow-hidden shadow-inner aspect-square mb-6">
                <img 
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80" 
                  alt="Delicious food platter" 
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-orange-600 shadow-sm flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                  <span>4.9 (2k+ Reviews)</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-extrabold text-xl text-slate-900">Ultimate Chef Platter</h3>
                  <p className="text-xs font-semibold text-slate-400 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Delivered in 20-30 mins</span>
                  </p>
                </div>
                <span className="text-2xl font-black text-slate-900">$22.90</span>
              </div>
              
              <button 
                onClick={() => navigate('/register')}
                className="w-full py-3.5 bg-slate-900 hover:bg-orange-500 text-white font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-orange-500/20"
              >
                <span>Order Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Decorative Mini-Card 1 */}
            <div className="absolute bottom-10 -left-6 z-20 bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-xl flex items-center gap-3 transform -rotate-6 animate-pulse-soft hidden sm:flex">
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Delivery State</p>
                <p className="text-xs font-extrabold text-slate-900">On Time Guaranteed</p>
              </div>
            </div>

            {/* Decorative Mini-Card 2 */}
            <div className="absolute -top-6 right-0 z-20 bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-xl flex items-center gap-3 transform rotate-6 animate-pulse-soft hidden sm:flex">
              <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-500">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Cooks</p>
                <p className="text-xs font-extrabold text-slate-900">120+ Master Chefs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISUAL FEATURES SECTION */}
      <section id="features" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-orange-500">Why Choose Us</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              A Premium Delivery Experience Like No Other
            </p>
            <p className="text-slate-500 font-medium max-w-xl mx-auto">
              We leverage modern logistics to make sure that order freshness is locked in, hygiene is unmatched, and tracking is instant.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <div 
                key={i}
                className="group relative p-8 bg-slate-50/50 hover:bg-white rounded-3xl border border-slate-100 hover:border-orange-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/40 hover:-translate-y-1"
              >
                <div className="w-14 h-14 rounded-2xl bg-orange-50 group-hover:bg-orange-500 group-hover:text-white transition-all duration-300 flex items-center justify-center mb-6">
                  {React.cloneElement(feature.icon, { className: "w-7 h-7 text-orange-500 group-hover:text-white transition-all duration-300" })}
                </div>

                <div className="absolute top-8 right-8 text-xs font-bold text-slate-400 bg-slate-100/80 px-3 py-1 rounded-full">
                  {feature.badge}
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed text-sm font-medium">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE MENU / POPULAR DISHES */}
      <section id="menu" className="py-20 bg-slate-50/50 border-t border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-orange-500">Popular Delicacies</h2>
              <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Our Most Ordered Chef Specials
              </p>
            </div>
            
            <button 
              onClick={() => navigate('/register')}
              className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-xl transition-all self-start md:self-auto cursor-pointer"
            >
              <span>Explore All 250+ Items</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {popularDishes.map((dish, i) => (
              <div 
                key={i} 
                className="bg-white rounded-3xl border border-slate-100 hover:border-orange-500/10 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 overflow-hidden group transition-all duration-300"
              >
                {/* Food Image Wrapper */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                  <img 
                    src={dish.image} 
                    alt={dish.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-orange-500 text-white font-bold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                    {dish.tag}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-extrabold text-slate-700 shadow-sm flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                    <span>{dish.rating} ({dish.reviews})</span>
                  </div>
                </div>

                {/* Dish content */}
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-extrabold text-lg text-slate-900 line-clamp-1 group-hover:text-orange-500 transition-colors">
                      {dish.name}
                    </h3>
                    <span className="font-black text-xl text-slate-900">{dish.price}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{dish.time}</span>
                    </span>
                    <span className="text-orange-500 font-bold bg-orange-50 px-2 py-0.5 rounded">Free Delivery</span>
                  </div>

                  <button 
                    onClick={() => navigate('/register')}
                    className="w-full py-3 border border-slate-200 hover:border-orange-500/40 text-slate-700 hover:text-white hover:bg-orange-500 font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Quick Order</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE NEWSLETTER SECTION */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-tr from-slate-900 via-slate-800 to-orange-950 p-8 sm:p-16 rounded-3xl text-center relative overflow-hidden shadow-2xl">
            {/* Background decorations */}
            <div className="absolute top-0 right-0 w-82 h-82 bg-orange-500/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-500/10 rounded-full blur-xl"></div>

            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Unlock Secret Discounts
              </h2>
              <p className="text-slate-300 font-medium">
                Subscribe to our newsletter list and get coupon codes up to **$15 off** on your weekly delivery straight to your email inbox!
              </p>

              {/* Form */}
              <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2 mt-8">
                <input 
                  type="email" 
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your personal email..."
                  className="flex-1 bg-white/10 backdrop-blur-sm border border-white/10 hover:border-white/20 focus:border-orange-500 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none text-sm transition-all font-semibold"
                  required
                />
                <button 
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold text-sm rounded-xl transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  Join VIP Club
                </button>
              </form>

              {newsletterSubscribed && (
                <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-xl text-sm font-semibold animate-slide-in inline-flex items-center gap-2">
                  <ThumbsUp className="w-4 h-4" />
                  <span>Welcome! Check your email inbox for your first discount coupon!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="about" className="bg-slate-900 text-slate-400 pt-16 pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-5 gap-12 mb-12">
          {/* Brand Info */}
          <div className="col-span-2 space-y-6">
            <div className="flex items-center gap-2" onClick={() => navigate('/')}>
              <div className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/10">
                <ChefHat className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">BiteDash</span>
            </div>
            <p className="text-sm font-medium leading-relaxed max-w-sm text-slate-400">
              BiteDash is your superfast, premier food companion. Delivering restaurant culinary excellence directly to your favorite comfortable environments in under 30 minutes flat.
            </p>
            <div className="flex items-center gap-4">
              <button className="p-2.5 rounded-lg bg-slate-800 hover:bg-orange-500 hover:text-white transition-all"><Smartphone className="w-4 h-4" /></button>
              <span className="text-xs font-semibold text-slate-500">Download app on iOS & Android</span>
            </div>
          </div>

          {/* Quick links Columns */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Company</h4>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Partner with Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Corporate Orders</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Support</h4>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Refund Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Live Support Chat</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Safety Protocols</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Legal</h4>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Fulfillment Terms</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Disclosures</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-500">
          <p>© 2026 BiteDash Inc. Deliciousness Delivered. All Rights Reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-400 transition-colors">Instagram</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Twitter</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Facebook</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
