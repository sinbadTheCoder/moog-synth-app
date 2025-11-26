
type MoogOscillatorType = OscillatorType | 'triangleSawtooth' | 'pulseWide' | 'pulseNarrow';

interface Window {
  oscParams: Record<number, { type: MoogOscillatorType; detune: number; gain: number; range: number }>;
  osc3Control: boolean;
  __synthOscillators: Record<number, OscillatorNode[]>;
  getPeriodicWave: (type: string) => PeriodicWave | null;
}
