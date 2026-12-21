import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function StoryPage() {
  useEffect(() => {
    document.title = 'Our Story & Spaces · Sorath Dining, Airport Circle';
    if (window.SorathApp) {
      window.SorathApp.initScrollReveals();
    }
  }, []);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-7 reveal">
              <span className="eyebrow mb-2">Roots to Now</span>
              <h1 className="display-5 fw-bold mb-3">
                A Kathiyawadi kitchen that <span className="font-heritage fst-italic text-terracotta fw-semibold">grew up warm.</span>
              </h1>
              <p className="lead text-secondary-warm mb-0">
                What started as <strong>Shree Sorath Kathiyawadi</strong> on New VIP Road earned its place through honest spice and generous plates. Today, as <strong>Sorath Dining</strong>, we pair those timeless recipes with renovated indoor seating, outdoor evenings, and multi-cuisine variety.
              </p>
            </div>
            <div className="col-lg-5 reveal reveal-delay-1">
              <div className="fluent-card p-3">
                <img
                  src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80"
                  alt="Families dining together at Sorath Dining"
                  className="w-100 rounded-3"
                  style={{ height: '260px', objectFit: 'cover' }}
                />
                <div className="pt-3 px-1 d-flex justify-content-between align-items-center small">
                  <span className="fw-bold text-espresso">Airport Circle · Vadodara</span>
                  <span className="text-terracotta fw-semibold">3.7★ · 186 Google Reviews</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Root-to-Now Visual Timeline */}
      <section className="section-pad">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-4 reveal">
              <span className="eyebrow mb-2">Our Timeline</span>
              <h2 className="h2 fw-bold mb-3">How our dining room evolved without losing its soul</h2>
              <p className="text-secondary-warm">
                Every renovation decision answered one question from our regulars: <em>“Keep the bajra rotlo and sev tameta just the same — make the evening around them feel calmer.”</em>
              </p>
              <div className="article-quote">
                “Tradition is not stuck in the past; it deserves good lighting, soft chairs, and room for three generations.”
              </div>
            </div>

            <div className="col-lg-8 reveal reveal-delay-1">
              <div className="story-timeline">
                <div className="timeline-item">
                  <span className="timeline-node"></span>
                  <div className="fluent-card p-4">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                      <span className="badge rounded-pill" style={{ background: 'var(--accent-brass-soft)', color: 'var(--accent-brass-dark)' }}>
                        Chapter I · Humble Roots
                      </span>
                      <span className="small text-muted-warm">Shree Sorath Kathiyawadi</span>
                    </div>
                    <h3 className="h5 fw-bold mb-2">Simple Steel Thalis &amp; Unforgettable Tadka</h3>
                    <p className="small text-secondary-warm mb-0">
                      Known across New VIP Road and near Milan Party Plot for comforting Kathiyawadi plates — fresh sev tameta, hand-patted bajra rotla, fiery lasan chutney, and thick buttermilk served quickly and honestly at ₹200–400 per person.
                    </p>
                  </div>
                </div>

                <div className="timeline-item">
                  <span className="timeline-node"></span>
                  <div className="fluent-card p-4">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                      <span className="badge rounded-pill" style={{ background: 'var(--accent-terracotta-soft)', color: 'var(--accent-terracotta)' }}>
                        Chapter II · Growing Families
                      </span>
                      <span className="small text-muted-warm">Waghodia Chokdi Sister Branch</span>
                    </div>
                    <h3 className="h5 fw-bold mb-2">Expanding Kitchen Craft &amp; Second Presence</h3>
                    <p className="small text-secondary-warm mb-0">
                      As families grew, menus expanded to welcome Punjabi tandoor starters and Indo-Chinese wok classics alongside our core Kathiyawadi kitchen — supported by our sister branch at <strong>Waghodia Chokdi, Vadodara</strong>.
                    </p>
                  </div>
                </div>

                <div className="timeline-item">
                  <span className="timeline-node"></span>
                  <div className="fluent-card p-4">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                      <span className="badge rounded-pill" style={{ background: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}>
                        Chapter III · The Renovation
                      </span>
                      <span className="small text-muted-warm">Airport Circle Refresh</span>
                    </div>
                    <h3 className="h5 fw-bold mb-2">Warm Terracotta, Brass Diamonds &amp; Outdoor Evenings</h3>
                    <p className="small text-secondary-warm mb-0">
                      We redesigned the Airport Circle hall with fluted warm tones, geometric diamond brass lighting, plush booths, and an open-air evening courtyard opening nightly at 7:00 PM — unifying our split-shift schedule to 11 AM–3 PM and 7 PM–11 PM.
                    </p>
                  </div>
                </div>

                <div className="timeline-item mb-0">
                  <span className="timeline-node gold"></span>
                  <div className="fluent-card p-4" style={{ borderColor: 'var(--border-brass)' }}>
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                      <span className="badge rounded-pill bg-dark text-white">Today · Sorath Dining</span>
                      <span className="small text-terracotta fw-semibold">Tradition, served better.</span>
                    </div>
                    <h3 className="h5 fw-bold mb-2">Built for Every Airport Circle Evening</h3>
                    <p className="small text-secondary-warm mb-0">
                      Whether stopping straight from Vadodara Airport, celebrating after a Milan Party Plot function, or gathering grandparents and kids on Sunday night — Sorath Dining offers warm hospitality, clear pricing, and consistent kitchen quality.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Outdoor & Indoor Gallery */}
      <section id="spaces" className="section-pad bg-parchment-deep border-top border-bottom" style={{ borderColor: 'var(--border-subtle) !important' }}>
        <div className="container">
          <div className="text-center max-w-lg mx-auto mb-4 reveal">
            <span className="eyebrow mb-2">Two Dining Atmospheres</span>
            <h2 className="display-6 fw-bold mb-2">Indoor calm. Outdoor breeze.</h2>
            <p className="text-secondary-warm mb-0">Pick the renovated AC dining hall for afternoon thalis, or step into our lantern-lit courtyard after 7:00 PM.</p>
          </div>

          <div className="row g-4">
            <div className="col-md-6 col-lg-4 reveal">
              <div className="fluent-card fluent-card-lift overflow-hidden h-100">
                <img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80"
                  alt="Renovated indoor dining room"
                  className="w-100"
                  style={{ height: '240px', objectFit: 'cover' }}
                />
                <div className="p-3">
                  <h3 className="h6 fw-bold mb-1">Main Renovated Indoor Hall</h3>
                  <p className="small text-secondary-warm mb-0">Cushioned booth seating, soothing amber lighting, and climate comfort for family lunches.</p>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-4 reveal reveal-delay-1">
              <div className="fluent-card fluent-card-lift overflow-hidden h-100">
                <img
                  src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80"
                  alt="Outdoor evening patio seating"
                  className="w-100"
                  style={{ height: '240px', objectFit: 'cover' }}
                />
                <div className="p-3">
                  <h3 className="h6 fw-bold mb-1">Outdoor Evening Courtyard</h3>
                  <p className="small text-secondary-warm mb-0">Open-air seating under warm evening lights from 7:00 PM — a Vadodara favourite for groups.</p>
                </div>
              </div>
            </div>
            <div className="col-md-12 col-lg-4 reveal reveal-delay-2">
              <div className="fluent-card fluent-card-lift overflow-hidden h-100">
                <img
                  src="https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1000&q=80"
                  alt="Multi-cuisine family table spread"
                  className="w-100"
                  style={{ height: '240px', objectFit: 'cover' }}
                />
                <div className="p-3">
                  <h3 className="h6 fw-bold mb-1">Multi-Cuisine Family Spreads</h3>
                  <p className="small text-secondary-warm mb-0">Coordinated plating so Kathiyawadi, Punjabi &amp; Indo-Chinese dishes land piping hot together.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Pros & Standards Matrix */}
      <section className="section-pad">
        <div className="container">
          <div className="row align-items-end mb-4 reveal">
            <div className="col-lg-8">
              <span className="eyebrow mb-2">Our Standards &amp; Honest Growth</span>
              <h2 className="h2 fw-bold mb-1">What guests love — and what we actively elevated</h2>
              <p className="text-secondary-warm mb-0">
                Real transparency behind our <strong>3.7★ (186 Google reviews)</strong> journey and our renewed commitment at Airport Circle.
              </p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-6 reveal">
              <div className="fluent-card p-4 h-100" style={{ borderTop: '4px solid var(--accent-sage)' }}>
                <h3 className="h5 fw-bold mb-3"><i className="bi bi-check-circle-fill text-success me-2"></i>Core Strengths We Protect</h3>
                <ul className="list-unstyled d-flex flex-column gap-3 small text-secondary-warm mb-0">
                  <li className="d-flex gap-2">
                    <i className="bi bi-diamond-fill text-brass mt-1" style={{ fontSize: '0.6rem' }}></i>
                    <span><strong>Authentic Kathiyawadi Taste:</strong> Hand-patted bajra rotla and fresh-pounded garlic chutney every single shift.</span>
                  </li>
                  <li className="d-flex gap-2">
                    <i className="bi bi-diamond-fill text-brass mt-1" style={{ fontSize: '0.6rem' }}></i>
                    <span><strong>Honest Family Pricing:</strong> Satisfying multi-cuisine dinners comfortably within ₹200–400 per person.</span>
                  </li>
                  <li className="d-flex gap-2">
                    <i className="bi bi-diamond-fill text-brass mt-1" style={{ fontSize: '0.6rem' }}></i>
                    <span><strong>Prime Airport Circle Access:</strong> Easy arrival near Milan Party Plot on New VIP Road with family-friendly parking.</span>
                  </li>
                  <li className="d-flex gap-2">
                    <i className="bi bi-diamond-fill text-brass mt-1" style={{ fontSize: '0.6rem' }}></i>
                    <span><strong>100% Pure Veg + Jain Ready:</strong> Dedicated modifications across our most requested Kathiyawadi &amp; Punjabi curries.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="col-md-6 reveal reveal-delay-1">
              <div className="fluent-card p-4 h-100" style={{ borderTop: '4px solid var(--accent-terracotta)' }}>
                <h3 className="h5 fw-bold mb-3"><i className="bi bi-arrow-up-right-circle-fill text-terracotta me-2"></i>Standards Upgraded Post-Renovation</h3>
                <ul className="list-unstyled d-flex flex-column gap-3 small text-secondary-warm mb-0">
                  <li className="d-flex gap-2">
                    <i className="bi bi-diamond-fill text-terracotta mt-1" style={{ fontSize: '0.6rem' }}></i>
                    <span><strong>Unified Shift Clarity:</strong> Replacing conflicting 2 PM online close times with dependable 11–3 PM &amp; 7–11 PM hours.</span>
                  </li>
                  <li className="d-flex gap-2">
                    <i className="bi bi-diamond-fill text-terracotta mt-1" style={{ fontSize: '0.6rem' }}></i>
                    <span><strong>Atmosphere &amp; Comfort:</strong> Upgraded warm amber lighting, ergonomic seating, and breezy outdoor evening dining.</span>
                  </li>
                  <li className="d-flex gap-2">
                    <i className="bi bi-diamond-fill text-terracotta mt-1" style={{ fontSize: '0.6rem' }}></i>
                    <span><strong>Faster Pass Coordination:</strong> Staggered kitchen tickets so starters, rotla, and kids' noodles arrive cleanly together.</span>
                  </li>
                  <li className="d-flex gap-2">
                    <i className="bi bi-diamond-fill text-terracotta mt-1" style={{ fontSize: '0.6rem' }}></i>
                    <span><strong>Hygiene &amp; Freshness Checks:</strong> Fresh stone-milled flour batches and spice prep before every lunch and dinner service.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="text-center mt-5 reveal">
            <Link to="/menu" className="btn btn-terracotta me-2">Browse Full Menu</Link>
            <Link to="/contact" className="btn btn-fluent-outline">Visit Airport Circle</Link>
          </div>
        </div>
      </section>
    </>
  );
}
