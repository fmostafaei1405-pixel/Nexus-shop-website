import { Product, ProductComment, ProductQuestion } from '../types';

export const CATEGORIES = [
  { id: 'digital', name: 'کالای دیجیتال', icon: 'Laptop', count: 1240 },
  { id: 'fashion', name: 'مد و پوشاک', icon: 'Shirt', count: 850 },
  { id: 'home', name: 'خانه و آشپزخانه', icon: 'Home', count: 920 },
  { id: 'beauty', name: 'زیبایی و سلامت', icon: 'Sparkles', count: 410 },
  { id: 'sports', name: 'ورزش و سفر', icon: 'Activity', count: 320 }
];

export const BRANDS = [
  { id: 'apple', name: 'اپل (Apple)', logo: '🍎' },
  { id: 'samsung', name: 'سامسونگ (Samsung)', logo: '🌌' },
  { id: 'nike', name: 'نایکی (Nike)', logo: '✔️' },
  { id: 'sony', name: 'سونی (Sony)', logo: '🎵' },
  { id: 'lg', name: 'ال‌جی (LG)', logo: '📺' }
];

export const BLOGS = [
  {
    id: 'b1',
    title: 'بررسی جامع ایفون ۱۵ پرو مکس: غول جدید کوپرتینو',
    summary: 'در این مقاله به بررسی دقیق بدنه تیتانیومی، دوربین ۵ برابری پریسکوپ و تراشه انقلابی A17 Pro می‌پردازیم.',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=60',
    date: '۱۴۰۵/۰۴/۱۰',
    author: 'محمدرضا کریمی',
    readTime: '۷ دقیقه مطالعه'
  },
  {
    id: 'b2',
    title: 'راهنمای خرید کفش دویدن: نایک یا آدیداس؟',
    summary: 'کدام فناوری ضربه‌گیری برای زانوی شما بهتر است؟ مقایسه همه‌جانبه سیستم‌های Zoom Air نایک و Boost آدیداس.',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=60',
    date: '۱۴۰۵/۰۴/۱۲',
    author: 'سارا احمدی',
    readTime: '۵ دقیقه مطالعه'
  },
  {
    id: 'b3',
    title: 'چگونه یک خانه هوشمند بی‌نقص طراحی کنیم؟',
    summary: 'معرفی بهترین تجهیزات اینترنت اشیا (IoT)، حسگرها و نحوه کنترل صوتی خانه با دستیارهای هوشمند.',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=600&auto=format&fit=crop&q=60',
    date: '۱۴۰۵/۰۴/۱۴',
    author: 'علی مرادی',
    readTime: '۱۰ دقیقه مطالعه'
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'گوشی موبایل اپل مدل iPhone 15 Pro دو سیم‌کارت ظرفیت ۲۵۶ گیگابایت',
    englishName: 'Apple iPhone 15 Pro Dual SIM 256GB Mobile Phone',
    description: 'آیفون ۱۵ پرو با بدنه تیتانیومی سبک و مقاوم، دکمه جدید اکشن، دوربین پیشرفته ۴۸ مگاپیکسلی با جزئیات فوق‌العاده و تراشه قدرتمند A17 Pro که دنیای گیمینگ روی موبایل را دگرگون می‌کند.',
    price: 69900000,
    discount: 5,
    rating: 4.8,
    category: 'digital',
    brand: 'apple',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1565630916779-e303be97b6f5?w=800&auto=format&fit=crop&q=80'
    ],
    stock: 12,
    colors: [
      { name: 'مشکی تیتانیوم', code: '#232426' },
      { name: 'طبیعی تیتانیوم', code: '#8c867a' },
      { name: 'آبی تیتانیوم', code: '#2f4452' }
    ],
    sizes: ['256GB', '512GB'],
    specs: [
      { label: 'فناوری صفحه نمایش', value: 'Super Retina XDR OLED' },
      { label: 'اندازه صفحه نمایش', value: '۶.۱ اینچ' },
      { label: 'تراشه', value: 'Apple A17 Pro (3 nm)' },
      { label: 'رزولوشن عکس', value: '۴۸ مگاپیکسل + ۱۲ مگاپیکسل + ۱۲ مگاپیکسل' },
      { label: 'درگاه اتصال', value: 'USB Type-C 3.0' }
    ],
    sellerId: 's1',
    sellerName: 'مهرگان دیجیتال',
    commentsCount: 3,
    createdAt: '2026-06-01T12:00:00Z',
    isSpecial: true
  },
  {
    id: 'p2',
    name: 'لپ‌تاپ اپل مدل MacBook Pro M3 ظرفیت ۸/۵۱۲ گیگابایت صفحه ۱۴ اینچ',
    englishName: 'Apple MacBook Pro M3 14 Inch 8GB 512GB Laptop',
    description: 'مک‌بوک پرو ۱۴ اینچی جدید با پردازنده انقلابی M3 عملکردی خیره‌کننده و عمر باتری شگفت‌انگیز تا ۲۲ ساعت ارائه می‌دهد. صفحه نمایش خیره‌کننده Liquid Retina XDR بهترین نمایشگر بازار برای طراحان و برنامه‌نویسان است.',
    price: 112000000,
    discount: 8,
    rating: 4.9,
    category: 'digital',
    brand: 'apple',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=80'
    ],
    stock: 5,
    colors: [
      { name: 'خاکستری فضایی', code: '#545454' },
      { name: 'نقره‌ای', code: '#e3e3e3' }
    ],
    sizes: ['14 Inch', '16 Inch'],
    specs: [
      { label: 'مدل پردازنده', value: 'Apple M3 chip with 8-core CPU and 10-core GPU' },
      { label: 'حافظه رم', value: '۸ گیگابایت Unified' },
      { label: 'حافظه داخلی', value: '۵۱۲ گیگابایت SSD' },
      { label: 'نوع صفحه نمایش', value: 'Liquid Retina XDR display' },
      { label: 'شارژدهی باتری', value: 'تا ۲۲ ساعت کاربری' }
    ],
    sellerId: 's1',
    sellerName: 'مهرگان دیجیتال',
    commentsCount: 2,
    createdAt: '2026-06-15T08:30:00Z',
    isSpecial: false
  },
  {
    id: 'p3',
    name: 'کفش دویدن مردانه نایکی مدل Air Max 270 رنگ مشکی نارنجی',
    englishName: 'Nike Air Max 270 Men Running Shoes Black/Orange',
    description: 'کفش نایکی ایر مکس ۲۷۰ با داشتن بزرگترین کپسول هوا در پاشنه، راحتی بی‌نظیری را برای استفاده‌های روزمره و دویدن‌های طولانی‌مدت به ارمغان می‌آورد. بدنه مش سبک، تهویه فوق‌العاده‌ای دارد و پا را خنک نگه می‌دارد.',
    price: 8400000,
    discount: 15,
    rating: 4.6,
    category: 'fashion',
    brand: 'nike',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&auto=format&fit=crop&q=80'
    ],
    stock: 25,
    colors: [
      { name: 'مشکی نارنجی', code: '#ff5c00' },
      { name: 'سفید آبی', code: '#0084ff' },
      { name: 'تمام مشکی', code: '#121212' }
    ],
    sizes: ['41', '42', '43', '44'],
    specs: [
      { label: 'جنس رویه', value: 'پارچه مش تنفس‌پذیر با الیاف مصنوعی' },
      { label: 'فناوری زیره', value: 'کپسول هوای Air Max تحت فشار برای حداکثر انعطاف' },
      { label: 'مناسب برای', value: 'دویدن، پیاده‌روی، تمرینات ورزشی و استفاده روزمره' },
      { label: 'کشور سازنده', value: 'ویتنام' }
    ],
    sellerId: 's2',
    sellerName: 'ورزش‌شاپ تهران',
    commentsCount: 1,
    createdAt: '2026-05-20T10:00:00Z',
    isSpecial: true
  },
  {
    id: 'p4',
    name: 'ساعت هوشمند سامسونگ مدل Galaxy Watch 6 Classic بند چرمی',
    englishName: 'Samsung Galaxy Watch 6 Classic LTE Smart Watch',
    description: 'گلکسی واچ ۶ کلاسیک با حاشیه چرخان فیزیکی و بدنه استیل باکیفیت، ظاهری کلاسیک و سنتی به همراه مدرن‌ترین امکانات سنجش سلامت مانند ضربان قلب، آنالیز ترکیب بدنی BIA، پایش خواب هوشمند و سنسور دما را فراهم می‌آورد.',
    price: 15800000,
    discount: 10,
    rating: 4.5,
    category: 'digital',
    brand: 'samsung',
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80'
    ],
    stock: 18,
    colors: [
      { name: 'نقره‌ای کلاسیک', code: '#c0c0c0' },
      { name: 'مشکی کربن', code: '#2b2b2b' }
    ],
    sizes: ['43mm', '47mm'],
    specs: [
      { label: 'سیستم عامل', value: 'Wear OS powered by Samsung' },
      { label: 'جنس شیشه', value: 'کریستال یاقوت کبود (Sapphire Crystal)' },
      { label: 'صفحه نمایش', value: 'Super AMOLED چرخان فیزیکی' },
      { label: 'قابلیت مکالمه', value: 'دارد (اسپیکر و میکروفون داخلی)' },
      { label: 'مقاومت در برابر آب', value: '5ATM + IP68 ضد گرد و غبار' }
    ],
    sellerId: 's1',
    sellerName: 'مهرگان دیجیتال',
    commentsCount: 2,
    createdAt: '2026-06-25T14:20:00Z',
    isSpecial: true
  },
  {
    id: 'p5',
    name: 'هدفون بی‌سیم سونی مدل WH-1000XM5 با قابلیت حذف نویز فعال',
    englishName: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    description: 'هدفون پرچمدار WH-1000XM5 سونی با داشتن دو پردازنده و ۸ میکروفون، استاندارد جدیدی در حذف فعال نویز (ANC) ارائه می‌دهد. کیفیت صدای بی‌نظیر Hi-Res، کیفیت مکالمه بی‌نقص و عمر باتری خیره‌کننده ۳۰ ساعته آن را به همراهی عالی تبدیل می‌کند.',
    price: 19500000,
    discount: 0,
    rating: 4.8,
    category: 'digital',
    brand: 'sony',
    images: [
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&auto=format&fit=crop&q=80'
    ],
    stock: 8,
    colors: [
      { name: 'نقره‌ای پلاتینی', code: '#eae6df' },
      { name: 'مشکی مات', code: '#1a1a1a' },
      { name: 'آبی سرمه‌ای', code: '#212738' }
    ],
    sizes: ['One Size'],
    specs: [
      { label: 'نسخه بلوتوث', value: '۵.۲ با برد ۱۰ متر' },
      { label: 'شارژدهی باتری', value: 'تا ۳۰ ساعت کارکرد مداوم با ANC روشن' },
      { label: 'فناوری صوتی', value: 'Hi-Res Audio, LDAC, DSEE Extreme, 360 Reality Audio' },
      { label: 'قابلیت شارژ سریع', value: '۳ دقیقه شارژ برای ۵ ساعت پخش موسیقی' }
    ],
    sellerId: 's3',
    sellerName: 'آوا دیجیتال',
    commentsCount: 2,
    createdAt: '2026-07-01T09:15:00Z',
    isSpecial: false
  },
  {
    id: 'p6',
    name: 'تلویزیون هوشمند ال‌جی مدل OLED55C34LA سایز ۵۵ اینچ OLED 4K',
    englishName: 'LG C3 55 Inch OLED 4K Smart TV',
    description: 'تلویزیون اولد سری C3 ال‌جی با پردازنده فوق‌العاده هوشمند a9 Gen6 AI، تصاویری با کنتراست بی‌نهایت، عمق رنگ غنی و روشنایی خارق‌العاده ارائه می‌دهد. با پشتیبانی کامل از گیمینگ ۱۲۰ هرتز، Dolby Vision و صوتی Dolby Atmos.',
    price: 92000000,
    discount: 4,
    rating: 4.7,
    category: 'digital',
    brand: 'lg',
    images: [
      'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=800&auto=format&fit=crop&q=80'
    ],
    stock: 3,
    colors: [
      { name: 'نوک‌مدادی استیل', code: '#3a3e42' }
    ],
    sizes: ['55 Inch', '65 Inch'],
    specs: [
      { label: 'فناوری پنل', value: 'OLED evo با روشنایی ارتقا یافته Brightness Booster' },
      { label: 'کیفیت تصویر', value: '4K Ultra HD (3840 x 2160)' },
      { label: 'نرخ بروزرسانی تصویر', value: '۱۲۰ هرتز واقعی (G-Sync & FreeSync Compatible)' },
      { label: 'سیستم عامل', value: 'webOS 23 با کنترل جادویی هوشمند' }
    ],
    sellerId: 's4',
    sellerName: 'خرید امن گارانتی',
    commentsCount: 1,
    createdAt: '2026-07-05T15:00:00Z',
    isSpecial: false
  }
];

