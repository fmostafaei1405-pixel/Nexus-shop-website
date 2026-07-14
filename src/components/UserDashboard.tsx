import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  User, Wallet, MapPin, ClipboardList, Bell, MessageSquare, Plus, CheckCircle, 
  Trash2, Send, ArrowRight, HelpCircle, FileText, ChevronLeft
} from 'lucide-react';

export const UserDashboard: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { 
    profile, 
    orders, 
    tickets, 
    addTicket, 
    sendMessage, 
    notifications, 
    markNotificationRead,
    walletBalance, 
    addWalletBalance, 
    addresses, 
    addAddress, 
    removeAddress 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'addresses' | 'notifications' | 'tickets'>('profile');
  
  // Wallet states
  const [chargeAmount, setChargeAmount] = useState('');
  
  // Address states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrTitle, setAddrTitle] = useState('');
  const [addrReceiver, setAddrReceiver] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrFull, setAddrFull] = useState('');

  // Ticket states
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [newTicketSubject, setNewTicketSubject] = useState('');
  const [newTicketMsg, setNewTicketMsg] = useState('');
  const [activeChatMsg, setActiveChatMsg] = useState('');
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);

  // Active Ticket helper
  const activeTicket = tickets.find(t => t.id === selectedTicketId);

  const handleChargeWallet = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(chargeAmount);
    if (isNaN(parsed) || parsed <= 0) return;
    addWalletBalance(parsed);
    setChargeAmount('');
    alert(`کیف پول شما با موفقیت به مبلغ ${parsed.toLocaleString('fa-IR')} ریال شارژ شد.`);
  };

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrTitle || !addrReceiver || !addrPhone || !addrFull) return;
    addAddress({
      title: addrTitle,
      receiverName: addrReceiver,
      receiverPhone: addrPhone,
      province: 'تهران',
      city: 'تهران',
      postalCode: '1111111111',
      fullAddress: addrFull
    });
    setShowAddressForm(false);
    setAddrTitle('');
    setAddrReceiver('');
    setAddrPhone('');
    setAddrFull('');
  };

  const handleNewTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketSubject.trim() || !newTicketMsg.trim()) return;

    setIsSubmittingTicket(true);
    try {
      const ticket = await addTicket(newTicketSubject, newTicketMsg);
      setNewTicketSubject('');
      setNewTicketMsg('');
      setShowNewTicketForm(false);
      setSelectedTicketId(ticket.id);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const handleSendTicketMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !activeChatMsg.trim()) return;
    
    const msg = activeChatMsg.trim();
    setActiveChatMsg('');
    await sendMessage(selectedTicketId, msg);
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'pending') return <span className="text-[10px] bg-amber-100 text-amber-700 py-0.5 px-2 rounded-full dark:bg-amber-950/40 dark:text-amber-400">در انتظار پرداخت</span>;
    if (s === 'processing') return <span className="text-[10px] bg-blue-100 text-blue-700 py-0.5 px-2 rounded-full dark:bg-blue-950/40 dark:text-blue-400">در حال پردازش</span>;
    if (s === 'shipped') return <span className="text-[10px] bg-indigo-100 text-indigo-700 py-0.5 px-2 rounded-full dark:bg-indigo-950/40 dark:text-indigo-400">ارسال شده</span>;
    if (s === 'delivered') return <span className="text-[10px] bg-emerald-100 text-emerald-700 py-0.5 px-2 rounded-full dark:bg-emerald-950/40 dark:text-emerald-400">تحویل داده شده</span>;
    return <span className="text-[10px] bg-gray-100 text-gray-700 py-0.5 px-2 rounded-full dark:bg-gray-800">لغو شده</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50/50 py-8 px-4 dark:bg-gray-950/50">
      <div className="mx-auto max-w-7xl">
        
        {/* Top Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <User className="text-red-500" size={24} />
            <h2 className="text-xl font-black text-gray-950 dark:text-white">پنل کاربری من</h2>
          </div>
          <button 
            onClick={onClose}
            className="flex items-center gap-1 text-xs bg-white py-2 px-4 rounded-xl border border-gray-100 hover:bg-gray-50 dark:bg-gray-900 dark:border-gray-800 dark:text-white cursor-pointer"
          >
            بازگشت به فروشگاه <ChevronLeft size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Side Menu Tab Triggers */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100/60 dark:bg-gray-900 dark:border-gray-800 space-y-1 h-fit">
            <button
              onClick={() => { setActiveTab('profile'); setSelectedTicketId(null); }}
              className={`w-full flex items-center gap-3 p-3 text-xs font-bold rounded-2xl transition-all cursor-pointer ${
                activeTab === 'profile' ? 'bg-red-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <User size={16} /> اطلاعات کاربری و کیف پول
            </button>
            <button
              onClick={() => { setActiveTab('orders'); setSelectedTicketId(null); }}
              className={`w-full flex items-center gap-3 p-3 text-xs font-bold rounded-2xl transition-all cursor-pointer ${
                activeTab === 'orders' ? 'bg-red-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <ClipboardList size={16} /> سوابق سفارش‌های من
            </button>
            <button
              onClick={() => { setActiveTab('addresses'); setSelectedTicketId(null); }}
              className={`w-full flex items-center gap-3 p-3 text-xs font-bold rounded-2xl transition-all cursor-pointer ${
                activeTab === 'addresses' ? 'bg-red-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <MapPin size={16} /> دفترچه آدرس‌ها
            </button>
            <button
              onClick={() => { setActiveTab('notifications'); setSelectedTicketId(null); }}
              className={`w-full flex items-center gap-3 p-3 text-xs font-bold rounded-2xl transition-all cursor-pointer ${
                activeTab === 'notifications' ? 'bg-red-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <Bell size={16} /> اعلان‌های عمومی و پیام‌ها
            </button>
            <button
              onClick={() => { setActiveTab('tickets'); setSelectedTicketId(null); }}
              className={`w-full flex items-center gap-3 p-3 text-xs font-bold rounded-2xl transition-all cursor-pointer ${
                activeTab === 'tickets' ? 'bg-red-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <MessageSquare size={16} /> تیکت‌های پشتیبانی هوشمند
            </button>
          </div>

          {/* Core Content Area */}
          <div className="lg:col-span-3 bg-white p-6 rounded-3xl border border-gray-100/60 dark:bg-gray-900 dark:border-gray-800 shadow-sm min-h-[500px]">
            
            {/* TAB 1: Profile & Wallet Charging */}
            {activeTab === 'profile' && profile && (
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <h3 className="text-base font-black text-gray-950 dark:text-white mb-1">شناسنامه کاربری شما</h3>
                  <p className="text-xs text-gray-400">اطلاعات حساب دمو ثبت‌شده با هویت کنونی شما</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-right">
                  <div className="bg-gray-50/50 p-4 rounded-2xl dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
                    <p className="text-gray-400 mb-1">نام کامل شما:</p>
                    <p className="font-bold text-gray-900 dark:text-white">{profile.fullName}</p>
                  </div>
                  <div className="bg-gray-50/50 p-4 rounded-2xl dark:bg-gray-950 border border-gray-100 dark:border-gray-800">
                    <p className="text-gray-400 mb-1">آدرس پست الکترونیک:</p>
                    <p className="font-bold text-gray-900 dark:text-white font-mono">{profile.email}</p>
                  </div>
                </div>

                {/* Wallet Charger Card */}
                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-6 rounded-3xl shadow-md relative overflow-hidden">
                  <span className="text-[10px] bg-white/20 px-2.5 py-1 rounded-full font-bold">کیف پول دیجیتال (تستی)</span>
                  <div className="flex justify-between items-end mt-4">
                    <div>
                      <p className="text-xs opacity-90">موجودی معتبر شما:</p>
                      <h4 className="text-2xl font-black font-mono mt-1">{walletBalance.toLocaleString('fa-IR')} <span className="text-sm">ریال</span></h4>
                    </div>
                    <Wallet size={36} className="opacity-30" />
                  </div>

                  {/* Charger Form */}
                  <form onSubmit={handleChargeWallet} className="mt-6 pt-4 border-t border-white/10 flex gap-2 items-center text-xs">
                    <input
                      type="number"
                      placeholder="مبلغ شارژ فرضی (ریال)..."
                      value={chargeAmount}
                      onChange={(e) => setChargeAmount(e.target.value)}
                      className="flex-1 bg-white/15 border border-white/10 text-white rounded-xl py-2 px-3 outline-hidden placeholder:text-white/65 font-mono"
                      required
                    />
                    <button type="submit" className="bg-white text-emerald-700 font-bold py-2 px-5 rounded-xl cursor-pointer hover:bg-emerald-50 shrink-0">
                      شارژ سریع حساب
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 2: Orders History */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div className="border-b pb-4">
                  <h3 className="text-base font-black text-gray-950 dark:text-white mb-1">سفارش‌های من</h3>
                  <p className="text-xs text-gray-400">تاریخچه خریدها و کدهای رهگیری پستی شما</p>
                </div>

                {orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((o) => (
                      <div 
                        key={o.id} 
                        className="p-4 rounded-2xl bg-gray-50/50 dark:bg-gray-950 border border-gray-100 dark:border-gray-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-right"
                      >
                        <div className="space-y-1">
                          <div className="flex gap-2 items-center">
                            <span className="font-mono font-bold text-gray-950 dark:text-white">{o.id}</span>
                            {getStatusBadge(o.status)}
                          </div>
                          <p className="text-gray-400 text-[11px]">{o.date} • {o.items.length} کالا ثبت شده</p>
                          <p className="text-gray-400 text-[11px] font-mono">کد رهگیری پستی: <span className="text-indigo-600 font-bold dark:text-indigo-400">{o.trackingCode || 'ندارد'}</span></p>
                        </div>

                        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                          <span className="font-black text-gray-950 dark:text-white font-mono">{o.finalAmount.toLocaleString('fa-IR')} ریال</span>
                          <button
                            onClick={() => {
                              alert(`فاکتور دیجیتال رسمی برای سفارش ${o.id} آماده دانلود شد! کد فاکتور درگاه: ${o.trackingCode}`);
                            }}
                            className="flex items-center gap-1 text-[11px] bg-white hover:bg-gray-100 py-1.5 px-3 rounded-lg border dark:bg-gray-900 text-gray-600 dark:text-gray-300 cursor-pointer"
                          >
                            <FileText size={12} /> فاکتور خرید
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 flex flex-col items-center gap-4 text-xs text-gray-400">
                    <ClipboardList size={36} className="text-gray-300 dark:text-gray-600" />
                    <p>هنوز هیچ سفارشی برای این حساب ثبت نشده است.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Addresses Manager */}
            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-4">
                  <div>
                    <h3 className="text-base font-black text-gray-950 dark:text-white mb-1">دفترچه آدرس‌ها</h3>
                    <p className="text-xs text-gray-400">مکان‌های دلخواه برای تحویل بسته‌ها</p>
                  </div>
                  <button 
                    onClick={() => setShowAddressForm(!showAddressForm)}
                    className="bg-red-500 text-white font-bold py-1.5 px-4 rounded-xl text-xs cursor-pointer"
                  >
                    {showAddressForm ? 'بستن فرم' : 'آدرس جدید +'}
                  </button>
                </div>

                {showAddressForm && (
                  <form onSubmit={handleCreateAddress} className="bg-gray-50/50 p-4 rounded-2xl dark:bg-gray-950 border border-gray-100 dark:border-gray-800 space-y-3 text-xs text-right">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="عنوان آدرس (مثلاً خانه، شرکت)"
                        value={addrTitle}
                        onChange={(e) => setAddrTitle(e.target.value)}
                        className="rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-900"
                        required
                      />
                      <input
                        type="text"
                        placeholder="نام کامل تحویل‌گیرنده"
                        value={addrReceiver}
                        onChange={(e) => setAddrReceiver(e.target.value)}
                        className="rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-900"
                        required
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="شماره تماس تحویل‌گیرنده"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      className="w-full rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-900"
                      required
                    />
                    <input
                      type="text"
                      placeholder="آدرس پستی کامل شما"
                      value={addrFull}
                      onChange={(e) => setAddrFull(e.target.value)}
                      className="w-full rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-900"
                      required
                    />
                    <button type="submit" className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-xl cursor-pointer">
                      ذخیره آدرس تحویل کالا
                    </button>
                  </form>
                )}

                {addresses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((a) => (
                      <div key={a.id} className="p-4 bg-gray-50/30 rounded-2xl border border-gray-100 dark:bg-gray-950 dark:border-gray-900 flex justify-between items-start text-xs text-right">
                        <div>
                          <h4 className="font-extrabold text-gray-950 dark:text-white mb-1">{a.title}</h4>
                          <p className="text-gray-500 mb-1 leading-relaxed">{a.fullAddress}</p>
                          <p className="text-[10px] text-gray-400">گیرنده: {a.receiverName} • تلفن: {a.receiverPhone}</p>
                        </div>
                        <button 
                          onClick={() => removeAddress(a.id)}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 flex flex-col items-center gap-4 text-xs text-gray-400">
                    <MapPin size={36} className="text-gray-300 dark:text-gray-600" />
                    <p>هنوز هیچ آدرسی ثبت نکرده‌اید.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Notifications */}
            {activeTab === 'notifications' && (
              <div className="space-y-4">
                <div className="border-b pb-4">
                  <h3 className="text-base font-black text-gray-950 dark:text-white mb-1">پیام‌ها و اعلان‌های عمومی</h3>
                  <p className="text-xs text-gray-400">اطلاعیه‌ها، وضعیت سفارش‌ها و تخفیف‌ها</p>
                </div>

                {notifications.length > 0 ? (
                  <div className="space-y-3">
                    {notifications.map((n) => (
                      <div 
                        key={n.id} 
                        className={`p-4 rounded-2xl border text-xs text-right transition-colors ${
                          n.read 
                            ? 'bg-white border-gray-100 text-gray-500 dark:bg-gray-900 dark:border-gray-800' 
                            : 'bg-rose-50/30 border-rose-100 text-gray-800 dark:bg-rose-950/10 dark:border-rose-950/20'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-black text-gray-950 dark:text-white">{n.title}</h4>
                          {!n.read && (
                            <button 
                              onClick={() => markNotificationRead(n.id)}
                              className="text-[10px] text-red-500 hover:underline"
                            >
                              علامت به عنوان خوانده شده
                            </button>
                          )}
                        </div>
                        <p className="leading-relaxed text-gray-600 dark:text-gray-300">{n.message}</p>
                        <span className="text-[10px] text-gray-400 dark:text-gray-500 block mt-2 font-mono">{n.date}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 py-12 text-center">هیچ اعلانی ندارید.</p>
                )}
              </div>
            )}

            {/* TAB 5: Support Tickets & Dynamic Gemini chatbot */}
            {activeTab === 'tickets' && (
              <div className="space-y-4">
                
                {selectedTicketId === null ? (
                  <>
                    <div className="flex justify-between items-center border-b pb-4">
                      <div>
                        <h3 className="text-base font-black text-gray-950 dark:text-white mb-1">پشتیبانی تیکتینگ هوشمند</h3>
                        <p className="text-xs text-gray-400">تیکت‌های شما و چت زنده با پشتیبان هوش مصنوعی گوگل جیمینای</p>
                      </div>
                      <button 
                        onClick={() => setShowNewTicketForm(!showNewTicketForm)}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold py-1.5 px-4 rounded-xl text-xs cursor-pointer"
                      >
                        {showNewTicketForm ? 'بستن فرم' : 'تیکت جدید +'}
                      </button>
                    </div>

                    {showNewTicketForm && (
                      <form onSubmit={handleNewTicketSubmit} className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100 dark:bg-gray-950 dark:border-gray-900 space-y-3 text-xs text-right">
                        <div>
                          <input
                            type="text"
                            placeholder="موضوع تیکت (مثلاً سوال در مورد رجیستری آیفون ۱۵)"
                            value={newTicketSubject}
                            onChange={(e) => setNewTicketSubject(e.target.value)}
                            className="w-full rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-900"
                            required
                          />
                        </div>
                        <div>
                          <textarea
                            placeholder="پیام خود را به صورت کامل بنویسید..."
                            value={newTicketMsg}
                            onChange={(e) => setNewTicketMsg(e.target.value)}
                            rows={4}
                            className="w-full rounded-xl bg-white p-2.5 border outline-hidden dark:bg-gray-900"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isSubmittingTicket}
                          className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-xl cursor-pointer"
                        >
                          {isSubmittingTicket ? 'در حال ایجاد تیکت پشتیبانی...' : 'ثبت تیکت و گفتگوی زنده با هوش مصنوعی'}
                        </button>
                      </form>
                    )}

                    {tickets.length > 0 ? (
                      <div className="space-y-3 text-xs text-right">
                        {tickets.map((t) => (
                          <div 
                            key={t.id}
                            onClick={() => setSelectedTicketId(t.id)}
                            className="p-4 rounded-2xl bg-gray-50/30 hover:bg-gray-50 border border-gray-100 dark:bg-gray-950 dark:border-gray-900 dark:hover:bg-gray-900 flex justify-between items-center cursor-pointer transition-all"
                          >
                            <div>
                              <h4 className="font-extrabold text-gray-950 dark:text-white">{t.subject}</h4>
                              <p className="text-gray-400 mt-1">{t.date} • {t.messages.length} پیام رد و بدل شده</p>
                            </div>
                            <span className="text-[10px] bg-red-100 text-red-600 py-0.5 px-2.5 rounded-full font-bold dark:bg-red-950/30">مشاهده چت زنده ←</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16 flex flex-col items-center gap-4 text-xs text-gray-400">
                        <MessageSquare size={36} className="text-gray-300 dark:text-gray-600" />
                        <p>هیچ تیکت پشتیبانی فعالی ندارید. همین حالا اولین تیکت خود را ارسال کنید.</p>
                      </div>
                    )}
                  </>
                ) : (
                  /* ACTIVE CHAT WINDOW WITH GEMINI AI SUPPORT BOT */
                  activeTicket && (
                    <div className="flex flex-col h-[550px]">
                      
                      {/* Active Chat Header */}
                      <div className="flex justify-between items-center pb-3 border-b mb-4">
                        <button 
                          onClick={() => setSelectedTicketId(null)}
                          className="flex items-center gap-1 text-[11px] text-gray-500 hover:underline"
                        >
                          ← بازگشت به لیست تیکت‌ها
                        </button>
                        <div className="text-left">
                          <h4 className="text-xs font-black text-gray-950 dark:text-white">{activeTicket.subject}</h4>
                          <span className="text-[9px] text-emerald-500 font-bold flex items-center justify-end gap-1">● پشتیبان هوش مصنوعی گوگل جیمینای متصل است</span>
                        </div>
                      </div>

                      {/* Messages body scrolling */}
                      <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-gray-50/40 rounded-2xl border dark:bg-gray-950 dark:border-gray-900 max-h-[380px]">
                        {activeTicket.messages.map((m) => (
                          <div 
                            key={m.id} 
                            className={`flex flex-col max-w-[85%] text-xs text-right ${
                              m.sender === 'customer' 
                                ? 'mr-auto items-end' 
                                : 'ml-auto items-start'
                            }`}
                          >
                            <span className="text-[9px] text-gray-400 mb-0.5">{m.senderName} ({m.timestamp})</span>
                            <div className={`p-3 rounded-2xl leading-relaxed ${
                              m.sender === 'customer'
                                ? 'bg-red-500 text-white rounded-br-none'
                                : m.sender === 'ai'
                                  ? 'bg-indigo-50 border border-indigo-100 text-gray-800 rounded-bl-none dark:bg-indigo-950/20 dark:border-indigo-950/30 dark:text-gray-200'
                                  : 'bg-gray-100 text-gray-800 rounded-bl-none dark:bg-gray-800 dark:text-gray-200'
                            }`}>
                              {m.text}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Chat Input form */}
                      <form onSubmit={handleSendTicketMessage} className="flex gap-2 items-center mt-4">
                        <input
                          type="text"
                          placeholder="پیام خود را تایپ کنید و بفرستید..."
                          value={activeChatMsg}
                          onChange={(e) => setActiveChatMsg(e.target.value)}
                          className="flex-1 rounded-xl bg-gray-50 py-3 px-4 border border-gray-100 text-xs outline-hidden focus:bg-white dark:bg-gray-900 dark:border-gray-800 dark:text-white"
                          required
                        />
                        <button type="submit" className="bg-red-500 hover:bg-red-600 p-3 rounded-xl text-white shadow-md cursor-pointer">
                          <Send size={16} />
                        </button>
                      </form>

                    </div>
                  )
                )}

              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
