import React from 'react';
import {
  CalendarCheck,
  IndianRupee,
  MessageSquare,
  Phone,
  Plus,
  Send,
  UserPlus,
  ArrowRight,
  Clock,
  AlertCircle,
} from 'lucide-react';
import type { AppTab, CrmState } from '../types/crm';
import { getLocalDateISO } from '../data/seedData';
import { buildWhatsAppUrl, formatINR, formatReadableDate } from '../services/crmRepository';

interface DashboardScreenProps {
  state: CrmState;
  onOpenQuickAdd: (mode: 'lead' | 'booking') => void;
  onNavigate: (tab: AppTab) => void;
  onWhatsAppSent: (recipientName: string) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  state,
  onOpenQuickAdd,
  onNavigate,
  onWhatsAppSent,
}) => {
  const today = getLocalDateISO(0);

  const todaysAppointments = state.appointments.filter(
    (apt) => apt.date === today && apt.status === 'Scheduled'
  );
  const newInquiries = state.leads.filter((lead) => lead.stage === 'New Inquiry');
  const pendingFees = state.fees.filter((fee) => fee.status === 'Pending');
  const totalPendingAmount = pendingFees.reduce((sum, fee) => sum + fee.amount, 0);

  const summaryCards = [
    {
      id: 'appointments',
      label: "Today's Appointments",
      value: String(todaysAppointments.length),
      subtext: todaysAppointments[0]
        ? `Next · ${todaysAppointments[0].timeSlot}`
        : 'No slots booked today',
      icon: CalendarCheck,
      accentClass: 'text-[#008069] bg-emerald-50',
      onClick: () => onNavigate('schedule'),
    },
    {
      id: 'inquiries',
      label: 'New Inquiries',
      value: String(newInquiries.length),
      subtext: `${state.leads.length} total contacts`,
      icon: UserPlus,
      accentClass: 'text-sky-700 bg-sky-50',
      onClick: () => onNavigate('leads'),
    },
    {
      id: 'fees',
      label: 'Pending Fees',
      value: formatINR(totalPendingAmount),
      subtext: `${pendingFees.length} due payments`,
      icon: IndianRupee,
      accentClass: 'text-amber-700 bg-amber-50',
      onClick: () => onNavigate('fees'),
    },
    {
      id: 'messages',
      label: 'Messages Sent',
      value: String(state.messagesSent),
      subtext: state.settings.aiAutoReplyEnabled ? 'AI Auto-Reply On' : 'AI Auto-Reply Off',
      icon: Send,
      accentClass: 'text-[#075E54] bg-teal-50',
      onClick: () => onNavigate('ai-settings'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Primary Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {state.settings.category} · {formatReadableDate(today)}
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            {state.settings.businessName}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onOpenQuickAdd('booking')}
          className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl bg-[#008069] hover:bg-[#075E54] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>Add New Lead / Booking</span>
        </button>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={card.onClick}
              className="text-left bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 hover:border-[#008069]/40 transition-colors flex flex-col justify-between min-h-[124px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008069]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-600 leading-snug">
                  {card.label}
                </span>
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${card.accentClass}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <div className="text-2xl sm:text-[26px] font-bold text-slate-900 tabular-nums tracking-tight">
                  {card.value}
                </div>
                <p className="text-xs text-slate-500 mt-1 truncate">{card.subtext}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Today's Agenda + Pending Fees Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Today's Appointments */}
        <section className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Today&apos;s Slots &amp; Batches</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {todaysAppointments.length} scheduled · Auto 2h reminder{' '}
                {state.settings.globalAutoReminder2h ? 'enabled' : 'paused'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="min-h-[40px] px-3 text-xs font-semibold text-[#008069] hover:text-[#075E54] flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {todaysAppointments.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="text-sm text-slate-600">No appointments booked for today yet.</p>
              <button
                type="button"
                onClick={() => onOpenQuickAdd('booking')}
                className="mt-3 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-50 text-[#008069] font-semibold text-sm hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                Book First Slot
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {todaysAppointments.slice(0, 4).map((apt) => {
                const waText = `Namaste ${apt.clientName}, gentle reminder for your ${apt.serviceOrBatch} at ${state.settings.businessName} today at ${apt.timeSlot}. Please reply if you need to reschedule.`;
                return (
                  <div
                    key={apt.id}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#008069] tabular-nums">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{apt.timeSlot}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-slate-500 truncate">
                          {apt.autoReminder2h ? '2h Reminder On' : 'Manual'}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1 truncate">
                        {apt.clientName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{apt.serviceOrBatch}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`tel:${apt.phone.replace(/\s+/g, '')}`}
                        aria-label={`Call ${apt.clientName}`}
                        className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                      <a
                        href={buildWhatsAppUrl(apt.phone, waText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onWhatsAppSent(apt.clientName)}
                        aria-label={`WhatsApp ${apt.clientName}`}
                        className="min-h-[44px] px-3.5 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Remind</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Priority Fee Reminders */}
        <section className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Priority Fee Follow-ups</h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {pendingFees.length} pending · {formatINR(totalPendingAmount)} receivable
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="min-h-[40px] px-3 text-xs font-semibold text-[#008069] hover:text-[#075E54] flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Fee tracker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingFees.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="text-sm text-slate-600">All client fees and renewals are settled.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingFees.slice(0, 4).map((fee) => {
                const isOverdue = fee.dueDate < today;
                const isDueToday = fee.dueDate === today;
                const upiReminderText = `Namaste ${fee.clientName}, polite reminder from ${state.settings.businessName}. Your fee of ${formatINR(fee.amount)} for ${fee.planOrService} is ${isOverdue ? 'due since ' + formatReadableDate(fee.dueDate) : 'due on ' + formatReadableDate(fee.dueDate)}. You can pay easily via UPI: ${state.settings.upiId}. Thank you!`;

                return (
                  <div
                    key={fee.id}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs font-medium">
                        {isOverdue ? (
                          <span className="text-red-700 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Overdue · {formatReadableDate(fee.dueDate)}
                          </span>
                        ) : isDueToday ? (
                          <span className="text-amber-700 font-semibold">
                            Due Today · {formatReadableDate(fee.dueDate)}
                          </span>
                        ) : (
                          <span className="text-slate-500">
                            Due {formatReadableDate(fee.dueDate)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1 truncate">
                        {fee.clientName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{fee.planOrService}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(fee.amount)}
                      </span>
                      <a
                        href={buildWhatsAppUrl(fee.phone, upiReminderText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onWhatsAppSent(fee.clientName)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#075E54] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>UPI Remind</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
