<script lang="ts">
  /**
   * Info Tooltip Component
   * Shows helpful information about controls on hover
   */
  
  interface InfoTooltipProps {
    text: string;
  }
  
  let { text }: InfoTooltipProps = $props();
  
  let isVisible = $state(false);
</script>

<div class="info-tooltip-container">
  <button
    class="info-icon"
    onmouseenter={() => isVisible = true}
    onmouseleave={() => isVisible = false}
    onfocus={() => isVisible = true}
    onblur={() => isVisible = false}
    aria-label="Information"
    type="button"
  >
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.5"/>
      <text x="7" y="10.5" text-anchor="middle" font-size="10" font-weight="bold" fill="currentColor">i</text>
    </svg>
  </button>
  
  {#if isVisible}
    <div class="tooltip-popup">
      {text}
    </div>
  {/if}
</div>

<style>
  .info-tooltip-container {
    position: relative;
    display: inline-block;
  }
  
  .info-icon {
    background: none;
    border: none;
    color: var(--moog-cream);
    cursor: help;
    padding: 2px;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0.6;
    transition: opacity 0.2s;
  }
  
  .info-icon:hover,
  .info-icon:focus {
    opacity: 1;
    outline: none;
  }
  
  .tooltip-popup {
    position: absolute;
    bottom: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%);
    /* Moog-style black stippled background */
    background: #1a1a1a;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='2.5' numOctaves='6' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1.0'/%3E%3C/svg%3E");
    background-blend-mode: overlay;
    /* Cream text like Moog labels */
    color: var(--moog-cream);
    padding: 10px 14px;
    /* Thin wood border with rounded corners */
    border: 2px solid #523400;
    border-radius: 6px;
    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; /* Period-correct 1970s font */
    font-size: 12px;
    line-height: 1.6;
    font-weight: 400;
    text-transform: none; /* Disable all-caps */
    width: 280px; /* Fixed width for horizontal rectangle shape */
    max-width: 90vw; /* Responsive fallback */
    z-index: 1000;
    pointer-events: none;
    box-shadow: 
      0 4px 12px rgba(0, 0, 0, 0.5),
      inset 0 1px 2px rgba(255, 255, 255, 0.05);
  }
  
  .tooltip-popup::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 6px solid transparent;
    border-top-color: #523400;
  }
</style>
