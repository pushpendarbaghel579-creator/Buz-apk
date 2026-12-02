import React, { useEffect, useState } from 'react';
import {
  Bot,
  CalendarDays,
  CheckCircle2,
  IndianRupee,
  LayoutDashboard,
  MessageCircle,
  Plus,
  Users,
} from 'lucide-react';
import type {
  AppTab,
  Appointment,
  BusinessSettings,
  CrmState,
  FeeRecord,
  Lead,
  PipelineStage,
} from './types/crm';
import { getLocalDateISO } from './data/seedData';
import { crmRepository } from './services/crmRepository';
import { DashboardScreen } from './components/DashboardScreen';
import { LeadsPipelineScreen } from './components/LeadsPipelineScreen';
import { SchedulerScreen } from './components/SchedulerScreen';
import { FeeTrackerScreen } from './components/FeeTrackerScreen';
import { AiSettingsScreen } from './components/AiSettingsScreen';
import { QuickAddSheet } from './components/QuickAddSheet';

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads & Clients', mobileLabel: 'Leads', icon: Users },
  { id: 'schedule', label: 'Appointments', mobileLabel: 'Schedule', icon: CalendarDays },
  { id: 'fees', label: 'Fee Tracker', mobileLabel: 'Fees', icon: IndianRupee },
  { id: 'ai-settings', label: 'AI Auto-Reply', mobileLabel: 'AI Reply', icon: Bot },
];

