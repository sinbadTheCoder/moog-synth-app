# Moog Design System Usage Guide# Moog Design System - Usage Guide



This guide explains how to use the Moog synthesizer design system in your components.This guide shows developers how to use the Moog design system in the SvelteKit application.



## Overview---



The design system consists of three parts:## Setup



1. **Tailwind Configuration** (`tailwind.config.js`) - Atomic design tokens (colors, spacing, shadows)### 1. Import CSS Files

2. **CSS Variables** (`src/lib/styles/design-system.css`) - Complex patterns (gradients, multi-layer shadows)

3. **Base Component Classes** (`src/lib/styles/design-system.css`) - Reusable component patternsIn your root layout file (`src/routes/+layout.svelte`), import the design system CSS:



## Setup```svelte

<script>

### 1. Import the Design System CSS  import '$lib/styles/moog-design-system.css';

  import '$lib/styles/moog-components.css';

Add to your `src/routes/+layout.svelte` or main app entry point:</script>

```

```svelte

<script>### 2. Tailwind Configuration

  import '$lib/styles/design-system.css';

</script>The `tailwind.config.js` already includes all Moog design tokens. Use them with the `moog-` prefix:

```

```svelte

### 2. Ensure Tailwind is Configured<div class="bg-moog-panel-cream text-moog-label-text">

  Panel content

The Tailwind configuration in `tailwind.config.js` already includes all Moog design tokens. No additional setup needed.</div>

```

## Color Palette

---

### Panel & Background Colors

## CSS Custom Properties

```html

<!-- Black panel background -->All design tokens are available as CSS variables:

<div class="bg-moog-panel-black">...</div>

```css

<!-- Darker black for LCD backgrounds -->.my-component {

<div class="bg-moog-panel-dark">...</div>  color: var(--moog-color-label-text);

  padding: var(--moog-space-md);

<!-- Wood frame color (use with background image) -->  box-shadow: var(--moog-shadow-raised);

<div class="bg-moog-wood-frame">...</div>}

``````



### Knob Colors---



```html## Component Classes

<!-- Knob body gradient (use CSS variable) -->

<div style="background: var(--moog-gradient-knob-body)">...</div>### Panel Layout



<!-- Chrome center gradient -->```svelte

<div style="background: var(--moog-gradient-knob-chrome)">...</div><div class="moog-panel">

```  <!-- Your synth sections go here -->

</div>

### LCD Display Colors```



```html### Sections

<!-- LCD text (red) -->

<div class="text-moog-lcd-text">5.2</div>```svelte

<section class="moog-section">

<!-- LCD background -->  <h2 class="moog-section-header">Oscillator Bank</h2>

<div class="bg-moog-lcd-bg">...</div>  

```  <div class="moog-section-divider"></div>

  

### Orange Rocker Switch  <div class="moog-control-group">

    <!-- Controls go here -->

```html  </div>

<!-- Use CSS variable for gradient --></section>

<div style="background: var(--moog-gradient-orange)">...</div>```



<!-- Or individual colors for Tailwind utilities -->### Rotary Knobs

<div class="bg-moog-orange">...</div>

``````svelte

<script lang="ts">

## Typography  let value = $state(50);

  

### Font Families  // Calculate rotation (270° range, -135° to +135°)

  const getRotation = (val: number, min: number, max: number): string => {

```html    const normalized = (val - min) / (max - min);

<!-- Labels (Helvetica) -->    return `${(normalized * 270) - 135}deg`;

<div class="font-moog-label">FREQUENCY</div>  };

</script>

<!-- LCD displays (Courier monospace) -->

<div class="font-moog-display">8.5</div><div class="moog-control">

```  <label class="moog-label">Frequency</label>

  

### Font Sizes  <div 

    class="moog-knob moog-knob-medium"

```html    role="slider"

<!-- Section header (16px, 4px letter-spacing) -->    aria-valuenow={value}

<h2 class="text-moog-section-header">OSCILLATOR BANK</h2>    aria-valuemin={0}

    aria-valuemax={100}

