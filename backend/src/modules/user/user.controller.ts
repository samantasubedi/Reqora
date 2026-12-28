import { prisma } from "../../lib/prisma";
import { ResourceStatus, Role } from "../../generated/prisma/enums";
import { NextFunction, Request, Response } from "express";
import bcrypt from "bcrypt-ts";
import { appError } from "../../utils/appError";
import { clearAuthCookies } from "../../utils/setCookie";
import {
  countUsersByCompanyId,
  findUserById,
  findUserDetailsByEmail,
  findUsersByCompanyId,
  findUserByUsernameExcludingId,
  findUserByEmailExcludingId,
  updateUserProfile,
  findUserPasswordById,
  findUserAccountById,
  updateUserPassword,
  getUserStats,
  findUserImagesById,
  updateUserAvatar,
  clearUserAvatar,
  updateUserCover,
  clearUserCover,
} from "./user.repository";
import {
  assertAllowedImage,
  destroyProfileImage,
  uploadProfileImage,
  type ProfileImageKind,
} from "./user.service";
import { T_QueryFilters } from "../../middleware/queryMiddleware";
//Private routes, accessible by that specific user only
export const getProfileInfo = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const email = res.locals.user.email;

    const userInfo = await findUserDetailsByEmail({ email });

    if (!userInfo) {
      throw new appError(404, "USER_NOT_FOUND", "user not found");
    }
    const {
      id,
      username,
      role,
      description,
      companyId,
      departmentId,
      department,
      joinedAt,
      createdAt,
      avatarUrl,
      coverUrl,
    } = userInfo;
    const {
      companyName,
      address,
      email: companyEmail,
    } = userInfo.company || {};
    const stats = companyId
      ? await getUserStats({ userId: id, companyId })
      : null;

    return res.status(200).json({
      success: true,
      code: "PROFILE_FETCHED",
      message: "profile fetched successfully",
      id,
      username,
      role,
      email,
      companyId,
      companyName,
      address,
      companyEmail,
      description,
      departmentId,
      departmentName: department?.name ?? null,
      joinedAt,
      createdAt,
      avatarUrl,
      coverUrl,
      stats,
    });
  } catch (err) {
    next(err);
  }
};
export const editUser = (req: Request, res: Response) => {
  res.json({
    message: "this edits the existing user info like name,personal details",
  });
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals.user.id as string;
    const { username, email, description } = req.body as {
      username?: string;
      email?: string;
      description?: string;
    };

    if (
      username === undefined &&
      email === undefined &&
      description === undefined
    ) {
      throw new appError(400, "NO_FIELDS", "nothing to update");
    }

    const currentUser = await findUserAccountById({ id: userId });
    if (!currentUser) {
      throw new appError(404, "USER_NOT_FOUND", "user not found");
    }

    if (username !== undefined) {
      const duplicate = await findUserByUsernameExcludingId({
        username,
        excludeId: userId,
      });
      if (duplicate) {
        throw new appError(
          409,
          "DUPLICATE_USERNAME",
          "username is already taken",
        );
      }
    }

    if (email !== undefined) {
      const duplicate = await findUserByEmailExcludingId({
        email,
        excludeId: userId,
      });
      if (duplicate) {
        throw new appError(409, "DUPLICATE_EMAIL", "email is already in use");
      }
    }

    const data: {
      username?: string;
      email?: string;
      description?: string;
    } = {};
    if (username !== undefined) data.username = username;
    if (email !== undefined) data.email = email;
    if (description !== undefined) data.description = description;

    const updatedUser = await updateUserProfile({ id: userId, data });
    const requiresRelogin =
      (username !== undefined && username !== currentUser.username) ||
      (email !== undefined && email !== currentUser.email);
    if (requiresRelogin) {
      clearAuthCookies(res);
    }

    return res.status(200).json({
      success: true,
      code: "PROFILE_UPDATED",
      message: requiresRelogin
        ? "profile updated successfully. Please log in again."
        : "profile updated successfully",
      requiresRelogin,
      data: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals.user.id as string;
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string;
      newPassword: string;
    };

    const user = await findUserPasswordById({ id: userId });
    if (!user) {
      throw new appError(404, "USER_NOT_FOUND", "user not found");
    }

    const isCurrentPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.passwordHash,
    );
    if (!isCurrentPasswordCorrect) {
      throw new appError(
        400,
        "INVALID_PASSWORD",
        "current password is incorrect",
      );
    }

    if (currentPassword === newPassword) {
      throw new appError(
        400,
        "SAME_PASSWORD",
        "new password must be different from the current password",
      );
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await updateUserPassword({ id: userId, passwordHash });

    return res.status(200).json({
      success: true,
      code: "PASSWORD_CHANGED",
      message: "password changed successfully",
    });
  } catch (err) {
    next(err);
  }
};
const IMAGE_LABEL: Record<ProfileImageKind, string> = {
  avatar: "avatar",
  cover: "cover image",
};