export const MOCK_COMMENTS: ProductComment[] = [
  {
    id: 'c1',
    productId: 'p1',
    userId: 'u1',
    userName: 'نیما یوسفی',
    rating: 5,
    title: 'فوق‌العاده و خوش‌دست',
    comment: 'بدنه تیتانیومش به شدت سبک‌تر از آیفون ۱۴ پرو هست. من تیتانیوم طبیعی رو خریدم و خیلی لوکسه. دوربینش هم به نظرم به خصوص در شب خیلی بهبود داشته و تراشه خیلی داغ نمی‌کنه در بازی‌های طولانی.',
    date: '۱۴۰۵/۰۴/۰۵',
    status: 'approved',
    likes: 12,
    dislikes: 1
  },
  {
    id: 'c2',
    productId: 'p1',
    userId: 'u2',
    userName: 'حمیدرضا تهرانی',
    rating: 4,
    title: 'عالیه ولی گرونه',
    comment: 'از نظر کارایی که رو دست نداره، فقط قیمتش در بازار ما خیلی کاذب هست به دلیل شرایط گمرکی و رجیستری. در کل محصول بی‌نظیریه اگر بودجه دارید خریدش رو پیشنهاد می‌کنم.',
    date: '۱۴۰۵/۰۴/۰۸',
    status: 'approved',
    likes: 8,
    dislikes: 2
  },
  {
    id: 'c3',
    productId: 'p1',
    userId: 'u3',
    userName: 'مریم سلیمانی',
    rating: 5,
    title: 'تغییر محسوس دکمه اکشن',
    comment: 'دکمه اکشن به شدت کارایی داره، من تنظیمش کردم روی باز کردن سریع دوربین. سرعت فوکوس عالیه. باتری هم یک روز کامل رو با مصرف سنگین دوام میاره.',
    date: '۱۴۰۵/۰۴/۱۲',
    status: 'approved',
    likes: 4,
    dislikes: 0
  },
  {
    id: 'c4',
    productId: 'p3',
    userId: 'u4',
    userName: 'امید ضیایی',
    rating: 5,
    title: 'راحت‌ترین کفشی که داشتم',
    comment: 'کپسول هوای عقبش واقعاً ضربه‌ها رو خنثی می‌کنه. من برای دویدن روی آسفالت استفاده می‌کنم و اصلاً زانوم درد نمیگیره. فقط یک سایز بزرگتر بردارید قالبش کمی جذب هست.',
    date: '۱۴۰۵/۰۳/۲۸',
    status: 'approved',
    likes: 15,
    dislikes: 1
  }
];

