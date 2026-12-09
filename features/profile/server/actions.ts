"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/supabase/current-user";
import { createClient } from "@/lib/supabase/server";

export type UpdateDisplayNameState = { status: "idle" | "success" | "error"; message?: string };

/** 표시 이름만 고친다. 사용자는 서버에서 다시 확인하고, 행 범위는 RLS가 한 번 더 막는다 */
export async function updateDisplayName(
  _prev: UpdateDisplayNameState,
  formData: FormData,
): Promise<UpdateDisplayNameState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "로그인이 필요해요" };

  const raw = formData.get("display_name");
  const displayName = typeof raw === "string" ? raw.trim() : "";

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName || null })
    .eq("id", user.id);
  if (error) return { status: "error", message: "저장하지 못했어요" };

  revalidatePath("/settings");
  return { status: "success", message: "저장했어요" };
}
