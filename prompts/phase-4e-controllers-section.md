# Phase 4E: Controllers Section

**Goal:** Add the Controllers section (Master Tune, Glide, Modulation Mix, Pitch/Mod wheels) positioned to the LEFT of Oscillator Bank, establishing the leftmost controls of the Minimoog.

## Context
- Phase 4D completed Modifiers section (Filter + Contours)
- Current panel layout: Oscillator Bank → Mixer → Modifiers
- Need to add leftmost section: Controllers (performance controls)

## Visual Layout

**Position:** LEFT of Oscillator Bank (leftmost section)

```
┌────────────────────────────────────────────────────────────────────┐
│ [CONTROLLERS] │ [OSC BANK] │ [MIXER] │ [MODIFIERS] │ [OUTPUT]     │
│  Wheels/Knobs │  OSC 1,2,3 │  5 Cols │   Filter    │  (Phase 4F)  │
└────────────────────────────────────────────────────────────────────┘
```

**Add white dividing line** between Controllers and Oscillator Bank (2px, gradient glow)

## Controllers Section Specification

### Layout Structure (Vertical)

**Top Section: Knobs**
1. Master Tune
2. Glide
3. Modulation Mix

**Middle Section: Switch**
4. Glide Switch

**Bottom Section: Performance Wheels**
5. Pitch Wheel
6. Mod Wheel

### Section Header
- Label: "CONTROLLERS"
- Font: 16px, 700 weight, 4px letter-spacing, uppercase, white
- Position: Centered at bottom of section

## Control Specifications

### 1. Master Tune Knob

**Purpose:** Overall tuning for all oscillators (A4 reference frequency)

**Specs:**
- Type: Continuous rotary knob (38px)
- Range: 420 Hz - 460 Hz (default 440 Hz = A4)
- LCD Display: Shows frequency (e.g., "440.0 Hz")
- Label: "TUNE" (9px, 700 weight, white, uppercase)
- Position: Top of section

**Audio Behavior:**
- Shifts all oscillator frequencies proportionally
- A4 (MIDI note 69) plays at the tuned frequency
- Other notes scale relative to A4

**Formula:**
```
frequency = baseFrequency * (tuneHz / 440.0)
```

### 2. Glide Knob

**Purpose:** Portamento time (pitch glide between notes)

**Specs:**
- Type: Continuous rotary knob (38px)
- Range: 0.0 - 10.0 (maps to 0ms - 5000ms glide time)
- LCD Display: Shows value (0.0 - 10.0)
- Label: "GLIDE" (9px, 700 weight, white, uppercase)
- Position: Below Master Tune

**Audio Behavior:**
- Smooth pitch transition from previous note to new note
- 0 = instant pitch change (no glide)
- 10 = ~5 second glide time
- Exponential curve (faster at start, slower near target)
- Only active when Glide Switch is ON

### 3. Glide Switch

**Purpose:** Enable/disable glide effect

**Specs:**
- Type: Grey rocker switch (ON/OFF)
- Label: "GLIDE" (9px, 700 weight, white, uppercase)
- Position: Below Glide knob
- Behavior:
  - OFF: Instant pitch changes (no glide)
  - ON: Glide enabled (uses Glide knob time)

### 4. Modulation Mix Knob

**Purpose:** Balance between two modulation sources (OSC 3 vs Noise)

**Specs:**
- Type: Continuous rotary knob (38px)
- Range: 0.0 - 10.0
- LCD Display: Shows value (0.0 - 10.0)
- Label: "MODULATION MIX" (9px, 700 weight, white, uppercase, two lines)
- Position: Below Glide switch

**Audio Behavior:**
- 0.0: Pure OSC 3 modulation
- 5.0: Equal mix of OSC 3 and Noise
- 10.0: Pure Noise modulation
- Used by mod wheel and Filter Modulation switch (Phase 4D)
- **Note:** Full modulation routing comes in Phase 4F

### 5. Pitch Wheel

