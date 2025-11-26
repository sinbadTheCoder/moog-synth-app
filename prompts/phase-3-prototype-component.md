# Moog Synthesizer Simulator - Phase 3: Prototype Component

Implement ONE fully-styled synthesizer component using the design system from Phase 2 as a proof of concept.

## Visual Reference

**PRIMARY REFERENCE:** Use the approved working mockup:
- `mocks/mockup.html` - Working HTML/CSS mockup with complete oscillator bank styling

**SECONDARY REFERENCE:** Reference images for aesthetic validation:
- `prompts/img/Moog-Minimoog-Model-D-7263-Opto-Key-MIDI-5-1.webp`
- `prompts/img/Moog-Minimoog-Model-D-7263-Opto-Key-MIDI-Cover-2 (1).webp`

**CRITICAL:** The component must match `mocks/mockup.html` styling exactly. This mockup was approved in Phase 1 and extracted into the design system in Phase 2.

## Component to Build: Oscillator Row

Create `src/lib/components/synth/OscillatorRow.svelte` matching the approved mockup aesthetic.

## Requirements

### Visual Requirements (from approved mockup)
- **Panel:** Matte black (#1a1a1a) with stippled texture overlay
- **Wood frame:** Dark wood texture background (#523400)
- **White dividing lines:** Vertical gradient lines on left/right of content
- **3 rotary knobs:** Black body with chrome center cap and white indicator line
  - Range control
  - Frequency control
  - Waveform control
- **Labels:** White uppercase labels (9px, 700 weight) above each knob
- **LCD displays:** Red LED text (#FF3333) on black background (#0a0a0a) with recessed effect
- **Oscillator header:** "OSC 1" / "OSC 2" / "OSC 3" centered above row
- **3D depth:** Multi-layer shadows for raised knobs and recessed displays
- **Knob indicators:** White lines rotating to show current value

### Design System Usage (Phase 2)
- **Must use** `.moog-oscillator-row` class for row layout
- **Must use** `.moog-control` class for each control column
- **Must use** `.moog-knob` class for rotary knobs
- **Must use** `.moog-lcd-display` class for value displays
- **Must use** `.moog-control-label` class for labels
- **Must use** `--rotation` CSS variable for knob indicator angle
- **Import** `src/lib/styles/design-system.css` for all base styles
- Colors, spacing, and shadows already defined in Tailwind config

### Functional Requirements
- **Knobs:** Draggable (vertical drag to change value)
- **Value mapping:** Snap to reasonable musical increments
- **LCD display:** Update current value in real-time
- **Events:** Emit parameter change events for audio engine integration
- **TypeScript:** Strict types for all props and events
- **Svelte 5:** Use runes (`$state`, `$derived`, `$effect`, `$props`)

### Implementation Strategy
1. **Start with example:** Reference `src/lib/components/examples/OscillatorBankExample.svelte`
2. **Extract reusable parts:** Create separate knob control component if needed
3. **Use design system classes:** All styling via `.moog-*` classes, no custom CSS
4. **Match mockup exactly:** Visual comparison with `mocks/mockup.html`
5. **Add interactivity:** Knob drag handlers, state management

## Acceptance Criteria
1. ✅ **Visual match:** Component looks identical to `mocks/mockup.html` oscillator row
2. ✅ **Design system usage:** Uses Phase 2 classes exclusively (no custom styles)
3. ✅ **Interactivity:** Knobs respond to mouse drag, values update smoothly
4. ✅ **Code quality:** Clean, follows project conventions, TypeScript strict
5. ✅ **Reusability:** Can instantiate multiple rows (OSC 1, OSC 2, OSC 3)
6. ✅ **Tests:** Basic unit tests for component rendering and interaction

## Deliverable
- `src/lib/components/synth/OscillatorRow.svelte` - Main component
- Optional: `src/lib/components/controls/RotaryKnob.svelte` - Reusable knob if extracted
- `src/lib/components/synth/OscillatorRow.test.ts` - Unit tests
- Update `src/routes/+page.svelte` to demo the component
- Visual validation: Screenshot showing component matches mockup

## Implementation Notes

### Reference Files
- **Mockup HTML:** `mocks/mockup.html` (lines 869-920 for OSC row structure)
- **Design system:** `src/lib/styles/design-system.css` (all classes documented)
- **Usage guide:** `docs/design-system-usage.md` (examples and patterns)
- **Example component:** `src/lib/components/examples/OscillatorBankExample.svelte` (working demo)
- **Tailwind config:** `tailwind.config.js` (color tokens, spacing, shadows)

### Key Pattern from Mockup
```html
<div class="moog-oscillator-row">
  <div class="moog-oscillator-header">OSC 1</div>
  
  <div class="moog-control">
    <div class="moog-control-label">RANGE</div>
    <div class="moog-knob-wrapper">
      <div class="moog-knob" style="--rotation: 45deg;"></div>
    </div>
    <div class="moog-lcd-display">32'</div>
  </div>
  
  <!-- Repeat for FREQUENCY and WAVEFORM controls -->
</div>
```

### Knob Rotation Mapping
```typescript
// Map value (0-10) to rotation (-90° to 270°)
function valueToRotation(value: number, min: number, max: number): number {
  const percentage = (value - min) / (max - min);
  return -90 + (percentage * 360);
}
```

---

## Critical Checkpoint
This validates the design system implementation from Phase 2. The component should:
- Use ONLY the `.moog-*` classes from Phase 2 (no custom CSS needed)
- Look identical to the approved mockup
- Be fully interactive with smooth knob dragging
- Serve as a template for building the complete synthesizer

**Success criteria:** If this component matches the mockup and uses the design system correctly, Phase 2 was successful and Phase 4 (full application) can proceed with confidence.

Once this component is approved, proceed to Phase 4: Full Application.
