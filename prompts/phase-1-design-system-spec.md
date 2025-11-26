# Moog Synthesizer Simulator - Phase 1: Design System Specification

## Verified Design System - Based on mockup.html validation

This specification documents the finalized design decisions from the Phase 1.5 mockup validation process. All values have been tested and approved.

---

## 1. Color Palette

### Panel Colors
```css
--panel-black: #1a1a1a;          /* Main panel background - matte black */
--panel-texture-opacity: 1.0;     /* Stippled texture visibility */
```

### Knob Colors
```css
--knob-black: #0a0a0a;           /* Knob base (dark end of gradient) */
--knob-black-light: #2a2a2a;     /* Knob highlight (light end of gradient) */
--knob-chrome: #e8e8e8;          /* Chrome center cap */
--knob-indicator: #ffffff;        /* White indicator line */
```

### Text & Labels
```css
--label-white: #ffffff;          /* All labels and control text */
--marker-white: #ffffff;         /* Tick marks and position labels */
```

### LCD Display
```css
--lcd-background: #0a0a0a;       /* Dark LCD screen background */
--lcd-text: #FF3333;             /* Red LED-style text */
--lcd-glow: rgba(255, 51, 51, 0.3); /* Inner red glow */
```

### Borders & Shadows
```css
--border-dark: #000000;          /* Darkest borders */
--border-medium: #0a0a0a;        /* Medium borders (top/left bevel) */
--border-light: #1a1a1a;         /* Light borders (bottom/right bevel) */
```

---

## 2. Typography

### Font Families
```css
--font-labels: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
--font-lcd: 'Courier New', 'Courier', monospace;
```

### Font Sizing
```css
--font-size-heading: 11px;       /* Section headers (OSCILLATOR BANK) */
--font-size-label: 9px;          /* Control labels (RANGE, WAVEFORM, FREQUENCY) */
--font-size-marker: 7px;         /* Knob position labels (32', 16', 8', etc.) */
--font-size-lcd: 10px;           /* LCD display values */
```

### Font Weights & Styles
```css
--font-weight-heading: 700;
--font-weight-label: 700;
--font-weight-marker: 600;
--font-weight-lcd: 700;

--letter-spacing-heading: 1.2px;
--letter-spacing-label: 0.5px;
--letter-spacing-lcd: 1.5px;
```

---

## 3. Component Specifications

### Rotary Knobs

#### Standard Knob (Frequency)
- **Dimensions:** 38px × 38px
- **Background:** Radial gradient from `#2a2a2a` (at 35% 35%) to `#0a0a0a` (at 70%)
- **Chrome Center Cap:** 16px × 16px, `#e8e8e8`, centered
- **Indicator Line:** 2px wide, 14px tall, white, positioned at top center
- **Shadows:**
  - Outer: `0 3px 6px rgba(0,0,0,0.6)`, `0 1px 2px rgba(0,0,0,0.4)`
  - Inset: `inset 0 -2px 4px rgba(0,0,0,0.5)`, `inset 0 1px 2px rgba(255,255,255,0.15)`
- **Hover:** `filter: brightness(1.1)`

#### Large Knob (Range/Waveform)
- **Dimensions:** 48px × 48px
- **Chrome Center Cap:** 20px × 20px
- **Indicator Line:** 2px wide, 18px tall
- **All other properties same as standard knob**

#### Knob Rotation
- CSS custom property: `--rotation` (e.g., `--rotation: 60deg`)
- Transform applied to indicator line only

### Knob Markers (SVG)

#### Range/Waveform Knobs (Discrete Positions)
- **Arc:** 285° to 75° (9:30 to 2:30 clock positions, spanning top)
- **Positions:** 6 discrete detent positions
- **Markers:** 
  - Tick lines from knob edge (24px radius) extending 5px outward
  - Labels or waveform symbols 10px beyond tick ends (no dots)
- **Range Labels:** `32'`, `16'`, `8'`, `4'`, `2'`, `1'`
- **Waveform Symbols:** SVG paths (see Waveform Symbol Specifications below)
- **Colors:** White (`#ffffff`)
- **Line Width:** 0.5px (ticks), 1px (waveforms)

