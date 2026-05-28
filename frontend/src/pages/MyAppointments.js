import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './MyAppointments.css';

const STATUS_TABS = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

export default function MyAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [cancelling, setCancelling] = useState(null);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments/my');
      setAppointments(res.data);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    setCancelling(id);
    try {
      await api.put(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    } finally { setCancelling(null); }
  };

  const filtered = activeTab === 'all' ? appointments : appointments.filter(a => a.status === activeTab);

  const statusIcon = { pending: '🕐', confirmed: '✅', completed: '🎉', cancelled: '❌' };

  return (
    <div className="appointments-page">
      <div className="page-container">
        <div className="page-header">
          <div className="section-label">📋 Booking History</div>
          <h1>My Appointments</h1>
          <p>Track and manage all your healthcare appointments</p>
        </div>

        {/* Tabs */}
        <div className="status-tabs glass-card">
          {STATUS_TABS.map(tab => (
            <button
              key={tab}
              className={`status-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              <span className="tab-count">
                {tab === 'all' ? appointments.length : appointments.filter(a => a.status === tab).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="spinner"></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state glass-card">
            <div className="empty-icon">🗓️</div>
            <h3>{activeTab === 'all' ? 'No appointments yet' : `No ${activeTab} appointments`}</h3>
            <p>{activeTab === 'all' ? 'Book your first appointment with a specialist' : 'Check other categories'}</p>
            {activeTab === 'all' && <a href="/doctors" className="btn-primary" style={{textDecoration:'none',marginTop:'8px'}}>Find Doctors →</a>}
          </div>
        ) : (
          <div className="appointments-list animate-fadeInUp">
            {filtered.map(appt => (
              <div key={appt._id} className={`appt-card glass-card status-${appt.status}`}>
                <div className="appt-header">
                  <div className="appt-doctor-info">
                    <div className="appt-avatar">
                      {appt.doctor?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="appt-doctor-name">{appt.doctor?.name}</h3>
                      <span className="appt-specialty">{appt.doctor?.specialty}</span>
                    </div>
                  </div>
                  <div className={`badge badge-${appt.status}`}>
                    {statusIcon[appt.status]} {appt.status}
                  </div>
                </div>

                <div className="appt-details">
                  <div className="appt-detail-item">
                    <span className="appt-detail-icon">📅</span>
                    <span>{new Date(appt.date + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-icon">⏰</span>
                    <span>{appt.timeSlot}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-icon">📍</span>
                    <span>{appt.doctor?.location || 'Main Clinic'}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-icon">💰</span>
                    <span>₹{appt.fees}</span>
                  </div>
                </div>

                {appt.reason && (
                  <div className="appt-reason">
                    <span>🗒️</span> <em>{appt.reason}</em>
                  </div>
                )}

                <div className="appt-footer">
                  <span className="appt-date-booked">
                    Booked on {new Date(appt.createdAt).toLocaleDateString('en-IN')}
                  </span>
                  {(appt.status === 'pending' || appt.status === 'confirmed') && (
                    <button
                      className="btn-danger"
                      onClick={() => handleCancel(appt._id)}
                      disabled={cancelling === appt._id}
                    >
                      {cancelling === appt._id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
