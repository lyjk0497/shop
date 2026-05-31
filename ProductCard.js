import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProductCard.css';

export default function ProductCard({ product, onAddToCart }) {
  const [hovered, setHovered] = useState(false);
  const [added, setAdded] = useState(false);
  const navigate = useNavigate();

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : null;

  async function handleAdd(e) {
    e.stopPropagation();
    if (!onAddToCart) return;
    const sizes = product.sizes ? product.sizes.split(',') : ['42'];
    await onAddToCart(product.id, sizes[Math.floor(sizes.length / 2)]);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div
      className={`product-card ${hovered ? 'hovered' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      {/* Badges */}
      <div className="card-badges">
        {product.is_featured === 1 && <span className="badge badge-featured">⭐ مميز</span>}
        {discount && <span className="badge badge-sale">-{discount}%</span>}
      </div>

      {/* Image */}
      <div className="card-img-wrap">
        <img
          src={product.image_url}
          alt={product.name}
          className="card-img"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'; }}
        />
        <div className="card-overlay">
          <button
            className={`quick-add ${added ? 'added' : ''}`}
            onClick={handleAdd}
          >
            {added ? '✓ تمت الإضافة!' : '🛒 أضف للسلة'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="card-info">
        <div className="card-brand">{product.brand}</div>
        <h3 className="card-name">{product.name}</h3>
        <div className="card-rating">
          {'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}
          <span className="rating-count">({product.reviews_count})</span>
        </div>
        <div className="card-price">
          <span className="price-current">{product.price} $</span>
          {product.original_price && (
            <span className="price-original">{product.original_price} $</span>
          )}
        </div>
      </div>
    </div>
  );
}
