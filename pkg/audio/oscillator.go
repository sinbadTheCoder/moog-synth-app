package audio

// Waveform types matching Minimoog oscillator waveforms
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

// Oscillator generates audio waveforms
type Oscillator struct {
	waveform   Waveform
	frequency  float64 // Hz
	phase      float64 // 0.0 - 1.0
	sampleRate float64
}

// NewOscillator creates a new oscillator
func NewOscillator(sampleRate float64) *Oscillator {
	return &Oscillator{
		waveform:   Sawtooth,
		frequency:  440.0,
		phase:      0.0,
		sampleRate: sampleRate,
	}
}

// SetWaveform sets the oscillator waveform
func (osc *Oscillator) SetWaveform(wf Waveform) {
	osc.waveform = wf
}

// SetFrequency sets the oscillator frequency in Hz
func (osc *Oscillator) SetFrequency(freq float64) {
	osc.frequency = freq
}

// Process generates the next audio sample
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

	case TriangleSawtooth:
		// Blend between triangle and sawtooth
		tri := 0.0
		if osc.phase < 0.5 {
			tri = -1.0 + (4.0 * osc.phase)
		} else {
			tri = 3.0 - (4.0 * osc.phase)
		}
		saw := 2.0*osc.phase - 1.0
		sample = 0.5*tri + 0.5*saw

	case Sawtooth:
		// Sawtooth wave: -1 to 1
		sample = 2.0*osc.phase - 1.0

	case ReverseSawtooth:
		// Reverse sawtooth wave: 1 to -1
		sample = 1.0 - 2.0*osc.phase

	case Square:
		// Square wave: -1 or 1
		if osc.phase < 0.5 {
			sample = 1.0
		} else {
			sample = -1.0
		}

	case PulseWide:
		// Wide pulse: 75% high, 25% low
		if osc.phase < 0.75 {
			sample = 1.0
		} else {
			sample = -1.0
		}

	case PulseNarrow:
		// Narrow pulse: 25% high, 75% low
		if osc.phase < 0.25 {
			sample = 1.0
		} else {
			sample = -1.0
		}
	}

	// Advance phase
	osc.phase += osc.frequency / osc.sampleRate
	if osc.phase >= 1.0 {
		osc.phase -= 1.0
	}

	return sample
}

// Reset resets the oscillator phase
func (osc *Oscillator) Reset() {
	osc.phase = 0.0
}
