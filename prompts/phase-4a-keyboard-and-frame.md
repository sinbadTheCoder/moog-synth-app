# Phase 4A: Keyboard and Wooden Frame Integration

**Goal:** Create the visual keyboard and complete wood-framed housing that contains both the keyboard and oscillator bank, establishing the Minimoog's physical presence.

## Context
- Phase 3 delivered a working Oscillator Bank (3 rows, detent/continuous knobs, rocker switches)
- Oscillator Bank currently displayed without physical housing
- Need to establish the complete Minimoog aesthetic: wood cabinet frame + matte black control panel + keyboard below

## Deliverables

### 1. Keyboard Component

**Purpose:** Visual display of MIDI input - highlights keys as notes are played

**Specification:**
- **Range:** 44-key keyboard (F1 to C5, 3.5 octaves) matching Minimoog Model D
- **Layout:** Standard piano keyboard
  - Natural keys: F, G, A, B, C, D, E pattern (starting at F1)
  - Accidentals: F#, G#, A#, C#, D# pattern
- **Visual Design:**
  - Natural keys: Cream/beige (#f5f1e8), subtle wood grain texture
  - Black keys: Matte black (#1a1a1a), slightly raised above natural keys
  - Active key highlight: Orange glow (#ff6600, box-shadow) when pressed
  - Key dimensions: Natural 20px wide × 100px tall, Black 12px wide × 65px tall
  - Subtle 3D depth: shadows and highlights suggesting physical keys
- **Behavior:**
  - Subscribes to MIDI note on/off events from backend
  - Highlights keys when notes received (visual feedback only)
  - Multiple keys can glow simultaneously (shows chords)
  - Smooth CSS transitions (100ms fade in/out)
- **Technical:**
  - Map MIDI note numbers: F1 (MIDI 53) to C5 (MIDI 84)
  - Event listeners for WebSocket MIDI messages from Go backend
  - Accessible: keyboard navigation (tab through keys)

**Component:** `src/lib/components/synth/Keyboard.svelte`

### 2. Wooden Frame Housing

**Purpose:** Authentic Minimoog Model D cabinet that houses control panel + keyboard

**Specification:**
- **Material Appearance:**
  - Dark walnut wood texture (use existing `dark-wood.png` or similar)
  - Deep brown (#523400 base color) with wood grain overlay
  - Subtle inset shadows suggesting depth
- **Layout Structure:**
  ```
  ┌─────────────────────────────────┐
  │    WOOD FRAME (padding: 70px)  │
  │  ┌───────────────────────────┐  │
  │  │  CONTROL PANEL (black)    │  │
  │  │  [Oscillator Bank]        │  │
  │  └───────────────────────────┘  │
  │  ┌───────────────────────────┐  │
  │  │  KEYBOARD (cream keys)    │  │
  │  └───────────────────────────┘  │
  └─────────────────────────────────┘
  ```
- **Dimensions:**
  - Frame width: 900px (max-width: 95vw for responsive)
  - Wood padding: 70px all sides
  - Control panel: Matte black (#1a1a1a) with stippled texture
  - Panel inset: Deep shadows (box-shadow) showing recessed into wood
  - Keyboard: Positioned below control panel, full width minus padding
- **CSS Effects:**
  - Box shadows: Multiple layers creating 3D wood frame depth
  - Inset shadows: Control panel recessed into wood
  - Panel texture: Reuse Phase 3 stippled SVG noise overlay
- **Responsive:** Scale gracefully on smaller screens (max-width: 95vw)

**Component:** `src/lib/components/synth/SynthFrame.svelte` (or update root layout)

### 3. Layout Integration

**Update the main synth page** (`src/routes/+page.svelte` or equivalent):
- Wrap Oscillator Bank in wood frame
- Position keyboard below control panel within frame
- Ensure proper spacing and visual hierarchy
- Maintain Phase 3 oscillator functionality (all knobs/switches still work)

**Visual Hierarchy:**
```svelte
<SynthFrame>
  <div class="control-panel">
    <OscillatorBank /> <!-- From Phase 3, unchanged functionality -->
  </div>
  <Keyboard />
</SynthFrame>
```

## Audio Functionality (Critical)

**Build the complete audio synthesis backend** - this phase delivers a WORKING, SOUND-PRODUCING synthesizer:

### Backend Audio Engine (Go)

**Phase 4A must implement:**

#### 1. Basic Oscillator Synthesis

**Create `pkg/audio/oscillator.go`:**

```go
package audio

import "math"

type Waveform int

const (
    Triangle Waveform = iota
    TriangleSawtooth
    Sawtooth
    ReverseSawtooth
    Square
    PulseWide
    PulseNarrow
)

type Oscillator struct {
    waveform    Waveform
    frequency   float64  // Hz
    phase       float64  // 0.0 - 1.0
    sampleRate  float64
}

func (osc *Oscillator) Process() float64 {
    sample := 0.0
    
    switch osc.waveform {
    case Triangle:
        // Triangle wave: -1 to 1
        if osc.phase < 0.5 {
            sample = -1.0 + (4.0 * osc.phase)
        } else {
            sample = 3.0 - (4.0 * osc.phase)
        }
        
    case Sawtooth:
        // Sawtooth wave: -1 to 1
        sample = 2.0*osc.phase - 1.0
        
    case Square:
        // Square wave: -1 or 1
        if osc.phase < 0.5 {
            sample = 1.0
        } else {
            sample = -1.0
        }
        
    // ... other waveforms
    }
    
    // Advance phase
    osc.phase += osc.frequency / osc.sampleRate
    if osc.phase >= 1.0 {
        osc.phase -= 1.0
    }
    
    return sample
}
```

#### 2. MIDI Input Handling

**Create `pkg/audio/midi.go`:**

```go
package audio

import "math"

// Convert MIDI note number to frequency (A4 = 440 Hz)
func MIDINoteToFrequency(note int) float64 {
    return 440.0 * math.Pow(2.0, float64(note-69)/12.0)
}

type MIDIHandler struct {
    currentNote int
    noteOn      bool
}

func (mh *MIDIHandler) HandleNoteOn(note int, velocity int) {
    mh.currentNote = note
    mh.noteOn = true
}

func (mh *MIDIHandler) HandleNoteOff(note int) {
    if note == mh.currentNote {
        mh.noteOn = false
    }
}
```

#### 3. Basic Synth Voice

**Create `pkg/audio/voice.go`:**

```go
package audio

type Voice struct {
    osc1        Oscillator
    osc2        Oscillator
    osc3        Oscillator
    midi        MIDIHandler
    sampleRate  float64
    
    // Phase 3 controls
    osc1Range   int      // 32', 16', 8', 4', 2', LO
    osc1Wave    Waveform
    osc2Range   int
    osc2Wave    Waveform
    osc2Detune  float64  // -7 to +7 semitones
    osc3Range   int
    osc3Wave    Waveform
    osc3Detune  float64
    osc3Control bool     // Keyboard tracking on/off
}

func (v *Voice) Process() (float64, float64) {
    if !v.midi.noteOn {
        return 0, 0  // Silence when no note
    }
    
    // Calculate base frequency from MIDI note
    baseFreq := MIDINoteToFrequency(v.midi.currentNote)
    
    // Apply range (octave) settings
    v.osc1.frequency = baseFreq * v.getRangeMultiplier(v.osc1Range)
    v.osc2.frequency = baseFreq * v.getRangeMultiplier(v.osc2Range) * 
                       math.Pow(2.0, v.osc2Detune/12.0)
    
    if v.osc3Control {
        v.osc3.frequency = baseFreq * v.getRangeMultiplier(v.osc3Range) *
                          math.Pow(2.0, v.osc3Detune/12.0)
    }
    // If osc3Control is off, osc3 runs at fixed frequency
    
    // Generate oscillator samples
    osc1Sample := v.osc1.Process()
    osc2Sample := v.osc2.Process()
    osc3Sample := v.osc3.Process()
    
    // Simple mix (equal levels for now)
    mixed := (osc1Sample + osc2Sample + osc3Sample) / 3.0
    
    // Stereo output (mono for now)
    return mixed, mixed
}

func (v *Voice) getRangeMultiplier(rangeVal int) float64 {
    switch rangeVal {
    case 0: return 0.25  // 32' (LO for modulation)
    case 1: return 0.5   // 16'
    case 2: return 1.0   // 8'
    case 3: return 2.0   // 4'
    case 4: return 4.0   // 2'
    default: return 1.0
    }
}
```

#### 4. Audio Output Stream

**Create `pkg/audio/stream.go`:**

```go
package audio

import (
    "github.com/gordonklaus/portaudio"
)

type AudioStream struct {
    stream     *portaudio.Stream
    voice      *Voice
    sampleRate float64
}

func NewAudioStream(sampleRate float64) (*AudioStream, error) {
    as := &AudioStream{
        sampleRate: sampleRate,
        voice:      NewVoice(sampleRate),
    }
    
    err := portaudio.Initialize()
    if err != nil {
        return nil, err
    }
    
    as.stream, err = portaudio.OpenDefaultStream(
        0,              // No input
        2,              // Stereo output
        sampleRate,
        256,            // Buffer size (frames per buffer)
        as.audioCallback,
    )
    
    return as, err
}

func (as *AudioStream) audioCallback(out [][]float32) {
    for i := range out[0] {
        left, right := as.voice.Process()
        out[0][i] = float32(left)
        out[1][i] = float32(right)
    }
}

func (as *AudioStream) Start() error {
    return as.stream.Start()
}

func (as *AudioStream) Stop() error {
    return as.stream.Stop()
}
```

#### 5. WebSocket Integration

**Update `cmd/synth-server/main.go`:**

- Accept WebSocket connections from frontend
- Receive oscillator control updates (Range, Waveform, Frequency, OSC 3 Control)
- Update `Voice` parameters in real-time
- Send MIDI note events to frontend (for keyboard display)
- Handle virtual MIDI input (keyboard clicks in browser)

**Message Format (Frontend → Backend):**
```json
{
  "type": "oscillatorUpdate",
  "osc": 1,
  "range": 2,
  "waveform": "sawtooth",
  "frequency": 0.0
}

{
  "type": "noteOn",
  "note": 60,
  "velocity": 127
}

{
  "type": "noteOff",
  "note": 60
}
```

**Message Format (Backend → Frontend):**
```json
{
  "type": "midi",
  "action": "noteOn",
  "note": 60,
  "velocity": 127
}
```

### Frontend Audio Requirements

- **No audio synthesis in frontend** - all audio generation happens in Go backend
- Frontend only controls UI and sends parameter updates
- Keyboard highlights based on MIDI events from backend
- All Phase 3 oscillator controls send updates via WebSocket

## Testing Requirements

### Backend Unit Tests (Go)
- `oscillator_test.go`:
  - Each waveform generates correct shape
  - Phase accumulation works correctly
  - Frequency affects period
- `midi_test.go`:
  - MIDI note to frequency conversion accurate (A4 = 440Hz)
  - Note on/off handling
- `voice_test.go`:
  - Range multipliers correct (32', 16', 8', 4', 2')
  - OSC 3 Control switch disables keyboard tracking
  - Detune calculation accurate
  - Mixed output in expected range (-1.0 to 1.0)

### Frontend Unit Tests (Vitest)
- `Keyboard.svelte`: 
  - Renders correct number of keys (44)
  - Maps MIDI note numbers correctly (F1=53 to C5=84)
  - Handles note on/off events
  - Applies active styling to pressed keys
- `SynthFrame.svelte`:
  - Renders wood frame with correct styling
  - Contains control panel and keyboard
  - Responsive scaling works

### E2E Tests (Playwright)
- **Audio Output (Critical):**
  - Click keyboard key → hear sound from speakers
  - Adjust OSC 1 Range knob → pitch changes by octaves
  - Adjust OSC 2 Frequency knob → detuning/beating effect
  - Switch OSC 1 Waveform → timbre changes
  - Toggle OSC 3 Control OFF → OSC 3 at fixed frequency
  - Play different notes → correct pitches (verify with tuner)
- **Keyboard MIDI highlighting:**
  - Send MIDI note on event → verify key highlights
  - Send MIDI note off event → verify key un-highlights
  - Multiple simultaneous notes → multiple keys highlighted
- **Visual Layout:**
  - Wood frame appears correctly
  - Control panel recessed with proper shadows
  - Keyboard positioned correctly below panel
  - Oscillator Bank maintains Phase 3 styling

### Audio Tests (Manual)
- Play chromatic scale → correct pitches
- Verify waveform selection changes timbre
- Verify range (octave) selection
- Verify OSC 2 detune creates chorus/beating
- Verify OSC 3 Control switch behavior
- No audio clicks, pops, or glitches

## Implementation Steps

### Backend Implementation (FIRST)

1. **Set up Go audio dependencies**
   - Install PortAudio library (system dependency)
   - Add `github.com/gordonklaus/portaudio` to go.mod
   - Test audio output with simple sine wave

2. **Implement Core Audio Engine**
   - Create `oscillator.go` with all waveform generators
   - Create `midi.go` with note-to-frequency conversion
   - Create `voice.go` with 3-oscillator synthesis
   - Create `stream.go` with PortAudio integration
   - Unit tests for each module

3. **Implement WebSocket Server**
   - Accept connections from frontend
   - Handle oscillator parameter updates
   - Handle virtual MIDI input (note on/off)
   - Send MIDI events back to frontend (for keyboard display)
   - Broadcast parameter changes to all connected clients

4. **Audio Engine Integration**
   - Connect WebSocket messages to Voice parameters
   - Real-time parameter updates (no audio glitches)
   - Start audio stream on server startup
   - Handle multiple concurrent WebSocket connections

### Frontend Implementation (SECOND)

5. **Create Keyboard Component**
   - 44 key elements (natural + accidental)
   - MIDI note mapping (53-84)
   - Click to play notes (send noteOn/noteOff to backend)
   - Subscribe to MIDI events from backend
   - Active state styling with orange glow
   - CSS transitions for smooth highlighting

6. **Create/Update Frame Component**
   - Wood texture background
   - Inset shadow for control panel
   - Flexbox layout: panel above, keyboard below
   - Responsive width (900px max, 95vw scaling)

7. **Update Oscillator Bank WebSocket Integration**
   - Send oscillator updates to backend in real-time
   - Ensure all Phase 3 controls trigger WebSocket messages
   - Format: Range, Waveform, Frequency, OSC 3 Control
   - Test parameter updates affect audio immediately

8. **Integrate into Main Layout**
   - Wrap existing Oscillator Bank in frame
   - Add keyboard below
   - Test all Phase 3 controls affect sound
   - Verify MIDI highlighting on keyboard

## Success Criteria

✅ **Phase 4A Complete When:**

### Audio Functionality (Critical)
1. **Backend produces sound** - Go audio engine generates waveforms
2. **Click keyboard key → hear tone** from computer speakers
3. **All 6 waveforms** generate correct audio (Triangle, Sawtooth, Square, etc.)
4. **Range knobs** change pitch by octaves (32', 16', 8', 4', 2')
5. **Frequency knobs** detune OSC 2 and OSC 3 (chorus/beating effect)
6. **OSC 3 Control switch** enables/disables keyboard tracking
7. **MIDI input** from hardware controller works (if available)
8. **Play different notes** → correct pitches (verify with tuner app)
9. **No audio glitches** - smooth parameter changes, no clicks/pops
10. **All Phase 3 controls affect sound** in real-time

### Visual Functionality
11. 44-key keyboard renders correctly with cream natural keys and black accidentals
12. Keyboard highlights keys (orange glow) when notes played
13. Click keyboard keys → plays notes AND highlights
14. Wood frame houses both control panel and keyboard with authentic Minimoog aesthetic
15. Control panel appears recessed into wood frame with proper shadows
16. Visual comparison shows Minimoog Model D aesthetic (wood + black panel + keyboard)
17. Responsive design works on smaller screens

### Integration
18. WebSocket communication frontend ↔ backend works
19. Oscillator parameter updates sent to backend in real-time
20. MIDI events sent from backend to frontend for keyboard display
21. Backend unit tests pass (oscillator, MIDI, voice)
22. Frontend unit tests pass (Keyboard, SynthFrame)
23. E2E test verifies complete audio + visual functionality

## Reference Images
- `prompts/img/` - Use existing Minimoog reference photos
- UA Manual screenshots showing keyboard and wood frame
- Phase 3 Oscillator Bank styling (preserve exactly)

---

**Next Phase:** 4B will complete the audio synthesis chain (envelope generators, basic filter), making the synth musically playable with full control over sound shaping.
