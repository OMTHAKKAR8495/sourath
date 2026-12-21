import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer pt-5 pb-4">
      <div className="container">
        <div className="row g-4 pb-4">
          <div className="col-lg-4">
            <div className="brand-lockup mb-3">
              <svg className="brand-emblem" viewBox="0 0 64 64" aria-hidden="true">
                <polygon points="32,3 61,32 32,61 3,32" fill="#3B2B22" stroke="#C69B4B" strokeWidth="2.5" />
                <polygon points="32,20 44,32 32,44 20,32" fill="#B84A27" />
                <circle cx="32" cy="32" r="3" fill="#FAF6F0" />
              </svg>
              <span className="brand-wordmark">
                <span className="brand-wordmark-main text-white">SORATH</span>
                <span className="brand-wordmark-sub" style={{ color: '#E5B96B' }}>Tradition, served better.</span>
              </span>
            </div>
            <p className="small opacity-75 mb-3">
              Formerly <em>Shree Sorath Kathiyawadi</em>. Family-friendly Kathiyawadi, Punjabi &amp; Indo-Chinese dining near Milan Party Plot, New VIP Road, Vadodara.
            </p>
            <a
              href="https://instagram.com/sorathdining.airport"
              target="_blank"
              rel="noopener noreferrer"
              className="acrylic-pill bg-transparent text-white border-secondary"
            >
              <i className="bi bi-instagram text-brass"></i> @sorathdining.airport
            </a>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="text-white text-uppercase small fw-bold mb-3" style={{ letterSpacing: '0.1em' }}>Explore</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/menu">Full Menu</Link></li>
              <li><Link to="/story">Our Story</Link></li>
              <li><Link to="/blog">Journal</Link></li>
              <li><Link to="/memo">Memos &amp; Memories</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="text-white text-uppercase small fw-bold mb-3" style={{ letterSpacing: '0.1em' }}>Unified Hours</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small opacity-85">
              <li><i className="bi bi-brightness-high text-brass me-2"></i>Lunch: 11:00 AM – 3:00 PM</li>
              <li><i className="bi bi-moon-stars text-brass me-2"></i>Dinner: 7:00 PM – 11:00 PM</li>
              <li className="opacity-75">Open daily · Indoor &amp; Outdoor</li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="text-white text-uppercase small fw-bold mb-3" style={{ letterSpacing: '0.1em' }}>Visit Us</h6>
            <p className="small opacity-85 mb-2">
              Airport Circle, near Milan Party Plot,<br />
              New VIP Road, Vadodara, Gujarat 390022
            </p>
            <p className="small mb-2">
              <a href="tel:09558526363" className="fw-semibold">
                <i className="bi bi-telephone-fill text-brass me-2"></i>095585 26363
              </a>
            </p>
            <p className="small opacity-75 mb-0">
              <i className="bi bi-geo-alt text-brass me-2"></i>Also at Waghodia Chokdi, Vadodara
            </p>
          </div>
        </div>

        <hr className="footer-divider" />
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small opacity-75">
          <span>© <span>{currentYear}</span> Sorath Dining, Airport Circle.</span>
        </div>
      </div>
    </footer>
  );
}
