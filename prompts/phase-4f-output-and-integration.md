# Phase 4F: Output Section & Final Integration

**Goal:** Add the Output section (Master Volume, Power switch, indicator) positioned to the RIGHT of Modifiers, completing the full Minimoog Model D control panel.

## Context
- Phase 4E completed Controllers section (leftmost)
- Current layout: Controllers → Oscillator Bank → Mixer → Modifiers
- Need to add rightmost section: Output (master controls)
- **Final phase:** Complete the Minimoog panel layout

## Visual Layout

**Position:** RIGHT of Modifiers (rightmost section)

```
┌──────────────────────────────────────────────────────────────────────┐
│ [CONTROLLERS] │ [OSC] │ [MIXER] │ [MODIFIERS] │ [OUTPUT]            │
│  Wheels/Knobs │  1,2,3│  5 Cols │   Filter    │  Volume/Power       │
└──────────────────────────────────────────────────────────────────────┘
│ [KEYBOARD - 44 keys spanning full width]                            │
└──────────────────────────────────────────────────────────────────────┘
```

**Add white dividing line** between Modifiers and Output (2px, gradient glow)

## Output Section Specification

### Layout Structure (Vertical)

**Top:** Master Volume Knob
**Middle:** Power Switch
**Top-Center:** Power Indicator (above switch)

### Section Header
- Label: "OUTPUT"
- Font: 16px, 700 weight, 4px letter-spacing, uppercase, white
- Position: Centered at bottom of section

## Control Specifications

### 1. Master Volume Knob

**Purpose:** Final output level control

**Specs:**
- Type: Continuous rotary knob (48px, LARGE)
- Range: 0.0 - 10.0
- LCD Display: Shows value (0.0 - 10.0)
- Label: "VOLUME" (9px, 700 weight, white, uppercase)
- Position: Top of section

**Visual Emphasis:**
- Large knob (48px) to indicate importance
- Prominent positioning
- Same Phase 3 patterns (chrome cap, white marker, 17 ticks)

**Audio Behavior:**
- Final gain stage before audio output
- Scales entire mixed/filtered signal
- Logarithmic mapping (0 = silence, 10 = full volume)
- Smooth gain changes (no zipper noise)

**Formula:**
```
gainLinear = pow(10, (volumeKnob - 10) / 20)  // -∞ dB to 0 dB
outputSignal = inputSignal * gainLinear
```

### 2. Power Switch

**Purpose:** Turn synth on/off

**Specs:**
- Type: Grey rocker switch (ON/OFF)
- Label: "POWER" (9px, 700 weight, white, uppercase)
- Position: Below volume knob, centered

**Behavior:**
- **OFF:** 
  - Audio engine stops processing
  - All oscillators silent
  - Power indicator dark
  - UI remains visible (controls frozen)
- **ON:** 
  - Audio engine active
  - Oscillators generate sound
  - Power indicator glows red
  - All controls responsive

**Implementation:**
- Frontend sends power state to backend
- Backend pauses/resumes audio processing
- UI shows visual feedback (greyed out when off)

### 3. Power Indicator

**Purpose:** Visual feedback for power state

**Specs:**
- Type: Circular indicator lamp
- Size: 12px diameter
- Position: Directly above power switch, centered
- Label: None (function is clear from position)

