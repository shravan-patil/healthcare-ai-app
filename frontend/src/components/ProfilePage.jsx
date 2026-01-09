import React, { useState, useEffect } from 'react';
import { User, Edit2, Save, X } from 'lucide-react';
import { supabase } from '../supabaseClient';

const ProfilePage = () => {
  // 1. Initial state matches your 'profiles' table columns exactly
  const [userData, setUserData] = useState({
    full_name: '',  // Changed from 'name' to match your DB schema
    email: '',
    phone_number: '',
    blood_group: '',
    date_of_birth: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userId, setUserId] = useState(null); // Store ID internally

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      
      // 2. Get the current user directly from Auth
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new Error("No user logged in");
      
      setUserId(user.id);

      // 3. Fetch profile data
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      if (data) {
        setUserData(data);
      } else {
        // Fallback: If profile row doesn't exist yet, populate email from auth
        setUserData(prev => ({ ...prev, email: user.email }));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      // 4. Update using the correct column names
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: userData.full_name, // Changed from 'name'
          phone_number: userData.phone_number,
          blood_group: userData.blood_group,
          date_of_birth: userData.date_of_birth,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) throw error;

      setSuccess('Profile updated successfully!');
      setEditing(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '5px solid #FBCFE8',
          borderTop: '5px solid #A78BFA',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto'
        }}></div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '2rem',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ color: '#A78BFA', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={28} />
            Profile Information
          </h2>
          
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#A78BFA',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 'bold'
              }}
            >
              <Edit2 size={16} />
              Edit Profile
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#14B8A6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: 'bold'
                }}
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  fetchProfile(); // Reset changes
                }}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#FF6B6B',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: 'bold'
                }}
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>

        {error && (
          <div style={{
            backgroundColor: '#FFE5E5',
            color: '#FF6B6B',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: '#E0F2FE',
            color: '#14B8A6',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            {success}
          </div>
        )}
        
        {/* AVATAR SECTION */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '2rem',
          paddingBottom: '2rem',
          borderBottom: '2px solid #FBCFE8'
        }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            backgroundColor: '#A78BFA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '2.5rem',
            fontWeight: 'bold',
            marginRight: '2rem'
          }}>
            {/* Generate Initials safely */}
            {userData.full_name 
              ? userData.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) 
              : <User size={40} />}
          </div>
          <div>
            <h3 style={{ color: '#1C1C1C', margin: '0 0 0.5rem 0' }}>{userData.full_name || 'Your Name'}</h3>
            <p style={{ color: '#666', margin: 0 }}>{userData.email}</p>
          </div>
        </div>

        {/* FORM GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          {/* FULL NAME FIELD */}
          <div>
            <label style={{ display: 'block', color: '#666', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              Full Name
            </label>
            {editing ? (
              <input
                type="text"
                name="full_name" // Matches state key
                value={userData.full_name || ''}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid #FBCFE8',
                  fontSize: '1rem'
                }}
              />
            ) : (
              <div style={{
                padding: '0.75rem',
                backgroundColor: '#FAFAF9',
                borderRadius: '8px',
                color: '#1C1C1C',
                fontWeight: 'bold'
              }}>
                {userData.full_name || 'Not set'}
              </div>
            )}
          </div>

          {/* EMAIL FIELD (Read Only) */}
          <div>
            <label style={{ display: 'block', color: '#666', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              Email Address
            </label>
            <div style={{
              padding: '0.75rem',
              backgroundColor: '#FAFAF9',
              borderRadius: '8px',
              color: '#666', // Greyed out slightly to indicate read-only
              fontWeight: 'bold'
            }}>
              {userData.email}
            </div>
          </div>

          {/* PHONE FIELD */}
          <div>
            <label style={{ display: 'block', color: '#666', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              Phone Number
            </label>
            {editing ? (
              <input
                type="tel"
                name="phone_number"
                value={userData.phone_number || ''}
                onChange={handleInputChange}
                placeholder="+1 (555) 123-4567"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid #FBCFE8',
                  fontSize: '1rem'
                }}
              />
            ) : (
              <div style={{
                padding: '0.75rem',
                backgroundColor: '#FAFAF9',
                borderRadius: '8px',
                color: '#1C1C1C',
                fontWeight: 'bold'
              }}>
                {userData.phone_number || 'Not set'}
              </div>
            )}
          </div>

          {/* BLOOD GROUP FIELD */}
          <div>
            <label style={{ display: 'block', color: '#666', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              Blood Group
            </label>
            {editing ? (
              <select
                name="blood_group"
                value={userData.blood_group || ''}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid #FBCFE8',
                  fontSize: '1rem'
                }}
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            ) : (
              <div style={{
                padding: '0.75rem',
                backgroundColor: '#FAFAF9',
                borderRadius: '8px',
                color: '#1C1C1C',
                fontWeight: 'bold'
              }}>
                {userData.blood_group || 'Not set'}
              </div>
            )}
          </div>

          {/* DATE OF BIRTH FIELD */}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', color: '#666', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              Date of Birth
            </label>
            {editing ? (
              <input
                type="date"
                name="date_of_birth"
                value={userData.date_of_birth || ''}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid #FBCFE8',
                  fontSize: '1rem'
                }}
              />
            ) : (
              <div style={{
                padding: '0.75rem',
                backgroundColor: '#FAFAF9',
                borderRadius: '8px',
                color: '#1C1C1C',
                fontWeight: 'bold'
              }}>
                {userData.date_of_birth ? new Date(userData.date_of_birth).toLocaleDateString() : 'Not set'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;