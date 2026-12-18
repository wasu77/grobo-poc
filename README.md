# Grobo POC

Lista oczekujących z podglądem ceny dla usług przy grobie (znicz, sprzątanie, wiązanka) na Cmentarzu Komunalnym Północnym w Warszawie. Bez płatności. Opis w [SPEC.md](SPEC.md), zasady pracy w [CLAUDE.md](CLAUDE.md).

## Start

```bash
npm install
cp .env.example .env.local   # uzupełnij SESSION_SECRET, ADMIN_*
docker compose up -d db
npm run db:migrate
npm run dev
```

- Formularz: http://localhost:3000
- Panel właściciela: http://localhost:3000/panel (konto z `ADMIN_EMAIL` / `ADMIN_PASSWORD`)

## Struktura

- `src/config/pricing.ts`: usługi, warianty i ceny (placeholdery).
- `src/db/schema.ts` + `drizzle/`: model danych i migracje SQL (Drizzle).
- `src/app/page.tsx`, `src/components/OrderForm.tsx`: formularz zgłoszenia.
- `src/app/actions.ts`: zapis zgłoszenia, ceny liczone po stronie serwera.
- `src/app/panel/`: panel właściciela (lista z filtrem, szczegóły, zmiana statusu, eksport CSV).
- `src/lib/email.ts`, `src/lib/storage.ts`: SMTP i magazyn S3, oba wyłączone bez zmiennych środowiskowych.

## Usługi zewnętrzne

Wszystko przez zmienne środowiskowe (`.env.example`). Bez SMTP e-maile są pomijane, bez S3 pole zdjęcia jest ukryte. Produkcyjnie: Postgres, magazyn zdjęć i serwer w regionie UE. Build tworzy `output: "standalone"` pod obraz Dockera.
