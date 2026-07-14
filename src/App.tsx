import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { HeroSlider } from './components/HeroSlider';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartModal } from './components/CartModal';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Smartphone, Shirt, Home as HomeIcon, Sparkles, Filter } from 'lucide-react';

function StoreMain() {
  const { products, selectedProductId, setSelectedProductId, activeRole, isLoading } = useApp();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'store' | 'dashboard'>('store');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center dark:bg-gray-950 text-right">
        <div className="h-10 w-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-bold text-gray-500 dark:text-gray-400">در حال بارگذاری فروشگاه مدرن...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/30 text-right dark:bg-gray-950 transition-colors pb-12">
      <Header 
        onOpenCart={() => setIsCartOpen(true)}
        onOpenDashboard={() => setCurrentView('dashboard')}
      />

      {currentView === 'store' ? (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {/* Main Hero Promotion Section */}
          <HeroSlider onSelectProduct={(id) => setSelectedProductId(id)} />

          {/* Quick Category Filters Section */}
          <div className="mb-8 border-b border-gray-100 dark:border-gray-800 pb-5">
            <h3 className="text-sm font-black text-gray-900 dark:text-white mb-4 flex items-center gap-1.5">
              <Filter size={16} className="text-red-500" /> دسته‌بندی‌های پیشنهادی فروشگاه
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-1.5">
              {[
                { id: 'all', label: 'همه گروه‌ها', icon: Sparkles, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' },
                { id: 'digital', label: 'کالای دیجیتال', icon: Smartphone, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/20' },
                { id: 'fashion', label: 'مد و پوشاک', icon: Shirt, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' },
                { id: 'home', label: 'خانه و آشپزخانه', icon: HomeIcon, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' }
              ].map((cat) => {
                const IconComp = cat.icon;
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      isSelected 
                        ? 'bg-red-500 text-white shadow-md shadow-red-500/10' 
                        : 'bg-white border hover:bg-gray-50 text-gray-700 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300'
                    }`}
                  >
                    <IconComp size={15} className={isSelected ? 'text-white' : cat.color.split(' ')[0]} />
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Grid Products catalog */}
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-sm font-black text-gray-950 dark:text-white">جدیدترین محصولات شگفت‌انگیز فروشگاه</h2>
            <span className="text-[10px] text-gray-400">تعداد کالا: {filteredProducts.length} عدد</span>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 dark:bg-gray-900/40 dark:border-gray-800/60 flex flex-col items-center gap-3">
              <p className="text-xs text-gray-400">هیچ کالایی در این دسته‌بندی موجود نیست.</p>
            </div>
          )}
        </main>
      ) : (
        /* ACCOUNT / DASHBOARD ROUTING */
        <div className="animate-fade-in">
          {activeRole === 'Admin' || activeRole === 'Super Admin' ? (
            <AdminDashboard onClose={() => setCurrentView('store')} />
          ) : (
            <UserDashboard onClose={() => setCurrentView('store')} />
          )}
        </div>
      )}

      {/* Product detail overlay */}
      {selectedProductId !== null && <ProductDetailModal />}

      {/* Cart side panel overlay */}
      {isCartOpen && <CartModal onClose={() => setIsCartOpen(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <StoreMain />
    </AppProvider>
  );
}
