import type { Metadata } from "next";

import { SignUpForm } from "@/features/auth";

export const metadata: Metadata = { title: "회원가입 · Feedme" };

export default function SignUpPage() {
  return (
    <div className="mx-auto w-full max-w-sm pt-6">
      <SignUpForm />
    </div>
  );
}
