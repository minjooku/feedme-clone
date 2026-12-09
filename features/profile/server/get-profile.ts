import { createClient } from "@/lib/supabase/server";

import type { Profile } from "../types";

/** 로그인한 사용자 자신의 프로필. RLS가 본인 행만 돌려준다 */
export async function getMyProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, display_name, created_at, updated_at")
    .maybeSingle();
  if (error) throw error;
  return data;
}
