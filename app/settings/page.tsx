import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/supabase/current-user";
import { ProfileForm } from "@/features/profile";
import { getMyProfile } from "@/features/profile/server";

export const metadata: Metadata = { title: "설정 · Feedme" };

export default async function SettingsPage() {
  // proxy가 먼저 막지만, 권한 판단은 서버에서 검증한 사용자로 다시 한다
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/settings");

  const profile = await getMyProfile();
  if (!profile) throw new Error("프로필을 찾지 못했어요");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <h2 className="font-heading text-lg font-semibold">설정</h2>
      <ProfileForm profile={profile} />
    </div>
  );
}
