import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listOrders } from "@/lib/orders-query";
import { STATUSES, STATUS_LABELS, isStatus, formatDateTime } from "@/lib/labels";
import { formatPrice, getService, variantLabel } from "@/config/pricing";
import { logout } from "./actions";

export default async function PanelPage({ searchParams }: PageProps<"/panel">) {
  await requireOwner();
  const sp = await searchParams;
  const status = isStatus(sp.status) ? sp.status : undefined;
  const orders = await listOrders(status);

  const tab = (s?: string) =>
    `min-h-10 whitespace-nowrap rounded-full px-4 py-2 text-sm ${
      s === status ? "bg-emerald-800 text-white" : "bg-white border border-stone-300 text-stone-800"
    }`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Zgłoszenia ({orders.length})</h1>
        <div className="flex gap-2">
          <a
            href={`/panel/eksport${status ? `?status=${status}` : ""}`}
            className="min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
          >
            Eksport CSV
          </a>
          <form action={logout}>
            <button className="min-h-10 rounded-lg px-3 py-2 text-sm text-stone-600">Wyloguj</button>
          </form>
        </div>
      </div>

      <nav className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Filtr statusu">
        <Link href="/panel" className={tab(undefined)}>Wszystkie</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/panel?status=${s}`} className={tab(s)}>
            {STATUS_LABELS[s]}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="text-stone-600">Brak zgłoszeń.</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/panel/zamowienia/${o.id}`}
                className="block rounded-xl border border-stone-200 bg-white p-4 hover:border-emerald-700"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">
                    {o.deceasedName}
                    {o.burialYear ? ` (${o.burialYear})` : ""}
                  </p>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs">
                    {STATUS_LABELS[o.status]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-700">
                  {o.items
                    .map((i) => `${getService(i.service)?.label}: ${variantLabel(i.service, i.variant)}`)
                    .join(", ")}
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  {formatDateTime(o.createdAt)} · termin: {o.preferredDate ?? "jak najszybciej"} ·{" "}
                  <span className="tabular-nums">{formatPrice(o.totalPrice)}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
