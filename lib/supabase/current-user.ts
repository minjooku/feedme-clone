import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string };

/** 서버에서 검증한 현재 사용자. 로그인하지 않았으면 null */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  // getClaims는 JWT 서명을 검증하므로, 쿠키에 담긴 세션 값을 그대로 믿지 않는다
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return null;
  return { id: data.claims.sub, email: data.claims.email ?? "" };
}
