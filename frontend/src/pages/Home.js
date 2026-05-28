import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import DoctorCard from '../components/DoctorCard';
import './Home.css';

const specialtyIcons = {
  'Cardiologist': '❤️', 'Dermatologist': '🌿', 'Orthopedic': '🦴',
  'Pediatrician': '👶', 'Neurologist': '🧠', 'Gynecologist': '🌸',
  'Dentist': '🦷', 'Ophthalmologist': '👁️', 'General Physician': '🩺'
};

const stats = [
  { value: '500+', label: 'Expert Doctors' },
  { value: '50K+', label: 'Happy Patients' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '24/7', label: 'Online Support' }
];

export default function Home() {
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/doctors?limit=6'),
      api.get('/doctors/meta/specialties')
    ]).then(([docsRes, specRes]) => {
      setFeaturedDoctors(docsRes.data.slice(0, 6));
      setSpecialties(specRes.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
        <div className="page-container">
          <div className="hero-content">
            <div className="hero-left animate-fadeInUp">
              <div className="section-label">🏥 Trusted Healthcare Platform</div>
              <h1 className="hero-title">
                Book Your Doctor<br />
                <span className="gradient-text">Appointment</span><br />
                <span className="hero-sub">Instantly & Easily</span>
              </h1>
              <p className="hero-desc">
                Connect with top-rated specialists near you. Book appointments in seconds,
                manage your health journey, and get the care you deserve.
              </p>
              <div className="hero-actions">
                <Link to="/doctors" className="btn-primary hero-btn">Find a Doctor →</Link>
                <Link to="/register" className="btn-secondary hero-btn">Get Started Free</Link>
              </div>
              <div className="hero-trust">
                <div className="trust-avatars">
                  {['A','B','C','D'].map((l,i) => (
                    <div key={i} className="trust-avatar" style={{background: ['#2563EB','#06B6D4','#8B5CF6','#10B981'][i]}}>{l}</div>
                  ))}
                </div>
                <span className="trust-text"><strong>10,000+</strong> patients booked this month</span>
              </div>
            </div>
            <div className="hero-right animate-fadeIn">
              <div className="hero-card glass-card">
                <div className="hero-card-header">
                  <div className="hc-icon">📅</div>
                  <div>
                    <div className="hc-title">Quick Booking</div>
                    <div className="hc-sub">Available today</div>
                  </div>
                  <div className="hc-badge">LIVE</div>
                </div>
                <div className="hero-slots">
                  {['09:00 AM', '10:30 AM', '02:00 PM', '04:30 PM'].map((t, i) => (
                    <div key={i} className={`hero-slot ${i === 1 ? 'booked' : ''}`}>
                      <span>{t}</span>
                      <span className="slot-status">{i === 1 ? 'Booked' : 'Available'}</span>
                    </div>
                  ))}
                </div>
                <div className="floating-tag tag-1">⭐ 4.9 Rating</div>
                <div className="floating-tag tag-2">✅ Verified Doctors</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="page-container">
          <div className="stats-grid">
            {stats.map((s, i) => (
              <div key={i} className="stat-card glass-card">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialties */}
      {specialties.length > 0 && (
        <section className="specialties-section">
          <div className="page-container">
            <div className="section-header">
              <div className="section-label">🔬 Browse by Specialty</div>
              <h2>Find the Right <span className="gradient-text">Specialist</span></h2>
              <p>Choose from our wide range of medical specialties</p>
            </div>
            <div className="specialties-grid">
              {specialties.map((sp, i) => (
                <button key={i} className="specialty-chip glass-card"
                  onClick={() => navigate(`/doctors?specialty=${sp}`)}>
                  <span className="sp-icon">{specialtyIcons[sp] || '🩺'}</span>
                  <span className="sp-name">{sp}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Doctors */}
      <section className="featured-section">
        <div className="page-container">
          <div className="section-header">
            <div className="section-label">⭐ Top Rated</div>
            <h2>Meet Our <span className="gradient-text">Expert Doctors</span></h2>
            <p>Handpicked specialists with proven track records</p>
          </div>
          {loading ? (
            <div className="spinner"></div>
          ) : (
            <>
              <div className="doctors-grid">
                {featuredDoctors.map(doc => <DoctorCard key={doc._id} doctor={doc} />)}
              </div>
              <div className="view-all-wrap">
                <Link to="/doctors" className="btn-secondary">View All Doctors →</Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="page-container">
          <div className="section-header">
            <div className="section-label">📋 How It Works</div>
            <h2>Book in <span className="gradient-text">3 Simple Steps</span></h2>
          </div>
          <div className="steps-grid">
            {[
              { step: '01', icon: '🔍', title: 'Find Your Doctor', desc: 'Search by specialty, name or location. Read reviews and check availability.' },
              { step: '02', icon: '📅', title: 'Pick a Slot', desc: 'Choose a date and time that works for you from available slots.' },
              { step: '03', icon: '✅', title: 'Confirm Booking', desc: 'Get instant confirmation. Manage your appointments from your dashboard.' }
            ].map((s, i) => (
              <div key={i} className="step-card glass-card">
                <div className="step-num">{s.step}</div>
                <div className="step-icon">{s.icon}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="page-container">
          <div className="cta-card glass-card">
            <h2>Ready to Take Control of Your Health?</h2>
            <p>Join thousands of patients who trust MediBook for their healthcare needs.</p>
            <Link to="/register" className="btn-primary">Create Free Account →</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="page-container">
          <div className="footer-inner">
            <div className="footer-logo">
              <span>Medi</span><span style={{color:'#2563EB'}}>Book</span>
            </div>
            <p>© 2025 MediBook. All rights reserved. Built with ❤️ for better healthcare.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
