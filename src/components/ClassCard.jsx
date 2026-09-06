// src/components/ClassCard.jsx
import React from 'react';
import { getClassComputedStatus, calculateExpiryDate } from '../utils/dateHelpers';
import { getStatusColorClass, getStatusLabel } from '../utils/statusHelpers';

export default function ClassCard({ 
  c, 
  classes, 
  students, 
  hideStudent = false, 
  showDate = true,
  actions = null 
}) {
  const student = students.find(s => s.id === c.student_id);
  const computedStatus = getClassComputedStatus(c, classes);
  const isMakeup = c.linked_to_missed_class_id !== null;

  const originalClass = isMakeup ? classes.find(o => o.id === c.linked_to_missed_class_id) : null;
  const hasExpiry = computedStatus.startsWith('Pending_') || computedStatus.startsWith('Expired_');
  const expiryDate = hasExpiry ? calculateExpiryDate(c.scheduled_at, c.status) : null;

  // Check if a makeup class has been booked for this class
  const hasMakeup = classes.some(mc => mc.linked_to_missed_class_id === c.id && mc.status === 'Scheduled');
  const makeupClass = hasMakeup ? classes.find(mc => mc.linked_to_missed_class_id === c.id && mc.status === 'Scheduled') : null;

  // Days left calculation for pending deadlines
  const daysLeft = expiryDate ? Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <div className="p-4 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center bg-gray-50 dark:bg-slate-800 gap-4">
      <div className="space-y-1.5 flex-1">
        {/* Top line: Student Name & Makeup badge */}
        <div className="flex items-center gap-2">
          {!hideStudent && (
            <span className="text-base font-bold text-gray-800 dark:text-slate-100">
              {student ? student.name : 'Unknown Student'}
            </span>
          )}
          {isMakeup && (
            <span className="bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 text-[10px] font-bold px-2 py-0.5 rounded border border-purple-200 dark:border-purple-900">
              🔄 Makeup Class
            </span>
          )}
        </div>

        {/* Date & Time line */}
        <div className="text-sm text-gray-600 dark:text-slate-400">
          {showDate ? (
            <span>
              {new Date(c.scheduled_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} at {new Date(c.scheduled_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </span>
          ) : (
            <span>
              Time: {new Date(c.scheduled_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-gray-500 dark:text-slate-400">Status: </span>
          <span className={`px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[10px] border ${getStatusColorClass(computedStatus)}`}>
            {getStatusLabel(computedStatus)}
          </span>
        </div>

        {/* Optional Remarks */}
        {c.remarks && (
          <div className="mt-2 p-2 bg-slate-100 dark:bg-slate-700/50 rounded border border-slate-200 dark:border-slate-600 text-xs text-slate-700 dark:text-slate-300 italic">
            <strong>Note:</strong> "{c.remarks}"
          </div>
        )}

        {/* Expiry and Makeup scheduling details */}
        {(hasExpiry || hasMakeup) && (
          <div className="flex flex-row flex-wrap gap-2 items-center text-xs font-semibold pt-1">
            {hasExpiry && expiryDate && (
              <p className={computedStatus.startsWith('Expired') ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}>
                {computedStatus.startsWith('Expired') 
                  ? `Deadline Expired on: ${expiryDate.toLocaleDateString('en-GB')}` 
                  : `Deadline to makeup: ${expiryDate.toLocaleDateString('en-GB')} (${daysLeft}d left)`}
              </p>
            )}
            {hasExpiry && hasMakeup && <span className="text-gray-400">|</span>}
            {hasMakeup && (
              <p className="text-green-600 dark:text-green-400">
                Makeup class scheduled for {new Date(makeupClass.scheduled_at).toLocaleDateString('en-GB')}
              </p>
            )}
          </div>
        )}

        {/* Link to missed class */}
        {originalClass && (
          <p className="text-xs text-purple-600 dark:text-purple-400 font-medium pt-0.5">
            ↳ Linked to missed class from {new Date(originalClass.scheduled_at).toLocaleDateString('en-GB')}
          </p>
        )}
      </div>

      {/* Action Buttons Slot */}
      {actions && (
        <div className="flex flex-wrap gap-2 self-end md:self-center">
          {actions}
        </div>
      )}
    </div>
  );
}