"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthService } from "@/services/auth.service";
import { useState } from "react";
import { toast } from "sonner";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  return (
    <div className="mx-auto mt-20 w-full max-w-md rounded-xl border bg-white p-6">
      <h1 className="mb-2 text-2xl font-semibold">Reset Password</h1>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          await AuthService.resetPassword();
          toast.success("Password reset complete.");
        }}
      >
        <Input
          onChange={(event) => setPassword(event.target.value)}
          placeholder="New password"
          type="password"
          value={password}
        />
        <Button className="w-full" type="submit">
          Reset Password
        </Button>
      </form>
    </div>
  );
}
