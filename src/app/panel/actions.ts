"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import {
  checkCredentials,
  createSession,
  destroySession,
  requireOwner,
} from "@/lib/auth";
import { isStatus } from "@/lib/labels";

export async function login(_prev: string | null, form: FormData) {
  const ok = checkCredentials(
    String(form.get("email") ?? ""),
    String(form.get("password") ?? ""),
  );
  if (!ok) {
    // Proste spowolnienie prób zgadywania hasła.
    await new Promise((r) => setTimeout(r, 800));
    return "Nieprawidłowy e-mail lub hasło.";
  }
  await createSession();
  redirect("/panel");
}

export async function logout() {
  await destroySession();
  redirect("/panel/logowanie");
}

export async function updateStatus(form: FormData) {
  await requireOwner();
  const id = String(form.get("id") ?? "");
  const status = form.get("status");
  if (!/^[0-9a-f-]{36}$/.test(id) || !isStatus(status)) return;
  await db.update(orders).set({ status }).where(eq(orders.id, id));
  revalidatePath("/panel");
  revalidatePath(`/panel/zamowienia/${id}`);
}
