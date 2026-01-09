import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

// 1. Accept setCurrentPage as a prop
const HistoryPage = ({ setCurrentPage }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        
        // Get the current logged-in user
        const { data: { user } } = await supabase.auth.getUser();

        // Safety check (App.jsx handles the main protection)
        if (!user) return;

        // Fetch data from 'form_history' table
        const { data, error } = await supabase
          .from('form_history')
          .select('*')
          .eq('user_id', user.id) 
          .order('created_at', { ascending: false });

        if (error) throw error;

        setHistory(data);

      } catch (err) {
        console.error('Error fetching history:', err.message);
        setError('Failed to load history. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []); // Removed 'navigate' dependency

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl font-semibold text-blue-600">Loading your history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 text-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Submission History</h1>
        
        {/* 2. UPDATE BACK BUTTON */}
        <button 
          onClick={() => setCurrentPage('home')}
          className="text-blue-600 hover:text-blue-800 underline"
        >
          &larr; Back to Dashboard
        </button>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-500 text-lg">You haven't submitted any forms yet.</p>
          
          {/* 3. UPDATE 'TAKE TEST' BUTTON */}
          <button 
            onClick={() => setCurrentPage('pcos')} 
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
          >
            Take a Test
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {history.map((record) => {
            const formData = record.form_data || {}; 

            return (
              <div key={record.id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                
                {/* Header: Date and ID */}
                <div className="flex justify-between items-start border-b pb-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">
                      Submission Date
                    </p>
                    <p className="text-lg font-medium text-gray-800">
                      {new Date(record.created_at).toLocaleDateString()} at {new Date(record.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  
                  {/* PREDICTION BADGE (Added based on our previous discussion) */}
                  {formData.prediction && (
                     <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        formData.prediction.toLowerCase().includes('high') 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                     }`}>
                       {formData.prediction}
                     </span>
                  )}
                </div>

                {/* Body: Form Data */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  
                  {/* Basic Stats */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Physical Stats</h4>
                    <ul className="text-gray-600 text-sm space-y-1">
                      <li><span className="font-medium text-gray-900">Age:</span> {formData.age || 'N/A'}</li>
                      <li><span className="font-medium text-gray-900">BMI:</span> {formData.bmi || 'N/A'}</li>
                      <li><span className="font-medium text-gray-900">Weight:</span> {formData.weight ? `${formData.weight} kg` : 'N/A'}</li>
                    </ul>
                  </div>

                  {/* Medical Values */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Medical Values</h4>
                    <ul className="text-gray-600 text-sm space-y-1">
                      {/* Loop through specific hormone keys if they exist, or just list standard ones */}
                      {formData.fsh && <li><span className="font-medium">FSH:</span> {formData.fsh}</li>}
                      {formData.lh && <li><span className="font-medium">LH:</span> {formData.lh}</li>}
                      {formData.amh && <li><span className="font-medium">AMH:</span> {formData.amh}</li>}
                      {/* Add more fields as needed */}
                    </ul>
                  </div>
                </div>

                {/* Symptoms Section */}
                {(formData.symptoms || formData.hair_growth || formData.acne) && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="font-semibold text-gray-700 mb-1">Reported Symptoms</h4>
                    <div className="flex flex-wrap gap-2">
                       {/* Display explicit symptom fields */}
                       {formData.hair_growth === 'excessive' && <span className="bg-gray-100 px-2 py-1 rounded text-xs">Excessive Hair</span>}
                       {formData.acne === 'yes' && <span className="bg-gray-100 px-2 py-1 rounded text-xs">Acne</span>}
                       {formData.irregular_cycle === 'yes' && <span className="bg-gray-100 px-2 py-1 rounded text-xs">Irregular Cycle</span>}
                    </div>
                  </div>
                )}
                
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;