<!-- Oscillator header (10px) -->    tabindex="0"

<div class="text-moog-oscillator-header">OSC 1</div>    style="--knob-rotation: {getRotation(value, 0, 100)}"

  >

<!-- Control label (9px) -->    <div class="moog-knob-indicator"></div>

<div class="text-moog-label">RANGE</div>  </div>

  

<!-- Small label (8px) -->  <div class="moog-display moog-display-small">

<div class="text-moog-label-sm">OSC 3 CONTROL</div>    {value}

  </div>

<!-- LCD display (10px) --></div>

<div class="text-moog-display">32'</div>```

```

**Size Variants:**

## Spacing System- `moog-knob-small` — 32px diameter

- `moog-knob-medium` — 48px diameter (default)

### Gaps & Margins- `moog-knob-large` — 64px diameter



```html### Toggle Switches

<!-- Extra small (4px) -->

<div class="gap-moog-xs">...</div>```svelte

<script lang="ts">

<!-- Small (8px) -->  let isActive = $state(false);

<div class="gap-moog-sm">...</div></script>



<!-- Medium (12px) --><div class="moog-control">

<div class="gap-moog-md">...</div>  <label class="moog-label">Active</label>

  

<!-- Large (24px) -->  <button

<div class="gap-moog-lg">...</div>    class="moog-switch {isActive ? 'active' : ''}"

    role="switch"

<!-- Extra large (40px) -->    aria-checked={isActive}

<div class="gap-moog-xl">...</div>    onclick={() => isActive = !isActive}

  >

<!-- 2XL (70px) - for wood frame padding -->    <div class="moog-switch-circle"></div>

<div class="p-moog-2xl">...</div>  </button>

```</div>

```

## Shadows

### Buttons

### Using Tailwind Shadow Classes

```svelte

```html<button 

<!-- Knob shadow -->  class="moog-button"

<div class="shadow-moog-knob">...</div>  onclick={() => console.log('clicked')}

>

<!-- LCD display shadow -->  RESET

<div class="shadow-moog-lcd">...</div></button>

```

<!-- Panel inset shadow -->

<div class="shadow-moog-panel-inset">...</div>### Value Displays



<!-- Wood frame shadow -->```svelte

<div class="shadow-moog-wood-frame">...</div><div class="moog-display moog-display-medium">

  440 Hz

<!-- Rocker switch shadows --></div>

<div class="shadow-moog-rocker-base">...</div>```

<div class="shadow-moog-rocker-half-raised">...</div>

<div class="shadow-moog-rocker-half-pressed">...</div>**Size Variants:**

```- `moog-display-small` — 60×28px

- `moog-display-medium` — 100×32px

### Using CSS Variables- `moog-display-large` — 140×40px



For more complex multi-layer shadows:**LED-style text:**

```svelte

```html<div class="moog-display moog-display-small moog-display-led">

<div style="box-shadow: var(--moog-shadow-knob)">...</div>  12

<div style="box-shadow: var(--moog-shadow-lcd)">...</div></div>

<div style="text-shadow: var(--moog-shadow-lcd-text)">5.2</div>```

```

### LED Indicators

## Component Classes

```svelte

### Wood Frame & Panel Structure<script lang="ts">

  let isOn = $state(true);

```html</script>

<div class="moog-wood-frame" style="background-image: url('/wood-texture.png')">

  <div class="moog-panel"><div class="moog-led {isOn ? 'active' : ''}"></div>

    <div class="moog-panel-content">```

      <!-- Your content here -->

    </div>---

  </div>

</div>## Tailwind Utility Classes

```

Use Moog-specific Tailwind utilities:

**Key points:**

- `.moog-wood-frame` provides outer cabinet styling### Colors

- `.moog-panel` creates the recessed black panel

- `.moog-panel-content` adds white dividing lines automatically via pseudo-elements```svelte

<div class="bg-moog-panel-cream text-moog-label-text">

### Section Header  <!-- Panel background with label text -->

</div>

