import React from 'react';
import { GraduationCap, LayoutGrid, Plus, LogOut, ShieldCheck, List } from 'lucide-react';

export default function Sidebar({ user, role, logout, setView, setShowModal }) {
  if (role === 'admin') {
    return (
      <nav
        style={{
          background: '#0f172a',
          color: '#e2e8f0',
          width: '230px',
          minWidth: '230px',
          height: '100vh',
          position: 'sticky',
          top: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: '20px 14px',
          boxSizing: 'border-box',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 8px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(245,158,11,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24', flexShrink: 0 }}>
            <ShieldCheck size={20} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', width: '100%' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '0.04em', color: '#ffffff' }}>ADMIN PANEL</span>
            <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px', letterSpacing: '0.05em' }}>
              MANAGEMENT
            </div>
          </div>
        </div>

        <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '0.08em', color: '#64748b', padding: '20px 10px 8px', textTransform: 'uppercase' }}>
          Main Menu
        </div>

        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <li
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '8px',
              background: '#1d4ed8',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <LayoutGrid size={16} />
            <span>Dashboard</span>
          </li>
          <li
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '8px',
              color: '#cbd5e1',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            <List size={16} />
            <span>All Complaints</span>
          </li>
        </ul>

        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div
            onClick={logout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '8px',
              color: '#cbd5e1',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </div>
        </div>
      </nav>
    );
  }

  // Student Sidebar
  return (
    <nav
      style={{
        background: '#0f172a',
        color: '#e2e8f0',
        width: '230px',
        minWidth: '230px',
        height: '100vh',
        position: 'sticky',
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 14px',
        boxSizing: 'border-box',
        flexShrink: 0
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 8px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(59,130,246,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', flexShrink: 0 }}>
          <GraduationCap size={20} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', width: '100%' }}>
          <span style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '0.04em', color: '#ffffff' }}>STUDENT PORTAL</span>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user.email}
          </div>
        </div>
      </div>

      <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '0.08em', color: '#64748b', padding: '20px 10px 8px', textTransform: 'uppercase' }}>
        Main Menu
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <li
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 12px',
            borderRadius: '8px',
            background: '#1d4ed8',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          <LayoutGrid size={16} />
          <span>Dashboard</span>
        </li>
        <li
          onClick={() => setShowModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 12px',
            borderRadius: '8px',
            color: '#cbd5e1',
            fontSize: '13px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          <Plus size={16} />
          <span>Add Complaint</span>
        </li>
      </ul>

      <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div
          onClick={logout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 12px',
            borderRadius: '8px',
            color: '#cbd5e1',
            fontSize: '13px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </div>
      </div>
    </nav>
  );
}
