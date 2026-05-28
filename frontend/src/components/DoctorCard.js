import React from 'react';
import { useNavigate } from 'react-router-dom';
import './DoctorCard.css';

const specialtyColors = {
  'Cardiologist': '#EF4444', 'Dermatologist': '#10B981', 'Orthopedic': '#F59E0B',
  'Pediatrician': '#06B6D4', 'Neurologist': '#8B5CF6', 'Gynecologist': '#EC4899',
  'Dentist': '#2563EB', 'General Physician': '#64748B'
};

export default function DoctorCard({ doctor }) {
  const navigate = useNavigate();
  const initials = doctor.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const color = specialtyColors[doctor.specialty] || '#2563EB';

  return (
    <div className="doctor-card glass-card" onClick={() => navigate(`/doctors/${doctor._id}`)}>
      <div className="dc-header">
        <div className="dc-avatar" style={{ background: `linear-gradient(135deg, ${color}22, ${color}44)`, border: `2px solid ${color}44` }}>
          <span style={{ color }}>{initials}</span>
        </div>
        <div className="dc-info">
          <h3 className="dc-name">{doctor.name}</h3>
          <span className="dc-specialty" style={{ color, background: `${color}15` }}>{doctor.specialty}</span>
        </div>
        <div className="dc-rating">
          <span className="dc-star">⭐</span>
          <span className="dc-rating-val">{doctor.rating}</span>
          <span className="dc-review-count">({doctor.reviewCount})</span>
        </div>
      </div>

      <div className="dc-meta">
        <div className="dc-meta-item">
          <span className="dc-meta-icon">🏥</span>
          <span>{doctor.experience} yrs exp.</span>
        </div>
        <div className="dc-meta-item">
          <span className="dc-meta-icon">📍</span>
          <span>{doctor.location}</span>
        </div>
      </div>

      {doctor.bio && <p className="dc-bio">{doctor.bio.slice(0, 90)}{doctor.bio.length > 90 ? '...' : ''}</p>}

      <div className="dc-footer">
        <div className="dc-fee">
          <span className="dc-fee-label">Consultation</span>
          <span className="dc-fee-val">₹{doctor.fees}</span>
        </div>
        <button className="btn-primary dc-btn">Book Now</button>
      </div>
    </div>
  );
}