#### Frequency Knobs (Continuous Scale)
- **Arc:** 110° to 70° (wrapping through 270° at top for midpoint)
- **Positions:** 17 tick marks (-8 to +8)
- **Labels:** Odd values only (-7, -5, -3, -1, +1, +3, +5, +7)
- **Tick Marks:** 
  - From knob edge (24px radius) extending 5px outward
  - No dots, just lines
- **Label Offset:** 15px from knob center
- **Colors:** White (`#ffffff`)
- **Line Width:** 0.5px
- **Font Size:** 7px

### Waveform Symbol Specifications (SVG Paths)

All waveforms rendered as stroke-only (no fill), white color, 1px stroke width:

#### Triangle
```
Path: M x1 y_mid L x1+w/4 y_top L x1+w/2 y_mid L x1+3w/4 y_bot L x1+w y_mid
Description: Continuous zigzag /\/\ pattern
```

#### Triangle/Sawtooth (OSC 1 & 2 only)
```
Path: M x1 y_mid L x1+w/3 y_top L x1+2w/3 y_mid L x1+w y_top
Description: Hybrid /\/‾ pattern
```

#### Sawtooth
```
Path: M x1 y_bot L x1+w/2 y_top L x1+w/2 y_bot L x1+w y_top L x1+w y_bot
Description: Rising ramp /|/| pattern
```

#### Reverse Sawtooth (OSC 3 only)
```
Path: M x1 y_top L x1 y_bot L x1+w/2 y_top L x1+w/2 y_bot L x1+w y_top
Description: Falling ramp \|\| pattern
```

#### Square Wave
```
Path: M x1 y_bot L x1 y_top L x1+w/2 y_top L x1+w/2 y_bot L x1+w y_bot L x1+w y_top
Description: 50% duty cycle ‾|_|‾ pattern
```

#### Wide Pulse
```
Path: M x1 y_bot L x1 y_top L x1+0.7w y_top L x1+0.7w y_bot L x1+w y_bot L x1+w y_top
Description: ~70% duty cycle ‾‾|_|‾ pattern
```

#### Narrow Pulse
```
Path: M x1 y_bot L x1 y_top L x1+0.3w y_top L x1+0.3w y_bot L x1+w y_bot L x1+w y_top
Description: ~30% duty cycle ‾|___|‾ pattern
```

**Waveform Dimensions:**
- Width: 10px
- Height: 7px
- Centered on marker position

### LCD Value Displays

#### Dimensions & Spacing
- **Padding:** 6px vertical, 10px horizontal
- **Margin:** 12px from knob wrapper (prevents marker overlap)
- **Border Radius:** 2px

#### Recessed Effect
```css
box-shadow:
  /* Deep inset shadows */
  inset 0 3px 6px rgba(0, 0, 0, 0.9),
  inset 0 1px 2px rgba(0, 0, 0, 0.7),
  inset 2px 2px 4px rgba(0, 0, 0, 0.6),
  inset -2px -2px 4px rgba(255, 255, 255, 0.03),
  /* Inner red glow */
  inset 0 0 8px rgba(255, 51, 51, 0.3),
  /* Subtle edge highlights */
  0 1px 0 rgba(255, 255, 255, 0.05),
  0 -1px 0 rgba(0, 0, 0, 0.5);
```

#### Beveled Border
- Top/Left: `#0a0a0a` (darker - creates depth)
- Bottom/Right: `#1a1a1a` (lighter - simulates light)
- Base: `#000000`

#### Text Styling
- Color: `#FF3333` (red)
- Font: `'Courier New', 'Courier', monospace`
- Size: `10px`
- Weight: `700`
- Letter Spacing: `1.5px`
- Text Shadow: `0 0 4px rgba(255, 51, 51, 0.8)` (red glow)

---

## 4. Panel Texture

### Stippled/Matte Black Finish

The panel uses an SVG fractal noise filter to create a pronounced stippled texture:

```css
background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='2.5' numOctaves='6' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1.0'/%3E%3C/svg%3E");
```

**Parameters:**
- `baseFrequency`: `2.5` (fine grain size)
- `numOctaves`: `6` (high detail)
- `opacity`: `1.0` (full strength on both SVG and pseudo-element)
- `mix-blend-mode`: `overlay`

This creates a highly visible, realistic matte black stippled surface matching authentic Minimoog hardware.

---

