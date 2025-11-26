package main

import (
	"log"
	"net/http"

	"github.com/aaron/moog-synth-app/pkg/audio"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all origins for development
	},
}

// WebSocket message types
type Message struct {
	Type      string  `json:"type"`
	Osc       int     `json:"osc,omitempty"`
	Range     int     `json:"range,omitempty"`
	Waveform  string  `json:"waveform,omitempty"`
	Frequency float64 `json:"frequency,omitempty"`
	Note      int     `json:"note,omitempty"`
	Velocity  int     `json:"velocity,omitempty"`
	Action    string  `json:"action,omitempty"`
	Control   bool    `json:"control,omitempty"`
}

type Server struct {
	audioStream *audio.AudioStream
	clients     map[*websocket.Conn]bool
}

func NewServer() (*Server, error) {
	audioStream, err := audio.NewAudioStream(44100.0)
	if err != nil {
		return nil, err
	}

	return &Server{
		audioStream: audioStream,
		clients:     make(map[*websocket.Conn]bool),
	}, nil
}

func (s *Server) handleWebSocket(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WebSocket upgrade error: %v", err)
		return
	}
	defer conn.Close()

	s.clients[conn] = true
	defer delete(s.clients, conn)

	log.Printf("Client connected from %s", conn.RemoteAddr())

	for {
		var msg Message
		err := conn.ReadJSON(&msg)
		if err != nil {
			log.Printf("WebSocket read error: %v", err)
			break
		}

		s.handleMessage(conn, msg)
	}

	log.Printf("Client disconnected from %s", conn.RemoteAddr())
}

func (s *Server) handleMessage(conn *websocket.Conn, msg Message) {
	// Add detailed logging for noteOn/noteOff
	log.Printf("[Backend] handleMessage: type=%s, osc=%d, note=%d, control=%v", msg.Type, msg.Osc, msg.Note, msg.Control)
	if msg.Type == "noteOn" {
		log.Printf("[Backend] NOTE ON received: note=%d, osc=%d", msg.Note, msg.Osc)
	} else if msg.Type == "noteOff" {
		log.Printf("[Backend] NOTE OFF received: note=%d, osc=%d", msg.Note, msg.Osc)
	}

	voice := s.audioStream.GetVoice()

	switch msg.Type {
	case "oscillatorUpdate":
		// Update oscillator parameters
		if msg.Osc >= 1 && msg.Osc <= 3 {
			// Update range if provided
			if msg.Range >= 0 {
				voice.SetOscillatorRange(msg.Osc, msg.Range)
			}

			// Update waveform if provided
			if msg.Waveform != "" {
				waveIndex := waveformNameToIndex(msg.Waveform)
				voice.SetOscillatorWaveform(msg.Osc, waveIndex)
			}

			// Update detune/frequency for OSC 2 and 3
			if msg.Osc == 2 || msg.Osc == 3 {
				voice.SetOscillatorDetune(msg.Osc, msg.Frequency)
			}
		}

	case "osc3Control":
		// OSC 3 keyboard tracking control
		voice.SetOscillator3Control(msg.Control)

	case "noteOn":
		// MIDI note on event
		velocity := msg.Velocity
		if velocity == 0 {
			velocity = 100 // Default velocity
		}
		voice.NoteOn(msg.Note, velocity)

		// Broadcast MIDI event to all clients for keyboard display
		s.broadcast(Message{
			Type:     "midi",
			Action:   "noteOn",
			Note:     msg.Note,
			Velocity: velocity,
		})

	case "noteOff":
		// MIDI note off event
		voice.NoteOff(msg.Note)

		// Broadcast MIDI event to all clients
		s.broadcast(Message{
			Type:   "midi",
			Action: "noteOff",
			Note:   msg.Note,
		})

	default:
		log.Printf("Unknown message type: %s", msg.Type)
	}
}

func (s *Server) broadcast(msg Message) {
	for client := range s.clients {
		err := client.WriteJSON(&msg)
		if err != nil {
			log.Printf("Broadcast error: %v", err)
			client.Close()
			delete(s.clients, client)
		}
	}
}

func waveformNameToIndex(name string) int {
	switch name {
	case "triangle":
		return 0
	case "triangleSawtooth":
		return 1
	case "sawtooth":
		return 2
	case "reverseSawtooth":
		return 3
	case "square":
		return 4
	case "pulseWide":
		return 5
	case "pulseNarrow":
		return 6
	default:
		return 2 // Default to sawtooth
	}
}

func (s *Server) Start(addr string) error {
	// Start audio stream
	err := s.audioStream.Start()
	if err != nil {
		return err
	}

	log.Printf("Audio stream started")

	// Set up HTTP routes
	http.HandleFunc("/ws", s.handleWebSocket)

	// Serve static files from SvelteKit
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		// For development, just return a simple message
		// In production, this would serve the built SvelteKit app
		w.Header().Set("Content-Type", "text/html")
		w.Write([]byte(`
<!DOCTYPE html>
<html>
<head><title>Moog Synth Server</title></head>
<body>
	<h1>Moog Synth Server Running</h1>
	<p>Connect to ws://localhost:8080/ws for WebSocket communication</p>
	<p>SvelteKit frontend should be running on port 5173</p>
</body>
</html>
		`))
	})

	log.Printf("Server starting on %s", addr)
	return http.ListenAndServe(addr, nil)
}

func main() {
	server, err := NewServer()
	if err != nil {
		log.Fatalf("Failed to create server: %v", err)
	}

	err = server.Start(":8080")
	if err != nil {
		log.Fatalf("Server error: %v", err)
	}
}
