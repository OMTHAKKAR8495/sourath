import React, { useEffect, useMemo, useState } from 'react';

export default function MemoPage() {
  const [memos, setMemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [hasOverride, setHasOverride] = useState(false);

  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = 'Memos & Guest Memories · Sorath Dining, Airport Circle';
    if (window.SorathApp) {
      window.SorathApp.initScrollReveals();
    }

    let cancelled = false;
    async function load() {
      if (!window.SorathStore) return;
      const memoData = await window.SorathStore.getMemos();
      if (cancelled) return;
      setMemos(Array.isArray(memoData.memos) ? memoData.memos : []);
      setHasOverride(window.SorathStore.hasLocalOverride('memos'));
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filterTypes = useMemo(() => {
    return ['All', 'Pinned', ...Array.from(new Set(memos.map((m) => m.type).filter(Boolean)))];
  }, [memos]);

  const filteredMemos = useMemo(() => {
    const list = memos.filter((m) => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Pinned') return Boolean(m.pinned);
      return m.type === activeFilter;
    });
    return [...list].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  }, [memos, activeFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Please share your name (at least 2 characters).';
    if (title.trim().length < 2) nextErrors.title = 'Please add a brief headline.';
    if (body.trim().length < 2) nextErrors.body = 'Please write a short memory.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const newMemo = {
      id: `mem-guest-${Date.now()}`,
      type: 'Guest Memory',
      badge: 'Guest Memory',
      title: title.trim(),
      body: body.trim(),
      author: name.trim(),
      date: new Date().toISOString().slice(0, 10),
      pinned: false,
    };

    const updatedMemos = [newMemo, ...memos];
    setMemos(updatedMemos);

    if (window.SorathStore) {
      const currentData = await window.SorathStore.getMemos();
      window.SorathStore.saveMemos({ ...currentData, memos: updatedMemos });
      setHasOverride(window.SorathStore.hasLocalOverride('memos'));
    }

    if (window.SorathError) {
      window.SorathError.showToast('Your memory has been pinned to the board!', 'success');
    }

    setName('');
    setTitle('');
    setBody('');
    setErrors({});
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="row align-items-end g-3">
            <div className="col-lg-8 reveal">
              <span className="eyebrow mb-2">Board &amp; Community</span>
              <h1 className="display-5 fw-bold mb-2">
                Memos, Hours &amp; <span className="font-heritage fst-italic text-terracotta fw-semibold">Guest Memories</span>
              </h1>
              <p className="text-secondary-warm mb-0" style={{ maxWidth: '60ch' }}>
                Pinned announcements from Airport Circle, seating updates, and notes shared by families who grew up with <em>Shree Sorath Kathiyawadi</em>.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end reveal reveal-delay-1">
              {hasOverride && (
                <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                  <i className="bi bi-pencil-fill me-1"></i>Studio / Guest Edits Active
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="section-pad">
        <div className="container">
          <div className="notice-hours p-3 p-md-4 mb-4 d-flex gap-3 align-items-start reveal">
            <i className="bi bi-clock-fill text-warning fs-4 mt-1 flex-shrink-0"></i>
            <div>
              <h2 className="h6 fw-bold text-espresso mb-1">Unified Split-Shift Hours Notice (vs. Older 2:00 PM Google Listings)</h2>
              <p className="small text-secondary-warm mb-0">
                Sorath Dining Airport Circle operates on a single dependable daily schedule: <strong>Lunch 11:00 AM – 3:00 PM</strong> and <strong>Dinner 7:00 PM – 11:00 PM</strong>. Older cached map entries showing a 2:00 PM afternoon close are outdated — our kitchen stays open smoothly until 3:00 PM (last order 2:45 PM).
              </p>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-4">
            {filterTypes.map((t) => (
              <button
                key={t}
                type="button"
                className={`filter-pill ${activeFilter === t ? 'active' : ''}`}
                onClick={() => setActiveFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="row g-4">
            <div className="col-lg-8">
              <div className="d-flex flex-column gap-3">
                {loading ? (
                  <div className="text-center py-5 text-muted-warm">Loading notices &amp; memories...</div>
                ) : filteredMemos.length === 0 ? (
                  <div className="fluent-card p-4 text-center text-muted-warm small">No memos match this filter yet.</div>
                ) : (
                  filteredMemos.map((m) => {
                    const isHours = m.type === 'Hours Clarification';
                    const isMemory = m.type === 'Guest Memory';
                    return (
                      <article key={m.id} className={`${isHours ? 'notice-hours' : 'fluent-card'} p-4`}>
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                          <div className="d-flex align-items-center gap-2">
                            {m.pinned && (
                              <span className="badge rounded-pill bg-dark text-white">
                                <i className="bi bi-pin-angle-fill text-brass me-1"></i>Pinned
                              </span>
                            )}
                            <span className={`diet-chip ${isHours ? 'spicy' : isMemory ? 'jain' : 'signature'}`}>
                              {m.badge || m.type}
                            </span>
                          </div>
                          <span className="small text-muted-warm">{m.date}</span>
                        </div>
                        <h3 className={`h5 ${isMemory ? 'font-heritage fst-italic' : 'fw-bold'} mb-2`}>{m.title}</h3>
                        <p className="small text-secondary-warm mb-3">{m.body}</p>
                        <div className="small fw-semibold text-espresso d-flex align-items-center gap-2">
                          <i className={`bi ${isMemory ? 'bi-chat-heart text-terracotta' : 'bi-megaphone text-brass'}`}></i>
                          <span>{m.author || 'Sorath Team'}</span>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="fluent-card p-4 position-sticky" style={{ top: '96px' }}>
                <span className="eyebrow mb-2">Community Wall</span>
                <h2 className="h5 fw-bold mb-1">Share a Sorath Memory</h2>
                <p className="small text-secondary-warm mb-3">
                  Visited us back in our <em>Shree Sorath Kathiyawadi</em> days or enjoyed a recent evening patio dinner? Pin a note below (saved live in your browser demo).
                </p>

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="mem-name" className="form-label small fw-semibold">Your Name &amp; Area</label>
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.name ? 'is-invalid' : ''}`}
                      id="mem-name"
                      placeholder="e.g., Priya Patel · Karelibaug"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>
                  <div className="mb-3">
                    <label htmlFor="mem-title" className="form-label small fw-semibold">Short Headline</label>
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.title ? 'is-invalid' : ''}`}
                      id="mem-title"
                      placeholder="e.g., Best bajra rotlo after landing!"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                    {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                  </div>
                  <div className="mb-3">
                    <label htmlFor="mem-body" className="form-label small fw-semibold">Your Note</label>
                    <textarea
                      className={`form-control form-control-sm ${errors.body ? 'is-invalid' : ''}`}
                      id="mem-body"
                      rows={4}
                      placeholder="Tell us about your favourite dish or evening memory..."
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                    ></textarea>
                    {errors.body && <div className="invalid-feedback">{errors.body}</div>}
                  </div>
                  <button type="submit" className="btn btn-terracotta btn-sm w-100">
                    <i className="bi bi-pin-angle-fill me-1"></i> Pin Memory to Board
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
