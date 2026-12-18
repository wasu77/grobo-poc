import { connection } from "next/server";
import { OrderForm } from "@/components/OrderForm";
import { isStorageEnabled } from "@/lib/storage";

export default async function Home() {
  await connection(); // konfiguracja zdjęć czytana przy żądaniu, nie przy buildzie
  return (
    <main className="mx-auto max-w-xl px-4 pt-6 sm:pt-10">
      <header className="mb-6">
        <p className="text-sm font-semibold tracking-wide text-emerald-800">GROBO</p>
        <h1 className="mt-1 text-2xl font-semibold leading-tight sm:text-3xl">
          Opieka nad grobem na Cmentarzu Północnym
        </h1>
        <p className="mt-3 text-stone-700">
          Zapalimy znicz, posprzątamy grób albo położymy wiązankę na Cmentarzu
          Komunalnym Północnym w Warszawie, gdy nie możesz przyjść sam.
        </p>
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Na razie zbieramy zgłoszenia na listę oczekujących. Niczego nie
          płacisz. Skontaktujemy się, zanim cokolwiek zrobimy.
        </p>
      </header>
      <OrderForm photosEnabled={isStorageEnabled()} />
    </main>
  );
}
