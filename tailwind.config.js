/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				// Panel & Background Colors
				'moog-panel-black': '#1a1a1a',
				'moog-panel-dark': '#0a0a0a',
				'moog-wood-frame': '#523400',
				
				// Knob Colors
				'moog-knob-dark': '#2a2a2a',
				'moog-knob-black': '#0a0a0a',
				'moog-knob-chrome-light': '#f0f0f0',
				'moog-knob-chrome': '#c0c0c0',
				'moog-knob-chrome-mid': '#a8a8a8',
				'moog-knob-chrome-dark': '#888888',
				'moog-knob-indicator': '#ffffff',
				
				// LCD Display Colors
				'moog-lcd-bg': '#0a0a0a',
				'moog-lcd-text': '#FF3333',
				'moog-lcd-border-dark': '#000000',
				'moog-lcd-border-light': '#1a1a1a',
				
				// Orange Rocker Switch Gradient
				'moog-orange-lightest': '#FF9F5A',
				'moog-orange-light': '#FF8C42',
				'moog-orange-mid': '#FF7A2A',
				'moog-orange': '#FF6B1A',
				'moog-orange-dark': '#E85A0A',
				'moog-orange-darkest': '#C04808',
				
				// Rocker Switch Bottom (OFF state)
				'moog-switch-gray-light': '#3a3a3a',
				'moog-switch-gray-mid': '#2a2a2a',
				'moog-switch-gray-dark': '#1a1a1a',
				
				// Label & Text Colors
				'moog-label-white': '#ffffff',
				'moog-label-cream': '#E8DAC3',
			},
			fontFamily: {
				'moog-label': ['Helvetica Neue', 'Arial', 'sans-serif'],
				'moog-display': ['Courier New', 'Courier', 'monospace'],
			},
			fontSize: {
				'moog-section-header': ['16px', { lineHeight: '1.2', letterSpacing: '4px', fontWeight: '700' }],
				'moog-oscillator-header': ['10px', { lineHeight: '1', letterSpacing: '1px', fontWeight: '700' }],
				'moog-label': ['9px', { lineHeight: '1.2', letterSpacing: '0.5px', fontWeight: '700' }],
				'moog-label-sm': ['8px', { lineHeight: '1.3', letterSpacing: '0.5px', fontWeight: '700' }],
				'moog-display': ['10px', { lineHeight: '1', letterSpacing: '1.5px', fontWeight: '700' }],
				'moog-display-sm': ['9px', { lineHeight: '1', letterSpacing: '1px', fontWeight: '700' }],
			},
			spacing: {
				'moog-xs': '4px',
				'moog-sm': '8px',
				'moog-md': '12px',
				'moog-lg': '24px',
				'moog-xl': '40px',
				'moog-2xl': '70px',
			},
			boxShadow: {
				// Knob Shadows
				'moog-knob': '0 3px 6px rgba(0, 0, 0, 0.6), 0 1px 2px rgba(0, 0, 0, 0.4), inset 0 -2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.15)',
				'moog-knob-center': '0 1px 2px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.6), inset 0 -1px 1px rgba(0, 0, 0, 0.3)',
				'moog-knob-indicator': '0 1px 2px rgba(0, 0, 0, 0.5)',
				
				// LCD Display Shadows
				'moog-lcd': 'inset 0 3px 6px rgba(0, 0, 0, 0.9), inset 0 1px 2px rgba(0, 0, 0, 0.7), inset 2px 2px 4px rgba(0, 0, 0, 0.6), inset -2px -2px 4px rgba(255, 255, 255, 0.03), inset 0 0 8px rgba(255, 51, 51, 0.3), 0 1px 0 rgba(255, 255, 255, 0.05), 0 -1px 0 rgba(0, 0, 0, 0.5)',
				'moog-lcd-text-glow': '0 0 4px rgba(255, 51, 51, 0.8)',
				'moog-lcd-switch': 'inset 0 2px 4px rgba(0, 0, 0, 0.9), inset 0 1px 2px rgba(0, 0, 0, 0.7), inset 0 0 6px rgba(255, 51, 51, 0.3), 0 1px 0 rgba(255, 255, 255, 0.05)',
				
				// Panel Shadows
				'moog-panel-inset': 'inset 0 4px 12px rgba(0, 0, 0, 0.8), inset 0 -2px 8px rgba(0, 0, 0, 0.6), inset 2px 0 8px rgba(0, 0, 0, 0.5), inset -2px 0 8px rgba(0, 0, 0, 0.5), inset 0 1px 2px rgba(0, 0, 0, 0.9), 0 2px 4px rgba(0, 0, 0, 0.3)',
				'moog-wood-frame': '0 12px 40px rgba(0, 0, 0, 0.6), inset 0 2px 6px rgba(0, 0, 0, 0.4), inset 0 -2px 6px rgba(0, 0, 0, 0.3)',
				
				// White Dividing Line Glow
				'moog-divider-glow': '0 0 4px rgba(255, 255, 255, 0.4), 0 0 2px rgba(255, 255, 255, 0.6)',
				
				// Rocker Switch Shadows
				'moog-rocker-base': 'inset 0 3px 8px rgba(0, 0, 0, 0.9), inset 0 -2px 4px rgba(255, 255, 255, 0.05), 0 2px 4px rgba(0, 0, 0, 0.6)',
				'moog-rocker-half-raised': '0 3px 6px rgba(0, 0, 0, 0.5), inset 0 2px 3px rgba(255, 255, 255, 0.4), inset 0 -1px 2px rgba(0, 0, 0, 0.3)',
				'moog-rocker-half-pressed': 'inset 0 3px 6px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(255, 255, 255, 0.2), 0 1px 2px rgba(0, 0, 0, 0.4)',
				'moog-rocker-bottom-raised': '0 2px 4px rgba(0, 0, 0, 0.4), inset 0 -1px 2px rgba(255, 255, 255, 0.05)',
				'moog-rocker-bottom-default': 'inset 0 2px 4px rgba(0, 0, 0, 0.6), inset 0 -1px 1px rgba(255, 255, 255, 0.03)',
			},
			borderRadius: {
				'moog-knob': '50%',
				'moog-button': '2px',
				'moog-switch': '4px',
				'moog-display': '2px',
			},
			width: {
				'moog-knob-sm': '32px',
				'moog-knob-md': '48px',
				'moog-knob-lg': '64px',
				'moog-rocker-switch': '40px',
				'moog-control': '120px',
				'moog-control-max': '160px',
			},
			height: {
				'moog-knob-sm': '32px',
				'moog-knob-md': '48px',
				'moog-knob-lg': '64px',
				'moog-rocker-switch': '60px',
				'moog-knob-center': '20px',
			},
			minWidth: {
				'moog-control': '120px',
			},
			maxWidth: {
				'moog-control': '160px',
			},
			gap: {
				'moog-oscillator-row': '0px',
				'moog-oscillator-bank': '12px',
				'moog-control': '8px',
				'moog-switch': '6px',
			},
			padding: {
				'moog-panel-vertical': '40px',
				'moog-panel-left': '130px',
				'moog-panel-right': '35px',
				'moog-control-top': '10px',
				'moog-control-bottom': '4px',
				'moog-lcd': '6px 10px',
				'moog-lcd-sm': '4px 8px',
			},
			margin: {
				'moog-section-header': '32px',
				'moog-oscillator-bank': '24px',
				'moog-label-bottom': '10px',
				'moog-knob-vertical': '4px',
				'moog-lcd-top': '2px',
			},
			transitionDuration: {
				'moog-fast': '100ms',
				'moog-normal': '200ms',
			},
			transitionTimingFunction: {
				'moog-smooth': 'ease',
			},
			transformOrigin: {
				'moog-knob-indicator': 'center 20px',
				'moog-rocker-top': 'bottom center',
				'moog-rocker-bottom': 'top center',
			},
		},
	},
	plugins: [],
};
