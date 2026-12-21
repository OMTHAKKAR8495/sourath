import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const [featuredDishes, setFeaturedDishes] = useState([]);
  const [loadingDishes, setLoadingDishes] = useState(true);
  const [blogPosts, setBlogPosts] = useState([]);
  const [pinnedMemos, setPinnedMemos] = useState([]);

  useEffect(() => {
    document.title = 'Sorath Dining · Airport Circle, Vadodara — Tradition, served better.';
    if (window.SorathApp) {
      window.SorathApp.initScrollReveals();
      window.SorathApp.initFlipCards();
      window.SorathApp.initBeforeAfterSlider();
      window.SorathApp.initLiveStatus();
    }

    let cancelled = false;
    async function loadData() {
      if (!window.SorathStore) return;
      const [menuData, blogData, memoData] = await Promise.all([
        window.SorathStore.getMenu(),
        window.SorathStore.getBlog(),
        window.SorathStore.getMemos(),
      ]);
      if (cancelled) return;

      const items = (menuData.items || []).filter((item) => item.featured && item.available !== false);
      const list = (items.length ? items : menuData.items || []).slice(0, 3);
      setFeaturedDishes(list);
      setLoadingDishes(false);

      setBlogPosts((blogData.posts || []).slice(0, 2));

      let pinned = (memoData.memos || []).filter((m) => m.pinned).slice(0, 2);
      if (!pinned.length) pinned = (memoData.memos || []).slice(0, 2);
      setPinnedMemos(pinned);

      setTimeout(() => {
        const dishGrid = document.getElementById('home-featured-dishes');
        if (dishGrid && window.SorathApp) {
          window.SorathApp.observeNewReveals(dishGrid);
        }
      }, 0);
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const formatINR = (price) =>
    window.SorathStore ? window.SorathStore.formatINR(price) : `₹${price}`;

  return (
    <>
      {/* HERO SECTION */}
      <header className="hero-home">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6 reveal">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="acrylic-pill">
                  <svg width="16" height="16" viewBox="0 0 24 24" className="text-terracotta" aria-hidden="true">
                    <circle className="flight-pin-ring" cx="12" cy="12" r="7" fill="none" stroke="#B84A27" strokeWidth="1.6" />
                    <circle cx="12" cy="12" r="3.5" fill="#B84A27" />
                  </svg>
                  Near Milan Party Plot · New VIP Road
                </span>
                <span className="acrylic-pill" data-live-status="full">
                  <span className="status-dot open"></span>
                  <span className="status-text">11 AM–3 PM · 7 PM–11 PM</span>
                </span>
              </div>

              <h1 className="display-4 fw-extrabold mb-3" style={{ lineHeight: 1.08 }}>
                <span className="d-block">Tradition,</span>
                <span className="font-heritage fst-italic text-terracotta fw-semibold">served better.</span>
              </h1>

              <p className="lead text-secondary-warm mb-4" style={{ maxWidth: '52ch' }}>
                Formerly <strong>Shree Sorath Kathiyawadi</strong>, now reimagined as a warm, renovated multi-cuisine family restaurant right by <strong>Airport Circle, Vadodara</strong> — pairing authentic Kathiyawadi roots with Punjabi favourites, Indo-Chinese classics, and breezy outdoor evening seating.
              </p>

              <div className="d-flex flex-wrap gap-3 align-items-center mb-4">
                <Link to="/menu" className="btn btn-terracotta px-4 py-2 d-inline-flex align-items-center gap-2">
                  Explore Menu
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="steam-curl" aria-hidden="true">
                    <path d="M8 16 C6 13, 10 10, 8 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    <path d="M12 16 C10 13, 14 10, 12 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    <path d="M16 16 C14 13, 18 10, 16 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                </Link>
                <Link to="/story" className="btn btn-fluent-outline px-4 py-2">
                  <i className="bi bi-compass me-1"></i> See the Transformation
                </Link>
              </div>

              <div className="d-flex flex-wrap gap-4 pt-2 border-top" style={{ borderColor: 'var(--border-subtle) !important' }}>
                <div>
                  <div className="fw-bold fs-5 text-espresso">₹200–400</div>
                  <div className="small text-muted-warm">Per person · Family value</div>
                </div>
                <div>
                  <div className="fw-bold fs-5 text-espresso">3.7 <i className="bi bi-star-fill text-brass fs-6"></i></div>
                  <div className="small text-muted-warm">186 Google reviews</div>
                </div>
                <div>
                  <div className="fw-bold fs-5 text-espresso">2 Spaces</div>
                  <div className="small text-muted-warm">Renovated indoor &amp; patio</div>
                </div>
              </div>
            </div>

            <div className="col-lg-6 reveal reveal-delay-1">
              <div className="hero-visual-frame">
                <img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80"
                  alt="Warm renovated dining hall at Sorath Dining Airport Circle"
                />
                <div className="hero-scrim"></div>
                <div className="hero-badge-top">
                  <i className="bi bi-stars text-brass"></i> Newly Renovated · Airport Circle
                </div>
                <div className="hero-floating-card">
                  <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
                    <div>
                      <div className="small text-terracotta fw-bold text-uppercase" style={{ letterSpacing: '0.08em' }}>
                        Split-Shift Family Dining
                      </div>
                      <div className="fw-bold text-espresso">Lunch 11:00 AM – 3:00 PM &nbsp;·&nbsp; Dinner 7:00 PM – 11:00 PM</div>
                    </div>
                    <Link to="/contact" className="btn btn-espresso btn-sm flex-shrink-0">
                      Directions <i className="bi bi-arrow-right ms-1"></i>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* AIRPORT CIRCLE FLIGHT STRIP */}
      <section className="flight-strip py-3" aria-label="Sorath Dining Quick Facts">
        <div className="container">
          <div className="row g-2 align-items-center justify-content-between">
            <div className="col-6 col-md-3">
              <div className="flight-strip-item">
                <span className="flight-strip-icon"><i className="bi bi-airplane-fill"></i></span>
                <div>
                  <div className="small text-uppercase opacity-75" style={{ fontSize: '0.66rem', letterSpacing: '0.1em' }}>Location Code</div>
                  <div className="fw-bold small">BDQ · Airport Circle</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="flight-strip-item">
                <span className="flight-strip-icon"><i className="bi bi-clock-history"></i></span>
                <div>
                  <div className="small text-uppercase opacity-75" style={{ fontSize: '0.66rem', letterSpacing: '0.1em' }}>Daily Shifts</div>
                  <div className="fw-bold small">11–3 PM &amp; 7–11 PM</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="flight-strip-item">
                <span className="flight-strip-icon"><i className="bi bi-signpost-split"></i></span>
                <div>
                  <div className="small text-uppercase opacity-75" style={{ fontSize: '0.66rem', letterSpacing: '0.1em' }}>Sister Branch</div>
                  <div className="fw-bold small">Waghodia Chokdi</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="flight-strip-item">
                <span className="flight-strip-icon"><i className="bi bi-telephone-inbound-fill"></i></span>
                <div>
                  <div className="small text-uppercase opacity-75" style={{ fontSize: '0.66rem', letterSpacing: '0.1em' }}>Reserve / Enquiry</div>
                  <div className="fw-bold small">
                    <a href="tel:09558526363" className="text-white text-decoration-none">095585 26363</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HERITAGE 3D FLIP CARDS */}
      <section className="section-pad">
        <div className="container">
          <div className="row align-items-end mb-4 reveal">
            <div className="col-lg-8">
              <span className="eyebrow mb-2">Three Pillars of Sorath</span>
              <h2 className="display-6 fw-bold mb-1">Flip to uncover our heritage &amp; promise</h2>
              <p className="text-secondary-warm mb-0">Hover or tap any card to see how classic Kathiyawadi soul evolved into a calmer multi-cuisine experience.</p>
            </div>
            <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
              <Link to="/story" className="btn btn-fluent-outline btn-sm">
                Read Full Story <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-4 reveal">
              <div className="flip-card" aria-label="Flip card: Kathiyawadi Roots">
                <div className="flip-card-inner">
                  <div className="flip-card-front">
                    <img src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80" alt="Authentic Kathiyawadi thali and curries" />
                    <span className="flip-hint"><i className="bi bi-arrow-repeat"></i> Flip</span>
                    <div className="flip-card-front-overlay">
                      <span className="small text-brass fw-bold text-uppercase" style={{ letterSpacing: '0.1em' }}>Chapter 01</span>
                      <h3 className="h4 text-white font-heritage mb-0">Kathiyawadi Roots</h3>
                    </div>
                  </div>
                  <div className="flip-card-back">
                    <div>
                      <span className="badge rounded-pill mb-3" style={{ background: 'rgba(198,155,75,0.22)', color: '#F2D59B' }}>Formerly Shree Sorath</span>
                      <h3 className="h4 text-white font-heritage mb-3">Unchanged Spice Ratios</h3>
                      <p className="small opacity-85 mb-0">Hand-patted bajra rotla finished with cow ghee, fresh-pounded lasan chutney, tangy sev tameta, and ember-roasted ringna no olo — prepared fresh for both 11 AM and 7 PM shifts.</p>
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top border-light border-opacity-25 small">
                      <span>Jain options available</span>
                      <span className="text-brass fw-bold">Signature Heritage</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4 reveal reveal-delay-1">
              <div className="flip-card" aria-label="Flip card: Renovated Warmth">
                <div className="flip-card-inner">
                  <div className="flip-card-front">
                    <img src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1000&q=80" alt="Renovated warm indoor dining atmosphere" />
                    <span className="flip-hint"><i className="bi bi-arrow-repeat"></i> Flip</span>
                    <div className="flip-card-front-overlay">
                      <span className="small text-brass fw-bold text-uppercase" style={{ letterSpacing: '0.1em' }}>Chapter 02</span>
                      <h3 className="h4 text-white font-heritage mb-0">Renovated Indoor Hall</h3>
                    </div>
                  </div>
                  <div className="flip-card-back">
                    <div>
                      <span className="badge rounded-pill mb-3" style={{ background: 'rgba(184,74,39,0.35)', color: '#FFE3D6' }}>Warm Fluent Ambience</span>
                      <h3 className="h4 text-white font-heritage mb-3">Calm Comfort by Airport Circle</h3>
                      <p className="small opacity-85 mb-0">We traded harsh tube lights for glowing amber geometric diamond sconces, cushioned family seating, and acoustic warmth — ideal for relaxed multi-generational lunches and post-flight dinners.</p>
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top border-light border-opacity-25 small">
                      <span>AC Family Seating</span>
                      <span className="text-brass fw-bold">Groups up to 24</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4 reveal reveal-delay-2">
              <div className="flip-card" aria-label="Flip card: Outdoor Evening Seating">
                <div className="flip-card-inner">
                  <div className="flip-card-front">
                    <img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80" alt="Outdoor evening garden seating area" />
                    <span className="flip-hint"><i className="bi bi-arrow-repeat"></i> Flip</span>
                    <div className="flip-card-front-overlay">
                      <span className="small text-brass fw-bold text-uppercase" style={{ letterSpacing: '0.1em' }}>Chapter 03</span>
                      <h3 className="h4 text-white font-heritage mb-0">Outdoor Evenings</h3>
                    </div>
                  </div>
                  <div className="flip-card-back">
                    <div>
                      <span className="badge rounded-pill mb-3" style={{ background: 'rgba(61,107,82,0.45)', color: '#DFF4E8' }}>Opens 7:00 PM Daily</span>
                      <h3 className="h4 text-white font-heritage mb-3">Breezy Courtyard Dining</h3>
                      <p className="small opacity-85 mb-0">Multi-cuisine crowds love our open-air evening patio: grandparents enjoy khichdi-kadhi while kids share sizzling paneer tikka and crispy Veg Manchurian under warm evening lights.</p>
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top border-light border-opacity-25 small">
                      <span>New VIP Road</span>
                      <span className="text-brass fw-bold">₹200–400 / person</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RUSTIC-TO-RENOVATED INTERACTIVE SLIDER */}
      <section className="section-pad bg-parchment-deep border-top border-bottom" style={{ borderColor: 'var(--border-subtle) !important' }}>
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-4 reveal">
              <span className="eyebrow mb-2">Before &amp; After</span>
              <h2 className="display-6 fw-bold mb-3">
                Rustic roots to <span className="font-heritage fst-italic text-terracotta fw-semibold">refined warmth</span>
              </h2>
              <p className="text-secondary-warm mb-4">
                Drag the brass slider across the room to compare our nostalgic roadside eatery beginnings (<em>Shree Sorath Kathiyawadi</em>) with the newly renovated <strong>Sorath Dining</strong> hall right near Milan Party Plot.
              </p>
              <ul className="list-unstyled d-flex flex-column gap-2 small mb-4">
                <li className="d-flex align-items-start gap-2"><i className="bi bi-check2-circle text-terracotta mt-1"></i><span>Warm terracotta &amp; brass geometric diamond lighting</span></li>
                <li className="d-flex align-items-start gap-2"><i className="bi bi-check2-circle text-terracotta mt-1"></i><span>Expanded menu: Kathiyawadi + Punjabi + Indo-Chinese</span></li>
                <li className="d-flex align-items-start gap-2"><i className="bi bi-check2-circle text-terracotta mt-1"></i><span>Same honest ₹200–400 per person family pricing</span></li>
              </ul>
              <Link to="/story#spaces" className="btn btn-espresso btn-sm">Explore Indoor &amp; Outdoor Gallery</Link>
            </div>

            <div className="col-lg-8 reveal reveal-delay-1">
              <div className="ba-slider" role="region" aria-label="Rustic to renovated comparison slider">
                <img
                  className="ba-img"
                  style={{ filter: 'sepia(0.35) contrast(0.95) brightness(0.92)' }}
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80"
                  alt="Before: Classic nostalgic Shree Sorath Kathiyawadi dining hall"
                />
                <div className="ba-after-wrap">
                  <img
                    className="ba-img"
                    src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1400&q=80"
                    alt="After: Renovated Sorath Dining Airport Circle interior"
                  />
                </div>
                <span className="ba-label ba-label-before">Before · Classic Roots</span>
                <span className="ba-label ba-label-after">After · Renovated Hall</span>
                <div className="ba-divider"></div>
                <div className="ba-handle" aria-hidden="true">
                  <i className="bi bi-arrows-expand-vertical" style={{ transform: 'rotate(90deg)' }}></i>
                </div>
                <input
                  type="range"
                  min="2"
                  max="98"
                  defaultValue="50"
                  className="ba-range"
                  aria-label="Drag to compare before and after renovation"
                />
              </div>
              <div className="d-flex justify-content-between small text-muted-warm mt-2 px-1">
                <span><i className="bi bi-hand-index-thumb me-1"></i>Drag handle or use arrow keys</span>
                <span>Airport Circle · New VIP Road</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED DISHES TEASER */}
      <section className="section-pad">
        <div className="container">
          <div className="row align-items-end mb-4 reveal">
            <div className="col-md-8">
              <span className="eyebrow mb-2">From Our Kitchen</span>
              <h2 className="display-6 fw-bold mb-1">Signature dishes families order first</h2>
              <p className="text-secondary-warm mb-0">Live-loaded from our menu data layer — edit any dish inside the Owner Studio and watch it update here instantly.</p>
            </div>
            <div className="col-md-4 text-md-end mt-3 mt-md-0">
              <Link to="/menu" className="btn btn-terracotta btn-sm">
                View Full Menu <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>

          <div className="row g-4" id="home-featured-dishes">
            {loadingDishes ? (
              <div className="col-12 text-center py-4 text-muted-warm small">Loading featured dishes...</div>
            ) : (
              featuredDishes.map((dish, idx) => (
                <div key={dish.id} className={`col-md-6 col-lg-4 reveal reveal-delay-${idx % 3}`}>
                  <article className="fluent-card fluent-card-lift h-100 d-flex flex-column">
                    <div className="dish-img-wrap">
                      <img src={dish.image} alt={dish.name} loading="lazy" />
                      <span className="dish-cuisine-badge">{dish.cuisine}</span>
                    </div>
                    <div className="p-3 p-lg-4 d-flex flex-column flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h3 className="h5 fw-bold mb-0">{dish.name}</h3>
                        <span className="fw-bold text-terracotta flex-shrink-0">{formatINR(dish.price)}</span>
                      </div>
                      <p className="small text-secondary-warm mb-3 flex-grow-1">{dish.description}</p>
                      <div className="d-flex flex-wrap gap-1">
                        {dish.jainAvailable && <span className="diet-tag">Jain Option</span>}
                        {dish.spiceLevel && <span className="diet-tag">{dish.spiceLevel}</span>}
                      </div>
                    </div>
                  </article>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* BLOG & MEMOS TEASER */}
      <section className="section-pad bg-parchment-deep border-top" style={{ borderColor: 'var(--border-subtle) !important' }}>
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-7 reveal">
              <div className="d-flex justify-content-between align-items-end mb-3">
                <div>
                  <span className="eyebrow mb-1">Sorath Journal</span>
                  <h2 className="h3 fw-bold mb-0">Stories from the kitchen</h2>
                </div>
                <Link to="/blog" className="small fw-bold text-terracotta text-decoration-none">
                  All Stories <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
              <div id="home-blog-teaser" className="d-flex flex-column gap-3">
                {blogPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog?post=${encodeURIComponent(post.id)}`}
                    className="fluent-card fluent-card-lift p-3 text-decoration-none d-flex flex-column flex-sm-row gap-3 align-items-sm-center"
                  >
                    <div className="flex-shrink-0 rounded-3 overflow-hidden" style={{ width: '140px', height: '102px' }}>
                      <img src={post.image} alt={post.title} className="w-100 h-100" style={{ objectFit: 'cover' }} />
                    </div>
                    <div>
                      <div className="small text-terracotta fw-semibold mb-1">{post.category} · {post.readTime}</div>
                      <h3 className="h6 fw-bold text-espresso mb-1">{post.title}</h3>
                      <p
                        className="small text-secondary-warm mb-0"
                        style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                      >
                        {post.excerpt}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="col-lg-5 reveal reveal-delay-1">
              <div className="d-flex justify-content-between align-items-end mb-3">
                <div>
                  <span className="eyebrow mb-1">Notice Board</span>
                  <h2 className="h3 fw-bold mb-0">Pinned memos &amp; hours</h2>
                </div>
                <Link to="/memo" className="small fw-bold text-terracotta text-decoration-none">
                  All Memos <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
              <div id="home-memo-teaser" className="d-flex flex-column gap-3">
                {pinnedMemos.map((m) => {
                  const isHours = m.type === 'Hours Clarification';
                  return (
                    <div key={m.id} className={`${isHours ? 'notice-hours' : 'fluent-card'} p-3`}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className={`badge rounded-pill ${isHours ? 'bg-warning-subtle text-warning-emphasis' : 'bg-light text-terracotta border'}`}>
                          {m.badge || m.type}
                        </span>
                        <span className="small text-muted-warm">{m.date}</span>
                      </div>
                      <h3 className="h6 fw-bold text-espresso mb-1">{m.title}</h3>
                      <p className="small text-secondary-warm mb-0">{m.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
