"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function LoginPage() {
  const setSession = useAuthStore((state) => state.setSession);
  const [email, setEmail] = useState("admin@accsol.com");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const session = await AuthService.login(email, password);
      setSession(session);
      toast.success("Logged in");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-20 w-full max-w-md rounded-xl border bg-white p-6">
      <h1 className="mb-2 text-2xl font-semibold">Login</h1>
      <p className="mb-6 text-sm text-slate-600">
        Accsol admin login (seed: admin@accsol.com / admin123).
      </p>
      <form className="space-y-4" onSubmit={onSubmit}>
        <Input onChange={(e) => setEmail(e.target.value)} type="email" value={email} />
        <Input onChange={(e) => setPassword(e.target.value)} type="password" value={password} />
        <Button className="w-full" disabled={loading} type="submit">
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
