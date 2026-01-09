import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import './App.css';

// Components
import Navigation from './components/Navigation';
import LoginPage from './components/LoginPage';
import HomePage from './components/HomePage';
import HistoryPage from './components/HistoryPage';
import PredictionForm from './components/PredictionForm'; 
import ProfilePage from './components/ProfilePage';

function App() {
  const [session, setSession] = useState(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [predictionResult, setPredictionResult] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Check for Active Session on Load
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes (Login, Logout, Auto-refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Handle Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setCurrentPage('home');
  };

  // 3. Loading Screen (while checking if user is logged in)
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-xl font-semibold text-gray-600">Loading HealthAI...</div>
      </div>
    );
  }

  // 4. If No Session, Show Login Page
  if (!session) {
    return <LoginPage onLoginSuccess={(user) => setSession(user)} />;
  }

  // 5. Main App Layout (Only visible if logged in)
  return (
    <div className="app bg-gray-50 min-h-screen">
      <Navigation 
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        setPredictionResult={setPredictionResult} // Allows clearing results when switching tabs
        handleLogout={handleLogout}
      />
      
      <div className="page-content">
        {/* Pass setCurrentPage so dashboard buttons work */}
        {currentPage === 'home' && (
          <HomePage setCurrentPage={setCurrentPage} />
        )}
        
        {currentPage === 'pcos' && (
          <PredictionForm 
            session={session} // Pass session so form knows who is submitting
            setPredictionResult={setPredictionResult}
            predictionResult={predictionResult}
          />
        )}
        
        {/* Pass setCurrentPage so 'Back to Dashboard' works */}
        {currentPage === 'history' && (
          <HistoryPage setCurrentPage={setCurrentPage} />
        )}
        
        {currentPage === 'profile' && <ProfilePage />}
      </div>
    </div>
  );
}

export default App;