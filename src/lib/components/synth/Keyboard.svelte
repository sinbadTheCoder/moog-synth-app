<script lang="ts">
	interface KeyboardKey {
		note: number;
		name: string;
		isBlack: boolean;
		offset: number; // Position offset in pixels
	}

	interface KeyboardProps {
		websocket?: WebSocket | null;
	}

	// Expand keyboard range for visual fill
	const LOWEST_MIDI = 36; // C2
	const HIGHEST_MIDI = 84; // C6
	const TOTAL_KEYS = HIGHEST_MIDI - LOWEST_MIDI + 1;

	// For visual fill, ensure keyboard width matches TOTAL_KEYS * whiteKeyWidth
	// For computer keyboard mapping, map asdfghjkl; to center octave
	const QWERTY_ROW2 = ['a','s','d','f','g','h','j','k','l',';'];
	const QWERTY_MIDI_START = 60; // Middle C (C4)
	const QWERTY_MIDI_MAP = QWERTY_ROW2.map((key, i) => QWERTY_MIDI_START + i);

	let { websocket = null }: KeyboardProps = $props();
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
		console.log('[Keyboard] sendNoteOn:', note, 'WebSocket state:', websocket?.readyState);
		if (websocket && websocket.readyState === WebSocket.OPEN) {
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
		console.log('[Keyboard] sendNoteOff:', note, 'WebSocket state:', websocket?.readyState);
		if (websocket && websocket.readyState === WebSocket.OPEN) {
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