## 5. Layout & Spacing

### Oscillator Bank Panel Layout

#### Wood Frame Context
- **Background:** Realistic wood texture image (`dark-wood.png`)
- **Alternative:** `background-color: #523400` with texture overlay
- **Box Shadow:** Inset shadows for depth (`inset 0 2px 6px rgba(0,0,0,0.4)`)

#### Black Panel Container
- **Background:** `#1a1a1a` (matte black)
- **Margins:** `-15px 0` (extends slightly into wood frame)
- **Padding:** `40px 0` (vertical only)
- **Box Shadow:** Deep inset shadows to create recessed-into-wood effect:
  ```css
  inset 0 4px 12px rgba(0, 0, 0, 0.8),
  inset 0 -2px 8px rgba(0, 0, 0, 0.6),
  inset 2px 0 8px rgba(0, 0, 0, 0.5),
  inset -2px 0 8px rgba(0, 0, 0, 0.5),
  inset 0 1px 2px rgba(0, 0, 0, 0.9),
  0 2px 4px rgba(0, 0, 0, 0.3)
  ```
- **Display:** `flex` with `justify-content: center`

#### Panel Content Wrapper
- **Width:** `fit-content` (wraps controls tightly)
- **Padding:** `0 35px 0 130px` (left padding reserves space for OSC 3 switch)
- **Overflow:** `visible` (allows switch to extend beyond)

#### White Vertical Dividing Lines
- **Position:** Pseudo-elements (`::before` and `::after`) on panel-content
- **Dimensions:** 2px wide, extends from `-25px` to `-25px` (beyond content)
- **Position:** 
  - Left: `35px` from left edge (leaves space for switch)
  - Right: `10px` from right edge (clearance from controls)
- **Background:** Vertical gradient:
  ```css
  linear-gradient(180deg,
    rgba(255, 255, 255, 0.3) 0%,
    rgba(255, 255, 255, 0.6) 20%,
    rgba(255, 255, 255, 0.7) 50%,
    rgba(255, 255, 255, 0.6) 80%,
    rgba(255, 255, 255, 0.3) 100%
  )
  ```
- **Box Shadow:** `0 0 4px rgba(255,255,255,0.4), 0 0 2px rgba(255,255,255,0.6)` (glow effect)
- **z-index:** `10` (appears above content)

### Oscillator Row Layout

#### Standard Rows (OSC 1 & 2)
- **Display:** `flex`
- **Direction:** `row`
- **Gap:** `0` (spacing handled by flex distribution)
- **Justify Content:** `space-between`
- **Align Items:** `flex-start`
- **Width:** `100%`
- **Padding Top:** `18px` (space for oscillator header)

#### OSC 3 Row (with Switch)
- **Structure:** Same as standard rows, but contains `.osc3-controls` wrapper
- **Switch:** Absolutely positioned at `left: -70px` (outside the controls wrapper)
- **Controls Wrapper:** 
  - Display: `flex`
  - Gap: `0`
  - Justify Content: `space-between`
  - Width: `100%`
  - Position: `relative` (positioning context for OSC 3 header)

#### Oscillator Headers
- **Font Size:** `10px`
- **Font Weight:** `700`
- **Letter Spacing:** `1px`
- **Color:** `#ffffff`
- **Position:** `absolute`
- **Standard (OSC 1 & 2):** `left: 50%; transform: translateX(-50%)` (centered on row)
- **OSC 3:** `left: auto; right: 50%; transform: translateX(50%)` (centered on controls wrapper, not including switch)

### Control Columns

#### Individual Control Dimensions
- **Display:** `flex`
- **Direction:** `column`
- **Align Items:** `center`
- **Flex:** `1 1 0` (equal flex basis for consistent spacing)
- **Min Width:** `120px` (prevents label overlap)
- **Max Width:** `160px` (maintains compact layout)
- **Gap:** `8px` (between child elements)
- **Padding:** `10px 0 4px 0`

This ensures:
- Knob centers are evenly spaced horizontally
- Vertical alignment maintained across all three oscillator rows
- Labels and value displays don't overlap
- Consistent spacing regardless of label text length

