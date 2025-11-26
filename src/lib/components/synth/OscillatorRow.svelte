<script lang="ts">
  /**
   * Oscillator Row Component
   * Matches mocks/mockup.html oscillator row styling exactly
   * 
   * A single oscillator row with 3 controls (Range, Frequency, Waveform)
   * Uses design system classes from Phase 2
   */
  
  import RotaryKnob from '$lib/components/controls/RotaryKnob.svelte';
  import RockerSwitch from '$lib/components/controls/RockerSwitch.svelte';
  
  interface OscillatorRowProps {
    oscillatorNumber: 1 | 2 | 3;
    rangeValue?: number;
    frequencyValue?: number;
    waveformValue?: number;
    controlEnabled?: boolean;
  }
  
  let {
    oscillatorNumber = 1,
    rangeValue = $bindable(32),
    frequencyValue = $bindable(0),
    waveformValue = $bindable(2),
    controlEnabled = $bindable(false)
  }: OscillatorRowProps = $props();
  
  // Oscillator header text
  const headerText = $derived(`OSC ${oscillatorNumber}`);
</script>

<div class="moog-oscillator-row">
  <div class="moog-oscillator-header" style={oscillatorNumber === 3 ? 'left: auto; right: 50%; transform: translateX(50%);' : ''}>{headerText}</div>
  
  {#if oscillatorNumber === 3}
    <!-- OSC 3 Control Rocker Switch -->
    <RockerSwitch bind:value={controlEnabled} label="OSC 3<br>CONTROL" />
    
    <!-- OSC 3 Controls Wrapper -->
    <div class="moog-osc3-controls">
      <RotaryKnob
        bind:value={rangeValue}
        min={0}
        max={64}
        step={1}
        label="RANGE"
        unit="'"
        precision={0}
        markerType="range"
        detents={[0, 32, 16, 8, 4, 2]}
      />
      
      <RotaryKnob
        bind:value={frequencyValue}
        min={-8}
        max={8}
        step={0.1}
        label="FREQUENCY"
        precision={1}
        twoLineLabel={true}
        markerType="frequency"
      />
      
      <RotaryKnob
        bind:value={waveformValue}
        min={0}
        max={5}
        step={1}
        label="WAVEFORM"
        precision={0}
        markerType="waveform"
        detents={[0, 1, 2, 3, 4, 5]}
      />
    </div>
  {:else}
    <!-- Regular Oscillator Controls -->
    <RotaryKnob
      bind:value={rangeValue}
      min={0}
      max={64}
      step={1}
      label="RANGE"
      unit="'"
      precision={0}
      markerType="range"
      detents={[0, 32, 16, 8, 4, 2]}
    />
    <RotaryKnob
        bind:value={frequencyValue}
        min={-8}
        max={8}
        step={0.1}
        label="FREQUENCY"
        precision={1}
        twoLineLabel={true}
        markerType="frequency"
      />    
      <RotaryKnob
      bind:value={waveformValue}
      min={0}
      max={5}
      step={1}
      label="WAVEFORM"
      precision={0}
      markerType="waveform"
      detents={[0, 1, 2, 3, 4, 5]}
    />
  {/if}
</div>
