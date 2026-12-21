import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import StaffLoginPage from './StaffLoginPage.jsx';

export default function WaiterDashboardPage() {
  const { user, profile, loading: authLoading, signOut } = useAuth();
  const [tables, setTables] = useState([]);
  const [requests, setRequests] = useState([]);

  const fetchAll = async () => {
    if (!supabase) return;
    const [{ data: tbls }, { data: reqs }] = await Promise.all([
      supabase.from('restaurant_tables').select('*').order('table_number', { ascending: true }),
      supabase.from('table_requests').select('*').eq('status', 'open').order('created_at', { ascending: false }),
    ]);
    if (tbls) setTables(tbls);
    if (reqs) setRequests(reqs);
  };

  useEffect(() => {
    document.title = 'Waiter & Floor Service · Sorath Dining';
    if (isSupabaseConfigured && supabase && profile) {
      fetchAll();
    }
  }, [profile]);

  if (authLoading) {
    return <div className="container py-5 text-center text-muted-warm">Checking staff credentials...</div>;
  }

  if (!user || !profile || !['kitchen', 'admin'].includes(profile.role)) {
    return <StaffLoginPage redirectTo="/waiter" title="Waiter & Service Login" />;
  }

  const updateTableStatus = async (tableId, nextStatus) => {
    await supabase.from('restaurant_tables').update({ table_status: nextStatus }).eq('id', tableId);
    fetchAll();
  };

  const resolveRequest = async (reqId) => {
    await supabase.from('table_requests').update({ status: 'resolved' }).eq('id', reqId);
    fetchAll();
  };

  return (
    <section className="section-pad pt-4">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <span className="eyebrow mb-1">Floor &amp; Table Service</span>
            <h1 className="h3 fw-bold mb-0">Waiter Dashboard</h1>
          </div>
          <button type="button" className="btn btn-fluent-outline btn-sm" onClick={signOut}>
            Sign Out ({profile.full_name})
          </button>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            <h2 className="h5 fw-bold mb-3">Restaurant Floor Plan</h2>
            <div className="row g-3">
              {tables.map((t) => {
                const status = t.table_status || 'available';
                const badgeClass =
                  status === 'available'
                    ? 'bg-success-subtle text-success'
                    : status === 'occupied'
                    ? 'bg-danger-subtle text-danger'
                    : 'bg-warning-subtle text-warning-emphasis';
                return (
                  <div key={t.id} className="col-sm-6 col-md-4">
                    <div className="fluent-card p-3 h-100 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-bold text-espresso">{t.display_name}</span>
                          <span className={`badge ${badgeClass}`}>{status}</span>
                        </div>
                        <div className="small text-muted-warm mb-3">{t.zone} · {t.capacity} seats</div>
                      </div>
                      <div className="d-flex flex-column gap-1">
                        <Link to={`/menu?table=${t.table_number}`} className="btn btn-terracotta btn-sm">
                          + Create Order
                        </Link>
                        <div className="d-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-outline-success btn-sm flex-grow-1"
                            onClick={() => updateTableStatus(t.id, 'available')}
                          >
                            Free
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-warning btn-sm flex-grow-1"
                            onClick={() => updateTableStatus(t.id, 'cleaning')}
                          >
                            Clean
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="col-lg-4">
            <h2 className="h5 fw-bold mb-3">Open Table Requests ({requests.length})</h2>
            <div className="d-flex flex-column gap-2">
              {requests.length === 0 ? (
                <div className="fluent-card p-4 text-center small text-muted-warm">No pending table requests</div>
              ) : (
                requests.map((r) => (
                  <div key={r.id} className="fluent-card p-3 d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-bold small text-espresso">Table {r.table_number}</div>
                      <div className="small text-terracotta text-uppercase fw-semibold">{r.request_type}</div>
                    </div>
                    <button type="button" className="btn btn-sm btn-terracotta" onClick={() => resolveRequest(r.id)}>
                      Resolve
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
