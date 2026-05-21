import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Lock, 
  ChefHat, 
  UserCheck, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  ArrowLeft 
} from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'customer' // 'customer' or 'restaurant'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Email format regex check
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
    
    // Clear inline error when typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  // Select role handler
  const handleRoleSelect = (selectedRole) => {
    setFormData({
      ...formData,
      role: selectedRole
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validate Full Name
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required';
    }

    // Validate Email
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Validate Password
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // If errors exist, set state and stop
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: formData.email,
        password: formData.password,
        full_name: formData.fullName,
        role: formData.role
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
          throw new Error(data.detail || 'Registration failed');
        }
        setIsSubmitting(false);
        setShowSuccessModal(true);
        localStorage.setItem('registeredUser', JSON.stringify(formData));

        setTimeout(() => {
          navigate('/login');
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

      {/* LEFT COLUMN: VISUAL MARKETING BANNER */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-tr from-slate-950 via-slate-900 to-orange-950 p-12 flex-col justify-between relative overflow-hidden">
        {/* Soft Background Glowing Blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/20 rounded-full blur-3xl -z-10 animate-pulse-soft"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-red-500/20 rounded-full blur-3xl -z-10"></div>

        {/* Branding header */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">BiteDash</span>
        </div>

        {/* Creative copy slider/showcase */}
        <div className="space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-3 py-1 text-orange-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Join over 100k+ hungry foodies</span>
          </div>

          <h2 className="text-4xl font-extrabold text-white tracking-tight leading-tight">
            Unlock the Finest Culinary Delights Near You
          </h2>

          <p className="text-slate-400 text-base leading-relaxed">
            By creating a free BiteDash account today, you gain access to curated local kitchens, personalized dietary recommendations, and member-only free delivery coupons.
          </p>

          {/* Social Proof/Testimonial Card */}
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 space-y-4">
            <p className="text-sm font-medium italic text-slate-300">
              "Joining BiteDash is the best decision I made for office lunch stress. Orders arrive piping hot, and the tracking accuracy is unmatched!"
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-500 overflow-hidden border border-white/20">
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" 
                  alt="Customer" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Sarah Jenkins</p>
                <p className="text-[10px] font-semibold text-slate-500">Corporate Member since 2024</p>
              </div>
            </div>
          </div>
        </div>

        {/* Marketing Footer */}
        <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6 text-slate-500 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500" />
            <span>Delivery in Under 30 mins</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-orange-500" />
            <span>100% Certified Kitchens</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: REGISTRATION FORM */}
      <div className="col-span-12 lg:col-span-7 flex items-center justify-center p-6 sm:p-12 md:p-20 bg-slate-50">
        <div className="w-full max-w-lg bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/40 space-y-8 animate-slide-in">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Create Free Account</h1>
            <p className="text-sm font-medium text-slate-500">
              Already have an account?{' '}
              <button 
                onClick={() => navigate('/login')}
                className="text-orange-500 hover:text-orange-600 font-bold underline transition-colors cursor-pointer"
              >
                Login here
              </button>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {errors.submit && (
              <div className="p-4 bg-red-50 border border-red-100 text-red-800 rounded-xl text-xs font-semibold">
                {errors.submit}
              </div>
            )}
            
            {/* Interactive Role Picker */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">I want to join as a:</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleRoleSelect('customer')}
                  className={`p-4 rounded-2xl border text-center flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    formData.role === 'customer'
                      ? 'border-orange-500 bg-orange-50/50 text-orange-600 ring-2 ring-orange-500/20'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <UserCheck className="w-6 h-6" />
                  <span className="text-sm font-bold">Hungry Customer</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleSelect('restaurant')}
                  className={`p-4 rounded-2xl border text-center flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    formData.role === 'restaurant'
                      ? 'border-orange-500 bg-orange-50/50 text-orange-600 ring-2 ring-orange-500/20'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ChefHat className="w-6 h-6" />
                  <span className="text-sm font-bold">Partner Kitchen</span>
                </button>
              </div>
            </div>

            {/* Full Name input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="fullName">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  name="fullName"
                  id="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none transition-all ${
                    errors.fullName 
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' 
                      : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10'
                  }`}
                />
              </div>
              {errors.fullName && <p className="text-xs font-bold text-red-500">{errors.fullName}</p>}
            </div>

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
                />
              </div>
              {errors.email && <p className="text-xs font-bold text-red-500">{errors.email}</p>}
            </div>

            {/* Password input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="password">Password</label>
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
                  placeholder="Min 6 characters..."
                  className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none transition-all ${
                    errors.password 
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' 
                      : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10'
                  }`}
                />
              </div>
              {errors.password && <p className="text-xs font-bold text-red-500">{errors.password}</p>}
            </div>

            {/* Terms statement */}
            <p className="text-[11px] font-medium leading-relaxed text-slate-400 text-center sm:text-left">
              By clicking "Create Account", you agree to BiteDash's Terms of Service and consent to our Privacy and cookie policies.
            </p>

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
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* SUCCESS TRANSITION MODAL */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white p-8 rounded-3xl border border-slate-100 shadow-2xl text-center space-y-6 animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10 animate-bounce">
              <ShieldCheck className="w-8 h-8" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900">Success!</h3>
              <p className="text-sm font-semibold text-slate-500">
                Welcome to BiteDash, **{formData.fullName}**! Your account is created.
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2 text-xs font-semibold text-slate-400">
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 h-full animate-progress" style={{ animationDuration: '2.5s' }}></div>
              </div>
              <p>Redirecting you to Login page...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
