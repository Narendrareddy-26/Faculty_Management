import React, { useState } from 'react';
import { addTeachingLog, updateTeachingLog } from '../services/api';
import '../styles/modal.css';

const TeachingLogModal = ({ faculty, onClose, onAdded, editingLog = null }) => {
  const [formData, setFormData] = useState({
    date: editingLog?.date || new Date().toISOString().split('T')[0],
    periodNumber: editingLog?.periodNumber || '',
    topicTaught: editingLog?.topicTaught || '',
    status: editingLog?.status || 'TAUGHT',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (editingLog) {
        await updateTeachingLog(editingLog.id, {
          topicTaught: formData.topicTaught,
          status: formData.status,
        });
      } else {
        await addTeachingLog({
          facultyId: faculty.id,
          classId: faculty.assignedClass.id,
          date: formData.date,
          periodNumber: parseInt(formData.periodNumber),
          topicTaught: formData.topicTaught,
          status: formData.status,
        });
      }
      onAdded();
    } catch (err) {
      setError(err.response?.data || 'Error saving teaching log');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editingLog ? 'Edit Teaching Log' : 'Add Teaching Log'}</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              disabled={!!editingLog}
            />
          </div>

          <div className="form-group">
            <label>Period Number</label>
            <select
              name="periodNumber"
              value={formData.periodNumber}
              onChange={handleChange}
              required
              disabled={!!editingLog}
            >
              <option value="">Select Period</option>
              <option value="1">P1</option>
              <option value="2">P2</option>
              <option value="3">P3</option>
              <option value="4">P4</option>
              <option value="7">P7</option>
            </select>
          </div>

          <div className="form-group">
            <label>Topic Taught</label>
            <textarea
              name="topicTaught"
              value={formData.topicTaught}
              onChange={handleChange}
              rows="4"
              placeholder="Enter the topic taught in this period"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="TAUGHT">Taught</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeachingLogModal;
