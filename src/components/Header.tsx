import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, 
  ShoppingCart, 
  User, 
  Moon, 
  Sun, 
  Bell, 
  Heart, 
  HelpCircle, 
  LogOut,
  ChevronDown,
  ChevronLeft,
  Trash2,
  CheckCircle,
  Menu,
  X
} from 'lucide-react';
import { UserRole } from '../types';

export const Header: React.FC<{ 
  onOpenCart: () => void;
  onOpenDashboard: () => void;
}> = ({ onOpenCart, onOpenDashboard }) => {
  const { 
    theme, 
    toggleTheme, 
    cart, 
    wishlist, 
    profile, 
    activeRole, 
    setActiveRole, 
    products, 
    setSelectedProductId,
    notifications,
    markNotificationRead,
    mockLogin
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load search history from local storage
  useEffect(() => {
    const hist = localStorage.getItem('store_search_history');
    if (hist) setSearchHistory(JSON.parse(hist));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Add to history
    const updated = [searchQuery.trim(), ...searchHistory.filter(h => h !== searchQuery.trim())].slice(0, 5);
    setSearchHistory(updated);
    localStorage.setItem('store_search_history', JSON.stringify(updated));
    setShowSearchSuggestions(false);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('store_search_history');
  };

  // Find matching products for autocomplete
  const suggestions = searchQuery.trim() 
    ? products.filter(p => p.name.includes(searchQuery) || p.englishName?.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const unreadNotifs = notifications.filter(n => !n.read);

  const roles: { key: UserRole; label: string; color: string }[] = [
    { key: 'Customer', label: 'خریدار دمو', color: 'bg-emerald-500' },
    { key: 'Seller', label: 'فروشنده', color: 'bg-amber-500' },
    { key: 'Support', label: 'پشتیبان انسانی', color: 'bg-blue-500' },
    { key: 'Admin', label: 'مدیر فروشگاه', color: 'bg-violet-500' },
    { key: 'Super Admin', label: 'مدیر ارشد کل', color: 'bg-rose-500' }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white shadow-xs transition-colors dark:border-gray-800 dark:bg-gray-950">
      {/* Dynamic Simulation Banner */}
      <div className="bg-linear-to-r from-indigo-600 to-violet-700 py-1.5 px-4 text-center text-xs font-medium text-white shadow-inner flex flex-wrap gap-2 items-center justify-center">
        <span>⚡ نقش شبیه‌سازی فعلی شما: <strong className="underline decoration-wavy font-bold">{roles.find(r => r.key === activeRole)?.label}</strong></span>
        <div className="flex gap-1 items-center">
          <span className="opacity-80">تغییر سریع نقش برای تست تمام بخش‌ها:</span>
          <div className="flex gap-1">
            {roles.map(r => (
              <button
                key={r.key}
                onClick={() => {
                  mockLogin(r.key);
                  setShowRoleDropdown(false);
                }}
                className={`px-2 py-0.5 rounded text-[10px] transition-all hover:scale-105 cursor-pointer ${
                  activeRole === r.key 
                    ? 'bg-white text-indigo-900 font-bold ring-2 ring-indigo-300' 
                    : 'bg-indigo-500/30 text-indigo-100 hover:bg-indigo-500/50'
                }`}
              >
                {r.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white md:hidden"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setSelectedProductId(null)}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-tr from-red-500 to-rose-600 text-white font-extrabold shadow-md shadow-rose-500/20">
                مـ
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-black tracking-tight text-gray-950 dark:text-white">فروشگاه مدرن</h1>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-mono tracking-widest">PRODUCTION READY</p>
              </div>
            </div>
          </div>

          {/* Smart Search Bar */}
          <div className="relative flex-1 max-w-lg hidden md:block">
            <form onSubmit={handleSearchSubmit}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="جستجوی هوشمند کالا، برند یا دسته‌بندی..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchSuggestions(true);
                  }}
                  onFocus={() => setShowSearchSuggestions(true)}
                  className="w-full rounded-xl bg-gray-50 py-2.5 pr-11 pl-4 text-sm text-gray-900 outline-hidden border border-gray-100 focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-100 transition-all dark:bg-gray-900 dark:border-gray-800 dark:text-white dark:focus:border-red-500 dark:focus:bg-gray-950 dark:focus:ring-red-950/20"
                />
                <Search size={18} className="absolute top-3 right-4 text-gray-400 dark:text-gray-500" />
              </div>
            </form>

            {/* Search autocomplete & suggestion dropdown */}
            {showSearchSuggestions && (searchQuery.trim() !== '' || searchHistory.length > 0) && (
              <div className="absolute top-full mt-2 left-0 right-0 z-50 rounded-2xl bg-white p-4 shadow-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-gray-400 dark:text-gray-500">تاریخچه جستجوهای اخیر</span>
                  {searchHistory.length > 0 && (
                    <button 
                      onClick={clearHistory}
                      className="text-[10px] text-red-500 hover:underline flex items-center gap-1"
                    >
                      <Trash2 size={10} /> پاک کردن تاریخچه
                    </button>
                  )}
                </div>

                {searchHistory.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {searchHistory.map((hist, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setSearchQuery(hist);
                          setShowSearchSuggestions(false);
                        }}
                        className="text-xs bg-gray-50 hover:bg-gray-100 py-1.5 px-3 rounded-lg text-gray-600 transition-colors dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                      >
                        {hist}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">هیچ مورد اخیر یافت نشد.</p>
                )}

                {searchQuery.trim() !== '' && (
                  <div>
                    <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 border-t border-gray-50 dark:border-gray-800 pt-3 mb-2">محصولات پیشنهادی</h3>
                    {suggestions.length > 0 ? (
                      <div className="space-y-1.5 max-h-60 overflow-y-auto">
                        {suggestions.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => {
                              setSelectedProductId(p.id);
                              setShowSearchSuggestions(false);
                              setSearchQuery('');
                            }}
                            className="flex items-center gap-3 p-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer transition-colors"
                          >
                            <img src={p.images[0]} alt={p.name} className="h-9 w-9 object-cover rounded-md" />
                            <div className="text-right">
                              <p className="text-xs font-bold text-gray-800 dark:text-gray-100 line-clamp-1">{p.name}</p>
                              <p className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">{p.englishName}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 dark:text-gray-500 py-2">کالایی مطابق با جستجوی شما پیدا نشد.</p>
                    )}
                  </div>
                )}
                
                <div className="mt-2 border-t border-gray-50 dark:border-gray-800 pt-2 flex justify-end">
                  <button 
                    onClick={() => setShowSearchSuggestions(false)}
                    className="text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-white"
                  >
                    بستن پنجره جستجو
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 sm:gap-4">
            
            {/* Dark Mode Switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-500 hover:text-gray-900 rounded-xl hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-900 transition-colors cursor-pointer"
              title={theme === 'light' ? 'حالت تیره' : 'حالت روشن'}
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifDropdown(!showNotifDropdown);
                  setShowRoleDropdown(false);
                }}
                className="p-2 text-gray-500 hover:text-gray-900 rounded-xl hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-900 transition-colors relative cursor-pointer"
              >
                <Bell size={20} />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-950">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-white p-4 shadow-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 z-50">
                  <div className="flex items-center justify-between border-b border-gray-50 dark:border-gray-800 pb-2 mb-2">
                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">اعلان‌های دریافتی</span>
                    {unreadNotifs.length > 0 && (
                      <span className="text-[10px] bg-red-100 text-red-600 py-0.5 px-2 rounded-full dark:bg-red-950/40 dark:text-red-400">
                        {unreadNotifs.length} خوانده نشده
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <div 
                          key={n.id} 
                          className={`p-2.5 rounded-lg border text-right transition-colors ${
                            n.read 
                              ? 'bg-white border-gray-50 text-gray-500 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-400' 
                              : 'bg-rose-50/50 border-rose-100 text-gray-800 dark:bg-rose-950/10 dark:border-rose-950/30 dark:text-gray-200'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="text-xs font-bold line-clamp-1">{n.title}</h4>
                            {!n.read && (
                              <button 
                                onClick={() => markNotificationRead(n.id)}
                                className="text-[10px] text-red-500 hover:underline shrink-0"
                              >
                                تایید خواندن
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] leading-relaxed line-clamp-2">{n.message}</p>
                          <span className="text-[9px] text-gray-400 dark:text-gray-500 block mt-1">{n.date}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6">
                        <CheckCircle size={28} className="mx-auto text-gray-300 dark:text-gray-600 mb-1.5" />
                        <p className="text-xs text-gray-400 dark:text-gray-500">هیچ اعلانی ندارید.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="p-2 text-gray-500 hover:text-gray-900 rounded-xl hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-900 transition-colors relative cursor-pointer"
            >
              <ShoppingCart size={20} />
              {cart.length > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-950">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>

            {/* Separation line */}
            <span className="h-6 w-px bg-gray-100 dark:bg-gray-800" />

            {/* Profile trigger */}
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenDashboard}
                className="flex items-center gap-2 py-1.5 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-all dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 border border-gray-100 dark:border-gray-800 cursor-pointer text-xs font-bold"
              >
                <User size={16} className="text-gray-500 dark:text-gray-400" />
                <span className="hidden sm:inline-block max-w-[100px] truncate">
                  {profile ? profile.fullName : 'پروفایل دمو'}
                </span>
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* Mobile search input */}
      <div className="px-4 pb-3 md:hidden">
        <form onSubmit={handleSearchSubmit}>
          <div className="relative">
            <input
              type="text"
              placeholder="جستجو کالا یا برند..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchSuggestions(true);
              }}
              onFocus={() => setShowSearchSuggestions(true)}
              className="w-full rounded-xl bg-gray-50 py-2 px-10 text-xs text-gray-900 outline-hidden border border-gray-100 focus:bg-white dark:bg-gray-900 dark:border-gray-800 dark:text-white"
            />
            <Search size={14} className="absolute top-2.5 right-3.5 text-gray-400" />
          </div>
        </form>
      </div>

      {/* Mobile Menu Backdrop & drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/40 backdrop-blur-xs">
          <div className="w-64 bg-white p-5 dark:bg-gray-950 flex flex-col justify-between animate-fade-in text-right">
            <div>
              <div className="flex justify-between items-center mb-6">
                <span className="text-sm font-black text-gray-800 dark:text-white">منوی اصلی</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-gray-400">
                  <X size={20} />
                </button>
              </div>

              <nav className="space-y-4">
                <button 
                  onClick={() => { setMobileMenuOpen(false); setSelectedProductId(null); }}
                  className="flex items-center gap-3 text-sm font-medium text-gray-600 hover:text-red-500 dark:text-gray-300 w-full"
                >
                  <ChevronLeft size={16} /> صفحه اصلی فروشگاه
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); onOpenDashboard(); }}
                  className="flex items-center gap-3 text-sm font-medium text-gray-600 hover:text-red-500 dark:text-gray-300 w-full"
                >
                  <ChevronLeft size={16} /> حساب کاربری من
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); onOpenCart(); }}
                  className="flex items-center gap-3 text-sm font-medium text-gray-600 hover:text-red-500 dark:text-gray-300 w-full"
                >
                  <ChevronLeft size={16} /> سبد خرید ({cart.length})
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); toggleTheme(); }}
                  className="flex items-center gap-3 text-sm font-medium text-gray-600 hover:text-red-500 dark:text-gray-300 w-full"
                >
                  <ChevronLeft size={16} /> {theme === 'light' ? 'فعالسازی حالت تیره' : 'فعالسازی حالت روشن'}
                </button>
              </nav>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
              <p className="text-[10px] text-gray-400 dark:text-gray-500 font-mono text-center">FARIBA ONLINE STORE v2.5</p>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}
    </header>
  );
};
