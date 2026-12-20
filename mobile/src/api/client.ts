import { Platform } from 'react-native';
import {
  AdminDashboardDto,
  AppointmentDto,
  AppointmentStatus,
  AuditLogDto,
  AuthResponse,
  BatchSlotResponse,
  LecturerDashboardDto,
  LecturerDto,
  LecturerProfileDto,
  NotificationDto,
  NotificationListResponse,
  Role,
  SlotDto,
  SlotStatus,
  StudentDashboardDto,
  SystemSettingsDto,
  UserDto,
  UserStatus,
} from './types';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getDefaultApiBaseUrl(): string {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8080';
  }
  return 'http://localhost:8080';
}

let currentBaseUrl = getDefaultApiBaseUrl();
let currentToken: string | null = null;

export function configureApi(baseUrl: string, token: string | null) {
  currentBaseUrl = baseUrl.replace(/\/+$/, '');
  currentToken = token;
}

export function getApiBaseUrl(): string {
  return currentBaseUrl;
}

async function request<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined | null>;
  } = {}
): Promise<T> {
  const params = new URLSearchParams();
  if (options.query) {
    Object.entries(options.query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).length > 0) {
        params.append(k, String(v));
      }
    });
  }
  const qs = params.toString();
  const url = `${currentBaseUrl}${path}${qs ? `?${qs}` : ''}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (currentToken) {
    headers.Authorization = `Bearer ${currentToken}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      `Could not reach CampusBook server at ${currentBaseUrl}. Make sure the Spring Boot backend is running.`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let parsed: any = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { message: text };
    }
  }

  if (!response.ok) {
    const message = parsed?.message || `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message, parsed?.fieldErrors);
  }

  return parsed as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } }),

  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: 'STUDENT' | 'LECTURER';
    department?: string;
    office?: string;
  }) => request<AuthResponse>('/api/auth/register', { method: 'POST', body: payload }),

  me: () => request<UserDto>('/api/auth/me'),

  // Lecturers & public slots
  listLecturers: (q?: string, department?: string) =>
    request<LecturerDto[]>('/api/lecturers', { query: { q, department } }),

  listDepartments: () => request<string[]>('/api/lecturers/departments'),

  getLecturer: (id: number) => request<LecturerDto>(`/api/lecturers/${id}`),

  getLecturerOpenSlots: (lecturerId: number, from?: string, to?: string) =>
    request<SlotDto[]>(`/api/lecturers/${lecturerId}/slots`, { query: { from, to } }),

  // Lecturer own profile & slots
  getOwnLecturerProfile: () => request<LecturerProfileDto>('/api/lecturer/profile'),

  updateOwnLecturerProfile: (payload: {
    department: string;
    office?: string;
    biography?: string;
    contactEmail?: string;
  }) => request<LecturerProfileDto>('/api/lecturer/profile', { method: 'PUT', body: payload }),

  listOwnSlots: (includePast = false) =>
    request<SlotDto[]>('/api/lecturer/slots', { query: { includePast } }),

  createSlot: (payload: { date: string; startTime: string; endTime: string }) =>
    request<SlotDto>('/api/lecturer/slots', { method: 'POST', body: payload }),

  createBatchSlots: (payload: {
    date: string;
    startTime: string;
    endTime: string;
    durationMinutes: number;
    weeks: number;
  }) => request<BatchSlotResponse>('/api/lecturer/slots/batch', { method: 'POST', body: payload }),

  updateSlot: (
    id: number,
    payload: { date: string; startTime: string; endTime: string; status?: SlotStatus }
  ) => request<SlotDto>(`/api/lecturer/slots/${id}`, { method: 'PUT', body: payload }),

  deleteSlot: (id: number) => request<void>(`/api/lecturer/slots/${id}`, { method: 'DELETE' }),

  // Appointments
  listAppointments: (status?: AppointmentStatus) =>
    request<AppointmentDto[]>('/api/appointments', { query: { status } }),

  getAppointment: (id: number) => request<AppointmentDto>(`/api/appointments/${id}`),

  bookAppointment: (slotId: number, reason: string) =>
    request<AppointmentDto>('/api/appointments', { method: 'POST', body: { slotId, reason } }),

  approveAppointment: (id: number, note?: string) =>
    request<AppointmentDto>(`/api/appointments/${id}/approve`, {
      method: 'POST',
      body: note ? { note } : undefined,
    }),

  declineAppointment: (id: number, note?: string) =>
    request<AppointmentDto>(`/api/appointments/${id}/decline`, {
      method: 'POST',
      body: note ? { note } : undefined,
    }),

  completeAppointment: (id: number, note?: string) =>
    request<AppointmentDto>(`/api/appointments/${id}/complete`, {
      method: 'POST',
      body: note ? { note } : undefined,
    }),

  cancelAppointment: (id: number, note?: string) =>
    request<AppointmentDto>(`/api/appointments/${id}/cancel`, {
      method: 'POST',
      body: note ? { note } : undefined,
    }),

  // Notifications
  listNotifications: () => request<NotificationListResponse>('/api/notifications'),

  markNotificationRead: (id: number) =>
    request<NotificationDto>(`/api/notifications/${id}/read`, { method: 'POST' }),

  markAllNotificationsRead: () =>
    request<{ updated: number }>('/api/notifications/read-all', { method: 'POST' }),

  // Dashboards
  studentDashboard: () => request<StudentDashboardDto>('/api/dashboard/student'),

  lecturerDashboard: () => request<LecturerDashboardDto>('/api/dashboard/lecturer'),

  adminDashboard: () => request<AdminDashboardDto>('/api/dashboard/admin'),

  // Admin
  adminListUsers: (q?: string, role?: Role, status?: UserStatus) =>
    request<UserDto[]>('/api/admin/users', { query: { q, role, status } }),

  adminCreateUser: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: Role;
    department?: string;
    office?: string;
  }) => request<UserDto>('/api/admin/users', { method: 'POST', body: payload }),

  adminUpdateUserStatus: (id: number, status: UserStatus) =>
    request<UserDto>(`/api/admin/users/${id}/status`, { method: 'PATCH', body: { status } }),

  adminUpdateUserRole: (id: number, role: Role, department?: string, office?: string) =>
    request<UserDto>(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: { role, department, office },
    }),

  adminListAppointments: (status?: AppointmentStatus) =>
    request<AppointmentDto[]>('/api/admin/appointments', { query: { status } }),

  adminListAudit: (limit = 40) =>
    request<AuditLogDto[]>('/api/admin/audit', { query: { limit } }),

  adminGetSettings: () => request<SystemSettingsDto>('/api/admin/settings'),

  adminUpdateSettings: (allowSelfRegistration: boolean) =>
    request<SystemSettingsDto>('/api/admin/settings', {
      method: 'PUT',
      body: { allowSelfRegistration },
    }),
};