### Control Spacing
```css
--control-gap: 10px;             /* Gap between controls */
--control-padding-top: 12px;     /* Top padding (label clearance) */
--control-padding-bottom: 8px;   /* Bottom padding */

--knob-wrapper-margin-top: 8px;  /* Space between label and knob */
--knob-wrapper-margin-bottom: 12px; /* Space before LCD (prevents marker overlap) */
```

### Section Layout
- **Section Header:** 11px font, 700 weight, 1.2px letter-spacing
- **Oscillator Bank:** Vertical flex layout, 12px gap between rows
- **Control Grouping:** Horizontal flex distribution with equal spacing

---

## 6. OSC 3 Control Rocker Switch

### Physical Specifications
- **Dimensions:** 40px wide × 60px tall
- **Design:** Two-part rocker (top and bottom halves)
- **Color:** Rich orange gradient (6 color stops)
- **Position:** Left of OSC 3 Range knob, absolutely positioned at `left: -70px`

### Visual Design

#### Container
```css
.rocker-switch {
  width: 40px;
  height: 60px;
  background: linear-gradient(180deg, #0a0a0a 0%, #1a1a1a 50%, #0a0a0a 100%);
  border-radius: 4px;
  border: 1px solid #000000;
  perspective: 200px;
  overflow: hidden;
}
```

#### Top Half (Orange - ON position)
```css
.rocker-switch::after {
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  height: calc(50% - 3px);
  background: linear-gradient(135deg,
    #FF9F5A 0%,
    #FF8C42 20%,
    #FF7A2A 40%,
    #FF6B1A 60%,
    #E85A0A 80%,
    #C04808 100%
  );
  border-radius: 3px 3px 0 0;
  border: 1px solid rgba(255, 140, 66, 0.3);
}
```

#### Bottom Half (Dark gray - OFF position)
```css
.rocker-bottom {
  position: absolute;
  bottom: 2px;
  left: 2px;
  right: 2px;
  height: calc(50% - 3px);
  background: linear-gradient(135deg, #3a3a3a 0%, #2a2a2a 50%, #1a1a1a 100%);
  border-radius: 0 0 3px 3px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
```

#### Center Divider Line
```css
.rocker-switch::before {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  background: #000;
  transform: translateY(-50%);
  z-index: 5;
}
```

### 3D Effects

#### ON State (top pressed in)
```css
.rocker-switch.on::after {
  transform: rotateX(12deg) translateY(2px);
  transform-origin: bottom center;
  box-shadow:
    0 3px 6px rgba(0, 0, 0, 0.5),
    inset 0 2px 3px rgba(255, 255, 255, 0.4),
    inset 0 -1px 2px rgba(0, 0, 0, 0.3);
}

.rocker-switch.on .rocker-bottom {
  transform: rotateX(-8deg) translateY(-1px);
  transform-origin: top center;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.3),
    inset 0 1px 2px rgba(255, 255, 255, 0.08),
    inset 0 -1px 2px rgba(0, 0, 0, 0.2);
}
```

#### OFF State (bottom pressed in)
```css
.rocker-switch.off::after {
  transform: rotateX(-8deg) translateY(-1px);
  transform-origin: bottom center;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.3),
    inset 0 1px 2px rgba(255, 140, 66, 0.3),
    inset 0 -1px 2px rgba(0, 0, 0, 0.2);
}

.rocker-switch.off .rocker-bottom {
  transform: rotateX(12deg) translateY(2px);
  transform-origin: top center;
  box-shadow:
    0 3px 6px rgba(0, 0, 0, 0.5),
    inset 0 2px 3px rgba(255, 255, 255, 0.1),
    inset 0 -1px 2px rgba(0, 0, 0, 0.3);
}
```

### Label & LCD Display

#### Switch Label
- **Text:** "OSC 3\nCONTROL" (two lines)
- **Font Size:** `8px`
- **Font Weight:** `700`
- **Letter Spacing:** `0.5px`
- **Color:** `#ffffff`
- **Position:** Above switch
- **Max Width:** `80px`
- **Line Height:** `1.3`

#### LCD State Display
- **Position:** Below switch
- **Text:** "ON" or "OFF"
- **Styling:** Same as value displays (red LED text, recessed effect)
- **Font Size:** `10px`
- **Background:** `#0a0a0a`
- **Text Color:** `#FF3333`
- **Padding:** `4px 8px`

