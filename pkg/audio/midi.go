package audio

import "math"

// MIDINoteToFrequency converts a MIDI note number to frequency in Hz
// A4 (MIDI note 69) = 440 Hz
func MIDINoteToFrequency(note int) float64 {
	return 440.0 * math.Pow(2.0, float64(note-69)/12.0)
}

// MIDIHandler manages MIDI note on/off events
type MIDIHandler struct {
	currentNote int
	noteOn      bool
	velocity    int
}

// NewMIDIHandler creates a new MIDI handler
func NewMIDIHandler() *MIDIHandler {
	return &MIDIHandler{
		currentNote: 60, // Middle C
		noteOn:      false,
		velocity:    0,
	}
}

// HandleNoteOn processes a MIDI note on event
func (mh *MIDIHandler) HandleNoteOn(note int, velocity int) {
	mh.currentNote = note
	mh.noteOn = true
	mh.velocity = velocity
}

// HandleNoteOff processes a MIDI note off event
func (mh *MIDIHandler) HandleNoteOff(note int) {
	if note == mh.currentNote {
		mh.noteOn = false
		mh.velocity = 0
	}
}

// IsNoteOn returns whether a note is currently playing
func (mh *MIDIHandler) IsNoteOn() bool {
	return mh.noteOn
}

// GetCurrentNote returns the current MIDI note number
func (mh *MIDIHandler) GetCurrentNote() int {
	return mh.currentNote
}

// GetVelocity returns the current note velocity (0-127)
func (mh *MIDIHandler) GetVelocity() int {
	return mh.velocity
}