**Purpose:** Performance control for pitch bends (spring-return)

**Specs:**
- Type: Vertical performance wheel (150px tall)
- Range: -1.0 (down) to +1.0 (up), center = 0.0
- Visual: Black rectangular track, white marker line
- No LCD display (traditional wheel behavior)
- Label: "PITCH" (9px, 700 weight, white, uppercase)
- Position: Bottom left of section

**Behavior:**
- **Spring-return:** Returns to center (0.0) when mouse released
- Up: Bend pitch up (default ±7 semitones, configurable in Phase 4F)
- Down: Bend pitch down
- Center: No pitch change (0 semitones)
- Smooth visual return animation (300ms spring ease)

**Audio Behavior:**
```
bendAmount = pitchWheelValue * bendRange  // bendRange = 7 semitones default
frequency = baseFrequency * pow(2, bendAmount / 12)
```

### 6. Mod Wheel

**Purpose:** Performance control for modulation depth (stays at position)

**Specs:**
- Type: Vertical performance wheel (150px tall)
- Range: 0.0 (bottom) to 1.0 (top)
- Visual: Black rectangular track, white marker line
- No LCD display
- Label: "MOD" (9px, 700 weight, white, uppercase)
- Position: Bottom right of section (next to Pitch wheel)

**Behavior:**
- **Stays at position:** Does NOT return to bottom when released
- Bottom: No modulation (0.0)
- Top: Full modulation (1.0)
- Smooth drag interaction

**Audio Behavior:**
- Controls depth of modulation sources (Modulation Mix output)
- Used by Filter Modulation (Phase 4D)
- Used by Oscillator Modulation (Phase 4F)

## Audio Engine Implementation (Backend)

### 1. Master Tune

**Update synth voice:**

```go
type Synth struct {
    // ... existing fields
    masterTune float64  // 420 - 460 Hz
}

func (s *Synth) CalculateFrequency(midiNote int) float64 {
    // Standard MIDI to frequency (assuming A4 = 440Hz)
    baseFreq := 440.0 * math.Pow(2, float64(midiNote - 69) / 12.0)
    
    // Apply master tune offset
    tuneRatio := s.masterTune / 440.0
    
    return baseFreq * tuneRatio
}
```

### 2. Glide (Portamento)

**Create `glide.go`:**

```go
type Glide struct {
    currentFreq float64
    targetFreq  float64
    glideTime   float64  // Seconds
    enabled     bool
    sampleRate  float64
}

func (g *Glide) SetTarget(targetFreq float64) {
    if !g.enabled {
        g.currentFreq = targetFreq
    }
    g.targetFreq = targetFreq
}

func (g *Glide) Process() float64 {
    if !g.enabled || g.currentFreq == g.targetFreq {
        return g.currentFreq
    }
    
    // Exponential glide (faster near start, slower near end)
    difference := g.targetFreq - g.currentFreq
    glideFactor := 1.0 - math.Exp(-1.0 / (g.glideTime * g.sampleRate))
    g.currentFreq += difference * glideFactor
    
    return g.currentFreq
}
```

### 3. Pitch Bend

**Update synth voice:**

```go
type Synth struct {
    // ... existing fields
    pitchBend float64  // -1.0 to +1.0
    bendRange float64  // Semitones (default 7)
}

func (s *Synth) ApplyPitchBend(baseFreq float64) float64 {
    bendSemitones := s.pitchBend * s.bendRange
    return baseFreq * math.Pow(2, bendSemitones / 12.0)
}
```

### 4. Modulation Mix

**Create modulation bus:**

```go
type ModulationBus struct {
    osc3Signal  float64
    noiseSignal float64
    mixAmount   float64  // 0.0 - 10.0
    modWheel    float64  // 0.0 - 1.0
}

func (mb *ModulationBus) GetModulation() float64 {
    // Mix between OSC 3 and Noise
    osc3Weight := 1.0 - (mb.mixAmount / 10.0)
    noiseWeight := mb.mixAmount / 10.0
    
    mixed := (mb.osc3Signal * osc3Weight) + (mb.noiseSignal * noiseWeight)
    
    // Scale by mod wheel
    return mixed * mb.modWheel
}
```

