import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import DoctorCard from '../components/DoctorCard';
import './Doctors.css';

const specialtyIcons = {
  'Cardiologist': '❤️', 'Dermatologist': '🌿', 'Orthopedic': '🦴',
  'Pediatrician': '👶', 'Neurologist': '🧠', 'Gynecologist': '🌸',
  'Dentist': '🦷', 'General Physician': '🩺'
};

export default function Doctors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get('specialty') || '');

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (selectedSpecialty) params.specialty = selectedSpecialty;
      const res = await api.get('/doctors', { params });
      setDoctors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/doctors/meta/specialties').then(r => setSpecialties(r.data));
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchDoctors, 300);
    return () => clearTimeout(timer);
  }, [search, selectedSpecialty]);

  const clearFilters = () => { setSearch(''); setSelectedSpecialty(''); setSearchParams({}); };

  return (
    <div className="doctors-page">
      <div className="page-container">
        <div className="page-header">
          <div className="section-label">👨‍⚕️ Our Medical Team</div>
          <h1>Find Your Doctor</h1>
          <p>Browse our network of verified specialists and book instantly</p>
        </div>

        {/* Search & Filter */}
        <div className="filter-section glass-card">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="input-field search-input"
              type="text"
              placeholder="Search doctor by name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="specialty-filters">
            <button
              className={`filter-chip ${!selectedSpecialty ? 'active' : ''}`}
              onClick={() => { setSelectedSpecialty(''); setSearchParams({}); }}
            >All</button>
            {specialties.map(sp => (
              <button
                key={sp}
                className={`filter-chip ${selectedSpecialty === sp ? 'active' : ''}`}
                onClick={() => { setSelectedSpecialty(sp); setSearchParams({ specialty: sp }); }}
              >
                {specialtyIcons[sp] || '🩺'} {sp}
              </button>
            ))}
          </div>
          {(search || selectedSpecialty) && (
            <button className="clear-btn" onClick={clearFilters}>✕ Clear filters</button>
          )}
        </div>

        {/* Results */}
        <div className="results-meta">
          {!loading && (
            <p className="results-count">
              Showing <strong>{doctors.length}</strong> doctor{doctors.length !== 1 ? 's' : ''}
              {selectedSpecialty && <> in <strong>{selectedSpecialty}</strong></>}
              {search && <> matching "<strong>{search}</strong>"</>}
            </p>
          )}
        </div>

        {loading ? (
          <div className="spinner"></div>
        ) : doctors.length === 0 ? (
          <div className="empty-state glass-card">
            <div className="empty-icon">🔍</div>
            <h3>No doctors found</h3>
            <p>Try adjusting your search or filters</p>
            <button className="btn-secondary" onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <div className="doctors-grid animate-fadeInUp">
            {doctors.map(doc => <DoctorCard key={doc._id} doctor={doc} />)}
          </div>
        )}
      </div>
    </div>
  );
}
