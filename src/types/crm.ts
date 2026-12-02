export type AppTab = 'dashboard' | 'leads' | 'schedule' | 'fees' | 'ai-settings';

export type BusinessCategory = 'Clinic' | 'Salon' | 'Coaching';

export type PipelineStage = 'New Inquiry' | 'Demo/Slot Booked' | 'Active' | 'Fee Due';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  service: string;
  stage: PipelineStage;
  notes?: string;
  createdAt: string;
  lastContacted?: string;
}

export interface Appointment {
  id: string;
  leadId?: string;
  clientName: string;
  phone: string;
  serviceOrBatch: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g., "10:30 AM"
  autoReminder2h: boolean;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  reminderSent?: boolean;
}

export interface FeeRecord {
  id: string;
  leadId?: string;
  clientName: string;
  phone: string;
  planOrService: string;
  amount: number; // in INR
  dueDate: string; // YYYY-MM-DD
  status: 'Pending' | 'Paid';
  paidAt?: string;
  lastReminderSentAt?: string;
}

export interface BusinessSettings {
  businessName: string;
  category: BusinessCategory;
  workingHours: string;
  priceList: string;
  address: string;
  upiId: string;
  aiAutoReplyEnabled: boolean;
  globalAutoReminder2h: boolean;
}

export interface CrmState {
  leads: Lead[];
  appointments: Appointment[];
  fees: FeeRecord[];
  settings: BusinessSettings;
  messagesSent: number;
}
