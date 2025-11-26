# Moog Synthesizer Simulator - Phase 1.5: Visual Mockup

**CRITICAL VISUAL CHECKPOINT - See the aesthetic before building infrastructure**

Create a simple static HTML mockup to validate the Minimoog Model D (1970) visual design before implementing the Tailwind configuration or any components.

## Visual Reference Images

**ESSENTIAL:** Reference the actual Minimoog photos in `prompts/img/`:
- `Moog-Minimoog-Model-D-7263-Opto-Key-MIDI-5-1.webp`
- `Moog-Minimoog-Model-D-7263-Opto-Key-MIDI-Cover-2 (1).webp`

**Your mockup must closely resemble these reference photos.** Extract colors, proportions, and styling directly from the images.

## Context

You have an approved design system specification from Phase 1 defining:
- Color palette (cream panels, brown/orange wood, black labels)
- Typography (sans-serif labels, technical lettering)
- Component styles (rotary knobs, panel sections)
- 3D depth effects

Now we need to **SEE IT** before proceeding.

## Task

Create a single HTML file (`mockup.html`) with inline CSS that renders:

### 1. Panel Section Example
- Cream/butterscotch background panel (roughly 400px × 200px)
- Brown/orange wood border frame around it
- Subtle texture or gradient for depth
- Metal accent strip divider (optional)

### 2. One Rotary Knob
- Circular knob (60-80px diameter)
- Cream/beige color with subtle gradient
- Black indicator line pointing to a value (like 12 o'clock position)
- Shadow beneath for 3D depth
- Black label above: "CUTOFF"
- Cream value display below: "5.2 kHz"

### 3. Typography Examples
- Section heading: "OSCILLATOR 1" (larger, uppercase)
- Control labels: "Frequency", "Waveform", "Detune"
- Value displays: "440 Hz", "Sawtooth", "+0.5"

### 4. Color Palette Reference
Include a small color swatch section showing:
- Panel cream (#F5E6D3 or similar)
- Wood brown (#8B4513, #CD853F ranges)
- Label black (#000000)
- Metal accent (#C0C0C0)

## Requirements

- **NO JavaScript** - Pure HTML and CSS only
- **Inline styles** - Keep everything in one file for easy viewing
- **Real rendering** - Not descriptions, actual rendered colors and fonts
- **5-10 minute task** - This is a quick proof of concept
- **Throwaway code** - This won't be used in production

## Deliverable

Single `mockup.html` file that can be opened in a browser to immediately see:
- Does the cream color feel right?
- Do the wood tones match Minimoog aesthetic?
- Does the knob look realistic with depth?
- Is the typography appropriate?

## Example Structure

```html
<!DOCTYPE html>
<html>
<head>
    <title>Moog Synth Mockup - Minimoog Model D Style</title>
    <style>
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            background: #1a1a1a;
            padding: 40px;
        }
        
        .panel {
            background: #F5E6D3; /* Cream panel color */
            border: 12px solid #8B4513; /* Wood border */
            padding: 30px;
            width: 400px;
            box-shadow: 0 8px 16px rgba(0,0,0,0.3);
        }
        
        .knob {
            width: 70px;
            height: 70px;
            border-radius: 50%;
            background: linear-gradient(135deg, #F5E6D3 0%, #E8D7BF 100%);
            position: relative;
            box-shadow: 0 4px 8px rgba(0,0,0,0.3);
            /* etc. */
        }
        
        /* Continue with styles for labels, indicators, etc. */
    </style>
</head>
<body>
    <h1>Minimoog Model D - Visual Mockup</h1>
    
    <div class="panel">
        <h2 class="section-label">OSCILLATOR 1</h2>
        
        <div class="control-group">
            <div class="label">CUTOFF</div>
            <div class="knob">
                <div class="indicator"></div>
            </div>
            <div class="value">5.2 kHz</div>
        </div>
    </div>
    
    <div class="color-palette">
        <!-- Color swatches -->
    </div>
</body>
</html>
```

## Success Criteria

Open `mockup.html` in a browser and answer:
- ✅ Does this look like a Minimoog Model D panel?
- ✅ Are the colors warm and vintage-appropriate?
- ✅ Does the knob have realistic depth and dimensionality?
- ✅ Is the typography clean and technical?
- ✅ Would you be happy if the final app looked like this?

## Next Step

Once approved, Phase 2 will extract the **exact hex codes, font families, shadow values, and dimensions** from this mockup to create the Tailwind configuration.

If something looks wrong, iterate on this HTML file until it's perfect. This is cheap to change now, expensive to change after Phase 2-4.

---

## Checkpoint

**CRITICAL:** Do NOT proceed to Phase 2 until this visual mockup is approved. The aesthetic must be validated before infrastructure.
