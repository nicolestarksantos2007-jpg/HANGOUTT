export type UserRole = 
  | 'lider_base' 
  | 'lider_time' 
  | 'lider_ministerio'
  | 'volunteer';

export type UserStatus = 'pending' | 'approved' | 'rejected' | 'inactive' | 'deleted';

export type ServiceStatus = 'draft' | 'submitted' | 'in_review' | 'returned' | 'approved';

export type HangoutPageKey = 
  | 'dashboard' 
  | 'services' 
  | 'schedules' // NOVA ABA: ESCALAS
  | 'volunteers' 
  | 'visitors' 
  | 'integration'
  | 'user_admin'
  // Chaves mantidas temporariamente para compatibilidade se necessário
  | 'visitor_card'
  | 'ministries' 
  | 'reports' 
  | 'approvals';

export interface UserProfile {
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  role: UserRole;
  team?: string; // 'Time 1' | 'Time 2' | 'Time 3' | 'Time 4' | 'Liderança Base'
  ministry?: string; // Ministério que lidera (para lider_ministerio)
  status: UserStatus;
  is_active: boolean;
  avatar_url?: string;
  deleted_at?: string;
  deleted_by?: string;
  deleted_by_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface Schedule {
  id: string;
  schedule_date: string; // YYYY-MM-DD
  team: string; // 'Time 1', 'Time 2', 'Time 3', 'Time 4'
  title: string;
  service_time: string;
  service_id?: string;
  volunteer_ids: string[];
  ministry_assignments: Record<string, string[]>; // Nome do ministério -> IDs dos voluntários
  notes?: string;
  status: 'draft' | 'confirmed';
  created_by?: string;
  created_by_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface BaseLeaderInfo {
  name: string;
  couple: string;
  role: 'lider_base';
  title: string;
}

export const OFFICIAL_BASE_LEADERS: BaseLeaderInfo[] = [
  { name: 'Nicole stark', couple: 'Nicole stark & Eduardo Piccini', role: 'lider_base', title: 'Líder Base' },
  { name: 'Eduardo Piccini', couple: 'Nicole stark & Eduardo Piccini', role: 'lider_base', title: 'Líder Base' },
  { name: 'josue henkc', couple: 'josue henkc & isabelle adamatti', role: 'lider_base', title: 'Líder Base' },
  { name: 'isabelle adamatti', couple: 'josue henkc & isabelle adamatti', role: 'lider_base', title: 'Líder Base' },
];

export interface Ministry {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  color_hex: string;
  volunteers_count?: number;
  leader_name?: string;
  created_at: string;
}

export interface Volunteer {
  id: string;
  full_name: string;
  name?: string; // alias para full_name
  cpf?: string;
  phone?: string;
  email?: string;
  status: 'active' | 'inactive';
  team?: string; // 'Time 1' | 'Time 2' | 'Time 3' | 'Time 4'
  ministry?: string; // Ministério principal
  ministries: string[];
  roles?: string[];
  profile_id?: string;
  times_served_month?: number;
  notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface MinistryServingData {
  count: number;
  names?: string;
}

export type MinistryBreakdown = Record<string, MinistryServingData>;

export interface Service {
  id: string;
  service_date: string;
  service_name?: string;
  service_time?: string;
  preacher_name?: string; // Nome do pregador responsável pela ministração
  members_attendance: number; // Quantidade de membros presentes
  total_visitors: number; // Quantidade de visitantes
  decisions_jesus: number; // Quantidade de decisões por Cristo
  reconciliations: number; // Reconciliações (separado)
  baptism_decisions: number; // Decisões por batismo (separado)
  volunteers_served_count: number; // Quantidade de voluntários que serviram
  volunteers_served_ids?: string[]; // IDs dos voluntários selecionados
  ministry_breakdown?: MinistryBreakdown;
  ministry_volunteers_count?: Record<string, number>; // Seção: Voluntários servindo por ministério
  serving_team?: string; // 'Time 1' | 'Time 2' | 'Time 3' | 'Time 4'
  notes?: string;
  status: ServiceStatus;
  total_attendance?: number; // Compatibilidade legada
  submitted_by?: string;
  submitted_by_name?: string;
  submitted_at?: string;
  reviewed_by?: string;
  reviewed_by_name?: string;
  reviewed_at?: string;
  return_reason?: string;
  created_at: string;
  updated_at?: string;
}

export interface ServiceParticipation {
  id: string;
  service_id: string;
  volunteer_id: string;
  volunteer_name?: string;
  ministry_id: string;
  ministry_name?: string;
  role_name: string;
  status: 'scheduled' | 'confirmed' | 'absent';
  notes?: string;
  created_at: string;
}

export interface ServiceVisitor {
  id: string;
  service_id?: string;
  full_name: string;
  age?: number;
  phone?: string;
  visit_date: string; // Data da primeira visita
  accompanied: boolean; // false = sozinho, true = acompanhado
  contact_volunteer_name?: string; // Quem recebeu ou acompanhou
  registered_by_volunteer_id?: string;
  registered_by_name?: string;
  interests?: string[];
  notes?: string;
  // Indicadores de acompanhamento (Checkboxes)
  contacted_by_integration?: boolean; // 1. Integração já entrou em contato?
  participated_igrupo?: boolean;      // 2. Já participou de um IGrupo?
  participated_outblend?: boolean;    // 3. Já participou do Outblend?
  // Arquivamento
  is_archived?: boolean;
  archived_at?: string;
  created_at: string;
}

export interface MonthlyMetricItem {
  month: string;
  monthKey: string;
  attendance: number;
  visitors: number;
  decisions_jesus: number;
  baptisms: number;
  reconciliations: number;
  volunteers_served: number;
  members: number;
}

export interface DashboardMetrics {
  totalNewPeople: number;
  totalVisitors: number;
  totalDecisionsJesus: number;
  totalReconciliations: number;
  totalBaptismDecisions: number;
  totalServicesCount: number;
  totalAttendance: number;
  totalMembersAttendance: number;
  distinctVolunteersServed: number;
  totalVolunteerParticipations: number;
  monthlyGrowth: {
    visitorsGrowthPct: number;
    attendanceGrowthPct: number;
    decisionsGrowthPct: number;
    volunteersGrowthPct: number;
  };
  monthlyData: MonthlyMetricItem[];
}

export interface SharedLink {
  id: string;
  token: string;
  type: 'service' | 'visitor_form' | 'volunteer_portal';
  resource_id?: string;
  title?: string;
  is_active: boolean;
  created_at: string;
  revoked_at?: string;
  created_by?: string;
}
