import type { BusinessCategory, BusinessSettings, CrmState } from '../types/crm';

export function getLocalDateISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const BUSINESS_PRESETS: Record<BusinessCategory, Omit<BusinessSettings, 'aiAutoReplyEnabled' | 'globalAutoReminder2h'>> = {
  Clinic: {
    businessName: 'Arogya Dental & Skin Clinic',
    category: 'Clinic',
    workingHours: 'Mon–Sat: 9:30 AM – 8:00 PM | Sun: 10:00 AM – 2:00 PM',
    address: 'Shop 14, Ground Floor, 100ft Road, Indiranagar, Bengaluru',
    upiId: 'arogyaclinic@okicici',
    priceList: [
      'Dental Checkup & Digital X-Ray: ₹500',
      'Ultrasonic Scaling & Polishing: ₹1,200',
      'Root Canal Treatment (Single Sitting): ₹4,500',
      'Skin Consultation (Dermatologist): ₹700',
      'Braces / Aligner Assessment: Free',
    ].join('\n'),
  },
  Salon: {
    businessName: 'Zoya Luxe Hair & Beauty Studio',
    category: 'Salon',
    workingHours: 'Tue–Sun: 10:00 AM – 9:00 PM | Mon: Closed',
    address: '2nd Floor, Linking Road, Bandra West, Mumbai',
    upiId: 'zoyastudio@okhdfcbank',
    priceList: [
      'Signature Haircut & Blowdry: ₹799',
      'Haircut + L’Oréal Spa Package: ₹1,999',
      'Keratin Smoothness Treatment: ₹4,500',
      'De-Tan + Hydra Facial Combo: ₹2,400',
      'Bridal Pre-Grooming Package: ₹12,000',
    ].join('\n'),
  },
  Coaching: {
    businessName: 'Sankalp NEET & JEE Academy',
    category: 'Coaching',
    workingHours: 'Mon–Sat: 7:00 AM – 8:30 PM | Sun: Weekly Test 9:00 AM – 1:00 PM',
    address: 'Plot 22, Near Metro Pillar 48, Rajendra Nagar, New Delhi',
    upiId: 'sankalpacademy@ybl',
    priceList: [
      'Free Demo Class (Physics & Chemistry): ₹0',
      'NEET 2027 Dropper Batch (Monthly): ₹6,500',
      'Class 11–12 JEE Foundation (Quarterly): ₹16,500',
      'All-India Test Series (24 Mock Tests): ₹2,400',
      '1-on-1 Doubt Clearing Pass: ₹1,500/month',
    ].join('\n'),
  },
};

