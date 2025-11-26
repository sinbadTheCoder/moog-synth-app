package audio

import (
	"github.com/gordonklaus/portaudio"
)

// AudioStream manages real-time audio output
type AudioStream struct {
	stream     *portaudio.Stream
	voice      *Voice
	sampleRate float64
	isRunning  bool
}

// NewAudioStream creates a new audio stream
func NewAudioStream(sampleRate float64) (*AudioStream, error) {
	as := &AudioStream{
		sampleRate: sampleRate,
		voice:      NewVoice(sampleRate),
		isRunning:  false,
	}

	err := portaudio.Initialize()
	if err != nil {
		return nil, err
	}

	as.stream, err = portaudio.OpenDefaultStream(
		0, // No input
		2, // Stereo output
		sampleRate,
		2048, // Larger buffer to prevent underruns
		as.audioCallback,
	)

	return as, err
}

// audioCallback is called by PortAudio to fill the audio buffer
func (as *AudioStream) audioCallback(out [][]float32) {
	for i := range out[0] {
		left, right := as.voice.Process()
		// Scale output to 30% to avoid clipping and make it audible
		out[0][i] = float32(left * 0.3)
		out[1][i] = float32(right * 0.3)
	}
}

// Start starts the audio stream
func (as *AudioStream) Start() error {
	if !as.isRunning {
		err := as.stream.Start()
		if err == nil {
			as.isRunning = true
		}
		return err
	}
	return nil
}

// Stop stops the audio stream
func (as *AudioStream) Stop() error {
	if as.isRunning {
		err := as.stream.Stop()
		if err == nil {
			as.isRunning = false
		}
		return err
	}
	return nil
}

// Close closes the audio stream and terminates PortAudio
func (as *AudioStream) Close() error {
	if as.isRunning {
		as.Stop()
	}
	err := as.stream.Close()
	if err != nil {
		return err
	}
	return portaudio.Terminate()
}

// GetVoice returns the synthesizer voice for parameter updates
func (as *AudioStream) GetVoice() *Voice {
	return as.voice
}

// IsRunning returns whether the audio stream is running
func (as *AudioStream) IsRunning() bool {
	return as.isRunning
}
