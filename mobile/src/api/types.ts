export type Role = 'STUDENT' | 'LECTURER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE';
export type SlotStatus = 'AVAILABLE' | 'PENDING' | 'BOOKED' | 'CLOSED';
export type AppointmentStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'CANCELLED' | 'COMPLETED';

export interface LecturerProfileSummaryDto {
  department: string;
  office: string;
  biography: string;
  contactEmail: string;
}

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
  unreadNotifications: number;
  lecturerProfile?: LecturerProfileSummaryDto | null;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: UserDto;
}

export interface LecturerDto {
  id: number;
  fullName: string;
  email: string;
  department: string;
  office: string;
  biography: string;
  contactEmail: string;
  openSlotCount: number;
}

export interface LecturerProfileDto {
  lecturerId: number;
  fullName: string;
  email: string;
  department: string;
  office: string;
  biography: string;
  contactEmail: string;
}

export interface SlotDto {
  id: number;
  lecturerId: number;
  date: string;
  startTime: string;
  endTime: string;
  startDateTime: string;
  endDateTime: string;
  durationMinutes: number;
  status: SlotStatus;
  editable: boolean;
}

export interface BatchSlotResponse {
  createdCount: number;
  skippedCount: number;
}

export interface AppointmentDto {
  id: number;
  slotId: number;
  studentId: number;
  studentName: string;
  studentEmail: string;
  lecturerId: number;
  lecturerName: string;
  lecturerDepartment: string;
  lecturerOffice: string;
  date: string;
  startTime: string;
  endTime: string;
  startDateTime: string;
  endDateTime: string;
  durationMinutes: number;
  reason: string;
  decisionNote: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationDto {
  id: number;
  appointmentId: number | null;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationListResponse {
  unreadCount: number;
  items: NotificationDto[];
}

export interface AuditLogDto {
  id: number;
  actorId: number | null;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: number | null;
  details: string;
  createdAt: string;
}

export interface StudentDashboardDto {
  totalAppointments: number;
  pendingCount: number;
  approvedCount: number;
  completedCount: number;
  declinedCount: number;
  cancelledCount: number;
  unreadNotifications: number;
  nextAppointment: AppointmentDto | null;
  upcomingAppointments: AppointmentDto[];
  featuredLecturers: LecturerDto[];
}

export interface LecturerDashboardDto {
  pendingCount: number;
  approvedCount: number;
  completedCount: number;
  openFutureSlots: number;
  unreadNotifications: number;
  profile: LecturerProfileDto;
  nextAppointment: AppointmentDto | null;
  pendingRequests: AppointmentDto[];
  todaySchedule: AppointmentDto[];
}

export interface AdminDashboardDto {
  totalUsers: number;
  studentCount: number;
  lecturerCount: number;
  adminCount: number;
  activeUsers: number;
  inactiveUsers: number;
  totalAppointments: number;
  pendingAppointments: number;
  approvedAppointments: number;
  completedAppointments: number;
  declinedAppointments: number;
  cancelledAppointments: number;
  allowSelfRegistration: boolean;
  recentAuditLogs: AuditLogDto[];
}

export interface SystemSettingsDto {
  allowSelfRegistration: boolean;
}
