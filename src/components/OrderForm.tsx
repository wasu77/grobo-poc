"use client";

import { useActionState, useState, startTransition, type FormEvent } from "react";
import { submitOrder, type OrderFormState } from "@/app/actions";
import { SERVICES, formatPrice } from "@/config/pricing";
import { compressImage } from "@/lib/compress-image";

const inputCls =
  "block w-full rounded-lg border border-stone-300 bg-white px-3 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30";
const labelCls = "mb-1 block text-sm font-medium text-stone-800";

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p className="mt-1 text-sm text-red-700" role="alert">
      {msg}
    </p>
  );
}

function Section({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 className="mb-4 flex items-center gap-3 text-lg font-semibold text-stone-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-800 text-sm text-white">
          {n}
        </span>
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}

export function OrderForm({ photosEnabled }: { photosEnabled: boolean }) {
  const [state, formAction, pending] = useActionState<OrderFormState | null, FormData>(
    submitOrder,
    null,
  );
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [addons, setAddons] = useState<Record<string, boolean>>({});
  const [dateMode, setDateMode] = useState<"asap" | "date">("asap");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const total = SERVICES.reduce((sum, s) => {
    const v = s.variants.find((v) => v.id === selected[s.id]);
    return sum + (v?.price ?? 0) + (s.addon && addons[s.id] ? s.addon.price : 0);
  }, 0);

  const errors = state && !state.ok ? state.errors : {};
  const today = new Date().toISOString().slice(0, 10);

  async function onPhotoChange(file: File | undefined) {
    setPhotoError(null);
    setPhoto(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    if (!file) return;
    setPhotoBusy(true);
    try {
      const compressed = await compressImage(file);
      setPhoto(compressed);
      setPhotoPreview(URL.createObjectURL(compressed));
    } catch {
      setPhotoError("Nie udało się wczytać zdjęcia. Spróbuj innego pliku.");
    } finally {
      setPhotoBusy(false);
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (photo) fd.set("photo", photo);
    startTransition(() => formAction(fd));
  }

  if (state?.ok) {
    return (
      <div
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-stone-900"
        role="status"
      >
        <h2 className="text-xl font-semibold">Zapisaliśmy zgłoszenie</h2>
        <p className="mt-3">
          Dziękujemy. Zgłoszenie jest na liście oczekujących. Nie pobieramy
          żadnej płatności. Skontaktujemy się z Tobą, zanim cokolwiek zrobimy.
        </p>
        <p className="mt-3">
          Szacunkowa suma: <strong>{formatPrice(state.total)}</strong>
        </p>
        {state.email && (
          <p className="mt-3 text-sm text-stone-700">
            Potwierdzenie wysłaliśmy na adres {state.email}.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 pb-28">
      <Section n={1} title="Grób">
        <div>
          <label htmlFor="deceasedName" className={labelCls}>
            Imię i nazwisko zmarłego
          </label>
          <input id="deceasedName" name="deceasedName" required autoComplete="off" className={inputCls} />
          <FieldError msg={errors.deceasedName} />
        </div>
        <div>
          <label htmlFor="burialYear" className={labelCls}>
            Rok pochówku
          </label>
          <input
            id="burialYear"
            name="burialYear"
            type="number"
            inputMode="numeric"
            min={1900}
            max={new Date().getFullYear()}
            required
            className={inputCls}
          />
          <FieldError msg={errors.burialYear} />
        </div>
        <div>
          <p className={labelCls}>
            Lokalizacja <span className="font-normal text-stone-500">(opcjonalnie)</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              ["quarter", "Kwatera"],
              ["row", "Rząd"],
              ["number", "Numer"],
            ].map(([name, label]) => (
              <div key={name}>
                <label htmlFor={name} className="mb-1 block text-xs text-stone-600">
                  {label}
                </label>
                <input id={name} name={name} className={inputCls} />
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-stone-600">
            Jeśli nie znasz lokalizacji, znajdziemy grób po nazwisku i roku
            pochówku i potwierdzimy go z Tobą.
          </p>
        </div>
        {photosEnabled && (
          <div>
            <label htmlFor="photo" className={labelCls}>
              Zdjęcie nagrobka <span className="font-normal text-stone-500">(opcjonalnie)</span>
            </label>
            <input
              id="photo"
              type="file"
              accept="image/*"
              onChange={(e) => onPhotoChange(e.target.files?.[0])}
              className="block w-full text-base text-stone-700 file:mr-3 file:rounded-lg file:border-0 file:bg-stone-100 file:px-4 file:py-3 file:text-stone-800"
            />
            {photoBusy && <p className="mt-2 text-sm text-stone-600">Przygotowuję zdjęcie…</p>}
            {photoPreview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoPreview} alt="Podgląd zdjęcia nagrobka" className="mt-3 max-h-48 rounded-lg" />
            )}
            <FieldError msg={photoError ?? errors.photo} />
          </div>
        )}
      </Section>

      <Section n={2} title="Usługa">
        {SERVICES.map((s) => (
          <div key={s.id} className="rounded-xl border border-stone-200 p-3">
            <p className="font-medium text-stone-900">{s.label}</p>
            <p className="mb-3 text-sm text-stone-600">{s.description}</p>
            <div className="grid gap-2">
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-stone-200 px-3 has-[:checked]:border-emerald-700 has-[:checked]:bg-emerald-50">
                <input
                  type="radio"
                  name={`service_${s.id}`}
                  value=""
                  checked={!selected[s.id]}
                  onChange={() => setSelected({ ...selected, [s.id]: "" })}
                  className="h-5 w-5 accent-emerald-800"
                />
                <span className="text-stone-700">Bez tej usługi</span>
              </label>
              {s.variants.map((v) => (
                <label
                  key={v.id}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-stone-200 px-3 has-[:checked]:border-emerald-700 has-[:checked]:bg-emerald-50"
                >
                  <input
                    type="radio"
                    name={`service_${s.id}`}
                    value={v.id}
                    checked={selected[s.id] === v.id}
                    onChange={() => setSelected({ ...selected, [s.id]: v.id })}
                    className="h-5 w-5 accent-emerald-800"
                  />
                  <span className="flex-1 text-stone-900">{v.label}</span>
                  <span className="tabular-nums text-stone-700">{formatPrice(v.price)}</span>
                </label>
              ))}
              {s.addon && (
                <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-stone-300 px-3 has-[:checked]:border-emerald-700 has-[:checked]:bg-emerald-50">
                  <input
                    type="checkbox"
                    name={`addon_${s.id}`}
                    checked={Boolean(addons[s.id])}
                    onChange={(e) => setAddons({ ...addons, [s.id]: e.target.checked })}
                    className="h-5 w-5 accent-emerald-800"
                  />
                  <span className="flex-1 text-stone-900">{s.addon.label}</span>
                  <span className="tabular-nums text-stone-700">+{formatPrice(s.addon.price)}</span>
                </label>
              )}
            </div>
          </div>
        ))}
        <FieldError msg={errors.services} />
        <p className="text-sm text-stone-600">
          Ceny są stałe i jawne. Do sumy nic nie dochodzi na końcu.
        </p>
      </Section>

      <Section n={3} title="Termin">
        <div className="grid gap-2">
          {(
            [
              ["asap", "Jak najszybciej"],
              ["date", "Konkretna data"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-stone-200 px-3 has-[:checked]:border-emerald-700 has-[:checked]:bg-emerald-50"
            >
              <input
                type="radio"
                name="dateMode"
                value={value}
                checked={dateMode === value}
                onChange={() => setDateMode(value)}
                className="h-5 w-5 accent-emerald-800"
              />
              {label}
            </label>
          ))}
        </div>
        {dateMode === "date" && (
          <div>
            <label htmlFor="preferredDate" className={labelCls}>
              Data
            </label>
            <input id="preferredDate" name="preferredDate" type="date" min={today} className={inputCls} />
            <FieldError msg={errors.preferredDate} />
          </div>
        )}
        <p className="text-sm text-stone-600">
          Usługę wykonujemy w godzinach otwarcia cmentarza.
        </p>
      </Section>

      <Section n={4} title="Kontakt i zgody">
        <p className="text-sm text-stone-600">Podaj e-mail lub telefon (wystarczy jedno).</p>
        <div>
          <label htmlFor="email" className={labelCls}>
            E-mail
          </label>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" className={inputCls} />
          <FieldError msg={errors.email} />
        </div>
        <div>
          <label htmlFor="phone" className={labelCls}>
            Telefon
          </label>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputCls} />
          <FieldError msg={errors.phone} />
        </div>
        <div>
          <label htmlFor="notes" className={labelCls}>
            Uwagi <span className="font-normal text-stone-500">(opcjonalnie)</span>
          </label>
          <textarea id="notes" name="notes" rows={3} className={inputCls} />
          <FieldError msg={errors.notes} />
        </div>
        <label className="flex cursor-pointer items-start gap-3 py-1">
          <input type="checkbox" name="consentContact" required className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-800" />
          <span className="text-sm text-stone-800">
            Zgadzam się na kontakt w sprawie tego zgłoszenia.{" "}
            <span className="text-stone-500">(wymagane)</span>
          </span>
        </label>
        <FieldError msg={errors.consentContact} />
        <label className="flex cursor-pointer items-start gap-3 py-1">
          <input type="checkbox" name="consentReminders" className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-800" />
          <span className="text-sm text-stone-800">
            Chcę otrzymywać przypomnienia o ważnych datach, np. przed 1 listopada.{" "}
            <span className="text-stone-500">(opcjonalnie)</span>
          </span>
        </label>
        <p className="text-xs text-stone-500">
          Administratorem danych jest właściciel serwisu. Dane przechowujemy w
          UE i używamy ich tylko do obsługi zgłoszenia.
        </p>
      </Section>

      {state && !state.ok && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
          {state.message ?? "Popraw zaznaczone pola."}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="flex-1">
            <p className="text-xs text-stone-600">Suma</p>
            <p className="text-lg font-semibold tabular-nums text-stone-900" aria-live="polite">
              {formatPrice(total)}
            </p>
          </div>
          <button
            type="submit"
            disabled={pending || photoBusy}
            className="min-h-12 rounded-xl bg-emerald-800 px-5 font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
          >
            {pending ? "Zapisuję…" : "Zapisz się na listę"}
          </button>
        </div>
      </div>
    </form>
  );
}
