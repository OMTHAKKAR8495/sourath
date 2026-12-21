import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function KathiyawadiHost() {
  const [visible, setVisible] = useState(true);
  const { pathname } = useLocation();

  if (!visible || pathname !== '/') return null;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{
        zIndex: 1090,
        backgroundColor: 'rgba(43, 33, 27, 0.55)',
        backdropFilter: 'blur(6px)',
      }}
      onClick={() => setVisible(false)}
    >
      <style>{`
        @keyframes sorathHostFloat {
          0%, 100% { transform: translateY(0px) rotateY(-5deg); }
          50% { transform: translateY(-10px) rotateY(5deg); }
        }
        @keyframes sorathHandWave {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-12deg); }
        }
      `}</style>

      <div
        className="fluent-card p-4 p-md-5 position-relative d-flex flex-column flex-md-row align-items-center gap-4 shadow-lg"
        style={{ maxWidth: '640px', width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="btn-close position-absolute top-0 end-0 m-3"
          aria-label="Close welcome host"
          onClick={() => setVisible(false)}
        ></button>

        {/* Enlarged 3D Animated Kathiyawadi Host */}
        <div
          className="flex-shrink-0"
          style={{
            perspective: '900px',
            animation: 'sorathHostFloat 3.4s ease-in-out infinite',
          }}
        >
          <svg
            width="170"
            height="255"
            viewBox="0 0 120 185"
            fill="none"
            aria-label="Kathiyawadi Host welcoming guests"
            style={{ filter: 'drop-shadow(0 14px 22px rgba(43,33,27,0.28))' }}
          >
            {/* Paghdi */}
            <ellipse cx="60" cy="28" rx="22" ry="13" fill="#B84A27" />
            <path d="M38 28 Q60 12 82 28 Q60 36 38 28 Z" fill="#C69B4B" opacity="0.85" />
            <circle cx="60" cy="20" r="4" fill="#FAF6F0" />

            {/* Face & Mustache */}
            <circle cx="60" cy="44" r="14" fill="#E8B896" />
            <circle cx="55" cy="42" r="1.8" fill="#2B211B" />
            <circle cx="65" cy="42" r="1.8" fill="#2B211B" />
            <path d="M52 48 Q56 46 60 49 Q64 46 68 48" stroke="#2B211B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M55 52 Q60 55 65 52" stroke="#B84A27" strokeWidth="1.6" strokeLinecap="round" fill="none" />

            {/* Kediyu */}
            <path d="M36 62 L84 62 L90 108 L30 108 Z" fill="#FAF6F0" stroke="#C69B4B" strokeWidth="2" />
            <path d="M60 62 L60 108" stroke="#B84A27" strokeWidth="2" />
            <rect x="33" y="102" width="54" height="6" rx="2" fill="#B84A27" />

            {/* Welcoming Extended Arm */}
            <g style={{ transformOrigin: '36px 70px', animation: 'sorathHandWave 2.4s ease-in-out infinite' }}>
              <path d="M36 68 L14 82 L22 90 L40 78" fill="#FAF6F0" stroke="#C69B4B" strokeWidth="1.5" />
              <circle cx="14" cy="85" r="5" fill="#E8B896" />
            </g>

            {/* Right Arm */}
            <path d="M84 68 L96 92 L88 96 L78 78" fill="#FAF6F0" stroke="#C69B4B" strokeWidth="1.5" />
            <circle cx="92" cy="95" r="4.5" fill="#E8B896" />

            {/* Dhoti */}
            <path d="M34 108 L86 108 L82 162 L62 162 L60 132 L58 162 L38 162 Z" fill="#FFFDF9" stroke="#D8CFC4" strokeWidth="1.5" />

            {/* Mojdi */}
            <ellipse cx="47" cy="166" rx="10" ry="5" fill="#5C3A21" />
            <ellipse cx="73" cy="166" rx="10" ry="5" fill="#5C3A21" />
          </svg>
        </div>

        {/* Welcome Message */}
        <div className="text-center text-md-start">
          <div className="h5 fw-bold text-terracotta mb-2">પધારો! Welcome to Sorath Dining</div>
          <p className="text-secondary-warm mb-4">
            Experience authentic <strong>Kathiyawadi</strong>, <strong>Punjabi</strong> &amp; <strong>Indo-Chinese</strong> family dining at Airport Circle, Vadodara.
          </p>
          <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-md-start">
            <Link to="/menu" className="btn btn-terracotta px-4" onClick={() => setVisible(false)}>
              Explore Menu
            </Link>
            <button type="button" className="btn btn-fluent-outline px-3" onClick={() => setVisible(false)}>
              Continue to Site
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
