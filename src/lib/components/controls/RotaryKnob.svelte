<script lang="ts">
  /**
   * Rotary Knob Control Component
   * Matches Moog Design System from Phase 2
   * 
   * Uses -90° to 270° rotation range (full 360° sweep)
   * Vertical drag interaction for value changes
   */
  
  import InfoTooltip from './InfoTooltip.svelte';
  
  interface KnobProps {
    value: number;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    unit?: string;
    precision?: number;
    twoLineLabel?: boolean;
    markerType?: 'range' | 'frequency' | 'waveform' | 'none';
    detents?: number[]; // Fixed detent positions (e.g., [2, 4, 8, 16, 32, 64])
    onchange?: () => void; // Callback when value changes
    tooltip?: string; // Info tooltip text
  }
  
  let {
    value = $bindable(50),
    min = 0,
    max = 100,
    step = 1,
    label = '',
    unit = '',
    precision = 0,
    twoLineLabel = false,
    markerType = 'none',
    detents = [],
    onchange,
    tooltip
  }: KnobProps = $props();
  
  let isDragging = $state(false);
  let startY = $state(0);
  let startValue = $state(0);
  
  // Map value to rotation (-90° to 270° = full 360° sweep)
  function valueToRotation(val: number, minVal: number, maxVal: number): number {
    // If detents are defined, map to exact marker positions
    if (detents.length > 0) {
      const detentIndex = detents.indexOf(val);
      if (detentIndex !== -1) {
        // Markers span from 285° to 75° (9:30 to 2:30 position)
        // This is a 150° arc wrapping through the top
        const startAngle = 285;
        const endAngle = 75;
        let totalArc = endAngle - startAngle;
        if (totalArc < 0) totalArc += 360; // = 150°
        
        const angleStep = totalArc / (detents.length - 1);
        let markerAngle = startAngle + (detentIndex * angleStep);
        if (markerAngle >= 360) markerAngle -= 360;
        
        // The marker generation uses: const rad = (angle - 90) * (Math.PI / 180)
        // This converts the angle for drawing in SVG coordinates
        // But CSS rotation is already in the right coordinate system
        // CSS rotation should just be the markerAngle directly
        let cssRotation = markerAngle;
        
        return cssRotation;
      }
    }
    
    // Standard linear mapping for frequency knob (no detents)
    // Frequency knob has markers from 110° to 70° (320° arc)
    // This matches the mockup frequency marker generation
    // However, the frequency markers use standard Math.cos/sin (no -90 offset)
    // while other markers use (angle - 90) for the radian conversion
    if (markerType === 'frequency') {
      const startAngle = 110;
      const endAngle = 70;
      let totalArc = endAngle - startAngle;
      if (totalArc < 0) totalArc += 360; // = 320°
      
      const percentage = (val - minVal) / (maxVal - minVal);
      let markerAngle = startAngle + (percentage * totalArc);
      if (markerAngle >= 360) markerAngle -= 360;
      
      // Frequency markers don't use the -90 offset, so we need to add 90 to align
      return markerAngle + 90;
    }
    
    // Default linear mapping for other knobs
    const percentage = (val - minVal) / (maxVal - minVal);
    return -90 + (percentage * 360);
  }
  
  const rotation = $derived(valueToRotation(value, min, max));
  
  // Format display value
  const displayValue = $derived.by(() => {
    // Special case: Range knob at value 0 displays "LO"
    if (markerType === 'range' && value === 0) {
      return 'LO';
    }
    // Special case: Waveform knob displays name instead of number
    if (markerType === 'waveform') {
      const waveformNames = ['TRI', 'TRI/SAW', 'SAW', 'SQR', 'W-PLS', 'N-PLS'];
      return waveformNames[value] || value.toString();
    }
    const formatted = value.toFixed(precision);
    return unit ? `${formatted}${unit}` : formatted;
  });
  
  // Label class
  const labelClass = $derived(twoLineLabel ? 'moog-control-label moog-control-label-two-line' : 'moog-control-label');
  
  // LCD display class based on marker type
  const lcdClass = $derived.by(() => {
    if (markerType === 'range') return 'moog-lcd-display moog-lcd-display-range';
    if (markerType === 'frequency') return 'moog-lcd-display moog-lcd-display-frequency';
    if (markerType === 'waveform') return 'moog-lcd-display moog-lcd-display-waveform';
    return 'moog-lcd-display';
  });
  
  // Generate SVG markers based on type
  function generateMarkers(type: string): string {
    if (type === 'range') {
      // Range markers: LO, 32', 16', 8', 4', 2' (from mockup.html line 747)
      return generateKnobMarkers(['LO', "32'", "16'", "8'", "4'", "2'"]);
    } else if (type === 'frequency') {
      // Frequency markers: 17 tick marks with labeled values at -7, -5, -3, -1, +1, +3, +5, +7
      return generateFrequencyMarkers();
    } else if (type === 'waveform') {
      // Waveform markers: 6 waveform shapes (from mockup.html line 755)
      return generateKnobMarkers(['triangle', 'tri-saw', 'sawtooth', 'square', 'wide-pulse', 'narrow-pulse']);
    }
    return '';
  }
  
  function generateKnobMarkers(labels: string[]): string {
    const startAngle = 285; // 9:30 position
    const endAngle = 75;    // 2:30 position
    const radius = 42.5;
    const centerX = 55;
    const centerY = 55;
    const fontSize = 7;
    const textOffset = 10;
    const knobRadius = 24;
    const tickLength = 8;
    const useWaveforms = markerType === 'waveform';
    
    const count = labels.length;
    let totalArc = endAngle - startAngle;
    if (totalArc < 0) totalArc += 360;
    const angleStep = totalArc / (count - 1);
    
    let svg = '';
    
    for (let i = 0; i < count; i++) {
      let angle = startAngle + (i * angleStep);
      if (angle >= 360) angle -= 360;
      const rad = (angle - 90) * (Math.PI / 180);
      
      const tickStartX = centerX + knobRadius * Math.cos(rad);
      const tickStartY = centerY + knobRadius * Math.sin(rad);
      const tickEndX = centerX + (knobRadius + tickLength) * Math.cos(rad);
      const tickEndY = centerY + (knobRadius + tickLength) * Math.sin(rad);
      const symbolX = centerX + (knobRadius + tickLength + textOffset) * Math.cos(rad);
      const symbolY = centerY + (knobRadius + tickLength + textOffset) * Math.sin(rad);
      
      svg += `<line x1="${tickStartX.toFixed(1)}" y1="${tickStartY.toFixed(1)}" x2="${tickEndX.toFixed(1)}" y2="${tickEndY.toFixed(1)}" stroke="#ffffff" stroke-width="0.5"/>`;
      
      if (useWaveforms) {
        svg += generateWaveformSymbol(labels[i], symbolX, symbolY);
      } else {
        svg += `<text x="${symbolX.toFixed(1)}" y="${(symbolY + 3).toFixed(1)}" font-size="${fontSize}" font-weight="600" fill="#ffffff" text-anchor="middle">${labels[i]}</text>`;
      }
    }
    
    return svg;
  }
  
  function generateWaveformSymbol(waveform: string, x: number, y: number): string {
    const w = 10;  // Width of waveform
    const h = 7;   // Height of waveform
    const x1 = x - w/2;
    const y1 = y - h/2 + 1;
    
    let path = '';
    
    switch(waveform) {
      case 'triangle':
        // Triangle wave - /\/\
        path = `M ${x1} ${y1 + h/2} L ${x1 + w/4} ${y1} L ${x1 + w/2} ${y1 + h/2} L ${x1 + w*3/4} ${y1 + h} L ${x1 + w} ${y1 + h/2}`;
        break;
        
      case 'tri-saw':
        // Triangle/Sawtooth hybrid - /\/‾
        path = `M ${x1} ${y1 + h/2} L ${x1 + w/3} ${y1} L ${x1 + w*2/3} ${y1 + h/2} L ${x1 + w} ${y1}`;
        break;
        
      case 'sawtooth':
        // Sawtooth wave (rising ramp) - /|/|
        path = `M ${x1} ${y1 + h} L ${x1 + w/2} ${y1} L ${x1 + w/2} ${y1 + h} L ${x1 + w} ${y1} L ${x1 + w} ${y1 + h}`;
        break;
        
      case 'reverse-saw':
        // Reverse sawtooth (falling ramp) - \|\|
        path = `M ${x1} ${y1} L ${x1} ${y1 + h} L ${x1 + w/2} ${y1} L ${x1 + w/2} ${y1 + h} L ${x1 + w} ${y1}`;
        break;
        
      case 'square':
        // Square wave - 50% duty cycle ‾|_|‾
        path = `M ${x1} ${y1 + h} L ${x1} ${y1} L ${x1 + w/2} ${y1} L ${x1 + w/2} ${y1 + h} L ${x1 + w} ${y1 + h} L ${x1 + w} ${y1}`;
        break;
        
      case 'wide-pulse':
        // Wide rectangular pulse - ~70% duty cycle ‾‾|_|‾
        path = `M ${x1} ${y1 + h} L ${x1} ${y1} L ${x1 + w*0.7} ${y1} L ${x1 + w*0.7} ${y1 + h} L ${x1 + w} ${y1 + h} L ${x1 + w} ${y1}`;
        break;
        
      case 'narrow-pulse':
        // Narrow rectangular pulse - ~30% duty cycle ‾|___|‾
        path = `M ${x1} ${y1 + h} L ${x1} ${y1} L ${x1 + w*0.3} ${y1} L ${x1 + w*0.3} ${y1 + h} L ${x1 + w} ${y1 + h} L ${x1 + w} ${y1}`;
        break;
    }
    
    return `<path d="${path}" fill="none" stroke="#ffffff" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  
  function generateFrequencyMarkers(): string {
    // From mockup.html lines 677-729: 17 tick marks from -8 to +8
    // startAngle: 110° (lower left), endAngle: 70° (lower right)
    // Labels at: -7, -5, -3, -1, +1, +3, +5, +7 (ticks 1, 3, 5, 7, 9, 11, 13, 15)
    let svg = '';
    const centerX = 55;
    const centerY = 55;
    const knobRadius = 24;
    const tickLength = 5;
    const labelOffset = 15;
    
    const startAngle = 110;
    const endAngle = 70;
    const numTicks = 17;
    
    let totalAngle = (360 - startAngle) + endAngle; // wrapping calculation
    const tickStep = totalAngle / (numTicks - 1);
    
    const labeledValues = [-7, -5, -3, -1, 1, 3, 5, 7];
    const labeledTicks = [1, 3, 5, 7, 9, 11, 13, 15];
    
    for (let i = 0; i < numTicks; i++) {
      let angle = startAngle + (i * tickStep);
      if (angle >= 360) angle -= 360;
      const rad = (angle * Math.PI) / 180;
      
      const tickStartX = centerX + knobRadius * Math.cos(rad);
      const tickStartY = centerY + knobRadius * Math.sin(rad);
      const tickEndX = centerX + (knobRadius + tickLength) * Math.cos(rad);
      const tickEndY = centerY + (knobRadius + tickLength) * Math.sin(rad);
      
      svg += `<line x1="${tickStartX.toFixed(1)}" y1="${tickStartY.toFixed(1)}" x2="${tickEndX.toFixed(1)}" y2="${tickEndY.toFixed(1)}" stroke="#ffffff" stroke-width="0.5"/>`;
      
      const labelIndex = labeledTicks.indexOf(i);
      if (labelIndex !== -1) {
        const labelX = centerX + (knobRadius + labelOffset) * Math.cos(rad);
        const labelY = centerY + (knobRadius + labelOffset) * Math.sin(rad);
        const value = labeledValues[labelIndex];
        const label = value > 0 ? `+${value}` : `${value}`;
        svg += `<text x="${labelX.toFixed(1)}" y="${(labelY + 3).toFixed(1)}" font-size="7" font-weight="600" fill="#ffffff" text-anchor="middle">${label}</text>`;
      }
    }
    
    return svg;
  }
  
  const markers = $derived(generateMarkers(markerType));
  
  // Start drag
  function handlePointerDown(e: PointerEvent) {
    console.log('Knob pointer down:', label, value);
    isDragging = true;
    startY = e.clientY;
    startValue = value;
    
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
  }
  
  // Handle drag
  function handlePointerMove(e: PointerEvent) {
    if (!isDragging) return;
    
    console.log('Knob dragging:', label);
    
    // If detents are defined, snap to nearest detent
    if (detents.length > 0) {
      const deltaY = startY - e.clientY;
      const totalDragRange = 200; // 200px for full sweep
      const detentPixelStep = totalDragRange / (detents.length - 1);
      
      // Find starting detent index
      const startDetentIndex = detents.indexOf(startValue);
      if (startDetentIndex === -1) return;
      
      // Calculate which detent we should snap to
      const detentDelta = Math.round(deltaY / detentPixelStep);
      const targetDetentIndex = Math.max(0, Math.min(detents.length - 1, startDetentIndex + detentDelta));
      
      const newValue = detents[targetDetentIndex];
      console.log(`Knob ${label} (detent): ${value} → ${newValue} (index ${targetDetentIndex})`);
      if (value !== newValue) {
        value = newValue;
        onchange?.();
      }
      return;
    }
    
    // Standard continuous drag
    const deltaY = startY - e.clientY;
    const range = max - min;
    const dragSensitivity = range / 200;
    
    let newValue = startValue + (deltaY * dragSensitivity);
    
    // Snap to step
    newValue = Math.round(newValue / step) * step;
    
    // Clamp to range
    newValue = Math.max(min, Math.min(max, newValue));
    
    console.log(`Knob ${label}: ${value} → ${newValue}`);
    if (value !== newValue) {
      value = newValue;
      onchange?.();
    }
  }
  
  // End drag
  function handlePointerUp(e: PointerEvent) {
    if (!isDragging) return;
    isDragging = false;
    
    const target = e.currentTarget as HTMLElement;
    target.releasePointerCapture(e.pointerId);
  }
  
  // Keyboard support
  function handleKeyDown(e: KeyboardEvent) {
    // If detents are defined, jump between detents
    if (detents.length > 0) {
      const currentIndex = detents.indexOf(value);
      if (currentIndex === -1) return;
      
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < detents.length - 1) {
          value = detents[currentIndex + 1];
          onchange?.();
        }
        return;
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentIndex > 0) {
          value = detents[currentIndex - 1];
          onchange?.();
        }
        return;
      } else if (e.key === 'Home') {
        e.preventDefault();
        value = detents[0];
        return;
      } else if (e.key === 'End') {
        e.preventDefault();
        value = detents[detents.length - 1];
        return;
      }
    }
    
    // Standard continuous keyboard control
    let delta = 0;
    
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      delta = step;
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      delta = -step;
    } else if (e.key === 'Home') {
      value = min;
      return;
    } else if (e.key === 'End') {
      value = max;
      return;
    }
    
    if (delta !== 0) {
      e.preventDefault();
      value = Math.max(min, Math.min(max, value + delta));
    }
  }
</script>

<div class="moog-control">
  {#if label}
    <div class={labelClass}>
      {label}
      {#if tooltip}
        <InfoTooltip text={tooltip} />
      {/if}
    </div>
  {/if}
  
  <div class="moog-knob-wrapper">
    {#if markerType !== 'none'}
      <svg width="110" height="110" viewBox="0 0 110 110">
        {@html markers}
      </svg>
    {/if}
    <div 
      class="moog-knob moog-hover-brighten"
      role="slider"
      aria-label={label || 'Knob control'}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabindex="0"
      style="--rotation: {rotation}deg; cursor: {isDragging ? 'grabbing' : 'grab'};"
      onpointerdown={handlePointerDown}
      onpointermove={handlePointerMove}
      onpointerup={handlePointerUp}
      onpointercancel={handlePointerUp}
      onkeydown={handleKeyDown}
    >
    </div>
  </div>
  
  <div class="{lcdClass}">{displayValue}</div>
</div>

<style>
  /* Component-specific interaction styles */
  .moog-knob {
    touch-action: none;
    user-select: none;
  }
</style>
