import { updateStatus } from "./actions";
import { STATUSES, STATUS_LABELS } from "@/lib/labels";
import type { OrderStatus } from "@/db/schema";

export function StatusForm({ id, status }: { id: string; status: OrderStatus }) {
  return (
    <form action={updateStatus} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        defaultValue={status}
        aria-label="Status"
        className="min-h-11 flex-1 rounded-lg border border-stone-300 bg-white px-2"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      <button className="min-h-11 rounded-lg bg-stone-800 px-4 text-sm font-medium text-white">
        Zapisz
      </button>
    </form>
  );
}
