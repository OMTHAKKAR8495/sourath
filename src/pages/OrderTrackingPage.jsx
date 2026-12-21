import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const STEPS = [
  { key: 'placed', label: 'Order Placed', icon: 'bi-receipt' },
  { key: 'accepted', label: 'Accepted', icon: 'bi-check2-circle' },
  { key: 'preparing', label: 'Preparing', icon: 'bi-fire' },
  { key: 'ready', label: 'Ready to Serve', icon: 'bi-bell-fill' },
  { key: 'completed', label: 'Completed', icon: 'bi-emoji-smile-fill' },
];

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [order, setOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Live Order Tracking · Sorath Dining';
    if (!orderId) {
      setLoading(false);
      return;
    }

    async function fetchOrder() {
      try {
        if (token) {
          const res = await fetch(`${API_BASE}/api/orders/track/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`);
          if (res.ok) {
            const data = await res.json();
            setOrder(data.order);
            setOrderItems(data.order?.order_items || []);
          }
        } else if (isSupabaseConfigured && supabase) {
          const [{ data: ord }, { data: items }] = await Promise.all([
            supabase.from('orders').select('*').eq('id', orderId).maybeSingle(),
            supabase.from('order_items').select('*').eq('order_id', orderId),
          ]);
          if (ord) setOrder(ord);
          if (items) setOrderItems(items);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();

    if (!isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel(`order-track-${orderId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        (payload) => {
          setOrder(payload.new);
          window.SorathError?.showToast(`Order status updated: ${payload.new.order_status.toUpperCase()}`, 'info');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId, token]);

  if (loading) {
    return (
      <section className="section-pad">
        <div className="container text-center py-5 text-muted-warm">Loading your order status...</div>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="section-pad">
        <div className="container text-center py-5">
          <h1 className="h4 fw-bold mb-2">Order not found</h1>
          <p className="text-secondary-warm mb-4">We could not locate this order. Please check with our staff.</p>
          <Link to="/menu" className="btn btn-terracotta">Back to Menu</Link>
        </div>
      </section>
    );
  }

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === order.order_status)
  );

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: '820px' }}>
        <div className="fluent-card p-4 p-md-5 mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
            <div>
              <span className="badge rounded-pill bg-success-subtle text-success mb-2">
                <i className="bi bi-check-circle-fill me-1"></i>
                Payment {order.payment_status === 'paid' ? 'Confirmed' : order.payment_status}
              </span>
              <h1 className="h3 font-heritage fw-bold mb-1">Order {order.order_number}</h1>
              <div className="small text-secondary-warm">
                Table <strong>{order.table_number}</strong> · {new Date(order.created_at).toLocaleString()}
              </div>
            </div>
            <div className="text-md-end">
              <div className="small text-muted-warm">Total Paid</div>
              <div className="fs-4 fw-bold text-terracotta">₹{Number(order.total_amount).toFixed(2)}</div>
            </div>
          </div>

          {/* Live 5-Step Status Bar */}
          <div className="row g-2 text-center mb-4">
            {STEPS.map((step, idx) => {
              const active = idx <= currentIdx;
              return (
                <div key={step.key} className="col">
                  <div
                    className={`p-2 rounded-3 border ${
                      active ? 'bg-terracotta text-white border-0' : 'bg-parchment text-muted-warm'
                    }`}
                    style={active ? { backgroundColor: 'var(--accent-terracotta)' } : {}}
                  >
                    <i className={`bi ${step.icon} fs-5 d-block mb-1`}></i>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600 }}>{step.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <h2 className="h6 fw-bold mb-2">Ordered Items</h2>
          <div className="d-flex flex-column gap-2 mb-3">
            {orderItems.map((item) => (
              <div key={item.id} className="d-flex justify-content-between small border-bottom pb-2">
                <span>{item.item_name} × {item.quantity}</span>
                <span className="fw-semibold">₹{Number(item.total_price).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {order.special_instructions && (
            <div className="p-2 px-3 rounded-3 bg-parchment-deep small text-secondary-warm mb-4">
              <strong>Instructions:</strong> {order.special_instructions}
            </div>
          )}

          <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center pt-2">
            <span className="small text-muted-warm">
              <i className="bi bi-broadcast text-success me-1"></i>Live updates enabled — no refresh needed
            </span>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-fluent-outline btn-sm" onClick={() => window.print()}>
                <i className="bi bi-printer me-1"></i>Print Receipt
              </button>
              <Link to={`/menu?table=${order.table_number}`} className="btn btn-terracotta btn-sm">
                Order More for Table {order.table_number}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
