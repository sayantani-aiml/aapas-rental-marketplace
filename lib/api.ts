const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type BookingStatus =
  | "PENDING"
  | "APPROVED"
  | "ACTIVE"
  | "RETURNED"
  | "REJECTED"
  | "CANCELLED";

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  collegeOrArea: string;
  phone: string;
  createdAt: string;
}

export interface ApiListingOwner {
  id: number;
  name: string;
  collegeOrArea: string;
  phone?: string;
}

export interface ApiListing {
  id: number;
  ownerId: number;
  title: string;
  description: string;
  category: string;
  dailyRate: number;
  securityDeposit: number;
  area: string;
  imageUrl: string | null;
  isAvailable: boolean;
  createdAt: string;
  owner: ApiListingOwner;
}

export interface ApiBooking {
  id: number;
  listingId: number;
  borrowerId: number;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  listing: Omit<ApiListing, "owner"> & { owner?: ApiListingOwner };
  borrower?: ApiListingOwner;
}

export interface AuthResponse {
  token: string;
  user: ApiUser;
}

export interface MyBookingsResponse {
  borrowing: ApiBooking[];
  lending: ApiBooking[];
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("aapas_token");
  } catch {
    return null;
  }
}

export function setAuthSession(token: string, user: ApiUser): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("aapas_token", token);
    window.localStorage.setItem("aapas_user", JSON.stringify(user));
    window.dispatchEvent(new Event("aapas-auth-change"));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function logoutUser(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem("aapas_token");
    window.localStorage.removeItem("aapas_user");
    window.dispatchEvent(new Event("aapas-auth-change"));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

/* ---------- Auth ---------- */

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  collegeOrArea: string;
  phone: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function registerUser(
  payload: RegisterPayload
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface MessageResponse {
  message: string;
}

export async function forgotPassword(email: string): Promise<MessageResponse> {
  return apiFetch<MessageResponse>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  email: string,
  otp: string,
  newPassword: string
): Promise<MessageResponse> {
  return apiFetch<MessageResponse>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ email, otp, newPassword }),
  });
}

export async function getMe(): Promise<{ user: ApiUser }> {
  return apiFetch<{ user: ApiUser }>("/api/auth/me", {
    method: "GET",
  });
}

/* ---------- Listings ---------- */

export interface ListingQuery {
  category?: string;
  area?: string;
  search?: string;
}

export interface CreateListingPayload {
  title: string;
  description: string;
  category: string;
  dailyRate: number;
  securityDeposit: number;
  area: string;
  imageUrl: string;
}

export async function getListings(
  query: ListingQuery = {}
): Promise<ApiListing[]> {
  const params = new URLSearchParams();
  if (query.category) params.set("category", query.category);
  if (query.area) params.set("area", query.area);
  if (query.search) params.set("search", query.search);

  const qs = params.toString();
  return apiFetch<ApiListing[]>(qs ? `/api/listings?${qs}` : "/api/listings", {
    method: "GET",
  });
}

export async function getListingById(id: number | string): Promise<ApiListing> {
  return apiFetch<ApiListing>(`/api/listings/${id}`, {
    method: "GET",
  });
}

export async function createListing(
  payload: CreateListingPayload
): Promise<ApiListing> {
  return apiFetch<ApiListing>("/api/listings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/* ---------- Bookings ---------- */

export interface CreateBookingPayload {
  listingId: number;
  startDate: string;
  endDate: string;
}

export async function createBooking(
  payload: CreateBookingPayload
): Promise<ApiBooking> {
  return apiFetch<ApiBooking>("/api/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateBookingStatus(
  id: number | string,
  status: BookingStatus
): Promise<ApiBooking> {
  return apiFetch<ApiBooking>(`/api/bookings/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function getMyBookings(): Promise<MyBookingsResponse> {
  return apiFetch<MyBookingsResponse>("/api/bookings/mine", {
    method: "GET",
  });
}