```html

<div class="moog-section-header">OSCILLATOR BANK</div><div class="bg-moog-wood-primary">

```  <!-- Wood accent -->

</div>

Large centered header with proper spacing and uppercase styling.```



### Oscillator Bank & Rows### Shadows



```html```svelte

<div class="moog-oscillator-bank"><div class="shadow-moog-raised">

  <!-- OSC 1 -->  <!-- Raised element -->

  <div class="moog-oscillator-row"></div>

    <div class="moog-oscillator-header">OSC 1</div>

    <!-- Controls... --><div class="shadow-moog-recessed">

  </div>  <!-- Recessed display -->

  </div>

  <!-- OSC 2 -->```

  <div class="moog-oscillator-row">

    <div class="moog-oscillator-header">OSC 2</div>### Spacing

    <!-- Controls... -->

  </div>```svelte

  <div class="gap-moog-md p-moog-lg">

  <!-- OSC 3 with rocker switch -->  <!-- 16px gap, 24px padding -->

  <div class="moog-oscillator-row"></div>

    <div class="moog-oscillator-header" style="left: auto; right: 50%; transform: translateX(50%);">OSC 3</div>```

    

    <!-- Rocker switch (see below) -->### Typography

    

    <div class="moog-osc3-controls">```svelte

      <!-- OSC 3 knobs... --><h2 class="text-moog-section-header uppercase">

    </div>  Section Title

  </div></h2>

</div>

```<label class="text-moog-label font-moog-label">

  Control Label

**Key points:**</label>

- `.moog-oscillator-bank` creates vertical stack with proper gap

- `.moog-oscillator-row` creates horizontal row with space-between<span class="text-moog-display font-moog-display">

- `.moog-oscillator-header` positions label above row  440 Hz

- `.moog-osc3-controls` wraps OSC 3 knobs separately from rocker switch</span>

```

### Control Column (Knob + Label + LCD)

---

```html

<div class="moog-control">## Common Patterns

  <!-- Label -->

  <div class="moog-control-label">RANGE</div>### Control with Label and Display

  

  <!-- Knob -->```svelte

  <div class="moog-knob-wrapper"><script lang="ts">

    <div class="moog-knob" style="--rotation: 45deg;"></div>  let frequency = $state(440);

  </div></script>

  

  <!-- LCD Display --><div class="moog-control">

  <div class="moog-lcd-display">32'</div>  <label class="moog-label">Frequency</label>

</div>  

```  <div 

    class="moog-knob moog-knob-large"

**Key points:**    style="--knob-rotation: {calculateRotation(frequency)}"

- Set `--rotation` CSS variable to rotate knob indicator (e.g., `-90deg` to `270deg`)  >

- For two-line labels, add `.moog-control-label-two-line`    <div class="moog-knob-indicator"></div>

- Controls automatically flex to equal width (min 120px, max 160px)  </div>

  

### Knob Rotation  <div class="moog-display moog-display-small">

    {frequency} Hz

Knob indicator rotates based on `--rotation` CSS variable:  </div>

</div>

```svelte```

<script>

  let value = $state(5);### Control Group (Horizontal Layout)

  

  // Map value (0-10) to rotation (-90 to 270 degrees)```svelte

  function valueToRotation(val: number, min: number, max: number): number {<div class="moog-control-group">

    const percentage = (val - min) / (max - min);  <!-- Multiple moog-control divs -->

    return -90 + (percentage * 360);</div>

  }```

  

  const rotation = $derived(valueToRotation(value, 0, 10));### Panel with Wood Frame

</script>

```svelte

<div class="moog-knob" style="--rotation: {rotation}deg;"></div><div style="position: relative;">

