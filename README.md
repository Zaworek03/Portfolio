# Portfolio

Portfolio inżyniera mechatroniki zbudowane w [Astro](https://astro.build). Landing page z listą projektów i osobna podstrona dla każdego projektu.

## Uruchomienie

```bash
npm install
npm run dev      # podgląd na http://localhost:4321/
npm run build    # gotowa strona w folderze dist/
```

## Twoje dane

Imię i linki kontaktowe zmieniasz w `src/data/site.ts` (`site`), a opis, umiejętności i inne teksty w obu językach — w tym samym pliku (`siteText.pl` / `siteText.en`). Napisy interfejsu (menu, przyciski) są w `src/i18n/ui.ts`.

## Języki

Strona ma wersję polską (`/`) i angielską (`/en/`). Przy pierwszej wizycie wybierana jest na podstawie języka systemu/przeglądarki (polski → PL, każdy inny → EN). Przełącznik PL/EN w menu zapamiętuje wybór i ma pierwszeństwo przed wykrywaniem.

## Dodawanie projektu

1. Utwórz folder w `src/content/projects/`, np. `src/content/projects/moj-projekt/`. Nazwa folderu to adres podstrony (`/projekty/moj-projekt/`).
2. Wrzuć do niego zdjęcie okładki (`cover.jpg`, `.png`, `.webp` lub `.svg`) i ewentualnie inne zdjęcia.
3. Utwórz `pl.md` (wersja polska) i opcjonalnie `en.md` (angielska, z tymi samymi polami). Jeśli `en.md` nie istnieje, na angielskiej stronie pokaże się wersja polska:

```markdown
---
title: Nazwa projektu
summary: Jedno-dwa zdania opisu widoczne na karcie.
category: robotyka   # robotyka | elektronika | cad | embedded | automatyka
date: 2025-06-01
cover: ./cover.jpg
coverAlt: Opis zdjęcia dla czytników ekranu
tags: [STM32, KiCad, C++]
role: Projekt samodzielny     # opcjonalne
duration: 3 miesiące          # opcjonalne
github: https://github.com/…  # opcjonalne
demo: https://youtube.com/…   # opcjonalne
featured: true                # opcjonalne — wyświetla projekt na początku listy
dateEnd: 2026-08-31           # opcjonalne — data zakończenia (zakres dat)
video:                        # opcjonalne — film MP4 wrzucony do public/projects/<slug>/
  src: projects/moj-projekt/film.mp4
  poster: ./okladka-filmu.jpg
  caption: Opis filmu
---

## Problem
…

## Rozwiązanie
![Zdjęcie prototypu](./prototyp.jpg)
…
```

Zdjęcia z telefonu przed dodaniem warto przepuścić przez kompresję bez metadanych (usuwa lokalizację GPS) — repo jest publiczne.

## Design

Techniczny styl „blueprint": siatka w tle, mono-labelki (JetBrains Mono), nagłówki Inter i jeden miętowy akcent. Jasny i ciemny motyw. Kolory, siatka i typografia siedzą w `src/styles/global.css`, teksty hero i pasek danych w `src/data/site.ts`.

## Wdrożenie

Strona stoi na własnym kontenerze LXC (Proxmox), wystawiona przez Cloudflare Tunnel.
Instrukcja krok po kroku: [deploy/README.md](deploy/README.md).

```bash
pct exec 110 -- portfolio-update   # aktualizacja po pushu do main
```

Adres publiczny czytany jest z `/etc/portfolio-site-url` i wstrzykiwany do builda jako `SITE_URL`
(trafia do linków `hreflang` i kanonicznych). Dopóki nie ma własnej domeny, tunel przydziela
losowy adres `*.trycloudflare.com`, który zmienia się po każdym restarcie `cloudflared` —
po restarcie trzeba zapisać nowy adres i przebudować. Po podpięciu domeny do Cloudflare
przechodzi się na nazwany tunel i adres przestaje się zmieniać; obie konfiguracje są w `deploy/`.

Build wymaga Node 20+ (wersję przypina `.node-version`).
