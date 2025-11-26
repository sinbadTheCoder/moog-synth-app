<script lang="ts">
  import RotaryKnob from '$lib/components/controls/RotaryKnob.svelte';
  import RockerSwitch from '$lib/components/controls/RockerSwitch.svelte';

  // Props
  let {
    oscillatorNumber = 1,
    rangeValue = 32,
    frequencyValue = 0,
    waveformValue = 2,
    controlEnabled = false,
    websocket = null,
    synthMode = 'server'
  }: {
    oscillatorNumber?: 1 | 2 | 3;
    rangeValue?: number;
    frequencyValue?: number;
    waveformValue?: number;
    controlEnabled?: boolean;
    websocket?: WebSocket | null;
    synthMode?: 'client' | 'server';
  } = $props();

  // Oscillator header text
  const headerText = $derived(`OSCILLATOR-${oscillatorNumber}`);

  // Convert range value to backend range index
  function rangeToIndex(range: number) {
    const rangeMap: { [key: number]: number } = {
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
  function waveformToName(waveform: number) {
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

  // Send oscillator update to backend or client synth
  function sendOscillatorUpdate() {
    if (synthMode === 'client') {
      // Update client synth parameters (global oscParams) for ALL notes
      const waveform = waveformToName(waveformValue);
      // Map unsupported waveforms to closest supported type
      let type: MoogOscillatorType;
      switch (waveformValue) {
        case 0:
          type = 'triangle';
          break;
        case 1:
          type = 'triangleSawtooth';
          break;
        case 2:
          type = 'sawtooth';
          break;
        case 3:
          type = 'square';
          break;
        case 4:
          type = 'pulseWide';
          break;
        case 5:
          type = 'pulseNarrow';
          break;
        default:
          type = 'sawtooth';
      }
      const detune = (frequencyValue || 0) * 100; // semitones to cents
      const gain = 0.2; // fixed for now, could be mapped from range
      window.oscParams = window.oscParams || {};
      // Only update this oscillator's bank note
      const bankNotes = [60, 64, 67];
      const note = bankNotes[(oscillatorNumber ?? 1) - 1];
      window.oscParams[note] = { type: type as OscillatorType, detune, gain, range: rangeValue };
      console.log(`[OscillatorRow] Updated oscParams for note ${note}:`, window.oscParams[note], 'waveformValue:', waveformValue);

      // Real-time update: update all active oscillators for held notes
      if (typeof window !== 'undefined' && window.__synthOscillators) {
        const oscMap = window.__synthOscillators;
        // For each held note, update the corresponding oscillator in the bank
        Object.keys(oscMap).forEach((noteKey) => {
          const oscArr = oscMap[Number(noteKey)];
          if (Array.isArray(oscArr)) {
            const idx = (oscillatorNumber ?? 1) - 1;
            const osc = oscArr[idx];
            if (osc) {
              if (["sine", "triangle", "sawtooth", "square"].includes(type)) {
                try { osc.type = type as OscillatorType; } catch {}
              } else {
                // Use custom PeriodicWave for special types
                if (typeof window !== 'undefined' && window.getPeriodicWave) {
                  const wave = window.getPeriodicWave(type);
                  if (wave) {
                    try { osc.setPeriodicWave(wave); } catch {}
                  }
                }
              }
              try { osc.detune.value = detune; } catch {}
              // Gain is managed by GainNode, not OscillatorNode
              // Update frequency with range
              const baseFreq = 440 * Math.pow(2, (parseInt(noteKey) - 69) / 12);
              const rangeMultipliers: { [key: number]: number } = { 32: 0.5, 16: 1, 8: 2, 4: 4, 2: 8 };
              const multiplier = rangeMultipliers[rangeValue] || 1;
              try { osc.frequency.value = baseFreq * multiplier; } catch {}
            }
          }
        });
      }
    } else if (websocket && websocket.readyState === WebSocket.OPEN) {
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
    sendOscillatorUpdate();
  }

  // Called when OSC 3 control changes
  function handleOsc3ControlChange() {
    if (oscillatorNumber === 3) {
      if (synthMode === 'client') {
        // For demo, just log or set a global flag
        window.osc3Control = controlEnabled;
      } else if (websocket && websocket.readyState === WebSocket.OPEN) {
        websocket.send(JSON.stringify({
          type: 'osc3Control',
          control: controlEnabled
        }));
      }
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