```  <!-- Wood frame borders -->

  <div class="moog-panel-wood-frame top"></div>

**Rotation range:**  <div class="moog-panel-wood-frame bottom"></div>

- `-90deg` = 9 o'clock (minimum)  <div class="moog-panel-wood-frame left"></div>

- `0deg` = 12 o'clock (center)  <div class="moog-panel-wood-frame right"></div>

- `90deg` = 3 o'clock (mid-range)  

- `180deg` = 6 o'clock (mid-range)  <!-- Main panel -->

- `270deg` = 9 o'clock (maximum, full rotation)  <div class="moog-panel">

    <!-- Sections -->

### Rocker Switch (OSC 3 Control)  </div>

</div>

```html```

<div class="moog-rocker-control">

  <!-- Label -->---

  <div class="moog-rocker-label">OSC 3<br>CONTROL</div>

  ## Responsive Design

  <!-- Switch -->

  <div class="moog-rocker-switch {isOn ? 'on' : 'off'}" onclick={toggle}>The design system includes responsive breakpoints:

    <div class="moog-rocker-bottom"></div>

  </div>- **Desktop:** ≥1024px — Full horizontal layout

  - **Tablet:** 768–1023px — Two-column layout

  <!-- LCD State Display -->- **Mobile:** <768px — Single column stack

  <div class="moog-rocker-lcd">{isOn ? 'ON' : 'OFF'}</div>

</div>Use Tailwind responsive prefixes:

```

```svelte

**Key points:**<div class="moog-control-group flex-col md:flex-row">

- Add `.on` class for ON state (top orange pressed)  <!-- Vertical on mobile, horizontal on tablet+ -->

- Add `.off` class for OFF state (bottom orange pressed)</div>

- `.moog-rocker-bottom` is the bottom half element```

- Switch is absolutely positioned at `left: -70px` relative to parent row

---

### LCD Displays

## Accessibility

```html

<!-- Standard LCD display -->All components follow WCAG AA standards:

<div class="moog-lcd-display">8.5</div>

### Focus States

<!-- Rocker switch LCD (smaller) -->

<div class="moog-rocker-lcd">ON</div>All interactive elements have visible focus rings:

```

```css

**Styling:**.moog-knob:focus-visible {

- Red monospace text (#FF3333)  outline: 2px solid var(--moog-color-focus-outline);

- Deep recessed shadow  outline-offset: 2px;

- LED glow effect}

- Beveled border```



## CSS Variables Reference### ARIA Labels



### GradientsAlways include proper ARIA attributes:



```css```svelte

var(--moog-gradient-orange)          /* 6-stop orange for rocker switch */<div 

var(--moog-gradient-knob-body)       /* Radial gradient for knob body */  role="slider"

var(--moog-gradient-knob-chrome)     /* Metallic chrome center */  aria-label="Frequency"

var(--moog-gradient-rocker-base)     /* Recessed switch housing */  aria-valuenow={value}

var(--moog-gradient-rocker-bottom)   /* Gray bottom half */  aria-valuemin={20}

var(--moog-gradient-divider)         /* White dividing lines */  aria-valuemax={2000}

```  tabindex="0"

>

### Shadows```



```css### Keyboard Support

var(--moog-shadow-knob)              /* Complete knob depth */

var(--moog-shadow-knob-center)       /* Chrome center depth */Interactive elements should support keyboard navigation. For knobs, implement arrow key handlers:

var(--moog-shadow-lcd)               /* LCD recessed effect */

var(--moog-shadow-lcd-text)          /* Red LED glow */```svelte

var(--moog-shadow-panel-inset)       /* Panel recessed into wood */<div

var(--moog-shadow-wood-frame)        /* Outer frame depth */  class="moog-knob"

var(--moog-shadow-rocker-base)       /* Switch housing recess */  tabindex="0"

