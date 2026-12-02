import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Appointment, Lead, PipelineStage } from '../types/crm';
import { getLocalDateISO } from '../data/seedData';

interface QuickAddSheetProps {
  isOpen: boolean;
  initialMode: 'lead' | 'booking';
  defaultAutoReminder: boolean;
  onClose: () => void;
  onSaveLeadAndOptionalBooking: (payload: {
    lead: Omit<Lead, 'id' | 'createdAt'>;
    booking?: Omit<Appointment, 'id' | 'leadId'>;
  }) => void;
}

const SLOT_OPTIONS = ['09:30 AM', '11:00 AM', '12:30 PM', '04:00 PM', '05:30 PM', '07:00 PM'];

export const QuickAddSheet: React.FC<QuickAddSheetProps> = ({
  isOpen,
  initialMode,
  defaultAutoReminder,
  onClose,
  onSaveLeadAndOptionalBooking,
}) => {
  const [mode, setMode] = useState<'lead' | 'booking'>(initialMode);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [service, setService] = useState('');
  const [stage, setStage] = useState<PipelineStage>(
    initialMode === 'booking' ? 'Demo/Slot Booked' : 'New Inquiry'
  );
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getLocalDateISO(0));
  const [timeSlot, setTimeSlot] = useState('11:00 AM');
  const [autoReminder2h, setAutoReminder2h] = useState(defaultAutoReminder);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !service.trim()) return;

    onSaveLeadAndOptionalBooking({
      lead: {
        name: name.trim(),
        phone: phone.trim(),
        service: service.trim(),
        stage: mode === 'booking' ? 'Demo/Slot Booked' : stage,
        notes: notes.trim() || undefined,
      },
      booking:
        mode === 'booking'
          ? {
              clientName: name.trim(),
              phone: phone.trim(),
              serviceOrBatch: service.trim(),
              date,
              timeSlot,
              autoReminder2h,
              status: 'Scheduled',
              reminderSent: false,
            }
          : undefined,
    });

    setName('');
    setPhone('+91 ');
    setService('');
    setNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Add New Lead or Booking"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-xl max-h-[92vh] overflow-y-auto">
        {/* Drag handle on mobile */}
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />

        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Add New Lead / Booking</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('booking')}
              className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'booking' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Book Slot / Demo
            </button>
            <button
              type="button"
              onClick={() => setMode('lead')}
              className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'lead' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Lead Inquiry Only
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Kulkarni"
                className="w-full min-h-[46px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                WhatsApp Phone
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98204 51230"
                className="w-full min-h-[46px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#008069]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Service / Treatment / Batch
            </label>
            <input
              type="text"
              required
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g. Dental Checkup / Haircut Package / NEET Batch"
              className="w-full min-h-[46px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
            />
          </div>

          {mode === 'booking' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-h-[46px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Time Slot
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full min-h-[46px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
                  >
                    {SLOT_OPTIONS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={autoReminder2h}
                  onChange={(e) => setAutoReminder2h(e.target.checked)}
                  className="w-5 h-5 accent-[#008069] rounded"
                />
                <span>Enable Auto WhatsApp Reminder (2 hours before)</span>
              </label>
            </>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Pipeline Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as PipelineStage)}
                className="w-full min-h-[46px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
              >
                <option value="New Inquiry">New Inquiry</option>
                <option value="Demo/Slot Booked">Demo/Slot Booked</option>
                <option value="Active">Active</option>
                <option value="Fee Due">Fee Due</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Prefers morning slot, asked about EMI"
              className="w-full min-h-[46px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            {mode === 'booking' ? 'Save Contact & Book Slot' : 'Save Lead to Pipeline'}
          </button>
        </form>
      </div>
    </div>
  );
};
