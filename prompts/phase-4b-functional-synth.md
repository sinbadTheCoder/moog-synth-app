# Phase 4B: Complete Functional Synthesizer

**Goal:** Implement the core audio synthesis chain (ADSR envelope, VCA, basic signal flow) so the synth produces musically playable, shapeable sounds from keyboard input through all three oscillators.

## Context
- Phase 4A delivered keyboard + wood frame housing
- Phase 3 delivered oscillator controls (Range, Frequency, Waveform, OSC 3 Control)
- Current state: Oscillators generate tones but lack envelope control and proper mixing
- **Need:** Complete audio signal path from keyboard → oscillators → mixer → envelope → VCA → output

## Goal: Fully Functional Synth

By the end of Phase 4B, the synth must:
- Play notes from MIDI keyboard input (trigger oscillators)
- Shape sound with envelope controls (Attack, Decay, Sustain)
- Mix oscillator levels appropriately
- Output musically useful, expressive synthesizer tones

## Audio Engine Implementation (Backend - Go)

### 1. MIDI Input Handling
**If not already implemented:**
- Accept MIDI from hardware controller or virtual keyboard
- Map MIDI note numbers to frequencies (A4 = 440Hz)
- Send note on/off events to audio engine AND WebSocket (for keyboard display)
- Support polyphonic triggering (last note priority for monophonic synth)

### 2. Oscillator Integration
**Enhance existing oscillators:**
- All three oscillators respond to MIDI note frequency
- OSC 1: Always tracks keyboard
- OSC 2: Tracks keyboard + frequency offset (detune)
- OSC 3: Tracks keyboard ONLY if OSC 3 Control switch is ON
  - If OFF: runs at fixed frequency (for modulation)
