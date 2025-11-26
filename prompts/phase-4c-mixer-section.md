# Phase 4C: Mixer Section

**Goal:** Add visual mixer controls (volume knobs, on/off switches, noise generator) and integrate them into the audio engine, positioned to the RIGHT of the Oscillator Bank.

## Context
- Phase 4B delivered fully functional synth with keyboard, oscillators, and envelope
- Oscillators currently mixed at equal levels (no individual volume control)
- Need independent volume control for OSC 1, OSC 2, OSC 3, Noise, and External Input

## Visual Layout

**Position:** RIGHT of Oscillator Bank, within the control panel

```
┌──────────────────────────────────────────────────┐
│  [OSCILLATOR BANK]  │  [MIXER SECTION]          │
│   OSC 1, 2, 3       │   5 Columns + Indicator   │
└──────────────────────────────────────────────────┘
```

**Add white dividing line** between Oscillator Bank and Mixer (2px, gradient glow)

## Mixer Section Specification

### Controls (Left to Right)

**5 Mixer Columns:**
1. **OSC 1 Volume:** Knob (38px) + Blue ON/OFF switch
2. **OSC 2 Volume:** Knob (38px) + Blue ON/OFF switch
3. **OSC 3 Volume:** Knob (38px) + Blue ON/OFF switch
4. **Noise Volume:** Knob (38px) + Blue ON/OFF switch + White/Pink toggle
5. **Ext Input Volume:** Knob (38px) + Blue ON/OFF switch

**Additional Controls:**
- **Overload Indicator:** Circular red lamp (lights when mixer clips)
- **White/Pink Noise Toggle:** Small 2-position silver bat-handle switch (Noise column only)

### Section Header
- Label: "MIXER"
- Font: 16px, 700 weight, 4px letter-spacing, uppercase, white
- Position: Centered below controls (bottom of section)

## Component Specifications

### MixerColumn.svelte
**Purpose:** Combines volume knob + on/off switch vertically

**Layout (Top to Bottom):**
1. Label (white, 9px, 700 weight, uppercase)
2. Rotary Knob (38px, continuous)
3. LCD Display (red, 0.0-10.0 range)
4. Blue Rocker Switch (ON/OFF)

**Props:**
```typescript
{
  label: string;           // "OSC 1", "OSC 2", "OSC 3", "NOISE", "EXT INPUT"
  value: number;           // 0-10 volume level
  enabled: boolean;        // Switch ON/OFF state
  showNoiseToggle?: boolean; // Only true for Noise column
  noiseType?: "white" | "pink";
}
```

**Events:**
- `volumeChange(value: number)` - Knob rotated
- `enabledChange(enabled: boolean)` - Switch toggled
- `noiseTypeChange(type: "white" | "pink")` - Noise toggle (if present)

**Styling:**
- Reuse Phase 3 RotaryKnob component (continuous pattern)
- Reuse Phase 3 RockerSwitch component with BLUE translucent face
- Follow Phase 3 control column layout (flex, gaps, alignment)
- Blue switches: Same backlit design, ribbed face, glow when ON

### IndicatorLamp.svelte
**Purpose:** Visual feedback for mixer overload

**Props:**
```typescript
{
  active: boolean;   // true = lit (red), false = dark
  label?: string;    // Optional label below lamp
}
```