## Frontend Implementation

### PerformanceWheel.svelte

**Purpose:** Reusable vertical wheel component

**Props:**
```typescript
{
  label: string;
  value: number;           // Current position (0.0 - 1.0)
  springReturn?: boolean;  // True for pitch, false for mod
  bipolar?: boolean;       // True for pitch (-1 to +1), false for mod (0 to 1)
}
```

**Behavior:**
- Click-drag vertically to change value
- Arrow keys: up/down (increment by 0.01)
- Scroll wheel: fine adjustment
- Spring-return (pitch): Animates back to center on mouse up
- Normal (mod): Stays at position

**Visual:**
- Height: 150px
- Track: Black (#0a0a0a), 20px wide, rounded ends
- Marker: White horizontal line (2px, 30px wide)
- Marker position: Maps to value (top = 1.0, bottom = 0.0 or -1.0)
- Smooth transitions (100ms for drag, 300ms for spring-return)

**Spring-Return Animation:**
```svelte
<script lang="ts">
  let isDragging = $state(false);
  let value = $state(0.0);
  
  function handleMouseUp() {
    isDragging = false;
    if (springReturn) {
      // Animate back to center
      value = bipolar ? 0.0 : 0.0;
    }
  }
</script>

<div 
  class="wheel" 
  class:spring-return={springReturn && !isDragging}
  on:mouseup={handleMouseUp}
>
  <div class="marker" style="top: {markerPosition}%"></div>
</div>

<style>
  .marker {
    transition: top 0.1s ease;
  }
  
  .spring-return .marker {
    transition: top 0.3s cubic-bezier(0.5, 1.5, 0.5, 1);
  }
</style>
```

### ControllersSection.svelte

**Purpose:** Container for all controller controls

**Layout:**
```svelte
<div class="controllers-section">
  <div class="controllers-content">
    <!-- Top: Knobs -->
    <div class="knobs-stack">
      <RotaryKnob 
        label="TUNE" 
        bind:value={masterTune} 
        min={420} max={460}
        displayUnit="Hz"
      />
      <RotaryKnob label="GLIDE" bind:value={glideAmount} />
      <RockerSwitch label="GLIDE" color="grey" bind:value={glideOn} />
      <RotaryKnob 
        label="MODULATION MIX" 
        labelLines={2}
        bind:value={modMix} 
      />
    </div>
    
    <!-- Bottom: Wheels -->
    <div class="wheels-row">
      <PerformanceWheel 
        label="PITCH" 
        bind:value={pitchBend}
        springReturn={true}
        bipolar={true}
      />
      <PerformanceWheel 
        label="MOD" 
        bind:value={modWheel}
        springReturn={false}
        bipolar={false}
      />
    </div>
  </div>
  
  <div class="section-header">CONTROLLERS</div>
</div>
```

**Styling:**
- Vertical flex layout (knobs stack above wheels)
- White dividing line on right edge (separates from Oscillator Bank)
- Compact spacing (wheels close together)
- Matte black background, stippled texture

### WebSocket Messages

**Send (Frontend → Backend):**
```json
{
  "type": "controllerUpdate",
  "masterTune": 440.0,
  "glideAmount": 3.5,
  "glideEnabled": true,
  "modulationMix": 5.0,
  "pitchBend": 0.0,
  "modWheel": 0.7
}
```

## Testing Requirements

### Unit Tests (Vitest)
- `PerformanceWheel.svelte`:
  - Renders with correct height (150px)
  - Marker positioned correctly for value
  - Spring-return animates to center
  - Normal wheel stays at position
  - Bipolar mode: -1.0 to +1.0
  - Unipolar mode: 0.0 to 1.0
- `ControllersSection.svelte`:
  - Renders all 3 knobs + 1 switch + 2 wheels
  - Emits correct WebSocket messages
  - Layout stacks correctly (knobs above wheels)

### E2E Tests (Playwright)
- **Master Tune:**
  - Adjust to 430 Hz → all notes lower
  - Adjust to 450 Hz → all notes higher
  - Reset to 440 Hz → standard pitch
- **Glide:**
  - Glide switch OFF → instant pitch changes
  - Glide switch ON + Glide knob 0 → instant pitch changes
  - Glide switch ON + Glide knob 5 → smooth pitch transitions
  - Glide switch ON + Glide knob 10 → very slow glides
- **Pitch Wheel:**
  - Drag up → pitch bends up
  - Drag down → pitch bends down
  - Release → returns to center (spring animation)
  - Center position → no pitch change
- **Mod Wheel:**
  - Drag up → modulation increases
  - Release → stays at position (no spring)
  - Bottom → no modulation
  - Top → full modulation
- **Modulation Mix:**
  - Adjust knob → changes modulation character
  - Use with Filter Modulation (Phase 4D)
- **Visual Layout:**
  - Controllers section positioned LEFT of Oscillator Bank
  - White dividing line visible
  - Knobs stacked vertically
  - Wheels side-by-side at bottom
  - Section header at bottom

### Audio Tests (Manual)
- Master tune with reference tuner (A4 = 440 Hz)
- Glide portamento sounds musical
- Pitch bend smooth and accurate (±7 semitones)
- Mod wheel controls filter modulation depth

## Implementation Steps

1. **Backend: Implement Master Tune**
   - Update frequency calculation
   - Apply tune ratio to all oscillators
   - Unit tests for frequency accuracy

2. **Backend: Implement Glide**
   - Exponential glide algorithm
   - Enable/disable switch
   - Smooth transitions without artifacts

3. **Backend: Implement Pitch Bend**
   - Real-time frequency modulation
   - Configurable bend range
   - Smooth pitch changes

4. **Backend: Implement Modulation Bus**
   - Mix OSC 3 and Noise
   - Scale by mod wheel
   - Route to filter modulation (Phase 4D)

5. **Frontend: Create PerformanceWheel Component**
   - Vertical slider visual
   - Spring-return variant (pitch)
   - Normal variant (mod)
   - Smooth animations

6. **Frontend: Create ControllersSection Component**
   - 3 knobs + 1 switch + 2 wheels
   - Vertical stack layout
   - White dividing line

7. **Integration:**
   - Position Controllers LEFT of Oscillator Bank
   - Update main panel layout
   - WebSocket message handling

8. **Testing:**
   - Unit tests for components
   - E2E tests for controller functionality
   - Manual audio and pitch testing

## Success Criteria

✅ **Phase 4E Complete When:**
1. Controllers section visually positioned LEFT of Oscillator Bank (leftmost section)
2. White dividing line separates Controllers and Oscillator Bank
3. Master Tune knob controls overall tuning (420-460 Hz range)
4. A4 plays at tuned frequency (verify with reference tone)
5. Glide knob controls portamento time (0-10 range)
6. Glide switch enables/disables glide effect
7. Glide sounds musical (smooth exponential curves)
8. Pitch wheel bends pitch up/down (±7 semitones default)
9. Pitch wheel returns to center with spring animation
10. Mod wheel controls modulation depth (0.0-1.0)
11. Mod wheel stays at position (no spring-return)
12. Modulation Mix knob balances OSC 3 vs Noise modulation
13. Mod wheel affects filter modulation depth (Phase 4D filter)
14. All knobs follow Phase 3 patterns (38px, markers, LCD)
15. Pitch/Mod wheels have smooth interaction (150px tall)
16. E2E tests verify all controller functionality
17. Synth remains fully playable with expressive performance controls
18. Manual pitch testing confirms accurate tuning and bend

---

**Next Phase:** 4F will add the Output section (Master Volume, Power switch) positioned to the RIGHT of Modifiers, completing the main Minimoog control panel.
