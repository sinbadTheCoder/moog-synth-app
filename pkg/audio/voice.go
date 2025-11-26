package audio

import "math"

// Voice represents a complete synthesizer voice with 3 oscillators
type Voice struct {
	osc1       *Oscillator
	osc2       *Oscillator
	osc3       *Oscillator
	midi       *MIDIHandler
	sampleRate float64

	// Oscillator settings
	osc1Range   int // 0=32', 1=16', 2=8', 3=4', 4=2'
	osc1Wave    int // Waveform index
	osc2Range   int
	osc2Wave    int
	osc2Detune  float64 // -7 to +7 semitones
	osc3Range   int
	osc3Wave    int
	osc3Detune  float64
	osc3Control bool // Keyboard tracking on/off

	// Mixer levels (0.0 to 1.0)
	osc1Level float64
	osc2Level float64
	osc3Level float64
}

// NewVoice creates a new synthesizer voice
func NewVoice(sampleRate float64) *Voice {
	return &Voice{
		osc1:        NewOscillator(sampleRate),
		osc2:        NewOscillator(sampleRate),
		osc3:        NewOscillator(sampleRate),
		midi:        NewMIDIHandler(),
		sampleRate:  sampleRate,
		osc1Range:   2, // 8' default
		osc1Wave:    2, // Sawtooth
		osc2Range:   2,
		osc2Wave:    2,
		osc2Detune:  0.0,
		osc3Range:   2,
		osc3Wave:    2,
		osc3Detune:  0.0,
		osc3Control: true,
		osc1Level:   1.0,
		osc2Level:   1.0,
		osc3Level:   1.0,
	}
}

// SetOscillatorRange sets the octave range for an oscillator (1-3)
func (v *Voice) SetOscillatorRange(osc int, rangeVal int) {
	switch osc {
	case 1:
		v.osc1Range = rangeVal
	case 2:
		v.osc2Range = rangeVal
	case 3:
		v.osc3Range = rangeVal
	}
}

// SetOscillatorWaveform sets the waveform for an oscillator (1-3)
func (v *Voice) SetOscillatorWaveform(osc int, wave int) {
	waveform := Waveform(wave)
	switch osc {
	case 1:
		v.osc1Wave = wave
		v.osc1.SetWaveform(waveform)
	case 2:
		v.osc2Wave = wave
		v.osc2.SetWaveform(waveform)
	case 3:
		v.osc3Wave = wave
		v.osc3.SetWaveform(waveform)
	}
}

// SetOscillatorDetune sets the detune amount for oscillator 2 or 3
func (v *Voice) SetOscillatorDetune(osc int, detune float64) {
	switch osc {
	case 2:
		v.osc2Detune = detune
	case 3:
		v.osc3Detune = detune
	}
}

// SetOscillator3Control sets whether oscillator 3 tracks keyboard
func (v *Voice) SetOscillator3Control(control bool) {
	v.osc3Control = control
}

// SetOscillatorLevel sets the mixer level for an oscillator (0.0 to 1.0)
func (v *Voice) SetOscillatorLevel(osc int, level float64) {
	switch osc {
	case 1:
		v.osc1Level = level
	case 2:
		v.osc2Level = level
	case 3:
		v.osc3Level = level
	}
}

// NoteOn triggers a note on event
func (v *Voice) NoteOn(note, velocity int) {
	println("[Voice] NoteOn called: note=", note, "velocity=", velocity)
	v.midi.HandleNoteOn(note, velocity)
}

// NoteOff triggers a note off event
func (v *Voice) NoteOff(note int) {
	println("[Voice] NoteOff called: note=", note)
	v.midi.HandleNoteOff(note)
}

// Process generates the next stereo audio sample
func (v *Voice) Process() (float64, float64) {
	if !v.midi.IsNoteOn() {
		return 0, 0 // Silence when no note
	}

	// Calculate base frequency from MIDI note
	baseFreq := MIDINoteToFrequency(v.midi.GetCurrentNote())

	// Apply range (octave) and detune settings
	v.osc1.SetFrequency(baseFreq * v.getRangeMultiplier(v.osc1Range))
	v.osc2.SetFrequency(baseFreq * v.getRangeMultiplier(v.osc2Range) * math.Pow(2.0, v.osc2Detune/12.0))

	if v.osc3Control {
		// OSC 3 tracks keyboard
		v.osc3.SetFrequency(baseFreq * v.getRangeMultiplier(v.osc3Range) * math.Pow(2.0, v.osc3Detune/12.0))
	}
	// If osc3Control is off, osc3 frequency remains unchanged (fixed LFO mode)

	// Generate oscillator samples
	osc1Sample := v.osc1.Process() * v.osc1Level
	osc2Sample := v.osc2.Process() * v.osc2Level
	osc3Sample := v.osc3.Process() * v.osc3Level

	// Mix oscillators with simple averaging
	totalLevel := v.osc1Level + v.osc2Level + v.osc3Level
	if totalLevel > 0 {
		mixed := (osc1Sample + osc2Sample + osc3Sample) / totalLevel
		// Apply velocity scaling
		velocityScale := float64(v.midi.GetVelocity()) / 127.0
		mixed *= velocityScale
		// Stereo output (mono for now)
		return mixed, mixed
	}

	return 0, 0
}

// getRangeMultiplier converts range setting to frequency multiplier
func (v *Voice) getRangeMultiplier(rangeVal int) float64 {
	switch rangeVal {
	case 0:
		return 0.25 // 32'
	case 1:
		return 0.5 // 16'
	case 2:
		return 1.0 // 8'
	case 3:
		return 2.0 // 4'
	case 4:
		return 4.0 // 2'
	default:
		return 1.0
	}
}
