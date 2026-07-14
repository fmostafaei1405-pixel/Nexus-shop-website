import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, ShoppingCart, Trash2, Tag, Percent, MapPin, CreditCard, Shield, Truck, 
  ChevronLeft, Plus, Minus, CheckCircle, AlertTriangle, Wallet
} from 'lucide-react';
import { ProductColor } from '../types';

export const CartModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { 
    cart, 
    updateCartQty, 
    removeFromCart, 
    appliedCoupon, 
    applyCouponCode, 
    addresses, 
    addAddress,
    submitOrder,
    walletBalance,
    profile
  } = useApp();

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState(false);
  const [step, setStep] = useState<'cart' | 'checkout' | 'gateway' | 'success'>('cart');
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || '');
  const [paymentGateway, setPaymentGateway] = useState<'gateway' | 'wallet'>('gateway');
  
  // New address states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddrTitle, setNewAddrTitle] = useState('');
  const [newAddrReceiver, setNewAddrReceiver] = useState('');
  const [newAddrPhone, setNewAddrPhone] = useState('');
  const [newAddrProvince, setNewAddrProvince] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrPostal, setNewAddrPostal] = useState('');
  const [newAddrFull, setNewAddrFull] = useState('');

  // Gateway form states
  const [cardNumber, setCardNumber] = useState('');
  const [cardPin, setCardPin] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [latestOrderCode, setLatestOrderCode] = useState('');
  const [latestOrderTracking, setLatestOrderTracking] = useState('');
  const [paymentError, setPaymentError] = useState('');

  // Financial calculations
  const subtotal = cart.reduce((acc, item) => acc + (item.price * (1 - item.discount / 100)) * item.quantity, 0);
  const discountAmount = appliedCoupon ? subtotal * (appliedCoupon.percent / 100) : 0;
  const shippingFee = subtotal > 5000000 ? 0 : 450000; // رایگان بالای ۵ میلیون ریال
  const tax = Math.round((subtotal - discountAmount) * 0.09); // ۹٪ ارزش افزوده
  const finalAmount = Math.round(subtotal - discountAmount + shippingFee + tax);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess(false);
    if (!couponCode.trim()) return;

    const valid = applyCouponCode(couponCode);
    if (valid) {
      setCouponSuccess(true);
    } else {
      setCouponError('کد تخفیف معتبر نیست. کدهای معتبر دمو: WELCOME, MODERN405');
    }
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrTitle || !newAddrReceiver || !newAddrPhone || !newAddrFull) return;

    addAddress({
      title: newAddrTitle,
      receiverName: newAddrReceiver,
      receiverPhone: newAddrPhone,
      province: newAddrProvince || 'تهران',
      city: newAddrCity || 'تهران',
      postalCode: newAddrPostal || '1111111111',
      fullAddress: newAddrFull
    });

    setShowAddressForm(false);
    // Clear forms
    setNewAddrTitle('');
    setNewAddrReceiver('');
    setNewAddrPhone('');
    setNewAddrProvince('');
    setNewAddrCity('');
    setNewAddrPostal('');
    setNewAddrFull('');
  };

  // Trigger address selection default
  React.useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      setSelectedAddressId(addresses[0].id);
    }
  }, [addresses, selectedAddressId]);

  const handleProceedToPayment = () => {
    if (addresses.length === 0) {
      alert('لطفاً ابتدا حداقل یک آدرس تحویل به پروفایل خود اضافه کنید.');
      return;
    }
    if (paymentGateway === 'wallet') {
      // Direct payment via wallet
      handlePayWithWallet();
    } else {
      setStep('gateway');
    }
  };

  const handlePayWithWallet = async () => {
    setIsPaying(true);
    setPaymentError('');
    try {
      const order = await submitOrder(selectedAddressId, 'wallet');
      if (order) {
        setLatestOrderCode(order.id);
        setLatestOrderTracking(order.trackingCode || '');
        setStep('success');
      }
    } catch (err: any) {
      setPaymentError(err.message || 'خطا در پرداخت');
    } finally {
      setIsPaying(false);
    }
  };

  const handleGatewayPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.length < 16) {
      setPaymentError('کارت شماره معتبر نیست (باید ۱۶ رقم باشد)');
      return;
    }
    if (!cardPin || !cardCVV) {
      setPaymentError('رمز دوم یا CVV2 معتبر نیست');
      return;
    }

    setIsPaying(true);
    setPaymentError('');

    // Simulate bank transaction latency
    setTimeout(async () => {
      try {
        const order = await submitOrder(selectedAddressId, 'zarinpal_mock');
        if (order) {
          setLatestOrderCode(order.id);
          setLatestOrderTracking(order.trackingCode || '');
          setStep('success');
        }
      } catch (err: any) {
        setPaymentError(err.message || 'خطا در ثبت فاکتور نهایی');
      } finally {
        setIsPaying(false);
      }
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 md:p-6 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl dark:bg-gray-950 text-right animate-scale-up max-h-[92vh] overflow-y-auto flex flex-col justify-between">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-gray-800 mb-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="text-red-500" size={20} />
            <span className="text-sm font-black text-gray-950 dark:text-white">
              {step === 'cart' && 'سبد خرید شما'}
              {step === 'checkout' && 'انتخاب آدرس و شیوه پرداخت'}
              {step === 'gateway' && 'درگاه امن پرداخت بانکی (شبیه‌ساز)'}
              {step === 'success' && 'سفارش با موفقیت ثبت شد'}
            </span>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full bg-gray-50 dark:bg-gray-900 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* STEP 1: CART VIEW */}
        {step === 'cart' && (
          <div className="flex flex-col gap-4 flex-1">
            {cart.length > 0 ? (
              <>
                {/* Cart Items List */}
                <div className="space-y-3 max-h-72 overflow-y-auto">
                  {cart.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-center gap-3 p-3 bg-gray-50/50 dark:bg-gray-900/40 rounded-2xl border border-gray-50 dark:border-gray-900/50"
                    >
                      <img src={item.productImage} alt={item.productName} className="h-14 w-14 object-cover rounded-xl" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black text-gray-900 dark:text-white truncate">{item.productName}</h4>
                        <div className="flex flex-wrap gap-2 text-[10px] text-gray-400 mt-1">
                          {item.color && (
                            <span className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-full border dark:bg-gray-800">
                              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color.code }} />
                              {item.color.name}
                            </span>
                          )}
                          {item.size && (
                            <span className="bg-white px-2 py-0.5 rounded-full border dark:bg-gray-800">{item.size}</span>
                          )}
                          <span>گارانتی اصالت دیجی کالا</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Quantity edits */}
                        <div className="flex items-center rounded-xl bg-white border dark:bg-gray-950 dark:border-gray-800">
                          <button 
                            onClick={() => updateCartQty(item.productId, item.quantity - 1, item.color?.name, item.size)}
                            className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-2 text-xs font-black text-gray-800 dark:text-white">{item.quantity}</span>
                          <button 
                            onClick={() => updateCartQty(item.productId, item.quantity + 1, item.color?.name, item.size)}
                            className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-left font-mono shrink-0 w-24">
                          <p className="text-xs font-black text-gray-950 dark:text-white">
                            {(item.price * (1 - item.discount / 100) * item.quantity).toLocaleString('fa-IR')} <span className="text-[9px]">ریال</span>
                          </p>
                          {item.discount > 0 && (
                            <p className="text-[10px] text-gray-400 line-through">
                              {(item.price * item.quantity).toLocaleString('fa-IR')}
                            </p>
                          )}
                        </div>

                        {/* Trash */}
                        <button 
                          onClick={() => removeFromCart(item.productId, item.color?.name, item.size)}
                          className="p-2 text-gray-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon entry */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2 items-center bg-gray-50 p-2.5 rounded-2xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                  <Tag size={16} className="text-red-500" />
                  <input
                    type="text"
                    placeholder="کد تخفیف دارید؟ مثلاً: WELCOME یا MODERN405"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 bg-transparent border-0 outline-hidden text-xs text-gray-800 dark:text-white"
                  />
                  <button type="submit" className="bg-red-500 hover:bg-red-600 text-white font-bold py-1.5 px-4 rounded-xl text-xs cursor-pointer">
                    اعمال کد
                  </button>
                </form>

                {couponError && <p className="text-[10px] text-red-500">{couponError}</p>}
                {couponSuccess && <p className="text-[10px] text-emerald-500">کد تخفیف {appliedCoupon?.percent}% با موفقیت اعمال شد!</p>}

                {/* Financial overview */}
                <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100 dark:bg-gray-900/40 dark:border-gray-900 space-y-2 mt-2">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>جمع کل کالاها:</span>
                    <span>{subtotal.toLocaleString('fa-IR')} ریال</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-xs text-red-500">
                      <span>تخفیف کوپن:</span>
                      <span>-{discountAmount.toLocaleString('fa-IR')} ریال</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>هزینه ارسال:</span>
                    <span>{shippingFee === 0 ? 'رایگان' : `${shippingFee.toLocaleString('fa-IR')} ریال`}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>مالیات (۹٪ ارزش افزوده):</span>
                    <span>{tax.toLocaleString('fa-IR')} ریال</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-gray-950 dark:text-white border-t border-gray-100 dark:border-gray-800 pt-2">
                    <span>مبلغ نهایی پرداخت:</span>
                    <span>{finalAmount.toLocaleString('fa-IR')} ریال</span>
                  </div>
                </div>

                <button 
                  onClick={() => setStep('checkout')}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-black py-3 px-6 rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-red-500/10 active:scale-95 transition-all mt-4"
                >
                  ادامه فرآیند خرید <ChevronLeft size={16} />
                </button>
              </>
            ) : (
              <div className="text-center py-16 flex flex-col items-center gap-4">
                <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 dark:bg-gray-900">
                  <ShoppingCart size={32} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-gray-800 dark:text-white">سبد خرید شما خالی است!</h3>
                  <p className="text-xs text-gray-400 mt-1">با بازگشت به صفحه کالاها، محصولات مورد نظر خود را اضافه کنید.</p>
                </div>
                <button onClick={onClose} className="border border-red-500 text-red-500 hover:bg-red-50 py-2 px-6 rounded-xl text-xs font-bold transition-all mt-4 cursor-pointer">
                  بازگشت به فروشگاه
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: CHECKOUT VIEW */}
        {step === 'checkout' && (
          <div className="flex flex-col gap-5">
            
            {/* Address choosing */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xs font-black text-gray-900 dark:text-white flex items-center gap-1.5">
                  <MapPin size={16} className="text-red-500" /> آدرس تحویل مرسوله
                </h3>
                <button 
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="text-[11px] text-red-500 font-bold hover:underline"
                >
                  {showAddressForm ? 'بستن آدرس جدید' : 'افزودن آدرس جدید +'}
                </button>
              </div>

              {/* Address Form inline */}
              {showAddressForm && (
                <form onSubmit={handleAddAddress} className="bg-gray-50 p-4 rounded-2xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-3 mb-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="عنوان آدرس (مثلاً خانه، شرکت)"
                      value={newAddrTitle}
                      onChange={(e) => setNewAddrTitle(e.target.value)}
                      className="rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-950"
                      required
                    />
                    <input
                      type="text"
                      placeholder="نام تحویل‌گیرنده"
                      value={newAddrReceiver}
                      onChange={(e) => setNewAddrReceiver(e.target.value)}
                      className="rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-950"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="تلفن همراه تحویل‌گیرنده"
                      value={newAddrPhone}
                      onChange={(e) => setNewAddrPhone(e.target.value)}
                      className="rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-950"
                      required
                    />
                    <input
                      type="text"
                      placeholder="استان"
                      value={newAddrProvince}
                      onChange={(e) => setNewAddrProvince(e.target.value)}
                      className="rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-950"
                    />
                    <input
                      type="text"
                      placeholder="شهر"
                      value={newAddrCity}
                      onChange={(e) => setNewAddrCity(e.target.value)}
                      className="rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-950"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="آدرس پستی کامل شما"
                    value={newAddrFull}
                    onChange={(e) => setNewAddrFull(e.target.value)}
                    className="w-full rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-950"
                    required
                  />
                  <button type="submit" className="w-full bg-red-500 text-white font-bold py-2 px-4 rounded-xl">
                    ثبت و ذخیره این آدرس
                  </button>
                </form>
              )}

              {/* Addresses selectable list */}
              {addresses.length > 0 ? (
                <div className="space-y-2">
                  {addresses.map((a) => (
                    <label 
                      key={a.id} 
                      className={`flex gap-3 p-3 rounded-2xl border text-xs cursor-pointer transition-all ${
                        selectedAddressId === a.id 
                          ? 'border-red-500 bg-red-50/10' 
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address_select"
                        checked={selectedAddressId === a.id}
                        onChange={() => setSelectedAddressId(a.id)}
                        className="mt-1 shrink-0 accent-red-500"
                      />
                      <div>
                        <p className="font-black text-gray-950 dark:text-white">{a.title} <span className="font-normal text-gray-400">({a.receiverName})</span></p>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">{a.fullAddress}</p>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-amber-500 bg-amber-50/20 p-3 rounded-xl border border-amber-100">هنوز آدرسی اضافه نکرده‌اید. لطفاً دکمه بالا را بزنید تا اولین آدرس تحویل خود را ثبت کنید.</p>
              )}
            </div>

            {/* Gateway selecting */}
            <div>
              <h3 className="text-xs font-black text-gray-900 dark:text-white mb-2 flex items-center gap-1.5">
                <CreditCard size={16} className="text-red-500" /> شیوه پرداخت مورد نظر
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentGateway('gateway')}
                  className={`p-4 rounded-2xl border text-right cursor-pointer flex flex-col justify-between h-24 transition-all ${
                    paymentGateway === 'gateway' 
                      ? 'border-red-500 bg-red-50/10 ring-2 ring-red-100' 
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <CreditCard className="text-red-500" size={24} />
                  <div>
                    <h4 className="text-xs font-black text-gray-900 dark:text-white">درگاه بانکی شتاب</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">پرداخت آنلاین با کارت‌های شتاب</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentGateway('wallet')}
                  className={`p-4 rounded-2xl border text-right cursor-pointer flex flex-col justify-between h-24 transition-all ${
                    paymentGateway === 'wallet' 
                      ? 'border-red-500 bg-red-50/10 ring-2 ring-red-100' 
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <Wallet className="text-emerald-500" size={24} />
                  <div>
                    <div className="flex justify-between w-full">
                      <h4 className="text-xs font-black text-gray-900 dark:text-white">کیف پول دمو</h4>
                      <span className="text-[9px] bg-emerald-100 text-emerald-700 py-0.5 px-1.5 rounded-full dark:bg-emerald-950/40">موجود</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">موجودی شما: {walletBalance.toLocaleString('fa-IR')} ریال</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <button 
                onClick={() => setStep('cart')}
                className="text-xs text-gray-500 hover:underline"
              >
                بازگشت به سبد خرید
              </button>

              <button
                onClick={handleProceedToPayment}
                className="bg-red-500 hover:bg-red-600 text-white font-black py-3 px-8 rounded-2xl text-xs shadow-md shadow-red-500/10 transition-all cursor-pointer"
              >
                {paymentGateway === 'wallet' ? 'تکمیل خرید و کسر از کیف پول' : 'انتقال به درگاه شبیه‌ساز پرداخت بانک'}
              </button>
            </div>

          </div>
        )}

        {/* STEP 3: MOCK BANKING GATEWAY */}
        {step === 'gateway' && (
          <div className="flex flex-col gap-6">
            <div className="bg-linear-to-r from-red-600 to-rose-700 text-white p-5 rounded-3xl shadow-lg relative overflow-hidden">
              <span className="text-[10px] bg-white/20 border border-white/10 px-2 py-0.5 rounded-full font-black">درگاه شبیه‌سازی‌شده شاپرک / زرین‌پال</span>
              <h3 className="text-lg font-black mt-2">فروشگاه بزرگ مدرن</h3>
              <p className="text-xs opacity-90 mt-1 leading-relaxed">این یک درگاه پرداخت تستی ایمن است. نیاز به ورود کارت واقعی نیست. شما می‌توانید با زدن شماره کارت فرضی پرداخت را تایید کنید.</p>
              
              <div className="mt-4 flex justify-between items-center border-t border-white/10 pt-3">
                <span className="text-xs">مبلغ قابل پرداخت:</span>
                <span className="text-lg font-black font-mono">{finalAmount.toLocaleString('fa-IR')} ریال</span>
              </div>
            </div>

            {paymentError && (
              <div className="p-3 bg-red-50/50 border border-red-100 rounded-xl flex items-center gap-2 text-xs text-red-600">
                <AlertTriangle size={16} /> {paymentError}
              </div>
            )}

            <form onSubmit={handleGatewayPaymentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">شماره کارت ۱۶ رقمی فرضی:</label>
                <input
                  type="text"
                  placeholder="6037 9919 1234 5678"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full text-center font-mono rounded-xl border border-gray-200 p-3 outline-hidden text-sm dark:bg-gray-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-500 mb-1">رمز دوم (فرضی):</label>
                  <input
                    type="password"
                    placeholder="••••••"
                    maxLength={6}
                    value={cardPin}
                    onChange={(e) => setCardPin(e.target.value)}
                    className="w-full text-center font-mono rounded-xl border border-gray-200 p-3 outline-hidden dark:bg-gray-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">CVV2 (فرضی):</label>
                  <input
                    type="text"
                    placeholder="123"
                    maxLength={4}
                    value={cardCVV}
                    onChange={(e) => setCardCVV(e.target.value)}
                    className="w-full text-center font-mono rounded-xl border border-gray-200 p-3 outline-hidden dark:bg-gray-900"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="flex-1 bg-gray-50 hover:bg-gray-100 border text-gray-700 font-bold py-3 px-4 rounded-2xl transition-colors cursor-pointer dark:bg-gray-900"
                >
                  انصراف از پرداخت
                </button>
                <button
                  type="submit"
                  disabled={isPaying}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-black py-3 px-4 rounded-2xl transition-colors cursor-pointer shadow-md shadow-emerald-500/10"
                >
                  {isPaying ? 'در حال برقراری ارتباط با بانک...' : 'پرداخت موفق تستی'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 4: SUCCESS VIEW */}
        {step === 'success' && (
          <div className="text-center py-10 flex flex-col items-center gap-4">
            <div className="h-20 w-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 dark:bg-emerald-950/40">
              <CheckCircle size={44} className="animate-scale-up" />
            </div>
            <div>
              <h3 className="text-base font-black text-emerald-600">پرداخت با موفقیت انجام شد!</h3>
              <p className="text-xs text-gray-400 mt-1">سفارش شما در مرحله بسته‌بندی و ارسال اکسپرس قرار گرفت.</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-2xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-2 w-full text-xs text-right mt-2 font-mono">
              <div className="flex justify-between border-b pb-1">
                <span className="text-gray-400 font-sans">شناسه سفارش:</span>
                <span className="font-bold text-gray-900 dark:text-white">{latestOrderCode}</span>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span className="text-gray-400 font-sans">کد رهگیری پست پیشتاز:</span>
                <span className="font-bold text-gray-900 dark:text-white">{latestOrderTracking}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-gray-400 font-sans">مبلغ تراکنش:</span>
                <span className="font-bold text-emerald-600">{finalAmount.toLocaleString('fa-IR')} ریال</span>
              </div>
            </div>

            <button 
              onClick={() => {
                onClose();
                // We'll set views outside if needed
              }}
              className="w-full bg-gray-900 hover:bg-black text-white font-bold py-3 px-6 rounded-2xl text-xs transition-colors cursor-pointer mt-4"
            >
              بازگشت به فروشگاه بزرگ مدرن
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
