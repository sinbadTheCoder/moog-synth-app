<script lang="ts">
  /**
   * Rocker Switch Component (OSC 3 Control)
   * Matches Moog Design System from Phase 2
   * 
   * Orange rocker switch with ON/OFF states
   */
  
  interface RockerSwitchProps {
    value: boolean;
    label?: string;
  }
  
  let {
    value = $bindable(false),
    label = 'OSC 3\nCONTROL'
  }: RockerSwitchProps = $props();
  
  function toggle() {
    value = !value;
  }
  
  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  }
  
  const displayText = $derived(value ? 'ON' : 'OFF');
  const switchClass = $derived(value ? 'on' : 'off');
</script>

<div class="moog-rocker-control">
  <div class="moog-rocker-label">{@html label.replace('\n', '<br>')}</div>
  <div class="moog-rocker-switch {switchClass}" onclick={toggle} onkeydown={handleKeyDown} role="switch" aria-checked={value} tabindex="0">
    <div class="moog-rocker-bottom"></div>
  </div>
  <div class="moog-lcd-display">{displayText}</div>
</div>
