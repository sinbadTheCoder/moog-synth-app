# Moog Synthesizer Simulator - Phase 2: Design System Implementation

Using the approved design system specification from Phase 1, implement the Minimoog Model D visual design as Tailwind and CSS configuration.

## Context

**Design Specification:** `docs/design-system-spec.md`

**Visual Reference:** `mocks/mockup.html` - Working HTML/CSS mockup demonstrating the complete oscillator bank panel design with:
- Wood frame background
- Black panel with white dividing lines
- Three oscillator rows with vertically aligned knobs
- OSC 3 Control rocker switch
- LCD value displays
- SVG knob markers
- Stippled panel texture
- All approved visual styling

Use both the specification document AND the working mockup as your implementation reference. The mockup contains the validated CSS that should be extracted into the design system.

## Tasks

### 1. Tailwind Configuration (`tailwind.config.js`)
Extend Tailwind with custom:
- Colors (moog-panel-cream, moog-wood-brown, moog-knob-cream, etc.)
- Shadows (for 3D depth effects)
- Font families
- Spacing values specific to synthesizer layout
- Border radius values for knobs and panels

### 2. CSS Variables (`app.css` or design-system.css)
Create CSS custom properties for:
- All colors from the design system
- Shadow combinations
- Gradient definitions
- Typography scales
- Component-specific values (knob sizes, panel padding, etc.)

### 3. Base Component Classes
Define reusable CSS classes for common patterns:
- `.moog-panel` - main panel styling
- `.moog-panel-wood` - wood accent panels
- `.moog-knob-*` - knob size variations
- `.moog-label` - label text styling
- `.moog-section` - control grouping
- `.moog-display` - value display areas

### 4. Example Component Styling
Show one complete example using the design system:
- A single oscillator section with 2-3 knobs and labels
- Demonstrates proper use of colors, spacing, typography
- Shows 3D depth effects

## Constraints
- Use Tailwind utilities where possible
- Use CSS custom properties for values that might need theming
- Ensure responsive behavior is considered
- Keep specificity low for maintainability
- Follow the project's existing Tailwind/Svelte patterns

## Deliverable
- Updated `tailwind.config.js`
- CSS variables file
- Example HTML/Svelte component showing the styling in use
- Brief usage guide for other developers

---

## Checkpoint
Once this implementation is approved and visually validated, proceed to Phase 3: Prototype Component.
