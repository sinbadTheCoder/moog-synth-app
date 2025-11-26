# Phase 4D: Modifiers Section (Filter + Contours)

**Goal:** Add the Modifiers section (Filter controls + Filter Contour + Loudness Contour + Decay switch) positioned to the RIGHT of Mixer, and relocate the temporary envelope controls from Phase 4B.

## Context
- Phase 4B added temporary envelope controls (Attack, Decay, Sustain) below Oscillator Bank
- Phase 4C added Mixer section to the right of Oscillator Bank
- Need to implement Filter section and relocate Loudness Contour to proper position

## Visual Layout

**Position:** RIGHT of Mixer section, within the control panel

```
┌──────────────────────────────────────────────────────────────────┐
│  [OSC BANK]  │  [MIXER]  │  [MODIFIERS SECTION]                 │
│   OSC 1,2,3  │   5 Cols  │   Filter + Contours                   │
└──────────────────────────────────────────────────────────────────┘
```

**Add white dividing line** between Mixer and Modifiers (2px, gradient glow)

## Modifiers Section Specification

### Layout Structure

**Three Sub-sections (Horizontal):**
1. **FILTER** (Left) - 9 controls
2. **LOUDNESS CONTOUR** (Middle) - 3 controls
3. **DECAY SWITCH** (Right) - 1 shared control

### Section Header
- Label: "MODIFIERS"
- Font: 16px, 700 weight, 4px letter-spacing, uppercase, white
- Position: Centered at bottom of section

## Sub-Section 1: FILTER

**Purpose:** Classic Moog 24dB/octave ladder filter with envelope control

**Controls (Top to Bottom, Left to Right):**

**Row 1: Main Filter Controls (Large Knobs)**
1. **Cutoff Frequency:** Continuous knob (48px), 17 ticks, LCD (20Hz - 20kHz display)
2. **Emphasis (Resonance):** Continuous knob (48px), 17 ticks, LCD (0.0 - 10.0)
3. **Amount of Contour:** Continuous knob (48px), 17 ticks, LCD (0.0 - 10.0)

**Row 2: Filter Envelope (Small Knobs)**
4. **Attack Time:** Continuous knob (38px), 17 ticks, LCD (0.0 - 10.0)
5. **Decay Time:** Continuous knob (38px), 17 ticks, LCD (0.0 - 10.0)
6. **Sustain Level:** Continuous knob (38px), 17 ticks, LCD (0.0 - 10.0)

**Row 3: Switches**
7. **Filter Modulation:** Orange rocker switch (ON/OFF)
8. **Keyboard Control 1:** Grey rocker switch (1/3 tracking)
9. **Keyboard Control 2:** Grey rocker switch (2/3 tracking)

**Sub-section Header:**
- Label: "FILTER"
- Font: 11px, 700 weight, 2px letter-spacing, uppercase, white
- Position: Centered above controls

## Sub-Section 2: LOUDNESS CONTOUR

**Purpose:** Amplitude envelope (relocated from Phase 4B temporary position)

**Controls:**
1. **Attack Time:** Continuous knob (38px), 17 ticks, LCD (0.0 - 10.0)
2. **Decay Time:** Continuous knob (38px), 17 ticks, LCD (0.0 - 10.0)
3. **Sustain Level:** Continuous knob (38px), 17 ticks, LCD (0.0 - 10.0)

**Sub-section Header:**
- Label: "LOUDNESS CONTOUR"
- Font: 11px, 700 weight, 2px letter-spacing, uppercase, white
- Position: Centered above controls

**Migration:**
- Remove temporary envelope controls from Phase 4B position (below Oscillator Bank)
- Move to Modifiers section (proper location)
- Keep exact same functionality (same knobs, same audio engine connection)

## Sub-Section 3: DECAY SWITCH

**Purpose:** Shared release control for both contours

**Control:**
- **Decay Switch:** Grey rocker switch (ON/OFF)
- Label: "DECAY"
- Font: 9px, 700 weight, uppercase, white

**Behavior:**
- **OFF:** Fast release (50ms) - notes cut off quickly when key released
- **ON:** Decay time becomes release time - notes fade out at decay rate

**Affects:**
- Filter Contour decay/release
- Loudness Contour decay/release

**Position:** Below and between both contour sub-sections

## Audio Engine Implementation (Backend)

### 1. Moog Ladder Filter

**Create `filter.go`:**

```go
type LadderFilter struct {
    cutoff    float64  // 20Hz - 20kHz
    resonance float64  // 0.0 - 10.0 (maps to 0.0 - 1.0 internally)
    
    // 4-pole state variables
    stage [4]float64
    stageTanh [4]float64
    delay [6]float64
    
    sampleRate float64
}

// 24dB/octave lowpass with resonance
func (f *LadderFilter) Process(input float64) float64 {
    // Calculate filter coefficients based on cutoff
    fc := f.cutoff / f.sampleRate
    f := 2.0 * fc
    
    // Feedback for resonance (self-oscillation at max)
    feedback := f.resonance * 4.0
    
    // Input with resonance feedback
    input -= f.delay[5] * feedback
    
    // 4 cascaded one-pole filters with tanh saturation
    f.delay[0] = f.stage[0]
    f.stage[0] = math.Tanh(input * f) + (1.0 - f) * f.delay[0]
    
    for i := 1; i < 4; i++ {
        f.delay[i] = f.stage[i]
        f.stage[i] = math.Tanh(f.stage[i-1] * f) + (1.0 - f) * f.delay[i]
    }
    
    f.delay[5] = f.stage[3]
    
    return f.stage[3]
}
```

