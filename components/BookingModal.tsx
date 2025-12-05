import React, { useState, useEffect } from 'react';
import { Booking, Dock } from '../types';
import { X, Check, Trash2 } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (booking: Partial<Booking>) => void;
  onDelete?: (id: string) => void;
  initialData?: Partial<Booking>;
  docks: Dock[];
}

const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialData,
  docks
}) => {
  const [formData, setFormData] = useState<Partial<Booking>>({
    dockId: docks[0]?.id,
    startTime: '',
    endTime: '',
    title: '',
    company: '',
    notes: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({ ...formData, ...initialData });
    }
  }, [initialData, isOpen]); // Reset when opening with new data

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const parseDateForInput = (isoString?: string) => {
    if (!isoString) return '';
    // Returns YYYY-MM-DDTHH:mm for datetime-local input
    return new Date(isoString).toISOString().slice(0, 16);
  };

  const handleDateChange = (field: 'startTime' | 'endTime', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: new Date(value).toISOString()
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
        <div className="bg-slate-800 px-6 py-4 flex justify-between items-center">
          <h2 className="text-white font-semibold text-lg">
            {formData.id ? 'Edit Delivery' : 'Schedule Delivery'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dock Door</label>
            <select
              required
              value={formData.dockId}
              onChange={(e) => setFormData({ ...formData, dockId: e.target.value })}
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              {docks.map(dock => (
                <option key={dock.id} value={dock.id}>
                  {dock.name} ({dock.type})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
              <input
                type="datetime-local"
                required
                value={parseDateForInput(formData.startTime)}
                onChange={(e) => handleDateChange('startTime', e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
              <input
                type="datetime-local"
                required
                value={parseDateForInput(formData.endTime)}
                onChange={(e) => handleDateChange('endTime', e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Carrier / Company</label>
            <input
              type="text"
              required
              placeholder="e.g. DHL, FedEx"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Purpose / Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Electronics Shipment"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-4 flex justify-between items-center">
            {formData.id && onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(formData.id!)}
                className="text-red-600 hover:text-red-800 flex items-center gap-1 text-sm font-medium"
              >
                <Trash2 size={16} /> Delete
              </button>
            ) : <div />}
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center gap-2"
              >
                <Check size={16} /> Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
