# Copilot Instructions — Moog Synth

This guide helps automated coding agents work effectively in this repository. Focus on safe, tested, incremental changes.

---

## 1. Architecture Overview

**Backend:** Go microservices with standard layout (`cmd/`, `pkg/`, `internal/`). Check `go.mod` for dependencies.

**Frontend:** SvelteKit (TypeScript + Tailwind) with file-based routing in `src/routes/` and shared code in `src/lib/`.

**Tests:** Unit tests (Go + Vitest) live alongside code. E2E tests (Playwright) in `tests/`.

---

## 2. Development Commands

**Always use Makefile targets** — never run commands directly:

- `make dev` — Start all services (backend + frontend)
- `make backend` — All backend services
- `make synth|patches|recorder` — Individual services
- `make frontend` — Dev server with hot reload
- `make test` — All tests (unit + E2E)
- `make test-backend` — Go tests only
- `make test-e2e` — Playwright (uses non-blocking output)
- `make coverage` — Generate coverage reports
- `make check` — TypeScript type checking
- `make help` — See all targets

**Critical:** `make test-e2e` pipes output through `head -100` to prevent blocking. Never use `npx playwright test` directly.

---

## 3. Code Conventions

### Backend (Go)
- **Error wrapping:** `fmt.Errorf("context: %w", err)` for error chains
- **Context:** Pass `context.Context` through service boundaries
- **Service pattern:**
  ```go
  type Service struct {
      db     Database
      logger Logger
      config Config
  }
  
  func (s *Service) HandleRequest(w http.ResponseWriter, r *http.Request) {
      ctx := r.Context()
      // use ctx for cancellation/timeouts
  }
  ```

### Frontend (SvelteKit)
- **Svelte Version:** Svelte 5 (stable, released October 2024)
- **Reactivity:** Use Svelte 5 runes (`$state`, `$derived`, `$effect`) — legacy stores/`$:` syntax deprecated
- **Event handlers:** Use `onclick`, `onchange`, etc. (not `on:click`)
- **TypeScript:** Strict mode always
- **Types:** Prefer explicit DTOs for API contracts (better type safety, decoupling)
- **Example:**
  ```svelte
  <script lang="ts">
    let count = $state(0);
    let doubled = $derived(count * 2);
    
    $effect(() => {
      console.log('Count changed:', count);
    });
  </script>
  
  <button onclick={() => count++}>
    Clicks: {count}
  </button>
  ```

---

## 4. Testing Requirements

**Every feature must include:**
1. Unit tests (Go or Vitest) alongside the code
2. One E2E Playwright test covering the primary user flow
3. All tests passing before completion

**Audio-dependent frontend features:** Assert DOM state/events, not raw audio output. Use Playwright to verify UI changes and event emission.

---

## 5. Design & UI Workflow

**For visual/UX features:**
1. **Design spec first** — Define colors, typography, component styles before coding
2. **Prototype component** — Build one component, get approval, then scale
3. **Validation checkpoints** — Show rendered output before implementing across multiple components
4. **Visual consistency** — Use design tokens from `tailwind.config.js` and CSS variables

**Target aesthetic:** Minimoog Model D (1970) — brown/orange wood panels, cream controls, black labels, subtle 3D depth.

**Rationale:** Visual requirements are subjective. Iterate on design/single components before scaling to avoid expensive rewrites.

---

## 6. File References

- `go.mod` — Backend dependencies
- `package.json` — Frontend scripts and dependencies
- `Makefile` — All development commands
- `svelte.config.js`, `tsconfig.json`, `tailwind.config.js` — Frontend configuration

---

## 7. Agent Workflow Contract

**Inputs:** Files in `cmd/`, `pkg/`, `internal/`, `src/` + accompanying tests

**Outputs:** Working code + passing tests + updated types (if API changes) + E2E test for UI changes

**Error modes:** Failing tests → stop and report; lint/type errors → fix or explain why unfixable

**Development principle:** Minimal, focused edits. One test per behavior change. Run tests locally before PR.

---

## 8. Getting Help

If anything is unclear, ask which area needs expansion: backend, frontend, tests, commands, or design workflow.
