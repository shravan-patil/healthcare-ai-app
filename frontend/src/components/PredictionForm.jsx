import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

// ⚠️ REPLACE THIS WITH YOUR ACTUAL PYTHON ML BACKEND URL
// Use the variable from your .env file
// ✅ CORRECT for Vite
const API_URL = import.meta.env.VITE_ML_MODEL_API || "http://localhost:5000/api/predict";

const PredictionForm = ({ session }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);

  // Initial State matches your ML model requirements
  const [formData, setFormData] = useState({
    age: '',
    weight: '',
    height: '',
    bmi: '',
    irregular_cycle: '',
    cycle_length: '',
    hair_growth: '',
    skin_darkening: '',
    acne: '',
    fsh: '',
    lh: '',
    lh_fsh_ratio: '',
    tsh: '',
    amh: '',
    prolactin: '',
    vitamin_d: '',
    pcos: '' // Is this 'existing diagnosis'?
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. PREPARE DATA (Convert strings to numbers where needed for ML)
      const payload = {
        ...formData,
        age: Number(formData.age),
        weight: Number(formData.weight),
        height: Number(formData.height),
        bmi: Number(formData.bmi),
        cycle_length: Number(formData.cycle_length),
        fsh: Number(formData.fsh),
        lh: Number(formData.lh),
        lh_fsh_ratio: Number(formData.lh_fsh_ratio),
        tsh: Number(formData.tsh),
        amh: Number(formData.amh),
        prolactin: Number(formData.prolactin),
        vitamin_d: Number(formData.vitamin_d),
        // For dropdowns, keep as strings or map to 0/1 depending on your model
      };

      // 2. CALL ML MODEL (Connects to your Python Backend)
      // Note: If you don't have the backend running yet, this fetch will fail.
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Failed to get prediction from AI Model');
      }

      const resultData = await response.json(); 
      // Assuming resultData looks like: { prediction: "High Risk", score: 0.85 }

      // 3. SAVE TO SUPABASE HISTORY
      // We save the Inputs + The Result together
      const { error: dbError } = await supabase
        .from('form_history')
        .insert([
          {
            user_id: session.user.id, // Links to the logged-in user
            form_data: {
              ...payload,
              prediction: resultData.prediction, // Save the result
              score: resultData.score
            }
          }
        ]);

      if (dbError) throw dbError;

      // 4. UPDATE UI
      setPredictionResult({
        risk: resultData.prediction, // "High Risk" / "Low Risk"
        score: resultData.score      // e.g. 0.85
      });

    } catch (err) {
      console.error('Submission Error:', err);
      setError(err.message || 'Something went wrong. Please try again.');
      
      // FOR TESTING ONLY: If you don't have a backend yet, uncomment this to simulate success
      /*
      setPredictionResult({ risk: 'High Risk', score: 0.88 });
      */
    } finally {
      setLoading(false);
    }
  };

  // --- STYLES ---
  const inputStyle = {
    width: '100%',
    padding: '0.75rem',
    borderRadius: '8px',
    border: '2px solid #FBCFE8',
    fontSize: '1rem'
  };

  const labelStyle = {
    display: 'block',
    color: '#1C1C1C',
    marginBottom: '0.5rem',
    fontWeight: 'bold'
  };

  // Helper to check high risk
  const isHighRisk = predictionResult?.risk?.toLowerCase().includes('high');

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '2rem',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
      }}>
        <h2 style={{ color: '#A78BFA', marginBottom: '2rem' }}>PCOS Risk Assessment</h2>
        
        {error && (
          <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '1rem'}}>
            {error}
          </div>
        )}

        {!predictionResult ? (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              
              {/* --- PHYSICAL STATS --- */}
              <div><label style={labelStyle}>Age</label><input type="number" name="age" value={formData.age} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>Weight (kg)</label><input type="number" name="weight" value={formData.weight} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>Height (cm)</label><input type="number" name="height" value={formData.height} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>BMI</label><input type="number" step="0.1" name="bmi" value={formData.bmi} onChange={handleInputChange} style={inputStyle} required /></div>

              {/* --- CYCLE & SYMPTOMS --- */}
              <div>
                <label style={labelStyle}>Irregular Cycle</label>
                <select name="irregular_cycle" value={formData.irregular_cycle} onChange={handleInputChange} style={inputStyle} required>
                  <option value="">Select</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div><label style={labelStyle}>Cycle Length (days)</label><input type="number" name="cycle_length" value={formData.cycle_length} onChange={handleInputChange} style={inputStyle} required /></div>
              
              <div>
                <label style={labelStyle}>Hair Growth</label>
                <select name="hair_growth" value={formData.hair_growth} onChange={handleInputChange} style={inputStyle} required>
                  <option value="">Select</option>
                  <option value="normal">Normal</option>
                  <option value="excessive">Excessive</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Skin Darkening</label>
                <select name="skin_darkening" value={formData.skin_darkening} onChange={handleInputChange} style={inputStyle} required>
                  <option value="">Select</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Acne</label>
                <select name="acne" value={formData.acne} onChange={handleInputChange} style={inputStyle} required>
                  <option value="">Select</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              {/* --- MEDICAL LEVELS --- */}
              <div><label style={labelStyle}>FSH Level</label><input type="number" step="0.01" name="fsh" value={formData.fsh} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>LH Level</label><input type="number" step="0.01" name="lh" value={formData.lh} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>LH/FSH Ratio</label><input type="number" step="0.01" name="lh_fsh_ratio" value={formData.lh_fsh_ratio} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>TSH Level</label><input type="number" step="0.01" name="tsh" value={formData.tsh} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>AMH Level</label><input type="number" step="0.01" name="amh" value={formData.amh} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>Prolactin Level</label><input type="number" step="0.01" name="prolactin" value={formData.prolactin} onChange={handleInputChange} style={inputStyle} required /></div>
              <div><label style={labelStyle}>Vitamin D Level</label><input type="number" step="0.01" name="vitamin_d" value={formData.vitamin_d} onChange={handleInputChange} style={inputStyle} required /></div>
              
              <div>
                <label style={labelStyle}>Existing PCOS Diagnosis?</label>
                <select name="pcos" value={formData.pcos} onChange={handleInputChange} style={inputStyle} required>
                  <option value="">Select</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '2rem',
                width: '100%',
                padding: '1rem',
                backgroundColor: loading ? '#ccc' : '#14B8A6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s'
              }}
            >
              {loading ? 'Analyzing Data...' : 'Get Prediction'}
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            {/* RESULTS VIEW */}
            <div style={{
              fontSize: '4rem',
              marginBottom: '1rem',
              color: isHighRisk ? '#FF6B6B' : '#14B8A6'
            }}>
              {predictionResult.score ? `${(predictionResult.score * 100).toFixed(1)}%` : ''}
            </div>
            
            <h3 style={{ color: '#A78BFA', marginBottom: '1rem', fontSize: '2rem' }}>
              {predictionResult.risk}
            </h3>
            
            <p style={{ color: '#1C1C1C', marginBottom: '2rem' }}>
              We have saved this result to your history.
            </p>

            {/* --- NEW: HIGH RISK WARNING & PRECAUTIONS --- */}
            {isHighRisk && (
              <div style={{
                  marginBottom: '2rem',
                  padding: '1.5rem',
                  backgroundColor: '#FFF5F5',
                  border: '1px solid #FEB2B2',
                  borderRadius: '12px',
                  textAlign: 'left'
              }}>
                  <h4 style={{ color: '#C53030', margin: '0 0 1rem 0', fontSize: '1.2rem', display: 'flex', alignItems: 'center' }}>
                    ⚠️ Immediate Medical Concern
                  </h4>
                  <p style={{ color: '#2D3748', fontSize: '1rem', marginBottom: '1rem' }}>
                    Your reported symptoms and biological markers indicate a <strong>High Risk</strong> of PCOS. We strongly recommend visiting a doctor (Gynecologist or Endocrinologist) as early as possible for a formal diagnosis.
                  </p>
                  
                  <div style={{ backgroundColor: '#fff', padding: '1rem', borderRadius: '8px', border: '1px solid #FED7D7' }}>
                    <strong style={{ color: '#C53030', display: 'block', marginBottom: '0.5rem' }}>Suggested Precautions:</strong>
                    <ul style={{ margin: 0, paddingLeft: '1.5rem', color: '#4A5568' }}>
                        <li style={{ marginBottom: '0.5rem' }}>Schedule an ultrasound and blood test.</li>
                        <li style={{ marginBottom: '0.5rem' }}>Avoid processed sugars and maintain a balanced diet.</li>
                        <li style={{ marginBottom: '0.5rem' }}>Do not self-medicate without a prescription.</li>
                    </ul>
                  </div>
              </div>
            )}

            <button
              onClick={() => {
                setPredictionResult(null);
                setFormData({
                    age: '', weight: '', height: '', bmi: '', irregular_cycle: '',
                    cycle_length: '', hair_growth: '', skin_darkening: '', acne: '',
                    fsh: '', lh: '', lh_fsh_ratio: '', tsh: '', amh: '',
                    prolactin: '', vitamin_d: '', pcos: ''
                });
              }}
              style={{
                padding: '0.75rem 2rem',
                backgroundColor: '#A78BFA',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              Start New Assessment
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PredictionForm;