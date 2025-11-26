<script lang="ts">

	// Type definitions for keyboard props and keys
	type KeyboardProps = {
		websocket?: WebSocket | null;
		synthMode?: 'client' | 'server';
	};

	type KeyboardKey = {
		note: number;
		name: string;
		isBlack: boolean;
		offset: number;
	};

	// (Global declarations removed; should be in src/global.d.ts)

	// Expand keyboard range for visual fill
	const LOWEST_MIDI = 36; // C2
	const HIGHEST_MIDI = 84; // C6
	const TOTAL_KEYS = HIGHEST_MIDI - LOWEST_MIDI + 1;

	// For visual fill, ensure keyboard width matches TOTAL_KEYS * whiteKeyWidth
	// --- Client-side synth engine ---
	let audioCtx: AudioContext | null = null;
	// Each note maps to an array of oscillators/gains for layering
	let oscillators: Record<number, OscillatorNode[]> = {};
	// Expose oscillators for real-time control
	if (typeof window !== 'undefined') {
		window.__synthOscillators = oscillators;
	}
	let gains: Record<number, GainNode[]> = {};
	if (typeof window !== 'undefined') {
		window.oscParams = window.oscParams || {};
	}

	function getOscType(waveform: string): OscillatorType {
		switch (waveform) {
			case 'triangle': return 'triangle';
			case 'sawtooth': return 'sawtooth';
			case 'square': return 'square';
			default: return 'sine';
		}
	}

	// Custom PeriodicWave definitions
	let periodicWaves: Record<string, PeriodicWave> = {};
	function getPeriodicWave(type: string): PeriodicWave | null {
		if (!audioCtx) return null;
		if (periodicWaves[type]) return periodicWaves[type];
		// Triangle-Sawtooth: blend triangle and sawtooth
		if (type === 'triangleSawtooth') {
			// Strong all harmonics, but even harmonics slightly reduced
			// This is much brighter than triangle, close to sawtooth
			const harmonics = 16;
			const real = new Float32Array(harmonics);
			real[0] = 0;
			for (let n = 1; n < harmonics; n++) {
				// Odd harmonics full, even harmonics half amplitude
				real[n] = n % 2 === 1 ? 1 / n : 0.5 / n;
			}
			const imag = new Float32Array(harmonics);
			periodicWaves[type] = audioCtx.createPeriodicWave(real, imag);
			return periodicWaves[type];
		}
		// Pulse Wide: 25% duty cycle
		if (type === 'pulseWide') {
			// Only odd harmonics, strong 3rd/5th
			const real = new Float32Array([0, 1, 0, 0.7, 0, 0.5]);
			const imag = new Float32Array(real.length);
			periodicWaves[type] = audioCtx.createPeriodicWave(real, imag);
			return periodicWaves[type];
		}
		// Pulse Narrow: 10% duty cycle
		if (type === 'pulseNarrow') {
			// Only odd harmonics, strong 5th/7th
			const real = new Float32Array([0, 1, 0, 0.3, 0, 0.7, 0, 0.5]);
			const imag = new Float32Array(real.length);
			periodicWaves[type] = audioCtx.createPeriodicWave(real, imag);
			return periodicWaves[type];
		}
		return null;
	}
	if (typeof window !== 'undefined') {
		window.getPeriodicWave = getPeriodicWave;
	}

	function clientNoteOn(note: number) {
		if (typeof window === 'undefined') return;
		if (!audioCtx) audioCtx = new window.AudioContext();
		// Prevent duplicate oscillators for the same note
		if (oscillators[note]) return;
		const freq = 440 * Math.pow(2, (note - 69) / 12);
		// Collect all oscillator bank params (assume 3 banks: notes 60, 64, 67)
		const bankNotes = [60, 64, 67];
		const oscArr: OscillatorNode[] = [];
		const gainArr: GainNode[] = [];
		// Range multipliers: 32'=0.5, 16'=1, 8'=2, 4'=4, 2'=8
		const rangeMultipliers: { [key: number]: number } = { 32: 0.5, 16: 1, 8: 2, 4: 4, 2: 8 };
		for (let i = 0; i < bankNotes.length; i++) {
			const params = window.oscParams[bankNotes[i]] || {};
			const osc = audioCtx.createOscillator();
			const gain = audioCtx.createGain();
			// Use custom PeriodicWave for special types
			console.log(`[Keyboard] Creating oscillator for bank ${bankNotes[i]}: type=${params.type}`);
			if (['triangleSawtooth', 'pulseWide', 'pulseNarrow'].includes(params.type)) {
				const wave = getPeriodicWave(params.type);
				if (wave) {
					osc.setPeriodicWave(wave);
				} else {
					osc.type = 'sawtooth';
				}
			} else {
				osc.type = params.type as OscillatorType;
			}
			// Default to 16' if not set
			const range = params.range || 16;
			const multiplier = rangeMultipliers[range] || 1;
			// OSC3 control: if OFF, set OSC 3 to LFO frequency
			if (i === 2 && typeof window !== 'undefined' && window.osc3Control === false) {
				osc.frequency.value = 6; // LFO mode (6 Hz)
			} else {
				// Calculate oscillator frequency: base freq * multiplier
				osc.frequency.value = freq * multiplier;
			}
			osc.detune.value = typeof params.detune === 'number' ? params.detune : 0;
			gain.gain.value = params.gain || 0.2;
			osc.connect(gain).connect(audioCtx.destination);
			osc.start();
			oscArr.push(osc);
			gainArr.push(gain);
		}
		oscillators[note] = oscArr;
		gains[note] = gainArr;
	}

	function clientNoteOff(note: number) {
		if (typeof window === 'undefined') return;
		const oscArr = oscillators[note];
		const gainArr = gains[note];
		if (Array.isArray(oscArr) && Array.isArray(gainArr)) {
			for (let i = 0; i < oscArr.length; i++) {
				try {
					oscArr[i].stop(audioCtx!.currentTime + 0.01);
				} catch (e) {
					try { oscArr[i].stop(); } catch (err) { console.warn('Oscillator stop error', err); }
				}
				try { oscArr[i].disconnect(); } catch (err) { console.warn('Oscillator disconnect error', err); }
				try { gainArr[i].disconnect(); } catch (err) { console.warn('Gain disconnect error', err); }
			}
			delete oscillators[note];
			delete gains[note];
		}
	}
	// (Removed stray closing brace and duplicate code)
	// For computer keyboard mapping, map asdfghjkl; to center octave
	const QWERTY_ROW2 = ['a','s','d','f','g','h','j','k','l',';'];
	const QWERTY_MIDI_START = 60; // Middle C (C4)
	const QWERTY_MIDI_MAP = QWERTY_ROW2.map((key, i) => QWERTY_MIDI_START + i);

	let { websocket = null, synthMode = 'server' }: KeyboardProps = $props();
	let activeNotes = $state(new Set<number>());

	// Generate keyboard layout
	function generateKeys(): KeyboardKey[] {
		const keys: KeyboardKey[] = [];
		const whiteKeyWidth = 20;
		const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
		let whiteKeyIndex = 0;
		for (let note = LOWEST_MIDI; note <= HIGHEST_MIDI; note++) {
			const noteIndex = note % 12;
			const noteName = noteNames[noteIndex];
			const isBlack = noteName.includes('#');
			if (!isBlack) {
				keys.push({
					note,
					name: noteName,
					isBlack: false,
					offset: whiteKeyIndex * whiteKeyWidth
				});
				whiteKeyIndex++;
			}
		}
		// Add black keys
		whiteKeyIndex = 0;
		for (let note = LOWEST_MIDI; note <= HIGHEST_MIDI; note++) {
			const noteIndex = note % 12;
			const noteName = noteNames[noteIndex];
			const isBlack = noteName.includes('#');
			if (isBlack) {
				const blackKeyOffset = whiteKeyIndex * whiteKeyWidth - 6;
				keys.push({
					note,
					name: noteName,
					isBlack: true,
					offset: blackKeyOffset
				});
			} else {
				whiteKeyIndex++;
			}
		}
		return keys;
	}

	const keys = generateKeys();
	const whiteKeys = keys.filter(k => !k.isBlack);
	const blackKeys = keys.filter(k => k.isBlack);

	// Listen for MIDI messages from WebSocket
	$effect(() => {
		if (!websocket) return;
		
		console.log('[Keyboard] WebSocket effect: adding message listener');
		const handleMessage = (event: MessageEvent) => {
			const msg = JSON.parse(event.data);
			console.log('[Keyboard] Received WebSocket message:', msg);
			if (msg.type === 'midi') {
				if (msg.action === 'noteOn') {
					activeNotes = new Set(activeNotes);
					activeNotes.add(msg.note);
					console.log('[Keyboard] MIDI noteOn received:', msg.note);
				} else if (msg.action === 'noteOff') {
					activeNotes = new Set(activeNotes);
					activeNotes.delete(msg.note);
					console.log('[Keyboard] MIDI noteOff received:', msg.note);
				}
			}
		};
		
		websocket.addEventListener('message', handleMessage);
		websocket.addEventListener('close', () => {
			console.warn('[Keyboard] WebSocket closed');
		});
		websocket.addEventListener('open', () => {
			console.log('[Keyboard] WebSocket opened');
		});
		return () => {
			websocket?.removeEventListener('message', handleMessage);
		};
	});

	function sendNoteOn(note: number) {
		activeNotes = new Set(activeNotes);
		activeNotes.add(note);
		if (synthMode === 'client') {
			clientNoteOn(note);
		} else if (websocket && websocket.readyState === WebSocket.OPEN) {
			console.log('[Keyboard] Sending noteOn to backend:', note);
			websocket.send(JSON.stringify({
				type: 'noteOn',
				note: note,
				velocity: 100
			}));
		} else {
			console.warn('[Keyboard] WebSocket not ready:', websocket ? websocket.readyState : 'null');
		}
	}

	function sendNoteOff(note: number) {
		activeNotes = new Set(activeNotes);
		activeNotes.delete(note);
		if (synthMode === 'client') {
			clientNoteOff(note);
		} else if (websocket && websocket.readyState === WebSocket.OPEN) {
			console.log('[Keyboard] Sending noteOff to backend:', note);
			websocket.send(JSON.stringify({
				type: 'noteOff',
				note: note
			}));
		} else {
			console.warn('[Keyboard] WebSocket not ready:', websocket ? websocket.readyState : 'null');
		}
	}

	function handleKeyMouseDown(note: number) {
		console.log('Key pressed:', note);
		sendNoteOn(note);
	}

	function handleKeyMouseUp(note: number) {
		sendNoteOff(note);
	}

	function handleKeyMouseLeave(note: number) {
		// Release note if mouse leaves while pressed
		if (activeNotes.has(note)) {
			sendNoteOff(note);
		}
	}

	function isKeyActive(note: number): boolean {
		return activeNotes.has(note);
	}

	// Track which computer keys are currently held to avoid duplicate noteOn
	let heldKeys = $state(new Set<string>());

	$effect(() => {
		if (typeof window === 'undefined') return;
		function handleKeyDown(e: KeyboardEvent) {
			const idx = QWERTY_ROW2.indexOf(e.key);
			if (idx !== -1 && !heldKeys.has(e.key)) {
				heldKeys.add(e.key);
				sendNoteOn(QWERTY_MIDI_MAP[idx]);
			}
		}
		function handleKeyUp(e: KeyboardEvent) {
			const idx = QWERTY_ROW2.indexOf(e.key);
			if (idx !== -1 && heldKeys.has(e.key)) {
				heldKeys.delete(e.key);
				sendNoteOff(QWERTY_MIDI_MAP[idx]);
			}
		}
		window.addEventListener('keydown', handleKeyDown);
		window.addEventListener('keyup', handleKeyUp);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
			window.removeEventListener('keyup', handleKeyUp);
		};
	});
