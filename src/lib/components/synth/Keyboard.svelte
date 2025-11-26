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

	// F1 (MIDI 53) to C5 (MIDI 84) = 44 keys
	const F1_MIDI = 53;
	const C5_MIDI = 84;

	let { websocket = null }: KeyboardProps = $props();
	let activeNotes = $state(new Set<number>());

	// Generate keyboard layout
	function generateKeys(): KeyboardKey[] {
		const keys: KeyboardKey[] = [];
		const whiteKeyWidth = 20;
		const noteNames = ['F', 'F#', 'G', 'G#', 'A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E'];
		
		// Starting from F (index 5 in standard C-based octave)
		// F=5, F#=6, G=7, G#=8, A=9, A#=10, B=11, C=0, C#=1, D=2, D#=3, E=4
		const startOffset = 5; // Start at F
		
		let whiteKeyIndex = 0;
		
		for (let note = F1_MIDI; note <= C5_MIDI; note++) {
			const noteIndex = (note - startOffset) % 12;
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
		
		// Add black keys with offsets between white keys
		whiteKeyIndex = 0;
		for (let note = F1_MIDI; note <= C5_MIDI; note++) {
			const noteIndex = (note - startOffset) % 12;
			const noteName = noteNames[noteIndex];
			const isBlack = noteName.includes('#');
			
			if (isBlack) {
				// Position black key between white keys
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
		
		const handleMessage = (event: MessageEvent) => {
			const msg = JSON.parse(event.data);
			if (msg.type === 'midi') {
				if (msg.action === 'noteOn') {
					activeNotes.add(msg.note);
				} else if (msg.action === 'noteOff') {
					activeNotes.delete(msg.note);
				}
			}
		};
		
		websocket.addEventListener('message', handleMessage);
		
		return () => {
			websocket?.removeEventListener('message', handleMessage);
		};
	});

	function sendNoteOn(note: number) {
		activeNotes.add(note);
		console.log('sendNoteOn:', note, 'WebSocket state:', websocket?.readyState);
		if (websocket && websocket.readyState === WebSocket.OPEN) {
			console.log('Sending noteOn to backend:', note);
			websocket.send(JSON.stringify({
				type: 'noteOn',
				note: note,
				velocity: 100
			}));
		} else {
			console.log('WebSocket not ready:', websocket ? websocket.readyState : 'null');
		}
	}

	function sendNoteOff(note: number) {
		activeNotes.delete(note);
		if (websocket && websocket.readyState === WebSocket.OPEN) {
			websocket.send(JSON.stringify({
				type: 'noteOff',
				note: note
			}));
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
</script>

<div class="keyboard-container">
	<div class="keyboard">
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
		justify-content: center;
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
