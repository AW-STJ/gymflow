"use server";

import { signOut } from "@/lib/auth";

export async function googleSignOut() {
  await signOut({ redirectTo: "/login" });
}
