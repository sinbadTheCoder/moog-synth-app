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
    websocket?: WebSocket | null;
  }
  
  let {
    oscillatorNumber = 1,
    rangeValue = $bindable(32),
    frequencyValue = $bindable(0),
    waveformValue = $bindable(2),
    controlEnabled = $bindable(false),
    websocket = null
  }: OscillatorRowProps = $props();
  
  // Oscillator header text
  const headerText = $derived(`OSCILLATOR-${oscillatorNumber}`);
  
  // Convert range value to backend range index
  function rangeToIndex(range: number): number {
    const rangeMap: Record<number, number> = {
      2: 4,   // 2' -> index 4
      4: 3,   // 4' -> index 3
      8: 2,   // 8' -> index 2
      16: 1,  // 16' -> index 1
      32: 0,  // 32' -> index 0
      64: 0   // Use 32' for 64' (or LO)
    };
    return rangeMap[range] ?? 2; // Default to 8'
  }
  
  // Convert waveform value to backend waveform name
  function waveformToName(waveform: number): string {
    const waveformMap = [
      'triangle',      // 0
      'triangleSawtooth', // 1
      'sawtooth',      // 2
      'square',        // 3
      'pulseWide',     // 4
      'pulseNarrow'    // 5
    ];
    return waveformMap[waveform] ?? 'sawtooth';
  }
  
  // Send oscillator update to backend
  function sendOscillatorUpdate() {
    if (websocket && websocket.readyState === WebSocket.OPEN) {
      console.log(`Sending oscillator update: OSC ${oscillatorNumber}`, {
        range: rangeToIndex(rangeValue),
        waveform: waveformToName(waveformValue),
        frequency: frequencyValue
      });
      websocket.send(JSON.stringify({
        type: 'oscillatorUpdate',
        osc: oscillatorNumber,
        range: rangeToIndex(rangeValue),
        waveform: waveformToName(waveformValue),
        frequency: frequencyValue
      }));
    }
  }
  
  // Called when any control value changes
  function handleValueChange() {
    console.log(`OSC ${oscillatorNumber}: Value changed - range=${rangeValue}, waveform=${waveformValue}, freq=${frequencyValue}`);
    sendOscillatorUpdate();
  }
  
  // Called when OSC 3 control changes
  function handleOsc3ControlChange() {
    if (oscillatorNumber === 3 && websocket && websocket.readyState === WebSocket.OPEN) {
      console.log(`OSC 3 Control: ${controlEnabled}`);
      websocket.send(JSON.stringify({
        type: 'osc3Control',
        control: controlEnabled
      }));
    }
  }
</script>

<div class="moog-oscillator-row">
  <div class="moog-oscillator-header" style={oscillatorNumber === 3 ? 'left: auto; right: 50%; transform: translateX(50%);' : ''}>{headerText}</div>
  
  {#if oscillatorNumber === 3}
    <!-- OSC 3 Control Rocker Switch -->
    <RockerSwitch
      bind:value={controlEnabled}
      label="OSC 3<br>CONTROL"
      onchange={handleOsc3ControlChange}
      tooltip="When ON, OSC 3 tracks the keyboard. When OFF, OSC 3 becomes a fixed-frequency LFO for modulation effects."
    />
    
    <!-- OSC 3 Controls Wrapper -->
    <div class="moog-osc3-controls">
      <RotaryKnob
        bind:value={rangeValue}
        min={2}
        max={32}
        step={1}
        label="RANGE"
        unit="'"
        precision={0}
        markerType="range"
        detents={[32, 16, 8, 4, 2]}
        onchange={handleValueChange}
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
        onchange={handleValueChange}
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
        onchange={handleValueChange}
      />
    </div>
  {:else}
    <!-- Regular Oscillator Controls -->
    <RotaryKnob
      bind:value={rangeValue}
      min={2}
      max={32}
      step={1}
      label="RANGE"
      unit="'"
      precision={0}
      markerType="range"
      detents={[32, 16, 8, 4, 2]}
      onchange={handleValueChange}
      tooltip={oscillatorNumber === 1 ? "Oscillator pitch range in feet. 32' is lowest (sub-bass), 16' is bass, 8' is normal, 4' is tenor, 2' is highest (soprano)." : undefined}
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
        onchange={handleValueChange}
        tooltip={oscillatorNumber === 1 ? "Fine-tune detuning in semitones (-8 to +8). Use to create chorus/unison effects by slightly detuning oscillators against each other." : undefined}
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
      onchange={handleValueChange}
      tooltip={oscillatorNumber === 1 ? "Waveform shape: Triangle (smooth), Triangle-Saw (warm), Sawtooth (bright), Square (hollow), Wide Pulse (nasal), Narrow Pulse (thin)." : undefined}
    />
  {/if}
</div>
