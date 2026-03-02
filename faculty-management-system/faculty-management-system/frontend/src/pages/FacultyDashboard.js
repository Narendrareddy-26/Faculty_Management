import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFacultyProfile, getTimetableByFaculty, getTeachingLogsByFaculty } from '../services/api';
import Timetable from '../components/Timetable';
import TeachingLogModal from '../components/TeachingLogModal';
import '../styles/dashboard.css';

const FacultyDashboard = () => {
  const [faculty, setFaculty] = useState(null);
  const [timetable, setTimetable] = useState([]);
  const [teachingLogs, setTeachingLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [showTeachingLogModal, setShowTeachingLogModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'FACULTY') {
      navigate('/login');
      return;
    }

    loadFacultyData(user.id);
  }, [navigate]);

  const loadFacultyData = async (userId) => {
    try {
      const [profileRes, timetableRes, logsRes] = await Promise.all([
        getFacultyProfile(userId),
        getTimetableByFaculty(userId),
        getTeachingLogsByFaculty(userId),
      ]);

      setFaculty(profileRes.data);
      setTimetable(timetableRes.data);
      setTeachingLogs(logsRes.data);
    } catch (error) {
      console.error('Error loading faculty data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleTeachingLogAdded = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    loadFacultyData(user.id);
    setShowTeachingLogModal(false);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!faculty) {
    return <div className="error">Failed to load faculty data</div>;
  }

  const dailyFreePeriods = calculateDailyFreePeriods(selectedDate);
  const weeklyFreePeriods = calculateWeeklyFreePeriods();

  function calculateDailyFreePeriods(date) {
    const dayIndex = new Date(date).getDay();
    const daysOfWeek = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const dayOfWeek = daysOfWeek[dayIndex];

    const periods = 7;
    let freePeriods = 0;

    for (let i = 1; i <= periods; i++) {
      if (i >= 5 && i <= 6) continue; // Lunch period (P5-P6)
      const hasTeaching = timetable.some(t => t.dayOfWeek === dayOfWeek && t.periodNumber === i);
      if (!hasTeaching) {
        freePeriods++;
      }
    }

    return freePeriods;
  }

  function calculateWeeklyFreePeriods() {
    const totalPeriodsPerDay = 5; // Excluding lunch
    const totalWeeklyPeriods = totalPeriodsPerDay * 5; // 5 working days
    const taughtPeriods = timetable.length;
    return Math.max(0, totalWeeklyPeriods - taughtPeriods);
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Faculty Dashboard</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>

      <div className="dashboard-container">
        <div className="tabs">
          <button
            className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button
            className={`tab-button ${activeTab === 'timetable' ? 'active' : ''}`}
            onClick={() => setActiveTab('timetable')}
          >
            Timetable
          </button>
          <button
            className={`tab-button ${activeTab === 'teaching-logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('teaching-logs')}
          >
            Teaching Logs
          </button>
          <button
            className={`tab-button ${activeTab === 'free-periods' ? 'active' : ''}`}
            onClick={() => setActiveTab('free-periods')}
          >
            Free Periods
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'profile' && (
            <div className="profile-section">
              <h2>Your Profile</h2>
              <div className="profile-grid">
                <div className="profile-item">
                  <label>Name:</label>
                  <span>{faculty.name}</span>
                </div>
                <div className="profile-item">
                  <label>Department:</label>
                  <span>{faculty.department}</span>
                </div>
                <div className="profile-item">
                  <label>Subject:</label>
                  <span>{faculty.subject?.name}</span>
                </div>
                <div className="profile-item">
                  <label>Class:</label>
                  <span>{faculty.assignedClass?.className} - {faculty.assignedClass?.section}</span>
                </div>
                <div className="profile-item">
                  <label>Email:</label>
                  <span>{faculty.email}</span>
                </div>
                <div className="profile-item">
                  <label>Phone:</label>
                  <span>{faculty.phone}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'timetable' && (
            <div className="timetable-section">
              <h2>Weekly Timetable</h2>
              <Timetable timetable={timetable} facultyId={faculty.id} />
            </div>
          )}

          {activeTab === 'teaching-logs' && (
            <div className="teaching-logs-section">
              <h2>Teaching Logs</h2>
              <button
                className="add-button"
                onClick={() => setShowTeachingLogModal(true)}
              >
                + Add Teaching Log
              </button>

              {showTeachingLogModal && (
                <TeachingLogModal
                  faculty={faculty}
                  onClose={() => setShowTeachingLogModal(false)}
                  onAdded={handleTeachingLogAdded}
                />
              )}

              <div className="teaching-logs-list">
                {teachingLogs.length === 0 ? (
                  <p>No teaching logs found</p>
                ) : (
                  teachingLogs.map(log => (
                    <div key={log.id} className="teaching-log-item">
                      <div className="log-date">{log.date} - Period {log.periodNumber}</div>
                      <div className="log-topic">{log.topicTaught || 'No topic specified'}</div>
                      <div className={`log-status ${log.status.toLowerCase()}`}>{log.status}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'free-periods' && (
            <div className="free-periods-section">
              <h2>Free Periods Analysis</h2>
              <div className="free-periods-container">
                <div className="free-periods-card">
                  <h3>Daily Free Periods</h3>
                  <div className="date-picker">
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                    />
                  </div>
                  <div className="free-periods-display">
                    <span className="free-count">{dailyFreePeriods}</span>
                    <span className="free-label">Free Periods</span>
                  </div>
                </div>

                <div className="free-periods-card">
                  <h3>Weekly Free Periods</h3>
                  <div className="free-periods-display">
                    <span className="free-count">{weeklyFreePeriods}</span>
                    <span className="free-label">Free Periods</span>
                  </div>
                  <p className="calculation-info">
                    Total: 25 periods - {timetable.length} scheduled = {weeklyFreePeriods} free
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
