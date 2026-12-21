import React, { useEffect, useState } from 'react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [guests, setGuests] = useState('');
  const [shift, setShift] = useState('');
  const [zone, setZone] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    document.title = 'Contact & Hours · Sorath Dining, Airport Circle Vadodara';
    if (window.SorathApp) {
      window.SorathApp.initScrollReveals();
      window.SorathApp.initLiveStatus();
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Please enter your full name.';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) nextErrors.phone = 'Enter a valid 10-digit phone number.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!guests) nextErrors.guests = 'Please select party size.';
    if (!shift) nextErrors.shift = 'Please choose a shift.';
    if (!zone) nextErrors.zone = 'Please choose seating preference.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitted({ name: name.trim(), guests, shift, zone });
    if (window.SorathError) {
      window.SorathError.showToast('Enquiry validated! Call 095585 26363 for immediate confirmation.', 'success');
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow mb-2">Airport Circle · New VIP Road</span>
          <h1 className="display-5 fw-bold mb-2">
            Your Table <span className="font-heritage fst-italic text-terracotta fw-semibold">Boarding Pass</span>
          </h1>
          <p className="text-secondary-warm mb-0" style={{ maxWidth: '58ch' }}>
            Right beside Milan Party Plot on New VIP Road, minutes from Vadodara Airport. Call ahead for family groups, outdoor patio seating, or post-event dinners.
          </p>
        </div>
      </section>

      <main className="section-pad">
        <div className="container">
          <div className="boarding-pass mb-4 reveal">
            <div className="boarding-pass-main">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div className="d-flex align-items-center gap-2">
                  <span className="badge rounded-pill" style={{ background: 'var(--accent-terracotta-soft)', color: 'var(--accent-terracotta)' }}>
                    BDQ → SORATH
                  </span>
                  <span className="small fw-bold text-uppercase text-muted-warm" style={{ letterSpacing: '0.1em' }}>
                    Primary Branch
                  </span>
                </div>
                <span className="acrylic-pill" data-live-status="full">
                  <span className="status-dot open"></span>
                  <span className="status-text">11 AM–3 PM · 7 PM–11 PM</span>
                </span>
              </div>

              <div className="row g-4 align-items-start mb-4">
                <div className="col-md-7">
                  <div className="small text-uppercase text-muted-warm fw-bold mb-1" style={{ letterSpacing: '0.08em' }}>Address</div>
                  <h2 className="h4 font-heritage fw-bold mb-1">Sorath Dining (Airport Circle)</h2>
                  <p className="text-secondary-warm small mb-2">
                    Airport Circle, near Milan Party Plot, New VIP Road,<br />
                    Vadodara, Gujarat 390022
                  </p>
                  <div className="small text-muted-warm">
                    <i className="bi bi-signpost-split text-terracotta me-1"></i>Sister Branch: <strong>Waghodia Chokdi, Vadodara</strong>
                  </div>
                </div>
                <div className="col-md-5">
                  <div className="small text-uppercase text-muted-warm fw-bold mb-1" style={{ letterSpacing: '0.08em' }}>Unified Split-Shift Hours</div>
                  <div className="p-2 px-3 rounded-3 bg-parchment border small mb-2" style={{ borderColor: 'var(--border-subtle) !important' }}>
                    <div className="d-flex justify-content-between mb-1">
                      <span><i className="bi bi-brightness-high text-brass me-1"></i>Lunch</span>
                      <strong>11:00 AM – 3:00 PM</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span><i className="bi bi-moon-stars text-terracotta me-1"></i>Dinner</span>
                      <strong>7:00 PM – 11:00 PM</strong>
                    </div>
                  </div>
                  <div className="small text-muted-warm" style={{ fontSize: '0.75rem' }}>
                    *Clarification: Older Google listings showing 2 PM closing are outdated.
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <a href="tel:09558526363" className="btn btn-terracotta btn-sm px-3">
                  <i className="bi bi-telephone-fill me-1"></i> Call 095585 26363
                </a>
                <a
                  href="https://wa.me/919558526363?text=Hello%20Sorath%20Dining%20Airport%20Circle%2C%20I%20would%20like%20to%20enquire%20about%20a%20table."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-fluent-outline btn-sm px-3"
                >
                  <i className="bi bi-whatsapp text-success me-1"></i> WhatsApp Desk
                </a>
                <a
                  href="https://instagram.com/sorathdining.airport"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-fluent-outline btn-sm px-3"
                >
                  <i className="bi bi-instagram text-terracotta me-1"></i> @sorathdining.airport
                </a>
              </div>
            </div>

            <div className="boarding-pass-stub">
              <div>
                <div className="small text-uppercase text-brass fw-bold mb-1" style={{ letterSpacing: '0.14em', fontSize: '0.68rem' }}>Seat Zone</div>
                <div className="h5 text-white font-heritage mb-3">Indoor AC &amp; Evening Patio</div>
                <div className="small text-uppercase text-brass fw-bold mb-1" style={{ letterSpacing: '0.14em', fontSize: '0.68rem' }}>Price Tier</div>
                <div className="fw-bold text-white mb-3">₹200–400 / person</div>
                <div className="small text-uppercase text-brass fw-bold mb-1" style={{ letterSpacing: '0.14em', fontSize: '0.68rem' }}>Rating</div>
                <div className="fw-bold text-white">
                  3.7 <i className="bi bi-star-fill text-brass"></i> <span className="fw-normal opacity-75 small">(186)</span>
                </div>
              </div>
              <div className="mt-4">
                <div className="barcode-lines mb-1"></div>
                <div className="text-center small opacity-75" style={{ fontSize: '0.66rem', letterSpacing: '0.18em' }}>SRT · BDQ · 390022</div>
              </div>
            </div>
          </div>

          {/* Map + Validated Form */}
          <div className="row g-4" id="reserve">
            <div className="col-lg-6 reveal">
              <div className="fluent-card overflow-hidden h-100 d-flex flex-column">
                <div className="p-3 px-4 border-bottom d-flex justify-content-between align-items-center bg-parchment">
                  <div>
                    <h3 className="h6 fw-bold mb-0"><i className="bi bi-geo-alt-fill text-terracotta me-1"></i>Find Us at Airport Circle</h3>
                    <span className="small text-muted-warm">Near Milan Party Plot, New VIP Road</span>
                  </div>
                  <a
                    href="https://maps.google.com/?q=Airport+Circle+New+VIP+Road+Vadodara+390022"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="small fw-bold text-terracotta text-decoration-none"
                  >
                    Open Maps <i className="bi bi-box-arrow-up-right"></i>
                  </a>
                </div>
                <div className="flex-grow-1 position-relative bg-parchment-deep" style={{ minHeight: '360px' }}>
                  <iframe
                    title="Sorath Dining Airport Circle Vadodara Map"
                    src="https://www.openstreetmap.org/export/embed.html?bbox=73.2060%2C22.3160%2C73.2420%2C22.3400&layer=mapnik&marker=22.3285%2C73.2242"
                    className="w-100 h-100 border-0"
                    style={{ minHeight: '360px' }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
                <div className="p-3 px-4 bg-parchment border-top small text-secondary-warm">
                  <i className="bi bi-car-front-fill text-terracotta me-2"></i>Easy roadside family arrival from Vadodara Airport, Karelibaug, Harni, and Waghodia Chokdi.
                </div>
              </div>
            </div>

            <div className="col-lg-6 reveal reveal-delay-1">
              <div className="fluent-card p-4 p-md-5 h-100">
                <span className="eyebrow mb-2">Table &amp; Group Enquiry</span>
                <h2 className="h3 fw-bold mb-1">Plan your family visit</h2>
                <p className="small text-secondary-warm mb-4">Request indoor AC booths, outdoor evening seating (7 PM+), or Jain platters. Inline validation keeps booking smooth.</p>

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="c-name" className="form-label small fw-semibold">Full Name *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                        id="c-name"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="c-phone" className="form-label small fw-semibold">Phone Number *</label>
                      <input
                        type="tel"
                        className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                        id="c-phone"
                        placeholder="10-digit mobile"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                      {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="c-email" className="form-label small fw-semibold">Email (optional)</label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        id="c-email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="c-guests" className="form-label small fw-semibold">Party Size *</label>
                      <select
                        className={`form-select ${errors.guests ? 'is-invalid' : ''}`}
                        id="c-guests"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                      >
                        <option value="">Select guests...</option>
                        <option value="2">2 Guests</option>
                        <option value="4">3–4 Guests (Family)</option>
                        <option value="6">5–8 Guests</option>
                        <option value="12">9–15 Guests (Group)</option>
                        <option value="20">16+ Guests (Celebration)</option>
                      </select>
                      {errors.guests && <div className="invalid-feedback">{errors.guests}</div>}
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="c-shift" className="form-label small fw-semibold">Preferred Shift *</label>
                      <select
                        className={`form-select ${errors.shift ? 'is-invalid' : ''}`}
                        id="c-shift"
                        value={shift}
                        onChange={(e) => setShift(e.target.value)}
                      >
                        <option value="">Choose shift...</option>
                        <option value="Lunch (11:00 AM – 3:00 PM)">Lunch · 11:00 AM – 3:00 PM</option>
                        <option value="Dinner (7:00 PM – 11:00 PM)">Dinner · 7:00 PM – 11:00 PM</option>
                      </select>
                      {errors.shift && <div className="invalid-feedback">{errors.shift}</div>}
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="c-zone" className="form-label small fw-semibold">Seating Preference *</label>
                      <select
                        className={`form-select ${errors.zone ? 'is-invalid' : ''}`}
                        id="c-zone"
                        value={zone}
                        onChange={(e) => setZone(e.target.value)}
                      >
                        <option value="">Choose seating...</option>
                        <option value="Indoor Renovated AC Hall">Indoor Renovated AC Hall</option>
                        <option value="Outdoor Evening Patio (7 PM+)">Outdoor Evening Patio (7 PM+)</option>
                        <option value="Either Available">Either Available</option>
                      </select>
                      {errors.zone && <div className="invalid-feedback">{errors.zone}</div>}
                    </div>
                    <div className="col-12">
                      <label htmlFor="c-note" className="form-label small fw-semibold">Dietary / Special Notes</label>
                      <textarea
                        className="form-control"
                        id="c-note"
                        rows={3}
                        placeholder="Any dietary or seating requests..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      ></textarea>
                    </div>
                    <div className="col-12 d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2">
                      <button type="submit" className="btn btn-terracotta px-4">
                        <i className="bi bi-send-check me-1"></i> Send Enquiry
                      </button>
                      <span className="small text-muted-warm">Demo form · No backend email sent</span>
                    </div>
                  </div>
                </form>

                {submitted && (
                  <div
                    className="alert alert-success border-0 rounded-4 mt-4"
                    style={{ background: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
                  >
                    <h4 className="h6 fw-bold mb-1">
                      <i className="bi bi-check-circle-fill me-1"></i>Enquiry Prepared (Demo Confirmation)
                    </h4>
                    <p className="small mb-2">
                      Thank you, <strong>{submitted.name}</strong>! Your request for <strong>{submitted.guests} guests</strong> during{' '}
                      <strong>{submitted.shift}</strong> ({submitted.zone}) is ready.
                    </p>
                    <p className="small mb-0">
                      For instant confirmation, call <a href="tel:09558526363" className="fw-bold text-decoration-underline">095585 26363</a>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
