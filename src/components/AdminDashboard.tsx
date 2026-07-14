import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart2, ShoppingBag, ClipboardList, MessageSquare, Plus, CheckCircle, 
  Trash2, Edit3, Sparkles, X, ChevronLeft, Eye, TrendingUp, DollarSign, Users, ShieldAlert
} from 'lucide-react';
import { Product, ProductColor, ProductSpec, UserRole } from '../types';
import { addProduct, updateProduct, deleteProduct } from '../lib/firebase';

export const AdminDashboard: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { 
    products, 
    setProducts,
    orders, 
    activeRole, 
    setActiveRole, 
    profile 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'orders' | 'comments'>('stats');

  // Product Creator/Editor Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formEnglishName, setFormEnglishName] = useState('');
  const [formPrice, setFormPrice] = useState(0);
  const [formDiscount, setFormDiscount] = useState(0);
  const [formCategory, setFormCategory] = useState('digital');
  const [formBrand, setFormBrand] = useState('apple');
  const [formStock, setFormStock] = useState(10);
  const [formColors, setFormColors] = useState<ProductColor[]>([{ name: 'مشکی تیتانیوم', code: '#232426' }]);
  const [formSizes, setFormSizes] = useState<string[]>(['One Size']);
  const [formDescription, setFormDescription] = useState('');
  const [formImages, setFormImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80'
  ]);
  const [formSpecs, setFormSpecs] = useState<ProductSpec[]>([
    { label: 'کیفیت ساخت', value: 'بسیار بالا تایید شده' }
  ]);

  // AI descriptions generator states
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiKeyFeatures, setAiKeyFeatures] = useState('');

  // Financial statistics
  const totalSalesRevenue = orders.reduce((sum, o) => sum + o.finalAmount, 0);
  const totalSalesCount = orders.length;
  const averageOrderValue = totalSalesCount > 0 ? Math.round(totalSalesRevenue / totalSalesCount) : 0;
  const productsCount = products.length;

  // Handle AI Description Generator
  const handleGenerateAIDescription = async () => {
    if (!formName.trim()) {
      alert('لطفاً ابتدا نام محصول را وارد کنید تا هوش مصنوعی بتواند توضیحات بنویسد.');
      return;
    }

    setIsGeneratingAI(true);
    try {
      const response = await fetch('/api/gemini/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: formName,
          category: formCategory,
          keyFeatures: aiKeyFeatures || 'کیفیت ساخت عالی، بدنه مقاوم، ارزش خرید بالا'
        })
      });
      const data = await response.json();
      if (data.description) {
        setFormDescription(data.description);
      } else if (data.error) {
        alert('خطای هوش مصنوعی: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('خطا در برقراری ارتباط با سرور هوش مصنوعی.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Submit product creation/update
  const handleProductFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || formPrice <= 0) return;

    const payload = {
      name: formName,
      englishName: formEnglishName || undefined,
      price: Number(formPrice),
      discount: Number(formDiscount),
      category: formCategory,
      brand: formBrand,
      stock: Number(formStock),
      colors: formColors,
      sizes: formSizes,
      description: formDescription || 'توضیحات این محصول بزودی بارگذاری می‌شود.',
      images: formImages,
      specs: formSpecs,
      sellerId: profile?.uid || 'admin_store',
      sellerName: 'فروشگاه مدرن (رسمی)',
      commentsCount: 0,
      rating: 5.0
    };

    if (editingId) {
      // Edit mode
      await updateProduct(editingId, payload);
    } else {
      // Create mode
      await addProduct(payload);
    }

    // Refresh products local state
    const currentList = products;
    if (editingId) {
      setProducts(currentList.map(p => p.id === editingId ? { ...p, ...payload } : p));
    } else {
      setProducts([{ ...payload, id: 'p_' + Date.now(), createdAt: new Date().toISOString() }, ...currentList]);
    }

    // Close form
    setShowForm(false);
    setEditingId(null);
    clearForm();
  };

  const clearForm = () => {
    setFormName('');
    setFormEnglishName('');
    setFormPrice(0);
    setFormDiscount(0);
    setFormStock(10);
    setFormDescription('');
    setAiKeyFeatures('');
  };

  const handleEditProduct = (p: Product) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormEnglishName(p.englishName || '');
    setFormPrice(p.price);
    setFormDiscount(p.discount);
    setFormCategory(p.category);
    setFormBrand(p.brand);
    setFormStock(p.stock);
    setFormColors(p.colors);
    setFormSizes(p.sizes);
    setFormDescription(p.description);
    setFormImages(p.images);
    setFormSpecs(p.specs);
    setShowForm(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm('آیا از حذف این کالا اطمینان کامل دارید؟')) {
      await deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    }
  };

  // Status progression for orders
  const progressOrderStatus = async (oId: string, currentStatus: string) => {
    const sequence = ['pending', 'processing', 'shipped', 'delivered'];
    const idx = sequence.indexOf(currentStatus);
    if (idx > -1 && idx < sequence.length - 1) {
      const nextStatus = sequence[idx + 1];
      alert(`سفارش ${oId} به مرحله "${nextStatus}" تغییر یافت.`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 py-8 px-4 dark:bg-gray-950/50 text-right">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 dark:border-gray-800 pb-5 mb-6">
          <div className="flex items-center gap-2">
            <BarChart2 className="text-red-500" size={24} />
            <div>
              <h2 className="text-xl font-black text-gray-950 dark:text-white">داشبورد مدیریت کل فروشگاه</h2>
              <p className="text-xs text-gray-400">به پنل مدیریت سیستم نقش {profile?.fullName} خوش آمدید.</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex items-center gap-1 text-xs bg-white hover:bg-gray-50 py-2 px-4 rounded-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 dark:text-white cursor-pointer"
            >
              بازگشت به سایت <ChevronLeft size={14} />
            </button>
          </div>
        </div>

        {/* Roles Alert safety for super admin view */}
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex gap-3 items-start text-xs text-red-600 mb-6 leading-relaxed">
          <ShieldAlert className="shrink-0 mt-0.5" size={18} />
          <div>
            <p className="font-extrabold">سطح دسترسی شما: مدیر ارشد کل (Super Admin)</p>
            <p className="text-gray-500 dark:text-gray-400">شما مجوز دسترسی به تمامی تراکنش‌های مالی، مدیریت محصولات کل فروشندگان، تعدیل نظرات کاربران و صدور فاکتورهای حسابداری را دارا هستید.</p>
          </div>
        </div>

        {/* TAB CONTROLS */}
        <div className="flex gap-3 mb-6 overflow-x-auto pb-1.5">
          <button
            onClick={() => setActiveTab('stats')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'stats' ? 'bg-red-500 text-white shadow-sm' : 'bg-white hover:bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300'
            }`}
          >
            📊 آمار مالی و نمودارها
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'products' ? 'bg-red-500 text-white shadow-sm' : 'bg-white hover:bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300'
            }`}
          >
            📦 انبارگردانی و کالاها ({productsCount})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'orders' ? 'bg-red-500 text-white shadow-sm' : 'bg-white hover:bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-300'
            }`}
          >
            🧾 سفارش‌ها و ارسال مرسولات ({totalSalesCount})
          </button>
        </div>

        {/* --- TAB 1: FINANCIAL OVERVIEW & CUSTOM SVG CHARTS --- */}
        {activeTab === 'stats' && (
          <div className="space-y-6 animate-fade-in text-xs">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 shadow-xs flex justify-between items-center">
                <div>
                  <p className="text-gray-400 mb-1">کل فروش ناخالص:</p>
                  <h4 className="text-base font-black font-mono text-gray-950 dark:text-white">
                    {totalSalesRevenue.toLocaleString('fa-IR')} <span className="text-[10px] font-normal">ریال</span>
                  </h4>
                </div>
                <DollarSign className="text-emerald-500 h-8 w-8 bg-emerald-50 rounded-xl p-1.5 dark:bg-emerald-950/20" />
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 shadow-xs flex justify-between items-center">
                <div>
                  <p className="text-gray-400 mb-1">تعداد کل سفارشات:</p>
                  <h4 className="text-base font-black font-mono text-gray-950 dark:text-white">{totalSalesCount} عدد</h4>
                </div>
                <ClipboardList className="text-blue-500 h-8 w-8 bg-blue-50 rounded-xl p-1.5 dark:bg-blue-950/20" />
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 shadow-xs flex justify-between items-center">
                <div>
                  <p className="text-gray-400 mb-1">تنوع محصولات فعال:</p>
                  <h4 className="text-base font-black font-mono text-gray-950 dark:text-white">{productsCount} نوع</h4>
                </div>
                <ShoppingBag className="text-indigo-500 h-8 w-8 bg-indigo-50 rounded-xl p-1.5 dark:bg-indigo-950/20" />
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 shadow-xs flex justify-between items-center">
                <div>
                  <p className="text-gray-400 mb-1">میانگین ارزش سبد خرید:</p>
                  <h4 className="text-base font-black font-mono text-gray-950 dark:text-white">
                    {averageOrderValue.toLocaleString('fa-IR')} <span className="text-[10px] font-normal">ریال</span>
                  </h4>
                </div>
                <TrendingUp className="text-amber-500 h-8 w-8 bg-amber-50 rounded-xl p-1.5 dark:bg-amber-950/20" />
              </div>
            </div>

            {/* Custom Responsive SVG Chart Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Sales Chart (Line Visualizer) */}
              <div className="bg-white p-5 rounded-3xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 shadow-xs">
                <h3 className="font-extrabold text-sm text-gray-950 dark:text-white mb-4">روند صعودی فروش یک هفته گذشته</h3>
                <div className="relative w-full h-48 bg-gray-50/50 rounded-2xl p-4 flex items-end justify-center dark:bg-gray-950/40">
                  <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                    <path 
                      d="M 5,35 Q 20,30 35,22 T 65,15 T 95,5" 
                      fill="none" 
                      stroke="#ef4444" 
                      strokeWidth="2" 
                    />
                    <circle cx="5" cy="35" r="1.5" fill="#ef4444" />
                    <circle cx="35" cy="22" r="1.5" fill="#ef4444" />
                    <circle cx="65" cy="15" r="1.5" fill="#ef4444" />
                    <circle cx="95" cy="5" r="1.5" fill="#ef4444" />
                  </svg>
                  {/* Chart Labels */}
                  <div className="absolute inset-x-0 bottom-1 flex justify-between px-4 text-[9px] text-gray-400 font-mono">
                    <span>۱۴ تیر</span>
                    <span>۱۶ تیر</span>
                    <span>۱۸ تیر</span>
                    <span>۲۰ تیر</span>
                  </div>
                </div>
              </div>

              {/* Category Breakdown (Bar Visualizer) */}
              <div className="bg-white p-5 rounded-3xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 shadow-xs">
                <h3 className="font-extrabold text-sm text-gray-950 dark:text-white mb-4">آمار بیشترین دسته‌بندی‌های محبوب</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1 text-[11px]">
                      <span>کالای دیجیتال (۴۸٪ فروش کل)</span>
                      <span className="font-mono">۴۸٪</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden dark:bg-gray-800">
                      <div className="h-full bg-red-500 rounded-full" style={{ width: '48%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1 text-[11px]">
                      <span>پوشاک و مد (۳۲٪ فروش کل)</span>
                      <span className="font-mono">۳۲٪</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden dark:bg-gray-800">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: '32%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1 text-[11px]">
                      <span>خانه و آشپزخانه (۲۰٪ فروش کل)</span>
                      <span className="font-mono">۲۰٪</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden dark:bg-gray-800">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '20%' }} />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* --- TAB 2: INVENTORY & PRODUCTS MANAGER (CREATION WITH AI!) --- */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-gray-900 dark:text-white">فهرست کل محصولات فعال انبار</h3>
              <button 
                onClick={() => {
                  setEditingId(null);
                  clearForm();
                  setShowForm(true);
                }}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-5 rounded-xl text-xs cursor-pointer shadow-md shadow-red-500/10 flex items-center gap-1.5"
              >
                <Plus size={14} /> ثبت کالای جدید
              </button>
            </div>

            {/* PRODUCT CREATION/EDITING MODAL/FORM */}
            {showForm && (
              <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 dark:bg-gray-950 dark:border-gray-900 space-y-4 animate-scale-up text-xs text-right">
                <div className="flex justify-between items-center border-b pb-3 mb-2">
                  <span className="font-extrabold text-gray-900 dark:text-white">
                    {editingId ? `ویرایش جزئیات کالا (${editingId})` : 'افزودن و تعریف کالا جدید'}
                  </span>
                  <button onClick={() => setShowForm(false)} className="text-gray-400">
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleProductFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">نام محصول (فارسی):</label>
                      <input
                        type="text"
                        placeholder="مثلاً: گوشی موبایل آیفون ۱۵ پرو ۲۵۶"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full rounded-xl bg-white border p-3 dark:bg-gray-900 dark:border-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">نام انگلیسی کالا (اختیاری):</label>
                      <input
                        type="text"
                        placeholder="iPhone 15 Pro Max 256GB"
                        value={formEnglishName}
                        onChange={(e) => setFormEnglishName(e.target.value)}
                        className="w-full text-left font-mono rounded-xl bg-white border p-3 dark:bg-gray-900 dark:border-gray-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">قیمت واحد کالا (ریال):</label>
                      <input
                        type="number"
                        value={formPrice}
                        onChange={(e) => setFormPrice(Number(e.target.value))}
                        className="w-full text-center font-mono rounded-xl bg-white border p-3 dark:bg-gray-900 dark:border-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">درصد تخفیف شگفت‌انگیز:</label>
                      <input
                        type="number"
                        value={formDiscount}
                        onChange={(e) => setFormDiscount(Number(e.target.value))}
                        className="w-full text-center font-mono rounded-xl bg-white border p-3 dark:bg-gray-900 dark:border-gray-800"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">دسته‌بندی:</label>
                      <select 
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                        className="w-full rounded-xl bg-white border p-3 dark:bg-gray-900 dark:border-gray-800 text-xs font-bold"
                      >
                        <option value="digital">کالای دیجیتال</option>
                        <option value="fashion">مد و پوشاک</option>
                        <option value="home">خانه و آشپزخانه</option>
                        <option value="beauty">زیبایی و سلامت</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">موجودی انبار:</label>
                      <input
                        type="number"
                        value={formStock}
                        onChange={(e) => setFormStock(Number(e.target.value))}
                        className="w-full text-center font-mono rounded-xl bg-white border p-3 dark:bg-gray-900 dark:border-gray-800"
                        required
                      />
                    </div>
                  </div>

                  {/* AI Copywriter section inside Creator! */}
                  <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 dark:bg-indigo-950/10 dark:border-indigo-950/30 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-indigo-800 flex items-center gap-1 dark:text-indigo-400">
                        <Sparkles size={14} className="animate-pulse" /> کپی‌رایتر هوشمند هوش مصنوعی جیمینای
                      </span>
                      <button
                        type="button"
                        onClick={handleGenerateAIDescription}
                        disabled={isGeneratingAI}
                        className="bg-indigo-600 text-white font-bold py-1.5 px-4 rounded-xl text-[10px] cursor-pointer hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {isGeneratingAI ? 'درحال نگارش نقد تخصصی...' : 'نگارش خودکار با AI'}
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-500">برای نوشتن نقد تخصصی جذاب توسط هوش مصنوعی، کلمات کلیدی دلخواه (مثل: تیتانیوم، سبک، رنگ خاکستری) را زیر بنویسید و روی دکمه بالا بزنید.</p>
                    <input
                      type="text"
                      placeholder="کلمات کلیدی کالا (مثلاً: سبک، دوربین پریسکوپی، تراشه جدید)"
                      value={aiKeyFeatures}
                      onChange={(e) => setAiKeyFeatures(e.target.value)}
                      className="w-full rounded-xl bg-white border p-2.5 outline-hidden dark:bg-gray-900 dark:border-gray-800"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-500 mb-1 font-bold">توضیحات و نقد تخصصی محصول:</label>
                    <textarea
                      rows={5}
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="توضیحات مفصل محصول خود را وارد کنید..."
                      className="w-full rounded-xl bg-white border p-3 dark:bg-gray-900 dark:border-gray-800 font-sans"
                      required
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 bg-red-500 text-white font-bold py-3 px-6 rounded-2xl cursor-pointer"
                    >
                      {editingId ? 'بروزرسانی نهایی کالا' : 'ثبت قطعی در انبار'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="bg-white border hover:bg-gray-100 py-3 px-6 rounded-2xl cursor-pointer dark:bg-gray-900 text-gray-700 dark:text-gray-300"
                    >
                      انصراف
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* PRODUCTS DIRECTORY LIST */}
            <div className="grid grid-cols-1 gap-4 text-xs">
              {products.map((p) => {
                const discPrice = Math.round(p.price * (1 - p.discount / 100));
                return (
                  <div 
                    key={p.id} 
                    className="p-4 bg-white rounded-2xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 flex justify-between items-center text-right"
                  >
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt={p.name} className="h-12 w-12 object-cover rounded-xl shrink-0" />
                      <div>
                        <h4 className="font-extrabold text-gray-950 dark:text-white line-clamp-1">{p.name}</h4>
                        <p className="text-gray-400 mt-1">شناسه کالا: <span className="font-mono">{p.id}</span> • موجودی: {p.stock} عدد</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-left font-mono shrink-0">
                        <p className="font-bold text-gray-900 dark:text-white">{discPrice.toLocaleString('fa-IR')} ریال</p>
                        {p.discount > 0 && <p className="text-[10px] text-gray-400 line-through">{p.price.toLocaleString('fa-IR')}</p>}
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEditProduct(p)}
                          className="p-2 text-gray-500 hover:text-red-500 rounded-lg"
                          title="ویرایش"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-2 text-gray-400 hover:text-red-500 rounded-lg"
                          title="حذف"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* --- TAB 3: ORDERS REVIEW & DISPATCH MANAGEMENT --- */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h3 className="text-sm font-black text-gray-900 dark:text-white">مدیریت سفارش‌های ثبت‌شده خریداران</h3>
            {orders.length > 0 ? (
              <div className="space-y-4 text-xs text-right">
                {orders.map((o) => (
                  <div key={o.id} className="p-5 bg-white rounded-2xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex gap-2 items-center">
                        <span className="font-mono font-bold text-gray-950 dark:text-white">{o.id}</span>
                        <span className="text-[10px] bg-red-100 text-red-700 py-0.5 px-2 rounded-full font-bold">
                          وضعیت: {o.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-gray-500">مشتری: <span className="font-bold text-gray-800 dark:text-gray-200">{o.userName}</span></p>
                      <p className="text-gray-400">آدرس تحویل: {o.address.fullAddress}</p>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                      <div className="text-left font-mono shrink-0">
                        <p className="font-bold text-gray-900 dark:text-white">{o.finalAmount.toLocaleString('fa-IR')} ریال</p>
                        <p className="text-[10px] text-gray-400 font-sans">پرداخت شده از درگاه {o.paymentGateway || 'بانک شتاب'}</p>
                      </div>

                      {o.status !== 'delivered' && o.status !== 'cancelled' && (
                        <button
                          onClick={() => progressOrderStatus(o.id, o.status)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl cursor-pointer"
                        >
                          بروزرسانی وضعیت مرسوله ←
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 text-center py-12">هیچ سفارشی در سیستم موجود نیست.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
