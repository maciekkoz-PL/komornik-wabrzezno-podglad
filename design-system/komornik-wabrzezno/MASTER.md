# Design System Master File — Komornik Wąbrzeźno

**Project:** Komornik Wąbrzeźno — Karolina Pokora-Urbańska (Kancelaria Komornicza nr II)
**Direction:** Opt14 Ivory Navy Plinth (Warm Alabaster Ivory + Sunlit Classical Travertine Column + Midnight Navy Base Plinth)
**Category:** Legal Services / Public Trust Office

---

## 1. Color Palette (WCAG AA/AAA Verified)

| Role | Hex / Value | CSS Variable | Notes |
|---|---|---|---|
| Background (Warm Alabaster Ivory) | `#F6F5F0` | `--color-background` | Exact Opt14 sunlit ivory canvas |
| Muted Surface (Warm Stone) | `#ECE9E0` | `--color-muted` | Soft tonal section contrast |
| Card Sanctuary (Paper White) | `#FFFFFF` | `--color-card` | Gently rounded card surfaces |
| Primary / Plinth (Midnight Navy) | `#091A2E` | `--color-primary`, `--color-foreground` | 16.5:1 AAA contrast on `#F6F5F0`; full-bleed Hero Plinth |
| Secondary Navy | `#152C4A` | `--color-secondary` | Button hovers & focus ring |
| Muted Foreground (Slate) | `#465365` | `--color-muted-foreground` | 7.1:1 contrast on `#F6F5F0` |
| Accent on Light (Deep Brass) | `#7C5B20` | `--color-accent` | ≥ 5.4:1 contrast on light backgrounds |
| Accent on Navy (Champagne Gold) | `#C8A45D` | `--color-accent-luminous` | 7.6:1 contrast on `#091A2E` plinth |

---

## 2. Typography & Monogram

- **Heading Font:** `Cormorant Garamond` (500, 600, 700, italic 500)
- **Body Font:** `Plus Jakarta Sans` (400, 500, 600, 700)
- **Header Monogram:** Open overlapping classical serif **`KU`** vector ligature (no dark box)
- **Favicon:** Official **Polish Crowned Eagle (Polski Orzeł w koronie)**

---

## 3. Gently Rounded Geometry

- **Buttons & Copy Actions:** `8px` (`--radius-btn`) — refined gentle corner rounding (not oval pills, not sharp squares)
- **Chips & Tabs:** `6px`–`8px`
- **Cards, Map & Dialog Modal:** `12px`–`16px` (`--radius-lg`, `--radius-xl`) with soft ambient shadows
