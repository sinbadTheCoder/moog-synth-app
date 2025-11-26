<script lang="ts">
	import type { Snippet } from 'svelte';
	
	interface Props {
		children: Snippet;
	}
	
	let { children }: Props = $props();
</script>

<div class="synth-frame">
	<div class="wood-border">
		<div class="control-panel">
			{@render children()}
		</div>
	</div>
</div>

<style>
	.synth-frame {
		width: 900px;
		max-width: 95vw;
		margin: 0 auto;
		/* Moog wood panel color - dark brown from mockup */
		background-color: #523400;
		background-image: url('/dark-wood.png');
		background-size: cover;
		background-position: center;
		padding: 70px 70px 0 70px; /* Remove bottom padding to extend keyboard to edge */
		border-radius: 8px;
		box-shadow: 
			0 12px 40px rgba(0, 0, 0, 0.6),
			inset 0 2px 6px rgba(0, 0, 0, 0.4),
			inset 0 -2px 6px rgba(0, 0, 0, 0.3);
		position: relative;
		overflow: hidden;
	}
	
	.wood-border {
		position: relative;
	}
	
	.control-panel {
		background: #1a1a1a;
		border-radius: 4px;
		box-shadow: 
			inset 0 4px 12px rgba(0, 0, 0, 0.6),
			inset 0 -1px 3px rgba(255, 255, 255, 0.05),
			0 2px 4px rgba(0, 0, 0, 0.3);
		position: relative;
	}
	
	/* Add stippled texture to control panel */
	.control-panel::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-image: url("data:image/svg+xml,%3Csvg width='6' height='6' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='0.5' fill='rgba(255,255,255,0.02)'/%3E%3C/svg%3E");
		pointer-events: none;
		border-radius: 4px;
	}
	
	@media (max-width: 768px) {
		.synth-frame {
			padding: 40px 40px 0 40px;
		}
	}
	
	@media (max-width: 480px) {
		.synth-frame {
			padding: 20px 20px 0 20px;
		}
	}
</style>
