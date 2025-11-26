package audio

import (
	"log"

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

	// Log available output devices
	devices, err := portaudio.Devices()
	if err == nil {
		for i, d := range devices {
			if d.MaxOutputChannels > 0 {
				log.Printf("[PortAudio] Output device %d: %s (channels=%d, default=%v)", i, d.Name, d.MaxOutputChannels, d.DefaultSampleRate)
			}
		}
	}

	// Log default output device
	defaultDevice, err := portaudio.DefaultOutputDevice()
	if err == nil {
		log.Printf("[PortAudio] Default output device: %s (channels=%d, default=%v)", defaultDevice.Name, defaultDevice.MaxOutputChannels, defaultDevice.DefaultSampleRate)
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
	// Log first 8 samples only if any are nonzero
	if len(out[0]) >= 8 {
		nonzero := false
		for i := 0; i < 8; i++ {
			if out[0][i] != 0 || out[1][i] != 0 {
				nonzero = true
				break
			}
		}
		if nonzero {
			log.Printf("[AudioCallback] First 8 samples: L=%v R=%v", out[0][:8], out[1][:8])
		}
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