### Functionality
- **ON:** Oscillator 3 follows keyboard control (normal operation)
- **OFF:** Oscillator 3 runs free as fixed pitch/modulation source (released from MIDI control)

### Layout Integration
- **Position:** Absolutely positioned relative to OSC 3 row
- **Left Offset:** `-70px` (positions to left of Range knob)
- **Top Offset:** `18px` (aligns with knob vertical position)
- **Not in flex flow:** Doesn't affect knob alignment
- **Inside panel:** Sits between left edge and white dividing line

---

## 7. Control Behavior Specifications

### Range Knob
- **Type:** Discrete detent positions (snaps to each value)
- **Positions:** 6 values (32', 16', 8', 4', 2', 1')
- **Rotation:** 210° total arc (285° to 75°)
- **Step:** 42° between positions

### Waveform Knob
- **Type:** Discrete detent positions (snaps to each value)
- **OSC 1 & 2 Positions:** Triangle, Tri/Saw, Sawtooth, Square, Wide Pulse, Narrow Pulse
- **OSC 3 Positions:** Triangle, Tri/Saw, **Reverse Sawtooth**, Square, Wide Pulse, Narrow Pulse
- **Rotation:** 210° total arc (285° to 75°)
- **Step:** 42° between positions
- **Visual:** SVG waveform symbols instead of text labels

### Frequency Knob
- **Type:** Continuous (smooth rotation)
- **Range:** -8 to +8
- **Rotation:** 320° total arc (110° to 70° wrapping through 270°)
- **Display:** Numeric value (e.g., `-0.3`, `+0.2`, `0`)

---

## 7. CSS Custom Properties (Design Tokens)

```css
:root {
  /* Colors */
  --panel-black: #1a1a1a;
  --knob-black: #0a0a0a;
  --knob-black-light: #2a2a2a;
  --knob-chrome: #e8e8e8;
  --knob-indicator: #ffffff;
  --label-white: #ffffff;
  --marker-white: #ffffff;
  --lcd-background: #0a0a0a;
  --lcd-text: #FF3333;
  --border-dark: #000000;
  --border-medium: #0a0a0a;
  --border-light: #1a1a1a;
  
  /* Typography */
  --font-labels: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  --font-lcd: 'Courier New', 'Courier', monospace;
  --font-size-heading: 11px;
  --font-size-label: 9px;
  --font-size-marker: 7px;
  --font-size-lcd: 10px;
  --font-weight-heading: 700;
  --font-weight-label: 700;
  --font-weight-marker: 600;
  --font-weight-lcd: 700;
  
  /* Spacing */
  --control-gap: 10px;
  --control-padding-top: 12px;
  --control-padding-bottom: 8px;
  --knob-wrapper-margin-top: 8px;
  --knob-wrapper-margin-bottom: 12px;
  
  /* Dimensions */
  --knob-size-standard: 38px;
  --knob-size-large: 48px;
  --knob-chrome-standard: 16px;
  --knob-chrome-large: 20px;
  --knob-radius: 24px;
}
```

---

## 8. Implementation Notes

### JavaScript-Generated SVG Markers

Knob position markers are generated dynamically using JavaScript for precision:

1. **Calculate positions** using trigonometry (angle to x/y coordinates)
2. **Handle arc wrapping** when crossing 0°/360°
3. **Generate tick lines** from knob edge outward
4. **Add position dots** at tick ends (for Range/Waveform only)
5. **Place labels/symbols** at appropriate offset from center
6. **Insert SVG** into marker container on DOMContentLoaded

### Marker Calculation Pattern
```javascript
const centerX = 55, centerY = 55;
const knobRadius = 24;
const tickLength = 5;
const labelOffset = 10; // or 15 for frequency

for (let i = 0; i < numPositions; i++) {
  let angle = startAngle + (i * totalAngle / (numPositions - 1));
  if (angle >= 360) angle -= 360;
  const rad = (angle * Math.PI) / 180;
  
  const tickStartX = centerX + knobRadius * Math.cos(rad);
  const tickStartY = centerY + knobRadius * Math.sin(rad);
  // ... generate SVG elements
}
```

---

## Checkpoint: Design System Approved ✓

All specifications validated through mockup.html. Ready for Phase 2: Tailwind + CSS implementation.
