// app/page.js
"use client";

import PublicLayout from "@/components/PublicLayout";
import PortalsSection from "@/components/common/PortalsSection";
import { useEffect, useState } from "react";
import {
  heroImages,
  testimonials,
  faqs,
  partners,
  galleryImages,
} from "@/lib/data";

export default function Home() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [openFAQ, setOpenFAQ] = useState(null);

  useEffect(() => {
    const id = setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <PublicLayout>
      <section className="hero-section" aria-label="Hero image slider">
        <div className="slider-container">
          {heroImages.map((img, i) => (
            <div key={`hero-${i}`} className={`slide ${heroIndex === i ? "active" : ""}`}>
              <img src={img.url} alt={img.alt} loading={i === 0 ? "eager" : "lazy"} />
              <div className="overlay">
                <div className="hero-text">
                  <h1>Flood Donation Tracking Management System</h1>
                  <p>A National Disaster Management Authority (NDMA) Initiative</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="overview-section">
        <div className="container">
          <h1 className="section-title">About FDTMS</h1>
          <div className="overview-grid">
            <div className="overview-text">
              <p>The <strong>Flood Donation Tracking Management System</strong> is Pakistan's official digital platform designed to ensure <strong>transparent, fast, and accountable</strong> distribution of flood relief aid.</p>
              <p>From victim registration to real-time aid delivery tracking — every step is monitored and verified by NDMA.</p>
              <ul className="features-list">
                <li>Real-time inventory tracking</li>
                <li>Smart NGO assignment based on location & resources</li>
                <li>Full transparency & audit trail</li>
                <li>Direct coordination with NDMA</li>
              </ul>
            </div>
            <div className="overview-image">
              <img
                src="https://tse3.mm.bing.net/th/id/OIP.uL2gBBjsfrRiq6QGF-7DQgHaEc?rs=1&pid=ImgDetMain&o=7&rm=3"
                alt="NDMA Team coordinating relief efforts"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      <PortalsSection />

      <section className="stats-section">
        <div className="container">
          <h1 className="section-title">Live Impact Dashboard</h1>
          <div className="stats-grid">
            <div className="stat-card">
              <i className="fas fa-users" aria-hidden="true"></i>
              <div className="content">
                <h1>5,230</h1>
                <p>Registered Victims</p>
              </div>
            </div>
            <div className="stat-card">
              <i className="fas fa-hands-helping" aria-hidden="true"></i>
              <div className="content">
                <h1>94</h1>
                <p>Partner NGOs</p>
              </div>
            </div>
            <div className="stat-card">
              <i className="fas fa-truck" aria-hidden="true"></i>
              <div className="content">
                <h1>38,100</h1>
                <p>Aid Delivered</p>
              </div>
            </div>
            <div className="stat-card">
              <i className="fas fa-map-marked-alt" aria-hidden="true"></i>
              <div className="content">
                <h1>48</h1>
                <p>Districts Covered</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="partners-section">
        <div className="container">
          <h1 className="section-title">Our Trusted NGO Partners</h1>
          <div className="partners-grid">
            {partners.map((partner) => (
              <div key={`partner-${partner.id}`} className="partner-logo">
                <img src={partner.url} alt={`${partner.name} logo`} loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="services-section">
        <div className="container">
          <h1 className="section-title">Our Core Services</h1>
          <div className="services-grid">
            <div className="service-card">
              <i className="fas fa-truck" aria-hidden="true"></i>
              <h1>Smart Aid Assignment</h1>
              <p>Automatically assign nearest NGO with available resources</p>
            </div>
            <div className="service-card">
              <i className="fas fa-mobile-alt" aria-hidden="true"></i>
              <h1>Real-time Tracking</h1>
              <p>Victims can track their request status live</p>
            </div>
            <div className="service-card">
              <i className="fas fa-boxes" aria-hidden="true"></i>
              <h1>Inventory Management</h1>
              <p>NGOs update water, food, tents, medicine in real-time</p>
            </div>
            <div className="service-card">
              <i className="fas fa-check-circle" aria-hidden="true"></i>
              <h1>Verified Requests</h1>
              <p>All requests verified by trained NDMA staff</p>
            </div>
          </div>
        </div>
      </section>

      <section className="testimonials-section">
        <div className="container">
          <h1 className="section-title">Success Stories</h1>
          <div className="testimonials-grid">
            {testimonials.map((t) => (
              <div key={`testimonial-${t.id}`} className="testimonial-card">
                <img src={t.img} alt={`${t.name} testimonial`} loading="lazy" />
                <h1>{t.name}</h1>
                <span>({t.location})</span>
                <p>"{t.story}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="gallery-section">
        <div className="container">
          <h1 className="section-title">Relief Operations Gallery</h1>
          <div className="gallery-grid">
            {galleryImages.map((img) => (
              <div key={`gallery-${img.id}`} className="gallery-item">
                <img src={img.url} alt={img.alt} loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="coverage-section">
        <div className="container">
          <h1 className="section-title">Flood Affected Areas & Coverage</h1>
          <div className="map-container">
            <img
              src="https://th.bing.com/th/id/R.3c3384818e4b138a37be506a35a47add?rik=Tn2VVu9ogOQN8w&riu=http%3a%2f%2fwww.worldmap1.com%2fmap%2fpakistan%2flahore%2fmap_of_lahore.jpg&ehk=qZL9ZifnsMibX8zXryJrC2ZptPa3wkipkeiC9fg4gJA%3d&risl=&pid=ImgRaw&r=0"
              alt="Map showing flood affected areas in Pakistan"
              loading="lazy"
            />
            <div className="map-legend">
              <span>High Impact</span>
              <span>Aid Delivered</span>
              <span>Ongoing Operations</span>
            </div>
          </div>
        </div>
      </section>

      <section className="why-section">
        <div className="container">
          <h1 className="section-title">Why Choose FDTMS?</h1>
          <div className="why-grid">
            <div className="why-card">
              <i className="fas fa-bolt" aria-hidden="true"></i>
              <h1>Lightning Fast</h1>
              <p>Aid delivered within 24-48 hours</p>
            </div>
            <div className="why-card">
              <i className="fas fa-search-dollar" aria-hidden="true"></i>
              <h1>100% Transparent</h1>
              <p>Every donation and delivery tracked</p>
            </div>
            <div className="why-card">
              <i className="fas fa-shield-alt" aria-hidden="true"></i>
              <h1>Government Backed</h1>
              <p>Official NDMA Platform</p>
            </div>
            <div className="why-card">
              <i className="fas fa-lock" aria-hidden="true"></i>
              <h1>Secure & Private</h1>
              <p>Your data is fully protected</p>
            </div>
          </div>
        </div>
      </section>

      <section className="faq-section">
        <div className="container">
          <h1 className="section-title">Frequently Asked Questions</h1>
          <div className="faq-list">
            {faqs.map((f) => (
              <div
                key={`faq-${f.id}`}
                className={`faq-item ${openFAQ === f.id ? "open" : ""}`}
                onClick={() => setOpenFAQ(openFAQ === f.id ? null : f.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setOpenFAQ(openFAQ === f.id ? null : f.id);
                  }
                }}
              >
                <div className="faq-q">
                  <span>{f.question}</span>
                  <i className={`fas ${openFAQ === f.id ? "fa-minus" : "fa-plus"}`} aria-hidden="true"></i>
                </div>
                <div className="faq-a">{f.answer}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section">
        <div className="container">
          <h1 className="section-title">Contact Us</h1>
          <div className="contact-grid">
            <div className="contact-card">
              <i className="fas fa-phone-alt" aria-hidden="true"></i>
              <h1>Emergency Hotline</h1>
              <p>+92-51-9207111</p>
            </div>
            <div className="contact-card">
              <i className="fab fa-whatsapp" aria-hidden="true"></i>
              <h1>WhatsApp</h1>
              <p>+92-300-0555112</p>
            </div>
            <div className="contact-card">
              <i className="fas fa-envelope" aria-hidden="true"></i>
              <h1>Email</h1>
              <p>help@fdtms.gov.pk</p>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}