export function createInitialCrmState(): CrmState {
  const today = getLocalDateISO(0);
  const tomorrow = getLocalDateISO(1);
  const yesterday = getLocalDateISO(-1);
  const threeDaysAgo = getLocalDateISO(-3);
  const twoDaysLater = getLocalDateISO(2);

  return {
    messagesSent: 42,
    settings: {
      ...BUSINESS_PRESETS.Clinic,
      aiAutoReplyEnabled: true,
      globalAutoReminder2h: true,
    },
    leads: [
      {
        id: 'lead-1',
        name: 'Ananya Iyer',
        phone: '+91 98204 51230',
        service: 'Dental Checkup & Scaling',
        stage: 'Demo/Slot Booked',
        notes: 'Prefers evening slot after 5 PM',
        createdAt: yesterday,
        lastContacted: today,
      },
      {
        id: 'lead-2',
        name: 'Rohan Deshmukh',
        phone: '+91 97654 88321',
        service: 'NEET 2027 Dropper Batch',
        stage: 'Fee Due',
        notes: 'December monthly installment pending',
        createdAt: threeDaysAgo,
        lastContacted: yesterday,
      },
      {
        id: 'lead-3',
        name: 'Meera Kapoor',
        phone: '+91 98112 70945',
        service: 'Haircut + Keratin Package',
        stage: 'New Inquiry',
        notes: 'Asked on WhatsApp about Saturday availability',
        createdAt: today,
      },
      {
        id: 'lead-4',
        name: 'Vikram Patel',
        phone: '+91 99098 33412',
        service: 'Root Canal Treatment',
        stage: 'Active',
        notes: 'Session 2 scheduled',
        createdAt: threeDaysAgo,
        lastContacted: today,
      },
      {
        id: 'lead-5',
        name: 'Sneha Verma',
        phone: '+91 98715 62018',
        service: 'Class 12 JEE Foundation Batch',
        stage: 'Demo/Slot Booked',
        notes: 'Parent accompanying for demo class',
        createdAt: yesterday,
      },
      {
        id: 'lead-6',
        name: 'Karthik Nair',
        phone: '+91 94471 29084',
        service: 'Skin Consultation & Peeling',
        stage: 'Fee Due',
        notes: '3-session package balance pending',
        createdAt: threeDaysAgo,
      },
      {
        id: 'lead-7',
        name: 'Pooja Malhotra',
        phone: '+91 98180 44590',
        service: 'Bridal Pre-Grooming Package',
        stage: 'New Inquiry',
        notes: 'Enquired for January wedding dates',
        createdAt: today,
      },
    ],
    appointments: [
      {
        id: 'apt-1',
        leadId: 'lead-1',
        clientName: 'Ananya Iyer',
        phone: '+91 98204 51230',
        serviceOrBatch: 'Dental Checkup & Scaling',
        date: today,
        timeSlot: '11:00 AM',
        autoReminder2h: true,
        status: 'Scheduled',
        reminderSent: true,
      },
      {
        id: 'apt-2',
        leadId: 'lead-4',
        clientName: 'Vikram Patel',
        phone: '+91 99098 33412',
        serviceOrBatch: 'Root Canal Sitting 2',
        date: today,
        timeSlot: '04:00 PM',
        autoReminder2h: true,
        status: 'Scheduled',
        reminderSent: false,
      },
      {
        id: 'apt-3',
        leadId: 'lead-5',
        clientName: 'Sneha Verma',
        phone: '+91 98715 62018',
        serviceOrBatch: 'JEE Physics Demo Class',
        date: today,
        timeSlot: '05:30 PM',
        autoReminder2h: true,
        status: 'Scheduled',
        reminderSent: false,
      },
      {
        id: 'apt-4',
        leadId: 'lead-3',
        clientName: 'Meera Kapoor',
        phone: '+91 98112 70945',
        serviceOrBatch: 'Haircut + Keratin Consultation',
        date: tomorrow,
        timeSlot: '12:30 PM',
        autoReminder2h: true,
        status: 'Scheduled',
        reminderSent: false,
      },
      {
        id: 'apt-5',
        leadId: 'lead-2',
        clientName: 'Rohan Deshmukh',
        phone: '+91 97654 88321',
        serviceOrBatch: 'NEET Biology Evening Batch',
        date: twoDaysLater,
        timeSlot: '06:00 PM',
        autoReminder2h: false,
        status: 'Scheduled',
        reminderSent: false,
      },
    ],
    fees: [
      {
        id: 'fee-1',
        leadId: 'lead-2',
        clientName: 'Rohan Deshmukh',
        phone: '+91 97654 88321',
        planOrService: 'NEET 2027 Dropper Batch (Dec Fee)',
        amount: 6500,
        dueDate: threeDaysAgo,
        status: 'Pending',
      },
      {
        id: 'fee-2',
        leadId: 'lead-6',
        clientName: 'Karthik Nair',
        phone: '+91 94471 29084',
        planOrService: 'Skin Care 3-Session Balance',
        amount: 3200,
        dueDate: today,
        status: 'Pending',
      },
      {
        id: 'fee-3',
        leadId: 'lead-4',
        clientName: 'Vikram Patel',
        phone: '+91 99098 33412',
        planOrService: 'Root Canal & Crown Package',
        amount: 4500,
        dueDate: twoDaysLater,
        status: 'Pending',
      },
      {
        id: 'fee-4',
        leadId: 'lead-7',
        clientName: 'Pooja Malhotra',
        phone: '+91 98180 44590',
        planOrService: '6-Month Salon Glow Membership',
        amount: 5999,
        dueDate: yesterday,
        status: 'Pending',
      },
      {
        id: 'fee-5',
        leadId: 'lead-1',
        clientName: 'Ananya Iyer',
        phone: '+91 98204 51230',
        planOrService: 'Annual Dental Wellness Plan',
        amount: 2500,
        dueDate: threeDaysAgo,
        status: 'Paid',
        paidAt: yesterday,
      },
    ],
  };
}
