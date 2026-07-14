import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const SLIDES = [
  {
    id: 1,
    title: 'شکوه تیتانیوم در دستان شما',
    subtitle: 'خانواده آیفون ۱۵ پرو با تراشه ۳ نانومتری A17 Pro',
    buttonText: 'مشاهده و خرید',
    bg: 'from-gray-900 via-zinc-800 to-black',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1000&auto=format&fit=crop&q=80',
    color: 'text-white'
  },
  {
    id: 2,
    title: 'نهایت سرعت و عملکرد حرفه‌ای',
    subtitle: 'مک‌بوک پروهای جدید اپل مجهز به پردازنده‌های خانواده M3',
    buttonText: 'بررسی مک‌بوک‌ها',
    bg: 'from-slate-900 via-indigo-950 to-blue-950',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1000&auto=format&fit=crop&q=80',
    color: 'text-white'
  },
  {
    id: 3,
    title: 'بر روی ابرها قدم بردارید',
    subtitle: 'کفش‌های ورزشی نایک مجهز به کپسول‌های پاشنه Air Max',
    buttonText: 'کالکشن جدید نایک',
    bg: 'from-orange-500 via-red-600 to-rose-700',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&auto=format&fit=crop&q=80',
    color: 'text-white'
  }
];

export const HeroSlider: React.FC<{ onSelectProduct: (id: string) => void }> = ({ onSelectProduct }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrent((current + 1) % SLIDES.length);
  };

  const prevSlide = () => {
    setCurrent((current - 1 + SLIDES.length) % SLIDES.length);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
      
      {/* Big Slider */}
      <div className="lg:col-span-2 relative h-[340px] md:h-[400px] w-full rounded-3xl overflow-hidden shadow-lg group">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.6 }}
            className={`absolute inset-0 bg-gradient-to-r ${SLIDES[current].bg} flex items-center p-8 md:p-12`}
          >
            {/* Background image overlay with opacity */}
            <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-30" style={{ backgroundImage: `url(${SLIDES[current].image})` }} />

            <div className="relative z-10 max-w-lg text-right text-white">
              <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold mb-3 border border-white/10">پیشنهاد ویژه شگفت‌انگیز</span>
              <h2 className="text-2xl md:text-4xl font-black mb-3 leading-tight">{SLIDES[current].title}</h2>
              <p className="text-sm md:text-base opacity-90 mb-6 leading-relaxed font-light">{SLIDES[current].subtitle}</p>
              <button 
                onClick={() => {
                  if (current === 0) onSelectProduct('p1');
                  else if (current === 1) onSelectProduct('p2');
                  else onSelectProduct('p3');
                }}
                className="bg-white text-gray-950 font-bold px-6 py-3 rounded-2xl hover:bg-red-500 hover:text-white hover:scale-105 active:scale-95 transition-all text-xs cursor-pointer shadow-md shadow-black/10"
              >
                {SLIDES[current].buttonText}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <button 
          onClick={prevSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 bg-white/10 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity z-20"
        >
          <ChevronRight size={20} />
        </button>
        <button 
          onClick={nextSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 bg-white/10 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity z-20"
        >
          <ChevronLeft size={20} />
        </button>

        {/* Indicators */}
        <div className="absolute bottom-4 right-1/2 translate-x-1/2 flex gap-2 z-20">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-300 ${current === i ? 'w-6 bg-white' : 'w-2 bg-white/40'}`}
            />
          ))}
        </div>
      </div>

      {/* Grid Promotion Side Banners */}
      <div className="flex flex-col gap-5 justify-between">
        <div 
          onClick={() => onSelectProduct('p4')}
          className="flex-1 bg-gradient-to-br from-indigo-900 to-indigo-950 rounded-3xl p-6 relative overflow-hidden shadow-md flex flex-col justify-center text-right text-white group cursor-pointer"
        >
          <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-20 transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400&auto=format&fit=crop&q=80')` }} />
          <span className="text-[10px] bg-indigo-500/30 text-indigo-300 border border-indigo-500/20 py-0.5 px-2 rounded-full w-max mb-2 font-bold">فناوری نوین</span>
          <h3 className="text-base font-extrabold mb-1 group-hover:text-red-400 transition-colors">گلکسی واچ ۶ کلاسیک</h3>
          <p className="text-xs text-gray-300 font-light mb-3">حاشیه چرخان فیزیکی و مانیتورینگ سلامت</p>
          <span className="text-xs font-bold text-indigo-400 group-hover:underline">سفارش با ۱۰٪ تخفیف ویژه ←</span>
        </div>

        <div 
          onClick={() => onSelectProduct('p5')}
          className="flex-1 bg-gradient-to-br from-zinc-800 to-zinc-950 rounded-3xl p-6 relative overflow-hidden shadow-md flex flex-col justify-center text-right text-white group cursor-pointer"
        >
          <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-25 transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&auto=format&fit=crop&q=80')` }} />
          <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/10 py-0.5 px-2 rounded-full w-max mb-2 font-bold">صدای فوق‌العاده</span>
          <h3 className="text-base font-extrabold mb-1 group-hover:text-red-400 transition-colors">هدفون بی سیم سونی WH-1000XM5</h3>
          <p className="text-xs text-gray-300 font-light mb-3">آرامش مطلق با قوی‌ترین سیستم حذف نویز سونی</p>
          <span className="text-xs font-bold text-red-400 group-hover:underline">بررسی جزئیات فنی ←</span>
        </div>
      </div>

    </div>
  );
};
