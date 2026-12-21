import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

export default function BlogPage() {
  const [searchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState('All');
  const [activePost, setActivePost] = useState(null);

  const openReader = (post) => {
    setActivePost(post);
    const el = document.getElementById('blogReaderModal');
    if (el && window.bootstrap && window.bootstrap.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(el).show();
    }
  };

  useEffect(() => {
    document.title = 'Journal · Sorath Dining — Heritage, Recipes & Renovation Notes';
    if (window.SorathApp) {
      window.SorathApp.initScrollReveals();
    }

    let cancelled = false;
    async function load() {
      if (!window.SorathStore) return;
      const data = await window.SorathStore.getBlog();
      if (cancelled) return;
      const list = Array.isArray(data.posts) ? data.posts : [];
      setPosts(list);
      setLoading(false);

      const postId = searchParams.get('post');
      if (postId) {
        const found = list.find((p) => p.id === postId);
        if (found) {
          setTimeout(() => openReader(found), 100);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean)))];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return activeCat === 'All' ? posts : posts.filter((p) => p.category === activeCat);
  }, [posts, activeCat]);

  const lead = filteredPosts[0];
  const rest = filteredPosts.slice(1);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="row align-items-end g-3">
            <div className="col-lg-8 reveal">
              <span className="eyebrow mb-2">Magazine &amp; Kitchen Notes</span>
              <h1 className="display-5 fw-bold mb-2">
                The Sorath <span className="font-heritage fst-italic text-terracotta fw-semibold">Journal</span>
              </h1>
              <p className="text-secondary-warm mb-0" style={{ maxWidth: '58ch' }}>
                Dispatches on Kathiyawadi craftsmanship, family evenings along New VIP Road, and the warm redesign of our Airport Circle dining hall.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end reveal reveal-delay-1">
              <div className="d-flex flex-wrap gap-2 justify-content-lg-end">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`filter-pill ${activeCat === c ? 'active' : ''}`}
                    onClick={() => setActiveCat(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="section-pad">
        <div className="container">
          {loading ? (
            <div className="text-center py-5 text-muted-warm">Loading journal stories...</div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-5 text-muted-warm">No stories in this category yet.</div>
          ) : (
            <>
              {lead && (
                <div className="mb-4">
                  <article
                    className="fluent-card fluent-card-lift overflow-hidden reveal is-visible"
                    role="button"
                    tabIndex={0}
                    onClick={() => openReader(lead)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openReader(lead);
                      }
                    }}
                  >
                    <div className="row g-0">
                      <div className="col-lg-6 position-relative bg-parchment-deep">
                        <img
                          src={lead.image}
                          alt={lead.title}
                          className="blog-lead-img"
                          style={{ maxHeight: '400px' }}
                        />
                      </div>
                      <div className="col-lg-6 p-4 p-lg-5 d-flex flex-column justify-content-center">
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <span className="badge rounded-pill" style={{ background: 'var(--accent-terracotta-soft)', color: 'var(--accent-terracotta)' }}>
                            Featured Story
                          </span>
                          <span className="small text-muted-warm">{lead.readTime}</span>
                        </div>
                        <h2 className="h2 font-heritage fw-bold mb-2">{lead.title}</h2>
                        <p className="text-secondary-warm mb-4">{lead.excerpt}</p>
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-auto pt-3 border-top">
                          <span className="small fw-semibold text-espresso">
                            {lead.author} · <span className="text-muted-warm fw-normal">{lead.date}</span>
                          </span>
                          <span className="btn btn-terracotta btn-sm">
                            Read Story <i className="bi bi-book-half ms-1"></i>
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              )}

              <div className="row g-4">
                {rest.map((post) => (
                  <div key={post.id} className="col-md-6">
                    <article
                      className="fluent-card fluent-card-lift h-100 d-flex flex-column overflow-hidden"
                      role="button"
                      tabIndex={0}
                      onClick={() => openReader(post)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openReader(post);
                        }
                      }}
                    >
                      <div className="dish-img-wrap" style={{ aspectRatio: '16/10' }}>
                        <img src={post.image} alt={post.title} loading="lazy" />
                        <span className="dish-cuisine-badge">{post.category}</span>
                      </div>
                      <div className="p-4 d-flex flex-column flex-grow-1">
                        <div className="small text-muted-warm mb-1">{post.date} · {post.readTime}</div>
                        <h3 className="h4 font-heritage fw-bold mb-2">{post.title}</h3>
                        <p className="small text-secondary-warm mb-3 flex-grow-1">{post.excerpt}</p>
                        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                          <span className="small text-espresso fw-semibold">{post.author}</span>
                          <span className="small fw-bold text-terracotta">
                            Read Article <i className="bi bi-arrow-right ms-1"></i>
                          </span>
                        </div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Warm Fluent Reader Modal */}
      <div className="modal fade" id="blogReaderModal" tabIndex="-1" aria-labelledby="readerTitle" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
          <div className="modal-content border-0 overflow-hidden" style={{ borderRadius: '18px', boxShadow: 'var(--shadow-fluent-lg)' }}>
            <div className="modal-header border-bottom bg-parchment px-4 py-3">
              <div>
                <span className="small fw-bold text-terracotta text-uppercase" style={{ letterSpacing: '0.1em' }}>
                  {activePost?.category}
                </span>
                <div className="small text-muted-warm">
                  {activePost ? `${activePost.author} · ${activePost.date} · ${activePost.readTime}` : ''}
                </div>
              </div>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close reader"></button>
            </div>
            <div className="modal-body p-0">
              {activePost && (
                <>
                  <div className="position-relative" style={{ maxHeight: '340px', overflow: 'hidden', background: 'var(--bg-parchment-deep)' }}>
                    <img
                      src={activePost.image}
                      alt={activePost.title}
                      className="w-100"
                      style={{ height: '320px', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <div className="p-4 p-md-5">
                    <h2 id="readerTitle" className="h2 font-heritage fw-bold mb-2">{activePost.title}</h2>
                    <p className="lead text-secondary-warm mb-4" style={{ fontSize: '1.08rem' }}>{activePost.subtitle}</p>
                    {activePost.quote && (
                      <blockquote className="article-quote">“{activePost.quote}”</blockquote>
                    )}
                    <div className="article-content">
                      {(activePost.paragraphs || []).map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                    <div className="d-flex flex-wrap gap-2 mt-4 pt-3 border-top">
                      {(activePost.tags || []).map((t) => (
                        <span key={t} className="diet-chip signature">#{t}</span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer bg-parchment border-top px-4 justify-content-between">
              <span className="small text-muted-warm">Sorath Dining · Airport Circle, Vadodara</span>
              <Link to="/menu" className="btn btn-terracotta btn-sm" onClick={() => {
                const el = document.getElementById('blogReaderModal');
                if (el && window.bootstrap && window.bootstrap.Modal) {
                  window.bootstrap.Modal.getInstance(el)?.hide();
                }
              }}>
                Explore Dishes <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
