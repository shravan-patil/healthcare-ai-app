import React from 'react';
import { Heart, LogOut } from 'lucide-react';

const Navigation = ({ currentPage, setCurrentPage, setPredictionResult, handleLogout }) => {
  return (
    <nav style={{
      backgroundColor: '#FAFAF9',
      borderBottom: '2px solid #FBCFE8',
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Heart style={{ color: '#A78BFA' }} size={32} />
        <h1 style={{ color: '#A78BFA', margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>
          HealthAI
        </h1>
      </div>
      
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        {['Home', 'PCOS', 'History', 'Profile'].map(item => (
          <button
            key={item}
            onClick={() => {
              setCurrentPage(item.toLowerCase());
              setPredictionResult(null);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: currentPage === item.toLowerCase() ? '#A78BFA' : '#1C1C1C',
              fontSize: '1rem',
              fontWeight: currentPage === item.toLowerCase() ? 'bold' : 'normal',
              cursor: 'pointer',
              padding: '0.5rem 1rem',
              borderBottom: currentPage === item.toLowerCase() ? '3px solid #A78BFA' : 'none',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              if (currentPage !== item.toLowerCase()) {
                e.target.style.color = '#A78BFA';
              }
            }}
            onMouseLeave={(e) => {
              if (currentPage !== item.toLowerCase()) {
                e.target.style.color = '#1C1C1C';
              }
            }}
          >
            {item}
          </button>
        ))}
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: '#14B8A6',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1.5rem',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 'bold',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#0D9488';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#14B8A6';
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navigation;