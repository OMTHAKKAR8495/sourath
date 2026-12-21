import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import StaffLoginPage from './StaffLoginPage.jsx';

function playNewOrderChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Ignore audio autoplay restrictions
  }
}

const COLUMNS = [
  { key: 'preparing', title: '1. Preparing Orders', statuses: ['placed', 'accepted', 'preparing'], next: 'completed', btnLabel: 'Mark as Completed', btnClass: 'btn-terracotta' },
  { key: 'completed', title: '2. Completed Orders', statuses: ['ready', 'completed'], next: null, btnLabel: null, btnClass: '' },
];

export default function KitchenDashboardPage() {
  const { user, profile, loading: authLoading, signOut } = useAuth();
  const [orders, setOrders] = useState([]);
  const [newAlert, setNewAlert] = useState(false);

  const fetchOrders = async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
      .limit(100);
    if (data) setOrders(data);
  };

  useEffect(() => {
    document.title = 'Kitchen Display System · Sorath Dining';
    if (!isSupabaseConfigured || !supabase || !profile) return;

    fetchOrders();

    const channel = supabase
      .channel('kitchen-live-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.new?.payment_status === 'paid') {
            if (payload.eventType === 'INSERT' || (payload.eventType === 'UPDATE' && payload.old?.payment_status !== 'paid')) {
              playNewOrderChime();
              setNewAlert(true);
              setTimeout(() => setNewAlert(false), 6000);
            }
          }
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile]);

  if (authLoading) {
    return <div className="container py-5 text-center text-muted-warm">Checking kitchen credentials...</div>;
  }

  if (!user || !profile || !['kitchen', 'admin'].includes(profile.role)) {
    return <StaffLoginPage redirectTo="/kitchen" title="Kitchen Display Login" />;
  }

  const updateOrderStatus = async (orderId, nextStatus) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('orders')
      .update({ order_status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    if (error) {
      window.SorathError?.showToast(error.message, 'danger');
    } else {
      fetchOrders();
    }
  };

  const toggleUrgent = async (ord) => {
    if (!supabase) return;
    await supabase.from('orders').update({ is_urgent: !ord.is_urgent }).eq('id', ord.id);
    fetchOrders();
  };

  const rejectOrder = async (ord) => {
    const reason = window.prompt('Enter rejection reason (e.g., Item out of stock):');
    if (!reason || !reason.trim()) return;
    await supabase
      .from('orders')
      .update({ order_status: 'cancelled', rejection_reason: reason.trim(), updated_at: new Date().toISOString() })
      .eq('id', ord.id);
    fetchOrders();
  };

  const elapsedMinutes = (createdAt) => {
    const diff = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));
    return `${diff}m`;
  };

  return (
    <section className="section-pad pt-4">
      <div className="container-fluid px-3 px-lg-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <span className="eyebrow mb-1">Kitchen Display System (Live)</span>
            <h1 className="h3 fw-bold mb-0">
              Active Kitchen Orders
              {newAlert && (
                <span className="badge bg-danger ms-2 animate-pulse">
                  <i className="bi bi-bell-fill me-1"></i>New Paid Order!
                </span>
              )}
            </h1>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="acrylic-pill">
              <span className="status-dot open"></span>
              <span>Realtime Connected</span>
            </span>
            <button type="button" className="btn btn-fluent-outline btn-sm" onClick={signOut}>
              Sign Out ({profile.full_name})
            </button>
          </div>
        </div>

        <div className="row g-4">
          {COLUMNS.map((col) => {
            const colOrders = orders.filter((o) => col.statuses.includes(o.order_status));
            return (
              <div key={col.key} className="col-12 col-lg-6">
                <div className="fluent-card p-3 p-md-4 h-100 bg-parchment-deep">
                  <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                    <h2 className="h5 fw-bold mb-0">{col.title}</h2>
                    <span className="badge rounded-pill bg-dark fs-6">{colOrders.length}</span>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    {colOrders.length === 0 ? (
                      <div className="text-center py-5 small text-muted-warm">No orders</div>
                    ) : (
                      colOrders.map((ord) => (
                        <div key={ord.id} className="fluent-card p-3 p-md-4 bg-white">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <span className="badge bg-terracotta text-white mb-1" style={{ backgroundColor: 'var(--accent-terracotta)' }}>
                                Table {ord.table_number}
                              </span>
                              <div className="fw-bold text-espresso">{ord.order_number}</div>
                            </div>
                            <span className={`badge ${ord.payment_status === 'paid' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning-emphasis'}`}>
                              {ord.payment_status === 'paid' ? 'PAID' : 'PAY LATER'}
                            </span>
                          </div>

                          <div className="small text-muted-warm mb-2 d-flex justify-content-between">
                            <span>{new Date(ord.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            <span className="fw-semibold text-terracotta">
                              <i className="bi bi-stopwatch me-1"></i>{elapsedMinutes(ord.created_at)}
                              {ord.is_urgent && <span className="badge bg-danger ms-1">URGENT</span>}
                            </span>
                          </div>

                          <ul className="list-unstyled small mb-2 border-top pt-2">
                            {(ord.order_items || []).map((item) => (
                              <li key={item.id} className="d-flex justify-content-between fw-semibold">
                                <span>{item.item_name}</span>
                                <span>× {item.quantity}</span>
                              </li>
                            ))}
                          </ul>

                          {ord.special_instructions && (
                            <div className="p-2 rounded bg-warning-subtle text-warning-emphasis small mb-2">
                              <strong>Note:</strong> {ord.special_instructions}
                            </div>
                          )}

                          <div className="d-flex justify-content-between align-items-center small fw-bold mb-2 pt-1 border-top">
                            <span>Total</span>
                            <span>₹{Number(ord.total_amount).toFixed(2)}</span>
                          </div>

                          {col.next && (
                            <div className="d-flex flex-column gap-1">
                              <button
                                type="button"
                                className={`btn ${col.btnClass} btn-sm w-100`}
                                onClick={() => updateOrderStatus(ord.id, col.next)}
                              >
                                {col.btnLabel}
                              </button>
                              <div className="d-flex gap-1">
                                <button
                                  type="button"
                                  className="btn btn-outline-warning btn-sm flex-grow-1"
                                  onClick={() => toggleUrgent(ord)}
                                >
                                  {ord.is_urgent ? 'Unmark Urgent' : 'Urgent'}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary btn-sm"
                                  onClick={() => window.print()}
                                  title="Print Kitchen Ticket"
                                >
                                  <i className="bi bi-printer"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline-danger btn-sm"
                                  onClick={() => rejectOrder(ord)}
                                  title="Reject Order"
                                >
                                  <i className="bi bi-x-circle"></i>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
