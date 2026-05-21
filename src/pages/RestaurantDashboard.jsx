import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChefHat, 
  LogOut, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Star, 
  Check, 
  X, 
  Plus, 
  AlertCircle, 
  Trash2, 
  Edit3, 
  Eye,
  Layers,
  FileText,
  DollarSign as PriceIcon
} from 'lucide-react';

export default function RestaurantDashboard() {
  const navigate = useNavigate();

  // Fetch business info from localStorage
  const savedUser = localStorage.getItem('registeredUser');
  const business = savedUser ? JSON.parse(savedUser) : { fullName: 'Bella Italia Bistro' };

  // Current Active Restaurant Details
  const [restaurant, setRestaurant] = useState(null);
  const [restaurantId, setRestaurantId] = useState(1); // Default to 1 (Bella Italia Bistro)
  
  // Tab control: 'orders' or 'menu'
  const [activeTab, setActiveTab] = useState('orders');

  // Orders State
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  
  // Menu State
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  
  // Add Menu Item Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    price: '',
    category: 'Pasta',
    description: '',
    image: ''
  });
  const [addError, setAddError] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Edit Menu Item Modal State
  const [editingItem, setEditingItem] = useState(null); // When not null, modal is open
  const [editForm, setEditForm] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    image: ''
  });
  const [editError, setEditError] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Global Error Notification
  const [notification, setNotification] = useState(null);

  // 1. Initialize restaurant configuration matching logged-in name
  useEffect(() => {
    const identifyRestaurant = async () => {
      try {
        const response = await fetch('/api/restaurants');
        if (!response.ok) throw new Error('Could not load restaurant database directory');
        const list = await response.json();
        // Find matching name (case-insensitive)
        const matched = list.find(r => r.name.toLowerCase() === business.fullName.toLowerCase());
        if (matched) {
          setRestaurantId(matched.id);
          setRestaurant(matched);
        } else {
          // Default fallback is ID 1
          const defaultRes = list.find(r => r.id === 1);
          setRestaurant(defaultRes);
        }
      } catch (err) {
        console.error("Failed to map restaurant name:", err);
        triggerToast("Failed to initialize restaurant configuration: " + err.message, "error");
      }
    };
    identifyRestaurant();
  }, [business.fullName]);

  // 2. Fetch live items from MySQL
  const fetchMenu = async () => {
    setMenuLoading(true);
    try {
      const response = await fetch(`/api/restaurants/${restaurantId}/menu`);
      if (!response.ok) throw new Error("Failed to load restaurant menu");
      const data = await response.json();
      setMenuItems(data);
    } catch (err) {
      console.error(err);
      triggerToast("Error fetching menu list: " + err.message, "error");
    } finally {
      setMenuLoading(false);
    }
  };

  // 3. Fetch live orders from MySQL
  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const response = await fetch(`/api/restaurant/orders?restaurant_id=${restaurantId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        }
      });
      if (!response.ok) throw new Error("Failed to retrieve live orders");
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
      triggerToast("Error loading order queue: " + err.message, "error");
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (restaurantId) {
      fetchMenu();
      fetchOrders();
    }
  }, [restaurantId]);

  const triggerToast = (msg, type = "success") => {
    setNotification({ text: msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleLogout = () => {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('authToken');
    navigate('/');
  };

  // 4. Accept / Cancel / Dispatch live orders
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error("Failed to modify order status");
      
      triggerToast(`Order BD-${orderId} status updated to ${newStatus}!`);
      fetchOrders(); // Reload the list
    } catch (err) {
      triggerToast(err.message, "error");
    }
  };

  // 5. Add Menu Item (Create)
  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!addForm.name || !addForm.price || !addForm.category) {
      setAddError("Please fill out all required fields.");
      return;
    }
    
    setIsAdding(true);
    setAddError('');
    
    const parsedPrice = parseFloat(addForm.price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setAddError("Please enter a valid price greater than 0.");
      setIsAdding(false);
      return;
    }

    // Default premium placeholder image if blank
    const imageLink = addForm.image.trim() || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80";

    try {
      const response = await fetch(`/api/restaurants/${restaurantId}/menu`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({
          name: addForm.name,
          description: addForm.description || "Freshly cooked gourmet specialty.",
          price: parsedPrice,
          image: imageLink,
          category: addForm.category
        })
      });

      if (!response.ok) throw new Error("Failed to insert menu item");
      
      triggerToast("New menu item created successfully!");
      setShowAddForm(false);
      setAddForm({ name: '', price: '', category: 'Pasta', description: '', image: '' });
      fetchMenu(); // Refresh table
    } catch (err) {
      setAddError(err.message);
    } finally {
      setIsAdding(false);
    }
  };

  // 6. Delete Menu Item (Delete)
  const handleDeleteItem = async (itemId, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) return;

    try {
      const response = await fetch(`/api/menu_items/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        }
      });
      if (!response.ok) throw new Error("Failed to delete item");

      triggerToast(`"${name}" deleted successfully.`);
      fetchMenu(); // Refresh list
    } catch (err) {
      triggerToast(err.message, "error");
    }
  };

  // 7. Edit Menu Item pre-population (Update)
  const startEditItem = (item) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      price: item.price.toString(),
      category: item.category || 'Pasta',
      description: item.description,
      image: item.image
    });
    setEditError('');
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.name || !editForm.price || !editForm.category) {
      setEditError("Required fields are missing.");
      return;
    }

    setIsEditing(true);
    setEditError('');

    const parsedPrice = parseFloat(editForm.price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setEditError("Please enter a valid price greater than 0.");
      setIsEditing(false);
      return;
    }

    try {
      const response = await fetch(`/api/menu_items/${editingItem.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({
          name: editForm.name,
          description: editForm.description,
          price: parsedPrice,
          image: editForm.image,
          category: editForm.category
        })
      });

      if (!response.ok) throw new Error("Failed to modify menu item");

      triggerToast(`"${editForm.name}" updated successfully!`);
      setEditingItem(null); // Close modal
      fetchMenu(); // Refresh table
    } catch (err) {
      setEditError(err.message);
    } finally {
      setIsEditing(false);
    }
  };

  // Aggregate metrics summaries
  const todayRevenue = orders
    .filter(o => o.status !== 'Cancelled' && o.status !== 'Rejected')
    .reduce((acc, curr) => acc + curr.total_price, 0);

  const pendingOrdersCount = orders.filter(o => o.status === 'Pending' || o.status === 'Accepted' || o.status === 'Preparing').length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      
      {/* Toast Notice */}
      {notification && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-slide-in max-w-sm border text-white ${
          notification.type === 'error' ? 'bg-red-600 border-red-500' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            {notification.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          </div>
          <p className="text-xs font-bold">{notification.text}</p>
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
              Kitchen Partner Mode
            </span>
            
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

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-10">
        
        {/* Banner greeting */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-tr from-slate-900 via-slate-800 to-orange-950 p-8 sm:p-10 rounded-3xl shadow-xl relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 w-72 h-72 bg-orange-500/10 rounded-full blur-2xl"></div>
          <div className="relative z-10 space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight">Manage Your Business</h1>
            <p className="text-slate-300 font-medium text-sm">
              Kitchen Dashboard for <span className="text-orange-400 font-bold">{restaurant?.name || business.fullName}</span>. Check orders & manage menu items.
            </p>
          </div>
          <button 
            onClick={() => { setActiveTab('menu'); setShowAddForm(true); }}
            className="relative z-10 px-5 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-500/10 flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Menu Item</span>
          </button>
        </div>

        {/* Quick Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">All-Time Revenue</span>
              <DollarSign className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">${todayRevenue.toFixed(2)}</p>
            <p className="text-[10px] font-bold text-emerald-500">Live MySQL Order Sum</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">Pending Orders</span>
              <ShoppingBag className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{pendingOrdersCount} Orders</p>
            <p className="text-[10px] font-bold text-slate-400">Awaiting kitchen dispatch</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">Total Menu Dishes</span>
              <TrendingUp className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{menuItems.length} Dishes</p>
            <p className="text-[10px] font-bold text-emerald-500">Active online menu items</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">Rating Score</span>
              <Star className="w-5 h-5 text-orange-500 fill-orange-500/20" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{restaurant?.rating || '4.8'} ★</p>
            <p className="text-[10px] font-bold text-emerald-500">Top rated partner kitchen</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`py-4 px-6 font-bold text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'orders' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Customer Orders Queue</span>
            {orders.length > 0 && (
              <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                {orders.length}
              </span>
            )}
          </button>
          
          <button 
            onClick={() => setActiveTab('menu')}
            className={`py-4 px-6 font-bold text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'menu' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <ChefHat className="w-4 h-4" />
            <span>Gourmet Menu Editor</span>
          </button>
        </div>

        {/* TAB CONTENT: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-8">
            
            {/* INCOMING PENDING ORDERS PANEL */}
            {(() => {
              const pendingOrders = orders.filter(o => o.status === 'Pending');
              if (pendingOrders.length === 0) return null;
              return (
                <div className="bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6 relative overflow-hidden text-white animate-scale-up">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="flex justify-between items-center relative z-10">
                    <div className="flex items-center gap-3">
                      <span className="relative flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-orange-500"></span>
                      </span>
                      <h3 className="font-extrabold text-lg sm:text-xl tracking-tight text-white flex items-center gap-2">
                        <span>Incoming Orders Feed</span>
                        <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                          {pendingOrders.length} New Order{pendingOrders.length > 1 ? 's' : ''}
                        </span>
                      </h3>
                    </div>
                    <button
                      onClick={fetchOrders}
                      className="px-3.5 py-1.5 border border-white/10 hover:border-orange-500/30 hover:bg-orange-500/10 text-slate-300 hover:text-orange-400 rounded-xl text-xs font-bold transition-all cursor-pointer bg-white/5"
                    >
                      Refresh Feed
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                    {pendingOrders.map((order) => (
                      <div 
                        key={order.id} 
                        className="bg-white/[0.03] backdrop-blur-md border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between hover:border-orange-500/40 transition-all hover:shadow-lg hover:shadow-orange-500/5 group"
                      >
                        <div className="space-y-4 text-left">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Order ID</span>
                              <h4 className="font-black text-orange-400 text-sm">BD-{order.id}</h4>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Placed At</span>
                              <p className="text-xs font-bold text-slate-300">
                                {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>

                          <div className="border-t border-white/5 pt-3">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Customer & Address</p>
                            <p className="text-xs font-extrabold text-white truncate">{order.customer_name}</p>
                            <p className="text-[11px] text-slate-300 font-semibold truncate mt-0.5" title={order.delivery_address}>
                              📍 {order.delivery_address}
                            </p>
                          </div>

                          <div className="border-t border-white/5 pt-3">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Order Items</p>
                            <div className="space-y-1.5 max-h-[85px] overflow-y-auto scrollbar-thin">
                              {order.items.map((it, idx) => (
                                <div key={idx} className="flex justify-between items-center text-xs font-bold text-slate-200">
                                  <span>{it.quantity}x {it.name}</span>
                                  <span className="text-slate-400">${(it.price * it.quantity).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-white/5 pt-4 mt-4 flex items-center justify-between gap-3 text-left">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Total Pay</span>
                            <span className="text-base font-black text-white">${order.total_price.toFixed(2)}</span>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => updateOrderStatus(order.id, 'Rejected')}
                              className="px-3 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 hover:border-red-500 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => updateOrderStatus(order.id, 'Accepted')}
                              className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition-all cursor-pointer active:scale-95"
                            >
                              Accept
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* LIVE ORDERS PIPELINE TABLE */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-extrabold text-xl text-slate-900 flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-orange-500" />
                    <span>Live orders pipeline</span>
                  </h2>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">Track, update, and manage all orders placed at your kitchen.</p>
                </div>
                <button 
                  onClick={fetchOrders}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:text-orange-500 rounded-xl text-xs font-bold transition-all cursor-pointer bg-slate-50 hover:bg-orange-50/20"
                >
                  Sync Orders Queue
                </button>
              </div>

              {ordersLoading ? (
                <div className="h-40 flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : orders.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-300">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-700 text-sm">No orders yet</p>
                    <p className="text-xs text-slate-400 font-semibold">Active orders placed by clients will show up here.</p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                        <th className="py-4">Order ID</th>
                        <th className="py-4">Client</th>
                        <th className="py-4">Gourmet Items</th>
                        <th className="py-4">Address</th>
                        <th className="py-4">Price</th>
                        <th className="py-4">Status</th>
                        <th className="py-4 text-center">Status Updates</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                      {orders.map((order, i) => (
                        <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 font-bold text-slate-900">BD-{order.id}</td>
                          <td className="py-4">
                            <p className="font-bold text-slate-900">{order.customer_name}</p>
                            <p className="text-[10px] text-slate-400">{order.customer_email}</p>
                          </td>
                          <td className="py-4 text-xs font-semibold text-slate-500">
                            {order.items.map((it, idx) => (
                              <span key={idx} className="block">
                                {it.quantity}x {it.name}
                              </span>
                            ))}
                          </td>
                          <td className="py-4 text-xs text-slate-400 max-w-[150px] truncate" title={order.delivery_address}>
                            {order.delivery_address}
                          </td>
                          <td className="py-4 font-extrabold text-slate-900">${order.total_price.toFixed(2)}</td>
                          <td className="py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                              order.status === 'Pending' ? 'bg-amber-50 text-amber-600 border border-amber-100 animate-pulse' :
                              order.status === 'Accepted' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                              order.status === 'Preparing' ? 'bg-orange-50 text-orange-600 border border-orange-100' :
                              order.status === 'Ready' ? 'bg-teal-50 text-teal-600 border border-teal-100' :
                              order.status === 'Dispatched' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                              order.status === 'Rejected' ? 'bg-red-50 text-red-600 border border-red-100' :
                              'bg-slate-50 text-slate-600 border border-slate-100'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-4 flex items-center justify-center gap-2">
                            {order.status === 'Pending' && (
                              <>
                                <button 
                                  onClick={() => updateOrderStatus(order.id, 'Accepted')}
                                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-500 text-emerald-600 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                                >
                                  Accept
                                </button>
                                <button 
                                  onClick={() => updateOrderStatus(order.id, 'Rejected')}
                                  className="px-3 py-1.5 bg-red-50 hover:bg-red-500 text-red-600 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            
                            {order.status === 'Accepted' && (
                              <button 
                                onClick={() => updateOrderStatus(order.id, 'Preparing')}
                                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-500 text-blue-600 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                              >
                                Start Preparing
                              </button>
                            )}

                            {order.status === 'Preparing' && (
                              <button 
                                onClick={() => updateOrderStatus(order.id, 'Ready')}
                                className="px-3 py-1.5 bg-orange-50 hover:bg-orange-500 text-orange-600 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                              >
                                Kitchen Completed
                              </button>
                            )}

                            {order.status === 'Ready' && (
                              <button 
                                onClick={() => updateOrderStatus(order.id, 'Dispatched')}
                                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-500 text-indigo-600 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                              >
                                Dispatch Order
                              </button>
                            )}

                             {order.status === 'Dispatched' && (
                               <button 
                                 onClick={() => updateOrderStatus(order.id, 'Delivered')}
                                 className="px-3 py-1.5 bg-green-50 hover:bg-green-500 text-green-600 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                               >
                                 Mark as Delivered
                               </button>
                             )}

                            {order.status === 'Rejected' && (
                              <span className="text-[10px] font-bold text-red-400">Order rejected</span>
                            )}

                            {order.status === 'Cancelled' && (
                              <span className="text-[10px] font-bold text-red-400">Order cancelled</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB CONTENT: MENU MANAGEMENT */}
        {activeTab === 'menu' && (
          <div className="space-y-8">
            
            {/* ADD MENU ITEM FORM CARD */}
            {showAddForm && (
              <form onSubmit={handleAddItem} className="bg-white rounded-3xl border border-slate-100 shadow-lg p-6 sm:p-8 space-y-6 animate-scale-up text-left">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-extrabold text-lg text-slate-900">Add New Gourmet Dish</h3>
                    <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Insert this dish details directly into MySQL menu inventory.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full border border-slate-200/50 cursor-pointer text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {addError && (
                  <div className="p-4 bg-red-50 border border-red-100 text-red-800 rounded-xl text-xs font-semibold flex gap-2.5">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <span>{addError}</span>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                  
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="add-name">Dish Name *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <ChefHat className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        id="add-name"
                        value={addForm.name}
                        onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                        placeholder="e.g. Garlic Butter Lobster Roll"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
                      />
                    </div>
                  </div>

                  {/* Price field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="add-price">Pricing ($) *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <span className="font-extrabold text-sm">$</span>
                      </div>
                      <input
                        type="text"
                        id="add-price"
                        value={addForm.price}
                        onChange={(e) => setAddForm({ ...addForm, price: e.target.value })}
                        placeholder="e.g. 19.99"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
                      />
                    </div>
                  </div>

                  {/* Category Field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="add-category">Category *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Layers className="w-4 h-4" />
                      </div>
                      <select
                        id="add-category"
                        value={addForm.category}
                        onChange={(e) => setAddForm({ ...addForm, category: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all cursor-pointer"
                      >
                        <option value="Pasta">Pasta</option>
                        <option value="Pizza">Pizza</option>
                        <option value="Burgers">Burgers</option>
                        <option value="Sushi">Sushi</option>
                        <option value="Noodles">Noodles</option>
                        <option value="Seafood">Seafood</option>
                        <option value="Salads">Salads</option>
                        <option value="Bowls">Bowls</option>
                        <option value="Dessert">Dessert</option>
                        <option value="Bakery">Bakery</option>
                        <option value="Sides">Sides</option>
                        <option value="Drinks">Drinks</option>
                        <option value="Appetizers">Appetizers</option>
                      </select>
                    </div>
                  </div>

                  {/* Image URL Field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="add-image">Image URL</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Eye className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        id="add-image"
                        value={addForm.image}
                        onChange={(e) => setAddForm({ ...addForm, image: e.target.value })}
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Description field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="add-desc">Dish Description</label>
                  <div className="relative">
                    <div className="absolute top-3 left-3.5 text-slate-400">
                      <FileText className="w-4 h-4" />
                    </div>
                    <textarea
                      id="add-desc"
                      value={addForm.description}
                      onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                      rows="2"
                      placeholder="Add fresh ingredients details and preparation comments..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-2 justify-end">
                  <button 
                    type="button" 
                    onClick={() => setShowAddForm(false)}
                    className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition-all cursor-pointer active:scale-95"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={isAdding}
                    className={`px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-black rounded-xl transition-all shadow shadow-orange-500/15 cursor-pointer active:scale-95 flex items-center gap-1.5 ${
                      isAdding ? 'opacity-75 cursor-not-allowed' : ''
                    }`}
                  >
                    {isAdding ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Adding...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Menu</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* MENU ITEMS TABLE */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-extrabold text-xl text-slate-900 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-orange-500" />
                    <span>Restaurant Dishes Inventory</span>
                  </h2>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">Read, edit, or delete items currently active on customer menus.</p>
                </div>

                <button 
                  onClick={() => setShowAddForm(true)}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow shadow-orange-500/10 flex items-center justify-center gap-1.5 self-start"
                >
                  <Plus className="w-4.5 h-4.5" />
                  <span>Add Dish</span>
                </button>
              </div>

              {menuLoading ? (
                <div className="h-40 flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : menuItems.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-300">
                    <ChefHat className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-700 text-sm">No items in menu</p>
                    <p className="text-xs text-slate-400 font-semibold">Your kitchen menu is currently empty. Click Add Dish to get started!</p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                        <th className="py-4">Dish</th>
                        <th className="py-4">Category</th>
                        <th className="py-4">Description</th>
                        <th className="py-4">Price</th>
                        <th className="py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                      {menuItems.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 flex items-center gap-3">
                            <img 
                              src={item.image} 
                              alt={item.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-50 shadow-sm shrink-0"
                            />
                            <span className="font-bold text-slate-900">{item.name}</span>
                          </td>
                          <td className="py-4">
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase">
                              {item.category || 'Specialty'}
                            </span>
                          </td>
                          <td className="py-4 text-xs text-slate-400 max-w-xs truncate" title={item.description}>
                            {item.description}
                          </td>
                          <td className="py-4 font-extrabold text-orange-600">${item.price.toFixed(2)}</td>
                          <td className="py-4">
                            <div className="flex items-center justify-center gap-2">
                              <button 
                                onClick={() => startEditItem(item)}
                                className="p-2 bg-slate-50 hover:bg-orange-50 text-slate-400 hover:text-orange-500 rounded-xl transition-all cursor-pointer border border-slate-200/40"
                                title="Edit Dish"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem(item.id, item.name)}
                                className="p-2 bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl transition-all cursor-pointer border border-slate-200/40"
                                title="Delete Dish"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* EDIT MENU ITEM DIALOG MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setEditingItem(null)}
          />
          <form 
            onSubmit={handleEditSubmit}
            className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 relative z-10 shadow-2xl border border-slate-100 flex flex-col space-y-6 text-left animate-scale-up"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">Edit "{editingItem.name}"</h3>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Edit this item details on MySQL live database.</p>
              </div>
              <button 
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full border border-slate-200/50 cursor-pointer text-slate-400 hover:text-slate-600 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="p-4 bg-red-50 border border-red-100 text-red-800 rounded-xl text-xs font-semibold flex gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              
              {/* Edit Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="edit-name">Dish Name *</label>
                <input
                  type="text"
                  id="edit-name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
                />
              </div>

              {/* Edit Price */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="edit-price">Price ($) *</label>
                <input
                  type="text"
                  id="edit-price"
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
                />
              </div>

              {/* Edit Category */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="edit-category">Category *</label>
                <select
                  id="edit-category"
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all cursor-pointer"
                >
                  <option value="Pasta">Pasta</option>
                  <option value="Pizza">Pizza</option>
                  <option value="Burgers">Burgers</option>
                  <option value="Sushi">Sushi</option>
                  <option value="Noodles">Noodles</option>
                  <option value="Seafood">Seafood</option>
                  <option value="Salads">Salads</option>
                  <option value="Bowls">Bowls</option>
                  <option value="Dessert">Dessert</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Sides">Sides</option>
                  <option value="Drinks">Drinks</option>
                  <option value="Appetizers">Appetizers</option>
                </select>
              </div>

              {/* Edit Image URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="edit-image">Image URL</label>
                <input
                  type="text"
                  id="edit-image"
                  value={editForm.image}
                  onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
                />
              </div>
            </div>

            {/* Edit Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="edit-desc">Description</label>
              <textarea
                id="edit-desc"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows="2.5"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all resize-none"
              />
            </div>

            <div className="flex gap-4 pt-2 justify-end">
              <button 
                type="button" 
                onClick={() => setEditingItem(null)}
                className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition-all cursor-pointer active:scale-95"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={isEditing}
                className={`px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-black rounded-xl transition-all shadow shadow-orange-500/15 cursor-pointer active:scale-95 flex items-center gap-1.5 ${
                  isEditing ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {isEditing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
      
    </div>
  );
}
