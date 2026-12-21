import React, { useEffect, useState } from 'react';

const DEMO_PIN = '2026';

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('sorath_studio_unlocked') === '1');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const [menuData, setMenuData] = useState({ items: [] });
  const [memoData, setMemoData] = useState({ memos: [] });
  const [activeTab, setActiveTab] = useState('menu');

  // Dish form state
  const [editDishId, setEditDishId] = useState('');
  const [dishName, setDishName] = useState('');
  const [dishCuisine, setDishCuisine] = useState('Kathiyawadi');
  const [dishPrice, setDishPrice] = useState('');
  const [dishCategory, setDishCategory] = useState('');
  const [dishSpice, setDishSpice] = useState(1);
  const [dishDiet, setDishDiet] = useState('');
  const [dishImage, setDishImage] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishFeatured, setDishFeatured] = useState(false);

  // Memo form state
  const [memoType, setMemoType] = useState('Announcement');
  const [memoTitle, setMemoTitle] = useState('');
  const [memoAuthor, setMemoAuthor] = useState('Sorath Team');
  const [memoBody, setMemoBody] = useState('');
  const [memoPinned, setMemoPinned] = useState(true);

  const loadAll = async () => {
    if (!window.SorathStore) return;
    const [m, mem] = await Promise.all([
      window.SorathStore.getMenu(),
      window.SorathStore.getMemos(),
    ]);
    setMenuData(m);
    setMemoData(mem);
  };

  useEffect(() => {
    document.title = 'Owner Studio · Sorath Dining (Static Demo)';
    if (unlocked) {
      loadAll();
    }
  }, [unlocked]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === DEMO_PIN) {
      sessionStorage.setItem('sorath_studio_unlocked', '1');
      setPinError(false);
      setUnlocked(true);
    } else {
      setPinError(true);
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem('sorath_studio_unlocked');
    setUnlocked(false);
    setPin('');
  };

  const resetDishForm = () => {
    setEditDishId('');
    setDishName('');
    setDishCuisine('Kathiyawadi');
    setDishPrice('');
    setDishCategory('');
    setDishSpice(1);
    setDishDiet('');
    setDishImage('');
    setDishDesc('');
    setDishFeatured(false);
  };

  const handleSaveDish = (e) => {
    e.preventDefault();
    const priceNum = Number(dishPrice);
    if (dishName.trim().length < 2 || !priceNum || priceNum < 10 || !dishCategory.trim() || !dishDesc.trim()) {
      window.SorathError?.showToast('Please fill in all required dish fields.', 'warning');
      return;
    }

    const dietary = dishDiet
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem = {
      id: editDishId || `dish-${Date.now()}`,
      name: dishName.trim(),
      cuisine: dishCuisine,
      category: dishCategory.trim(),
      price: priceNum,
      spiceLevel: Number(dishSpice) || 0,
      dietary,
      jainAvailable: dietary.some((d) => d.toLowerCase().includes('jain')),
      featured: dishFeatured,
      available: true,
      image: dishImage.trim() || 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
      description: dishDesc.trim(),
    };

    const items = [...(menuData.items || [])];
    if (editDishId) {
      const idx = items.findIndex((i) => i.id === editDishId);
      if (idx >= 0) items[idx] = newItem;
    } else {
      items.unshift(newItem);
    }

    const updated = { ...menuData, items };
    setMenuData(updated);
    window.SorathStore?.saveMenu(updated);
    window.SorathError?.showToast(editDishId ? 'Dish updated in Studio!' : 'New dish added to Menu!', 'success');
    resetDishForm();
  };

  const handleEditDish = (item) => {
    setEditDishId(item.id);
    setDishName(item.name || '');
    setDishCuisine(item.cuisine || 'Kathiyawadi');
    setDishPrice(String(item.price || ''));
    setDishCategory(item.category || '');
    setDishSpice(item.spiceLevel ?? 1);
    setDishDiet((item.dietary || []).join(', '));
    setDishImage(item.image || '');
    setDishDesc(item.description || '');
    setDishFeatured(Boolean(item.featured));
  };

  const handleDeleteDish = (id) => {
    const items = (menuData.items || []).filter((i) => i.id !== id);
    const updated = { ...menuData, items };
    setMenuData(updated);
    window.SorathStore?.saveMenu(updated);
    window.SorathError?.showToast('Dish removed.', 'info');
  };

  const handleSaveMemo = (e) => {
    e.preventDefault();
    if (memoTitle.trim().length < 2 || memoBody.trim().length < 2) {
      window.SorathError?.showToast('Please enter a headline and message.', 'warning');
      return;
    }
    const newMemo = {
      id: `mem-${Date.now()}`,
      type: memoType,
      badge: memoType,
      title: memoTitle.trim(),
      body: memoBody.trim(),
      author: memoAuthor.trim() || 'Sorath Team',
      date: new Date().toISOString().slice(0, 10),
      pinned: memoPinned,
    };
    const memos = [newMemo, ...(memoData.memos || [])];
    const updated = { ...memoData, memos };
    setMemoData(updated);
    window.SorathStore?.saveMemos(updated);
    window.SorathError?.showToast('Memo published to board!', 'success');
    setMemoTitle('');
    setMemoBody('');
  };

  const handleDeleteMemo = (id) => {
    const memos = (memoData.memos || []).filter((m) => m.id !== id);
    const updated = { ...memoData, memos };
    setMemoData(updated);
    window.SorathStore?.saveMemos(updated);
    window.SorathError?.showToast('Memo removed.', 'info');
  };

  const handleResetAll = async () => {
    window.SorathStore?.resetResource('menu');
    window.SorathStore?.resetResource('memos');
    await loadAll();
    window.SorathError?.showToast('All Studio edits reset to default JSON.', 'info');
  };

  if (!unlocked) {
    return (
      <section id="pin-gate-section" className="section-pad">
        <div className="container">
          <div className="fluent-card pin-gate-card p-4 p-md-5 text-center">
            <span className="eyebrow mb-2">Owner Studio · Static Demo</span>
            <h1 className="h3 font-heritage fw-bold mb-2">Enter Studio PIN</h1>
            <p className="small text-secondary-warm mb-4">
              Manage live Menu dishes, Memos &amp; Guest Memories in your browser. Demo PIN: <strong className="text-terracotta">2026</strong>
            </p>
            <form onSubmit={handlePinSubmit} noValidate>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                className="form-control pin-input mb-2"
                placeholder="••••"
                autoComplete="off"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
              />
              {pinError && (
                <div className="small text-danger fw-semibold mb-3">
                  Incorrect PIN. Try demo PIN <strong>2026</strong>.
                </div>
              )}
              <button type="submit" className="btn btn-terracotta w-100 mt-2">
                <i className="bi bi-unlock-fill me-1"></i> Unlock Studio
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <main className="section-pad pt-4">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <span className="eyebrow mb-1">Owner Studio · Browser LocalStorage Mode</span>
            <h1 className="h2 fw-bold mb-0">Menu &amp; Memo Manager</h1>
            <p className="small text-secondary-warm mb-0">
              Changes save immediately in your browser and reflect on Home, Menu &amp; Memos pages. Export JSON to update static files permanently.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-fluent-outline btn-sm"
              onClick={() => window.SorathStore?.exportJson('menu', menuData)}
            >
              <i className="bi bi-download me-1"></i>Export menu.json
            </button>
            <button
              type="button"
              className="btn btn-fluent-outline btn-sm"
              onClick={() => window.SorathStore?.exportJson('memos', memoData)}
            >
              <i className="bi bi-download me-1"></i>Export memos.json
            </button>
            <button type="button" className="btn btn-outline-danger btn-sm rounded-pill" onClick={handleResetAll}>
              <i className="bi bi-arrow-counterclockwise me-1"></i>Reset to Default
            </button>
            <button type="button" className="btn btn-fluent-outline btn-sm" onClick={handleLock}>
              <i className="bi bi-lock-fill me-1"></i>Lock
            </button>
          </div>
        </div>

        {/* Studio Tabs */}
        <ul className="nav nav-pills gap-2 mb-4" role="tablist">
          <li className="nav-item" role="presentation">
            <button
              className={`filter-pill ${activeTab === 'menu' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveTab('menu')}
            >
              <i className="bi bi-journal-richtext me-1"></i>Menu Dishes ({(menuData.items || []).length})
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className={`filter-pill ${activeTab === 'memos' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveTab('memos')}
            >
              <i className="bi bi-megaphone me-1"></i>Memos &amp; Memories ({(memoData.memos || []).length})
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className={`filter-pill ${activeTab === 'qa' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveTab('qa')}
            >
              <i className="bi bi-shield-check me-1"></i>QA &amp; Error Handling
            </button>
          </li>
        </ul>

        {activeTab === 'menu' && (
          <div className="row g-4">
            <div className="col-lg-4">
              <div className="fluent-card p-4">
                <h2 className="h6 fw-bold mb-3">{editDishId ? 'Edit Dish' : 'Add New Dish'}</h2>
                <form onSubmit={handleSaveDish} noValidate>
                  <div className="mb-2">
                    <label htmlFor="dish-name" className="form-label small fw-semibold">Dish Name *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      id="dish-name"
                      value={dishName}
                      onChange={(e) => setDishName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <label htmlFor="dish-cuisine" className="form-label small fw-semibold">Cuisine *</label>
                      <select
                        className="form-select form-select-sm"
                        id="dish-cuisine"
                        value={dishCuisine}
                        onChange={(e) => setDishCuisine(e.target.value)}
                      >
                        <option value="Kathiyawadi">Kathiyawadi</option>
                        <option value="Punjabi">Punjabi</option>
                        <option value="Indo-Chinese">Indo-Chinese</option>
                        <option value="Beverages & Desserts">Beverages &amp; Desserts</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label htmlFor="dish-price" className="form-label small fw-semibold">Price (₹) *</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        id="dish-price"
                        min="10"
                        max="10000"
                        value={dishPrice}
                        onChange={(e) => setDishPrice(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="row g-2 mb-2">
                    <div className="col-7">
                      <label htmlFor="dish-category" className="form-label small fw-semibold">Category *</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        id="dish-category"
                        placeholder="e.g., Heritage Curries"
                        value={dishCategory}
                        onChange={(e) => setDishCategory(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-5">
                      <label htmlFor="dish-spice" className="form-label small fw-semibold">Spice (0–3)</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        id="dish-spice"
                        min="0"
                        max="3"
                        value={dishSpice}
                        onChange={(e) => setDishSpice(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mb-2">
                    <label htmlFor="dish-diet" className="form-label small fw-semibold">Dietary Tags (comma-separated)</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      id="dish-diet"
                      placeholder="Signature, Jain Available"
                      value={dishDiet}
                      onChange={(e) => setDishDiet(e.target.value)}
                    />
                  </div>
                  <div className="mb-2">
                    <label htmlFor="dish-image" className="form-label small fw-semibold">Image URL</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      id="dish-image"
                      placeholder="https://..."
                      value={dishImage}
                      onChange={(e) => setDishImage(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="dish-desc" className="form-label small fw-semibold">Description *</label>
                    <textarea
                      className="form-control form-control-sm"
                      id="dish-desc"
                      rows={2}
                      value={dishDesc}
                      onChange={(e) => setDishDesc(e.target.value)}
                      required
                    ></textarea>
                  </div>
                  <div className="form-check mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="dish-featured"
                      checked={dishFeatured}
                      onChange={(e) => setDishFeatured(e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="dish-featured">
                      Feature on Home Page
                    </label>
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-terracotta btn-sm flex-grow-1">
                      {editDishId ? 'Update Dish' : 'Save Dish'}
                    </button>
                    {editDishId && (
                      <button type="button" className="btn btn-fluent-outline btn-sm" onClick={resetDishForm}>
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="fluent-card p-3 p-md-4">
                <div className="table-responsive">
                  <table className="table table-hover align-middle small mb-0">
                    <thead>
                      <tr>
                        <th>Dish</th>
                        <th>Cuisine</th>
                        <th>Price</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(menuData.items || []).map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="fw-bold text-espresso">{item.name}</div>
                            <div className="text-muted-warm" style={{ fontSize: '0.75rem' }}>{item.category}</div>
                          </td>
                          <td><span className="badge bg-light text-dark border">{item.cuisine}</span></td>
                          <td className="fw-bold text-terracotta">₹{item.price}</td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary me-1"
                              onClick={() => handleEditDish(item)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDeleteDish(item.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'memos' && (
          <div className="row g-4">
            <div className="col-lg-4">
              <div className="fluent-card p-4">
                <h2 className="h6 fw-bold mb-3">Publish Memo / Notice</h2>
                <form onSubmit={handleSaveMemo} noValidate>
                  <div className="mb-2">
                    <label htmlFor="memo-type" className="form-label small fw-semibold">Type</label>
                    <select
                      className="form-select form-select-sm"
                      id="memo-type"
                      value={memoType}
                      onChange={(e) => setMemoType(e.target.value)}
                    >
                      <option value="Announcement">Announcement</option>
                      <option value="Hours Clarification">Hours Clarification</option>
                      <option value="Guest Memory">Guest Memory</option>
                    </select>
                  </div>
                  <div className="mb-2">
                    <label htmlFor="memo-title" className="form-label small fw-semibold">Headline *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      id="memo-title"
                      value={memoTitle}
                      onChange={(e) => setMemoTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-2">
                    <label htmlFor="memo-author" className="form-label small fw-semibold">Author</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      id="memo-author"
                      value={memoAuthor}
                      onChange={(e) => setMemoAuthor(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="memo-body" className="form-label small fw-semibold">Message *</label>
                    <textarea
                      className="form-control form-control-sm"
                      id="memo-body"
                      rows={3}
                      value={memoBody}
                      onChange={(e) => setMemoBody(e.target.value)}
                      required
                    ></textarea>
                  </div>
                  <div className="form-check mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="memo-pinned"
                      checked={memoPinned}
                      onChange={(e) => setMemoPinned(e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="memo-pinned">
                      Pin to top &amp; Home teaser
                    </label>
                  </div>
                  <button type="submit" className="btn btn-terracotta btn-sm w-100">
                    Publish Memo
                  </button>
                </form>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="d-flex flex-column gap-3">
                {(memoData.memos || []).map((m) => (
                  <div key={m.id} className="fluent-card p-3 d-flex justify-content-between align-items-start gap-3">
                    <div>
                      <div className="small text-terracotta fw-semibold mb-1">
                        {m.type} {m.pinned ? '· Pinned' : ''} · {m.date}
                      </div>
                      <h3 className="h6 fw-bold mb-1">{m.title}</h3>
                      <p className="small text-secondary-warm mb-0">{m.body}</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger flex-shrink-0"
                      onClick={() => handleDeleteMemo(m.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'qa' && (
          <div className="fluent-card p-4">
            <h2 className="h5 fw-bold mb-2">QA &amp; Error Handling Verification</h2>
            <p className="small text-secondary-warm mb-3">
              Test the global Warm Fluent toast notification system and localStorage persistence.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-terracotta btn-sm"
                onClick={() => window.SorathError?.showToast('Success toast verified!', 'success')}
              >
                Trigger Success Toast
              </button>
              <button
                type="button"
                className="btn btn-fluent-outline btn-sm"
                onClick={() => window.SorathError?.showToast('Warning toast verified!', 'warning')}
              >
                Trigger Warning Toast
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
