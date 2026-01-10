import React, { useEffect, useState } from 'react';
import { Heart, TrendingUp, Calendar, Users } from 'lucide-react';
import { supabase } from '../supabaseClient';

const Homepage = ({ setCurrentPage }) => {
  const [userName, setUserName] = useState('');
  const [testCount, setTestCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();

        if (profile) setUserName(profile.full_name);

        const { count, error } = await supabase
          .from('form_history')
          .select('*', { count: 'exact', head: true }) 
          .eq('user_id', user.id);

        if (error) throw error;
        setTestCount(count || 0);

      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <div className="p-6 text-center">Loading Dashboard...</div>;

  return (
    <div className="container" style={{ marginTop: '2rem' }}>
      
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4" style={{
          background: 'linear-gradient(to right, #db2777, #9333ea, #4f46e5)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: '2.5rem'
        }}>
          Welcome back, {userName || 'User'}! ✨
        </h1>
        <p className="text-gray-600" style={{ fontSize: '1.125rem' }}>Your health journey starts here</p>
      </div>
      
      {/* Grid Container */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Card: What is PCOS? */}
        <div className="bg-white p-8 rounded-xl shadow-md border" style={{
          borderColor: '#fce7f3',
          transition: 'all 0.3s ease'
        }}>
          <div style={{
            background: 'linear-gradient(to bottom right, #fb923c, #ec4899)',
            width: '3.5rem',
            height: '3.5rem',
            borderRadius: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.25rem',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <span style={{ fontSize: '1.5rem' }}>💡</span>
          </div>
          <h2 className="text-3xl font-bold mb-4" style={{ color: '#1f2937' }}>What is PCOS?</h2>
          <p className="text-gray-600 mb-4" style={{ lineHeight: '1.625' }}>
            Polycystic Ovary Syndrome (PCOS) is a hormonal disorder common among women of reproductive age. 
            It can cause enlarged ovaries with small cysts on the outer edges.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="bg-pink-50 p-4 rounded-xl flex items-center">
              <span className="rounded-full mr-2" style={{
                width: '0.5rem',
                height: '0.5rem',
                backgroundColor: '#db2777',
                display: 'inline-block'
              }}></span>
              <span className="text-sm font-semibold text-gray-800">Irregular periods</span>
            </div>
            <div className="p-4 rounded-xl flex items-center" style={{ backgroundColor: '#faf5ff' }}>
              <span className="rounded-full mr-2" style={{
                width: '0.5rem',
                height: '0.5rem',
                backgroundColor: '#a855f7',
                display: 'inline-block'
              }}></span>
              <span className="text-sm font-semibold text-gray-800">Excess androgen levels</span>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl flex items-center">
              <span className="rounded-full mr-2" style={{
                width: '0.5rem',
                height: '0.5rem',
                backgroundColor: '#3b82f6',
                display: 'inline-block'
              }}></span>
              <span className="text-sm font-semibold text-gray-800">Polycystic ovaries</span>
            </div>
          </div>
        </div>

        {/* Card: Awareness Hub */}
        <div className="p-8 rounded-xl shadow-md text-white" style={{
          background: 'linear-gradient(to bottom right, #4f46e5, #9333ea, #db2777)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.3s ease'
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            right: 0,
            marginRight: '-2rem',
            marginTop: '-2rem',
            width: '8rem',
            height: '8rem',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '50%'
          }}></div>
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            marginLeft: '-1rem',
            marginBottom: '-1rem',
            width: '6rem',
            height: '6rem',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '50%'
          }}></div>

          <div style={{ position: 'relative', zIndex: 10 }}>
            <div style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              width: '3.5rem',
              height: '3.5rem',
              borderRadius: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.25rem',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
              <Users style={{ width: '1.75rem', height: '1.75rem' }} />
            </div>
            <h2 className="text-3xl font-bold mb-4">Awareness Hub</h2>
            <p className="mb-8" style={{ 
              color: 'rgba(255,255,255,0.9)',
              lineHeight: '1.625'
            }}>
              Knowledge is the first step. Help others by sharing information or participating in awareness camps globally.
            </p>
            <a 
              href="https://pcoschallenge.org/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="font-bold rounded-xl"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: 'white',
                color: '#7c3aed',
                padding: '1rem 2rem',
                transition: 'all 0.3s ease',
                boxShadow: '0 10px 15px rgba(0,0,0,0.1)',
                textDecoration: 'none'
              }}
            >
              <span>Join Awareness Camp</span>
              <svg style={{ width: '1.25rem', height: '1.25rem', marginLeft: '0.5rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>
          </div>
        </div>

        {/* Card: Test Count */}
        <div className="p-8 rounded-xl shadow-md text-white" style={{
          background: 'linear-gradient(to bottom right, #3b82f6, #06b6d4)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.3s ease'
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            right: 0,
            opacity: 0.1
          }}>
            <TrendingUp style={{ width: '10rem', height: '10rem', marginRight: '-2rem', marginTop: '-2rem' }} />
          </div>
          <div style={{ position: 'relative', zIndex: 10 }}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Total Forms Submitted</h2>
              <Calendar style={{ width: '2rem', height: '2rem', opacity: 0.8 }} />
            </div>
            <p className="font-bold mt-4" style={{ fontSize: '4.5rem', lineHeight: '1', marginTop: '1.5rem', marginBottom: '0.75rem' }}>
              {testCount}
            </p>
            <p style={{ color: '#bfdbfe', fontWeight: 500 }}>Saved in your history</p>
          </div>
        </div>

        {/* Card: Quick Actions */}
        <div className="bg-white p-8 rounded-xl shadow-md border" style={{
          transition: 'all 0.3s ease'
        }}>
          <div className="flex items-center mb-8">
            <div style={{
              background: 'linear-gradient(to bottom right, #4ade80, #10b981)',
              width: '3rem',
              height: '3rem',
              borderRadius: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '1rem',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
              <Heart style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Quick Actions</h2>
          </div>
          
          <div className="flex flex-col gap-4">
            <button 
              className="bg-green-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center justify-between"
              onClick={() => setCurrentPage('pcos')}
              style={{
                background: 'linear-gradient(to right, #16a34a, #10b981)',
                padding: '1rem 1.5rem',
                fontSize: '1.125rem',
                boxShadow: '0 10px 15px rgba(0,0,0,0.1)',
                width: '100%',
                border: 'none'
              }}
            >
              <span>Take New Test</span>
              <svg style={{ width: '1.25rem', height: '1.25rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            
            <button 
              className="bg-gray-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center justify-between"
              onClick={() => setCurrentPage('history')}
              style={{
                background: 'linear-gradient(to right, #4b5563, #374151)',
                padding: '1rem 1.5rem',
                fontSize: '1.125rem',
                boxShadow: '0 10px 15px rgba(0,0,0,0.1)',
                width: '100%',
                border: 'none'
              }}
            >
              <span>View History</span>
              <svg style={{ width: '1.25rem', height: '1.25rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Homepage;