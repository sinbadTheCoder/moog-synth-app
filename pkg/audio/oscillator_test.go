package audio

import (
	"math"
	"testing"
)

func TestOscillatorWaveforms(t *testing.T) {
	osc := NewOscillator(44100.0)
	osc.SetFrequency(440.0)

	tests := []struct {
		waveform Waveform
		name     string
	}{
		{Triangle, "Triangle"},
		{TriangleSawtooth, "TriangleSawtooth"},
		{Sawtooth, "Sawtooth"},
		{ReverseSawtooth, "ReverseSawtooth"},
		{Square, "Square"},
		{PulseWide, "PulseWide"},
		{PulseNarrow, "PulseNarrow"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			osc.Reset()
			osc.SetWaveform(tt.waveform)

			// Generate a few samples
			for i := 0; i < 100; i++ {
				sample := osc.Process()
				// All samples should be in range [-1, 1]
				if sample < -1.0 || sample > 1.0 {
					t.Errorf("%s: Sample %d out of range: %f", tt.name, i, sample)
				}
			}
		})
	}
}

func TestOscillatorFrequency(t *testing.T) {
	sampleRate := 44100.0
	frequency := 440.0
	osc := NewOscillator(sampleRate)
	osc.SetFrequency(frequency)
	osc.SetWaveform(Sawtooth)

	// Calculate expected period in samples
	expectedPeriod := sampleRate / frequency // ~100.23 samples

	// Track zero crossings to measure period
	lastSample := osc.Process()
	var zeroCrossings []int
	for i := 1; i < 1000; i++ {
		sample := osc.Process()
		// Detect upward zero crossing
		if lastSample < 0 && sample >= 0 {
			zeroCrossings = append(zeroCrossings, i)
		}
		lastSample = sample
	}

	// Should have at least a few crossings
	if len(zeroCrossings) < 3 {
		t.Errorf("Expected multiple zero crossings, got %d", len(zeroCrossings))
	}

	// Check period between crossings
	if len(zeroCrossings) >= 2 {
		period := float64(zeroCrossings[1] - zeroCrossings[0])
		if math.Abs(period-expectedPeriod) > 2.0 {
			t.Errorf("Period = %f samples, want ~%f", period, expectedPeriod)
		}
	}
}

func TestOscillatorPhaseAccumulation(t *testing.T) {
	osc := NewOscillator(44100.0)
	osc.SetFrequency(1.0) // 1 Hz = 44100 samples per cycle

	initialPhase := osc.phase
	osc.Process()

	// Phase should have incremented
	if osc.phase <= initialPhase {
		t.Error("Phase should increment after Process()")
	}

	// Phase should wrap at 1.0
	osc.phase = 0.999
	osc.Process()
	if osc.phase >= 1.0 {
		t.Errorf("Phase should wrap at 1.0, got %f", osc.phase)
	}
}

func TestOscillatorSquareWave(t *testing.T) {
	osc := NewOscillator(44100.0)
	osc.SetFrequency(440.0)
	osc.SetWaveform(Square)
	osc.Reset()

	// Square wave should be either 1.0 or -1.0
	for i := 0; i < 100; i++ {
		sample := osc.Process()
		if sample != 1.0 && sample != -1.0 {
			t.Errorf("Square wave sample should be 1.0 or -1.0, got %f", sample)
		}
	}
}
