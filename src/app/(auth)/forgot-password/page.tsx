"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthService } from "@/services/auth.service";
import { useState } from "react";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  return (
    <div className="mx-auto mt-20 w-full max-w-md rounded-xl border bg-white p-6">
      <h1 className="mb-2 text-2xl font-semibold">Forgot Password</h1>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          await AuthService.requestPasswordReset(email);
          toast.success("Password reset link requested.");
        }}
      >
        <Input
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          value={email}
        />
        <Button className="w-full" type="submit">
          Send Reset Link
        </Button>
      </form>
    </div>
  );
}
