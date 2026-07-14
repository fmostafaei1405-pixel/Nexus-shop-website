import React from 'react';
import { Product } from '../types';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart, wishlist, toggleWishlist, setSelectedProductId } = useApp();

  const isWishlisted = wishlist.includes(product.id);
  const discountedPrice = Math.round(product.price * (1 - product.discount / 100));

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      productId: product.id,
      productName: product.name,
      productImage: product.images[0],
      price: product.price,
      discount: product.discount,
      quantity: 1,
      color: product.colors[0],
      size: product.sizes[0],
      sellerName: product.sellerName
    });
  };

  return (
    <div 
      onClick={() => setSelectedProductId(product.id)}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-xs hover:shadow-xl hover:border-gray-200/80 transition-all duration-300 dark:border-gray-800/80 dark:bg-gray-900 cursor-pointer"
    >
      
      {/* Wishlist toggle */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        className="absolute top-3 left-3 z-10 p-2 bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 backdrop-blur-md rounded-full text-gray-400 hover:text-red-500 shadow-sm transition-all active:scale-90"
      >
        <Heart size={16} className={isWishlisted ? 'fill-red-500 text-red-500' : ''} />
      </button>

      {/* Product Image */}
      <div className="relative mb-3 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gray-50 dark:bg-gray-800/40">
        <img
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {product.discount > 0 && (
          <span className="absolute bottom-2 right-2 rounded-lg bg-red-500 px-2 py-0.5 text-xs font-black text-white">
            {product.discount}%-
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1.5 flex-1">
        {/* Brand & Rating */}
        <div className="flex items-center justify-between text-[11px] text-gray-400 dark:text-gray-500">
          <span className="font-bold">{product.brand.toUpperCase()}</span>
          <div className="flex items-center gap-0.5 text-amber-500">
            <Star size={11} className="fill-amber-500" />
            <span className="font-medium">{product.rating}</span>
          </div>
        </div>

        {/* Product Title */}
        <h3 className="text-xs sm:text-sm font-extrabold text-gray-800 dark:text-gray-100 leading-relaxed line-clamp-2 min-h-10 group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors">
          {product.name}
        </h3>
        
        {/* Seller Name */}
        <span className="text-[10px] text-gray-400 dark:text-gray-500">فروشنده: {product.sellerName}</span>
      </div>

      {/* Pricing and Action */}
      <div className="mt-4 border-t border-gray-50 dark:border-gray-800/50 pt-3 flex items-end justify-between gap-2">
        <div className="flex flex-col text-right">
          {product.discount > 0 && (
            <span className="text-[11px] text-gray-400 dark:text-gray-500 line-through font-mono">
              {product.price.toLocaleString('fa-IR')}
            </span>
          )}
          <span className="text-sm font-black text-gray-900 dark:text-white">
            {discountedPrice.toLocaleString('fa-IR')} <span className="text-[10px] text-gray-500">ریال</span>
          </span>
        </div>

        {/* Add to Cart icon button */}
        <button
          onClick={handleAddToCart}
          className="p-2.5 rounded-xl bg-gray-50 hover:bg-red-500 text-gray-700 hover:text-white transition-all active:scale-95 dark:bg-gray-800 dark:text-gray-300 cursor-pointer"
          title="افزودن به سبد خرید"
        >
          <ShoppingCart size={16} />
        </button>
      </div>

    </div>
  );
};
