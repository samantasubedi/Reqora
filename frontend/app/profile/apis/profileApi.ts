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
  coverUrl: string | null;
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

export type UpdateAvatarResponse = {
  success: boolean;
  code: string;
  message: string;
  data: { avatarUrl: string | null };
};

export type UpdateCoverResponse = {
  success: boolean;
  code: string;
  message: string;
  data: { coverUrl: string | null };
};

export const uploadAvatarApi = async (
  file: File,
): Promise<UpdateAvatarResponse> => {
  const formData = new FormData();
  formData.append("avatar", file);
  const response = await api.post(`/profile/avatar`, formData);
  return response.data;
};

export const removeAvatarApi = async (): Promise<UpdateAvatarResponse> => {
  const response = await api.delete(`/profile/avatar`);
  return response.data;
};

export const uploadCoverApi = async (
  file: File,
): Promise<UpdateCoverResponse> => {
  const formData = new FormData();
  formData.append("cover", file);
  const response = await api.post(`/profile/cover`, formData);
  return response.data;
};

export const removeCoverApi = async (): Promise<UpdateCoverResponse> => {
  const response = await api.delete(`/profile/cover`);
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
