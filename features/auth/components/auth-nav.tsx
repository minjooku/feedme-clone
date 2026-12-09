import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

import { getCurrentUser } from "@/lib/supabase/current-user";
import { LogoutButton } from "./logout-button";

/** 공용 헤더의 로그인 상태 영역. 로그아웃 상태면 로그인 링크만, 로그인 상태면 설정 링크와 로그아웃을 보여 준다 */
export async function AuthNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link href="/auth/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        로그인
      </Link>
    );
  }

  return (
    <>
      <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        저장한 글
      </Link>
      <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        설정
      </Link>
      <LogoutButton />
    </>
  );
}
