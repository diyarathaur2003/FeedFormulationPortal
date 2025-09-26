import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from "@clerk/clerk-react";

const EditSpecies = () => {
  const [formData, setFormData] = useState({
    common_name: '',
    scientific_name: '',
    source: '',
    general_info: '',
  });

  const location = useLocation();

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [initialSpeciesData, setInitialSpeciesData] = useState([])

  const navigate = useNavigate();
  const { getToken } = useAuth();

  useEffect(() => {
    if (location.state?.[0]) {
        const species = location.state[0];
        setInitialSpeciesData(species);

        setFormData({
            common_name: species.common_name || "",
            scientific_name: species.scientific_name || "",
            source: species.source || "",
            general_info: species.general_info || "",
         });
    }
  }, [location.state])



  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, formData[name]);
  };

  const validateField = (name, value) => {
    let error = null;
    if (name === 'common_name' && !value.trim()) {
      error = 'Common name is required';
    }
    if (name === 'scientific_name' && !value.trim()) {
      error = 'Scientific name is required';
    }
    setErrors(prev => ({ ...prev, [name]: error }));
    return !error;
  };

  const validateForm = () => {
    const isCommonNameValid = validateField('common_name', formData.common_name);
    const isScientificNameValid = validateField('scientific_name', formData.scientific_name);
    return isCommonNameValid && isScientificNameValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({
      common_name: true,
      scientific_name: true,
      source: true,
      general_info: true,
    });

    if (!validateForm()) {
      setNotification({ message: 'Please fix the form errors', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      setNotification(null);

      const token = await getToken();

      await axios.put(
        `${process.env.REACT_APP_API_URL}/api/species/${initialSpeciesData.species_id}`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNotification({ message: 'Species Edited successfully', type: 'success' });
      setFormData({ common_name: '', scientific_name: '', source: '', general_info: '' });
      setTouched({});

      setTimeout(() => navigate('/species'), 1500);
    } catch (error) {
      let errorMessage = 'Failed to add species';
      if (error.response) {
        errorMessage = error.response.data.message || errorMessage;
      }
      setNotification({ message: errorMessage, type: 'error' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const Notification = () => {
    if (!notification) return null;

    return (
      <div
        style={{
          padding: '10px',
          marginBottom: '20px',
          borderRadius: '4px',
          backgroundColor: notification.type === 'success' ? '#d4edda' : '#f8d7da',
          color: notification.type === 'success' ? '#155724' : '#721c24',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>{notification.message}</span>
        <button
          onClick={() => setNotification(null)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '16px',
            color: 'inherit',
          }}
        >
          ×
        </button>
      </div>
    );
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Edit Species</h2>
      <Notification />
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>
            Common Name <span style={styles.required}>*</span>
          </label>
          <input
            type="text"
            name="common_name"
            value={formData.common_name}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{ ...styles.input, ...(touched.common_name && errors.common_name ? styles.inputError : {}) }}
            disabled={loading}
          />
          {touched.common_name && errors.common_name && <span style={styles.error}>{errors.common_name}</span>}
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>
            Scientific Name <span style={styles.required}>*</span>
          </label>
          <input
            type="text"
            name="scientific_name"
            value={formData.scientific_name}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{ ...styles.input, ...(touched.scientific_name && errors.scientific_name ? styles.inputError : {}) }}
            disabled={loading}
          />
          {touched.scientific_name && errors.scientific_name && (
            <span style={styles.error}>{errors.scientific_name}</span>
          )}
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Source</label>
          <input
            type="text"
            name="source"
            value={formData.source}
            onChange={handleChange}
            style={styles.input}
            disabled={loading}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>General Info</label>
          <textarea
            name="general_info"
            value={formData.general_info}
            onChange={handleChange}
            style={styles.textarea}
            disabled={loading}
          />
        </div>

        <button type="submit" style={loading ? styles.buttonDisabled : styles.button} disabled={loading}>
          {loading ? 'Submitting...' : 'Edit Species'}
        </button>
      </form>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: 600,
    margin: '2rem auto',
    padding: '2rem',
    border: '1px solid #ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  heading: {
    textAlign: 'center',
    marginBottom: '1.5rem',
    color: '#333',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#555',
  },
  required: {
    color: 'red',
    marginLeft: 4,
  },
  input: {
    padding: '0.5rem',
    fontSize: '1rem',
    borderRadius: 4,
    border: '1px solid #ccc',
  },
  inputError: {
    borderColor: 'red',
    backgroundColor: '#fff0f0',
  },
  textarea: {
    minHeight: 80,
    padding: '0.5rem',
    fontSize: '1rem',
    borderRadius: 4,
    border: '1px solid #ccc',
  },
  button: {
    padding: '0.75rem',
    fontSize: '1rem',
    backgroundColor: '#28a745',
    color: '#fff',
    fontWeight: 'bold',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
  },
  buttonDisabled: {
    padding: '0.75rem',
    fontSize: '1rem',
    backgroundColor: '#cccccc',
    color: '#666666',
    fontWeight: 'bold',
    border: 'none',
    borderRadius: 4,
    cursor: 'not-allowed',
  },
  error: {
    color: 'red',
    marginTop: '0.25rem',
    fontSize: '0.9rem',
  },
};

export default EditSpecies;
