import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

// 1. Accept 'setCurrentPage' as a prop
const Homepage = ({ setCurrentPage }) => {
  const [userName, setUserName] = useState('');
  const [testCount, setTestCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Get current logged in user
        const { data: { user } } = await supabase.auth.getUser();

        // Note: App.jsx handles the redirect if no user is found, 
        // so we just return here to avoid errors.
        if (!user) return;

        // Fetch User Name from 'profiles'
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();

        if (profile) setUserName(profile.full_name);

        // Fetch Count of tests from 'form_history'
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

  if (loading) return <div className="p-10 text-center">Loading Dashboard...</div>;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Welcome back, {userName || 'User'}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card 1: Test Count */}
        <div className="bg-blue-50 p-6 rounded-lg shadow-md border border-blue-200">
          <h2 className="text-xl font-semibold text-blue-900">Total Forms Submitted</h2>
          <p className="text-5xl font-bold text-blue-600 mt-4">{testCount}</p>
          <p className="text-sm text-gray-500 mt-2">Saved in your history</p>
        </div>

        {/* Card 2: Quick Actions */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4">Actions</h2>
          
          {/* 2. UPDATE BUTTONS TO USE STATE NAVIGATION */}
          <button 
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 mr-2"
            onClick={() => setCurrentPage('pcos')} 
          >
            Take New Test
          </button>
          
          <button 
            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
            onClick={() => setCurrentPage('history')}
          >
            View History
          </button>
        </div>

      </div>
    </div>
  );
};

export default Homepage;