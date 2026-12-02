import React, { useMemo, useState } from 'react';
import {
  Search,
  MessageSquare,
  Phone,
  Plus,
  CheckCircle2,
  Clock,
  IndianRupee,
  Sparkles,
} from 'lucide-react';
import type { BusinessSettings, Lead, PipelineStage } from '../types/crm';
import { buildWhatsAppUrl } from '../services/crmRepository';

interface LeadsPipelineScreenProps {
  leads: Lead[];
  settings: BusinessSettings;
  onUpdateStage: (leadId: string, newStage: PipelineStage) => void;
  onOpenQuickAdd: () => void;
  onWhatsAppSent: (recipientName: string) => void;
}

const FILTER_TABS: Array<'All' | PipelineStage> = [
  'All',
  'New Inquiry',
  'Demo/Slot Booked',
  'Active',
  'Fee Due',
];

const STAGES: PipelineStage[] = ['New Inquiry', 'Demo/Slot Booked', 'Active', 'Fee Due'];

export const LeadsPipelineScreen: React.FC<LeadsPipelineScreenProps> = ({
  leads,
  settings,
  onUpdateStage,
  onOpenQuickAdd,
  onWhatsAppSent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | PipelineStage>('All');

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = { All: leads.length };
    for (const stage of STAGES) {
      counts[stage] = leads.filter((l) => l.stage === stage).length;
    }
    return counts;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesTab = activeFilter === 'All' || lead.stage === activeFilter;
      if (!matchesTab) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.service.toLowerCase().includes(q) ||
        (lead.notes || '').toLowerCase().includes(q)
      );
    });
  }, [leads, searchQuery, activeFilter]);

  const getStageIndicator = (stage: PipelineStage) => {
    switch (stage) {
      case 'New Inquiry':
        return { icon: Sparkles, colorClass: 'text-sky-700', label: 'New Inquiry' };
      case 'Demo/Slot Booked':
        return { icon: Clock, colorClass: 'text-[#008069]', label: 'Demo/Slot Booked' };
      case 'Active':
        return { icon: CheckCircle2, colorClass: 'text-emerald-700', label: 'Active' };
      case 'Fee Due':
        return { icon: IndianRupee, colorClass: 'text-amber-700', label: 'Fee Due' };
    }
  };

  const getWhatsAppPresetMessage = (lead: Lead) => {
    if (lead.stage === 'New Inquiry') {
      return `Namaste ${lead.name}! Thank you for reaching out to ${settings.businessName} regarding ${lead.service}. Would you like to book a slot or demo session? Let us know your preferred day & time.`;
    }
    if (lead.stage === 'Demo/Slot Booked') {
      return `Namaste ${lead.name}, looking forward to seeing you at ${settings.businessName} for ${lead.service}. Reply here if you need directions or timing changes.`;
    }
    if (lead.stage === 'Fee Due') {
      return `Namaste ${lead.name}, friendly reminder regarding your pending fee for ${lead.service} at ${settings.businessName}. You can pay via UPI (${settings.upiId}) or at the front desk.`;
    }
    return `Namaste ${lead.name}, hope everything is going well with your ${lead.service} at ${settings.businessName}. Let us know if you need any assistance!`;
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Leads &amp; Clients Pipeline
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {leads.length} contacts · Tap WhatsApp or Call to follow up instantly
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenQuickAdd}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Lead</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, phone, dental, haircut, NEET..."
          aria-label="Search leads and clients"
          className="w-full min-h-[48px] pl-10 pr-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#008069] focus:ring-2 focus:ring-[#008069]/15"
        />
      </div>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter contacts by pipeline stage"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
      >
        {FILTER_TABS.map((tab) => {
          const isActive = activeFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(tab)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 cursor-pointer ${
                isActive
                  ? 'bg-[#075E54] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`tabular-nums ${
                  isActive ? 'text-emerald-200' : 'text-slate-400'
                }`}
              >
                {stageCounts[tab] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Contact Cards Grid */}
      {filteredLeads.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-slate-700">No matching contacts found.</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search or add a new lead to your pipeline.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveFilter('All');
            }}
            className="mt-4 min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filteredLeads.map((lead) => {
            const stageMeta = getStageIndicator(lead.stage);
            const StageIcon = stageMeta.icon;
            const waUrl = buildWhatsAppUrl(lead.phone, getWhatsAppPresetMessage(lead));

            return (
              <article
                key={lead.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  {/* Top unboxed status metadata & inline stage switcher */}
                  <div className="flex items-center justify-between gap-2">
                    <div className={`flex items-center gap-1.5 text-xs font-semibold ${stageMeta.colorClass}`}>
                      <StageIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{stageMeta.label}</span>
                    </div>

                    <select
                      aria-label={`Change stage for ${lead.name}`}
                      value={lead.stage}
                      onChange={(e) => onUpdateStage(lead.id, e.target.value as PipelineStage)}
                      className="min-h-[36px] text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-[#008069] cursor-pointer"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          Move to: {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Name & Service */}
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{lead.name}</h2>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 mt-0.5">
                      <span className="font-mono tabular-nums text-slate-700">{lead.phone}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-medium text-slate-700">{lead.service}</span>
                    </div>
                  </div>

                  {lead.notes && (
                    <p className="text-xs text-slate-500 leading-relaxed">{lead.notes}</p>
                  )}
                </div>

                {/* One-tap Call & WhatsApp Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                  <a
                    href={`tel:${lead.phone.replace(/\s+/g, '')}`}
                    className="min-h-[46px] px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 text-slate-600" />
                    <span>Call</span>
                  </a>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onWhatsAppSent(lead.name)}
                    className="min-h-[46px] px-3 py-2.5 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