### 2. Filter Envelope (Filter Contour)

**Enhance `envelope.go`:**

```go
type FilterContour struct {
    Envelope  // Embed base envelope
    amount float64  // 0.0 - 10.0 (depth of modulation)
}

func (fc *FilterContour) GetModulation() float64 {
    // Returns frequency modulation amount (0.0 - 1.0)
    return fc.Envelope.GetLevel() * (fc.amount / 10.0)
}
```

**Filter Cutoff Calculation:**
```go
baseCutoff := filterCutoff  // From cutoff knob
envelopeMod := filterContour.GetModulation()  // 0.0 - 1.0
finalCutoff := baseCutoff * (1.0 + envelopeMod * 10.0)  // Up to 10x cutoff increase
```

### 3. Keyboard Tracking

**Purpose:** Higher notes have brighter timbre (filter opens with pitch)

```go
func CalculateKeyboardTracking(midiNote int, kb1, kb2 bool) float64 {
    tracking := 0.0
    if kb1 { tracking += 1.0/3.0 }
    if kb2 { tracking += 2.0/3.0 }
    
    // A4 (MIDI 69) = 0 semitones offset
    semitones := float64(midiNote - 69)
    
    // Each semitone shifts cutoff by tracking amount
    return semitones * tracking * 100.0  // Hz per semitone
}
```

### 4. Decay Switch Implementation

**Update both envelopes:**

```go
type Envelope struct {
    // ... existing fields
    decaySwitchOn bool
}

func (e *Envelope) NoteOff() {
    if e.decaySwitchOn {
        // Use decay time as release time
        e.stage = "release"
        e.releaseTime = e.decayTime
    } else {
        // Fast release (50ms)
        e.stage = "release"
        e.releaseTime = 0.05
    }
}
```

## Frontend Implementation

### FilterSection.svelte

**Purpose:** Contains all filter controls

**Layout:**
```svelte
<div class="filter-section">
  <div class="subsection-header">FILTER</div>
  
  <div class="filter-controls">
    <!-- Row 1: Large knobs -->
    <div class="row-large-knobs">
      <RotaryKnob label="CUTOFF FREQUENCY" size="large" bind:value={cutoff} />
      <RotaryKnob label="EMPHASIS" size="large" bind:value={resonance} />
      <RotaryKnob label="AMOUNT OF CONTOUR" size="large" bind:value={contourAmt} />
    </div>
    
    <!-- Row 2: Envelope knobs -->
    <div class="row-envelope">
      <RotaryKnob label="ATTACK TIME" bind:value={filterAttack} />
      <RotaryKnob label="DECAY TIME" bind:value={filterDecay} />
      <RotaryKnob label="SUSTAIN LEVEL" bind:value={filterSustain} />
    </div>
    
    <!-- Row 3: Switches -->
    <div class="row-switches">
      <RockerSwitch label="FILTER MOD" color="orange" bind:value={filterMod} />
      <RockerSwitch label="KB CTRL 1" color="grey" bind:value={kb1} />
      <RockerSwitch label="KB CTRL 2" color="grey" bind:value={kb2} />
    </div>
  </div>
</div>
```

### LoudnessContourSection.svelte

**Purpose:** Relocate and properly structure Phase 4B envelope controls

**Layout:**
```svelte
<div class="loudness-contour-section">
  <div class="subsection-header">LOUDNESS CONTOUR</div>
  
  <div class="contour-controls">
    <RotaryKnob label="ATTACK TIME" bind:value={attack} />
    <RotaryKnob label="DECAY TIME" bind:value={decay} />
    <RotaryKnob label="SUSTAIN LEVEL" bind:value={sustain} />
  </div>
</div>
```

**Migration:**
- Copy functionality from `LoudnessContourTemp.svelte` (Phase 4B)
- Remove temporary component
- Use proper section styling

### DecaySwitch.svelte

**Purpose:** Shared release control

**Layout:**
```svelte
<div class="decay-switch">
  <RockerSwitch 
    label="DECAY" 
    color="grey" 
    bind:value={decayOn}
    on:change={handleDecayChange}
  />
</div>
```

**Position:** Below and between contour sections (flexbox alignment)

### ModifiersSection.svelte

**Purpose:** Container for all modifier controls

**Layout:**
```svelte
<div class="modifiers-section">
  <div class="modifiers-content">
    <FilterSection />
    <LoudnessContourSection />
    <DecaySwitch />
  </div>
  
  <div class="section-header">MODIFIERS</div>
</div>
```

