import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';
import { facultyAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
const DAY_SHORT = { MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed', THURSDAY: 'Thu', FRIDAY: 'Fri' };

const navItems = [
  {
    label: 'Main',
    items: [
      { id: 'dashboard', icon: '📊', label: 'Dashboard' },
      { id: 'timetable', icon: '📅', label: 'My Timetable' },
      { id: 'free-periods', icon: '☕', label: 'Free Periods' },
    ]
  },
  {
    label: 'Teaching',
    items: [
      { id: 'logs', icon: '📓', label: 'Teaching Logs' },
      { id: 'add-log', icon: '✏️', label: 'Add Log Entry' },
    ]
  }
];

function TimetableView({ timetable }) {
  if (!timetable.length) return <div className="empty-state"><div className="empty-state-icon">📅</div><div className="empty-state-text">No timetable assigned yet</div></div>;

  const grouped = {};
  DAYS.forEach(d => grouped[d] = []);
  timetable.forEach(t => { if (grouped[t.dayOfWeek]) grouped[t.dayOfWeek].push(t); });
  DAYS.forEach(d => grouped[d].sort((a, b) => a.startTime.localeCompare(b.startTime)));

  const allTimes = [...new Set(timetable.map(t => `${t.startTime}-${t.endTime}`))].sort();

  return (
    <div>
      <div className="legend">
        <div className="legend-item"><div className="legend-dot teaching"></div>Teaching Period</div>
        <div className="legend-item"><div className="legend-dot free"></div>Free Period</div>
        <div className="legend-item"><div className="legend-dot lunch"></div>Lunch Break (12:45–1:45 PM)</div>
      </div>
      <div className="timetable-wrapper">
        <table className="timetable-grid">
          <thead>
            <tr>
              <th>Time</th>
              {DAYS.map(d => <th key={d}>{DAY_SHORT[d]}</th>)}
            </tr>
          </thead>
          <tbody>
            {allTimes.map(timeSlot => {
              const [start, end] = timeSlot.split('-');
              return (
                <tr key={timeSlot}>
                  <td className="day-label" style={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                    <div style={{ fontWeight: 700, color: '#334155' }}>{start}</div>
                    <div style={{ color: '#94a3b8', fontSize: '0.68rem' }}>to {end}</div>
                  </td>
                  {DAYS.map(day => {
                    const period = grouped[day]?.find(p => p.startTime === start && p.endTime === end);
                    if (!period) return <td key={day}><div className="period-cell" style={{ opacity: 0.3, background: '#f1f5f9' }}><span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>—</span></div></td>;
                    const type = period.periodType.toLowerCase();
                    return (
                      <td key={day}>
                        <div className={`period-cell ${type}`}>
                          {type === 'teaching' && <>
                            <div className="period-subject">{period.subjectCode || 'Subject'}</div>
                            <div className="period-room">{period.classroom}</div>
                          </>}
                          {type === 'free' && <><div className="period-subject">Free</div><div className="period-type-badge">Period {period.periodNumber}</div></>}
                          {type === 'lunch' && <><div className="period-subject">🍽️</div><div className="period-type-badge">Lunch Break</div></>}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FreePeriodView({ timetable }) {
  const free = timetable.filter(t => t.periodType === 'FREE');
  const lunch = timetable.filter(t => t.periodType === 'LUNCH');
  const byDay = {};
  DAYS.forEach(d => byDay[d] = { free: [], lunch: [] });
  free.forEach(t => byDay[t.dayOfWeek]?.free.push(t));
  lunch.forEach(t => byDay[t.dayOfWeek]?.lunch.push(t));

  const totalFree = free.length;
  const totalLunch = lunch.length;

  return (
    <div>
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-icon green">☕</div>
          <div><div className="stat-value">{totalFree}</div><div className="stat-label">Total Free Periods/Week</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">🍽️</div>
          <div><div className="stat-value">{totalLunch}</div><div className="stat-label">Lunch Breaks/Week</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">📆</div>
          <div><div className="stat-value">{(totalFree / 5).toFixed(1)}</div><div className="stat-label">Avg Free/Day</div></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">🗓️ Free Periods by Day</div></div>
        <div className="card-body" style={{ padding: 0 }}>
          <table className="data-table">
            <thead><tr><th>Day</th><th>Free Periods</th><th>Time Slots</th><th>Lunch Break</th></tr></thead>
            <tbody>
              {DAYS.map(day => (
                <tr key={day}>
                  <td><strong>{day}</strong></td>
                  <td>
                    {byDay[day].free.length > 0
                      ? <span className="badge badge-green">{byDay[day].free.length} Free</span>
                      : <span className="badge badge-gray">None</span>}
                  </td>
                  <td style={{ fontSize: '0.8rem' }}>
                    {byDay[day].free.map(p => `${p.startTime}–${p.endTime}`).join(', ') || '—'}
                  </td>
                  <td>
                    {byDay[day].lunch.length > 0
                      ? <span className="badge badge-amber">12:45–1:45 PM</span>
                      : <span className="badge badge-gray">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function LogsView({ logs, timetable, onAddLog, onUpdateLog }) {
  const [showModal, setShowModal] = useState(false);
  const [editLog, setEditLog] = useState(null);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({
    timetableId: '', subjectId: '', date: new Date().toISOString().split('T')[0],
    topicCovered: '', remarks: '', attendanceStatus: 'CONDUCTED', studentsPresent: 40
  });

  const teachingPeriods = timetable.filter(t => t.periodType === 'TEACHING');

  const openAdd = () => {
    setEditLog(null);
    setForm({
      timetableId: teachingPeriods[0]?.id || '',
      subjectId: teachingPeriods[0]?.subjectId || '',
      date: new Date().toISOString().split('T')[0],
      topicCovered: '', remarks: '', attendanceStatus: 'CONDUCTED', studentsPresent: 40
    });
    setShowModal(true);
  };

  const openEdit = (log) => {
    setEditLog(log);
    setForm({
      timetableId: log.timetableId, subjectId: log.subjectId || '',
      date: log.date, topicCovered: log.topicCovered,
      remarks: log.remarks || '', attendanceStatus: log.attendanceStatus,
      studentsPresent: log.studentsPresent
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const selectedPeriod = teachingPeriods.find(t => t.id == form.timetableId);
    const payload = { ...form, subjectId: selectedPeriod?.subjectId || null };
    if (editLog) {
      await onUpdateLog(editLog.id, payload);
    } else {
      await onAddLog(payload);
    }
    setShowModal(false);
  };

  const filtered = filter === 'all' ? logs : logs.filter(l => l.attendanceStatus === filter);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="tabs" style={{ marginBottom: 0, flex: 1, maxWidth: 380 }}>
          {['all', 'CONDUCTED', 'CANCELLED', 'SUBSTITUTED'].map(f => (
            <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>✏️ Add Log</button>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📓</div><div className="empty-state-text">No teaching logs found</div></div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>Date</th><th>Day</th><th>Period</th><th>Subject</th><th>Topic</th><th>Status</th><th>Students</th><th></th></tr>
              </thead>
              <tbody>
                {filtered.map(log => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{log.date?.toString()}</td>
                    <td><span className="badge badge-blue">{log.dayOfWeek?.slice(0, 3)}</span></td>
                    <td>{log.startTime}–{log.endTime}</td>
                    <td style={{ fontWeight: 600 }}>{log.subjectCode || log.subjectName || '—'}</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.topicCovered}</td>
                    <td>
                      <span className={`badge ${log.attendanceStatus === 'CONDUCTED' ? 'badge-green' : log.attendanceStatus === 'CANCELLED' ? 'badge-red' : 'badge-amber'}`}>
                        {log.attendanceStatus}
                      </span>
                    </td>
                    <td>{log.studentsPresent}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(log)} title="Edit">✏️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editLog ? 'Update Teaching Log' : 'Add Teaching Log'}</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Period</label>
                  <select className="form-control" value={form.timetableId}
                    onChange={e => setForm({ ...form, timetableId: e.target.value })} required>
                    <option value="">Select Period</option>
                    {teachingPeriods.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.dayOfWeek} — {p.startTime}–{p.endTime} ({p.subjectCode || 'Subject'})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input className="form-control" type="date" value={form.date}
                      onChange={e => setForm({ ...form, date: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Attendance Status</label>
                    <select className="form-control" value={form.attendanceStatus}
                      onChange={e => setForm({ ...form, attendanceStatus: e.target.value })}>
                      <option value="CONDUCTED">Conducted</option>
                      <option value="CANCELLED">Cancelled</option>
                      <option value="SUBSTITUTED">Substituted</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Topic Covered</label>
                  <input className="form-control" type="text" placeholder="Enter topic covered"
                    value={form.topicCovered} onChange={e => setForm({ ...form, topicCovered: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Students Present</label>
                  <input className="form-control" type="number" min="0" max="200"
                    value={form.studentsPresent} onChange={e => setForm({ ...form, studentsPresent: parseInt(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Remarks (Optional)</label>
                  <textarea className="form-control" rows="3" placeholder="Any remarks..."
                    value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editLog ? 'Update Log' : 'Save Log'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [active, setActive] = useState('dashboard');
  const [timetable, setTimetable] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ttRes, logsRes] = await Promise.all([
        facultyAPI.getTimetable(),
        facultyAPI.getLogs()
      ]);
      setTimetable(ttRes.data);
      setLogs(logsRes.data);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddLog = async (data) => {
    try {
      await facultyAPI.addLog(data);
      toast.success('Teaching log added!');
      const res = await facultyAPI.getLogs();
      setLogs(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add log');
    }
  };

  const handleUpdateLog = async (id, data) => {
    try {
      await facultyAPI.updateLog(id, data);
      toast.success('Teaching log updated!');
      const res = await facultyAPI.getLogs();
      setLogs(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update log');
    }
  };

  const teaching = timetable.filter(t => t.periodType === 'TEACHING');
  const free = timetable.filter(t => t.periodType === 'FREE');
  const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const todayFree = free.filter(t => t.dayOfWeek === todayDay).length;
  const todayTeaching = teaching.filter(t => t.dayOfWeek === todayDay).length;

  const assignedSubject = timetable.find(t => t.subjectName)?.subjectName || 'Not assigned';

  if (loading) return <div className="app-layout"><div style={{ margin: 'auto', marginTop: 80 }}><div className="spinner" /></div></div>;

  return (
    <div className="app-layout">
      <Sidebar items={navItems} activeItem={active} onNavigate={setActive} />
      <main className="main-content">
        {active === 'dashboard' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">Welcome, {user?.fullName?.split(' ')[1] || user?.fullName}! 👋</h1>
              <p className="page-subtitle">Here's your teaching overview for today — {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-icon blue">📚</div><div><div className="stat-value">{teaching.length}</div><div className="stat-label">Teaching Periods / Week</div></div></div>
              <div className="stat-card"><div className="stat-icon green">☕</div><div><div className="stat-value">{free.length}</div><div className="stat-label">Free Periods / Week</div></div></div>
              <div className="stat-card"><div className="stat-icon amber">📅</div><div><div className="stat-value">{todayTeaching}</div><div className="stat-label">Today's Classes</div></div></div>
              <div className="stat-card"><div className="stat-icon purple">📓</div><div><div className="stat-value">{logs.length}</div><div className="stat-label">Log Entries Total</div></div></div>
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-header"><div className="card-title">🎯 My Assignment</div></div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Assigned Subject</span>
                      <span style={{ fontWeight: 600, color: '#0f2744' }}>{assignedSubject}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Department</span>
                      <span style={{ fontWeight: 600 }}>{user?.department}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
                      <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Today's Free Periods</span>
                      <span className="badge badge-green">{todayFree} periods</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><div className="card-title">📍 Today's Schedule — {todayDay.slice(0,3)}</div></div>
                <div className="card-body" style={{ padding: 0 }}>
                  {timetable.filter(t => t.dayOfWeek === todayDay).sort((a,b) => a.startTime.localeCompare(b.startTime)).length === 0 ? (
                    <div className="empty-state" style={{ padding: '30px' }}><div className="empty-state-text">No schedule for today</div></div>
                  ) : (
                    <table className="data-table">
                      <thead><tr><th>Time</th><th>Type</th><th>Subject</th></tr></thead>
                      <tbody>
                        {timetable.filter(t => t.dayOfWeek === todayDay).sort((a,b) => a.startTime.localeCompare(b.startTime)).map(t => (
                          <tr key={t.id}>
                            <td style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>{t.startTime}–{t.endTime}</td>
                            <td><span className={`badge ${t.periodType === 'TEACHING' ? 'badge-blue' : t.periodType === 'FREE' ? 'badge-green' : 'badge-amber'}`}>{t.periodType}</span></td>
                            <td style={{ fontSize: '0.85rem' }}>{t.subjectName || (t.periodType === 'LUNCH' ? 'Lunch Break' : 'Free Period')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {active === 'timetable' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">📅 Weekly Timetable</h1>
              <p className="page-subtitle">Your complete schedule — Monday to Friday. Lunch break 12:45 PM to 1:45 PM is fixed.</p>
            </div>
            <div className="card">
              <div className="card-body">
                <TimetableView timetable={timetable} />
              </div>
            </div>
          </div>
        )}

        {active === 'free-periods' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">☕ Free Periods</h1>
              <p className="page-subtitle">Overview of your daily and weekly free periods including the fixed lunch break.</p>
            </div>
            <FreePeriodView timetable={timetable} />
          </div>
        )}

        {(active === 'logs' || active === 'add-log') && (
          <div>
            <div className="page-header">
              <h1 className="page-title">📓 Teaching Logs</h1>
              <p className="page-subtitle">Record and manage your teaching activity for each scheduled period.</p>
            </div>
            <LogsView logs={logs} timetable={timetable} onAddLog={handleAddLog} onUpdateLog={handleUpdateLog} />
          </div>
        )}
      </main>
    </div>
  );
}
