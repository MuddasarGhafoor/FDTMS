// lib/auth.js
import { cookies } from "next/headers";

export async function getCurrentUser() {
  const cookieStore = cookies();
  const session = cookieStore.get("session")?.value;

  if (!session) return null;

  try {
    return JSON.parse(session);
  } catch {
    return null;
  }
}