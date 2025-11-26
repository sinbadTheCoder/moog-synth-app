<script lang="ts">
	import OscillatorRow from '$lib/components/synth/OscillatorRow.svelte';
	import Keyboard from '$lib/components/synth/Keyboard.svelte';
	import SynthFrame from '$lib/components/synth/SynthFrame.svelte';
	import { untrack } from 'svelte';
	import '$lib/styles/design-system.css';
	
	let ws = $state<WebSocket | null>(null);
	
	// Connect to WebSocket (only once)
	$effect(() => {
		console.log('Connecting to WebSocket...');
		const socket = new WebSocket('ws://localhost:8080/ws');
		
		socket.onopen = () => {
			console.log('Main: WebSocket connected, readyState:', socket.readyState);
			// Use untrack to avoid triggering the effect again
			untrack(() => {
				ws = socket;
			});
		};
		
		socket.onerror = (error) => {
			console.error('Main: WebSocket error:', error);
		};
		
		socket.onclose = () => {
			console.log('Main: WebSocket disconnected');
		};
		
		socket.onmessage = (event) => {
			console.log('Main: WebSocket message received:', event.data);
		};
		
		return () => {
			console.log('Main: Closing WebSocket');
			socket.close();
		};
	});
</script>

<svelte:head>
	<title>Moog Synthesizer - Phase 4A</title>
</svelte:head>

<main>
	<SynthFrame>
		<!-- Main Control Panel -->
		<div class="moog-panel">
			
			<!-- Panel Content with White Dividing Lines -->
			<div class="moog-panel-content">
				
				<!-- Oscillator Bank with Stippled Texture -->
				<div class="moog-stippled-texture" style="position: relative;">
					
					<!-- Oscillator Bank -->
					<div class="moog-oscillator-bank">
						
						<!-- OSC 1 Row -->
						<OscillatorRow oscillatorNumber={1} websocket={ws} />
						
						<!-- OSC 2 Row -->
						<OscillatorRow oscillatorNumber={2} websocket={ws} />
						
						<!-- OSC 3 Row -->
						<OscillatorRow oscillatorNumber={3} websocket={ws} />
						
					</div>
					
					<!-- Section Header -->
					<div class="moog-section-header">OSCILLATOR BANK</div>
					
				</div>
			</div>
		</div>
		
		<!-- Keyboard -->
		<Keyboard websocket={ws} />
	</SynthFrame>
</main>

<style>
	main {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		padding: 2rem;
		background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
	}
</style>
