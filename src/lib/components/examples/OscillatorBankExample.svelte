<script lang="ts">
  /**
   * Oscillator Bank Example Component
   * Demonstrates the Moog Design System usage
   * 
   * This example shows:
   * - Wood frame and panel structure
   * - Oscillator rows with controls
   * - Knobs with labels and LCD displays
   * - OSC 3 rocker switch positioning
   * - Proper spacing and alignment
   */
  
  import { onMount } from 'svelte';
  
  // Example state for controls
  let osc1Range = $state(32);
  let osc1Frequency = $state(8);
  let osc1Waveform = $state(1);
  
  let osc2Range = $state(16);
  let osc2Frequency = $state(4);
  let osc2Waveform = $state(2);
  
  let osc3Range = $state(8);
  let osc3Frequency = $state(2);
  let osc3Waveform = $state(1);
  let osc3Control = $state(false); // false = OFF, true = ON
  
  // Convert knob values to rotation degrees (-90 to 270 degrees = 360° range)
  function valueToRotation(value: number, min: number, max: number): number {
    const percentage = (value - min) / (max - min);
    return -90 + (percentage * 360);
  }
  
  // Example rotation angles for knobs
  const osc1RangeRotation = $derived(valueToRotation(osc1Range, 2, 64));
  const osc1FreqRotation = $derived(valueToRotation(osc1Frequency, 0, 10));
  const osc1WaveRotation = $derived(valueToRotation(osc1Waveform, 0, 5));
  
  const osc2RangeRotation = $derived(valueToRotation(osc2Range, 2, 64));
  const osc2FreqRotation = $derived(valueToRotation(osc2Frequency, 0, 10));
  const osc2WaveRotation = $derived(valueToRotation(osc2Waveform, 0, 5));
  
  const osc3RangeRotation = $derived(valueToRotation(osc3Range, 2, 64));
  const osc3FreqRotation = $derived(valueToRotation(osc3Frequency, 0, 10));
  const osc3WaveRotation = $derived(valueToRotation(osc3Waveform, 0, 5));
  
  // Toggle OSC 3 Control switch
  function toggleOsc3Control() {
    osc3Control = !osc3Control;
  }
</script>

<div class="synth-wrapper">
  <!-- Wood Frame -->
  <div class="moog-wood-frame" style="background-image: url('/mocks/dark-wood.png'); background-size: cover; background-position: center;">
    
    <!-- Main Control Panel -->
    <div class="moog-panel">
      
      <!-- Panel Content with White Dividing Lines -->
      <div class="moog-panel-content">
        
        <!-- Oscillator Bank with Stippled Texture -->
        <div class="moog-stippled-texture" style="position: relative;">
          
          <!-- Oscillator Bank -->
          <div class="moog-oscillator-bank">
            
            <!-- OSC 1 Row -->
            <div class="moog-oscillator-row">
              <div class="moog-oscillator-header">OSC 1</div>
              
              <!-- Range Control -->
              <div class="moog-control">
                <div class="moog-control-label">RANGE</div>
                <div class="moog-knob-wrapper">
                  <div class="moog-knob" style="--rotation: {osc1RangeRotation}deg;"></div>
                </div>
                <div class="moog-lcd-display">{osc1Range}'</div>
              </div>
              
              <!-- Frequency Control -->
              <div class="moog-control">
                <div class="moog-control-label moog-control-label-two-line">FREQUENCY</div>
                <div class="moog-knob-wrapper">
                  <div class="moog-knob" style="--rotation: {osc1FreqRotation}deg;"></div>
                </div>
                <div class="moog-lcd-display">{osc1Frequency.toFixed(1)}</div>
              </div>
              
              <!-- Waveform Control -->
              <div class="moog-control">
                <div class="moog-control-label">WAVEFORM</div>
                <div class="moog-knob-wrapper">
                  <div class="moog-knob" style="--rotation: {osc1WaveRotation}deg;"></div>
                </div>
                <div class="moog-lcd-display">{osc1Waveform}</div>
              </div>
            </div>
            
            <!-- OSC 2 Row -->
            <div class="moog-oscillator-row">
              <div class="moog-oscillator-header">OSC 2</div>
              
              <!-- Range Control -->
              <div class="moog-control">
                <div class="moog-control-label">RANGE</div>
                <div class="moog-knob-wrapper">
                  <div class="moog-knob" style="--rotation: {osc2RangeRotation}deg;"></div>
                </div>
                <div class="moog-lcd-display">{osc2Range}'</div>
              </div>
              
              <!-- Frequency Control -->
              <div class="moog-control">
                <div class="moog-control-label moog-control-label-two-line">FREQUENCY</div>
                <div class="moog-knob-wrapper">
                  <div class="moog-knob" style="--rotation: {osc2FreqRotation}deg;"></div>
                </div>
                <div class="moog-lcd-display">{osc2Frequency.toFixed(1)}</div>
              </div>
              
              <!-- Waveform Control -->
              <div class="moog-control">
                <div class="moog-control-label">WAVEFORM</div>
                <div class="moog-knob-wrapper">
                  <div class="moog-knob" style="--rotation: {osc2WaveRotation}deg;"></div>
                </div>
                <div class="moog-lcd-display">{osc2Waveform}</div>
              </div>
            </div>
            
            <!-- OSC 3 Row with Rocker Switch -->
            <div class="moog-oscillator-row">
              <div class="moog-oscillator-header" style="left: auto; right: 50%; transform: translateX(50%);">OSC 3</div>
              
              <!-- OSC 3 Control Rocker Switch -->
              <div class="moog-rocker-control">
                <div class="moog-rocker-label">OSC 3<br>CONTROL</div>
                <div 
                  class="moog-rocker-switch {osc3Control ? 'on' : 'off'}" 
                  onclick={toggleOsc3Control}
                  onkeydown={(e) => e.key === 'Enter' || e.key === ' ' ? toggleOsc3Control() : null}
                  role="switch"
                  aria-checked={osc3Control}
                  tabindex="0"
                >
                  <div class="moog-rocker-bottom"></div>
                </div>
                <div class="moog-rocker-lcd">{osc3Control ? 'ON' : 'OFF'}</div>
              </div>
              
              <!-- OSC 3 Controls Wrapper -->
              <div class="moog-osc3-controls">
                <!-- Range Control -->
                <div class="moog-control">
                  <div class="moog-control-label">RANGE</div>
                  <div class="moog-knob-wrapper">
                    <div class="moog-knob" style="--rotation: {osc3RangeRotation}deg;"></div>
                  </div>
                  <div class="moog-lcd-display">{osc3Range}'</div>
                </div>
                
                <!-- Frequency Control -->
                <div class="moog-control">
                  <div class="moog-control-label moog-control-label-two-line">FREQUENCY</div>
                  <div class="moog-knob-wrapper">
                    <div class="moog-knob" style="--rotation: {osc3FreqRotation}deg;"></div>
                  </div>
                  <div class="moog-lcd-display">{osc3Frequency.toFixed(1)}</div>
                </div>
                
                <!-- Waveform Control -->
                <div class="moog-control">
                  <div class="moog-control-label">WAVEFORM</div>
                  <div class="moog-knob-wrapper">
                    <div class="moog-knob" style="--rotation: {osc3WaveRotation}deg;"></div>
                  </div>
                  <div class="moog-lcd-display">{osc3Waveform}</div>
                </div>
              </div>
            </div>
            
          </div>
          
          <!-- Section Header -->
          <div class="moog-section-header">OSCILLATOR BANK</div>
          
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .synth-wrapper {
    position: relative;
    width: 900px;
    max-width: 95vw;
  }
</style>
