import React, { useState } from 'react';
import { AppSettings, Dock } from '../types';
import { X, Save, Plus, Trash2, Tag } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (s: AppSettings) => void;
  docks: Dock[];
  onUpdateDocks: (d: Dock[]) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  docks,
  onUpdateDocks
}) => {
  const [newType, setNewType] = useState('');

  if (!isOpen) return null;

  const handleDockChange = (id: string, field: keyof Dock, value: string) => {
    onUpdateDocks(docks.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const handleAddDock = () => {
    const newDock: Dock = {
      id: `dock-${Date.now()}`,
      name: 'New Dock',
      type: settings.dockTypes[0] || 'General',
      color: 'bg-gray-200 border-gray-400 text-gray-900'
    };
    onUpdateDocks([...docks, newDock]);
  };

  const handleDeleteDock = (id: string) => {
    if (confirm('Are you sure? This will hide bookings associated with this dock.')) {
      onUpdateDocks(docks.filter(d => d.id !== id));
    }
  };

  const handleAddType = () => {
    const trimmed = newType.trim();
    if (trimmed && !settings.dockTypes.includes(trimmed)) {
      onUpdateSettings({
        ...settings,
        dockTypes: [...settings.dockTypes, trimmed]
      });
      setNewType('');
    }
  };

  const handleDeleteType = (e: React.MouseEvent, typeToDelete: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm(`Delete "${typeToDelete}" type?`)) {
      onUpdateSettings({
        ...settings,
        dockTypes: settings.dockTypes.filter(t => t !== typeToDelete)
      });
    }
  };

  // Pre-defined color classes for the picker
  const colorOptions = [
    { label: 'Blue', value: 'bg-blue-200 border-blue-400 text-blue-900' },
    { label: 'Indigo', value: 'bg-indigo-200 border-indigo-400 text-indigo-900' },
    { label: 'Green', value: 'bg-green-200 border-green-400 text-green-900' },
    { label: 'Red', value: 'bg-red-200 border-red-400 text-red-900' },
    { label: 'Orange', value: 'bg-orange-200 border-orange-400 text-orange-900' },
    { label: 'Cyan', value: 'bg-cyan-200 border-cyan-400 text-cyan-900' },
    { label: 'Gray', value: 'bg-gray-200 border-gray-400 text-gray-900' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden">
        <div className="bg-slate-800 px-6 py-4 flex justify-between items-center">
          <h2 className="text-white font-semibold text-lg">System Settings</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* General Settings */}
          <section>
            <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">View & Alerts</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Default View</label>
                <select
                  value={settings.defaultView}
                  onChange={(e) => onUpdateSettings({ ...settings, defaultView: e.target.value as 'day' | 'week' | 'month' })}
                  className="w-full border rounded-md p-2"
                >
                  <option value="day">Day View (Timeline)</option>
                  <option value="week">Week View (Grid)</option>
                  <option value="month">Month View (Calendar)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alert Threshold (Minutes)</label>
                <input
                  type="number"
                  value={settings.alertThresholdMinutes}
                  onChange={(e) => onUpdateSettings({ ...settings, alertThresholdMinutes: Number(e.target.value) })}
                  className="w-full border rounded-md p-2"
                />
                <p className="text-xs text-gray-500 mt-1">Alert when delivery is starting soon.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Work Day Start (Hour)</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={settings.startHour}
                  onChange={(e) => onUpdateSettings({ ...settings, startHour: Number(e.target.value) })}
                  className="w-full border rounded-md p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Work Day End (Hour)</label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  value={settings.endHour}
                  onChange={(e) => onUpdateSettings({ ...settings, endHour: Number(e.target.value) })}
                  className="w-full border rounded-md p-2"
                />
              </div>
            </div>
          </section>

          {/* Dock Types Configuration */}
          <section>
            <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">Dock Types</h3>
            <div className="mb-4 flex gap-2">
               <input 
                 type="text" 
                 value={newType}
                 onChange={(e) => setNewType(e.target.value)}
                 placeholder="New type (e.g. Cross-dock)"
                 className="flex-1 border rounded-md p-2 text-sm"
                 onKeyDown={(e) => e.key === 'Enter' && handleAddType()}
               />
               <button 
                 onClick={handleAddType}
                 disabled={!newType}
                 type="button"
                 className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-200 disabled:opacity-50"
               >
                 <Plus size={16} /> Add
               </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {settings.dockTypes.map(type => (
                <div key={type} className="flex items-center gap-1 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-sm border border-gray-200">
                  <Tag size={12} className="opacity-50" />
                  <span>{type}</span>
                  <button 
                    type="button"
                    onClick={(e) => handleDeleteType(e, type)}
                    className="ml-1 p-0.5 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    title="Delete Type"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              {settings.dockTypes.length === 0 && (
                <span className="text-sm text-gray-400 italic">No types defined. Add one above.</span>
              )}
            </div>
          </section>

          {/* Dock Configuration */}
          <section>
            <div className="flex justify-between items-center border-b pb-2 mb-4">
               <h3 className="text-lg font-bold text-gray-800">Dock Configuration</h3>
               <button 
                 onClick={handleAddDock}
                 type="button"
                 className="flex items-center gap-1 text-sm bg-indigo-50 text-indigo-600 px-3 py-1 rounded hover:bg-indigo-100"
               >
                 <Plus size={16} /> Add Dock
               </button>
            </div>
            
            <div className="space-y-3">
              {docks.map((dock) => (
                <div key={dock.id} className="flex gap-3 items-start bg-gray-50 p-3 rounded-md border border-gray-200">
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={dock.name}
                      onChange={(e) => handleDockChange(dock.id, 'name', e.target.value)}
                      className="w-full text-sm font-medium border-gray-300 rounded shadow-sm"
                      placeholder="Dock Name"
                    />
                    <div className="flex gap-2">
                       <select
                          value={dock.type}
                          onChange={(e) => handleDockChange(dock.id, 'type', e.target.value)}
                          className="text-xs border-gray-300 rounded shadow-sm"
                       >
                         {settings.dockTypes.map(t => (
                           <option key={t} value={t}>{t}</option>
                         ))}
                         {/* Include the current type even if it was deleted from list, to prevent data loss in UI */}
                         {!settings.dockTypes.includes(dock.type) && (
                            <option value={dock.type}>{dock.type} (Legacy)</option>
                         )}
                       </select>
                       
                       <select
                          value={dock.color}
                          onChange={(e) => handleDockChange(dock.id, 'color', e.target.value)}
                          className="text-xs border-gray-300 rounded shadow-sm flex-1"
                       >
                         {colorOptions.map(c => (
                           <option key={c.value} value={c.value}>{c.label}</option>
                         ))}
                       </select>
                    </div>
                    {/* Color Preview */}
                    <div className={`h-2 w-full rounded-full ${dock.color.split(' ')[0]}`}></div>
                  </div>
                  <button 
                    onClick={() => handleDeleteDock(dock.id)}
                    type="button"
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>

        </div>

        <div className="p-4 bg-gray-50 border-t flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center gap-2 font-medium"
          >
            <Save size={18} /> Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;