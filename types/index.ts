export interface DesignWork {
  id: string;
  title: string;
  client_name: string;
  category: 'Logo' | 'Poster' | 'Banner' | 'Social Media' | 'Other';
  rate: number;
  cost: number;
  profit: number;
  invoice_number: string;
  payment_status: 'Pending' | 'Paid' | 'Partial';
  start_date: string;
  delivery_date: string;
  reminder_time: string;
  status: 'Pending' | 'In Progress' | 'Done';
  description: string;
  created_at: string;
  updated_at: string;
}

export interface PersonalTask {
  id: string;
  title: string;
  type: 'Grocery' | 'Function' | 'Personal' | 'System' | 'Other';
  date: string;
  reminder_time: string;
  status: 'Pending' | 'Done';
  is_recurring: boolean;
  recurring_type: 'Daily' | 'Weekly' | 'Monthly' | 'Yearly' | '';
  created_at: string;
  updated_at: string;
}

export interface DesignArchive {
  id: string;
  work_id: string;
  title: string;
  client_name: string;
  preview_image_url: string;
  final_file_url: string;
  file_type: string;
  version: string;
  created_at: string;
}

export interface Invoice {
  id: string;
  work_id: string;
  invoice_number: string;
  client_name: string;
  title: string;
  rate: number;
  payment_status: 'Pending' | 'Paid' | 'Partial';
  delivery_date: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  pendingWork: number;
  overdueTasks: number;
  thisMonthEarnings: number;
  unpaidAmount: number;
  upcomingWork: DesignWork[];
  todaysTasks: PersonalTask[];
  paymentStatusData: { name: string; value: number }[];
  weeklyEarnings: { week: string; earnings: number; profit: number }[];
  overdueTasks_list: DesignWork[];
}
