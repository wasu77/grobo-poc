import { isLoggedIn } from "@/lib/auth";
import { listOrders } from "@/lib/orders-query";
import { STATUS_LABELS, isStatus } from "@/lib/labels";
import { getService, variantLabel } from "@/config/pricing";

function csvCell(v: unknown) {
  let s = v == null ? "" : String(v);
  // Ochrona przed wstrzykiwaniem formuł w Excelu/Sheets.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  if (!(await isLoggedIn())) return new Response("Brak dostępu", { status: 401 });
  const status = new URL(req.url).searchParams.get("status");
  const rows = await listOrders(isStatus(status) ? status : undefined);

  const header = [
    "id", "utworzono", "status", "termin", "zmarly", "rok_pochowku",
    "kwatera", "rzad", "numer", "uslugi", "suma_zl", "email", "telefon", "uwagi",
  ];
  const lines = rows.map((o) =>
    [
      o.id,
      o.createdAt.toISOString(),
      STATUS_LABELS[o.status],
      o.preferredDate ?? "jak najszybciej",
      o.deceasedName,
      o.burialYear,
      o.quarter,
      o.row,
      o.number,
      o.items.map((i) => `${getService(i.service)?.label}: ${variantLabel(i.service, i.variant)}`).join("; "),
      (o.totalPrice / 100).toFixed(2).replace(".", ","),
      o.email,
      o.phone,
      o.notes,
    ].map(csvCell).join(";"),
  );
  // BOM + średnik: poprawne otwarcie w polskim Excelu.
  const body = "\uFEFF" + [header.join(";"), ...lines].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="grobo-zgloszenia-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
