import React, { useEffect, useMemo, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import StaffLoginPage from './StaffLoginPage.jsx';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export default function AdminDashboardPage() {
  const { user, profile, session, loading: authLoading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);

  // New Table form
  const [newTableNum, setNewTableNum] = useState('');
  const [newTableCap, setNewTableCap] = useState(4);
  const [newTableZone, setNewTableZone] = useState('Indoor AC Hall');

  // New Staff form
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState('kitchen');

  const fetchAll = async () => {
    if (!supabase) return;
    const [{ data: ords }, { data: tbls }, { data: items }] = await Promise.all([
      supabase.from('orders').select('*, order_items(*), payments(*)').order('created_at', { ascending: false }).limit(200),
      supabase.from('restaurant_tables').select('*').order('table_number', { ascending: true }),
      supabase.from('menu_items').select('*').order('created_at', { ascending: false }),
    ]);
    if (ords) setOrders(ords);
    if (tbls) setTables(tbls);
    if (items) setMenuItems(items);
  };

  useEffect(() => {
    document.title = 'Admin Dashboard · Sorath Dining';
    if (isSupabaseConfigured && supabase && profile?.role === 'admin') {
      fetchAll();
    }
  }, [profile]);

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.payment_status === 'paid');
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const monthStr = now.toISOString().slice(0, 7);

    const totalSales = paid.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const dailySales = paid
      .filter((o) => o.created_at?.startsWith(todayStr))
      .reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const monthlySales = paid
      .filter((o) => o.created_at?.startsWith(monthStr))
      .reduce((s, o) => s + Number(o.total_amount || 0), 0);

    return { totalSales, dailySales, monthlySales, totalOrders: orders.length, paidCount: paid.length };
  }, [orders]);

  if (authLoading) {
    return <div className="container py-5 text-center text-muted-warm">Verifying admin access...</div>;
  }

  if (!user || !profile || profile.role !== 'admin') {
    return <StaffLoginPage redirectTo="/admin-dashboard" title="Admin Dashboard Login" />;
  }

  const handleAddTable = async (e) => {
    e.preventDefault();
    const num = newTableNum.trim().padStart(2, '0');
    if (!num) return;
    const { error } = await supabase.from('restaurant_tables').insert({
      table_number: num,
      display_name: `Table ${num}`,
      capacity: Number(newTableCap) || 4,
      zone: newTableZone,
      is_active: true,
    });
    if (error) {
      window.SorathError?.showToast(error.message, 'danger');
    } else {
      window.SorathError?.showToast(`Table ${num} added!`, 'success');
      setNewTableNum('');
      fetchAll();
    }
  };

  const handleDeleteTable = async (id) => {
    const { error } = await supabase.from('restaurant_tables').delete().eq('id', id);
    if (!error) fetchAll();
  };

  const downloadQr = (tableNumber) => {
    const canvas = document.getElementById(`qr-canvas-${tableNumber}`);
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `sorath-table-${tableNumber}-qr.png`;
    a.click();
  };

  const toggleMenuAvailability = async (item) => {
    const { error } = await supabase
      .from('menu_items')
      .update({ is_available: !item.is_available })
      .eq('id', item.id);
    if (!error) fetchAll();
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/api/admin/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          fullName: staffName,
          email: staffEmail,
          password: staffPassword,
          role: staffRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create staff');
      window.SorathError?.showToast('Staff account created!', 'success');
      setStaffName('');
      setStaffEmail('');
      setStaffPassword('');
    } catch (err) {
      window.SorathError?.showToast(err.message, 'danger');
    }
  };

  return (
    <section className="section-pad pt-4">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <span className="eyebrow mb-1">Admin Control Center</span>
            <h1 className="h2 fw-bold mb-0">Sorath Dining Management</h1>
          </div>
          <button type="button" className="btn btn-fluent-outline btn-sm" onClick={signOut}>
            Sign Out ({profile.full_name})
          </button>
        </div>

        {/* Sales Stats */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <div className="fluent-card p-3">
              <div className="small text-muted-warm">Total Sales</div>
              <div className="fs-4 fw-bold text-terracotta">₹{stats.totalSales.toFixed(2)}</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="fluent-card p-3">
              <div className="small text-muted-warm">Today&apos;s Sales</div>
              <div className="fs-4 fw-bold text-espresso">₹{stats.dailySales.toFixed(2)}</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="fluent-card p-3">
              <div className="small text-muted-warm">Monthly Sales</div>
              <div className="fs-4 fw-bold text-espresso">₹{stats.monthlySales.toFixed(2)}</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="fluent-card p-3">
              <div className="small text-muted-warm">Paid Orders</div>
              <div className="fs-4 fw-bold text-success">{stats.paidCount} / {stats.totalOrders}</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <ul className="nav nav-pills gap-2 mb-4">
          {[
            { id: 'orders', label: 'Orders & Payments' },
            { id: 'tables', label: 'Tables & QR Codes' },
            { id: 'menu', label: 'Menu Availability' },
            { id: 'staff', label: 'Staff Accounts' },
          ].map((t) => (
            <li key={t.id} className="nav-item">
              <button
                type="button"
                className={`filter-pill ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            </li>
          ))}
        </ul>

        {activeTab === 'orders' && (
          <div className="fluent-card p-3 p-md-4">
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Table</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Kitchen Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="fw-bold">{o.order_number}</td>
                      <td>
                        <div className="fw-semibold text-espresso">{o.customer_name || 'Guest'}</div>
                        {o.customer_phone && (
                          <div className="text-muted-warm" style={{ fontSize: '0.75rem' }}>{o.customer_phone}</div>
                        )}
                      </td>
                      <td>Table {o.table_number}</td>
                      <td>{(o.order_items || []).map((i) => `${i.item_name}×${i.quantity}`).join(', ')}</td>
                      <td className="fw-bold text-terracotta">₹{Number(o.total_amount).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${o.payment_status === 'paid' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning-emphasis'}`}>
                          {o.payment_status}
                        </span>
                      </td>
                      <td><span className="badge bg-light text-dark border">{o.order_status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'tables' && (
          <div className="row g-4">
            <div className="col-lg-4">
              <div className="fluent-card p-4">
                <h2 className="h6 fw-bold mb-3">Add Restaurant Table</h2>
                <form onSubmit={handleAddTable}>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold">Table Number</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g., 07"
                      value={newTableNum}
                      onChange={(e) => setNewTableNum(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold">Capacity</label>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      value={newTableCap}
                      onChange={(e) => setNewTableCap(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Zone</label>
                    <select className="form-select form-select-sm" value={newTableZone} onChange={(e) => setNewTableZone(e.target.value)}>
                      <option value="Indoor AC Hall">Indoor AC Hall</option>
                      <option value="Outdoor Evening Patio">Outdoor Evening Patio</option>
                      <option value="Family Booth">Family Booth</option>
                    </select>
                  </div>
                  <button type="submit" className="btn btn-terracotta btn-sm w-100">Add Table &amp; Generate QR</button>
                </form>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="row g-3">
                {tables.map((t) => {
                  const qrUrl = `${window.location.origin}/menu?table=${t.table_number}`;
                  return (
                    <div key={t.id} className="col-sm-6 col-md-4">
                      <div className="fluent-card p-3 text-center">
                        <div className="fw-bold text-espresso mb-1">{t.display_name}</div>
                        <div className="small text-muted-warm mb-2">{t.zone} · {t.capacity} seats</div>
                        <div className="d-flex justify-content-center mb-2">
                          <QRCodeCanvas id={`qr-canvas-${t.table_number}`} value={qrUrl} size={120} />
                        </div>
                        <div className="d-flex gap-1 justify-content-center">
                          <button type="button" className="btn btn-fluent-outline btn-sm py-1 px-2" onClick={() => downloadQr(t.table_number)}>
                            <i className="bi bi-download"></i> QR
                          </button>
                          <button type="button" className="btn btn-outline-danger btn-sm py-1 px-2" onClick={() => handleDeleteTable(t.id)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="fluent-card p-3 p-md-4">
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Cuisine</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map((item) => (
                    <tr key={item.id}>
                      <td className="fw-bold">{item.name}</td>
                      <td>{item.cuisine}</td>
                      <td>₹{item.price}</td>
                      <td>
                        <span className={`badge ${item.is_available ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                          {item.is_available ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-fluent-outline"
                          onClick={() => toggleMenuAvailability(item)}
                        >
                          {item.is_available ? 'Mark Unavailable' : 'Mark Available'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'staff' && (
          <div className="fluent-card p-4" style={{ maxWidth: '480px' }}>
            <h2 className="h6 fw-bold mb-3">Create Kitchen / Admin Staff Account</h2>
            <form onSubmit={handleCreateStaff}>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Full Name</label>
                <input type="text" className="form-control form-control-sm" value={staffName} onChange={(e) => setStaffName(e.target.value)} required />
              </div>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Email</label>
                <input type="email" className="form-control form-control-sm" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} required />
              </div>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Password</label>
                <input type="password" className="form-control form-control-sm" value={staffPassword} onChange={(e) => setStaffPassword(e.target.value)} required />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Role</label>
                <select className="form-select form-select-sm" value={staffRole} onChange={(e) => setStaffRole(e.target.value)}>
                  <option value="kitchen">Kitchen Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <button type="submit" className="btn btn-terracotta btn-sm w-100">Create Staff Account</button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
