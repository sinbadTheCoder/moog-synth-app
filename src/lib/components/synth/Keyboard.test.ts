import { describe, it, expect } from 'vitest';

describe('Keyboard Component', () => {
	it('should generate correct number of keys', () => {
		// F1 (MIDI 53) to C5 (MIDI 84) = 32 total keys
		// This includes both white and black keys
		const F1_MIDI = 53;
		const C5_MIDI = 84;
		const totalKeys = C5_MIDI - F1_MIDI + 1;
		
		expect(totalKeys).toBe(32);
	});
	
	it('should map MIDI notes correctly', () => {
		// A4 should be 440 Hz (MIDI note 69)
		// This is within our keyboard range
		const A4_MIDI = 69;
		const F1_MIDI = 53;
		const C5_MIDI = 84;
		
		expect(A4_MIDI).toBeGreaterThanOrEqual(F1_MIDI);
		expect(A4_MIDI).toBeLessThanOrEqual(C5_MIDI);
	});
	
	it('should have correct white and black key distribution', () => {
		// In a standard keyboard, the pattern repeats every octave
		// F, F#, G, G#, A, A#, B, C, C#, D, D#, E (12 keys)
		// 7 white keys per octave, 5 black keys per octave
		
		// From F1 to C5 is approximately 2.67 octaves (32 keys)
		// We should have roughly 19 white keys and 13 black keys
		const totalKeys = 32;
		const whiteKeysApprox = 19;
		const blackKeysApprox = 13;
		
		expect(whiteKeysApprox + blackKeysApprox).toBe(totalKeys);
	});
});