const uploadProfileImageHandler =
  (kind: ProfileImageKind) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = res.locals.user.id as string;
      const file = req.file;
      if (!file) {
        throw new appError(
          400,
          "NO_FILE",
          `${IMAGE_LABEL[kind]} file is required`,
        );
      }
      assertAllowedImage(file.buffer);

      const currentImages = await findUserImagesById({ id: userId });
      if (!currentImages) {
        throw new appError(404, "USER_NOT_FOUND", "user not found");
      }

      const uploaded = await uploadProfileImage({
        buffer: file.buffer,
        userId,
        kind,
      });

      let updated;
      try {
        updated =
          kind === "avatar"
            ? await updateUserAvatar({
                id: userId,
                avatarUrl: uploaded.url,
                avatarPublicId: uploaded.publicId,
              })
            : await updateUserCover({
                id: userId,
                coverUrl: uploaded.url,
                coverPublicId: uploaded.publicId,
              });
      } catch (err) {
        await destroyProfileImage(uploaded.publicId);
        throw err;
      }

      await destroyProfileImage(
        kind === "avatar"
          ? currentImages.avatarPublicId
          : currentImages.coverPublicId,
      );

      return res.status(200).json({
        success: true,
        code: kind === "avatar" ? "AVATAR_UPDATED" : "COVER_UPDATED",
        message: `${IMAGE_LABEL[kind]} updated successfully`,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

const removeProfileImageHandler =
  (kind: ProfileImageKind) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = res.locals.user.id as string;
      const currentImages = await findUserImagesById({ id: userId });
      if (!currentImages) {
        throw new appError(404, "USER_NOT_FOUND", "user not found");
      }

      const updated =
        kind === "avatar"
          ? await clearUserAvatar({ id: userId })
          : await clearUserCover({ id: userId });

      await destroyProfileImage(
        kind === "avatar"
          ? currentImages.avatarPublicId
          : currentImages.coverPublicId,
      );

      return res.status(200).json({
        success: true,
        code: kind === "avatar" ? "AVATAR_REMOVED" : "COVER_REMOVED",
        message: `${IMAGE_LABEL[kind]} removed successfully`,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

export const uploadAvatar = uploadProfileImageHandler("avatar");
export const removeAvatar = removeProfileImageHandler("avatar");
export const uploadCover = uploadProfileImageHandler("cover");
export const removeCover = removeProfileImageHandler("cover");
//general user routes, accessible by company
export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const companyId = res.locals.user.companyId;
    const {
      take,
      pageNumber,
      search,
      userRole,
      userDepartmentSearch,
    } = res.locals.query as T_QueryFilters;
    const pageSize = take > 0 ? take : 10;
    const userFilters = {
      companyId,
      search,
      userRole: userRole as Role | undefined,
      userDepartmentSearch,
    };

    const total = await countUsersByCompanyId(userFilters);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(Math.max(pageNumber, 1), totalPages);

    const users = await findUsersByCompanyId({
      ...userFilters,
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
    });
    const countsByRole = await prisma.user.groupBy({
      by: ["role"],
      _count: true,
      where: { companyId },
    });
    return res.status(200).json({
      success: true,
      code: "USERS_RETRIVED",
      data: users,
      countsByRole,
      total,
      currentPage,
      totalPages,
      pageSize,
      message: "users retrived successfully",
    });
  } catch (err) {
    next(err);
  }
};
export const getSpecificUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id: string = String(req.params.id);
    if (!id) {
      throw new appError(400, "INVALID_ID", "invalid user id");
    }
    const userDetails = await findUserById({ id });
    return res.status(200).json({
      success: true,
      code: "USER_DETAILS_FETCHED",
      message: "user details fetched successfully",
      data: userDetails,
    });
  } catch (err) {
    next(err);
  }
};