export const MOCK_QUESTIONS: ProductQuestion[] = [
  {
    id: 'q1',
    productId: 'p1',
    userId: 'u5',
    userName: 'علیرضا حسینی',
    question: 'آیا این گوشی در ایران رجیستر می‌شود یا با مشکل آنتن مواجه است؟',
    answer: 'در حال حاضر آیفون‌های سری ۱۵ به صورت رسمی رجیستر نمی‌شوند و وضعیت آنتن‌دهی آنها با برخی روش‌ها برقرار است اما گارانتی رسمی رجیستری ندارند.',
    answerDate: '۱۴۰۵/۰۴/۰۲',
    date: '۱۴۰۵/۰۴/۰۱'
  },
  {
    id: 'q2',
    productId: 'p1',
    userId: 'u6',
    userName: 'بهاره صادقی',
    question: 'آیا شارژر اصلی درون جعبه گوشی قرار دارد؟',
    answer: 'خیر، درون جعبه محصولات اپل فقط کابل دو سر تایپ‌سی تایید شده قرار دارد و باید سری شارژر ۲۰ وات را به صورت جداگانه تهیه بفرمایید.',
    answerDate: '۱۴۰۵/۰۴/۰۶',
    date: '۱۴۰۵/۰۴/۰۵'
  }
];
