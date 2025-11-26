<script lang="ts">
	import OscillatorRow from '$lib/components/synth/OscillatorRow.svelte';
	import Keyboard from '$lib/components/synth/Keyboard.svelte';
	import SynthFrame from '$lib/components/synth/SynthFrame.svelte';
	import { untrack } from 'svelte';
	import '$lib/styles/design-system.css';

	// Synth mode: 'client' or 'server'
	let synthMode = $state<'client' | 'server'>('server');
	let ws = $state<WebSocket | null>(null);

	// Connect to WebSocket only in server mode
	$effect(() => {
		if (synthMode !== 'server') {
			ws = null;
			return;
		}
		console.log('Connecting to WebSocket...');
		const socket = new WebSocket('ws://localhost:8080/ws');
		socket.onopen = () => {
			console.log('Main: WebSocket connected, readyState:', socket.readyState);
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
		<!-- Synth Mode Toggle -->
		<div style="margin-bottom: 1rem; text-align: right;">
			<label style="font-weight: bold; color: #fff; margin-right: 1rem;">Synth Mode:</label>
			<select bind:value={synthMode} style="padding: 0.3rem 1rem; border-radius: 4px;">
				<option value="server">Server (Go backend)</option>
				<option value="client">Client (Web Audio)</option>
			</select>
		</div>
		<!-- Main Control Panel -->
		<div class="moog-panel">
			<!-- Panel Content with White Dividing Lines -->
			<div class="moog-panel-content">
				<!-- Oscillator Bank with Stippled Texture -->
				<div class="moog-stippled-texture" style="position: relative;">
					<!-- Oscillator Bank -->
					<div class="moog-oscillator-bank">
						<!-- OSC 1 Row -->
						<OscillatorRow oscillatorNumber={1} websocket={ws} synthMode={synthMode} />
						<!-- OSC 2 Row -->
						<OscillatorRow oscillatorNumber={2} websocket={ws} synthMode={synthMode} />
						<!-- OSC 3 Row -->
						<OscillatorRow oscillatorNumber={3} websocket={ws} synthMode={synthMode} />
					</div>
					<!-- Section Header -->
					<div class="moog-section-header">OSCILLATOR BANK</div>
				</div>
			</div>
		</div>
		<!-- Keyboard -->
		<Keyboard websocket={ws} synthMode={synthMode} />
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
