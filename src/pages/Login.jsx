import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  ChefHat, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  ArrowLeft,
  ThumbsUp,
  AlertCircle
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [registeredUserNotice, setRegisteredUserNotice] = useState(null);
  const [destRole, setDestRole] = useState('customer');

  // Check if a user just registered and auto-fill details
  useEffect(() => {
    const savedUser = localStorage.getItem('registeredUser');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setFormData({
          email: parsed.email,
          password: parsed.password
        });
        setRegisteredUserNotice(parsed.fullName);
        setDestRole(parsed.role);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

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

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: formData.email,
        password: formData.password
      })
    })
      .then(async (res) => {
        let data;
        try {
          data = await res.json();
        } catch (e) {
          throw new Error(`Server connection error (${res.status}). Please try again later.`);
        }
        if (!res.ok) {
          throw new Error(data.detail || 'Invalid email or password');
        }

        const payloadBase64 = data.access_token.split('.')[1];
        const payloadJson = JSON.parse(atob(payloadBase64));
        const finalRole = payloadJson.role;
        const finalEmail = payloadJson.sub;

        setIsSubmitting(false);
        setShowSuccessModal(true);

        localStorage.setItem('authToken', data.access_token);
        localStorage.setItem('userLoggedIn', 'true');

        localStorage.setItem('registeredUser', JSON.stringify({
          fullName: finalEmail.split('@')[0].toUpperCase(),
          email: finalEmail,
          role: finalRole
        }));

        setTimeout(() => {
          if (finalRole === 'restaurant') {
            navigate('/restaurant-dashboard');
          } else {
            navigate('/customer-dashboard');
          }
        }, 2500);
      })
      .catch((err) => {
        console.error(err);
        setErrors({ submit: err.message });
        setIsSubmitting(false);
      });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 font-sans bg-slate-50 relative selection:bg-orange-500 selection:text-white">
      {/* Back to Home floating action */}
      <button 
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 z-30 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white hover:text-orange-500 border border-slate-200/80 hover:border-orange-500/20 rounded-xl shadow-sm hover:shadow transition-all cursor-pointer hover:-translate-x-0.5 active:scale-95"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      {/* LEFT COLUMN: VISUAL BANNER */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-tr from-slate-950 via-slate-900 to-orange-950 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/20 rounded-full blur-3xl -z-10 animate-pulse-soft"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-red-500/20 rounded-full blur-3xl -z-10"></div>

        {/* Branding header */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">BiteDash</span>
        </div>

        {/* Copy */}
        <div className="space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-3 py-1 text-orange-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome back, Foodie!</span>
          </div>

          <h2 className="text-4xl font-extrabold text-white tracking-tight leading-tight">
            Your Delicious Meal is Just a Click Away
          </h2>

          <p className="text-slate-400 text-base leading-relaxed">
            Sign in to access your pre-saved addresses, track active orders live, and review personalized discounts available on your dashboard today.
          </p>

          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 space-y-4">
            <p className="text-sm font-medium italic text-slate-300">
              "We order from BiteDash at least 3 times a week. The food is always perfectly hot, and the payment is secure."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-500 overflow-hidden border border-white/20">
                <img 
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" 
                  alt="Customer" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Marcus Vance</p>
                <p className="text-[10px] font-semibold text-slate-500">Gold Tier Foodie</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6 text-slate-500 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500" />
            <span>30 Min Guarantee</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-orange-500" />
            <span>Encrypted Payments</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: LOGIN FORM */}
      <div className="col-span-12 lg:col-span-7 flex items-center justify-center p-6 sm:p-12 md:p-20 bg-slate-50">
        <div className="w-full max-w-lg bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/40 space-y-8 animate-slide-in">
          
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome Back</h1>
            <p className="text-sm font-medium text-slate-500">
              New to BiteDash?{' '}
              <button 
                onClick={() => navigate('/register')}
                className="text-orange-500 hover:text-orange-600 font-bold underline transition-colors cursor-pointer"
              >
                Sign up for free
              </button>
            </p>
          </div>

          {/* Registration Auto-Fill notice toast */}
          {registeredUserNotice && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-3 animate-pulse-soft">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <ThumbsUp className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold">Registration Complete, {registeredUserNotice}!</p>
                <p className="font-normal text-slate-500 mt-0.5">We filled in your new login details below automatically. Click login to proceed.</p>
              </div>
            </div>
          )}

          {/* Testing helper tip (Shows how role-routing is supported natively) */}
          <div className="p-4 bg-orange-50/50 border border-orange-100 rounded-2xl text-xs text-orange-700 flex gap-2.5">
            <AlertCircle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Role-Based Testing Guide:</p>
              <ul className="list-disc pl-4 mt-1 space-y-1 font-medium text-slate-600">
                <li>Log in with registered account details to access its configured role dashboard.</li>
                <li>Enter <span className="font-bold text-orange-600">restaurant</span> anywhere in the email to bypass and access the **Restaurant Dashboard** directly.</li>
              </ul>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {errors.submit && (
              <div className="p-4 bg-red-50 border border-red-100 text-red-800 rounded-xl text-xs font-semibold">
                {errors.submit}
              </div>
            )}
            
            {/* Email input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="email">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="johndoe@example.com"
                  className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none transition-all ${
                    errors.email 
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' 
                      : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10'
                  }`}
                  required
                />
              </div>
              {errors.email && <p className="text-xs font-bold text-red-500">{errors.email}</p>}
            </div>

            {/* Password input */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="password">Password</label>
                <a href="#" className="text-xs font-bold text-orange-500 hover:text-orange-600">Forgot password?</a>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  name="password"
                  id="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none transition-all ${
                    errors.password 
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' 
                      : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10'
                  }`}
                  required
                />
              </div>
              {errors.password && <p className="text-xs font-bold text-red-500">{errors.password}</p>}
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <input 
                type="checkbox" 
                id="remember" 
                className="w-4 h-4 rounded text-orange-500 focus:ring-orange-500 border-slate-300 focus:outline-none cursor-pointer"
                defaultChecked 
              />
              <label htmlFor="remember" className="ml-2 text-xs font-bold text-slate-500 cursor-pointer select-none">
                Keep me logged in
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 text-white font-bold text-sm rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 active:scale-[0.99] cursor-pointer ${
                isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* SUCCESS TRANSITION OVERLAY */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white p-8 rounded-3xl border border-slate-100 shadow-2xl text-center space-y-6 animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10 animate-bounce">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900">Signed In!</h3>
              <p className="text-sm font-semibold text-slate-500">
                Welcome back to BiteDash! Logging you in...
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2 text-xs font-semibold text-slate-400">
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 h-full animate-progress" style={{ animationDuration: '2.5s' }}></div>
              </div>
              <p>Entering the dashboard...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
