import { api } from "@/lib/apiClient";

export type ProfileStats = {
  assignedItems: number;
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  reviewedRequests: number;
  addedResources: number;
};

export type Profile = {
  success: boolean;
  code: string;
  message: string;
  id: string;
  username: string;
  role: "admin" | "manager" | "employee" | null;
  email: string;
  companyId: string | null;
  // Left out of the response when the user is not in a company.
  companyName?: string;
  address?: string;
  companyEmail?: string;
  description: string | null;
  departmentId: string | null;
  departmentName: string | null;
  joinedAt: string | null;
  createdAt: string;
  avatarUrl: string | null;
  stats: ProfileStats | null;
};

export type UpdateProfileResponse = {
  success: boolean;
  code: string;
  message: string;
  requiresRelogin: boolean;
  data: {
    id: string;
    username: string;
    email: string;
    description: string | null;
  };
};

export const fetchProfileApi = async (): Promise<Profile> => {
  const response = await api.get(`/profile`);
  return response.data;
};

export const updateProfileApi = async (data: {
  username?: string;
  email?: string;
  description?: string;
}): Promise<UpdateProfileResponse> => {
  const response = await api.patch(`/profile`, data);
  return response.data;
};

export const changePasswordApi = async (data: {
  currentPassword: string;
  newPassword: string;
}) => {
  const response = await api.patch(`/profile/password`, data);
  return response.data as {
    success: boolean;
    code: string;
    message: string;
  };
};