var(--moog-shadow-rocker-half-raised)    /* Unpressed button */  onkeydown={(e) => {

var(--moog-shadow-rocker-half-pressed)   /* Pressed button */    if (e.key === 'ArrowUp') value = Math.min(max, value + step);

var(--moog-shadow-divider-glow)      /* White line glow */    if (e.key === 'ArrowDown') value = Math.max(min, value - step);

```  }}

>

### Component Dimensions```



```css---

var(--moog-rocker-width)             /* 40px */

var(--moog-rocker-height)            /* 60px */## Example: Complete Oscillator Section

var(--moog-knob-md-size)             /* 48px */

var(--moog-knob-center-size)         /* 20px */See `src/lib/components/examples/OscillatorSection.svelte` for a full working example that demonstrates:

var(--moog-control-min-width)        /* 120px */

var(--moog-control-max-width)        /* 160px */- Panel structure

```- Section headers and dividers

- Multiple knob sizes

### Layout Values- Toggle switches

- Buttons

```css- Value displays

var(--moog-panel-padding-left)       /* 130px (accommodates switch) */- LED indicators

var(--moog-panel-padding-right)      /* 35px */- Proper ARIA labels

var(--moog-divider-left-offset)      /* 35px */- Svelte 5 runes (`$state`, `$effect`)

var(--moog-divider-right-offset)     /* 10px */

var(--moog-rocker-left-offset)       /* -70px */---

var(--moog-rocker-top-offset)        /* 18px */

```## Design Tokens Reference



### Textures### Quick Reference



```css| Token Type | Tailwind Class | CSS Variable | Value |

var(--moog-texture-stippled)         /* SVG stippled pattern */|------------|----------------|--------------|-------|

```| Panel color | `bg-moog-panel-cream` | `--moog-color-panel-cream` | #E8DCC8 |

| Label text | `text-moog-label-text` | `--moog-color-label-text` | #2B2B2B |

## Common Patterns| Spacing MD | `gap-moog-md` | `--moog-space-md` | 16px |

| Raised shadow | `shadow-moog-raised` | `--moog-shadow-raised` | 0 2px 4px rgba(...) |

### Three-Oscillator Bank| Label font | `font-moog-label` | `--moog-font-label` | Helvetica Neue |



See `src/lib/components/examples/OscillatorBankExample.svelte` for complete example.**Full token list:** See `docs/design-system-spec.md`



### Adding Stippled Texture---



```html## Custom Theming

<div class="moog-stippled-texture" style="position: relative;">

  <!-- Content here gets stippled overlay -->To override design tokens, create a custom CSS file:

</div>

``````css

:root {

### Hover Effects  /* Override specific tokens */

  --moog-color-panel-cream: #F0E4D0; /* Lighter cream */

```html  --moog-space-lg: 32px; /* Larger spacing */

<!-- Brighten on hover -->}

<div class="moog-knob moog-hover-brighten">...</div>```



<!-- Or use Tailwind -->Import after the design system CSS:

<div class="moog-knob hover:brightness-110">...</div>

``````svelte

<script>

## Customization  import '$lib/styles/moog-design-system.css';

  import '$lib/styles/moog-components.css';

### Overriding CSS Variables  import '$lib/styles/custom-theme.css'; /* Your overrides */

</script>

You can override any CSS variable in your component:```



```html---

<div style="--moog-rocker-left-offset: -80px;">

  <!-- Rocker switch now 10px further left -->## Best Practices

</div>

```1. **Use component classes** — Prefer `.moog-knob` over building custom knob styles

2. **Consistent spacing** — Use `--moog-space-*` tokens for all gaps and padding

### Extending Tailwind Colors3. **Semantic colors** — Use named tokens (`--moog-color-panel-cream`) not raw hex

4. **Test accessibility** — Run axe-core or similar tools on new components

Add custom colors in `tailwind.config.js`:5. **Responsive first** — Design for mobile, enhance for desktop

6. **Performance** — Use CSS transforms for animations (GPU-accelerated)

```javascript

colors: {---

  'moog-custom-blue': '#0066CC',

}## Troubleshooting

```

### Knob indicator not rotating

### Creating Custom Variants

Ensure you're setting the `--knob-rotation` CSS variable:

Extend base classes with your own:

```svelte

```css<div 

.moog-knob-large {  class="moog-knob"

  width: 64px;  style="--knob-rotation: {rotation}deg"

  height: 64px;>

}```



.moog-lcd-large {### Styles not applying

  font-size: 14px;

  padding: 10px 16px;Check that CSS files are imported in your layout file:

}

``````svelte

import '$lib/styles/moog-design-system.css';

## Best Practicesimport '$lib/styles/moog-components.css';

```

1. **Use base classes** - Start with `.moog-*` classes, customize with CSS variables

2. **Preserve layout system** - OSC 3 switch positioning depends on specific padding/flex values### TypeScript errors with Svelte 5 runes

3. **Match mockup** - Reference `mocks/mockup.html` for visual accuracy

4. **Rotation convention** - Use -90° to 270° for full knob rotation rangeEnsure you're using Svelte 5 (not Svelte 4):

5. **State management** - Control knob rotations and switch states via component state

6. **Accessibility** - Add ARIA labels and keyboard handlers to interactive elements```json

7. **Performance** - Use CSS transforms for animations (GPU-accelerated){

  "dependencies": {

## Examples    "svelte": "^5.0.0"

  }

### Simple Knob Control}

```

```svelte

<script lang="ts">---

  let frequency = $state(5.0);

  const rotation = $derived((frequency / 10) * 360 - 90);## Next Steps

</script>

- **Phase 3:** Build a prototype component for validation

<div class="moog-control">- **Phase 4:** Scale the design system across the full application

  <div class="moog-control-label">FREQUENCY</div>

  <div class="moog-knob-wrapper">For design specification details, see `docs/design-system-spec.md`.

    <div class="moog-knob" style="--rotation: {rotation}deg;"></div>
  </div>
  <div class="moog-lcd-display">{frequency.toFixed(1)}</div>
</div>
```

### Interactive Rocker Switch

```svelte
<script lang="ts">
  let enabled = $state(false);
  
  function toggle() {
    enabled = !enabled;
  }
</script>

<div class="moog-rocker-control">
  <div class="moog-rocker-label">OSC 3<br>CONTROL</div>
  <div class="moog-rocker-switch {enabled ? 'on' : 'off'}" onclick={toggle}>
    <div class="moog-rocker-bottom"></div>
  </div>
  <div class="moog-rocker-lcd">{enabled ? 'ON' : 'OFF'}</div>
</div>
```

### Complete Oscillator Row

```svelte
<div class="moog-oscillator-row">
  <div class="moog-oscillator-header">OSC 1</div>
  
  <div class="moog-control">
    <div class="moog-control-label">RANGE</div>
    <div class="moog-knob-wrapper">
      <div class="moog-knob" style="--rotation: 45deg;"></div>
    </div>
    <div class="moog-lcd-display">32'</div>
  </div>
  
  <div class="moog-control">
    <div class="moog-control-label moog-control-label-two-line">FREQUENCY</div>
    <div class="moog-knob-wrapper">
      <div class="moog-knob" style="--rotation: 120deg;"></div>
    </div>
    <div class="moog-lcd-display">7.5</div>
  </div>
  
  <div class="moog-control">
    <div class="moog-control-label">WAVEFORM</div>
    <div class="moog-knob-wrapper">
      <div class="moog-knob" style="--rotation: -30deg;"></div>
    </div>
    <div class="moog-lcd-display">2</div>
  </div>
</div>
```

## Troubleshooting

### White dividing lines not showing

Ensure `.moog-panel-content` has `position: relative` and `overflow: visible`.

### OSC 3 switch outside panel

Verify `.moog-panel-content` has correct padding: `0 35px 0 130px`.

### Knob indicator not rotating

Set `--rotation` CSS variable on `.moog-knob` element, not wrapper.

### Controls overlapping

Check that controls have `min-width: 120px` and `max-width: 160px`.

### Gradients not working

Use CSS variables: `style="background: var(--moog-gradient-orange)"`.

## Further Reading

- **Design Specification:** `docs/design-system-spec.md`
- **Visual Reference:** `mocks/mockup.html`
- **Example Component:** `src/lib/components/examples/OscillatorBankExample.svelte`
- **Phase 2 Instructions:** `prompts/phase-2-design-system-implementation.md`
