import { getCurrentUser } from "@/lib/supabase/current-user";

import { HomeConverter } from "./_components/home-converter";

export default async function Home({ searchParams }: PageProps<"/">) {
  const [{ url, save }, user] = await Promise.all([searchParams, getCurrentUser()]);
  const initialUrl = typeof url === "string" && url ? url : undefined;

  return <HomeConverter signedIn={Boolean(user)} initialUrl={initialUrl} autoSave={Boolean(initialUrl) && save === "1"} />;
}
