import { RequestStatus, Role } from "../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

export const findUserDetailsByEmail = async ({ email }: { email: string }) => {
  return prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      description: true,
      avatarUrl: true,
      coverUrl: true,
      companyId: true,
      departmentId: true,
      department: { select: { id: true, name: true } },
      joinedAt: true,
      createdAt: true,
      company: { select: { companyName: true, email: true, address: true } },
    },
  });
};
// Scoped to one company so activity from a previous company is not counted.
export const getUserStats = async ({
  userId,
  companyId,
}: {
  userId: string;
  companyId: string;
}) => {
  const [
    assignedItems,
    requestCountsByStatus,
    reviewedRequests,
    addedResources,
  ] = await Promise.all([
    prisma.resourceItem.count({
      where: { acquiredById: userId, resource: { companyId } },
    }),
    prisma.request.groupBy({
      by: ["status"],
      _count: true,
      where: { requestedById: userId, companyId },
    }),
    prisma.request.count({ where: { reviewedById: userId, companyId } }),
    prisma.resource.count({ where: { createdById: userId, companyId } }),
  ]);

  const countByStatus = (status: RequestStatus) =>
    requestCountsByStatus.find((entry) => entry.status === status)?._count ?? 0;

  return {
    assignedItems,
    totalRequests: requestCountsByStatus.reduce(
      (total, entry) => total + entry._count,
      0,
    ),
    pendingRequests: countByStatus(RequestStatus.pending),
    approvedRequests: countByStatus(RequestStatus.approved),
    reviewedRequests,
    addedResources,
  };
};
export const findUsersByCompanyId = async ({
  companyId,
  skip,
  take,
  search,
  userRole,
  userDepartmentSearch,
}: {
  companyId: string;
  skip: number;
  take: number;
  search?: string;
  userRole?: Role;
  userDepartmentSearch?: string;
}) => {
  return prisma.user.findMany({
    where: {
      companyId,
      role: userRole ?? undefined,
      username: search ? { contains: search } : undefined,
      department: userDepartmentSearch
        ? {
            is: { name: { contains: userDepartmentSearch } },
          }
        : undefined,
    },
    select: {
      id: true,
      username: true,
      email: true,
      description: true,
      role: true,
      department: true,
      createdRequests: { include: { resource: true } },
      reviewedRequests: { include: { resource: true } },
    },

    skip,
    take,
  });
};
export const countUsersByCompanyId = async ({
  companyId,
  search,
  userRole,
  userDepartmentSearch,
}: {
  companyId: string;
  search?: string;
  userRole?: Role;
  userDepartmentSearch?: string;
}) => {
  return prisma.user.count({
    where: {
      companyId,
      role: userRole ?? undefined,
      username: search ? { contains: search } : undefined,
      department: userDepartmentSearch
        ? {
            is: { name: { contains: userDepartmentSearch } },
          }
        : undefined,
    },
  });
};
export const findUserById = async ({ id }: { id: string }) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      email: true,
      description: true,
      companyId: true,
      role: true,
      department: true,
      company: true,
      resourceItems: { include: { resource: true } },
      addedResources: { include: { department: true } },
      createdRequests: {
        include: {
          resource: true,
          reviewedBy: { select: { username: true } },
        },
      },
      reviewedRequests: {
        include: {
          resource: true,
          requestedBy: { select: { username: true } },
        },
      },
    },
  });
};

export const findUserByUsernameExcludingId = async ({
  username,
  excludeId,
}: {
  username: string;
  excludeId: string;
}) => {
  return prisma.user.findFirst({
    where: { username, id: { not: excludeId } },
    select: { id: true },
  });
};

export const findUserByEmailExcludingId = async ({
  email,
  excludeId,
}: {
  email: string;
  excludeId: string;
}) => {
  return prisma.user.findFirst({
    where: { email, id: { not: excludeId } },
    select: { id: true },
  });
};

export const updateUserProfile = async ({
  id,
  data,
}: {
  id: string;
  data: { username?: string; email?: string; description?: string };
}) => {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      username: true,
      email: true,
      description: true,
      role: true,
      department: { select: { id: true, name: true } },
      company: { select: { companyName: true } },
    },
  });
};

export const findUserImagesById = async ({ id }: { id: string }) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      avatarUrl: true,
      avatarPublicId: true,
      coverUrl: true,
      coverPublicId: true,
    },
  });
};

export const updateUserAvatar = async ({
  id,
  avatarUrl,
  avatarPublicId,
}: {
  id: string;
  avatarUrl: string;
  avatarPublicId: string;
}) => {
  return prisma.user.update({
    where: { id },
    data: { avatarUrl, avatarPublicId },
    select: { avatarUrl: true },
  });
};

export const clearUserAvatar = async ({ id }: { id: string }) => {
  return prisma.user.update({
    where: { id },
    data: { avatarUrl: null, avatarPublicId: null },
    select: { avatarUrl: true },
  });
};

export const updateUserCover = async ({
  id,
  coverUrl,
  coverPublicId,
}: {
  id: string;
  coverUrl: string;
  coverPublicId: string;
}) => {
  return prisma.user.update({
    where: { id },
    data: { coverUrl, coverPublicId },
    select: { coverUrl: true },
  });
};

export const clearUserCover = async ({ id }: { id: string }) => {
  return prisma.user.update({
    where: { id },
    data: { coverUrl: null, coverPublicId: null },
    select: { coverUrl: true },
  });
};

export const findUserPasswordById = async ({ id }: { id: string }) => {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, passwordHash: true },
  });
};

export const findUserAccountById = async ({ id }: { id: string }) => {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, username: true, email: true, description: true },
  });
};

export const updateUserPassword = async ({
  id,
  passwordHash,
}: {
  id: string;
  passwordHash: string;
}) => {
  return prisma.user.update({
    where: { id },
    data: { passwordHash },
    select: { id: true },
  });
};
