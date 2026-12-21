import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

function SpiceDots({ level }) {
  const lv = Math.max(0, Math.min(3, Number(level) || 0));
  if (lv === 0) return <span className="small text-muted-warm">Mild</span>;
  return (
    <span className="spice-dots" title={`Spice level ${lv} of 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`spice-dot ${i <= lv ? 'filled' : ''}`}></span>
      ))}
    </span>
  );
}

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasOverride, setHasOverride] = useState(false);

  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') || 'All');
  const [category, setCategory] = useState('All');
  const [dietary, setDietary] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [selectedDish, setSelectedDish] = useState(null);

  useEffect(() => {
    const qCuisine = searchParams.get('cuisine');
    if (qCuisine) {
      setCuisine(qCuisine);
      setCategory('All');
    }
  }, [searchParams]);

  useEffect(() => {
    document.title = 'Menu · Sorath Dining — Kathiyawadi, Punjabi & Indo-Chinese';
    if (window.SorathApp) {
      window.SorathApp.initScrollReveals();
    }

    let cancelled = false;
    async function load() {
      if (!window.SorathStore) return;
      const menuData = await window.SorathStore.getMenu();
      if (cancelled) return;
      setAllItems(Array.isArray(menuData.items) ? menuData.items : []);
      setHasOverride(window.SorathStore.hasLocalOverride('menu'));
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const cuisines = useMemo(() => {
    const set = new Set();
    allItems.forEach((i) => i.cuisine && set.add(i.cuisine));
    return ['All', ...Array.from(set)];
  }, [allItems]);

  const categories = useMemo(() => {
    const scoped = cuisine === 'All' ? allItems : allItems.filter((i) => i.cuisine === cuisine);
    const set = new Set();
    scoped.forEach((i) => i.category && set.add(i.category));
    return ['All', ...Array.from(set)];
  }, [allItems, cuisine]);

  const dietaryTags = useMemo(() => {
    const set = new Set();
    allItems.forEach((i) => (i.dietary || []).forEach((d) => set.add(d)));
    return ['All', ...Array.from(set)];
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allItems.filter((item) => {
      if (cuisine !== 'All' && item.cuisine !== cuisine) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (dietary !== 'All' && !(item.dietary || []).includes(dietary)) return false;
      if (q) {
        const hay = [item.name, item.description, item.cuisine, item.category, (item.dietary || []).join(' ')]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sort === 'price-asc') return (a.price || 0) - (b.price || 0);
      if (sort === 'price-desc') return (b.price || 0) - (a.price || 0);
      if (sort === 'name-asc') return (a.name || '').localeCompare(b.name || '');
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
    return list;
  }, [allItems, cuisine, category, dietary, search, sort]);

  const formatINR = (price) =>
    window.SorathStore ? window.SorathStore.formatINR(price) : `₹${price}`;

  const openDishModal = (dish) => {
    setSelectedDish(dish);
    const modalEl = document.getElementById('dishDetailModal');
    if (modalEl && window.bootstrap && window.bootstrap.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  };

  const resetFilters = () => {
    setCuisine('All');
    setCategory('All');
    setDietary('All');
    setSearch('');
    setSort('featured');
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="row align-items-end g-3">
            <div className="col-lg-8 reveal">
              <span className="eyebrow mb-2">Pure Vegetarian · Multi-Cuisine</span>
              <h1 className="display-5 fw-bold mb-2">
                Our <span className="font-heritage fst-italic text-terracotta fw-semibold">Heritage Menu</span>
              </h1>
              <p className="text-secondary-warm mb-0" style={{ maxWidth: '60ch' }}>
                Filter seamlessly across <strong>Cuisine → Category → Dietary Tags</strong>, or search any dish instantly. Average meal ₹200–400 per person.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end reveal reveal-delay-1">
              {hasOverride && (
                <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis border border-warning-subtle me-2">
                  <i className="bi bi-pencil-fill me-1"></i>Studio Edits Active
                </span>
              )}
              <span className="acrylic-pill">
                <span className="veg-mark"></span> 100% Pure Veg Kitchen
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Multi-Hierarchy Filter Panel */}
      <section className="py-4 border-bottom bg-parchment-deep" style={{ borderColor: 'var(--border-subtle) !important' }}>
        <div className="container">
          <div className="fluent-card p-3 p-md-4">
            <div className="row g-3 align-items-center mb-3">
              <div className="col-lg-7">
                <div className="small fw-bold text-uppercase text-muted-warm mb-2" style={{ letterSpacing: '0.08em' }}>1. Choose Cuisine</div>
                <div className="d-flex flex-wrap gap-2" role="group" aria-label="Filter by cuisine">
                  {cuisines.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`filter-pill ${cuisine === c ? 'active' : ''}`}
                      onClick={() => {
                        setCuisine(c);
                        setCategory('All');
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-lg-5">
                <div className="small fw-bold text-uppercase text-muted-warm mb-2" style={{ letterSpacing: '0.08em' }}>Search Dishes</div>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search text-muted-warm"></i>
                  </span>
                  <input
                    type="search"
                    className="form-control border-start-0"
                    placeholder="Try 'rotlo', 'paneer', 'jain', 'noodles'..."
                    aria-label="Search menu dishes"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline-secondary" title="Clear all filters" onClick={resetFilters}>
                    Reset
                  </button>
                </div>
              </div>
            </div>

            <div className="row g-3 pt-3 border-top" style={{ borderColor: 'var(--border-subtle) !important' }}>
              <div className="col-md-6">
                <div className="small fw-bold text-uppercase text-muted-warm mb-2" style={{ letterSpacing: '0.08em' }}>2. Sub-Category</div>
                <div className="d-flex flex-wrap gap-2" role="group" aria-label="Filter by category">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-pill filter-pill-sub ${category === cat ? 'active' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-md-6">
                <div className="small fw-bold text-uppercase text-muted-warm mb-2" style={{ letterSpacing: '0.08em' }}>3. Dietary &amp; Highlight Tags</div>
                <div className="d-flex flex-wrap gap-2" role="group" aria-label="Filter by dietary tag">
                  {dietaryTags.map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`filter-pill ${dietary === d ? 'active' : ''}`}
                      onClick={() => setDietary(d)}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3 px-1 flex-wrap gap-2">
            <div className="small text-secondary-warm">
              {loading ? 'Loading menu...' : `Showing ${filteredItems.length} of ${allItems.length} dishes`}
            </div>
            <div className="d-flex align-items-center gap-2">
              <label htmlFor="menu-sort" className="small text-muted-warm mb-0">Sort:</label>
              <select
                id="menu-sort"
                className="form-select form-select-sm"
                style={{ width: 'auto' }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Dish Grid */}
      <main className="section-pad pt-4">
        <div className="container">
          <div className="row g-4" id="menu-grid">
            {loading ? (
              <div className="col-12 text-center py-5 text-muted-warm">Loading dishes...</div>
            ) : filteredItems.length === 0 ? (
              <div className="col-12">
                <div className="fluent-card p-5 text-center">
                  <i className="bi bi-search fs-1 text-terracotta mb-2 d-block"></i>
                  <h3 className="h5 fw-bold">No dishes match these filters</h3>
                  <p className="small text-secondary-warm mb-3">Try clearing your search or switching back to All Cuisines.</p>
                  <button type="button" className="btn btn-terracotta btn-sm" onClick={resetFilters}>
                    Show All Dishes
                  </button>
                </div>
              </div>
            ) : (
              filteredItems.map((item) => (
                <div key={item.id} className="col-md-6 col-lg-4">
                  <article className="fluent-card fluent-card-lift h-100 d-flex flex-column">
                    <div className="dish-img-wrap">
                      <img src={item.image} alt={item.name} loading="lazy" />
                      <span className="dish-cuisine-badge">{item.cuisine}</span>
                    </div>
                    <div className="p-3 p-lg-4 d-flex flex-column flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <div className="d-flex align-items-center gap-2">
                          <span className="veg-mark flex-shrink-0" title="Pure Vegetarian"></span>
                          <h3 className="h5 fw-bold mb-0">{item.name}</h3>
                        </div>
                        <span className="fw-bold text-terracotta flex-shrink-0">{formatINR(item.price)}</span>
                      </div>
                      <div className="small text-muted-warm mb-2">
                        {item.category} · <SpiceDots level={item.spiceLevel} />
                      </div>
                      <p className="small text-secondary-warm mb-3 flex-grow-1">{item.description}</p>
                      <div className="d-flex justify-content-between align-items-center gap-2 pt-2 border-top" style={{ borderColor: 'var(--border-subtle) !important' }}>
                        <div className="d-flex flex-wrap gap-1">
                          {(item.dietary || []).slice(0, 2).map((t) => (
                            <span key={t} className="diet-tag">{t}</span>
                          ))}
                        </div>
                        <div className="d-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-fluent-outline btn-sm py-1 px-2"
                            onClick={() => openDishModal(item)}
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            className="btn btn-terracotta btn-sm py-1 px-2"
                            onClick={() => addToCart(item)}
                          >
                            <i className="bi bi-plus-lg"></i> Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              ))
            )}
          </div>

          <div className="fluent-card p-4 mt-5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div>
              <h3 className="h5 fw-bold mb-1"><i className="bi bi-heart-pulse text-terracotta me-2"></i>Jain &amp; Low-Spice Customisation</h3>
              <p className="small text-secondary-warm mb-0">
                Almost all Kathiyawadi &amp; Punjabi curries marked <strong>Jain Available</strong> are prepared separately without onion, garlic, or root vegetables on request. Planning a family group of 12+? Call ahead for coordinated service.
              </p>
            </div>
            <a href="tel:09558526363" className="btn btn-terracotta flex-shrink-0">
              <i className="bi bi-telephone-fill me-1"></i> Call 095585 26363
            </a>
          </div>
        </div>
      </main>

      {/* Dish Detail Modal */}
      <div className="modal fade" id="dishDetailModal" tabIndex="-1" aria-labelledby="dishDetailTitle" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content border-0 overflow-hidden" style={{ borderRadius: '18px', boxShadow: 'var(--shadow-fluent-lg)' }}>
            <div className="row g-0">
              <div className="col-md-5 position-relative bg-parchment-deep">
                {selectedDish && (
                  <img
                    src={selectedDish.image}
                    alt={selectedDish.name}
                    className="w-100 h-100"
                    style={{ minHeight: '260px', objectFit: 'cover' }}
                  />
                )}
              </div>
              <div className="col-md-7 p-4 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="badge rounded-pill bg-light text-terracotta border">
                    {selectedDish ? `${selectedDish.cuisine} · ${selectedDish.category}` : ''}
                  </span>
                  <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <h2 className="h4 fw-bold mb-1" id="dishDetailTitle">{selectedDish?.name}</h2>
                <div className="fs-5 fw-bold text-terracotta mb-3">{selectedDish ? formatINR(selectedDish.price) : ''}</div>
                <p className="text-secondary-warm small mb-3">{selectedDish?.description}</p>
                <div className="d-flex flex-wrap gap-2 mb-4">
                  {(selectedDish?.dietary || []).map((tag) => (
                    <span key={tag} className="diet-tag">{tag}</span>
                  ))}
                  {selectedDish?.jainAvailable && (
                    <span className="diet-tag" style={{ background: '#E9F5EE', color: '#27593E' }}>Jain Available</span>
                  )}
                </div>
                <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <span className="small text-muted-warm">
                    <i className="bi bi-clock me-1"></i>Served 11 AM–3 PM &amp; 7 PM–11 PM
                  </span>
                  <a href="tel:09558526363" className="btn btn-terracotta btn-sm">
                    <i className="bi bi-telephone me-1"></i>Order / Book Table
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
