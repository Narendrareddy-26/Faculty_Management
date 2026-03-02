import React from 'react';
import '../styles/timetable.css';

const Timetable = ({ timetable }) => {
  const daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
  const periods = [1, 2, 3, 4, 5, 6, 7];

  const isLunchPeriod = (period) => {
    return period === 5 || period === 6;
  };

  const getTimetableEntry = (day, period) => {
    return timetable.find(t => t.dayOfWeek === day && t.periodNumber === period);
  };

  return (
    <div className="timetable-wrapper">
      <table className="timetable">
        <thead>
          <tr>
            <th>Period</th>
            {daysOfWeek.map(day => (
              <th key={day}>{day.charAt(0) + day.slice(1).toLowerCase()}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map(period => (
            <tr key={period}>
              <td className="period-label">
                {period === 5 || period === 6 ? 'Lunch' : `P${period}`}
              </td>
              {daysOfWeek.map(day => {
                const entry = getTimetableEntry(day, period);
                const isLunch = isLunchPeriod(period);

                return (
                  <td
                    key={`${day}-${period}`}
                    className={`timetable-cell ${isLunch ? 'lunch' : entry ? 'teaching' : 'free'}`}
                  >
                    {isLunch ? (
                      <div className="lunch-cell">Lunch Break</div>
                    ) : entry ? (
                      <div className="teaching-cell">{entry.assignedClass?.className}</div>
                    ) : (
                      <div className="free-cell">Free</div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="timetable-legend">
        <div className="legend-item">
          <div className="legend-box teaching"></div>
          <span>Teaching Period</span>
        </div>
        <div className="legend-item">
          <div className="legend-box free"></div>
          <span>Free Period</span>
        </div>
        <div className="legend-item">
          <div className="legend-box lunch"></div>
          <span>Lunch Break (12:45 PM - 1:45 PM)</span>
        </div>
      </div>
    </div>
  );
};

export default Timetable;
