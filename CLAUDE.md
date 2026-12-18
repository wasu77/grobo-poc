# CLAUDE.md

## Projekt

POC serwisu opieki nad grobami (znicze, sprzątanie, wiązanki) dla Cmentarza Komunalnego Północnego w Warszawie. Pełny opis w `SPEC.md`. Czytaj go przed każdą większą zmianą.

## Stack

Next.js (App Router, TypeScript), Postgres, Prisma lub Drizzle, Tailwind. E-maile przez Resend lub SMTP. Zdjęcia w magazynie zgodnym z S3 (region UE).

## Zasady

- Mobile-first: każdy widok sprawdzaj najpierw na wąskim ekranie.
- Interfejs i teksty po polsku. Ton spokojny i konkretny.
- Prosto i bez nadmiarowych abstrakcji. To POC.
- Migracje bazy trzymamy w repo. Sekrety tylko w zmiennych środowiskowych, nigdy w kodzie.
- Dane klientów i zdjęcia to dane osobowe: region UE, bez logowania ich do konsoli i do narzędzi zewnętrznych.

## Czego NIE robić

- Nie dodawać płatności. POC to lista oczekujących, bez przyjmowania płatnych zleceń.
- Nie scrapować wyszukiwarki ZCK (cmentarzekomunalne.com.pl) ani nie pobierać jej bazy.
- Nie zaznaczać domyślnie zgód marketingowych.
- Nie dodawać retuszu ani edycji zdjęć grobów.

## Komendy

- Instalacja: `npm install`
- Baza lokalnie: `docker compose up -d db`
- Migracje: `npm run db:migrate` (nowa migracja po zmianie `src/db/schema.ts`: `npm run db:generate`)
- Dev: `npm run dev` (http://localhost:3000, panel: /panel)
- Sprawdzenie: `npm run typecheck && npm run lint && npm run build`
- Ceny: tylko w `src/config/pricing.ts`

## Zadania

Lista zadań w `TASKS.md`. Przed zmianą zakresu zapytaj właściciela.
