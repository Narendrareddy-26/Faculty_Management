import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllFaculty, getTimetableByFaculty, getTeachingLogsByFaculty } from '../services/api';
import HODTimetable from '../components/HODTimetable';
import '../styles/dashboard.css';

const HODDashboard = () => {
  const [faculties, setFaculties] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [timetable, setTimetable] = useState([]);
  const [teachingLogs, setTeachingLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('faculty-list');
  const [reportType, setReportType] = useState('daily');
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'HOD') {
      navigate('/login');
      return;
    }

    loadFaculties();
  }, [navigate]);

  const loadFaculties = async () => {
    try {
      const response = await getAllFaculty();
      setFaculties(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading faculties:', error);
      setLoading(false);
    }
  };

  const handleSelectFaculty = async (faculty) => {
    setSelectedFaculty(faculty);
    setActiveTab('timetable');

    try {
      const [timetableRes, logsRes] = await Promise.all([
        getTimetableByFaculty(faculty.id),
        getTeachingLogsByFaculty(faculty.id),
      ]);

      setTimetable(timetableRes.data);
      setTeachingLogs(logsRes.data);
    } catch (error) {
      console.error('Error loading faculty data:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const generateDailyReport = () => {
    if (!selectedFaculty) return null;

    const totalPeriods = 7;
    const taughtPeriods = teachingLogs.filter(log => log.status === 'TAUGHT').length;
    const cancelledPeriods = teachingLogs.filter(log => log.status === 'CANCELLED').length;
    const freePeriods = totalPeriods - taughtPeriods - cancelledPeriods;

    return {
      totalPeriods,
      taughtPeriods,
      cancelledPeriods,
      freePeriods,
    };
  };

  const generateWeeklyReport = () => {
    if (!selectedFaculty) return null;

    const totalWeeklyPeriods = 35; // 7 periods x 5 days
    const taughtPeriods = timetable.length;
    const freePeriods = totalWeeklyPeriods - taughtPeriods;
    const completionPercentage = ((taughtPeriods / totalWeeklyPeriods) * 100).toFixed(2);

    return {
      totalWeeklyPeriods,
      taughtPeriods,
      freePeriods,
      completionPercentage,
    };
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const dailyReport = generateDailyReport();
  const weeklyReport = generateWeeklyReport();

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>HOD Dashboard</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>

      <div className="dashboard-container">
        <div className="tabs">
          <button
            className={`tab-button ${activeTab === 'faculty-list' ? 'active' : ''}`}
            onClick={() => setActiveTab('faculty-list')}
          >
            Faculty List
          </button>
          {selectedFaculty && (
            <>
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
                className={`tab-button ${activeTab === 'reports' ? 'active' : ''}`}
                onClick={() => setActiveTab('reports')}
              >
                Reports
              </button>
            </>
          )}
        </div>

        <div className="tab-content">
          {activeTab === 'faculty-list' && (
            <div className="faculty-list-section">
              <h2>All Faculty Members</h2>
              <div className="faculty-grid">
                {faculties.map(faculty => (
                  <div key={faculty.id} className="faculty-card">
                    <h3>{faculty.name}</h3>
                    <p><strong>Subject:</strong> {faculty.subject?.name}</p>
                    <p><strong>Class:</strong> {faculty.assignedClass?.className} - {faculty.assignedClass?.section}</p>
                    <p><strong>Department:</strong> {faculty.department}</p>
                    <button
                      className="view-button"
                      onClick={() => handleSelectFaculty(faculty)}
                    >
                      View Details
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'timetable' && selectedFaculty && (
            <div className="timetable-section">
              <h2>Timetable - {selectedFaculty.name}</h2>
              <p className="section-info">{selectedFaculty.assignedClass?.className} - {selectedFaculty.assignedClass?.section}</p>
              <HODTimetable timetable={timetable} />
            </div>
          )}

          {activeTab === 'teaching-logs' && selectedFaculty && (
            <div className="teaching-logs-section">
              <h2>Teaching Logs - {selectedFaculty.name}</h2>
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

          {activeTab === 'reports' && selectedFaculty && (
            <div className="reports-section">
              <h2>Reports - {selectedFaculty.name}</h2>

              <div className="report-type-selector">
                <button
                  className={reportType === 'daily' ? 'active' : ''}
                  onClick={() => setReportType('daily')}
                >
                  Daily Report
                </button>
                <button
                  className={reportType === 'weekly' ? 'active' : ''}
                  onClick={() => setReportType('weekly')}
                >
                  Weekly Report
                </button>
              </div>

              {reportType === 'daily' && dailyReport && (
                <div className="report-card">
                  <h3>Daily Report</h3>
                  <div className="report-grid">
                    <div className="report-item">
                      <span className="report-label">Total Periods</span>
                      <span className="report-value">{dailyReport.totalPeriods}</span>
                    </div>
                    <div className="report-item">
                      <span className="report-label">Taught Periods</span>
                      <span className="report-value taught">{dailyReport.taughtPeriods}</span>
                    </div>
                    <div className="report-item">
                      <span className="report-label">Cancelled Periods</span>
                      <span className="report-value cancelled">{dailyReport.cancelledPeriods}</span>
                    </div>
                    <div className="report-item">
                      <span className="report-label">Free Periods</span>
                      <span className="report-value free">{dailyReport.freePeriods}</span>
                    </div>
                  </div>
                </div>
              )}

              {reportType === 'weekly' && weeklyReport && (
                <div className="report-card">
                  <h3>Weekly Report</h3>
                  <div className="report-grid">
                    <div className="report-item">
                      <span className="report-label">Total Weekly Periods</span>
                      <span className="report-value">{weeklyReport.totalWeeklyPeriods}</span>
                    </div>
                    <div className="report-item">
                      <span className="report-label">Scheduled Periods</span>
                      <span className="report-value taught">{weeklyReport.taughtPeriods}</span>
                    </div>
                    <div className="report-item">
                      <span className="report-label">Free Periods</span>
                      <span className="report-value free">{weeklyReport.freePeriods}</span>
                    </div>
                    <div className="report-item">
                      <span className="report-label">Completion %</span>
                      <span className="report-value">{weeklyReport.completionPercentage}%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HODDashboard;
