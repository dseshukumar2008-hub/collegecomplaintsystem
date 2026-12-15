import React, { useState } from 'react';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  FileText,
  Plus,
  Search,
  Tag,
  Calendar,
  Eye,
  Wifi,
  Monitor,
  BookOpen,
  Building2,
  Bus,
  GraduationCap,
  Layers,
  X
} from 'lucide-react';
import Sidebar from './Sidebar';
import ComplaintModal from './ComplaintModal';

const getCategoryBadgeStyle = (category) => {
  switch (category) {
    case 'WiFi':
      return { bg: '#eff6ff', color: '#2563eb', icon: <Wifi size={12} /> };
    case 'Infrastructure':
      return { bg: '#f5f3ff', color: '#7c3aed', icon: <Monitor size={12} /> };
    case 'Library':
      return { bg: '#eff6ff', color: '#1d4ed8', icon: <BookOpen size={12} /> };
    case 'Hostel':
      return { bg: '#fef3c7', color: '#b45309', icon: <Building2 size={12} /> };
    case 'Transport':
      return { bg: '#ecfeff', color: '#0e7490', icon: <Bus size={12} /> };
    case 'Academic':
    case 'Examination':
      return { bg: '#fdf2f8', color: '#be185d', icon: <GraduationCap size={12} /> };
    default:
      return { bg: '#f1f5f9', color: '#475569', icon: <Layers size={12} /> };
  }
};

const getStatusBadgeStyle = (status) => {
  if (status === 'Resolved') {
    return { bg: '#dcfce7', color: '#15803d', dot: '#22c55e' };
  }
  if (status === 'In Progress') {
    return { bg: '#f3e8ff', color: '#7e22ce', dot: '#a855f7' };
  }
  return { bg: '#ffedd5', color: '#c2410c', dot: '#f97316' };
};

