# SPEC: POC serwisu opieki nad grobami (Cmentarz Komunalny Północny, Warszawa)

Status: szkic do dopracowania. Ceny i teksty są placeholderami.

## 1. Cel POC-u

Sprawdzić, czy ktoś chce zamówić prostą usługę przy grobie i czy przepływ zamówienia jest dla klienta jasny. POC to **zapis na listę oczekujących z podglądem ceny**. Nie przyjmuje płatności i nie realizuje płatnych zleceń (patrz sekcja 8).

## 2. Oferta (zakres pierwszej wersji)

| Usługa | Opcje | Cena |
|---|---|---|
| Znicz | mały / średni / duży (+ opcjonalnie wymiana wkładu) | TBD |
| Sprzątanie grobu | pojedynczy / podwójny / większy | TBD |
| Wiązanka | mała / średnia | TBD |

Zasady cen: jawne, stałe ceny z wyborem rozmiaru, suma przeliczana na bieżąco, bez dopłat na końcu. Ceny wyliczyć po próbnych wizytach (czas dojścia, sprzątania, zdjęć), nie z domysłów.

Poza zakresem: abonamenty, przypomnienia, inne cmentarze, wykonawcy, płatności.

## 3. Przepływ zamówienia (jedna strona, mobile-first)

1. **Grób:** imię i nazwisko zmarłego, rok pochówku, opcjonalnie kwatera / rząd / numer, opcjonalnie zdjęcie nagrobka.
2. **Usługa:** wybór z cenami, suma na bieżąco.
3. **Termin:** „jak najszybciej" albo konkretna data. Komunikat: realizacja w godzinach otwarcia cmentarza.
4. **Kontakt i zgody:** e-mail lub telefon, zgoda na kontakt w sprawie zamówienia (wymagana), zgoda na przypomnienia (osobne pole, domyślnie niezaznaczone).
5. **Potwierdzenie:** ekran i e-mail „zapisaliśmy zgłoszenie", bez żądania płatności.

## 4. Model danych (Postgres)

- `customers`: id, email, phone, created_at
- `orders`: id, customer_id, status (`waitlist` / `contacted` / `done` / `cancelled`), preferred_date, notes, total_price, created_at
- `graves`: id, order_id, deceased_name, burial_year, quarter, row, number, photo_url
- `order_items`: id, order_id, service (`candle` / `cleaning` / `bouquet`), variant, price
- `consents`: id, customer_id, type (`contact` / `reminders`), given_at, withdrawn_at

Dane osobowe klienta (e-mail, telefon, zdjęcia) przetwarzane zgodnie z RODO. Region danych: UE.

## 5. Panel właściciela

Lista zamówień z filtrami po statusie, szczegóły zamówienia (grób, zdjęcie, usługi), zmiana statusu, eksport CSV. Logowanie jednym kontem właściciela.

## 6. Wymagania niefunkcjonalne

- Responsywna strona, mobile-first, bez aplikacji natywnej.
- Zdjęcia kompresowane po stronie przeglądarki przed wysłaniem.
- Dostępność: duże pola dotykowe, właściwe typy pól (e-mail, telefon).
- Ton tekstów: spokojny, konkretny, bez nachalnej sprzedaży.

## 7. Stack

Next.js (TypeScript), Postgres, Prisma lub Drizzle, Tailwind, Resend lub SMTP do e-maili, magazyn zdjęć zgodny z S3 (region UE), hosting: VPS z Dockerem w UE.

## 8. Ograniczenia i ryzyka

- **Brak płatnych zleceń w POC-u:** działalność gospodarcza jest zawieszona, a działalność nierejestrowana jest dostępna najwcześniej około listopada 2027 (do potwierdzenia z US lub księgowym). Do tego czasu tylko lista oczekujących, bez przedpłat.
- **Zasady cmentarza:** przed pierwszą realizacją potwierdzić z Zarządem Cmentarzy Komunalnych, czy usługi zarobkowe na terenie cmentarza wymagają zgody lub opłaty.
- **Dane ZCK:** bez masowego pobierania danych z wyszukiwarki ZCK. Lokalizację grobu klient podaje sam, wątpliwe przypadki sprawdzane ręcznie. Ewentualne zapytania automatyczne dopiero po sprawdzeniu regulaminu serwisu lub zgodzie ZCK.
- **Uczciwość usługi:** zdjęcia przed i po pokazują faktyczny stan grobu, bez retuszu i ukrywania zaniedbań.

## 9. Kolejne etapy (poza POC)

Płatność BLIK, zdjęcia „po wykonaniu" wysyłane klientowi, abonamenty, przypomnienia o rocznicach, kolejne cmentarze, wykonawcy.

## 10. Otwarte pytania

- Dokładne ceny po próbnych wizytach.
- Odpowiedź ZCK w sprawie zasad dla usług zarobkowych.
- Data, od której dostępna jest działalność nierejestrowana.
- Hosting: konkretny VPS i dostawca poczty.