</script>

<div class="keyboard-container">
	<div class="keyboard" style="width: {TOTAL_KEYS * 20}px;">
		<!-- White keys -->
		{#each whiteKeys as key}
			<button
				class="key white-key"
				class:active={isKeyActive(key.note)}
				style="left: {key.offset}px;"
				onmousedown={() => handleKeyMouseDown(key.note)}
				onmouseup={() => handleKeyMouseUp(key.note)}
				onmouseleave={() => handleKeyMouseLeave(key.note)}
				aria-label="Note {key.name}"
			>
			</button>
		{/each}
		
		<!-- Black keys (rendered on top) -->
		{#each blackKeys as key}
			<button
				class="key black-key"
				class:active={isKeyActive(key.note)}
				style="left: {key.offset}px;"
				onmousedown={() => handleKeyMouseDown(key.note)}
				onmouseup={() => handleKeyMouseUp(key.note)}
				onmouseleave={() => handleKeyMouseLeave(key.note)}
				aria-label="Note {key.name}"
			>
			</button>
		{/each}
	</div>
</div>

<style>
	.keyboard-container {
		width: 100%;
		display: flex;
		justify-content: flex-end; /* Changed from center to right-align */
		padding: 0; /* Remove padding to extend to frame edge */
		background: #1a1a1a;
	}
	
	.keyboard {
		position: relative;
		height: 180px; /* Increased from 120px */
		width: fit-content;
	}
	
	.key {
		position: absolute;
		border: none;
		cursor: pointer;
		transition: all 100ms ease;
		user-select: none;
		outline: none;
	}
	
	.white-key {
		width: 20px;
		height: 150px; /* Increased from 100px */
		background: #f5f1e8;
		border: 1px solid #d0ccc0;
		border-radius: 0 0 3px 3px;
		box-shadow: 
			inset 0 -2px 4px rgba(0, 0, 0, 0.1),
			0 2px 4px rgba(0, 0, 0, 0.2);
		z-index: 1;
	}
	
	.white-key:hover {
		background: #ffffff;
	}
	
	.white-key:active,
	.white-key.active {
		background: #ff6600;
		box-shadow: 
			inset 0 2px 6px rgba(0, 0, 0, 0.3),
			0 0 15px rgba(255, 102, 0, 0.6);
	}
	
	.black-key {
		width: 12px;
		height: 100px; /* Increased from 65px (proportional to white key increase) */
		background: #1a1a1a;
		border: 1px solid #000000;
		border-radius: 0 0 2px 2px;
		box-shadow: 
			inset 0 -2px 3px rgba(255, 255, 255, 0.1),
			0 3px 5px rgba(0, 0, 0, 0.5);
		z-index: 2;
	}
	
	.black-key:hover {
		background: #2a2a2a;
	}
	
	.black-key:active,
	.black-key.active {
		background: #ff6600;
		box-shadow: 
			inset 0 2px 6px rgba(0, 0, 0, 0.4),
			0 0 15px rgba(255, 102, 0, 0.8);
	}
</style>
