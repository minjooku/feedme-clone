import type { Metadata } from "next";

import { LoginForm } from "@/features/auth";

export const metadata: Metadata = { title: "로그인 · Feedme" };

export default async function LoginPage({ searchParams }: PageProps<"/auth/login">) {
  const { reason } = await searchParams;
  const notice = reason === "save" ? "로그인하면 보던 글을 다시 변환해서 내 글에 저장해요." : undefined;

  return (
    <div className="mx-auto w-full max-w-sm pt-6">
      <LoginForm notice={notice} />
    </div>
  );
}
