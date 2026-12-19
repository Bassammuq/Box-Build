import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import {
  LOCALE_PREFERENCE_KEY,
  resolvePreferredLocale,
} from "@/lib/locale-preference";

export default async function RootPage() {
  const jar = await cookies();
  const preferred = resolvePreferredLocale(
    jar.get(LOCALE_PREFERENCE_KEY)?.value
  );
  redirect(`/${preferred}`);
}
