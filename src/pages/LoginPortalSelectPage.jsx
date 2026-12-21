import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function LoginPortalSelectPage() {
  useEffect(() => {
    document.title = 'Select Login Portal · Sorath Dining';
  }, []);

  const portals = [
    {
      title: 'Customer Login',
      desc: 'Sign in or create a dining account to track your orders and save preferences.',
      to: '/customer-login',
      icon: 'bi-person-heart',
      badge: 'Guests & Diners',
      btnClass: 'btn-terracotta',
    },
    {
      title: 'Kitchen Login',
      desc: 'Live Kitchen Display System for chefs and kitchen staff to manage incoming orders.',
      to: '/kitchen-login',
      icon: 'bi-fire',
      badge: 'Kitchen Staff Only',
      btnClass: 'btn-espresso',
    },
    {
      title: 'Admin Login',
      desc: 'Full management portal for sales reports, tables, QR codes, menu, and staff.',
      to: '/admin-login',
      icon: 'bi-shield-lock-fill',
      badge: 'Administrators Only',
      btnClass: 'btn-fluent-outline',
    },
  ];

  return (
    <section className="section-pad">
      <div className="container">
        <div className="text-center mb-5">
          <span className="eyebrow mb-2">Sorath Dining Portals</span>
          <h1 className="display-6 fw-bold mb-2">Choose Your Login Portal</h1>
          <p className="text-secondary-warm mb-0">Select the portal that matches your role.</p>
        </div>

        <div className="row g-4 justify-content-center">
          {portals.map((p) => (
            <div key={p.to} className="col-md-6 col-lg-4">
              <div className="fluent-card fluent-card-lift p-4 h-100 d-flex flex-column text-center">
                <div className="mb-3">
                  <span className="badge rounded-pill bg-light text-terracotta border mb-3">{p.badge}</span>
                  <div className="fs-1 text-terracotta mb-2">
                    <i className={`bi ${p.icon}`}></i>
                  </div>
                  <h2 className="h4 font-heritage fw-bold mb-2">{p.title}</h2>
                  <p className="small text-secondary-warm mb-0">{p.desc}</p>
                </div>
                <div className="mt-auto pt-3">
                  <Link to={p.to} className={`btn ${p.btnClass} w-100`}>
                    Continue to {p.title} <i className="bi bi-arrow-right ms-1"></i>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
