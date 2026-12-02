import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  Clock,
  MessageSquare,
  Plus,
  X,
} from 'lucide-react';
import type { Appointment, BusinessSettings, Lead } from '../types/crm';
import { getLocalDateISO } from '../data/seedData';
import { buildWhatsAppUrl, formatReadableDate } from '../services/crmRepository';

interface SchedulerScreenProps {
  appointments: Appointment[];
  leads: Lead[];
  settings: BusinessSettings;
  onToggleGlobalReminder: (enabled: boolean) => void;
  onToggleAppointmentReminder: (appointmentId: string) => void;
  onCompleteAppointment: (appointmentId: string) => void;
  onAddAppointment: (newApt: Omit<Appointment, 'id'>) => void;
  onWhatsAppSent: (recipientName: string) => void;
}

const TIME_SLOTS = [
  '09:30 AM',
  '11:00 AM',
  '12:30 PM',
  '02:00 PM',
  '04:00 PM',
  '05:30 PM',
  '07:00 PM',
  '08:00 PM',
];

export const SchedulerScreen: React.FC<SchedulerScreenProps> = ({
  appointments,
  leads,
  settings,
  onToggleGlobalReminder,
  onToggleAppointmentReminder,
  onCompleteAppointment,
  onAddAppointment,
  onWhatsAppSent,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateISO(0));
  const [showBookingForm, setShowBookingForm] = useState(false);

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [serviceOrBatch, setServiceOrBatch] = useState('');
  const [timeSlot, setTimeSlot] = useState('11:00 AM');
  const [autoReminder2h, setAutoReminder2h] = useState(settings.globalAutoReminder2h);

  const dateStrip = useMemo(() => {
    return Array.from({ length: 10 }, (_, idx) => {
      const iso = getLocalDateISO(idx);
      const [y, m, d] = iso.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      return {
        iso,
        weekday: dateObj.toLocaleDateString('en-IN', { weekday: 'short' }),
        dayNum: String(d).padStart(2, '0'),
        isToday: idx === 0,
      };
    });
  }, []);

  const dayAppointments = useMemo(() => {
    return appointments.filter((apt) => apt.date === selectedDate);
  }, [appointments, selectedDate]);

  const handleSelectExistingLead = (leadId: string) => {
    const found = leads.find((l) => l.id === leadId);
    if (found) {
      setClientName(found.name);
      setPhone(found.phone);
      setServiceOrBatch(found.service);
    }
  };

  const handleSubmitSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !phone.trim() || !serviceOrBatch.trim()) return;

    onAddAppointment({
      clientName: clientName.trim(),
      phone: phone.trim(),
      serviceOrBatch: serviceOrBatch.trim(),
      date: selectedDate,
      timeSlot,
      autoReminder2h,
      status: 'Scheduled',
      reminderSent: false,
    });

    setClientName('');
    setPhone('+91 ');
    setServiceOrBatch('');
    setShowBookingForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Appointment &amp; Class Scheduler
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Book clinic slots, salon sessions, or coaching batches
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setAutoReminder2h(settings.globalAutoReminder2h);
            setShowBookingForm((prev) => !prev);
          }}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {showBookingForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showBookingForm ? 'Close Form' : 'Book Slot / Batch'}</span>
        </button>
      </div>

      {/* Auto WhatsApp Reminder Switch Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#008069] flex items-center justify-center shrink-0 mt-0.5">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Auto WhatsApp Reminder (2 hours before)
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Automatically send polite slot &amp; batch reminders 2 hours prior to start time
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={settings.globalAutoReminder2h}
          aria-label="Toggle Auto WhatsApp Reminder 2 hours before"
          onClick={() => onToggleGlobalReminder(!settings.globalAutoReminder2h)}
          className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008069] ${
            settings.globalAutoReminder2h ? 'bg-[#008069]' : 'bg-slate-300'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-sm transition-transform ${
              settings.globalAutoReminder2h ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Calendar / Date Scroller */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Calendar className="w-4 h-4 text-[#008069]" />
            <span>{formatReadableDate(selectedDate)}</span>
            {selectedDate === getLocalDateISO(0) && (
              <span className="text-xs font-medium text-[#008069]">· Today</span>
            )}
          </div>
          <input
            type="date"
            aria-label="Pick custom date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="min-h-[38px] text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#008069]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {dateStrip.map((item) => {
            const isSelected = selectedDate === item.iso;
            const slotCount = appointments.filter(
              (a) => a.date === item.iso && a.status === 'Scheduled'
            ).length;
            return (
              <button
                key={item.iso}
                type="button"
                onClick={() => setSelectedDate(item.iso)}
                className={`min-w-[60px] min-h-[64px] px-3 py-2 rounded-xl flex flex-col items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#075E54] text-white'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <span
                  className={`text-[11px] font-medium ${
                    isSelected ? 'text-emerald-200' : 'text-slate-500'
                  }`}
                >
                  {item.isToday ? 'Today' : item.weekday}
                </span>
                <span className="text-base font-bold tabular-nums mt-0.5">{item.dayNum}</span>
                <span
                  className={`text-[10px] tabular-nums ${
                    isSelected ? 'text-emerald-100' : 'text-slate-400'
                  }`}
                >
                  {slotCount > 0 ? `${slotCount} slot${slotCount > 1 ? 's' : ''}` : 'Open'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Book Slot Form */}
      {showBookingForm && (
        <form
          onSubmit={handleSubmitSlot}
          className="bg-white border border-[#008069]/30 rounded-2xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              New Booking for {formatReadableDate(selectedDate)}
            </h2>
            <select
              aria-label="Quick fill from existing contact"
              defaultValue=""
              onChange={(e) => handleSelectExistingLead(e.target.value)}
              className="min-h-[38px] max-w-[180px] text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 focus:outline-none focus:border-[#008069]"
            >
              <option value="" disabled>
                Fill existing client...
              </option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Client / Student Name
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                WhatsApp Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98204 51230"
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#008069]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Service or Batch
              </label>
              <input
                type="text"
                required
                value={serviceOrBatch}
                onChange={(e) => setServiceOrBatch(e.target.value)}
                placeholder="e.g. Dental Checkup / NEET Batch"
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
              />
            </div>
          </div>

          {/* Time Slot Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Select Time Slot
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    timeSlot === slot
                      ? 'bg-[#075E54] text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoReminder2h}
                onChange={(e) => setAutoReminder2h(e.target.checked)}
                className="w-5 h-5 accent-[#008069] rounded"
              />
              <span>Auto WhatsApp Reminder (2 hours before)</span>
            </label>

            <button
              type="submit"
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      )}

      {/* Booked Appointments List */}
      <div className="space-y-3">
        {dayAppointments.length === 0 ? (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No appointments or batches scheduled for {formatReadableDate(selectedDate)}.
            </p>
            <button
              type="button"
              onClick={() => setShowBookingForm(true)}
              className="mt-3 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#008069] font-semibold text-sm transition-colors cursor-pointer"
            >
              Book a Slot
            </button>
          </div>
        ) : (
          dayAppointments.map((apt) => {
            const reminderMessage = `Namaste ${apt.clientName}, reminder for your ${apt.serviceOrBatch} at ${settings.businessName} on ${formatReadableDate(apt.date)} at ${apt.timeSlot}. Location: ${settings.address}.`;
            const isCompleted = apt.status === 'Completed';

            return (
              <div
                key={apt.id}
                className={`bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCompleted ? 'opacity-70' : ''
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="text-[#008069] flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {apt.timeSlot}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className={isCompleted ? 'text-emerald-700' : 'text-slate-600'}>
                      {apt.status}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => onToggleAppointmentReminder(apt.id)}
                      className={`underline-offset-2 hover:underline cursor-pointer ${
                        apt.autoReminder2h ? 'text-[#075E54]' : 'text-slate-400'
                      }`}
                    >
                      {apt.autoReminder2h ? '2h WA Reminder ON' : '2h WA Reminder OFF'}
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{apt.clientName}</h3>
                  <p className="text-xs text-slate-600">
                    {apt.serviceOrBatch} ·{' '}
                    <span className="font-mono tabular-nums">{apt.phone}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => onCompleteAppointment(apt.id)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Done</span>
                    </button>
                  )}

                  <a
                    href={buildWhatsAppUrl(apt.phone, reminderMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onWhatsAppSent(apt.clientName)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Send Reminder</span>
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