export const updateUserByAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id: string = String(req.params.id);
    const { role, departmentId } = req.body as {
      role?: string;
      departmentId?: string;
    };
    if (!id) {
      throw new appError(400, "INVALID_ID", "invalid user id");
    }
    if (role === undefined && departmentId === undefined) {
      throw new appError(400, "NO_FIELDS", "nothing to update");
    }
    const adminCompanyId = res.locals.user.companyId;
    const targetUser = await prisma.user.findFirst({
      where: { id, companyId: adminCompanyId },
      select: { id: true, email: true, role: true },
    });
    if (!targetUser) {
      throw new appError(404, "NOT_FOUND", "user not found");
    }
    const data: { role?: Role; departmentId?: string } = {};
    if (role !== undefined) {
      if (!Object.values(Role).includes(role as Role)) {
        throw new appError(400, "INVALID_ROLE", "invalid role");
      }
      if (targetUser.email === res.locals.user.email) {
        throw new appError(
          403,
          "SELF_ROLE_CHANGE",
          "you cannot change your own role",
        );
      }
      const newRole = role as Role;
      if (targetUser.role === Role.admin && newRole !== Role.admin) {
        const adminCount = await prisma.user.count({
          where: { companyId: adminCompanyId, role: Role.admin },
        });
        if (adminCount <= 1) {
          throw new appError(
            400,
            "LAST_ADMIN",
            "at least one admin must remain in the company",
          );
        }
      }
      data.role = newRole;
    }
    if (departmentId !== undefined) {
      const department = await prisma.department.findFirst({
        where: { id: departmentId, companyId: adminCompanyId },
        select: { id: true },
      });
      if (!department) {
        throw new appError(404, "NOT_FOUND", "department not found");
      }
      data.departmentId = departmentId;
    }
    const promoteToAdmin =
      data.role === Role.admin && targetUser.role !== Role.admin;

    const selectResult = { id: true, role: true, department: true };

    let updatedUser;
    if (promoteToAdmin) {
      await prisma.$transaction([
        prisma.resourceItem.updateMany({
          where: { acquiredById: id },
          data: {
            acquiredById: null,
            status: ResourceStatus.available,
          },
        }),
        prisma.user.update({ where: { id }, data, select: selectResult }),
      ]);
      updatedUser = await prisma.user.findUnique({
        where: { id },
        select: selectResult,
      });
    } else {
      updatedUser = await prisma.user.update({
        where: { id },
        data,
        select: selectResult,
      });
    }
    return res.status(200).json({
      success: true,
      code: "USER_UPDATED",
      message: "user updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id: string = String(req.params.id);
    if (!id) {
      throw new appError(400, "INVALID_ID", "invalid user id");
    }
    const adminCompanyId = res.locals.user.companyId;
    const targetUser = await prisma.user.findFirst({
      where: { id, companyId: adminCompanyId },
      select: {
        id: true,
        email: true,
        role: true,
        avatarPublicId: true,
        coverPublicId: true,
      },
    });
    if (!targetUser) {
      throw new appError(404, "NOT_FOUND", "user not found");
    }
    if (targetUser.email === res.locals.user.email) {
      throw new appError(400, "SELF_DELETE", "you cannot delete yourself");
    }
    if (targetUser.role === Role.admin) {
      const adminCount = await prisma.user.count({
        where: { companyId: adminCompanyId, role: Role.admin },
      });
      if (adminCount <= 1) {
        throw new appError(
          400,
          "LAST_ADMIN",
          "at least one admin must remain in the company",
        );
      }
    }
    await prisma.$transaction([
      prisma.request.deleteMany({
        where: { OR: [{ requestedById: id }, { reviewedById: id }] },
      }),
      prisma.resourceItem.deleteMany({ where: { acquiredById: id } }),
      prisma.user.delete({ where: { id } }),
    ]);
    await destroyProfileImage(targetUser.avatarPublicId);
    await destroyProfileImage(targetUser.coverPublicId);
    return res.status(200).json({
      success: true,
      code: "USER_DELETED",
      message: "user deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

export const deleteAllusers = async (req: Request, res: Response) => {
  await prisma.request.deleteMany({});
  await prisma.joinToken.deleteMany({});
  await prisma.resource.deleteMany({});
  await prisma.company.deleteMany({});
  await prisma.user.deleteMany({});
  // await prisma.joinCode.deleteMany({});
  res.send("database has been reset");
};
