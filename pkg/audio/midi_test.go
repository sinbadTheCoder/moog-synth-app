package audio

import (
	"math"
	"testing"
)

func TestMIDINoteToFrequency(t *testing.T) {
	tests := []struct {
		note     int
		expected float64
	}{
		{69, 440.0},   // A4
		{57, 220.0},   // A3
		{81, 880.0},   // A5
		{60, 261.626}, // Middle C (C4)
		{48, 130.813}, // C3
	}

	for _, tt := range tests {
		freq := MIDINoteToFrequency(tt.note)
		if math.Abs(freq-tt.expected) > 0.01 {
			t.Errorf("MIDINoteToFrequency(%d) = %f, want %f", tt.note, freq, tt.expected)
		}
	}
}

func TestMIDIHandler(t *testing.T) {
	mh := NewMIDIHandler()

	// Initial state
	if mh.IsNoteOn() {
		t.Error("Expected noteOn to be false initially")
	}

	// Note on
	mh.HandleNoteOn(60, 100)
	if !mh.IsNoteOn() {
		t.Error("Expected noteOn to be true after HandleNoteOn")
	}
	if mh.GetCurrentNote() != 60 {
		t.Errorf("Expected current note 60, got %d", mh.GetCurrentNote())
	}
	if mh.GetVelocity() != 100 {
		t.Errorf("Expected velocity 100, got %d", mh.GetVelocity())
	}

	// Note off
	mh.HandleNoteOff(60)
	if mh.IsNoteOn() {
		t.Error("Expected noteOn to be false after HandleNoteOff")
	}
	if mh.GetVelocity() != 0 {
		t.Errorf("Expected velocity 0, got %d", mh.GetVelocity())
	}

	// Note off for different note (should not affect current note)
	mh.HandleNoteOn(60, 100)
	mh.HandleNoteOff(61)
	if !mh.IsNoteOn() {
		t.Error("Expected noteOn to still be true after NoteOff for different note")
	}
}
