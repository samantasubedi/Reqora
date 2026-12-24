"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { toast } from "react-toastify";
import { KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useChangePassword } from "../hooks/profileHooks";
import {
  errorClass,
  getErrorMessage,
  inputClass,
  labelClass,
} from "./formHelpers";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(1, "New password is required")
      .min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
type PasswordValues = z.infer<typeof passwordSchema>;

const PasswordCard = () => {
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (values: PasswordValues) => {
    changePassword.mutate(
      {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      },
      {
        onSuccess: (response) => {
          toast.success(response.message);
          reset();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2 text-primary">
            <KeyRound className="size-5" />
          </div>
          <div>
            <CardTitle>Password</CardTitle>
            <CardDescription>
              Use a strong password you don&apos;t use anywhere else.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <label className={labelClass} htmlFor="currentPassword">
              Current password
            </label>
            <Input
              id="currentPassword"
              type="password"
              {...register("currentPassword")}
              className={inputClass}
              autoComplete="current-password"
            />
            {errors.currentPassword?.message && (
              <p className={errorClass}>{errors.currentPassword.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className={labelClass} htmlFor="newPassword">
              New password
            </label>
            <Input
              id="newPassword"
              type="password"
              {...register("newPassword")}
              className={inputClass}
              autoComplete="new-password"
            />
            {errors.newPassword?.message && (
              <p className={errorClass}>{errors.newPassword.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className={labelClass} htmlFor="confirmPassword">
              Confirm new password
            </label>
            <Input
              id="confirmPassword"
              type="password"
              {...register("confirmPassword")}
              className={inputClass}
              autoComplete="new-password"
            />
            {errors.confirmPassword?.message && (
              <p className={errorClass}>{errors.confirmPassword.message}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="mt-6 flex justify-end border-t pt-6">
          <Button type="submit" disabled={changePassword.isPending}>
            {changePassword.isPending ? "Updating..." : "Change password"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default PasswordCard;
