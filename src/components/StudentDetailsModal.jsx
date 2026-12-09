export default function StudentDetailsModal({ isOpen, student, onClose, onEdit, onDelete }) {
  if (!student || !isOpen) return null;

  // Simple UI, only editable field is name. Have save button bottom right and delete button bottom left. Close button top right. Modal should be centered and have a semi-transparent background overlay.

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 transition-all">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-200 dark:border-slate-700 max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-slate-700 border-b border-gray-200 dark:border-slate-600 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-800 dark:text-slate-100">
            Edit Student Details
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 font-bold">✕</button>
        </div>

        {/* Body */}
        <form className="p-6 space-y-4">

          <div>
            <label htmlFor="studentName" className="block text-sm font-medium py-1 text-gray-700 dark:text-slate-200">
              Name
            </label>
            <input
              type="text"
              id="studentName"
              name="studentName"
              defaultValue={student.name}
              className="bg-slate-50 dark:bg-slate-700/50 p-2 rounded border border-slate-200 dark:border-slate-600 text-sm text-slate-700 dark:text-slate-300 space-y-1 w-full"
            />
          </div>

          {/* Footer Action Buttons */}
          <div className="flex justify-between gap-2 pt-2">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded text-sm font-medium bg-red-600 hover:bg-red-700 text-slate-200 cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                if (window.confirm(`Are you sure you want to delete ${student.name}?`)) {
                  onDelete(student);
                  onClose();
                }
              }}
            >
              Delete
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-bold shadow cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                const updatedStudent = { ...student, name: document.getElementById('studentName').value };
                onEdit(updatedStudent);
                onClose();
              }}
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}