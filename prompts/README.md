# Moog Synthesizer Prompts

This directory contains phased prompts for building the Moog Synthesizer Simulator with proper design-first methodology.

## Overview

These prompts are designed to be executed sequentially with human approval checkpoints between each phase. **Do not execute all prompts automatically in succession.**

## Workflow

### Phase 1: Design System Specification
**File:** `phase-1-design-system-spec.md`

**Purpose:** Create a detailed design specification document (no code) defining the Minimoog Model D visual aesthetic.

**Checkpoint:** Review and approve the design spec before proceeding. Iterate on colors, typography, and component descriptions until they match your vision.

---

### Phase 1.5: Visual Mockup
**File:** `phase-1.5-visual-mockup.md`

**Purpose:** Create a static HTML/CSS mockup to SEE the aesthetic immediately before building any infrastructure.

**Inputs:** Approved Phase 1 specification.

**Checkpoint:** **CRITICAL VISUAL VALIDATION** - Open the HTML file in a browser. Does it look like a Minimoog Model D? Are the colors, fonts, and depth effects right? Iterate on this cheap throwaway code until perfect.

**Why this matters:** This is where you catch visual issues BEFORE they're baked into Tailwind config and components. 5-10 minutes here saves hours later.

---

### Phase 2: Design System Implementation
**File:** `phase-2-design-system-implementation.md`

**Purpose:** Translate the approved design spec into Tailwind configuration and CSS variables.

**Inputs:** Paste the approved Phase 1 specification + extract exact values from Phase 1.5 mockup (hex codes, font families, shadow values).

**Checkpoint:** Review the Tailwind config and CSS. The values should match Phase 1.5 exactly. Approve before building components.

---

### Phase 3: Prototype Component
**File:** `phase-3-prototype-component.md`

**Purpose:** Build ONE fully-styled component (Oscillator) as proof of concept.

**Inputs:** References Phase 1, 1.5, and 2 approved work.

**Checkpoint:** **CRITICAL** - Run it in the browser with full interactivity. Does it look like Phase 1.5 mockup but with real functionality? Does it match the Minimoog Model D aesthetic? Iterate on styling until perfect. This component becomes the template for all others.

---

### Phase 4: Full Application
**File:** `phase-4-full-application.md`

**Purpose:** Scale the proven design pattern across all components and build the complete synthesizer interface.

**Inputs:** Uses Phase 3 Oscillator component as the reference implementation.

**Checkpoint:** This phase is primarily execution since the aesthetic was validated in Phase 3. Review the complete application and test functionality.

---

## Key Principles

1. **One phase at a time** - Complete and approve each phase before moving to the next
2. **Iterate early** - Phases 1-1.5 are cheap to change; Phases 3-4 are expensive
3. **Visual validation** - Phase 1.5 catches aesthetic issues immediately; Phase 3 validates with interactivity
4. **Pattern replication** - Phase 4 scales a proven pattern, not experimental work

## Why This Approach?

- **Prevents compounding errors** - Wrong design assumptions don't propagate through entire codebase
- **Reduces rework** - Iterate on specs, mockups, and single components, not 20+ components
- **Early visual feedback** - Phase 1.5 lets you see the aesthetic in ~10 minutes, not hours
- **Ensures consistency** - All components follow the same proven pattern
- **Faster overall** - Despite seeming slower, checkpoints save time vs. full rewrites

## Visual Target

**Minimoog Model D (1970)**
- Brown/orange wood panel sides
- Cream/beige control panel face
- Cream-colored knobs with indicator lines
- Black sans-serif labels (Helvetica-style)
- Subtle 3D depth and shadows
- Warm, vintage analog aesthetic
