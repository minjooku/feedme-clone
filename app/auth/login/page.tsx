import type { Metadata } from "next";

import { LoginForm } from "@/features/auth";

export const metadata: Metadata = { title: "로그인 · Feedme" };

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-sm pt-6">
      <LoginForm />
    </div>
  );
}
