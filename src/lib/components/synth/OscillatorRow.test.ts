import { render, screen } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import OscillatorRow from './OscillatorRow.svelte';

describe('OscillatorRow', () => {
  it('renders with oscillator number', () => {
    render(OscillatorRow, { oscillatorNumber: 1 });
    expect(screen.getByText('OSC 1')).toBeTruthy();
  });

  it('renders with oscillator number 2', () => {
    render(OscillatorRow, { oscillatorNumber: 2 });
    expect(screen.getByText('OSC 2')).toBeTruthy();
  });

  it('renders with oscillator number 3', () => {
    render(OscillatorRow, { oscillatorNumber: 3 });
    expect(screen.getByText('OSC 3')).toBeTruthy();
  });

  it('renders three control labels', () => {
    render(OscillatorRow, { oscillatorNumber: 1 });
    expect(screen.getByText('RANGE')).toBeTruthy();
    expect(screen.getByText('FREQUENCY')).toBeTruthy();
    expect(screen.getByText('WAVEFORM')).toBeTruthy();
  });

  it('uses moog-oscillator-row class', () => {
    const { container } = render(OscillatorRow, { oscillatorNumber: 1 });
    const row = container.querySelector('.moog-oscillator-row');
    expect(row).toBeTruthy();
  });

  it('renders with default values', () => {
    render(OscillatorRow, { oscillatorNumber: 1 });
    // Default rangeValue is 32
    expect(screen.getByText("32'")).toBeTruthy();
  });

  it('renders with custom range value', () => {
    render(OscillatorRow, { oscillatorNumber: 1, rangeValue: 16 });
    expect(screen.getByText("16'")).toBeTruthy();
  });

  it('renders with custom frequency value', () => {
    render(OscillatorRow, { oscillatorNumber: 1, frequencyValue: 7.5 });
    expect(screen.getByText('7.5')).toBeTruthy();
  });

  it('renders with custom waveform value', () => {
    render(OscillatorRow, { oscillatorNumber: 1, waveformValue: 3 });
    expect(screen.getByText('3')).toBeTruthy();
  });
});
