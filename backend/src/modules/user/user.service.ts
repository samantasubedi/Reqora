import { NextFunction, Request, Response } from "express";
import multer, { MulterError } from "multer";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { appError } from "../../utils/appError";

export type ProfileImageKind = "avatar" | "cover";

export const PROFILE_IMAGE_MAX_BYTES: Record<ProfileImageKind, number> = {
  avatar: 5 * 1024 * 1024,
  cover: 10 * 1024 * 1024,
};

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

const EAGER_TRANSFORMATION: Record<ProfileImageKind, Record<string, string>> = {
  avatar: {
    width: "512",
    height: "512",
    crop: "limit",
    quality: "auto",
    fetch_format: "auto",
  },
  cover: {
    width: "1920",
    crop: "limit",
    quality: "auto",
    fetch_format: "auto",
  },
};

export const detectImageFormat = (
  buffer: Buffer,
): "jpeg" | "png" | "webp" | null => {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return null;
};

export const assertAllowedImage = (buffer: Buffer) => {
  if (!detectImageFormat(buffer)) {
    throw new appError(
      400,
      "INVALID_IMAGE_FORMAT",
      "only JPEG, PNG or WebP images are allowed",
    );
  }
};

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET),
  );

const configureCloudinary = () => {
  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({ secure: true });
    return;
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
};

export const uploadProfileImage = async ({
  buffer,
  userId,
  kind,
}: {
  buffer: Buffer;
  userId: string;
  kind: ProfileImageKind;
}): Promise<{ url: string; publicId: string }> => {
  if (!isCloudinaryConfigured()) {
    throw new appError(
      503,
      "IMAGE_STORAGE_NOT_CONFIGURED",
      "image uploads are not configured",
    );
  }
  configureCloudinary();

  try {
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: "image",
          folder: `reqora/users/${userId}`,
          public_id: `${kind}-${Date.now()}`,
          eager: [EAGER_TRANSFORMATION[kind]],
          eager_async: false,
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error("cloudinary upload failed"));
            return;
          }
          resolve(result);
        },
      );
      stream.end(buffer);
    });
    const derivative = result.eager?.[0];
    return {
      url: derivative?.secure_url ?? result.secure_url,
      publicId: result.public_id,
    };
  } catch (err) {
    console.error("failed to upload profile image to cloudinary", err);
    throw new appError(502, "IMAGE_UPLOAD_FAILED", "failed to upload image");
  }
};

export const destroyProfileImage = async (publicId: string | null) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  configureCloudinary();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (err) {
    console.error(`failed to delete cloudinary asset ${publicId}`, err);
  }
};

const makeImageUploadMiddleware = (kind: ProfileImageKind) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: PROFILE_IMAGE_MAX_BYTES[kind], files: 1 },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        cb(null, true);
        return;
      }
      cb(
        new appError(
          400,
          "INVALID_IMAGE_FORMAT",
          "only JPEG, PNG or WebP images are allowed",
        ),
      );
    },
  }).single(kind);

  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err) => {
      if (!err) {
        next();
        return;
      }
      if (err instanceof MulterError && err.code === "LIMIT_FILE_SIZE") {
        next(
          new appError(
            413,
            "IMAGE_TOO_LARGE",
            kind === "avatar"
              ? "avatar must be at most 5 MB"
              : "cover image must be at most 10 MB",
          ),
        );
        return;
      }
      if (err instanceof MulterError) {
        next(new appError(400, "INVALID_IMAGE", "invalid image upload"));
        return;
      }
      next(err);
    });
  };
};

export const uploadAvatarImage = makeImageUploadMiddleware("avatar");
export const uploadCoverImage = makeImageUploadMiddleware("cover");
