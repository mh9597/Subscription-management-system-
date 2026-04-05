# Design System Specification

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Luminous Observer."** 

This system is designed to feel less like a utility and more like a high-end dashboard found in a luxury vehicle or a private screening room. We move beyond "standard" dark mode by replacing flat surfaces with a multi-layered, atmospheric environment. By leveraging intentional asymmetry and "frosted" glass aesthetics, we break the rigid, templated grid to create an editorial layout that feels curated and alive. Depth is not a stylistic choice here; it is the primary navigator of the user experience.

---

## 2. Colors: Atmospheric Depth

Our palette is rooted in a deep, charcoal foundation punctuated by a "volcanic" warmth. We use color to define space rather than lines.

### Core Palette
- **Background (`#0e0e0e`)**: The infinite canvas. Use a subtle linear gradient (Top-Left to Bottom-Right) transitioning into deep muted amber to provide "soul" to the dark mode.
- **Primary (`#ff8f77`) & Primary Container (`#ff775b`)**: Used for the signature action gradient.
- **Secondary (`#ff6a9e`)**: Reserved for accents and subtle status indicators.
- **Surface Tiers**: Use `surface-container-low` (`#131313`) for large background sections and `surface-container-highest` (`#262626`) for elevated interactive cards.

### The Rules of Engagement
*   **The "No-Line" Rule:** Do not use 1px solid borders to section off parts of the UI. Boundaries must be defined solely through background tonal shifts.
*   **The Glass & Gradient Rule:** For floating elements, use semi-transparent variants of `surface` with a 20px–40px backdrop-blur. 
*   **Signature Textures:** Main CTAs (like 'Add Subscription') must use a linear gradient from `primary` to `primary-container` at a 135-degree angle. This provides a tactile, "glowing" quality that flat buttons lack.

---

## 3. Typography: Editorial Authority

We use a high-contrast scale to create an information hierarchy that feels like a premium financial magazine.

*   **Display & Headlines (Plus Jakarta Sans):** Our authoritative voice. Use `display-md` for total balances and `headline-sm` for section headers. The wider tracking and modern letterforms give the app its "Custom" feel.
*   **Body & Labels (Manrope):** Our functional voice. `body-md` is the workhorse for subscription details. Use `on-surface-variant` (`#adaaaa`) for secondary data to keep the visual noise low.
*   **Visual Soul:** High-contrast white (`on-surface`) against the moody background ensures maximum readability, while the muted secondary text provides the "breathing room" required for a premium feel.

---

## 4. Elevation & Depth: Tonal Layering

Traditional drop shadows are forbidden. We build depth through the **Layering Principle.**

*   **Tonal Stacking:** Place a `surface-container-highest` element on top of a `surface-container-low` background. This creates a natural, soft "lift" without the need for artificial structure.
*   **Ambient Shadows:** If an element must "float" (e.g., a modal or a primary card), use an extra-diffused shadow. 
    *   *Spec:* `0px 20px 40px rgba(0, 0, 0, 0.4)`. The shadow should feel like a soft cloud, never a hard edge.
*   **The "Ghost Border" Fallback:** If containment is absolutely necessary for accessibility, use a "Ghost Border": the `outline-variant` (`#484848`) at **15% opacity**.
*   **Glassmorphism Specs:** Cards should utilize a fill of `surface-container-highest` at 60% opacity with a `backdrop-filter: blur(24px)`. This allows the background "volcanic" glow to bleed through, integrating the UI into the environment.

---

## 5. Components

### Buttons
*   **Primary Action:** Gradient fill (`primary` to `primary-container`), roundedness `full`. No border. White text with a soft 1px text-shadow for "glow."
*   **Secondary/Manage:** Ghost style. Transparent background, `surface-container-highest` at 80% opacity, roundedness `md`.

### Subscription Cards
*   **Structure:** No dividers. Use `title-md` for the service name and `label-md` for the "Next Due" date. 
*   **Visuals:** High-quality brand logos must be encased in a `surface-bright` container with `md` roundedness to normalize different brand shapes.
*   **Progress Bars:** Sleek, 4px height. Track: `surface-variant`. Fill: `primary-dim`.

### Navigation Sidebar
*   **Visual Style:** Fixed left. `surface-container-low` at 90% opacity. 
*   **Icons:** Thin-line (1.5px stroke). Active state uses `primary` color with a soft vertical glow bar on the left edge.

### Input Fields & Search
*   **Search:** Use `surface-container-highest` with a `full` roundedness. The search icon should be `on-surface-variant`. Avoid a 100% opaque background; allow the glass effect to persist.

---

## 6. Do’s and Don'ts

### Do
*   **Do** use asymmetrical layouts (e.g., a large "Upcoming" card next to a slim "List" view) to break the grid.
*   **Do** use `xl` (1.5rem) roundedness for main containers to emphasize the "soft" premium feel.
*   **Do** lean into negative space. If a section feels crowded, increase the padding rather than adding a divider.

### Don’t
*   **Don’t** use pure black (`#000000`) for surfaces; it kills the "glass" depth. Use the defined `surface` tokens.
*   **Don’t** use high-contrast borders. If you can see the border before you see the content, it is too heavy.
*   **Don’t** use standard "Material Design" blue for any success or primary states. Stick to the `primary` (orange-red) and `secondary` (pink-red) spectrum.
*   **Don't** use dividers. If two items need separation, use 8px–16px of vertical space or a subtle shift in surface tier.