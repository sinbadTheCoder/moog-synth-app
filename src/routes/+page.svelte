<script lang="ts">
	import OscillatorRow from '$lib/components/synth/OscillatorRow.svelte';
	import '$lib/styles/design-system.css';
</script>

<svelte:head>
	<title>Moog Synthesizer - Phase 3 Prototype</title>
</svelte:head>

<main>
	<div class="demo-container">
		<!-- Wood Frame (matching mockup.html) -->
		<div class="moog-wood-frame" style="background-image: url('/dark-wood.png'); background-size: cover; background-position: center;">
			
			<!-- Main Control Panel -->
			<div class="moog-panel">
				
				<!-- Panel Content with White Dividing Lines -->
				<div class="moog-panel-content">
					
					<!-- Oscillator Bank with Stippled Texture -->
					<div class="moog-stippled-texture" style="position: relative;">
						
						<!-- Oscillator Bank -->
						<div class="moog-oscillator-bank">
							
							<!-- OSC 1 Row -->
							<OscillatorRow oscillatorNumber={1} />
							
							<!-- OSC 2 Row -->
							<OscillatorRow oscillatorNumber={2} />
							
							<!-- OSC 3 Row -->
							<OscillatorRow oscillatorNumber={3} />
							
						</div>
						
						<!-- Section Header -->
						<div class="moog-section-header">OSCILLATOR BANK</div>
						
					</div>
				</div>
			</div>
		</div>
		
		<div class="info-panel">
			<h3>Moog Synthesizer - Phase 3</h3>
			<p>Oscillator Row Component Prototype</p>
			<ul>
				<li>Drag knobs vertically to adjust values</li>
				<li>Use arrow keys for fine control when focused</li>
				<li>Range: 2' to 64' (octave selection)</li>
				<li>Frequency: 0.0 to 10.0 (fine tuning)</li>
				<li>Waveform: 0 to 5 (waveform selection)</li>
			</ul>
		</div>
	</div>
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
	
	.demo-container {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		max-width: 1200px;
		width: 100%;
	}
	
	.moog-wood-frame {
		position: relative;
		width: 900px;
		max-width: 95vw;
		margin: 0 auto;
	}
	
	.info-panel {
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 8px;
		padding: 1.5rem;
		color: #e0e0e0;
		max-width: 600px;
		margin: 0 auto;
	}
	
	.info-panel h3 {
		margin: 0 0 0.5rem 0;
		color: #FF6B35;
		font-size: 1.5rem;
	}
	
	.info-panel p {
		margin: 0 0 1rem 0;
		color: #b0b0b0;
	}
	
	.info-panel ul {
		margin: 0;
		padding-left: 1.5rem;
		line-height: 1.6;
	}
	
	.info-panel li {
		margin-bottom: 0.5rem;
	}
	
	@media (max-width: 768px) {
		main {
			padding: 1rem;
		}
		
		.demo-container {
			gap: 1rem;
		}
		
		.info-panel {
			padding: 1rem;
		}
	}
</style>