- Range knobs apply octave shifts (32', 16', 8', 4', 2')
- Waveform selection (Triangle, Sawtooth, Square, Pulse variants)

### 3. Audio Mixer (Basic Implementation)
**Purpose:** Sum oscillator outputs before envelope processing

**Initial Implementation:**
- Mix OSC 1, OSC 2, OSC 3 at equal levels initially
- Apply simple gain control (0-10 range, not exposed yet in UI)
- Output mixed signal to envelope generator
- **Note:** Full mixer UI comes in Phase 4C (volume knobs, on/off switches)

### 4. Loudness Contour (ADSR Envelope)
**Critical for musical playability:**

**Parameters:**
- **Attack Time:** 0-10 (maps to 0ms - 5000ms, logarithmic curve)
- **Decay Time:** 0-10 (maps to 0ms - 5000ms, logarithmic curve)
- **Sustain Level:** 0-10 (maps to 0.0 - 1.0 amplitude)
- **Release:** Fixed short release (50ms) for now (Decay switch OFF behavior)

**Envelope Behavior:**
- **Note On:**
  1. Attack: Ramp amplitude from 0 to 1.0 over attack time
  2. Decay: Ramp amplitude from 1.0 to sustain level over decay time
  3. Sustain: Hold at sustain level while key held
- **Note Off:**
  - Immediate cutoff (fast release ~50ms) for now
  - Phase 4D will add Decay switch for longer release

**Implementation:**
- Use exponential curves for attack/decay (more natural)
- Smooth transitions (no clicks/pops)
- Per-voice envelope (for monophonic, one envelope instance)

### 5. VCA (Voltage Controlled Amplifier)
**Purpose:** Apply envelope to mixed oscillator signal

- Multiply mixed audio signal by envelope amplitude
- Output final audio to user's speakers/headphones
- Smooth gain changes (avoid zipper noise)

## Visual UI Controls (Frontend)

### Temporary Envelope Controls
**Location:** Add below Oscillator Bank, above keyboard (temporary placement)

**Layout:**
```
┌────────────────────────────────────────────────┐
│          LOUDNESS CONTOUR (temporary)          │
│  ┌────────┐  ┌────────┐  ┌────────┐           │
│  │ ATTACK │  │ DECAY  │  │SUSTAIN │           │
│  │  TIME  │  │  TIME  │  │ LEVEL  │           │
│  └────────┘  └────────┘  └────────┘           │
└────────────────────────────────────────────────┘
```

**Controls (Reuse Phase 3 Patterns):**
- **Attack Time:** Continuous rotary knob (38px), 17 ticks, 110° to 70° arc, LCD display (0-10)
- **Decay Time:** Continuous rotary knob (38px), 17 ticks, 110° to 70° arc, LCD display (0-10)
- **Sustain Level:** Continuous rotary knob (38px), 17 ticks, 110° to 70° arc, LCD display (0-10)

**Component:** `src/lib/components/synth/LoudnessContourTemp.svelte`

**Styling:**
- Follow Phase 3 patterns exactly (same knobs, LCD, labels)
- Temporary section header: "LOUDNESS CONTOUR (Temporary)"
- Note in UI: "Will be repositioned in Phase 4D"
- Matte black background, white labels, red LCD text

### WebSocket Communication
**Frontend ↔ Backend:**

**Send (Frontend → Backend):**
```json
{
  "type": "envelopeUpdate",
  "attack": 5.0,
  "decay": 3.0,
  "sustain": 7.0
}
```

**Receive (Backend → Frontend):**
```json
{
  "type": "midi",
  "action": "noteOn",
  "note": 60,
  "velocity": 127
}
```

## Testing Requirements

### Unit Tests (Vitest)
- `LoudnessContourTemp.svelte`:
  - Renders three knobs with correct labels
  - Updates backend on knob changes
  - LCD displays show correct values (0.0-10.0)

### E2E Tests (Playwright)
- **Critical: Full Synth Playability**
  - Press virtual MIDI key → hear sound
  - Change Attack knob → sound has slower attack
  - Change Decay knob → sound decays to sustain level
  - Change Sustain knob → held note changes level
  - Release key → sound stops (short release)
  - Change Oscillator Range → pitch changes by octave
  - Change Oscillator Waveform → timbre changes
  - Change Oscillator Frequency → detune/vibrato effect
- **Keyboard Visual Feedback:**
  - MIDI note on → key highlights orange
  - MIDI note off → key returns to normal

### Audio Tests (Manual)
- Play chromatic scale → correct pitches
- Adjust envelope controls → audible changes
- Switch oscillator waveforms → timbral changes
- Detune OSC 2 → chorus/beating effect
- Toggle OSC 3 Control → third voice on/off

## Backend Audio Engine Requirements

### Go Package Structure (Suggested)
```
pkg/audio/
├── oscillator.go      // Waveform generation (from Phase 3)
├── envelope.go        // NEW: ADSR envelope generator
├── mixer.go           // NEW: Sum oscillator outputs
├── vca.go             // NEW: Apply envelope to audio
├── synth.go           // Main synth voice (integrates all)
└── midi.go            // MIDI input handling
```

### Key Algorithms

**Envelope Generator (pseudo-code):**
```go
type Envelope struct {
    stage      string  // "attack", "decay", "sustain", "release"
    level      float64 // Current amplitude (0.0 - 1.0)
    attackTime float64 // Seconds
    decayTime  float64 // Seconds
    sustainLevel float64 // 0.0 - 1.0
}

func (e *Envelope) Process(sampleRate int) float64 {
    // Calculate level based on stage and time
    // Return amplitude for this sample
}

func (e *Envelope) NoteOn() {
    e.stage = "attack"
    // Start attack phase
}

func (e *Envelope) NoteOff() {
    e.stage = "release"
    // Start release phase (fast for now)
}
```

**VCA (pseudo-code):**
```go
func ApplyVCA(audioSample, envelopeLevel float64) float64 {
    return audioSample * envelopeLevel
}
```

## Implementation Steps

1. **Backend: Implement Envelope Generator**
   - Create `envelope.go` with ADSR logic
   - Exponential attack/decay curves
   - Handle note on/off triggering
   - Unit tests for envelope stages

2. **Backend: Implement Basic Mixer**
   - Sum OSC 1, OSC 2, OSC 3 outputs
   - Equal levels initially (no volume control yet)
   - Normalize to prevent clipping

3. **Backend: Implement VCA**
   - Multiply mixed audio by envelope level
   - Smooth gain changes (interpolation)

4. **Backend: Integrate MIDI → Synth Voice**
   - MIDI note on → trigger envelope, set oscillator frequencies
   - MIDI note off → release envelope
   - Send MIDI events to WebSocket for keyboard display

5. **Frontend: Create Temporary Envelope UI**
   - Three rotary knobs (Attack, Decay, Sustain)
   - Reuse Phase 3 knob patterns
   - Position below Oscillator Bank
   - Send updates to backend via WebSocket

6. **Integration Testing**
   - Play notes from MIDI keyboard
   - Adjust envelope controls in real-time
   - Verify audio output is musical and responsive
   - Check keyboard visual feedback

## Success Criteria

✅ **Phase 4B Complete When:**
1. **Synth plays musically useful sounds** from MIDI keyboard input
2. Attack knob controls attack time (0-5000ms range)
3. Decay knob controls decay time (0-5000ms range)
4. Sustain knob controls sustain level (0.0-1.0 amplitude)
5. All three oscillators respond to MIDI notes correctly
6. Oscillator Range, Frequency, Waveform controls affect sound
7. OSC 3 Control switch enables/disables keyboard tracking
8. Keyboard highlights pressed keys with orange glow
9. No audio clicks, pops, or glitches
10. Smooth parameter changes (no zipper noise)
11. E2E tests verify full playability
12. Manual testing confirms musical expressiveness

## Known Limitations (To Be Addressed Later)
- No filter (comes in Phase 4F)
- No individual oscillator volume control (comes in Phase 4C)
- No master volume (comes in Phase 4E)
- Fixed short release time (Decay switch in Phase 4D)
- No filter envelope (Phase 4D)
- No modulation (Phase 4E)

---

**Next Phase:** 4C will add the Mixer section (volume knobs, on/off switches) for precise control over oscillator balance and introduce noise generator.
