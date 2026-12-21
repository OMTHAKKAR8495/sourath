import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    items,
    tableNumber,
    setTableNumber,
    isQrDetected,
    specialInstructions,
    setSpecialInstructions,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    taxAmount,
    totalAmount,
    itemCount,
  } = useCart();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-end"
      style={{ zIndex: 1080, backgroundColor: 'rgba(43, 33, 27, 0.45)', backdropFilter: 'blur(4px)' }}
      onClick={() => setIsCartOpen(false)}
    >
      <div
        className="bg-parchment h-100 d-flex flex-column shadow-lg"
        style={{ width: '100%', maxWidth: '420px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3 px-4 border-bottom d-flex justify-content-between align-items-center bg-white">
          <div>
            <h2 className="h5 font-heritage fw-bold mb-0">Your Dining Cart</h2>
            <span className="small text-muted-warm">{itemCount} item{itemCount === 1 ? '' : 's'} · Dine-in Order</span>
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Close cart"
            onClick={() => setIsCartOpen(false)}
          ></button>
        </div>

        <div className="p-3 px-4 border-bottom bg-parchment-deep">
          <div className="d-flex justify-content-between align-items-center">
            <span className="small fw-bold text-espresso">
              <i className="bi bi-qr-code-scan text-terracotta me-1"></i>
              {isQrDetected && tableNumber ? `Table ${tableNumber} (QR Detected)` : 'Select Table Number'}
            </span>
            {!isQrDetected && (
              <select
                className="form-select form-select-sm"
                style={{ width: 'auto' }}
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
              >
                <option value="">Choose Table...</option>
                {['01', '02', '03', '04', '05', '06'].map((t) => (
                  <option key={t} value={t}>Table {t}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="flex-grow-1 overflow-auto p-3 px-4">
          {items.length === 0 ? (
            <div className="text-center py-5 text-muted-warm">
              <i className="bi bi-bag fs-1 d-block mb-2 text-terracotta opacity-50"></i>
              <p className="small mb-3">Your cart is empty. Add signature dishes from our menu!</p>
              <button
                type="button"
                className="btn btn-terracotta btn-sm"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/menu');
                }}
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {items.map((item) => (
                <div key={item.id} className="fluent-card p-3 d-flex gap-2 align-items-center">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="rounded-3 flex-shrink-0"
                    style={{ width: '52px', height: '52px', objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="fw-bold small text-espresso text-truncate">{item.name}</div>
                    <div className="small text-terracotta fw-semibold">₹{item.price}</div>
                  </div>
                  <div className="d-flex align-items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary px-2 py-0"
                      onClick={() => updateQuantity(item.id, -1)}
                    >
                      -
                    </button>
                    <span className="small fw-bold px-1">{item.quantity}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary px-2 py-0"
                      onClick={() => updateQuantity(item.id, 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm text-danger ms-1 p-0"
                      title="Remove item"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}

              <div className="mt-2">
                <label htmlFor="cart-instructions" className="form-label small fw-semibold text-espresso">
                  Special Cooking Instructions
                </label>
                <textarea
                  id="cart-instructions"
                  className="form-control form-control-sm"
                  rows={2}
                  placeholder="e.g., Less spicy, Jain preparation, extra butter..."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                ></textarea>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-3 px-4 border-top bg-white">
            <div className="d-flex justify-content-between small text-secondary-warm mb-1">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between small text-secondary-warm mb-2">
              <span>GST (5%)</span>
              <span>₹{taxAmount.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between fw-bold text-espresso fs-6 mb-3 pt-2 border-top">
              <span>Total</span>
              <span className="text-terracotta">₹{totalAmount.toFixed(2)}</span>
            </div>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-fluent-outline w-50 py-2 fw-semibold"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/menu');
                }}
              >
                + Add More
              </button>
              <button
                type="button"
                className="btn btn-terracotta w-50 py-2 fw-semibold"
                onClick={handleCheckout}
              >
                Checkout <i className="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
