import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  IndianRupee,
  MessageSquare,
  Plus,
  X,
} from 'lucide-react';
import type { BusinessSettings, FeeRecord } from '../types/crm';
import { getLocalDateISO } from '../data/seedData';
import { buildWhatsAppUrl, formatINR, formatReadableDate } from '../services/crmRepository';

interface FeeTrackerScreenProps {
  fees: FeeRecord[];
  settings: BusinessSettings;
  onMarkPaid: (feeId: string) => void;
  onAddFee: (fee: Omit<FeeRecord, 'id'>) => void;
  onWhatsAppSent: (recipientName: string) => void;
}

type FeeFilter = 'Pending' | 'Overdue' | 'Paid';

export const FeeTrackerScreen: React.FC<FeeTrackerScreenProps> = ({
  fees,
  settings,
  onMarkPaid,
  onAddFee,
  onWhatsAppSent,
}) => {
  const today = getLocalDateISO(0);
  const [filter, setFilter] = useState<FeeFilter>('Pending');
  const [showAddForm, setShowAddForm] = useState(false);

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [planOrService, setPlanOrService] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(today);

  const totals = useMemo(() => {
    const pendingList = fees.filter((f) => f.status === 'Pending');
    const overdueList = pendingList.filter((f) => f.dueDate < today);
    const paidList = fees.filter((f) => f.status === 'Paid');

    return {
      pendingAmount: pendingList.reduce((acc, f) => acc + f.amount, 0),
      pendingCount: pendingList.length,
      overdueCount: overdueList.length,
      paidAmount: paidList.reduce((acc, f) => acc + f.amount, 0),
      paidCount: paidList.length,
    };
  }, [fees, today]);

  const filteredFees = useMemo(() => {
    if (filter === 'Pending') {
      return fees.filter((f) => f.status === 'Pending');
    }
    if (filter === 'Overdue') {
      return fees.filter((f) => f.status === 'Pending' && f.dueDate < today);
    }
    return fees.filter((f) => f.status === 'Paid');
  }, [fees, filter, today]);

  const handleAddFeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!clientName.trim() || !phone.trim() || !planOrService.trim() || !numericAmount) return;

    onAddFee({
      clientName: clientName.trim(),
      phone: phone.trim(),
      planOrService: planOrService.trim(),
      amount: numericAmount,
      dueDate,
      status: 'Pending',
    });

    setClientName('');
    setPhone('+91 ');
    setPlanOrService('');
    setAmount('');
    setDueDate(today);
    setShowAddForm(false);
    setFilter('Pending');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Fee &amp; Renewal Tracker
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track pending dues and send one-tap UPI payment reminders on WhatsApp
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAddForm ? 'Close' : 'Add Fee Due'}</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500">Total Pending</p>
          <p className="text-lg sm:text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {formatINR(totals.pendingAmount)}
          </p>
        </div>
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500">Overdue</p>
          <p className="text-lg sm:text-2xl font-bold text-red-700 tabular-nums mt-1">
            {totals.overdueCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500">Collected</p>
          <p className="text-lg sm:text-2xl font-bold text-[#008069] tabular-nums mt-1">
            {formatINR(totals.paidAmount)}
          </p>
        </div>
      </div>

      {/* Add Fee Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddFeeSubmit}
          className="bg-white border border-[#008069]/30 rounded-2xl p-4 sm:p-5 space-y-3.5"
        >
          <h2 className="text-base font-bold text-slate-900">Record Pending Fee / Renewal</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client / Student Name"
              className="min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98..."
              className="min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#008069]"
            />
            <input
              type="text"
              required
              value={planOrService}
              onChange={(e) => setPlanOrService(e.target.value)}
              placeholder="Course / Plan / Treatment"
              className="min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
            />
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (₹)"
              className="min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm tabular-nums focus:outline-none focus:border-[#008069]"
            />
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Save Fee Record
            </button>
          </div>
        </form>
      )}

      {/* Filter Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Filter fee records"
        className="flex items-center gap-1.5"
      >
        {(
          [
            { id: 'Pending', label: `Pending (${totals.pendingCount})` },
            { id: 'Overdue', label: `Overdue (${totals.overdueCount})` },
            { id: 'Paid', label: `Paid (${totals.paidCount})` },
          ] as const
        ).map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#075E54] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Fee Cards */}
      {filteredFees.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            No {filter.toLowerCase()} fee records right now.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filteredFees.map((fee) => {
            const isPaid = fee.status === 'Paid';
            const isOverdue = !isPaid && fee.dueDate < today;
            const isDueToday = !isPaid && fee.dueDate === today;

            const politeUpiMessage = `Namaste ${fee.clientName} ji,\n\nThis is a polite payment reminder from ${settings.businessName}.\n\nService / Plan: ${fee.planOrService}\nAmount Due: ${formatINR(fee.amount)}\nDue Date: ${formatReadableDate(fee.dueDate)}\n\nYou can pay conveniently via UPI ID: ${settings.upiId}\nPlease share a screenshot once paid. Thank you!`;

            return (
              <article
                key={fee.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      {isPaid ? (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Paid · {formatReadableDate(fee.paidAt || fee.dueDate)}
                        </span>
                      ) : isOverdue ? (
                        <span className="text-red-700 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Overdue · Due {formatReadableDate(fee.dueDate)}
                        </span>
                      ) : isDueToday ? (
                        <span className="text-amber-700 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          Due Today · {formatReadableDate(fee.dueDate)}
                        </span>
                      ) : (
                        <span className="text-slate-500 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          Due {formatReadableDate(fee.dueDate)}
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-slate-900 mt-1">{fee.clientName}</h2>
                    <p className="text-xs text-slate-600 mt-0.5">{fee.planOrService}</p>
                    <p className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
                      {fee.phone}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xl font-bold text-slate-900 tabular-nums flex items-center justify-end">
                      <IndianRupee className="w-4 h-4 mr-0.5 text-slate-500" />
                      <span>{fee.amount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                {!isPaid && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={buildWhatsAppUrl(fee.phone, politeUpiMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onWhatsAppSent(fee.clientName)}
                      className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#008069] hover:bg-[#075E54] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors text-center"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span>Send UPI Payment Reminder on WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => onMarkPaid(fee.id)}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Mark Paid</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
