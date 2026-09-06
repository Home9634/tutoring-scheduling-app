// src/components/ClassDetailsDrawer.jsx
import React from 'react';
import { getClassComputedStatus, calculateExpiryDate } from '../utils/dateHelpers';
import { getStatusColorClass, getStatusLabel } from '../utils/statusHelpers';
import ClassCard from './ClassCard';

export default function ClassDetailsDrawer({
  selectedDate,
  classes,
  students,
  onClose,
  onUpdateStatus,
  onScheduleMakeup,
  onDeleteClass,
  onAddCustomClass,
  onEditClass
}) {
  if (!selectedDate) return null;

  const todaysClasses = classes
    .filter(c => c.scheduled_at.startsWith(selectedDate))
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));

  const displayDate = new Date(selectedDate).toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="fixed inset-x-0 bottom-0 bg-white dark:bg-slate-800 border-t-2 border-gray-300 dark:border-slate-700 shadow-2xl z-50 transition-transform duration-300 max-h-[85vh] flex flex-col">
      {/* Drawer Header */}
      <div className="flex justify-between items-center px-6 py-4 bg-gray-50 dark:bg-slate-700 border-b border-gray-200 dark:border-slate-600">
        <div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-slate-100">{displayDate}</h3>
          <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">Classes scheduled for this day</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Add custom class button */}
          <button
            onClick={onAddCustomClass}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded shadow transition cursor-pointer"
          >
            ＋ Add Class
          </button>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-slate-300 hover:text-gray-800 dark:hover:text-white font-bold text-sm px-3 py-1.5 bg-gray-200 dark:bg-slate-600 rounded transition cursor-pointer"
          >
            ✕ Close
          </button>
        </div>
      </div>

      {/* Drawer Body */}
      <div className="p-6 overflow-y-auto flex-1 dark:bg-slate-900">
        {todaysClasses.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-slate-400 py-6">No classes scheduled on this day.</p>
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto">
            {todaysClasses.map(c => {
              const computedStatus = getClassComputedStatus(c, classes);
              const isMakeup = c.linked_to_missed_class_id !== null;
              const originalClass = isMakeup ? classes.find(o => o.id === c.linked_to_missed_class_id) : null;

              return (
                <ClassCard
                  key={c.id}
                  c={c}
                  classes={classes}
                  students={students}
                  showDate={false}
                  actions={
                    <>
                      {/* Done */}
                      {c.status === 'Scheduled' && (
                        <button
                          onClick={() => onUpdateStatus(c.id, 'Completed')}
                          className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded shadow transition cursor-pointer"
                        >
                          ✓ Done
                        </button>
                      )}

                      {/* Regular class cancels & edit */}
                      {!isMakeup && c.status === 'Scheduled' && (
                        <>
                          <button
                            onClick={() => onUpdateStatus(c.id, 'Cancelled_Teacher')}
                            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded shadow transition cursor-pointer"
                          >
                            ✕ Teacher Cancel
                          </button>
                          <button
                            onClick={() => onUpdateStatus(c.id, 'Cancelled_Parent')}
                            className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold rounded shadow transition cursor-pointer"
                          >
                            ✕ Parent Cancel
                          </button>
                          <button
                            onClick={() => onEditClass(c)}
                            className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-800 dark:text-slate-100 text-xs font-bold rounded shadow transition cursor-pointer"
                          >
                            ✏️ Edit
                          </button>
                        </>
                      )}

                      {/* Undo Cancel */}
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

                      {/* Undo Done */}
                      {c.status === 'Completed' && (
                        <button
                          onClick={() => {
                            if (confirm("Revert this class back to 'Scheduled'?")) {
                              onUpdateStatus(c.id, 'Scheduled');
                            }
                          }}
                          className="px-3 py-1.5 bg-slate-500 hover:bg-slate-600 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-bold rounded shadow transition cursor-pointer"
                        >
                          ↩ Undo Done
                        </button>
                      )}

                      {/* Makeup reschedule */}
                      {isMakeup && c.status === 'Scheduled' && (
                        <button
                          onClick={() => onScheduleMakeup(originalClass)}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded shadow transition cursor-pointer"
                        >
                          ✏️ Reschedule
                        </button>
                      )}

                      {/* Schedule Makeup */}
                      {(computedStatus.startsWith('Pending_Teacher') || computedStatus.startsWith('Pending_Parent')) && (
                        <button
                          onClick={() => onScheduleMakeup(c)}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded shadow transition cursor-pointer"
                        >
                          🔄 Schedule Makeup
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

                      {/* Delete */}
                      {!isMakeup && (c.status === 'Scheduled' || c.status === 'Completed') && (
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
                      )}

                    </>
                  }
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}