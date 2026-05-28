import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './DoctorDetail.css';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

function getNext14Days() {
  const days = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      date: d.toISOString().split('T')[0],
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      dayFull: DAYS[d.getDay() === 0 ? 6 : d.getDay() - 1]
    });
  }
  return days;
}

export default function DoctorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const dates = getNext14Days();

  useEffect(() => {
    api.get(`/doctors/${id}`)
      .then(r => { setDoctor(r.data); setLoading(false); })
      .catch(() => { toast.error('Doctor not found'); navigate('/doctors'); });
  }, [id]);

  useEffect(() => {
    if (!selectedDate) return;
    setSlotsLoading(true);
    setSelectedSlot('');
    api.get(`/slots/${id}`, { params: { date: selectedDate } })
      .then(r => setSlots(r.data.slots || []))
      .catch(() => toast.error('Failed to load slots'))
      .finally(() => setSlotsLoading(false));
  }, [selectedDate, id]);

  const handleBook = async () => {
    if (!user) { toast.error('Please login to book an appointment'); navigate('/login'); return; }
    if (!selectedDate || !selectedSlot) { toast.error('Please select a date and time slot'); return; }
    setBooking(true);
    try {
      await api.post('/appointments', { doctorId: id, date: selectedDate, timeSlot: selectedSlot, reason });
      toast.success('🎉 Appointment booked successfully!');
      navigate('/my-appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!doctor) return null;

  const initials = doctor.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const availableSlots = slots.filter(s => s.available);

  return (
    <div className="doctor-detail-page">
      <div className="page-container">
        {/* Back */}
        <button className="back-btn" onClick={() => navigate('/doctors')}>← Back to Doctors</button>

        <div className="detail-grid">
          {/* Left: Doctor Info */}
          <div className="detail-left">
            {/* Profile Card */}
            <div className="profile-card glass-card animate-fadeInUp">
              <div className="profile-avatar-wrap">
                <div className="profile-avatar">{initials}</div>
                <div className="online-dot"></div>
              </div>
              <h1 className="profile-name">{doctor.name}</h1>
              <span className="profile-specialty">{doctor.specialty}</span>
              <div className="profile-stats">
                <div className="pstat">
                  <div className="pstat-val">⭐ {doctor.rating}</div>
                  <div className="pstat-label">{doctor.reviewCount} reviews</div>
                </div>
                <div className="pstat-divider"></div>
                <div className="pstat">
                  <div className="pstat-val">{doctor.experience}+</div>
                  <div className="pstat-label">Years Exp.</div>
                </div>
                <div className="pstat-divider"></div>
                <div className="pstat">
                  <div className="pstat-val">₹{doctor.fees}</div>
                  <div className="pstat-label">Consult fee</div>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="about-card glass-card">
              <h2>About</h2>
              <p>{doctor.bio || 'Experienced specialist committed to patient care and health.'}</p>
              <div className="detail-meta-list">
                <div className="detail-meta-item">
                  <span>📍</span><span>{doctor.location}</span>
                </div>
                <div className="detail-meta-item">
                  <span>📞</span><span>{doctor.phone || 'Contact via booking'}</span>
                </div>
                <div className="detail-meta-item">
                  <span>⏰</span>
                  <span>{doctor.workingHours?.start} – {doctor.workingHours?.end}</span>
                </div>
                <div className="detail-meta-item">
                  <span>📅</span>
                  <span>{doctor.availableDays?.join(', ')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Booking */}
          <div className="detail-right">
            <div className="booking-card glass-card animate-fadeInUp">
              <h2 className="booking-title">Book an Appointment</h2>

              {/* Date Picker */}
              <div className="section-block">
                <h3 className="block-label">Select Date</h3>
                <div className="date-scroll">
                  {dates.map(d => {
                    const isAvailableDay = doctor.availableDays?.includes(d.dayFull);
                    return (
                      <button
                        key={d.date}
                        className={`date-chip ${selectedDate === d.date ? 'selected' : ''} ${!isAvailableDay ? 'unavailable' : ''}`}
                        onClick={() => isAvailableDay && setSelectedDate(d.date)}
                        disabled={!isAvailableDay}
                      >
                        <span className="date-day">{d.day}</span>
                        <span className="date-num">{d.num}</span>
                        <span className="date-month">{d.month}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slots */}
              {selectedDate && (
                <div className="section-block">
                  <h3 className="block-label">
                    Available Slots
                    {availableSlots.length > 0 && <span className="slot-count">{availableSlots.length} available</span>}
                  </h3>
                  {slotsLoading ? (
                    <div className="spinner" style={{margin:'20px auto'}}></div>
                  ) : slots.length === 0 ? (
                    <p className="no-slots">No working hours on this day</p>
                  ) : (
                    <div className="slots-grid">
                      {slots.map(slot => (
                        <button
                          key={slot.time}
                          className={`slot-btn ${selectedSlot === slot.time ? 'selected' : ''} ${!slot.available ? 'booked' : ''}`}
                          onClick={() => slot.available && setSelectedSlot(slot.time)}
                          disabled={!slot.available}
                        >
                          {slot.time}
                          {!slot.available && <span className="booked-label">Booked</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Reason */}
              {selectedSlot && (
                <div className="section-block">
                  <h3 className="block-label">Reason for Visit <span className="optional">(optional)</span></h3>
                  <textarea
                    className="input-field reason-field"
                    rows={3}
                    placeholder="Describe your symptoms or reason..."
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                  />
                </div>
              )}

              {/* Summary & Book */}
              {selectedSlot && (
                <div className="booking-summary">
                  <div className="summary-row">
                    <span>📅 Date</span><strong>{new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                  </div>
                  <div className="summary-row">
                    <span>⏰ Time</span><strong>{selectedSlot}</strong>
                  </div>
                  <div className="summary-row">
                    <span>💰 Fee</span><strong>₹{doctor.fees}</strong>
                  </div>
                </div>
              )}

              <button
                className="btn-primary book-btn"
                onClick={handleBook}
                disabled={!selectedDate || !selectedSlot || booking}
              >
                {booking ? 'Booking...' : !selectedDate ? 'Select a Date' : !selectedSlot ? 'Select a Time Slot' : '✅ Confirm Appointment'}
              </button>

              {!user && (
                <p className="login-notice">
                  <span>🔒</span> <a href="/login">Login</a> to book an appointment
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
