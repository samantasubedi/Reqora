import { Response } from "express";
const isProduction = process.env.NODE_ENV === "production";
const COOKIE_DOMAIN = process.env.COOKIE_DOMAIN;
export const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as "lax",
  ...(COOKIE_DOMAIN ? { domain: COOKIE_DOMAIN } : {}),
};
export const setCookie = (
  res: Response,
  accessToken: string,
  refreshToken: string,
) => {
  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 15 * 24 * 60 * 60 * 1000,
  });
};
export const clearAuthCookies = (res: Response) => {
  res.clearCookie("accessToken", { ...cookieOptions });
  res.clearCookie("refreshToken", { ...cookieOptions });
};
