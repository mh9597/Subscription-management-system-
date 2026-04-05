# Design System Document: The Luminous Obsidian Framework

## 1. Overview & Creative North Star
### Creative North Star: "The Ethereal Command Center"
This design system is built to transform mundane subscription management into a premium, editorial-grade experience. We reject the "SaaS-standard" of flat white boxes and rigid grids. Instead, we embrace **The Ethereal Command Center**—a philosophy where data floats within a moody, atmospheric void. 

By leveraging high-contrast typography, intentional asymmetry, and depth created through light refraction (glassmorphism), we create an interface that feels like a high-end physical object. We move away from "software" and toward "luxury utility."

---

## 2. Colors & Atmospheric Depth
Our palette is rooted in the transition from deep obsidian to vibrant coral. It relies on the interplay between dark surfaces and internal luminescence.

### Color Roles (Material Design Mapping)
- **Primary (`#ffb5a0` / `#ff5722`):** Used exclusively for high-impact actions. The "Soul" of the UI.
- **Surface & Background (`#131313`):** The "Void." A deep, moody base that allows glass elements to pop.
- **Secondary (`#cdbdff`):** A soft, nocturnal purple used for subtle highlights and secondary data points.
- **Neutral/Surface Tiers:** `surface_container_lowest` to `highest` are used to define the "thickness" of our glass.

### The "No-Line" Rule
**Sectioning must never be defined by 1px solid lines.** To separate content, use background shifts. A `surface_container_low` card sitting on a `surface` background provides all the definition needed. Lines feel like "technical debt"; tonal transitions feel like "design."

### The Glass & Gradient Rule
All floating elements must utilize **Backdrop Blur (20px - 40px)** and semi-transparent surface colors. To add "visual soul," use a subtle linear gradient on primary CTAs: `primary_container` to `primary` at a 45-degree angle.

---

## 3. Typography: Editorial Authority
We use **Plus Jakarta Sans** to balance modern tech with high-end editorial flair.

| Role | Token | Size | Character |
| :--- | :--- | :--- | :--- |
| **Hero Data** | `display-lg` | 3.5rem | Bold, tight tracking (-2%). For subscription totals. |
| **Section Header** | `headline-sm` | 1.5rem | Medium. Provides clear, breathable architecture. |
| **Metric Label** | `label-md` | 0.75rem | Uppercase with +5% letter spacing for a "pro" feel. |
| **Reading** | `body-md` | 0.875rem | Regular. Maximum readability against dark glass. |

**Hierarchy Strategy:** Use `on_surface` (white/grey) for data, but use `primary` sparingly for accent numbers to draw the eye to critical financial metrics.

---

## 4. Elevation & Depth: The Layering Principle
We do not use drop shadows to indicate "elevation"; we use **Tonal Layering** and **Refraction**.

*   **Nesting Depth:** Place a `surface_container_highest` element (most transparent/bright) inside a `surface_container_low` area to indicate a "top-level" interactive card.
*   **Ambient Shadows:** If a card must float, use a shadow with a blur of **40px-60px** at **10% opacity**. The shadow should not be black; it should be a deep tint of the background glow (e.g., a dark purple-tinted shadow).
*   **The Ghost Border:** For accessibility, use the `outline_variant` token at **15% opacity**. This creates a "specular highlight" on the edge of the glass rather than a harsh border.

---

## 5. Components: Functional Elegance

### Buttons
*   **Primary:** A vibrant `primary_container` fill. High corner radius (`xl`: 1.5rem). No border.
*   **Secondary/Glass:** A semi-transparent `surface_variant` with a 20px backdrop blur and a `Ghost Border`.
*   **Tertiary:** Ghost text using `primary` color. No container.

### Subscriptions Cards (Signature Component)
Cards should utilize the **0.75rem (md)** or **1rem (lg)** roundedness. They must feel like "plates." 
*   **Header:** Logo (left), Title (center), Value (right). 
*   **Interaction:** On hover, the `Ghost Border` opacity increases from 15% to 40%, simulating a light catching the edge.

### Input Fields & Search
*   **The Capsule:** Search bars must use the `full` (9999px) roundedness scale. 
*   **Visual State:** The field background should be `surface_container_lowest` with a subtle `outline_variant` highlight.

### Forbidding Dividers
**Never use horizontal rules (`<hr>`).** Use vertical white space from our spacing scale or a slight shift in container tone. If you feel you need a divider, your content hierarchy isn't strong enough.

---

## 6. Do's and Don'ts

### Do:
*   **Use Asymmetry:** Place your "Add Subscription" CTA off-center or in a floating top-bar to break the "boxed-in" feel.
*   **Embrace Glows:** Allow the background "colorful glows" (deep purple/orange) to bleed through your glass components.
*   **Thin Iconography:** Use icons with 1px or 1.5px stroke widths to match the elegance of Plus Jakarta Sans.

### Don't:
*   **Don't use pure black:** Use `surface` (#131313) to ensure depth is visible.
*   **Don't use high-contrast shadows:** Heavy black shadows kill the "glass" illusion.
*   **Don't crowd the glass:** Glassmorphism requires negative space (breathing room) to look premium. If the UI is cluttered, the blur effect becomes messy.
*   **Don't use default "Blue" for links:** Use the `primary` coral or `tertiary` sky blue to maintain the signature palette.

---

**Director’s Final Note:** This system is about the *feeling* of the data. Every element should feel like it was placed with a pair of jeweler's tweezers. If it feels like a template, add more space and soften your borders.