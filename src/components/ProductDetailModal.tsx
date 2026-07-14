import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, Star, ShoppingCart, Heart, Shield, Truck, Sparkles, RefreshCw, 
  Share2, BarChart2, Plus, Minus, Send, MessageCircle, HelpCircle, Check, ThumbsUp
} from 'lucide-react';
import { ProductComment, ProductQuestion, ProductColor } from '../types';
import { getProductComments, addProductComment, getProductQuestions, addProductQuestion } from '../lib/firebase';

export const ProductDetailModal: React.FC = () => {
  const { 
    selectedProductId, 
    setSelectedProductId, 
    products, 
    addToCart, 
    wishlist, 
    toggleWishlist, 
    profile 
  } = useApp();

  const product = products.find(p => p.id === selectedProductId);

  if (!product) return null;

  const [activeImage, setActiveImage] = useState(product.images[0]);
  const [selectedColor, setSelectedColor] = useState<ProductColor>(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'comments' | 'questions'>('specs');
  
  // Comments state
  const [comments, setComments] = useState<ProductComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [newCommentRating, setNewCommentRating] = useState(5);
  const [newCommentTitle, setNewCommentTitle] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Questions state
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);

  // Load reviews and Q&As from Firestore
  useEffect(() => {
    setActiveImage(product.images[0]);
    setSelectedColor(product.colors[0]);
    setSelectedSize(product.sizes[0]);
    setQuantity(1);

    const loadReviewsAndQuestions = async () => {
      const comms = await getProductComments(product.id);
      setComments(comms);

      const qs = await getProductQuestions(product.id);
      setQuestions(qs);
    };

    loadReviewsAndQuestions();
  }, [selectedProductId, product]);

  const discountedPrice = Math.round(product.price * (1 - product.discount / 100));
  const isWishlisted = wishlist.includes(product.id);

  // Share simulation
  const [copiedLink, setCopiedLink] = useState(false);
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href + '?product=' + product.id);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Add Comment Handler
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      alert('لطفاً ابتدا وارد حساب کاربری خود شوید یا یکی از نقش‌های دمو را تغییر دهید.');
      return;
    }
    if (!newCommentText.trim()) return;

    setIsSubmittingComment(true);
    try {
      const added = await addProductComment(product.id, {
        productId: product.id,
        userId: profile.uid,
        userName: profile.fullName,
        rating: newCommentRating,
        title: newCommentTitle || undefined,
        comment: newCommentText
      });
      setComments([added, ...comments]);
      setNewCommentText('');
      setNewCommentTitle('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Add Question Handler
  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      alert('لطفاً ابتدا وارد حساب کاربری خود شوید.');
      return;
    }
    if (!newQuestionText.trim()) return;

    setIsSubmittingQuestion(true);
    try {
      const added = await addProductQuestion(product.id, profile.uid, profile.fullName, newQuestionText);
      setQuestions([...questions, added]);
      setNewQuestionText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingQuestion(false);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      productName: product.name,
      productImage: product.images[0],
      price: product.price,
      discount: product.discount,
      quantity,
      color: selectedColor,
      size: selectedSize,
      sellerName: product.sellerName
    });
    alert('محصول با موفقیت به سبد خرید شما اضافه شد!');
  };

  // Get similar products
  const similarProducts = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 md:p-6 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white p-6 shadow-2xl dark:bg-gray-950 text-right animate-scale-up max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button 
          onClick={() => setSelectedProductId(null)}
          className="absolute top-5 left-5 p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800 transition-colors z-10 cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          
          {/* Right Column: Image Gallery & Sharing */}
          <div className="flex flex-col gap-4">
            {/* Active Big Image with Zoom */}
            <div className="relative h-72 sm:h-96 w-full items-center justify-center overflow-hidden rounded-2xl border border-gray-50 bg-gray-50/50 dark:bg-gray-900/50 dark:border-gray-800 flex">
              <img 
                src={activeImage} 
                alt={product.name} 
                className="h-full w-full object-cover rounded-2xl hover:scale-105 transition-transform duration-500" 
              />
              {product.discount > 0 && (
                <span className="absolute bottom-4 right-4 rounded-xl bg-red-500 py-1 px-3 text-sm font-black text-white shadow-md">
                  {product.discount}% تخفیف شگفت‌انگیز
                </span>
              )}
            </div>

            {/* Thumbnails Gallery */}
            <div className="flex gap-3 overflow-x-auto pb-1.5">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`h-16 w-16 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImage === img ? 'border-red-500 scale-105 shadow-sm' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-3 mt-4 border-t border-gray-50 dark:border-gray-800/60 pt-4 text-center">
              <div className="flex flex-col items-center gap-1">
                <Shield size={18} className="text-emerald-500" />
                <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300">ضمانت اصالت کالا</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Truck size={18} className="text-blue-500" />
                <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300">ارسال سریع اکسپرس</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RefreshCw size={18} className="text-amber-500" />
                <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300">۷ روز ضمانت بازگشت</span>
              </div>
            </div>
          </div>

          {/* Left Column: Details, Colors, Cart adding */}
          <div className="flex flex-col justify-between">
            <div>
              {/* Brand, Title */}
              <span className="text-xs bg-red-50 text-red-600 font-extrabold px-2.5 py-1 rounded-lg dark:bg-red-950/20 dark:text-red-400 mb-2 inline-block">
                {product.brand.toUpperCase()}
              </span>
              <h2 className="text-lg sm:text-xl font-black text-gray-950 dark:text-white mb-2 leading-snug">{product.name}</h2>
              {product.englishName && <p className="text-xs text-gray-400 font-mono mb-4">{product.englishName}</p>}

              {/* Rating */}
              <div className="flex items-center gap-1 mb-4 pb-4 border-b border-gray-50 dark:border-gray-800/60">
                <Star size={16} className="fill-amber-500 text-amber-500" />
                <span className="text-sm font-black text-gray-900 dark:text-white">{product.rating}</span>
                <span className="text-xs text-gray-400">({comments.length} نظر کاربری ثبت شده)</span>
              </div>

              {/* Color Selection */}
              <div className="mb-4">
                <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-2">انتخاب رنگ:</h3>
                <div className="flex gap-2">
                  {product.colors.map((c, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedColor(c)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition-all cursor-pointer ${
                        selectedColor.name === c.name 
                          ? 'border-red-500 bg-red-50/10 dark:border-red-400' 
                          : 'border-gray-200 hover:border-gray-400 dark:border-gray-800'
                      }`}
                    >
                      <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: c.code }} />
                      <span className="font-bold text-gray-800 dark:text-gray-200">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div className="mb-4">
                <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-2">انتخاب سایز/ظرفیت:</h3>
                <div className="flex gap-2">
                  {product.sizes.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedSize(s)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        selectedSize === s 
                          ? 'border-red-500 bg-red-50/10 dark:border-red-400 text-red-500' 
                          : 'border-gray-200 hover:border-gray-400 dark:border-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6 flex items-center gap-4">
                <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500">تعداد خرید:</h3>
                <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                  <button 
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-3 text-xs font-black text-gray-800 dark:text-white">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}
                    className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-[10px] text-gray-400">حداکثر موجودی: {product.stock} عدد</span>
              </div>
            </div>

            {/* Pricing Section & Big Add to Cart */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex flex-col text-right">
                <span className="text-[11px] text-gray-400 line-through font-mono">قیمت کل: {(product.price * quantity).toLocaleString('fa-IR')} ریال</span>
                <span className="text-base font-black text-gray-950 dark:text-white">
                  {(discountedPrice * quantity).toLocaleString('fa-IR')} <span className="text-xs font-bold text-gray-500">ریال</span>
                </span>
              </div>

              <div className="flex gap-2 w-full sm:w-auto shrink-0">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 sm:flex-initial bg-red-500 hover:bg-red-600 text-white py-3 px-6 rounded-2xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-red-500/10 active:scale-95 transition-all"
                >
                  <ShoppingCart size={16} /> افزودن به سبد خرید
                </button>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-3 rounded-2xl border text-gray-400 transition-colors cursor-pointer ${
                    isWishlisted ? 'border-red-100 bg-red-50/20 text-red-500' : 'border-gray-200 dark:border-gray-800 hover:border-gray-400'
                  }`}
                >
                  <Heart size={16} className={isWishlisted ? 'fill-red-500 text-red-500' : ''} />
                </button>
                <button
                  onClick={handleShare}
                  className="p-3 rounded-2xl border border-gray-200 dark:border-gray-800 text-gray-400 hover:border-gray-400 transition-colors cursor-pointer"
                  title="اشتراک‌گذاری"
                >
                  <Share2 size={16} />
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Dynamic Detail Tabs */}
        <div className="mt-8 border-t border-gray-100 dark:border-gray-800 pt-6">
          <div className="flex gap-4 border-b border-gray-50 dark:border-gray-900 pb-3 mb-6">
            <button
              onClick={() => setActiveTab('specs')}
              className={`pb-1 text-sm font-extrabold transition-all border-b-2 cursor-pointer ${
                activeTab === 'specs' ? 'border-red-500 text-red-500' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              مشخصات فنی کالا
            </button>
            <button
              onClick={() => setActiveTab('comments')}
              className={`pb-1 text-sm font-extrabold transition-all border-b-2 cursor-pointer ${
                activeTab === 'comments' ? 'border-red-500 text-red-500' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              نظرات کاربران ({comments.length})
            </button>
            <button
              onClick={() => setActiveTab('questions')}
              className={`pb-1 text-sm font-extrabold transition-all border-b-2 cursor-pointer ${
                activeTab === 'questions' ? 'border-red-500 text-red-500' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              پرسش و پاسخ ({questions.length})
            </button>
          </div>

          {/* TAB 1: Specs Table */}
          {activeTab === 'specs' && (
            <div className="space-y-4">
              <h3 className="text-sm font-black text-gray-800 dark:text-gray-200">مشخصات اصلی محصول</h3>
              <div className="overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-900 bg-white dark:bg-gray-900/40">
                <table className="w-full text-right border-collapse text-xs">
                  <tbody>
                    {product.specs.map((spec, i) => (
                      <tr key={i} className="border-b border-gray-50 dark:border-gray-900 last:border-0 hover:bg-gray-50/50 dark:hover:bg-gray-900/50">
                        <td className="p-3 font-bold text-gray-400 w-1/3 bg-gray-50/30 dark:bg-gray-950/20">{spec.label}</td>
                        <td className="p-3 text-gray-800 dark:text-gray-300 font-medium">{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Reviews / Comments with Add Feature */}
          {activeTab === 'comments' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Write Review Form */}
              <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 dark:bg-gray-900/40 dark:border-gray-800">
                <h4 className="text-xs font-black text-gray-800 dark:text-white mb-3">دیدگاه خود را ثبت کنید</h4>
                <form onSubmit={handleAddComment} className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">امتیاز شما:</label>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setNewCommentRating(star)}
                          className="p-0.5 text-amber-500"
                        >
                          <Star size={16} className={star <= newCommentRating ? 'fill-amber-500' : ''} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="عنوان دیدگاه (اختیاری)"
                      value={newCommentTitle}
                      onChange={(e) => setNewCommentTitle(e.target.value)}
                      className="w-full text-xs rounded-xl bg-white border border-gray-200 p-2.5 outline-hidden dark:bg-gray-950 dark:border-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <textarea
                      placeholder="متن دیدگاه خود را بنویسید..."
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      rows={3}
                      className="w-full text-xs rounded-xl bg-white border border-gray-200 p-2.5 outline-hidden dark:bg-gray-950 dark:border-gray-800 dark:text-white"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingComment}
                    className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-[11px] font-bold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    {isSubmittingComment ? 'در حال ثبت دیدگاه...' : 'ارسال دیدگاه کالا'}
                  </button>
                </form>
              </div>

              {/* Reviews List */}
              <div className="lg:col-span-2 space-y-4">
                {comments.length > 0 ? (
                  comments.map((comment) => (
                    <div key={comment.id} className="p-4 rounded-2xl bg-white border border-gray-50 dark:bg-gray-950 dark:border-gray-900 text-right">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 font-bold px-2 py-0.5 rounded">
                            {comment.userName}
                          </span>
                          <span className="text-[10px] text-gray-400">{comment.date}</span>
                        </div>
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {[...Array(comment.rating)].map((_, i) => (
                            <Star key={i} size={11} className="fill-amber-500" />
                          ))}
                        </div>
                      </div>
                      {comment.title && <h5 className="text-xs font-black text-gray-900 dark:text-white mb-1">{comment.title}</h5>}
                      <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{comment.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 py-6 text-center">هنوز هیچ دیدگاهی برای این کالا ثبت نشده است.</p>
                )}
              </div>

            </div>
          )}

          {/* TAB 3: Q&A */}
          {activeTab === 'questions' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Question Form */}
              <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 dark:bg-gray-900/40 dark:border-gray-800">
                <h4 className="text-xs font-black text-gray-800 dark:text-white mb-3">ثبت پرسش جدید</h4>
                <form onSubmit={handleAddQuestion} className="space-y-3">
                  <textarea
                    placeholder="پرسش خود را در مورد کالا بپرسید..."
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    rows={3}
                    className="w-full text-xs rounded-xl bg-white border border-gray-200 p-2.5 outline-hidden dark:bg-gray-950 dark:border-gray-800 dark:text-white"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingQuestion}
                    className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-[11px] font-bold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    {isSubmittingQuestion ? 'در حال ثبت...' : 'ثبت پرسش جدید'}
                  </button>
                </form>
              </div>

              {/* Questions list */}
              <div className="lg:col-span-2 space-y-4">
                {questions.length > 0 ? (
                  questions.map((q) => (
                    <div key={q.id} className="p-4 rounded-2xl bg-white border border-gray-50 dark:bg-gray-950 dark:border-gray-900">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">پرسش از: {q.userName}</span>
                        <span className="text-[10px] text-gray-400">{q.date}</span>
                      </div>
                      <p className="text-xs font-medium text-gray-900 dark:text-white mb-2 pb-2 border-b border-gray-50 dark:border-gray-900">{q.question}</p>
                      {q.answer ? (
                        <div className="bg-emerald-50/20 p-2.5 rounded-xl border border-emerald-50/10 text-xs">
                          <p className="font-bold text-emerald-600 mb-1">پاسخ فروشگاه مدرن:</p>
                          <p className="text-gray-600 dark:text-gray-300">{q.answer}</p>
                        </div>
                      ) : (
                        <p className="text-[10px] text-gray-400 italic">هنوز پاسخی به این پرسش داده نشده است.</p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 py-6 text-center">هیچ پرسشی تا کنون برای این کالا ثبت نشده است.</p>
                )}
              </div>

            </div>
          )}

        </div>

        {/* Similar Products Grid */}
        {similarProducts.length > 0 && (
          <div className="mt-8 border-t border-gray-100 dark:border-gray-800 pt-6">
            <h3 className="text-sm font-black text-gray-800 dark:text-gray-200 mb-4">محصولات مشابه پیشنهادی</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {similarProducts.map((p) => {
                const discPrice = Math.round(p.price * (1 - p.discount / 100));
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedProductId(p.id);
                      window.scrollTo(0, 0);
                    }}
                    className="p-3 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800/80 rounded-xl cursor-pointer flex gap-3 items-center transition-colors border border-gray-100 dark:border-gray-800"
                  >
                    <img src={p.images[0]} alt={p.name} className="h-12 w-12 object-cover rounded-lg shrink-0" />
                    <div className="text-right">
                      <h4 className="text-xs font-bold text-gray-900 dark:text-white line-clamp-1">{p.name}</h4>
                      <p className="text-[11px] text-gray-500 font-mono mt-0.5">{discPrice.toLocaleString('fa-IR')} ریال</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
