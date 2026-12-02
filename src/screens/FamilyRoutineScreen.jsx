import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';

export const FamilyRoutineScreen = () => {
  const { currentUser, activeSeniorId, dailyActivities, addFamilyTask, editFamilyTask, deleteFamilyTask, showToast, setScreen } = useMindly();

  const [openSections, setOpenSections] = useState({
    Morning: true,
    Afternoon: true,
    Evening: false,
    Night: false
  });

  const [editingTask, setEditingTask] = useState(null); // { isNew: bool, task: obj }
  const [taskForm, setTaskForm] = useState({ name: '', time: '', period: 'Morning' });

  const toggleSection = (periodName) => {
    setOpenSections(prev => ({
      ...prev,
      [periodName]: !prev[periodName]
    }));
  };

  const handleOpenAdd = (period) => {
    setTaskForm({ name: '', time: '10:00 AM', period });
    setEditingTask({ isNew: true });
  };

  const handleOpenEdit = (task) => {
    setTaskForm({ id: task.id, name: task.name, time: task.time, period: task.period });
    setEditingTask({ isNew: false, task });
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!taskForm.name.trim()) {
      showToast("Please enter a task name", "error");
      return;
    }

    if (editingTask.isNew) {
      addFamilyTask(taskForm);
    } else {
      editFamilyTask(taskForm);
    }
    setEditingTask(null);
  };

  const handleDelete = () => {
    if (editingTask && editingTask.task) {
      deleteFamilyTask(editingTask.task.id);
      setEditingTask(null);
    }
  };

  const periods = [
    { name: 'Morning', icon: 'wb_sunny', color: 'bg-tertiary-fixed text-on-tertiary-fixed' },
    { name: 'Afternoon', icon: 'sunny', color: 'bg-secondary-fixed text-on-secondary-fixed' },
    { name: 'Evening', icon: 'nights_stay', color: 'bg-secondary-container text-on-secondary-container' },
    { name: 'Night', icon: 'dark_mode', color: 'bg-secondary-container text-on-secondary-container' }
  ];

  return (
    <div className="bg-background text-on-background font-body-md antialiased min-h-screen flex flex-col pb-32 relative overflow-x-hidden">
      <Header title="Mindly" />

      <main className="flex-grow w-full max-w-[800px] mx-auto px-margin py-lg flex flex-col gap-lg pt-4">
        {/* Page Header */}
        <div className="flex flex-col gap-sm">
          <h2 className="font-headline-lg text-headline-lg text-on-surface">Manage Routine</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            {activeSeniorId
              ? `Review and update ${currentUser.name}'s daily schedule to keep everything on track.`
              : 'Connect to a Senior account on the Overview tab to manage their daily routine.'}
          </p>
        </div>

        {!activeSeniorId && (
          <button
            onClick={() => setScreen('family_overview')}
            className="bg-primary-container text-on-primary-container font-label-bold px-6 py-3 rounded-xl tactile-button border-on-primary-fixed-variant self-start"
          >
            Go to Family Overview to Connect
          </button>
        )}

        {/* Routine Cards Accordion Container matching Stitch */}
        <div className="flex flex-col gap-md">
          {periods.map(period => {
            const isOpen = openSections[period.name];
            const tasksInPeriod = dailyActivities.filter(a => a.period === period.name);

            return (
              <section
                key={period.name}
                className="bg-surface-container-lowest border-2 border-surface-variant rounded-xl p-md flex flex-col gap-md shadow-sm"
              >
                {/* Accordion Header */}
                <button
                  onClick={() => toggleSection(period.name)}
                  className="w-full flex items-center justify-between gap-sm border-b-2 border-surface-variant pb-sm hover:bg-surface-container-low transition-colors rounded-t-lg text-left"
                >
                  <div className="flex items-center gap-sm">
                    <div className={`w-12 h-12 rounded-full ${period.color} flex items-center justify-center`}>
                      <span className="material-symbols-outlined icon-fill text-[24px]" style={{ fontVariationSettings: '"FILL" 1' }}>
                        {period.icon}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-headline-md text-headline-md text-on-surface">
                        {period.name}
                      </h3>
                      <span className="text-xs text-on-surface-variant">
                        {tasksInPeriod.length} {tasksInPeriod.length === 1 ? 'task' : 'tasks'}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`material-symbols-outlined chevron transition-transform duration-200 text-on-surface-variant ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {/* Accordion Content */}
                {isOpen && (
                  <div className="accordion-content flex flex-col gap-md animate-fade-in">
                    <div className="flex flex-col gap-sm">
                      {tasksInPeriod.map(task => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between bg-surface-container-low border-2 border-surface-variant rounded-lg p-sm hover:border-outline-variant transition-colors group cursor-pointer"
                        >
                          <div className="flex items-center gap-md">
                            <div className="font-label-bold text-label-bold text-on-surface-variant w-20 text-sm">
                              {task.time}
                            </div>
                            <div className="font-body-md text-body-md text-on-surface font-semibold">
                              {task.name}
                            </div>
                          </div>
                          <button
                            onClick={() => handleOpenEdit(task)}
                            aria-label={`Edit ${task.name}`}
                            className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant group-hover:bg-surface-container-highest transition-colors"
                          >
                            <span className="material-symbols-outlined text-[20px]">edit</span>
                          </button>
                        </div>
                      ))}

                      {tasksInPeriod.length === 0 && (
                        <p className="text-xs text-on-surface-variant italic py-2">
                          No tasks scheduled for {period.name}.
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handleOpenAdd(period.name)}
                      className="tactile-btn mt-xs w-full bg-surface-container-high border-outline-variant text-on-surface-variant font-label-bold text-label-bold py-sm rounded-lg flex items-center justify-center gap-xs hover:bg-surface-variant border-x-2 border-t-2"
                    >
                      <span className="material-symbols-outlined text-[20px]">add</span>
                      Add Task
                    </button>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Global Save Action matching Stitch */}
        <div className="pt-lg flex justify-center w-full">
          <button
            onClick={() => showToast("All routine changes saved and synced with Senior device! ✨")}
            className="tactile-btn bg-primary-container text-on-primary-container border-on-primary-fixed-variant border-x-2 border-t-2 font-headline-md text-headline-md w-full max-w-[300px] py-md rounded-xl shadow-sm hover:brightness-95"
          >
            Save Changes
          </button>
        </div>
      </main>

      {/* Add / Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveForm}
            className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex justify-between items-center border-b-2 border-surface-variant pb-3">
              <h3 className="font-headline-md text-headline-md text-on-surface">
                {editingTask.isNew ? 'Add Routine Task' : 'Edit Routine Task'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                  Task Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning Walk, Blood Pressure Check"
                  value={taskForm.name}
                  onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
                  className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 font-body-md text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 9:00 AM"
                    value={taskForm.time}
                    onChange={(e) => setTaskForm({ ...taskForm, time: e.target.value })}
                    className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 font-body-md text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                    Period
                  </label>
                  <select
                    value={taskForm.period}
                    onChange={(e) => setTaskForm({ ...taskForm, period: e.target.value })}
                    className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-3 py-2.5 font-body-md text-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-3">
              {!editingTask.isNew && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="bg-error/15 text-error border-2 border-error/30 font-label-bold py-3 px-4 rounded-xl hover:bg-error/25 flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[20px]">delete</span>
                  Delete
                </button>
              )}

              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="flex-1 bg-surface-container-high text-on-surface font-label-bold py-3 rounded-xl tactile-button border-outline"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex-1 bg-primary-container text-on-primary-container font-label-bold py-3 rounded-xl tactile-button border-on-primary-fixed-variant"
              >
                {editingTask.isNew ? 'Add Task' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      <BottomNav />
    </div>
  );
};
