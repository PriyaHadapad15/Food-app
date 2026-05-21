import React from 'react';
import { Star, Clock, ArrowRight, Shield } from 'lucide-react';

export default function RestaurantCard({ 
  name, 
  cuisine, 
  image, 
  rating, 
  deliveryTime, 
  deliveryFee = "Free", 
  discount = "", 
  isVerified = false, 
  onViewMenu 
}) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden group hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* Visual Image Banner Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 shrink-0">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Visual Discount Tag */}
        {discount && (
          <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full shadow-md animate-pulse-soft">
            {discount}
          </div>
        )}

        {/* Rating overlay badge */}
        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-black text-slate-800 shadow-sm flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
          <span>{rating}</span>
        </div>
      </div>

      {/* Content details panel */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2 text-left">
          {/* Restaurant Name */}
          <div className="flex items-center gap-1.5 justify-between">
            <h3 className="font-extrabold text-lg text-slate-900 group-hover:text-orange-500 transition-colors line-clamp-1">
              {name}
            </h3>
            {isVerified && (
              <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                <Shield className="w-2.5 h-2.5 fill-emerald-500/20" />
                <span>Top</span>
              </span>
            )}
          </div>

          {/* Cuisine details */}
          <p className="text-xs font-semibold text-slate-400 line-clamp-1">{cuisine}</p>
        </div>

        {/* Metrics Clocks and Delivery Fees */}
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 pt-3 border-t border-slate-50">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{deliveryTime}</span>
          </span>
          
          <span className={`${
            deliveryFee === "Free" || deliveryFee === "Free Delivery"
              ? "text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded"
              : "text-slate-500"
          }`}>
            {deliveryFee === "Free" ? "Free Delivery" : `${deliveryFee} Delivery`}
          </span>
        </div>

        {/* View Menu CTA Button */}
        <button 
          onClick={onViewMenu}
          className="w-full py-3.5 border border-slate-200 hover:border-orange-500 text-slate-700 hover:text-white hover:bg-orange-500 font-extrabold text-xs rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-sm hover:shadow-orange-500/10"
        >
          <span>View Menu</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