**Visual States:**
- **OFF:** Dark grey (#2a2a2a), subtle inset shadow
- **ON:** Bright red (#ff3333), outer glow (box-shadow: 0 0 8px rgba(255, 51, 51, 0.8))
- Transition: Smooth 300ms fade

**Component:** Reuse `IndicatorLamp.svelte` from Phase 4C (same as overload indicator)

## Audio Engine Implementation (Backend)

### 1. Master Volume

**Update audio output:**

```go
type AudioOutput struct {
    masterVolume float64  // 0.0 - 10.0
}

func (ao *AudioOutput) ApplyMasterVolume(sample float64) float64 {
    // Logarithmic volume curve (more natural)
    if ao.masterVolume == 0 {
        return 0
    }
    
    // Map 0-10 to -∞ dB to 0 dB
    gainDB := (ao.masterVolume - 10.0) * 2.0  // -20 dB to 0 dB
    gainLinear := math.Pow(10, gainDB / 20.0)
    
    return sample * gainLinear
}
```

### 2. Power Switch

**Update synth engine:**

```go
type Synth struct {
    // ... existing fields
    powerOn bool
}

func (s *Synth) Process() (float64, float64) {
    if !s.powerOn {
        return 0, 0  // Silence when powered off
    }
    
    // Normal audio processing
    // ... oscillators, mixer, filter, VCA, output
}
```

**Power State Management:**
- Save state when powered off (oscillator settings, etc.)
- Restore state when powered on
- No audio glitches during power transition
- Smooth fade-out/fade-in (50ms) to avoid pops

## Frontend Implementation

### OutputSection.svelte

**Purpose:** Container for output controls

**Layout:**
```svelte
<script lang="ts">
  let masterVolume = $state(7.0);
  let powerOn = $state(true);
  
  function handlePowerToggle(on: boolean) {
    powerOn = on;
    // Send to backend
    sendWebSocket({
      type: 'powerUpdate',
      powerOn: on
    });
  }
</script>

<div class="output-section">
  <div class="output-content">
    <!-- Master Volume -->
    <div class="volume-control">
      <RotaryKnob 
        label="VOLUME" 
        size="large"
        bind:value={masterVolume}
        disabled={!powerOn}
      />
    </div>
    
    <!-- Power Indicator (above switch) -->
    <div class="power-indicator-wrapper">
      <IndicatorLamp active={powerOn} />
    </div>
    
    <!-- Power Switch -->
    <div class="power-control">
      <RockerSwitch 
        label="POWER" 
        color="grey"
        bind:value={powerOn}
        on:change={handlePowerToggle}
      />
    </div>
  </div>
  
  <div class="section-header">OUTPUT</div>
</div>
```

**Styling:**
- Vertical flex layout (volume → indicator → switch)
- White dividing line on left edge (separates from Modifiers)
- Larger spacing for volume knob (emphasis)
- Compact power indicator + switch grouping
- Matte black background, stippled texture

**Disabled State (Power OFF):**
```css
.output-section[data-power-off="true"] .volume-control {
  opacity: 0.5;
  pointer-events: none;
}

.output-section[data-power-off="true"] .volume-control .knob {
  filter: grayscale(100%);
}
```

### MainPanel.svelte (Final Integration)

**Purpose:** Complete horizontal panel layout

**Layout:**
```svelte
<script lang="ts">
  import ControllersSection from './ControllersSection.svelte';
  import OscillatorBank from './OscillatorBank.svelte';
  import MixerSection from './MixerSection.svelte';
  import ModifiersSection from './ModifiersSection.svelte';
  import OutputSection from './OutputSection.svelte';
  import Keyboard from './Keyboard.svelte';
  import SynthFrame from './SynthFrame.svelte';
</script>

<SynthFrame>
  <div class="control-panel">
    <div class="panel-sections">
      <ControllersSection />
      <div class="divider"></div>
      
      <OscillatorBank />
      <div class="divider"></div>
      
      <MixerSection />
      <div class="divider"></div>
      
      <ModifiersSection />
      <div class="divider"></div>
      
      <OutputSection />
    </div>
  </div>
  
  <Keyboard />
</SynthFrame>
```

**Divider Styling:**
```css
.divider {
  width: 2px;
  height: calc(100% + 50px);  /* Extend beyond panel */
  margin: -25px 0;
  background: linear-gradient(180deg, 
    rgba(255, 255, 255, 0.3) 0%,
    rgba(255, 255, 255, 0.6) 20%,
    rgba(255, 255, 255, 0.7) 50%,
    rgba(255, 255, 255, 0.6) 80%,
    rgba(255, 255, 255, 0.3) 100%
  );
  box-shadow: 
    0 0 4px rgba(255, 255, 255, 0.4),
    0 0 2px rgba(255, 255, 255, 0.6);
}
```

**Panel Sections Layout:**
```css
.panel-sections {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  justify-content: space-between;
  gap: 0;
  padding: 40px 35px;
  background: #1a1a1a;
  position: relative;
}

/* Stippled texture (Phase 3 pattern) */
.panel-sections::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,...");
  opacity: 0.4;
  mix-blend-mode: overlay;
  pointer-events: none;
}
```

### WebSocket Messages

**Send (Frontend → Backend):**
```json
{
  "type": "outputUpdate",
  "masterVolume": 7.0,
  "powerOn": true
}
```

**Receive (Backend → Frontend):**
```json
{
  "type": "powerStateChange",
  "powerOn": false
}
```

## Testing Requirements

### Unit Tests (Vitest)
- `OutputSection.svelte`:
  - Renders volume knob (48px large)
  - Renders power switch and indicator
  - Indicator syncs with switch state
  - Disabled state when power off
- `MainPanel.svelte`:
  - Renders all 5 sections in correct order
  - White dividing lines between sections
  - Keyboard positioned below panel
  - Responsive layout (scales on smaller screens)

### E2E Tests (Playwright)
- **Master Volume:**
  - Volume at 0 → silence
  - Volume at 5 → moderate level
  - Volume at 10 → full level
  - Smooth volume changes (no clicks)
- **Power Switch:**
  - Toggle OFF → audio stops, indicator dark
  - Toggle ON → audio resumes, indicator glows red
  - Controls greyed out when off
  - Settings preserved when powered off
- **Complete Panel Layout:**
  - All 5 sections visible
  - Proper horizontal alignment
  - White dividing lines visible
  - Keyboard below panel
  - All sections proportionally sized
- **Full Synth Functionality:**
  - Play notes from keyboard
  - Adjust oscillators → sound changes
  - Adjust mixer → balance changes
  - Adjust filter → timbre changes
  - Adjust envelope → shape changes
  - Use pitch/mod wheels → expressive control
  - Adjust master volume → output level changes
  - Power off/on → synth stops/starts

### Visual Regression Tests
- Screenshot comparison with UA manual
- Wood frame and panel proportions
- Section alignment and spacing
- Dividing lines and texture
- Keyboard positioning

### Audio Tests (Manual)
- Master volume matches perceived loudness
- No clipping at max volume (with reasonable settings)
- Power transition smooth (no pops)
- All audio features functional when powered on

## Implementation Steps

1. **Backend: Implement Master Volume**
   - Logarithmic gain curve
   - Final output stage
   - Smooth gain changes

2. **Backend: Implement Power Switch**
   - Start/stop audio processing
   - State preservation
   - Smooth fade-out/fade-in

3. **Frontend: Create OutputSection Component**
   - Large volume knob (48px)
   - Power switch (grey)
   - Power indicator (red lamp)
   - Disabled state styling

4. **Frontend: Create MainPanel Component**
   - Horizontal layout of all 5 sections
   - White dividing lines
   - Stippled panel texture
   - Keyboard positioning

5. **Frontend: Update SynthFrame**
   - Ensure proper wood frame sizing
   - Control panel inset shadows
   - Responsive scaling

6. **Integration:**
   - Connect all sections via WebSocket
   - Test complete signal flow
   - Verify visual layout

7. **Testing:**
   - Unit tests for all new components
   - E2E tests for complete synth functionality
   - Visual regression testing
   - Manual audio and performance testing

8. **Polish:**
   - Fine-tune spacing and alignment
   - Verify all Phase 3 patterns preserved
   - Check responsive behavior
   - Final visual comparison with reference images

## Success Criteria

✅ **Phase 4F Complete When:**
1. Output section visually positioned RIGHT of Modifiers (rightmost section)
2. White dividing line separates Modifiers and Output
3. Master Volume knob (48px large) controls final output level
4. Volume at 0 → silence, Volume at 10 → full output
5. Power switch toggles synth on/off
6. Power indicator glows red when ON, dark when OFF
7. Controls disabled/greyed when power OFF
8. Smooth power transitions (no audio pops)
9. **Complete Panel Layout:**
   - All 5 sections horizontally aligned (Controllers, Oscillator Bank, Mixer, Modifiers, Output)
   - White dividing lines between all sections
   - Proper proportional sizing
   - Matte black panel with stippled texture
   - Wood frame houses panel and keyboard
10. **Complete Minimoog Functionality:**
    - Keyboard highlights played notes
    - Oscillators generate waveforms
    - Mixer controls balance and noise
    - Filter shapes timbre with envelope
    - Loudness envelope shapes volume
    - Controllers provide performance expression
    - Master volume controls output
    - Power switch starts/stops synth
11. All knobs follow Phase 3 patterns (markers, rotation, LCD)
12. All switches follow Phase 3 patterns (color-coded, backlit)
13. E2E tests verify complete synth functionality
14. Visual comparison matches Minimoog Model D aesthetic
15. Synth is musically playable and expressive

## Final Deliverables

### Components (All Phases)
- ✅ Keyboard.svelte (Phase 4A)
- ✅ SynthFrame.svelte (Phase 4A)
- ✅ LoudnessContourSection.svelte (Phase 4B, relocated in 4D)
- ✅ MixerColumn.svelte (Phase 4C)
- ✅ MixerSection.svelte (Phase 4C)
- ✅ IndicatorLamp.svelte (Phase 4C)
- ✅ FilterSection.svelte (Phase 4D)
- ✅ DecaySwitch.svelte (Phase 4D)
- ✅ ModifiersSection.svelte (Phase 4D)
- ✅ PerformanceWheel.svelte (Phase 4E)
- ✅ ControllersSection.svelte (Phase 4E)
- ✅ OutputSection.svelte (Phase 4F)
- ✅ MainPanel.svelte (Phase 4F - integrates all)

### Backend Modules (All Phases)
- ✅ envelope.go (Phase 4B)
- ✅ mixer.go (Phase 4C)
- ✅ noise.go (Phase 4C)
- ✅ filter.go (Phase 4D - Moog ladder filter)
- ✅ glide.go (Phase 4E)
- ✅ modulation.go (Phase 4E)
- ✅ output.go (Phase 4F)

### Tests (All Phases)
- ✅ Unit tests for all components
- ✅ E2E test: Keyboard MIDI highlighting
- ✅ E2E test: Complete synth playability
- ✅ E2E test: Mixer functionality
- ✅ E2E test: Filter and envelope control
- ✅ E2E test: Performance wheels
- ✅ E2E test: Power switch
- ✅ Visual regression tests

### Documentation
- ✅ Phase 4A-4F prompt files (implementation guides)
- Component usage examples
- Audio engine architecture
- Known limitations (for future phases)

---

## Post-Phase 4F: Future Enhancements

**Not included in Phase 4 (potential Phase 5+):**
- Modifications panel (LFO, velocity sensitivity, legato/retrig)
- External input routing (feedback loop)
- Full modulation routing (oscillator pitch mod, filter mod sources)
- MIDI CC mapping
- Preset save/load
- Additional visual polish

**Phase 4F marks completion of the core Minimoog Model D interface and functionality per the Universal Audio manual Main Panel specifications.**

---

**Congratulations!** Phase 4F delivers a fully functional, visually authentic Minimoog Model D synthesizer simulator with complete control over sound synthesis, mixing, filtering, and performance expression.