**Styling:**
- Horizontal flex layout (three sub-sections)
- White dividing line on left edge (separates from Mixer)
- Equal spacing between sub-sections
- Matte black background, stippled texture

### WebSocket Messages

**Send (Frontend → Backend):**
```json
{
  "type": "filterUpdate",
  "cutoff": 8000.0,
  "resonance": 6.0,
  "contourAmount": 5.0,
  "filterAttack": 0.5,
  "filterDecay": 2.0,
  "filterSustain": 4.0,
  "filterMod": false,
  "keyboardControl1": true,
  "keyboardControl2": false
}

{
  "type": "decaySwitchUpdate",
  "decayOn": true
}
```

## Testing Requirements

### Unit Tests (Vitest)
- `FilterSection.svelte`:
  - Renders 9 controls correctly
  - Emits filter parameter updates
  - Large knobs (48px) vs small knobs (38px)
  - Orange and grey switches render correctly
- `LoudnessContourSection.svelte`:
  - Renders 3 knobs correctly
  - Same functionality as Phase 4B temporary version
- `DecaySwitch.svelte`:
  - Renders grey switch
  - Emits decay switch state
- Backend: `LadderFilter`:
  - Lowpass filtering works
  - Resonance increases peak at cutoff
  - Self-oscillation at max resonance
  - No instability or blow-ups

### E2E Tests (Playwright)
- **Filter Functionality:**
  - Turn cutoff down → sound gets darker
  - Turn cutoff up → sound gets brighter
  - Turn resonance up → peak at cutoff frequency
  - Max resonance → filter self-oscillates (sine tone)
  - Adjust filter envelope → timbre changes over time
  - Keyboard tracking → higher notes brighter
- **Loudness Contour:**
  - Works same as Phase 4B (relocated, not changed)
- **Decay Switch:**
  - OFF: Notes cut off quickly
  - ON: Notes fade out at decay rate
  - Affects both filter and loudness
- **Visual Layout:**
  - Modifiers section RIGHT of Mixer
  - White dividing line visible
  - Three sub-sections properly aligned
  - Section header "MODIFIERS" at bottom

### Audio Tests (Manual)
- Classic filter sweeps (cutoff modulation)
- Resonance self-oscillation
- Filter envelope creates "wah" effect
- Keyboard tracking maintains brightness across range
- Decay switch extends note release

## Implementation Steps

1. **Backend: Implement Moog Ladder Filter**
   - 4-pole cascaded filter
   - Resonance feedback
   - Tanh saturation for warmth
   - Unit tests for frequency response

2. **Backend: Implement Filter Envelope**
   - Separate from loudness envelope
   - Modulates filter cutoff
   - Amount control (depth)

3. **Backend: Implement Keyboard Tracking**
   - Two switches (1/3 and 2/3)
   - Shift cutoff based on MIDI note
   - Maintain timbre consistency

4. **Backend: Update Decay Switch Logic**
   - Affects both envelopes
   - Short release (OFF) vs decay time release (ON)

5. **Frontend: Create FilterSection Component**
   - 3 large knobs (48px)
   - 3 small knobs (38px) for envelope
   - 3 switches (orange + 2 grey)
   - Proper layout and spacing

6. **Frontend: Migrate Loudness Contour**
   - Copy from Phase 4B temporary location
   - Remove temporary component
   - Integrate into Modifiers section

7. **Frontend: Create DecaySwitch Component**
   - Grey rocker switch
   - Shared control between both contours

8. **Frontend: Create ModifiersSection Container**
   - Horizontal layout
   - Three sub-sections
   - White dividing line
   - Section header

9. **Integration:**
   - Position Modifiers RIGHT of Mixer
   - Update WebSocket handling
   - Remove Phase 4B temporary envelope UI

10. **Testing:**
    - Unit tests for all components
    - E2E tests for filter functionality
    - Manual audio testing

## Success Criteria

✅ **Phase 4D Complete When:**
1. Modifiers section visually positioned RIGHT of Mixer
2. White dividing line separates Mixer and Modifiers
3. Filter sub-section has 9 controls (3 large knobs, 3 small knobs, 3 switches)
4. Cutoff knob controls filter frequency (hear timbre change)
5. Resonance knob creates peak at cutoff (self-oscillates at max)
6. Amount of Contour controls filter envelope depth
7. Filter envelope (ADS) shapes timbre over time
8. Keyboard tracking switches adjust brightness with pitch
9. Filter Modulation switch enables modulation (placeholder for Phase 4E)
10. Loudness Contour relocated from Phase 4B position to Modifiers section
11. Loudness Contour functions identically to Phase 4B
12. Decay switch controls release behavior for both envelopes
13. All knobs follow Phase 3 patterns (48px large, 38px standard)
14. Orange switch (Filter Mod) and grey switches (KB, Decay) render correctly
15. E2E tests verify filter and envelope functionality
16. Synth remains fully playable with expressive filter control
17. Phase 4B temporary envelope UI removed

---

**Next Phase:** 4E will add the Controllers section (Master Tune, Glide, Modulation Mix, Pitch/Mod wheels) positioned to the LEFT of Oscillator Bank.
