import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';
import { hodAPI } from '../services/api';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
const DAY_SHORT = { MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed', THURSDAY: 'Thu', FRIDAY: 'Fri' };

const navItems = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    ]
  },
  {
    label: 'Management',
    items: [
      { id: 'faculties', icon: '👨‍🏫', label: 'Faculty List' },
      { id: 'subjects', icon: '📚', label: 'Subjects' },
      { id: 'timetable', icon: '📅', label: 'All Timetables' },
    ]
  },
  {
    label: 'Reports',
    items: [
      { id: 'logs', icon: '📓', label: 'Teaching Logs' },
      { id: 'reports', icon: '📈', label: 'Generate Reports' },
    ]
  }
];

function FacultyModal({ faculty, onSave, onClose }) {
  const [form, setForm] = useState(faculty || { username: '', password: '', fullName: '', email: '', department: 'Computer Science', phoneNumber: '' });
  const handleSubmit = (e) => { e.preventDefault(); onSave(form); };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{faculty ? 'Edit Faculty' : 'Add New Faculty'}</div>
          <button className="btn btn-secondary btn-sm btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-control" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} required placeholder="Prof. Full Name" />
              </div>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input className="form-control" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required placeholder="username" disabled={!!faculty} />
              </div>
            </div>
            {!faculty && <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required placeholder="Password" />
            </div>}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-control" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="email@college.edu" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-control" value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} placeholder="9876543210" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input className="form-control" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{faculty ? 'Update Faculty' : 'Add Faculty'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TimetableView({ timetable, faculties }) {
  const [selectedFaculty, setSelectedFaculty] = useState('all');
  const filtered = selectedFaculty === 'all' ? timetable : timetable.filter(t => String(t.facultyId) === selectedFaculty);
  const grouped = {};
  DAYS.forEach(d => grouped[d] = []);
  filtered.forEach(t => { if (grouped[t.dayOfWeek]) grouped[t.dayOfWeek].push(t); });
  DAYS.forEach(d => grouped[d].sort((a, b) => a.startTime.localeCompare(b.startTime)));
  const allTimes = [...new Set(filtered.map(t => `${t.startTime}-${t.endTime}`))].sort();

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <label className="form-label" style={{ marginBottom: 0, whiteSpace: 'nowrap' }}>View by Faculty:</label>
        <select className="form-control" style={{ maxWidth: 260 }} value={selectedFaculty} onChange={e => setSelectedFaculty(e.target.value)}>
          <option value="all">All Faculty</option>
          {faculties.map(f => <option key={f.id} value={f.id}>{f.fullName}</option>)}
        </select>
      </div>
      <div className="legend">
        <div className="legend-item"><div className="legend-dot teaching"></div>Teaching</div>
        <div className="legend-item"><div className="legend-dot free"></div>Free Period</div>
        <div className="legend-item"><div className="legend-dot lunch"></div>Lunch Break</div>
      </div>
      {allTimes.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">📅</div><div className="empty-state-text">No timetable data</div></div>
      ) : (
        <div className="timetable-wrapper">
          <table className="timetable-grid">
            <thead>
              <tr>
                <th>Time</th>
                {DAYS.map(d => <th key={d}>{DAY_SHORT[d]}</th>)}
              </tr>
            </thead>
            <tbody>
              {allTimes.map(ts => {
                const [start, end] = ts.split('-');
                return (
                  <tr key={ts}>
                    <td className="day-label" style={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 700, color: '#334155' }}>{start}</div>
                      <div style={{ color: '#94a3b8', fontSize: '0.68rem' }}>to {end}</div>
                    </td>
                    {DAYS.map(day => {
                      const periods = grouped[day]?.filter(p => p.startTime === start && p.endTime === end) || [];
                      if (periods.length === 0) return <td key={day}><div className="period-cell" style={{ opacity: 0.25, background: '#f1f5f9' }}><span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>—</span></div></td>;
                      return (
                        <td key={day}>
                          {periods.map(period => {
                            const type = period.periodType.toLowerCase();
                            return (
                              <div key={period.id} className={`period-cell ${type}`} style={{ marginBottom: 2 }}>
                                {type === 'teaching' && <>
                                  <div className="period-subject">{period.subjectCode}</div>
                                  <div className="period-room" style={{ fontSize: '0.65rem' }}>{period.facultyName?.split(' ').slice(-1)[0]}</div>
                                </>}
                                {type === 'free' && <><div className="period-subject" style={{ fontSize: '0.7rem' }}>{period.facultyName?.split(' ').slice(-1)[0]}</div><div className="period-type-badge">Free</div></>}
                                {type === 'lunch' && <><span style={{ fontSize: '0.9rem' }}>🍽️</span><div className="period-type-badge" style={{ fontSize: '0.6rem' }}>Lunch</div></>}
                              </div>
                            );
                          })}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ReportsView() {
  const [tab, setTab] = useState('daily');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);

  const getWeekRange = () => {
    const now = new Date();
    const day = now.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(now);
    mon.setDate(now.getDate() + diffToMon);
    const fri = new Date(mon);
    fri.setDate(mon.getDate() + 4);
    setStartDate(mon.toISOString().split('T')[0]);
    setEndDate(fri.toISOString().split('T')[0]);
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      let res;
      if (tab === 'daily') res = await hodAPI.getDailyReport(date);
      else res = await hodAPI.getWeeklyReport(startDate, endDate);
      setReports(res.data);
    } catch {
      toast.error('Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  const conducted = reports.filter(r => r.attendanceStatus === 'CONDUCTED').length;
  const cancelled = reports.filter(r => r.attendanceStatus === 'CANCELLED').length;
  const substituted = reports.filter(r => r.attendanceStatus === 'SUBSTITUTED').length;

  return (
    <div>
      <div className="tabs">
        <button className={`tab-btn ${tab === 'daily' ? 'active' : ''}`} onClick={() => setTab('daily')}>📆 Daily Report</button>
        <button className={`tab-btn ${tab === 'weekly' ? 'active' : ''}`} onClick={() => setTab('weekly')}>📊 Weekly Report</button>
      </div>

      <div className="card mb-6">
        <div className="card-body">
          {tab === 'daily' ? (
            <div className="flex items-center gap-3">
              <div className="form-group" style={{ marginBottom: 0, flex: 1, maxWidth: 240 }}>
                <label className="form-label">Select Date</label>
                <input className="form-control" type="date" value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <button className="btn btn-primary" style={{ marginTop: 22 }} onClick={fetchReport} disabled={loading}>
                {loading ? '⏳' : '🔍'} Generate
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 flex-wrap">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Start Date</label>
                <input className="form-control" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">End Date</label>
                <input className="form-control" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </div>
              <button className="btn btn-secondary" style={{ marginTop: 22 }} onClick={getWeekRange}>This Week</button>
              <button className="btn btn-primary" style={{ marginTop: 22 }} onClick={fetchReport} disabled={loading}>
                {loading ? '⏳' : '🔍'} Generate
              </button>
            </div>
          )}
        </div>
      </div>

      {reports.length > 0 && (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="stat-card"><div className="stat-icon blue">📋</div><div><div className="stat-value">{reports.length}</div><div className="stat-label">Total Entries</div></div></div>
            <div className="stat-card"><div className="stat-icon green">✅</div><div><div className="stat-value">{conducted}</div><div className="stat-label">Conducted</div></div></div>
            <div className="stat-card"><div className="stat-icon red">❌</div><div><div className="stat-value">{cancelled}</div><div className="stat-label">Cancelled</div></div></div>
            <div className="stat-card"><div className="stat-icon amber">🔄</div><div><div className="stat-value">{substituted}</div><div className="stat-label">Substituted</div></div></div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">📋 Report Details</div></div>
            <div className="card-body" style={{ padding: 0 }}>
              <table className="data-table">
                <thead><tr><th>Faculty</th><th>Date</th><th>Period</th><th>Subject</th><th>Topic</th><th>Status</th><th>Students</th></tr></thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.facultyName}</td>
                      <td>{r.date?.toString()}</td>
                      <td style={{ fontSize: '0.8rem' }}>{r.startTime}–{r.endTime}</td>
                      <td>{r.subjectCode || '—'}</td>
                      <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.topicCovered}</td>
                      <td><span className={`badge ${r.attendanceStatus === 'CONDUCTED' ? 'badge-green' : r.attendanceStatus === 'CANCELLED' ? 'badge-red' : 'badge-amber'}`}>{r.attendanceStatus}</span></td>
                      <td>{r.studentsPresent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function HodDashboard() {
  const [active, setActive] = useState('dashboard');
  const [faculties, setFaculties] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFacultyModal, setShowFacultyModal] = useState(false);
  const [editFaculty, setEditFaculty] = useState(null);
  const [selectedFacultyLogs, setSelectedFacultyLogs] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [fRes, sRes, ttRes] = await Promise.all([
        hodAPI.getFaculties(),
        hodAPI.getSubjects(),
        hodAPI.getAllTimetables(),
      ]);
      setFaculties(fRes.data);
      setSubjects(sRes.data);
      setTimetable(ttRes.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  const handleSaveFaculty = async (form) => {
    try {
      if (editFaculty) {
        await hodAPI.updateFaculty(editFaculty.id, form);
        toast.success('Faculty updated!');
      } else {
        await hodAPI.createFaculty(form);
        toast.success('Faculty added!');
      }
      setShowFacultyModal(false);
      setEditFaculty(null);
      const res = await hodAPI.getFaculties();
      setFaculties(res.data);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save faculty'); }
  };

  const handleDeleteFaculty = async (id) => {
    if (!window.confirm('Deactivate this faculty?')) return;
    try {
      await hodAPI.deleteFaculty(id);
      toast.success('Faculty deactivated');
      const res = await hodAPI.getFaculties();
      setFaculties(res.data);
    } catch { toast.error('Failed to deactivate'); }
  };

  const fetchLogsForFaculty = async (id) => {
    setSelectedFacultyLogs(id);
    try {
      const res = await hodAPI.getLogsByFaculty(id);
      setLogs(res.data);
    } catch { toast.error('Failed to load logs'); }
  };

  const totalTeaching = timetable.filter(t => t.periodType === 'TEACHING').length;
  const totalFree = timetable.filter(t => t.periodType === 'FREE').length;

  if (loading) return <div className="app-layout"><div style={{ margin: 'auto', marginTop: 80 }}><div className="spinner" /></div></div>;

  return (
    <div className="app-layout">
      <Sidebar items={navItems} activeItem={active} onNavigate={setActive} />
      <main className="main-content">

        {active === 'dashboard' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">HOD Dashboard 🏫</h1>
              <p className="page-subtitle">Department overview — {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-icon blue">👨‍🏫</div><div><div className="stat-value">{faculties.length}</div><div className="stat-label">Faculty Members</div></div></div>
              <div className="stat-card"><div className="stat-icon amber">📚</div><div><div className="stat-value">{subjects.length}</div><div className="stat-label">Subjects</div></div></div>
              <div className="stat-card"><div className="stat-icon green">📖</div><div><div className="stat-value">{totalTeaching}</div><div className="stat-label">Teaching Slots / Week</div></div></div>
              <div className="stat-card"><div className="stat-icon purple">☕</div><div><div className="stat-value">{totalFree}</div><div className="stat-label">Free Periods / Week</div></div></div>
            </div>
            <div className="grid-2">
              <div className="card">
                <div className="card-header">
                  <div className="card-title">👨‍🏫 Faculty Overview</div>
                  <button className="btn btn-primary btn-sm" onClick={() => { setEditFaculty(null); setShowFacultyModal(true); }}>+ Add Faculty</button>
                </div>
                <div className="card-body" style={{ padding: 0 }}>
                  <table className="data-table">
                    <thead><tr><th>Name</th><th>Subject</th><th>Status</th></tr></thead>
                    <tbody>
                      {faculties.slice(0, 5).map(f => (
                        <tr key={f.id}>
                          <td><div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{f.fullName}</div><div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>@{f.username}</div></td>
                          <td style={{ fontSize: '0.8rem' }}>{f.assignedSubject?.subjectCode || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                          <td><span className={`badge ${f.active ? 'badge-green' : 'badge-red'}`}>{f.active ? 'Active' : 'Inactive'}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><div className="card-title">📚 Subject Assignments</div></div>
                <div className="card-body" style={{ padding: 0 }}>
                  <table className="data-table">
                    <thead><tr><th>Code</th><th>Subject</th><th>Faculty</th></tr></thead>
                    <tbody>
                      {subjects.map(s => (
                        <tr key={s.id}>
                          <td><span className="badge badge-blue">{s.subjectCode}</span></td>
                          <td style={{ fontSize: '0.85rem', fontWeight: 600 }}>{s.subjectName}</td>
                          <td style={{ fontSize: '0.82rem' }}>{s.facultyName || <span style={{ color: '#94a3b8' }}>Unassigned</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {active === 'faculties' && (
          <div>
            <div className="page-header flex justify-between items-center">
              <div>
                <h1 className="page-title">👨‍🏫 Faculty List</h1>
                <p className="page-subtitle">Manage all faculty members in the department</p>
              </div>
              <button className="btn btn-primary" onClick={() => { setEditFaculty(null); setShowFacultyModal(true); }}>+ Add Faculty</button>
            </div>
            <div className="card">
              <div className="card-body" style={{ padding: 0 }}>
                <table className="data-table">
                  <thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>Department</th><th>Subject</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {faculties.map(f => (
                      <tr key={f.id}>
                        <td><div style={{ fontWeight: 600 }}>{f.fullName}</div></td>
                        <td><code style={{ fontSize: '0.82rem', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{f.username}</code></td>
                        <td style={{ fontSize: '0.82rem' }}>{f.email}</td>
                        <td style={{ fontSize: '0.82rem' }}>{f.phoneNumber || '—'}</td>
                        <td style={{ fontSize: '0.82rem' }}>{f.department}</td>
                        <td>{f.assignedSubject ? <span className="badge badge-blue">{f.assignedSubject.subjectCode}</span> : <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>None</span>}</td>
                        <td><span className={`badge ${f.active ? 'badge-green' : 'badge-red'}`}>{f.active ? 'Active' : 'Inactive'}</span></td>
                        <td>
                          <div className="flex gap-2">
                            <button className="btn btn-secondary btn-sm btn-icon" onClick={() => { setEditFaculty(f); setShowFacultyModal(true); }}>✏️</button>
                            <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDeleteFaculty(f.id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {active === 'subjects' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">📚 Subjects</h1>
              <p className="page-subtitle">Subject assignments to faculty members</p>
            </div>
            <div className="card">
              <div className="card-body" style={{ padding: 0 }}>
                <table className="data-table">
                  <thead><tr><th>Code</th><th>Subject Name</th><th>Department</th><th>Semester</th><th>Assigned Faculty</th></tr></thead>
                  <tbody>
                    {subjects.map(s => (
                      <tr key={s.id}>
                        <td><span className="badge badge-blue">{s.subjectCode}</span></td>
                        <td style={{ fontWeight: 600 }}>{s.subjectName}</td>
                        <td>{s.department}</td>
                        <td>Sem {s.semester}</td>
                        <td>{s.facultyName ? <span style={{ fontWeight: 500 }}>{s.facultyName}</span> : <span className="badge badge-gray">Unassigned</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {active === 'timetable' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">📅 All Timetables</h1>
              <p className="page-subtitle">View timetables for all faculty members. Lunch break 12:45–1:45 PM is fixed.</p>
            </div>
            <div className="card">
              <div className="card-body">
                <TimetableView timetable={timetable} faculties={faculties} />
              </div>
            </div>
          </div>
        )}

        {active === 'logs' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">📓 Teaching Logs</h1>
              <p className="page-subtitle">Monitor teaching activity by faculty</p>
            </div>
            <div className="card mb-6">
              <div className="card-body">
                <div className="flex items-center gap-3">
                  <div className="form-group" style={{ marginBottom: 0, flex: 1, maxWidth: 300 }}>
                    <label className="form-label">Select Faculty</label>
                    <select className="form-control" value={selectedFacultyLogs}
                      onChange={e => fetchLogsForFaculty(e.target.value)}>
                      <option value="">-- Select Faculty --</option>
                      {faculties.map(f => <option key={f.id} value={f.id}>{f.fullName}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>
            {logs.length > 0 && (
              <div className="card">
                <div className="card-body" style={{ padding: 0 }}>
                  <table className="data-table">
                    <thead><tr><th>Date</th><th>Day</th><th>Time</th><th>Subject</th><th>Topic</th><th>Status</th><th>Students</th></tr></thead>
                    <tbody>
                      {logs.map(log => (
                        <tr key={log.id}>
                          <td>{log.date?.toString()}</td>
                          <td><span className="badge badge-blue">{log.dayOfWeek?.slice(0,3)}</span></td>
                          <td style={{ fontSize: '0.8rem' }}>{log.startTime}–{log.endTime}</td>
                          <td>{log.subjectCode || '—'}</td>
                          <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.topicCovered}</td>
                          <td><span className={`badge ${log.attendanceStatus === 'CONDUCTED' ? 'badge-green' : log.attendanceStatus === 'CANCELLED' ? 'badge-red' : 'badge-amber'}`}>{log.attendanceStatus}</span></td>
                          <td>{log.studentsPresent}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {selectedFacultyLogs && logs.length === 0 && (
              <div className="empty-state"><div className="empty-state-icon">📓</div><div className="empty-state-text">No logs found for this faculty</div></div>
            )}
          </div>
        )}

        {active === 'reports' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">📈 Generate Reports</h1>
              <p className="page-subtitle">Generate daily and weekly teaching activity reports</p>
            </div>
            <ReportsView />
          </div>
        )}
      </main>

      {showFacultyModal && (
        <FacultyModal
          faculty={editFaculty}
          onSave={handleSaveFaculty}
          onClose={() => { setShowFacultyModal(false); setEditFaculty(null); }}
        />
      )}
    </div>
  );
}
