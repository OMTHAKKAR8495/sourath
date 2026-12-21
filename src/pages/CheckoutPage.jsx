import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    items,
    tableNumber,
    setTableNumber,
    isQrDetected,
    specialInstructions,
    setSpecialInstructions,
    subtotal,
    taxAmount,
    totalAmount,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [existingOrderNumber, setExistingOrderNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [counterOrder, setCounterOrder] = useState(null);
  const [billTerminated, setBillTerminated] = useState(false);
  const [billPaid, setBillPaid] = useState(false);

  useEffect(() => {
    document.title = 'Checkout · Sorath Dining';
  }, []);

  const handlePayNow = async (e) => {
    e.preventDefault();
    setPaymentError('');

    if (!tableNumber) {
      setPaymentError('Please select your restaurant table number.');
      return;
    }
    if (counterOrder) {
    return (
      <section className="section-pad">
        <div className="container" style={{ maxWidth: '640px' }}>
          <div className="fluent-card p-4 p-md-5 text-center">
            <i className="bi bi-check-circle-fill text-success fs-1 mb-3 d-block"></i>
            <span className="eyebrow mb-1">Order Sent to Kitchen</span>
            <h1 className="h3 font-heritage fw-bold mb-2">Order Number: {counterOrder.orderNumber}</h1>
            <p className="text-secondary-warm mb-3">
              Table <strong>{counterOrder.tableNumber}</strong> · Current Bill:{' '}
              <strong className="text-terracotta">₹{Number(counterOrder.totalAmount).toFixed(2)}</strong>
            </p>

            {!billTerminated ? (
              <>
                <p className="small text-secondary-warm mb-4">
                  Your food is being prepared! You can add more items during your meal, or terminate the bill when you are finished eating.
                </p>
                <div className="d-flex flex-wrap gap-2 justify-content-center">
                  <Link to={`/menu?table=${counterOrder.tableNumber}`} className="btn btn-fluent-outline">
                    + Add More Food
                  </Link>
                  <button
                    type="button"
                    className="btn btn-terracotta fw-semibold"
                    onClick={() => setBillTerminated(true)}
                  >
                    <i className="bi bi-receipt-cutoff me-1"></i> Finish Meal &amp; Terminate Bill
                  </button>
                </div>
              </>
            ) : !billPaid ? (
              <div className="text-start mt-3 pt-3 border-top">
                <h2 className="h5 fw-bold mb-3 text-center">Bill Terminated — Choose Payment Method</h2>
                <div className="d-flex flex-column gap-2 mb-3">
                  <label className="fluent-card p-3 d-flex align-items-center gap-2">
                    <input
                      type="radio"
                      name="finalPay"
                      value="online"
                      checked={paymentMethod === 'online'}
                      onChange={() => setPaymentMethod('online')}
                    />
                    <span className="small fw-semibold">Pay Online Now (Razorpay — UPI / Card / NetBanking)</span>
                  </label>
                  <label className="fluent-card p-3 d-flex align-items-center gap-2">
                    <input
                      type="radio"
                      name="finalPay"
                      value="counter"
                      checked={paymentMethod === 'counter'}
                      onChange={() => setPaymentMethod('counter')}
                    />
                    <span className="small fw-semibold">Pay at Counter</span>
                  </label>
                  <label className="fluent-card p-3 d-flex align-items-center gap-2">
                    <input
                      type="radio"
                      name="finalPay"
                      value="cash"
                      checked={paymentMethod === 'cash'}
                      onChange={() => setPaymentMethod('cash')}
                    />
                    <span className="small fw-semibold">Pay Cash</span>
                  </label>
                </div>
                <button
                  type="button"
                  className="btn btn-terracotta w-100 py-2 fw-bold"
                  onClick={() => {
                    setBillPaid(true);
                    window.SorathError?.showToast(
                      `Payment selected (${paymentMethod.toUpperCase()}) for Order ${counterOrder.orderNumber}`,
                      'success'
                    );
                  }}
                >
                  Confirm &amp; Pay ₹{Number(counterOrder.totalAmount).toFixed(2)}
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-3 bg-parchment-deep small text-espresso mt-3">
                <div className="fw-bold mb-1">Thank you for dining at Sorath!</div>
                Show Order Number <strong>{counterOrder.orderNumber}</strong> ({paymentMethod.toUpperCase()}) at the counter.
                <div className="mt-3">
                  <Link to={`/order/${counterOrder.orderId}?token=${encodeURIComponent(counterOrder.trackingToken || '')}`} className="btn btn-terracotta btn-sm">
                    View Live Order Status
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
      setPaymentError('Your cart is empty.');
      return;
    }

    setProcessing(true);
    try {
      if (paymentMethod === 'counter' || paymentMethod === 'cash') {
        const res = await fetch(`${API_BASE}/api/create-counter-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tableNumber,
            items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
            customerName,
            customerPhone,
            specialInstructions,
            paymentMethod,
          }),
        });
        const text = await res.text();
        const data = text ? JSON.parse(text) : {};
        if (!res.ok) {
          throw new Error(data.error || 'Could not place order.');
        }
        clearCart();
        setCounterOrder(data);
        window.SorathError?.showToast(`Order ${data.orderNumber} placed!`, 'success');
        setProcessing(false);
        return;
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error('Failed to load Razorpay payment gateway. Please check your internet connection.');
      }

      const res = await fetch(`${API_BASE}/api/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableNumber,
          items: items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity })),
          customerName,
          customerPhone,
          specialInstructions,
        }),
      });

      const text = await res.text();
      const orderData = text ? JSON.parse(text) : {};
      if (!res.ok) {
        throw new Error(orderData.error || 'Could not initiate payment order.');
      }

      const options = {
        key: orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Sorath Dining',
        description: `Table ${orderData.tableNumber} · Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: customerName || 'Guest',
          contact: customerPhone || '',
        },
        theme: {
          color: '#B84A27',
        },
        handler: async function (response) {
          try {
            const verifyRes = await fetch(`${API_BASE}/api/verify-payment`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: orderData.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || 'Payment verification failed.');
            }
            clearCart();
            window.SorathError?.showToast('Payment verified! Order sent to kitchen.', 'success');
            navigate(`/order/${orderData.orderId}`);
          } catch (err) {
            setPaymentError(err.message || 'Payment verification failed. Please contact staff.');
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: async function () {
            await fetch(`${API_BASE}/api/payment-failed`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: orderData.orderId,
                razorpay_order_id: orderData.razorpayOrderId,
                reason: 'Customer closed payment window',
              }),
            }).catch(() => {});
            setPaymentError('Payment was cancelled. You can retry whenever ready.');
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async function (resp) {
        await fetch(`${API_BASE}/api/payment-failed`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: orderData.orderId,
            razorpay_order_id: orderData.razorpayOrderId,
            reason: resp?.error?.description || 'Payment failed',
          }),
        }).catch(() => {});
        setPaymentError(resp?.error?.description || 'Payment failed. Please try another method.');
        setProcessing(false);
      });
      rzp.open();
    } catch (err) {
      setPaymentError(err.message || 'Something went wrong during checkout.');
      setProcessing(false);
    }
  };

  if (counterOrder) {
    return (
      <section className="section-pad">
        <div className="container" style={{ maxWidth: '640px' }}>
          <div className="fluent-card p-4 p-md-5 text-center">
            <i className="bi bi-check-circle-fill text-success fs-1 mb-3 d-block"></i>
            <span className="eyebrow mb-1">Order Sent to Kitchen</span>
            <h1 className="h3 font-heritage fw-bold mb-2">Order Number: {counterOrder.orderNumber}</h1>
            <p className="text-secondary-warm mb-3">
              Table <strong>{counterOrder.tableNumber}</strong> · Current Bill:{' '}
              <strong className="text-terracotta">₹{Number(counterOrder.totalAmount).toFixed(2)}</strong>
            </p>

            {!billTerminated ? (
              <>
                <p className="small text-secondary-warm mb-4">
                  Your food is being prepared! You can add more items during your meal, or terminate the bill when you are finished eating.
                </p>
                <div className="d-flex flex-wrap gap-2 justify-content-center">
                  <Link to={`/menu?table=${counterOrder.tableNumber}`} className="btn btn-fluent-outline">
                    + Add More Food
                  </Link>
                  <button
                    type="button"
                    className="btn btn-terracotta fw-semibold"
                    onClick={() => setBillTerminated(true)}
                  >
                    <i className="bi bi-receipt-cutoff me-1"></i> Finish Meal &amp; Terminate Bill
                  </button>
                </div>
              </>
            ) : !billPaid ? (
              <div className="text-start mt-3 pt-3 border-top">
                <h2 className="h5 fw-bold mb-3 text-center">Bill Terminated — Choose Payment Method</h2>
                <div className="d-flex flex-column gap-2 mb-3">
                  <label className="fluent-card p-3 d-flex align-items-center gap-2">
                    <input
                      type="radio"
                      name="finalPay"
                      value="online"
                      checked={paymentMethod === 'online'}
                      onChange={() => setPaymentMethod('online')}
                    />
                    <span className="small fw-semibold">Pay Online Now (Razorpay — UPI / Card / NetBanking)</span>
                  </label>
                  <label className="fluent-card p-3 d-flex align-items-center gap-2">
                    <input
                      type="radio"
                      name="finalPay"
                      value="counter"
                      checked={paymentMethod === 'counter'}
                      onChange={() => setPaymentMethod('counter')}
                    />
                    <span className="small fw-semibold">Pay at Counter</span>
                  </label>
                  <label className="fluent-card p-3 d-flex align-items-center gap-2">
                    <input
                      type="radio"
                      name="finalPay"
                      value="cash"
                      checked={paymentMethod === 'cash'}
                      onChange={() => setPaymentMethod('cash')}
                    />
                    <span className="small fw-semibold">Pay Cash</span>
                  </label>
                </div>
                <button
                  type="button"
                  className="btn btn-terracotta w-100 py-2 fw-bold"
                  onClick={() => {
                    setBillPaid(true);
                    window.SorathError?.showToast(
                      `Payment selected (${paymentMethod.toUpperCase()}) for Order ${counterOrder.orderNumber}`,
                      'success'
                    );
                  }}
                >
                  Confirm &amp; Pay ₹{Number(counterOrder.totalAmount).toFixed(2)}
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-3 bg-parchment-deep small text-espresso mt-3">
                <div className="fw-bold mb-1">Thank you for dining at Sorath!</div>
                Show Order Number <strong>{counterOrder.orderNumber}</strong> ({paymentMethod.toUpperCase()}) at the counter.
                <div className="mt-3">
                  <Link to={`/order/${counterOrder.orderId}?token=${encodeURIComponent(counterOrder.trackingToken || '')}`} className="btn btn-terracotta btn-sm">
                    View Live Order Status
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="section-pad">
        <div className="container text-center py-5">
          <i className="bi bi-bag-x fs-1 text-terracotta mb-3 d-block"></i>
          <h1 className="h3 font-heritage fw-bold mb-2">Your cart is empty</h1>
          <p className="text-secondary-warm mb-4">Add some delicious Kathiyawadi, Punjabi, or Indo-Chinese dishes first.</p>
          <Link to="/menu" className="btn btn-terracotta">Browse Menu</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section-pad">
      <div className="container">
        <div className="mb-4">
          <span className="eyebrow mb-1">Dine-In Checkout</span>
          <h1 className="display-6 fw-bold">Complete Your Order</h1>
        </div>

        {paymentError && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>{paymentError}</div>
          </div>
        )}

        <div className="row g-4">
          <div className="col-lg-7">
            <form onSubmit={handlePayNow} className="fluent-card p-4 p-md-5">
              <h2 className="h5 fw-bold mb-3">1. Table &amp; Guest Details</h2>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Table Number *</label>
                {isQrDetected && tableNumber ? (
                  <div className="p-2 px-3 rounded-3 bg-parchment-deep border d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-espresso">
                      <i className="bi bi-qr-code-scan text-terracotta me-2"></i>Table {tableNumber}
                    </span>
                    <span className="badge bg-success-subtle text-success">Auto-detected from QR</span>
                  </div>
                ) : (
                  <select
                    className="form-select"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    required
                  >
                    <option value="">Select your table...</option>
                    {['01', '02', '03', '04', '05', '06'].map((t) => (
                      <option key={t} value={t}>Table {t}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label htmlFor="chk-name" className="form-label small fw-semibold">Your Name *</label>
                  <input
                    id="chk-name"
                    type="text"
                    className="form-control"
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="chk-phone" className="form-label small fw-semibold">Phone Number *</label>
                  <input
                    id="chk-phone"
                    type="tel"
                    className="form-control"
                    placeholder="10-digit mobile"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-3 p-2 px-3 rounded-3 bg-parchment-deep border d-flex justify-content-between align-items-center small">
                <span className="fw-semibold text-espresso">Bill Number</span>
                <span className="text-muted-warm">Auto-generated when order is placed</span>
              </div>

              <div className="mb-4">
                <label htmlFor="chk-notes" className="form-label small fw-semibold">Special Cooking Instructions</label>
                <textarea
                  id="chk-notes"
                  className="form-control"
                  rows={2}
                  placeholder="Jain, less spicy, extra butter, etc."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                ></textarea>
              </div>

              <button
                type="button"
                className="btn btn-terracotta w-100 py-2 fw-bold"
                disabled={processing}
                onClick={async () => {
                  setPaymentError('');
                  if (!tableNumber) {
                    setPaymentError('Please select your restaurant table number.');
                    return;
                  }
                  if (customerName.trim().length < 2) {
                    setPaymentError('Please enter your name.');
                    return;
                  }
                  if (customerPhone.replace(/\D/g, '').length < 10) {
                    setPaymentError('Please enter a valid 10-digit phone number.');
                    return;
                  }
                  setProcessing(true);
                  try {
                    const res = await fetch(`${API_BASE}/api/create-counter-order`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        tableNumber,
                        items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
                        customerName,
                        customerPhone,
                        specialInstructions,
                        paymentMethod: 'dine_in_open',
                        existingOrderNumber: existingOrderNumber.trim() || undefined,
                      }),
                    });
                    const text = await res.text();
                    const data = text ? JSON.parse(text) : {};
                    if (!res.ok) throw new Error(data.error || 'Could not place order.');
                    clearCart();
                    setCounterOrder(data);
                    window.SorathError?.showToast(`Order ${data.orderNumber} sent to kitchen!`, 'success');
                  } catch (err) {
                    setPaymentError(err.message);
                  } finally {
                    setProcessing(false);
                  }
                }}
              >
                {processing ? 'Placing Order...' : `Place Order & Send to Kitchen (₹${totalAmount.toFixed(2)})`}
              </button>
            </form>
          </div>

          <div className="col-lg-5">
            <div className="fluent-card p-4">
              <h2 className="h5 fw-bold mb-3">Order Summary</h2>
              <div className="d-flex flex-column gap-2 mb-3">
                {items.map((item) => (
                  <div key={item.id} className="d-flex justify-content-between small">
                    <span>{item.name} × {item.quantity}</span>
                    <span className="fw-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <hr />
              <div className="d-flex justify-content-between small text-secondary-warm mb-1">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between small text-secondary-warm mb-2">
                <span>GST (5%)</span>
                <span>₹{taxAmount.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between fw-bold fs-5 text-espresso pt-2 border-top">
                <span>Total</span>
                <span className="text-terracotta">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
