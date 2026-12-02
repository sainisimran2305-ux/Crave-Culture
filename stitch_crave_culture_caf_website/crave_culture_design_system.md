---
name: "Crave Culture — Warm Editorial Café"
description: "An editorial, warm-toned design system for Crave Culture Café & Kitchen pairing Forest Green and Coffee Brown with Warm Cream surfaces and Playfair Display typography."
---

## Overview

Crave Culture Café & Kitchen ("Good Food. Great Mood.") blends contemporary Gen-Z café energy with approachable, multi-cuisine craft. The visual language is **warm editorial minimalism**: generous Soft White and Warm Cream breathing room, rich Forest Green and Coffee Brown anchors, Muted Gold highlights, and appetizing food photography framed by soft organic corners. The interface feels welcoming, Instagram-ready, and effortless to browse—never cluttered or cold.

## Colors

The palette pairs **Forest Green** (`#263D32`) and **Coffee Brown** (`#604633`) with **Warm Cream** (`#F5EBDD`) and **Soft White** (`#FFFDF9`), accented sparingly by **Muted Gold** (`#C4A46A`).

- **Primary (`light-primary` / `light-primary-container`):** Anchors primary CTAs, active navigation states, and hero badges in deep Forest Green.
- **Secondary (`light-secondary`):** Grounded Coffee Brown for warm editorial accents, price callouts, and secondary actions.
- **Surfaces:** Soft White (`#FFFDF9`) for page canvas and Warm Cream (`#F5EBDD`) for cards, category tiles, and alternating sections.
- **Semantic Status:** Forest-toned `success` for vegetarian indicators and order confirmations; `warning` and `error` strictly for form validation and stock alerts.

```yaml
colors:
  forest-green: "#263D32"
  warm-cream: "#F5EBDD"
  coffee-brown: "#604633"
  muted-gold: "#C4A46A"
  soft-white: "#FFFDF9"
  success: "#2E6B4E"
  on-success: "#FFFFFF"
  warning: "#9A6700"
  on-warning: "#FFFFFF"
  light:
    primary: "#263D32"
    on-primary: "#FFFFFF"
    primary-container: "#DCE9E1"
    on-primary-container: "#10271D"
    secondary: "#604633"
    on-secondary: "#FFFFFF"
    secondary-container: "#F5EBDD"
    on-secondary-container: "#3B2719"
    tertiary: "#745A28"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEFD7"
    on-tertiary-container: "#412D00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFFDF9"
    on-background: "#1F1B13"
    surface: "#FFFDF9"
    surface-dim: "#E2D9CB"
    surface-bright: "#FFFDF9"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FCF2E4"
    surface-container: "#F5EBDD"
    surface-container-high: "#EBE1D3"
    surface-container-highest: "#E2D9CB"
    on-surface: "#1F1B13"
    surface-variant: "#DEE4DE"
    on-surface-variant: "#424844"
    outline: "#727974"
    outline-variant: "#C2C8C3"
    inverse-surface: "#353027"
    inverse-on-surface: "#F9EFE1"
    inverse-primary: "#B2CDBD"
  dark:
    primary: "#B2CDBD"
    on-primary: "#1E352A"
    primary-container: "#263D32"
    on-primary-container: "#DCE9E1"
    secondary: "#E4BFA7"
    on-secondary: "#422B1A"
    secondary-container: "#5B412F"
    on-secondary-container: "#FFEDE3"
    tertiary: "#E4C285"
    on-tertiary: "#412D00"
    tertiary-container: "#4A3504"
    on-tertiary-container: "#FFEFD7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#17130B"
    on-background: "#EBE1D3"
    surface: "#17130B"
    surface-dim: "#17130B"
    surface-bright: "#3E392F"
    surface-container-lowest: "#110E06"
    surface-container-low: "#1F1B13"
    surface-container: "#231F17"
    surface-container-high: "#2E2920"
    surface-container-highest: "#39342B"
    on-surface: "#EBE1D3"
    surface-variant: "#424844"
    on-surface-variant: "#C2C8C3"
    outline: "#8C928D"
    outline-variant: "#424844"
    inverse-surface: "#EBE1D3"
    inverse-on-surface: "#353027"
    inverse-primary: "#4C6457"
```

## Typography

A high-contrast editorial pairing: **Playfair Display** brings warm, artisanal café character to display and section headlines, while **Raleway** keeps menu descriptions, prices, and navigation crisp and scannable. **Source Code Pro** is reserved for order IDs and tabular reference codes.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 64px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Playfair Display"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 52px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Raleway"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0.1px
  body-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **12-column Fluid Grid** on mobile (`390px`, `16px` page margins) and a **Fixed-Max-Width Grid** (`1280px` container, `32px` page margins, `24px` column gutters) on desktop. An 8px base rhythm governs vertical section cadence (`64px`–`96px` between major bands) while internal card padding stays compact (`16px`–`24px`) so food photography remains the hero.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Depth is conveyed primarily through **tonal layering** (`surface` → `surface-container-low` → `surface-container`) and hairline `outline-variant` borders rather than heavy drop shadows. Interactive product cards and floating navigation bars may use a soft, warm ambient shadow on hover without harsh black outlines.

## Shapes

Rounded, organic corners echo ceramic plates and café warmth: `16px` (`lg`) for dish and blog cards, `24px` (`xl`) for hero media frames and feature banners, and `9999px` (`full`) for primary pill buttons, category chips, and cart badges.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is warm, smooth, and restrained. Button and card hover states respond within `150ms` using `transform` and color transitions only; dropdown menus and cart drawers decelerate gently into place. Respect `prefers-reduced-motion` and never loop decorative animations.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, upbeat, and appetizing without clichés or buzzwords. Write like a thoughtful host welcoming friends.
- **Capitalisation:** Title Case for navigation items, dish names, and primary CTAs; Sentence case for descriptions, testimonials, and helper text.
- **Button labels:** Action-first verbs (`Explore Our Menu`, `Order Now`, `Add to Cart`, `View All Dishes`).
- **Pricing & indicators:** Always format INR prices with the `₹` symbol and `tabular-nums` (e.g., `₹295`), and pair vegetarian badges with a clear `Veg` label alongside the green dot indicator.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