export default function StudentDashboard({ user, complaints, addComplaint, logout, setView }) {
  const [showModal, setShowModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [formData, setFormData] = useState({ title: '', category: 'General', description: '' });

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;

  const categories = ['All', ...Array.from(new Set(complaints.map(c => c.category).filter(Boolean)))];

  const filteredComplaints = complaints.filter((c) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      (c.complaintId && c.complaintId.toLowerCase().includes(query)) ||
      (c.id && c.id.toLowerCase().includes(query)) ||
      (c.title && c.title.toLowerCase().includes(query));
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || c.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addComplaint(formData);
    setFormData({ title: '', category: 'General', description: '' });
    setShowModal(false);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', width: '100%', overflowX: 'hidden' }}>
      <Sidebar
        user={user}
        role="student"
        logout={logout}
        setView={setView}
        setShowModal={setShowModal}
      />

      <div style={{ flex: 1, padding: '24px 32px', minWidth: 0, boxSizing: 'border-box' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
              Welcome, {user.name}!
            </h1>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '4px', fontWeight: '600' }}>
              STUDENT DASHBOARD &bull; OVERVIEW OF YOUR ACTIVITY
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#ffffff', padding: '6px 14px 6px 8px', borderRadius: '9999px', boxShadow: '0 1px 3px rgba(15,23,42,0.06)', border: '1px solid #e2e8f0' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '9999px', background: '#1d4ed8', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b', lineHeight: 1.2 }}>{user.name}</div>
              <div style={{ fontSize: '9px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.04em' }}>VERIFIED STUDENT</div>
            </div>
          </div>
        </div>

        {/* My Overview */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 2px 0' }}>My Overview</h3>
          <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 14px 0' }}>Summary of your submitted complaints</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
            {/* Total Card */}
            <div style={{ background: '#ffffff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 1px 3px rgba(15,23,42,0.06)', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '9999px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <ClipboardList size={20} />
              </div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.05em' }}>TOTAL</div>
                <div style={{ fontSize: '26px', fontWeight: '700', color: '#0f172a', lineHeight: 1.15 }}>{total}</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Complaints submitted</div>
              </div>
            </div>

            {/* Pending Card */}
            <div style={{ background: '#ffffff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 1px 3px rgba(15,23,42,0.06)', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '9999px', background: '#fff7ed', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock size={20} />
              </div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.05em' }}>PENDING</div>
                <div style={{ fontSize: '26px', fontWeight: '700', color: '#0f172a', lineHeight: 1.15 }}>{pending}</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Awaiting action</div>
              </div>
            </div>

            {/* Resolved Card */}
            <div style={{ background: '#ffffff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 1px 3px rgba(15,23,42,0.06)', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '9999px', background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CheckCircle2 size={20} />
              </div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.05em' }}>RESOLVED</div>
                <div style={{ fontSize: '26px', fontWeight: '700', color: '#0f172a', lineHeight: 1.15 }}>{resolved}</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Successfully closed</div>
              </div>
            </div>
          </div>
        </div>

        {/* My Complaints Card */}
        <div style={{ background: '#ffffff', borderRadius: '14px', padding: '22px 24px', boxShadow: '0 1px 3px rgba(15,23,42,0.06)', border: '1px solid #f1f5f9' }}>
          {/* Card Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#0f172a', margin: 0 }}>My Complaints</h3>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Track and manage your submitted complaints</div>
              </div>
            </div>

            <button
              onClick={() => setShowModal(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#1d4ed8',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '9px 16px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <Plus size={15} />
              <span>New Complaint</span>
            </button>
          </div>

          {/* Search and Category Filter */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <div style={{ flex: '1 1 280px', position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', color: '#94a3b8', pointerEvents: 'none' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by complaint ID or subject..."
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13px',
                  color: '#1e293b',
                  outline: 'none',
                  background: '#ffffff'
                }}
              />
            </div>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', minWidth: '170px' }}>
              <Tag size={14} style={{ position: 'absolute', left: '12px', color: '#64748b', pointerEvents: 'none' }} />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 34px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13px',
                  color: '#334155',
                  background: '#ffffff',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
            {[
              { label: 'All', count: total, activeBg: '#1d4ed8', activeColor: '#ffffff', bg: '#eff6ff', color: '#1d4ed8', dot: null },
              { label: 'Pending', count: pending, activeBg: '#ea580c', activeColor: '#ffffff', bg: '#fff7ed', color: '#c2410c', dot: '#f97316' },
              { label: 'In Progress', count: inProgress, activeBg: '#7c3aed', activeColor: '#ffffff', bg: '#f5f3ff', color: '#6d28d9', dot: '#7c3aed' },
              { label: 'Resolved', count: resolved, activeBg: '#16a34a', activeColor: '#ffffff', bg: '#f0fdf4', color: '#15803d', dot: '#16a34a' }
            ].map((pill) => {
              const isActive = selectedStatus === pill.label;
              return (
                <button
                  key={pill.label}
                  onClick={() => setSelectedStatus(pill.label)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '9999px',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    background: isActive ? pill.activeBg : pill.bg,
                    color: isActive ? pill.activeColor : pill.color
                  }}
                >
                  {pill.dot && (
                    <span style={{ width: '7px', height: '7px', borderRadius: '9999px', background: isActive ? '#ffffff' : pill.dot }} />
                  )}
                  <span>{pill.label} ({pill.count})</span>
                </button>
              );
            })}
          </div>

          {/* Table */}
          {filteredComplaints.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '44px 0' }}>
              <div style={{ fontSize: '30px', marginBottom: '10px' }}>📭</div>
              <h3 style={{ fontSize: '15px', color: '#334155', margin: '0 0 8px 0' }}>
                {complaints.length === 0 ? 'No complaints submitted yet.' : 'No matching complaints found.'}
              </h3>
              {complaints.length === 0 && (
                <div onClick={() => setShowModal(true)} style={{ fontSize: '13px', color: '#2563eb', cursor: 'pointer', fontWeight: '500' }}>
                  Submit your first complaint &rarr;
                </div>
              )}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '12px', fontWeight: '700' }}>
                    <th style={{ padding: '12px 10px' }}>S.No.</th>
                    <th style={{ padding: '12px 10px' }}>Complaint</th>
                    <th style={{ padding: '12px 10px' }}>Category</th>
                    <th style={{ padding: '12px 10px' }}>Status</th>
                    <th style={{ padding: '12px 10px' }}>Filed On</th>
                    <th style={{ padding: '12px 10px', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((c, index) => {
                    const catStyle = getCategoryBadgeStyle(c.category);
                    const statusStyle = getStatusBadgeStyle(c.status);
                    return (
                      <tr key={c._id || c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 10px', fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap' }}>
                          <span style={{ color: '#94a3b8', marginRight: '8px' }}>{index + 1}</span>
                          <span style={{ fontWeight: '600', color: '#334155' }}>{c.complaintId || (c.id ? c.id.slice(0, 6) : '')}</span>
                        </td>
                        <td style={{ padding: '14px 10px', maxWidth: '300px' }}>
                          <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>{c.title}</div>
                          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {c.description}
                          </div>
                        </td>
                        <td style={{ padding: '14px 10px', whiteSpace: 'nowrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '9999px', fontSize: '11px', fontWeight: '600', background: catStyle.bg, color: catStyle.color }}>
                            {catStyle.icon}
                            <span>{c.category}</span>
                          </span>
                        </td>
                        <td style={{ padding: '14px 10px', whiteSpace: 'nowrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '9999px', fontSize: '11px', fontWeight: '600', background: statusStyle.bg, color: statusStyle.color }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '9999px', background: statusStyle.dot }} />
                            <span>{c.status}</span>
                          </span>
                        </td>
                        <td style={{ padding: '14px 10px', fontSize: '12px', color: '#475569', whiteSpace: 'nowrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <Calendar size={13} color="#64748b" />
                            <span>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : c.date}</span>
                          </span>
                        </td>
                        <td style={{ padding: '14px 10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button
                            onClick={() => setSelectedComplaint(c)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '5px 12px',
                              borderRadius: '9999px',
                              border: 'none',
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              fontSize: '12px',
                              fontWeight: '600',
                              cursor: 'pointer'
                            }}
                          >
                            <Eye size={13} />
                            <span>View Details</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* New Complaint Modal */}
      <ComplaintModal
        showModal={showModal}
        setShowModal={setShowModal}
        formData={formData}
        setFormData={setFormData}
        handleSubmit={handleSubmit}
      />

      {/* View Details Modal */}
      {selectedComplaint && (
        <div className="modal-overlay" onClick={() => setSelectedComplaint(null)}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '540px',
              width: '100%',
              background: '#ffffff',
              borderRadius: '14px',
              padding: '24px 26px',
              boxShadow: '0 20px 25px -5px rgba(15,23,42,0.1), 0 8px 10px -6px rgba(15,23,42,0.06)',
              border: '1px solid #e2e8f0'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9', marginBottom: '18px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Complaint Details</h2>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '3px 0 0 0' }}>Complete complaint information</p>
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                aria-label="Close modal"
                style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', color: '#64748b', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '13px' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 12px' }}>
                <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Complaint ID</div>
                <div style={{ color: '#1e293b', fontWeight: '600', fontSize: '12px', marginTop: '3px', fontFamily: 'monospace', wordBreak: 'break-all', userSelect: 'text' }}>
                  {selectedComplaint.complaintId || selectedComplaint.id}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Subject</div>
                <div style={{ color: '#0f172a', fontWeight: '700', fontSize: '16px', marginTop: '4px', lineHeight: 1.35 }}>
                  {selectedComplaint.title}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px', padding: '12px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Category</div>
                  <div style={{ color: '#0f172a', fontWeight: '600', marginTop: '5px' }}>{selectedComplaint.category}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Status</div>
                  <div style={{ marginTop: '5px' }}>
                    {(() => {
                      const statusStyle = getStatusBadgeStyle(selectedComplaint.status);
                      return (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '9999px', fontSize: '11px', fontWeight: '600', background: statusStyle.bg, color: statusStyle.color }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '9999px', background: statusStyle.dot }} />
                          <span>{selectedComplaint.status}</span>
                        </span>
                      );
                    })()}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Filed On</div>
                  <div style={{ color: '#0f172a', fontWeight: '600', marginTop: '5px' }}>
                    {selectedComplaint.createdAt ? new Date(selectedComplaint.createdAt).toLocaleDateString() : selectedComplaint.date}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>Description</div>
                <div style={{ color: '#334155', lineHeight: 1.6, background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {selectedComplaint.description}
                </div>
              </div>

              {selectedComplaint.resolutionMessage && (
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>Resolution Message</div>
                  <div style={{ color: '#166534', lineHeight: 1.6, background: '#f0fdf4', padding: '12px 14px', borderRadius: '8px', border: '1px solid #bbf7d0', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {selectedComplaint.resolutionMessage}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AddComplaint({ addComplaint, setView }) {
  const [formData, setFormData] = useState({ title: '', category: 'General', description: '' });

  return (
    <div className="center-container">
      <div className="card card-lg">
        <button onClick={() => setView('dashboard')} className="btn-text">Back to Dashboard</button>
        <h2 className="title">File New Complaint</h2>

        <form onSubmit={(e) => { e.preventDefault(); addComplaint(formData); setView('dashboard'); }}>
          <label className="label">Subject</label>
          <input
            required
            type="text"
            className="input-field"
            placeholder="Title of your issue"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <label className="label">Category</label>
          <select
            className="input-field"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            <option>General</option>
            <option>Academic</option>
            <option>Infrastructure</option>
            <option>Library</option>
            <option>Hostel</option>
            <option>Transport</option>
            <option>WiFi</option>
            <option>Examination</option>
          </select>

          <label className="label">Description</label>
          <textarea
            required
            rows="4"
            className="input-field"
            placeholder="Describe your issue..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          ></textarea>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>Submit Complaint</button>
        </form>
      </div>
    </div>
  );
}