export default function App() {
  const [state, setState] = useState<CrmState>(() => crmRepository.loadState());
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddMode, setQuickAddMode] = useState<'lead' | 'booking'>('booking');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    crmRepository.saveState(state);
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleOpenQuickAdd = (mode: 'lead' | 'booking' = 'booking') => {
    setQuickAddMode(mode);
    setQuickAddOpen(true);
  };

  const handleWhatsAppSent = (recipientName: string) => {
    setState((prev) => ({
      ...prev,
      messagesSent: prev.messagesSent + 1,
    }));
    showToast(`WhatsApp message opened for ${recipientName}`);
  };

  const handleIncrementMessagesSent = () => {
    setState((prev) => ({
      ...prev,
      messagesSent: prev.messagesSent + 1,
    }));
  };

  const handleUpdateLeadStage = (leadId: string, newStage: PipelineStage) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((lead) =>
        lead.id === leadId ? { ...lead, stage: newStage } : lead
      ),
    }));
    showToast(`Updated stage to ${newStage}`);
  };

  const handleToggleGlobalReminder = (enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        globalAutoReminder2h: enabled,
      },
    }));
    showToast(`2h Auto WhatsApp Reminder ${enabled ? 'enabled' : 'paused'}`);
  };

  const handleToggleAppointmentReminder = (appointmentId: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === appointmentId
          ? { ...apt, autoReminder2h: !apt.autoReminder2h }
          : apt
      ),
    }));
  };

  const handleCompleteAppointment = (appointmentId: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: 'Completed' } : apt
      ),
    }));
    showToast('Appointment marked completed');
  };

  const handleAddAppointment = (newApt: Omit<Appointment, 'id'>) => {
    const id = `apt-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      appointments: [{ id, ...newApt }, ...prev.appointments],
    }));
    showToast(`Slot booked for ${newApt.clientName} at ${newApt.timeSlot}`);
  };

  const handleMarkFeePaid = (feeId: string) => {
    const today = getLocalDateISO(0);
    setState((prev) => ({
      ...prev,
      fees: prev.fees.map((fee) =>
        fee.id === feeId ? { ...fee, status: 'Paid', paidAt: today } : fee
      ),
    }));
    showToast('Payment marked as Paid');
  };

  const handleAddFee = (newFee: Omit<FeeRecord, 'id'>) => {
    const id = `fee-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      fees: [{ id, ...newFee }, ...prev.fees],
    }));
    showToast(`Fee added for ${newFee.clientName}`);
  };

  const handleUpdateSettings = (updated: Partial<BusinessSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...updated,
      },
    }));
  };

  const handleSaveLeadAndOptionalBooking = (payload: {
    lead: Omit<Lead, 'id' | 'createdAt'>;
    booking?: Omit<Appointment, 'id' | 'leadId'>;
  }) => {
    const leadId = `lead-${Date.now()}`;
    const createdLead: Lead = {
      id: leadId,
      createdAt: getLocalDateISO(0),
      ...payload.lead,
    };

    setState((prev) => ({
      ...prev,
      leads: [createdLead, ...prev.leads],
      appointments: payload.booking
        ? [{ id: `apt-${Date.now()}`, leadId, ...payload.booking }, ...prev.appointments]
        : prev.appointments,
    }));

    showToast(
      payload.booking
        ? `Booked ${payload.booking.timeSlot} for ${createdLead.name}`
        : `Added ${createdLead.name} to pipeline`
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-slate-900 flex flex-col md:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-68 bg-white border-r border-slate-200/90 shrink-0 sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-slate-100 flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#008069] text-white flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            SamparkWA
          </span>
        </div>

        <nav aria-label="Primary Sidebar Navigation" className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-[#075E54]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#008069]' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2.5">
          <div className="px-1">
            <p className="text-xs font-semibold text-slate-800 truncate">
              {state.settings.businessName}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {state.settings.category} ·{' '}
              {state.settings.aiAutoReplyEnabled ? 'AI Auto-Reply On' : 'AI Paused'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenQuickAdd('booking')}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Quick Add Lead / Slot</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Sticky Header (52px) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-[#008069] text-white flex items-center justify-center shrink-0">
            <MessageCircle className="w-4 h-4" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            SamparkWA
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleOpenQuickAdd('booking')}
          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#008069] text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New</span>
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {activeTab === 'dashboard' && (
            <DashboardScreen
              state={state}
              onOpenQuickAdd={handleOpenQuickAdd}
              onNavigate={setActiveTab}
              onWhatsAppSent={handleWhatsAppSent}
            />
          )}

          {activeTab === 'leads' && (
            <LeadsPipelineScreen
              leads={state.leads}
              settings={state.settings}
              onUpdateStage={handleUpdateLeadStage}
              onOpenQuickAdd={() => handleOpenQuickAdd('lead')}
              onWhatsAppSent={handleWhatsAppSent}
            />
          )}

          {activeTab === 'schedule' && (
            <SchedulerScreen
              appointments={state.appointments}
              leads={state.leads}
              settings={state.settings}
              onToggleGlobalReminder={handleToggleGlobalReminder}
              onToggleAppointmentReminder={handleToggleAppointmentReminder}
              onCompleteAppointment={handleCompleteAppointment}
              onAddAppointment={handleAddAppointment}
              onWhatsAppSent={handleWhatsAppSent}
            />
          )}

          {activeTab === 'fees' && (
            <FeeTrackerScreen
              fees={state.fees}
              settings={state.settings}
              onMarkPaid={handleMarkFeePaid}
              onAddFee={handleAddFee}
              onWhatsAppSent={handleWhatsAppSent}
            />
          )}

          {activeTab === 'ai-settings' && (
            <AiSettingsScreen
              settings={state.settings}
              onUpdateSettings={handleUpdateSettings}
              onIncrementMessagesSent={handleIncrementMessagesSent}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (60px) */}
      <nav
        aria-label="Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center transition-colors cursor-pointer ${
                isActive ? 'text-[#008069]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold tracking-tight mt-0.5 whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Quick Add Lead / Booking Bottom Sheet */}
      <QuickAddSheet
        key={`${quickAddMode}-${quickAddOpen}`}
        isOpen={quickAddOpen}
        initialMode={quickAddMode}
        defaultAutoReminder={state.settings.globalAutoReminder2h}
        onClose={() => setQuickAddOpen(false)}
        onSaveLeadAndOptionalBooking={handleSaveLeadAndOptionalBooking}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2 max-w-xs sm:max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
