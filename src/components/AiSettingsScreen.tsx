import React, { useState } from 'react';
import {
  Bot,
  CheckCheck,
  Loader2,
  RotateCcw,
  Send,
  AlertTriangle,
} from 'lucide-react';
import type { BusinessCategory, BusinessSettings } from '../types/crm';
import { BUSINESS_PRESETS } from '../data/seedData';

interface AiSettingsScreenProps {
  settings: BusinessSettings;
  onUpdateSettings: (updated: Partial<BusinessSettings>) => void;
  onIncrementMessagesSent: () => void;
}

interface ChatMessage {
  id: string;
  role: 'customer' | 'assistant';
  text: string;
  timestamp: string;
}

const SAMPLE_PROMPTS: Record<BusinessCategory, string[]> = {
  Clinic: [
    'Fees kitni hai dental checkup ki?',
    'Kal shaam 5 baje slot milega kya?',
    'What are your Sunday timings and location?',
    'Root canal ka kitna charge hai?',
  ],
  Salon: [
    'Haircut + hair spa package kitne ka hai?',
    'Saturday ko keratin ke liye slot book karna hai',
    'Monday ko salon open rehta hai kya?',
    'Bridal package details please',
  ],
  Coaching: [
    'NEET dropper batch ki monthly fees kya hai?',
    'Kal demo class attend kar sakte hain?',
    'Sunday test timings aur address bhejo please',
    'Class 12 JEE batch available hai?',
  ],
};