**Visual:**
- Size: 12px diameter circle
- Off state: Dark grey (#2a2a2a), subtle inset shadow
- On state: Bright red (#ff3333), outer glow (box-shadow)
- Smooth transition (200ms)

**Position:** Top-right of mixer section (above columns)

### NoiseToggle.svelte
**Purpose:** White/Pink noise type selector

**Visual:**
- Small 2-position bat-handle switch (silver/chrome appearance)
- Labels: "WHITE" and "PINK" (7px font, white text)
- Position: Below blue switch in Noise column
- Toggle direction: Vertical (up = white, down = pink)

**Styling:**
- Width: 20px, Height: 30px
- Handle: 10px circle, metallic gradient
- Background: Matte black slot
- Smooth transition on toggle (150ms)

## Audio Engine Integration (Backend)

### Mixer Implementation

**Enhance existing mixer in Go backend:**

```go
type Mixer struct {
    osc1Volume   float64  // 0.0 - 10.0
    osc1Enabled  bool
    osc2Volume   float64
    osc2Enabled  bool
    osc3Volume   float64
    osc3Enabled  bool
    noiseVolume  float64
    noiseEnabled bool
    noiseType    string   // "white" or "pink"
    extVolume    float64
    extEnabled   bool
    
    noiseGen     *NoiseGenerator
}

func (m *Mixer) Process(osc1, osc2, osc3, ext float64) (float64, bool) {
    sum := 0.0
    
    if m.osc1Enabled {
        sum += osc1 * (m.osc1Volume / 10.0)
    }
    if m.osc2Enabled {
        sum += osc2 * (m.osc2Volume / 10.0)
    }
    if m.osc3Enabled {
        sum += osc3 * (m.osc3Volume / 10.0)
    }
    if m.noiseEnabled {
        noiseSample := m.noiseGen.Generate(m.noiseType)
        sum += noiseSample * (m.noiseVolume / 10.0)
    }
    if m.extEnabled {
        sum += ext * (m.extVolume / 10.0)
    }
    
    // Check for overload (sum > 1.0)
    overload := sum > 1.0
    
    // Soft clipping to prevent harsh distortion
    if overload {
        sum = tanh(sum)  // Soft saturation
    }
    
    return sum, overload
}
```

### Noise Generator

**Create `noise.go`:**

```go
type NoiseGenerator struct {
    rand *rand.Rand
    pinkState [5]float64  // For pink noise filtering
}

func (ng *NoiseGenerator) Generate(noiseType string) float64 {
    white := ng.rand.Float64()*2.0 - 1.0  // -1.0 to 1.0
    
    if noiseType == "white" {
        return white
    }
    
    // Pink noise: apply 1/f filter to white noise
    // Simplified Paul Kellett algorithm
    ng.pinkState[0] = 0.99886 * ng.pinkState[0] + white * 0.0555179
    ng.pinkState[1] = 0.99332 * ng.pinkState[1] + white * 0.0750759
    ng.pinkState[2] = 0.96900 * ng.pinkState[2] + white * 0.1538520
    ng.pinkState[3] = 0.86650 * ng.pinkState[3] + white * 0.3104856
    ng.pinkState[4] = 0.55000 * ng.pinkState[4] + white * 0.5329522
    
    pink := ng.pinkState[0] + ng.pinkState[1] + ng.pinkState[2] + 
            ng.pinkState[3] + ng.pinkState[4] + white * 0.5362
    
    return pink * 0.11  // Scale to match white noise level
}
```

### External Input (Placeholder)
- For now, external input is silent (zero samples)
- Phase 4E will implement feedback routing
- Keep UI controls functional (they just control zero signal)

## Frontend Implementation

### MixerSection.svelte
**Purpose:** Container for all mixer controls

**Layout:**
```svelte
<div class="mixer-section">
  <IndicatorLamp active={overloadDetected} label="OVERLOAD" />
  
  <div class="mixer-columns">
    <MixerColumn label="OSC 1" bind:value={osc1Vol} bind:enabled={osc1On} />
    <MixerColumn label="OSC 2" bind:value={osc2Vol} bind:enabled={osc2On} />
    <MixerColumn label="OSC 3" bind:value={osc3Vol} bind:enabled={osc3On} />
    <MixerColumn 
      label="NOISE" 
      bind:value={noiseVol} 
      bind:enabled={noiseOn}
      showNoiseToggle={true}
      bind:noiseType={noiseType}
    />
    <MixerColumn label="EXT INPUT" bind:value={extVol} bind:enabled={extOn} />
  </div>
  
  <div class="section-header">MIXER</div>
</div>
```

**Styling:**
- Horizontal flex layout (columns side-by-side)
- White dividing line on left edge (separates from Oscillator Bank)
- Equal spacing between columns (gap: 10px)
- Matte black background, stippled texture (same as Phase 3)

### WebSocket Messages

**Send (Frontend → Backend):**
```json
{
  "type": "mixerUpdate",
  "osc1Volume": 8.0,
  "osc1Enabled": true,
  "osc2Volume": 6.5,
  "osc2Enabled": true,
  "osc3Volume": 4.0,
  "osc3Enabled": false,
  "noiseVolume": 2.0,
  "noiseEnabled": true,
  "noiseType": "pink",
  "extVolume": 0.0,
  "extEnabled": false
}
```

**Receive (Backend → Frontend):**
```json
{
  "type": "mixerOverload",
  "overload": true
}
```

## Testing Requirements

### Unit Tests (Vitest)
- `MixerColumn.svelte`:
  - Renders knob, LCD, switch correctly
  - Emits events on value changes
  - Noise toggle appears only when `showNoiseToggle={true}`
- `IndicatorLamp.svelte`:
  - Renders dark when inactive
  - Renders glowing red when active
  - Smooth transition
- `NoiseToggle.svelte`:
  - Renders in correct position
  - Emits correct type on toggle

### E2E Tests (Playwright)
- **Mixer Functionality:**
  - Turn OSC 1 volume to 0 → sound gets quieter
  - Toggle OSC 1 switch OFF → OSC 1 silent
  - Turn OSC 2 volume up → louder sound
  - Enable noise → hear white/pink noise
  - Toggle white/pink → hear timbral difference
  - Turn all volumes to max → overload indicator lights
  - Turn volumes down → overload indicator turns off
- **Visual Layout:**
  - Mixer section positioned RIGHT of Oscillator Bank
  - White dividing line visible between sections
  - All 5 columns aligned properly
  - Section header "MIXER" at bottom

### Audio Tests (Manual)
- Balance oscillators by adjusting volumes
- Switch oscillators on/off individually
- Mix in noise at low level for texture
- White noise: bright, hissy
- Pink noise: darker, warmer
- Overload warning at high levels

## Implementation Steps

1. **Backend: Implement Mixer Class**
   - Volume controls for 5 inputs
   - On/Off switches for each input
   - Overload detection (sum > 1.0)
   - Soft clipping for saturation

2. **Backend: Implement Noise Generator**
   - White noise: random samples
   - Pink noise: 1/f filtered white noise
   - Selectable via noiseType parameter

3. **Frontend: Create MixerColumn Component**
   - Reuse RotaryKnob (continuous, 38px)
   - Reuse RockerSwitch (blue variant)
   - Add NoiseToggle conditionally
   - Vertical layout (label → knob → LCD → switch)

4. **Frontend: Create IndicatorLamp Component**
   - Circular lamp with glow effect
   - Active/inactive states
   - Smooth transitions

5. **Frontend: Create MixerSection Component**
   - 5 MixerColumns in horizontal layout
   - IndicatorLamp at top
   - Section header at bottom
   - White dividing line on left

6. **Integration: Update Main Layout**
   - Position MixerSection RIGHT of OscillatorBank
   - Add white dividing line between sections
   - Update WebSocket message handling

7. **Testing:**
   - Unit tests for all components
   - E2E tests for mixer functionality
   - Manual audio testing for balance and noise

## Success Criteria

✅ **Phase 4C Complete When:**
1. Mixer section visually positioned RIGHT of Oscillator Bank
2. White dividing line separates Oscillator Bank and Mixer
3. All 5 mixer columns render with knobs, LCDs, and blue switches
4. OSC 1/2/3 volume knobs control oscillator levels in audio
5. OSC 1/2/3 switches toggle oscillators on/off
6. Noise generator produces white noise
7. Noise generator produces pink noise (darker than white)
8. White/Pink toggle switches between noise types
9. Noise volume knob controls noise level
10. Noise switch toggles noise on/off
11. External Input controls present (silent for now)
12. Overload indicator lights when mixer sum > 1.0
13. Overload indicator dark when levels normal
14. All knobs follow Phase 3 patterns (markers, rotation, LCD)
15. All switches follow Phase 3 patterns (backlit, blue glow)
16. E2E tests verify mixer functionality
17. Synth remains fully playable with new mixer controls

---

**Next Phase:** 4D will add the Modifiers section (Filter + Loudness Contour + Decay switch) and relocate the temporary envelope controls to their proper position.
