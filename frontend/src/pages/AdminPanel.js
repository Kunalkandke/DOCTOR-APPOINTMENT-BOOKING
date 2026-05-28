import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import './AdminPanel.css';

const TABS = ['dashboard', 'appointments', 'doctors', 'patients'];

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [doctorForm, setDoctorForm] = useState({
    name: '', specialty: '', email: '', phone: '', experience: '', fees: '', bio: '', location: 'Main Clinic'
  });

  useEffect(() => { loadTab(activeTab); }, [activeTab]);

  const loadTab = async (tab) => {
    setLoading(true);
    try {
      if (tab === 'dashboard') {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } else if (tab === 'appointments') {
        const res = await api.get('/admin/appointments');
        setAppointments(res.data);
      } else if (tab === 'doctors') {
        const res = await api.get('/doctors');
        setDoctors(res.data);
      } else if (tab === 'patients') {
        const res = await api.get('/admin/patients');
        setPatients(res.data);
      }
    } catch (err) { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  const handleSeedDoctors = async () => {
    try {
      await api.post('/admin/seed');
      toast.success('Demo doctors seeded! ✅');
      if (activeTab === 'doctors') loadTab('doctors');
    } catch (err) { toast.error('Seed failed'); }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctors', { ...doctorForm, experience: Number(doctorForm.experience), fees: Number(doctorForm.fees) });
      toast.success('Doctor added!');
      setShowAddDoctor(false);
      setDoctorForm({ name: '', specialty: '', email: '', phone: '', experience: '', fees: '', bio: '', location: 'Main Clinic' });
      loadTab('doctors');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add doctor'); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      loadTab('appointments');
    } catch (err) { toast.error('Update failed'); }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this doctor?')) return;
    try {
      await api.delete(`/doctors/${id}`);
      toast.success('Doctor deactivated');
      loadTab('doctors');
    } catch (err) { toast.error('Failed'); }
  };

  const statusColor = { pending: '#F59E0B', confirmed: '#2563EB', completed: '#10B981', cancelled: '#EF4444' };

  return (
    <div className="admin-page">
      <div className="page-container">
        <div className="admin-header">
          <div>
            <div className="section-label">⚙️ Admin Panel</div>
            <h1>Dashboard</h1>
            <p>Manage doctors, appointments, and patients</p>
          </div>
          <button className="btn-secondary seed-btn" onClick={handleSeedDoctors}>
            🌱 Seed Demo Doctors
          </button>
        </div>

        {/* Tabs */}
        <div className="admin-tabs glass-card">
          {TABS.map(tab => (
            <button key={tab} className={`admin-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
              {tab === 'dashboard' && '📊'} {tab === 'appointments' && '📅'} {tab === 'doctors' && '👨‍⚕️'} {tab === 'patients' && '👥'}
              {' '}{tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {loading ? <div className="spinner"></div> : (
          <>
            {/* Dashboard */}
            {activeTab === 'dashboard' && stats && (
              <div className="dashboard-content animate-fadeInUp">
                <div className="stats-row">
                  {[
                    { label: 'Total Patients', val: stats.totalPatients, icon: '👥', color: '#2563EB' },
                    { label: 'Active Doctors', val: stats.totalDoctors, icon: '👨‍⚕️', color: '#10B981' },
                    { label: 'Total Appointments', val: stats.totalAppointments, icon: '📅', color: '#8B5CF6' },
                    { label: 'Revenue (Completed)', val: `₹${stats.revenue?.toLocaleString()}`, icon: '💰', color: '#F59E0B' }
                  ].map((s, i) => (
                    <div key={i} className="stat-tile glass-card" style={{'--accent': s.color}}>
                      <div className="st-icon">{s.icon}</div>
                      <div className="st-val">{s.val}</div>
                      <div className="st-label">{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="status-breakdown glass-card">
                  <h2>Appointment Status Breakdown</h2>
                  <div className="breakdown-grid">
                    {Object.entries(stats.byStatus).map(([key, val]) => (
                      <div key={key} className="breakdown-item">
                        <div className="breakdown-bar-wrap">
                          <div className="breakdown-bar" style={{ width: `${stats.totalAppointments ? (val / stats.totalAppointments * 100) : 0}%`, background: statusColor[key] }}></div>
                        </div>
                        <div className="breakdown-info">
                          <span className="breakdown-label">{key}</span>
                          <span className="breakdown-val">{val}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Appointments */}
            {activeTab === 'appointments' && (
              <div className="admin-table-wrap animate-fadeInUp">
                <div className="admin-table glass-card">
                  <table>
                    <thead>
                      <tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Fee</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {appointments.map(a => (
                        <tr key={a._id}>
                          <td><div className="td-name">{a.patient?.name}</div><div className="td-sub">{a.patient?.email}</div></td>
                          <td><div className="td-name">{a.doctor?.name}</div><div className="td-sub">{a.doctor?.specialty}</div></td>
                          <td>{a.date}</td>
                          <td>{a.timeSlot}</td>
                          <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                          <td>₹{a.fees}</td>
                          <td>
                            <select className="status-select" value={a.status}
                              onChange={e => handleStatusChange(a._id, e.target.value)}>
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {appointments.length === 0 && <div className="table-empty">No appointments found</div>}
                </div>
              </div>
            )}

            {/* Doctors */}
            {activeTab === 'doctors' && (
              <div className="animate-fadeInUp">
                <div className="section-action">
                  <button className="btn-primary" onClick={() => setShowAddDoctor(!showAddDoctor)}>
                    {showAddDoctor ? '✕ Cancel' : '+ Add Doctor'}
                  </button>
                </div>

                {showAddDoctor && (
                  <div className="add-form glass-card">
                    <h2>Add New Doctor</h2>
                    <form className="doctor-form" onSubmit={handleAddDoctor}>
                      <div className="form-row">
                        <div className="form-group"><label className="form-label">Full Name *</label><input className="input-field" value={doctorForm.name} onChange={e => setDoctorForm({...doctorForm, name: e.target.value})} required /></div>
                        <div className="form-group"><label className="form-label">Specialty *</label><input className="input-field" value={doctorForm.specialty} onChange={e => setDoctorForm({...doctorForm, specialty: e.target.value})} required /></div>
                      </div>
                      <div className="form-row">
                        <div className="form-group"><label className="form-label">Email *</label><input className="input-field" type="email" value={doctorForm.email} onChange={e => setDoctorForm({...doctorForm, email: e.target.value})} required /></div>
                        <div className="form-group"><label className="form-label">Phone</label><input className="input-field" value={doctorForm.phone} onChange={e => setDoctorForm({...doctorForm, phone: e.target.value})} /></div>
                      </div>
                      <div className="form-row">
                        <div className="form-group"><label className="form-label">Experience (years)</label><input className="input-field" type="number" value={doctorForm.experience} onChange={e => setDoctorForm({...doctorForm, experience: e.target.value})} /></div>
                        <div className="form-group"><label className="form-label">Consultation Fee (₹)</label><input className="input-field" type="number" value={doctorForm.fees} onChange={e => setDoctorForm({...doctorForm, fees: e.target.value})} /></div>
                      </div>
                      <div className="form-group"><label className="form-label">Location</label><input className="input-field" value={doctorForm.location} onChange={e => setDoctorForm({...doctorForm, location: e.target.value})} /></div>
                      <div className="form-group"><label className="form-label">Bio</label><textarea className="input-field" rows={3} value={doctorForm.bio} onChange={e => setDoctorForm({...doctorForm, bio: e.target.value})} /></div>
                      <button className="btn-primary" type="submit">Add Doctor</button>
                    </form>
                  </div>
                )}

                <div className="admin-table glass-card">
                  <table>
                    <thead><tr><th>Doctor</th><th>Specialty</th><th>Experience</th><th>Rating</th><th>Fee</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {doctors.map(d => (
                        <tr key={d._id}>
                          <td><div className="td-name">{d.name}</div><div className="td-sub">{d.email}</div></td>
                          <td>{d.specialty}</td>
                          <td>{d.experience} yrs</td>
                          <td>⭐ {d.rating}</td>
                          <td>₹{d.fees}</td>
                          <td><span className={`badge ${d.isActive ? 'badge-confirmed' : 'badge-cancelled'}`}>{d.isActive ? 'Active' : 'Inactive'}</span></td>
                          <td>{d.isActive && <button className="btn-danger" style={{fontSize:'0.78rem',padding:'6px 14px'}} onClick={() => handleDeactivate(d._id)}>Deactivate</button>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {doctors.length === 0 && <div className="table-empty">No doctors. Use "Seed Demo Doctors" to add sample data.</div>}
                </div>
              </div>
            )}

            {/* Patients */}
            {activeTab === 'patients' && (
              <div className="admin-table-wrap animate-fadeInUp">
                <div className="admin-table glass-card">
                  <table>
                    <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead>
                    <tbody>
                      {patients.map(p => (
                        <tr key={p._id}>
                          <td><div className="td-name">{p.name}</div></td>
                          <td>{p.email}</td>
                          <td>{p.phone || '—'}</td>
                          <td>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {patients.length === 0 && <div className="table-empty">No patients registered yet</div>}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