function getNowTime(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const AiSettingsScreen: React.FC<AiSettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  onIncrementMessagesSent,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      text: `Namaste! Welcome to ${settings.businessName}. Ask anything about our timings, fees, or booking a slot in English, Hindi, or Hinglish.`,
      timestamp: getNowTime(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLoadPreset = (category: BusinessCategory) => {
    const preset = BUSINESS_PRESETS[category];
    onUpdateSettings({
      ...preset,
    });
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: `Namaste! Welcome to ${preset.businessName}. Ask anything about our timings, fees, or booking a slot in English, Hindi, or Hinglish.`,
        timestamp: getNowTime(),
      },
    ]);
    setErrorMsg(null);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const cleanText = (textToSend ?? inputMessage).trim();
    if (!cleanText || isLoading) return;

    setErrorMsg(null);
    const customerMsg: ChatMessage = {
      id: `cust-${Date.now()}`,
      role: 'customer',
      text: cleanText,
      timestamp: getNowTime(),
    };

    const nextHistory = [...messages, customerMsg];
    setMessages(nextHistory);
    if (!textToSend) {
      setInputMessage('');
    }

    if (!settings.aiAutoReplyEnabled) {
      setErrorMsg('24/7 AI WhatsApp Auto-Reply is currently OFF. Turn it ON above to test live AI replies.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/ai-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanText,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          settings: {
            businessName: settings.businessName,
            category: settings.category,
            workingHours: settings.workingHours,
            priceList: settings.priceList,
            address: settings.address,
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Could not generate AI reply.');
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: getNowTime(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      onIncrementMessagesSent();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI auto-reply service.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSendMessage();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            AI Auto-Reply Settings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure your business details and test the WhatsApp receptionist in English or Hinglish
          </p>
        </div>

        {/* Preset Switcher for Clinic / Salon / Coaching */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-500 mr-1 hidden sm:inline">Load sample:</span>
          {(['Clinic', 'Salon', 'Coaching'] as BusinessCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleLoadPreset(cat)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                settings.category === cat
                  ? 'bg-[#075E54] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 24/7 Toggle Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#008069] flex items-center justify-center shrink-0 mt-0.5">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              24/7 AI WhatsApp Auto-Reply
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {settings.aiAutoReplyEnabled
                ? 'Active — Replies automatically in English, Hindi, or Hinglish using your business details'
                : 'Paused — Incoming inquiries wait for manual reply'}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={settings.aiAutoReplyEnabled}
          aria-label="Toggle 24/7 AI WhatsApp Auto-Reply"
          onClick={() => onUpdateSettings({ aiAutoReplyEnabled: !settings.aiAutoReplyEnabled })}
          className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008069] ${
            settings.aiAutoReplyEnabled ? 'bg-[#008069]' : 'bg-slate-300'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-sm transition-transform ${
              settings.aiAutoReplyEnabled ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* 2-Column Layout on Desktop: Form Left, Live Simulator Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Business Details Form */}
        <section className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Business Knowledge Profile</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Business Name
              </label>
              <input
                type="text"
                value={settings.businessName}
                onChange={(e) => onUpdateSettings({ businessName: e.target.value })}
                placeholder="e.g. Arogya Dental Clinic"
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={settings.category}
                onChange={(e) =>
                  onUpdateSettings({ category: e.target.value as BusinessCategory })
                }
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
              >
                <option value="Clinic">Clinic</option>
                <option value="Salon">Salon</option>
                <option value="Coaching">Coaching Center</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Working Hours
            </label>
            <input
              type="text"
              value={settings.workingHours}
              onChange={(e) => onUpdateSettings({ workingHours: e.target.value })}
              placeholder="Mon–Sat: 9:30 AM – 8:00 PM"
              className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Location / Address
              </label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => onUpdateSettings({ address: e.target.value })}
                placeholder="Shop 14, Indiranagar, Bengaluru"
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#008069]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Business UPI ID (for Fee Reminders)
              </label>
              <input
                type="text"
                value={settings.upiId}
                onChange={(e) => onUpdateSettings({ upiId: e.target.value })}
                placeholder="clinicname@okicici"
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#008069]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Price / Fee List (AI uses only these rates)
            </label>
            <textarea
              rows={5}
              value={settings.priceList}
              onChange={(e) => onUpdateSettings({ priceList: e.target.value })}
              placeholder="Dental Checkup: ₹500&#10;Root Canal: ₹4,500"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed focus:outline-none focus:border-[#008069]"
            />
          </div>
        </section>

        {/* Live Chat Simulator Box */}
        <section className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col">
          {/* WhatsApp Header */}
          <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{settings.businessName}</p>
              <p className="text-[11px] text-emerald-100 truncate">
                WhatsApp Auto-Reply Simulator ·{' '}
                {settings.aiAutoReplyEnabled ? 'Active' : 'Paused'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMessages([
                  {
                    id: `reset-${Date.now()}`,
                    role: 'assistant',
                    text: `Namaste! Welcome to ${settings.businessName}. Ask anything about our timings, fees, or booking a slot in English, Hindi, or Hinglish.`,
                    timestamp: getNowTime(),
                  },
                ]);
                setErrorMsg(null);
              }}
              aria-label="Reset chat simulation"
              className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Thread */}
          <div className="wa-chat-bg p-4 space-y-3 min-h-[290px] max-h-[380px] overflow-y-auto">
            {messages.map((msg) => {
              const isCustomer = msg.role === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                      isCustomer
                        ? 'bg-[#D9FDD3] text-slate-900 rounded-tr-sm'
                        : 'bg-white text-slate-900 rounded-tl-sm'
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-500 tabular-nums">
                      <span>{msg.timestamp}</span>
                      {isCustomer && <CheckCheck className="w-3.5 h-3.5 text-sky-600" />}
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2 shadow-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#008069]" />
                  <span>Typing reply...</span>
                </div>
              </div>
            )}
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="px-4 py-2.5 bg-red-50 border-t border-red-100 flex items-start gap-2 text-xs text-red-700">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Test Prompts */}
          <div className="px-3 py-2.5 bg-slate-50 border-t border-slate-100">
            <p className="text-[11px] font-medium text-slate-500 mb-1.5">
              Tap a customer question to test (English / Hinglish):
            </p>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {SAMPLE_PROMPTS[settings.category].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void handleSendMessage(prompt)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#008069] text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type a message in English, Hindi or Hinglish..."
              className="flex-1 min-h-[46px] px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#008069]"
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              aria-label="Send test message"
              className="min-h-[46px] min-w-[46px] px-4 rounded-xl bg-[#008069] hover:bg-[#075E54] disabled:bg-slate-300 text-white font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
