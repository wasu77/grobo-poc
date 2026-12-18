"use client";

import { useActionState } from "react";
import { login } from "../actions";

const inputCls =
  "block w-full rounded-lg border border-stone-300 bg-white px-3 py-3 text-base focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={inputCls} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">Hasło</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputCls} />
      </div>
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      <button
        disabled={pending}
        className="min-h-12 w-full rounded-xl bg-emerald-800 font-medium text-white disabled:opacity-60"
      >
        {pending ? "Loguję…" : "Zaloguj"}
      </button>
    </form>
  );
}
