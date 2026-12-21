import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const location = useLocation();
  const { itemCount, tableNumber, setIsCartOpen } = useCart();

  useEffect(() => {
    if (window.SorathApp && typeof window.SorathApp.initLiveStatus === 'function') {
      window.SorathApp.initLiveStatus();
    }
    const openDropdowns = document.querySelectorAll('.navbar .dropdown-menu.show');
    openDropdowns.forEach((menu) => menu.classList.remove('show'));
    const openToggles = document.querySelectorAll('.navbar .dropdown-toggle.show');
    openToggles.forEach((toggle) => {
      toggle.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }, [location.pathname, location.search]);

  const closeOffcanvas = () => {
    const el = document.getElementById('sorathOffcanvas');
    if (el && window.bootstrap && window.bootstrap.Offcanvas) {
      const instance = window.bootstrap.Offcanvas.getInstance(el);
      if (instance) instance.hide();
    }
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg sticky-top navbar-acrylic" aria-label="Primary Navigation">
        <div className="container">
          <Link className="brand-lockup" to="/">
            <svg className="brand-emblem emblem-glow" viewBox="0 0 64 64" aria-hidden="true">
              <defs>
                <linearGradient id="sorathEmblemGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#C69B4B" />
                  <stop offset="100%" stopColor="#B84A27" />
                </linearGradient>
              </defs>
              <polygon points="32,3 61,32 32,61 3,32" fill="#2B211B" stroke="url(#sorathEmblemGrad)" strokeWidth="2.5" />
              <polygon points="32,12 52,32 32,52 12,32" fill="none" stroke="#C69B4B" strokeOpacity="0.7" strokeWidth="1.5" />
              <line x1="12" y1="32" x2="52" y2="32" stroke="#C69B4B" strokeOpacity="0.55" strokeWidth="1.2" />
              <line x1="32" y1="12" x2="32" y2="52" stroke="#C69B4B" strokeOpacity="0.55" strokeWidth="1.2" />
              <polygon points="32,21 43,32 32,43 21,32" fill="url(#sorathEmblemGrad)" />
              <circle cx="32" cy="32" r="3" fill="#FAF6F0" />
            </svg>
            <span className="brand-wordmark">
              <span className="brand-wordmark-main">SORATH</span>
              <span className="brand-wordmark-sub">Airport Circle · Vadodara</span>
            </span>
          </Link>

          <div className="d-flex align-items-center gap-2 order-lg-3">
            {tableNumber && (
              <span className="acrylic-pill d-none d-md-inline-flex" title="Detected Dining Table">
                <i className="bi bi-qr-code-scan text-terracotta"></i>
                <span>Table {tableNumber}</span>
              </span>
            )}
            <button
              type="button"
              className="btn btn-fluent-outline btn-sm position-relative d-inline-flex align-items-center gap-1"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open dining cart"
            >
              <i className="bi bi-bag-fill text-terracotta"></i>
              <span className="d-none d-sm-inline">Cart</span>
              {itemCount > 0 && (
                <span className="badge rounded-pill bg-danger ms-1">{itemCount}</span>
              )}
            </button>
            <Link to="/contact#reserve" className="btn btn-terracotta btn-sm d-none d-sm-inline-flex align-items-center gap-1">
              <i className="bi bi-calendar2-heart"></i> Plan Visit
            </Link>
            <button
              className="navbar-toggler border-0 shadow-none"
              type="button"
              data-bs-toggle="offcanvas"
              data-bs-target="#sorathOffcanvas"
              aria-controls="sorathOffcanvas"
              aria-label="Toggle navigation"
            >
              <i className="bi bi-list fs-2 text-espresso"></i>
            </button>
          </div>

          <div className="collapse navbar-collapse order-lg-2 justify-content-center">
            <ul className="navbar-nav align-items-lg-center gap-1">
              <li className="nav-item">
                <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/" end>
                  Home
                </NavLink>
              </li>
              <li className="nav-item dropdown">
                <NavLink
                  className={({ isActive }) => `nav-link dropdown-toggle${isActive ? ' active' : ''}`}
                  to="/menu"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Menu
                </NavLink>
                <ul className="dropdown-menu">
                  <li>
                    <Link className="dropdown-item" to="/menu">
                      <i className="bi bi-grid me-2 text-terracotta"></i>Full Multi-Cuisine Menu
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider opacity-50" /></li>
                  <li><Link className="dropdown-item" to="/menu?cuisine=Kathiyawadi">Kathiyawadi Heritage</Link></li>
                  <li><Link className="dropdown-item" to="/menu?cuisine=Punjabi">Punjabi &amp; Tandoor</Link></li>
                  <li><Link className="dropdown-item" to="/menu?cuisine=Indo-Chinese">Indo-Chinese Wok</Link></li>
                  <li><Link className="dropdown-item" to="/menu?cuisine=Beverages%20%26%20Desserts">Beverages &amp; Desserts</Link></li>
                </ul>
              </li>
              <li className="nav-item">
                <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/story">
                  Our Story
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/blog">
                  Journal
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/memo">
                  Memos
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/contact">
                  Contact
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  to="/admin"
                  title="Owner Studio (Demo PIN: 2026)"
                >
                  <i className="bi bi-sliders2 me-1"></i>Studio
                </NavLink>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Mobile Offcanvas Menu */}
      <div className="offcanvas offcanvas-end bg-parchment" tabIndex="-1" id="sorathOffcanvas" aria-labelledby="sorathOffcanvasLabel">
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title font-heritage" id="sorathOffcanvasLabel">Sorath Dining</h5>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div className="offcanvas-body d-flex flex-column justify-content-between">
          <ul className="nav flex-column gap-1">
            <li className="nav-item">
              <Link className="nav-link fw-semibold text-terracotta" to="/" onClick={closeOffcanvas}>Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link fw-semibold text-espresso" to="/menu" onClick={closeOffcanvas}>Menu &amp; Dishes</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link fw-semibold text-espresso" to="/story" onClick={closeOffcanvas}>Our Story &amp; Spaces</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link fw-semibold text-espresso" to="/blog" onClick={closeOffcanvas}>Editorial Journal</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link fw-semibold text-espresso" to="/memo" onClick={closeOffcanvas}>Memos &amp; Guest Memories</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link fw-semibold text-espresso" to="/contact" onClick={closeOffcanvas}>Contact &amp; Hours</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link fw-semibold text-espresso" to="/admin" onClick={closeOffcanvas}>
                <i className="bi bi-sliders2 me-1"></i>Owner Studio (Demo)
              </Link>
            </li>
          </ul>
          <div className="fluent-card p-3 mt-4">
            <div className="small fw-bold text-espresso mb-1">Airport Circle · New VIP Road</div>
            <div className="small text-secondary-warm mb-2">
              Lunch: 11:00 AM – 3:00 PM<br />Dinner: 7:00 PM – 11:00 PM
            </div>
            <a href="tel:09558526363" className="btn btn-terracotta btn-sm w-100">
              <i className="bi bi-telephone-fill me-1"></i> 095585 26363
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
