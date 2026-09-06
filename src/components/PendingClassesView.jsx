// src/components/PendingClassesView.jsx
import React from 'react';
import { getClassComputedStatus, calculateExpiryDate } from '../utils/dateHelpers';
import { getStatusColorClass, getStatusLabel } from '../utils/statusHelpers';
import ClassCard from './ClassCard';

export default function PendingClassesView({ classes, students, onScheduleMakeup, onDeleteClass, onUpdateStatus }) {
  // 1. Find all classes that are currently Cancelled (Teacher or Parent)
  const cancelledClasses = classes.filter(
    c => c.status === 'Cancelled_Teacher' || c.status === 'Cancelled_Parent'
  );

  // 2. Filter for those that DO NOT have any makeup class scheduled or completed
  const pendingMakeups = cancelledClasses.filter(c => {
    return !classes.some(makeup => makeup.linked_to_missed_class_id === c.id);
  });

  // 3. Separate them into Active (within the 4/6 week limit) vs Expired
  const activePending = [];
  const expiredPending = [];

  pendingMakeups.forEach(c => {
    const computedStatus = getClassComputedStatus(c, classes);
    if (computedStatus.startsWith('Expired_')) {
      expiredPending.push(c);
    } else {
      activePending.push(c);
    }
  });

  const renderTeacherRow = (c) => {
    if (c.status !== 'Cancelled_Teacher') return null;
    return renderClassRow(c);
  }

  const renderParentRow = (c) => {
    if (c.status !== 'Cancelled_Parent') return null;
    return renderClassRow(c);
  }

  const renderClassRow = (c) => {
    const computedStatus = getClassComputedStatus(c, classes);

    return (
      <ClassCard
        key={c.id}
        c={c}
        classes={classes}
        students={students}
        showDate={true}
        actions={
          <>
            {!computedStatus.startsWith('Expired_') && (
              <button
                onClick={() => onScheduleMakeup(c)}
                className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded shadow-xs cursor-pointer"
              >
                🔄 Schedule
              </button>
            )}

            {(c.status === 'Cancelled_Teacher' || c.status === 'Cancelled_Parent') && (
              <button
                onClick={() => {
                  if (confirm("Undo cancellation? This class will return to 'Scheduled' state.")) {
                    onUpdateStatus(c.id, 'Scheduled');
                  }
                }}
                className="px-3 py-1.5 bg-slate-500 hover:bg-slate-600 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-bold rounded shadow transition cursor-pointer"
              >
                ↩ Undo Cancel
              </button>
            )}

            {/* Refund */}
            {(computedStatus === 'Pending_Teacher' || computedStatus === 'Pending_Teacher_Scheduled' || computedStatus === 'Expired_Refund') && (
              <button
                onClick={() => {
                  if (confirm("Mark this class as Refunded? This will resolve and clear the missed lesson.")) {
                    onUpdateStatus(c.id, 'Refunded');
                  }
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded shadow transition flex items-center gap-1 cursor-pointer"
              >
                💵 Refund
              </button>
            )}

            {/* Forfeit */}
            {(computedStatus === 'Pending_Parent' || computedStatus === 'Pending_Parent_Scheduled' || computedStatus === 'Expired_Forfeited') && (
              <button
                onClick={() => {
                  if (confirm("Mark this class as Forfeit? This will resolve and clear the missed lesson.")) {
                    onUpdateStatus(c.id, 'Forfeited');
                  }
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded shadow transition flex items-center gap-1 cursor-pointer"
              >
                🏳️ Forfeit
              </button>
            )}
            <button
              onClick={() => {
                if (confirm("Are you sure you want to permanently delete this class from the schedule?")) {
                  onDeleteClass(c.id);
                }
              }}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded shadow transition cursor-pointer"
            >
              🗑️ Delete
            </button>
          </>
        }
      />
    );
  };

  return (
    <div className="space-y-8">
      {/* Active Pending Makeups */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100 flex items-center gap-2">
          Active Pending Makeups
          <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-900">
            {activePending.length}
          </span>
        </h2>

        <div className="space-y-3">
          {activePending.some(c => c.status === 'Cancelled_Teacher') && (
            <h3 className="text-sm font-semibold text-gray-600 dark:text-slate-400">
              Cancelled by Teacher
            </h3>
          )}
          {activePending.map(renderTeacherRow)}
          {activePending.some(c => c.status === 'Cancelled_Parent') && (
            <h3 className="text-sm font-semibold text-gray-600 dark:text-slate-400">
              Cancelled by Parent
            </h3>
          )}
          {activePending.map(renderParentRow)}
          {activePending.length === 0 && (
            <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-slate-700 text-gray-500 rounded-lg text-sm bg-white dark:bg-slate-800/40">
              No cancelled classes are waiting to be rescheduled.
            </div>
          )}
        </div>
      </section>

      {/* Expired / Unresolved Cancellations */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-gray-500 dark:text-slate-400 flex items-center gap-2">
          Expired Unresolved Cancellations
          <span className="bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-red-200 dark:border-red-900">
            {expiredPending.length}
          </span>
        </h2>

        <div className="space-y-3">
          {expiredPending.map(renderClassRow)}
          {expiredPending.length === 0 && (
            <div className="text-center py-6 text-gray-400 text-xs">
              No expired cancellations in directory.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}