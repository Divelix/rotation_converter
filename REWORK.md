# Rotation Converter rework

This roadmap starts from revision `891d7e1`. Each numbered plan fits one fresh coding session. Plans 1–9 cover the existing application. Plans 10–16 are optional feature ideas and can be selected individually after the core work.

## How to use this document

Start a new session with this prompt, changing the number as needed.

> Read REWORK.md and implement Plan 1 only. Follow the shared instructions, verify the result, and update the plan's status and handoff. Leave everything uncommitted.

### Shared instructions for each session

- Read the selected plan, its prerequisites and their handoffs. Check `git status --short` and inspect the current files before editing. Paths below refer to the original project and may move.
- Preserve existing user changes. Keep the scope to the requested plan. Leave changes unstaged and uncommitted unless explicitly asked otherwise.
- Use Vue 3 Composition API, TypeScript, Three.js and Bun. From the repository root, run `bun install --frozen-lockfile` if dependencies are missing. Use `bun run dev` for interactive checks at `/rotation_converter/`.
- Run `bun test` and `bun run build` after each plan. The latter runs both Vue type checking and Vite. Add regression tests for changed behavior. For UI work, exercise the affected interactions in a browser when available.
- Mark the corresponding checkbox below when the acceptance criteria are met. Append a short dated handoff under that plan with changed APIs or paths, checks run, and any remaining issues. Report any checks you could not run. Stop after the selected plan.

### Progress

- [x] Plan 1 — Correct conversion and input validation
- [x] Plan 2 — Expand mathematical tests and enforce them in CI
- [x] Plan 3 — Centralize rotation state and commands
- [x] Plan 4 — Consolidate editors and clipboard feedback
- [x] Plan 5 — Isolate rendering and manage WebGL resources
- [x] Plan 6 — Fix keyboard handling and accessible controls
- [x] Plan 7 — Make the layout and viewport responsive
- [x] Plan 8 — Tighten types and remove unused code
- [x] Plan 9 — Standardize formatting and linting
- [x] Plan 10 — Add axis-angle and rotation vector conversion
- [x] Plan 11 — Add Euler angles
- [x] Plan 12 — Add export formats, precision and quaternion ordering
- [x] Plan 13 — Add shareable rotation URLs
- [x] Plan 14 — Add undo and redo
- [x] Plan 15 — Add custom snap angles
- [x] Plan 16 — Add axis labels to the viewport

## Plan 1 — Correct conversion and input validation

**Prerequisites** None. The original project builds but has no test suite. Use Bun's built-in test runner and put tests in `tests/` outside the Vue app's TypeScript include path.

**Start with** `src/components/VisMat.vue`, `VisQuat.vue`, `Vis3D.vue`, `src/const.ts`, and `README.md`. Trace `updateRot`, both apply watchers, both parsers, and the copy and edit paths.

**Scope** Fix the existing converter with minimal changes to component structure. Keep the current watcher-based wiring until Plan 3.

1. Adopt and document right-handed active rotations acting on column vectors, matrix text written as rows, and quaternion order `[x, y, z, w]`. State that this changes the interpretation of previously copied matrices. Transposing an old export preserves its original orientation.
2. Extract pure parsing, matrix layout conversion and validation helpers into `src/utils/`. Keep Three.js column-major storage internal. For example, read user rows with `Matrix3.set(...rows)` using a nine-number tuple and export with `matrix.clone().transpose().toArray()`. Convert exactly once in each direction. Use the same row order for display, editing, copy and paste.
3. Validate finite entries, compare every entry of `R Rᵀ` with identity using a tolerance suitable for five-decimal exports (start at `1e-4`), and check `det(R) ≈ +1` on the original matrix. Three.js `multiply` mutates its receiver. Use a clone for the product. Give reflections a meaningful error.
4. Share a numeric parser that supports the existing bracketed, comma-separated and whitespace-separated inputs, signs, decimals and scientific notation. Reject malformed tokens, extra text, wrong counts, and non-finite values. Return immediately on failure in both editors. Remove non-null assertions on parse results.
5. Reject zero and materially non-unit quaternions. Normalize accepted near-unit quaternions, including those obtained from accepted rounded matrices, before applying them. Keep validation independent of error animation timers. Preserve the last valid rotation and draft on failure. Allow an immediate valid retry.
6. Add focused regression tests for the cases below. Exercise the actual helpers used by the UI. Document the convention and a worked example in the README.

**Acceptance checks**

- From identity, a positive 90° Z rotation displays and copies `[[0,-1,0],[1,0,0],[0,0,1]]` and corresponds to `[0,0,√0.5,√0.5]` up to overall quaternion sign. Pasting that matrix maps +X to +Y. Test the expected values independently of a round trip.
- At the default snap of π/6, click Z+ once, open the matrix editor and apply without changes. The rounded matrix is accepted and the orientation is preserved within rounding tolerance.
- Reject `diag(-1,1,1)`, scaled axes, zero quaternion, `1,2`, `1e999`, and malformed numeric tokens. No exception occurs. A valid retry succeeds immediately.
- Copy, edit and cancel still work for both representations. The build and new tests pass.

**Handoff — 2026-12-12**

- `src/utils/rotation.ts` exports `parseMatrix` and `parseQuaternion` (normalized quaternion or error) and `quaternionToRows`. Both editors pass validated XYZW values through the existing apply flags. The README documents row order and migration of old exports.
- Frozen install, `bun test` (6 tests in `tests/rotation.test.ts`) and `bun run build` passed. Chromium verified Z+ at π/6 and π/2, matrix display, copy, edit, cancel, invalid drafts and immediate retries in both editors.
- No outstanding Plan 1 issues. Vite warns about Three.js dependency eval usage and bundle size.

## Plan 2 — Expand mathematical tests and enforce them in CI

**Prerequisite** Plan 1. Start with `tests/`, `src/utils/`, `package.json`, and `.github/workflows/deploy.yml`.

- Add independent fixtures for identity, ±90° about each axis, 180° and a mixed-axis rotation. Test both conversion directions, sign-equivalent quaternions, tolerance boundaries, and five-decimal copy/paste round trips across a deterministic sample of rotations.
- Compare orientations with normalized absolute quaternion dot products or equivalent matrix comparisons. Use separate tolerances for exact calculations and rounded text.
- Add a verification job for pull requests and main pushes using frozen installation, tests and `bun run build`. Preserve manual deployment. Restrict Pages permissions and deployment to the deployment job, which must depend on successful verification. Keep pull request checks from cancelling main deployments.
- Document local install, development, test and build commands in the README. Keep the devcontainer instructions as an option.

**Acceptance checks** A clean frozen install passes tests and build. Inspect the workflow for PR, main push and manual events. Confirm PRs cannot deploy. Report hosted checks as pending if only locally verified.

**Handoff — 2026-12-12**

- Expanded `tests/rotation.test.ts` with independent fixtures, sign and tolerance checks, and 216 deterministic five-decimal round trips per representation. No application API changes.
- Updated `.github/workflows/deploy.yml` and README local setup for Bun 1.3.11. PRs only verify. Main pushes and manual runs deploy the verified artifact. Only deployment holds Pages write permissions and uses the Pages concurrency group.
- Clean frozen install, `bun test` (20 passed) and `bun run build` passed. Checked workflow event conditions locally. Hosted Actions and Pages checks remain pending. Existing Three.js eval and bundle size warnings remain.

## Plan 3 — Centralize rotation state and commands

**Prerequisite** Plan 2. Start with `src/App.vue`, `src/components/{Vis3D,VisControls,CoordControl,Snap,VisMat,VisQuat}.vue` and Plan 1 helpers.

- Create a per-app `useRotation()` composable with a typed Vue injection key. Initialize to identity. Keep a single normalized quaternion as authoritative state. Derive the matrix and read-only outputs from it. Avoid exposing a mutable Three.js object to consumers.
- Expose explicit commands for rotation, reset, applying validated matrix or quaternion data, axis selection and snap adjustment. Preserve camera reset via a separate viewport action. Keep editor drafts outside the rotation model.
- Replace `axisCounters`, `needReset`, `isMatApply`, `isQuatApply` and their command watchers. Use typed axes and one snap adjustment implementation. For a delta quaternion, local rotation uses `q * delta` and global rotation uses `delta * q`.
- Make the scene consume orientation. Remove conversion logic that depends on a mounted renderer. Leave scene extraction to Plan 5.

**Acceptance checks** Test local versus global composition using two distinct axes, repeated rotations, inverse steps, reset and snap limits 1–100. Verify the model works without a canvas. Buttons, hotkeys, wheel and pasted inputs produce consistent values and visuals.

**Handoff — 2026-12-12**

- `src/composables/useRotation.ts` provides `createRotation`, `rotationKey` and `useRotation`. All controls call model commands directly. Both parsers feed `applyRotation`. App resets the orientation and calls the viewport's separate `resetCamera` action.
- `bun test` (24 passed) and `bun run build` passed. Chromium verified combined button, keyboard and wheel steps to +90° Z, canvas changes, reset to identity, copy and pasted edits in both representations. Existing Three.js eval and bundle size warnings remain.

## Plan 4 — Consolidate editors and clipboard feedback

**Prerequisite** Plan 3. Start with `VisMat.vue`, `VisQuat.vue`, `ActionButton.vue`, `Toast.vue` and `App.vue`.

- Extract common editor controls, focus behavior, draft handling and number formatting. Keep the matrix table and XYZW grid as distinct display slots.
- Use one active editor selection. While editing, prevent another editor, rotation controls or reset from silently overwriting the draft. Cancel restores the unchanged value. Apply commits exactly once.
- Move notifications to a single persistent toast with an accessible live region. Await clipboard writes and handle denied or unavailable access. Clear stale timers and avoid notifications from generic button clicks.
- Offer an explicit normalization action for finite nonzero, non-unit quaternion drafts. Show the proposed normalized value before application. Never silently accept a materially invalid quaternion.

**Acceptance checks** Verify exclusive editing, immediate retry, cancel, normalized preview, successful and rejected clipboard writes, and repeated notifications. Test that errors preserve the draft and no stale toast appears when opening or cancelling.

**Handoff — 2026-12-12**

- `RotationEditor.vue` shares draft actions, focus and display slots. `useEditors()` provides exclusive editing, clipboard handling and persistent toast feedback. Quaternion normalization previews a replacement draft and requires a separate Apply.
- `bun test` (26 passed) and `bun run build` passed. Chromium verified exclusive editing, retry, normalization, cancel, repeated clipboard success, unavailable clipboard and toast clearing. Unit tests cover denied and delayed writes. Existing Three.js eval and bundle size warnings remain.

## Plan 5 — Isolate rendering and manage WebGL resources

**Prerequisite** Plan 3. Start with `Vis3D.vue` and the rotation composable.

- Extract scene setup, axis geometry, camera reset and disposal into `useRotationScene.ts` or an equivalent module. Import `OrbitControls` directly from `three/examples/jsm/controls/OrbitControls.js`.
- Render on initial mount, camera changes, orientation updates, reset, resize and theme changes. Coalesce redraws if needed. Remove the perpetual animation loop.
- Clean up controls, listeners, pending frames, geometries, materials and renderer on unmount. Handle unavailable WebGL with an explanatory fallback that leaves numeric conversion usable.
- Expose a resize method for Plan 7. Preserve the existing frame orientation, colors, camera and orbit behavior.

**Acceptance checks** Verify no continuous renders while idle. Orbit, reset, edit and change theme. Mount and unmount repeatedly without accumulating listeners or canvases. Simulate WebGL initialization failure and verify conversion still works.

**Handoff — 2026-12-12**

- `src/composables/rotationScene.ts` owns the camera, frames, orbit controls and on-demand rendering. Use `resize(width, height, pixelRatio)` for responsive sizing. `Vis3D.vue` cleans up on unmount and keeps numeric conversion available without WebGL.
- `bun test` and `bun run build` passed. Chromium verified idle rendering, orbit, camera reset, quaternion edits, theme changes, repeated mounts and unmounts, and editing with WebGL disabled. Vite still warns about bundle size.

## Plan 6 — Fix keyboard handling and accessible controls

**Prerequisites** Plans 4 and 5. Start with `Vis3D.vue`, `Help.vue`, the controls, editor buttons and `src/assets/main.css`.

- Extract shortcut handling into a lifecycle-aware composable. Only prevent default for handled commands. Preserve browser shortcuts, Tab navigation, editing, and native button and checkbox activation.
- Preserve documented shortcuts including temporary Shift/Y and Ctrl/Z selection. Restore the prior axis on release or blur. Avoid resetting the rotation on Ctrl/Cmd+C. Remove the undocumented V resize command.
- Restore visible focus styling, label icon-only buttons, distinguish axis and snap buttons by accessible name, label the local/global checkbox and textareas, and keep Help accurate. Return focus to the initiating control when an editor closes.

**Acceptance checks** Navigate by keyboard alone. Verify Tab, Space, Enter, copy/paste, modifier release, window blur and all documented rotation shortcuts. Editing must suppress rotation shortcuts.

**Handoff — 2026-12-12**

- `useShortcuts.ts` handles keyboard commands and temporary axes with Vue-managed listeners. Controls have accessible names and visible focus. Editors return focus after Apply and Cancel.
- `bun test` (30 passed) and `bun run build` passed. Chromium verified documented shortcuts, modifier release and blur, Tab, Space, Enter, native copy/paste, editor suppression and focus restoration. Vite still warns about bundle size.

## Plan 7 — Make the layout and viewport responsive

**Prerequisites** Plans 5 and 6. Start with `App.vue`, `src/assets/main.css`, viewport sizing, header actions, Help and representation styles.

- Remove the 650px minimum width. Use a square viewport sized to available space. Reflow controls and header actions on small screens. Keep matrix rows and editor actions readable.
- Connect a `ResizeObserver` to the scene resize method. Synchronize drawing buffer, camera projection and pixel ratio. Disconnect the observer on teardown.
- Preserve touch orbit interaction and allow page scrolling outside the viewport.

**Acceptance checks** Inspect widths of 320, 390, 768 and 1280 CSS pixels in both themes. Check no horizontal page overflow, overlap or stretched axes. Resize during editing and confirm the draft and orientation survive.

**Handoff — 2026-12-12**

- The header, controls, Help and editors reflow on narrow screens. Snap controls sit below the square preview. `Vis3D.vue` uses VueUse resize and pixel ratio observers scoped to the component. `rotationScene.ts` synchronizes the drawing buffer and projection via `createViewportResize`.
- `bun test` (31 passed) and `bun run build` passed. Chromium verified both themes at 320, 390, 768 and 1280 px, editing through resizes, Help, hover, touch orbit, page scrolling and 2× pixel density. Vite still warns about bundle size.

## Plan 8 — Tighten types and remove unused code

**Prerequisite** Plans 1–7. Inspect current `src/` references before deleting anything.

- Replace boxed primitive types with `boolean`, `string` and `number`. Use fixed-length tuple types at representation boundaries and typed injection keys for remaining shared state. Guard nullable DOM refs.
- Separate display rounding from mathematical validation tolerances. Remove obsolete imports, debug code, unused styles and `Sliders.vue` if still unreferenced.
- Keep behavior and unrelated formatting unchanged.

**Acceptance checks** Search for unsafe assertions, stale inject keys and dead imports. Verify the app builds and tests pass. Smoke-test both themes and editors.

**Handoff — 2026-12-12**

- `useTheme.ts` supplies typed dark mode injection. Numeric parsing uses fixed-length tuples and `quaternionToRows` returns a `Matrix3Tuple`. Removed unused styles, link state and `Sliders.vue`. Display precision and validation tolerance remain independent.
- `bun test` (31 passed) and `bun run build` passed. Checked for stale references and unsafe assertions. Chromium verified both editors, normalization and retries in both themes. Vite still warns about bundle size.

## Plan 9 — Standardize formatting and linting

**Prerequisite** Plan 8. Start with `package.json`, the Bun lockfile, TypeScript configs and verification workflow.

- Configure ESLint for Vue and TypeScript and Prettier for project source. Follow the prevailing style. Exclude generated files and dependencies. Keep dependency updates limited to tooling.
- Add lint and formatting check scripts, document them, and include them in CI. Keep mechanical formatting separate from behavioral changes.

**Acceptance checks** Verify frozen install, lint, formatting check, tests and build. Run formatting twice to confirm idempotence.

**Handoff — 2026-12-12**

- Added Vue and TypeScript ESLint rules, a Prettier configuration, and `lint`, `format` and `format:check` scripts. CI now runs both checks. Formatted project source and tests without changing behavior.
- Frozen install, lint, formatting check, all 31 tests and build passed. A second formatting run changed no files. Chromium verified draft validation, normalization and matrix clipboard output. Hosted CI remains pending and Vite still warns about bundle size.

## Optional feature plans

Each plan below starts from the completed core roadmap. Reuse the rotation model, editor patterns and conventions already in the repository. Extend the README and relevant help text for each feature. If other optional plans have landed, preserve their behavior.

## Plan 10 — Add axis-angle and rotation vector conversion

- Implement pure conversions in `src/utils/` and connect them to the shared editor. Use a unit axis and an angle in radians. A rotation vector is the unit axis multiplied by the angle in radians.
- Define deterministic identity and half-turn output. Accept a zero rotation vector as identity. Reject a zero axis for a nonzero angle. Keep equivalent quaternion signs consistent.

**Acceptance checks** Test identity, tiny angles, ±90°, π and mixed-axis round trips. Cross-check all representations after an edit and verify copy/paste.

**Handoff — 2026-12-12**

- Added axis-angle and rotation vector editors in `VisAxisAngle.vue` with shared `VectorValues.vue`. Pure conversions in `src/utils/axisAngle.ts` choose a principal angle in [0, π] and reuse the numeric parser from `rotation.ts`.
- All 37 tests, lint, formatting and build passed. Chromium verified all four editors, clipboard round trips, immediate retries and 320px layout. Vite still warns about bundle size.

## Plan 11 — Add Euler angles

- Add an Euler editor using Three.js with an explicit order selector for all six supported axis orders. Document intrinsic rotation order and choose XYZ as the default.
- Support degrees and radians. Switch units and order without changing orientation. Reuse unit handling for axis-angle if present. Explain non-unique angles near gimbal lock.

**Acceptance checks** Test each order with mixed angles, unit changes and near-singular inputs. Compare orientations after round trips, allowing equivalent Euler triples.

**Handoff — 2026-12-12**

- Added intrinsic Euler conversion in `src/utils/euler.ts` with XYZ as default and fixed [X, Y, Z] component order. Euler and axis-angle editors reuse `AngleSettings.vue` and `src/utils/angles.ts` for independent radians/degrees choices. Rotation vectors stay in radians.
- All 51 tests, build, lint and formatting checks passed. Chromium verified all six orders, units, edits, clipboard and 320px layout. Vite still warns about bundle size.

## Plan 12 — Add export formats, precision and quaternion ordering

- Extract pure serializers for plain arrays, JSON, NumPy and C++ Eigen. Keep plain arrays, five decimals and XYZW as defaults. Expose bounded copy precision and XYZW/WXYZ ordering.
- Label input and output ordering clearly. Respect format-specific constructor semantics, especially Eigen quaternion arguments. Keep formatting independent of stored precision. Explain any export-only formats.

**Acceptance checks** Test fixtures for a nonsymmetric matrix and a quaternion with four distinct components. Verify JSON parses, default output round-trips and format changes leave the scene unchanged.

**Handoff — 2026-12-12**

- `src/utils/format.ts` exports `serialize` for all five representations. Editor settings control copy format, 0–15 decimal places and quaternion order. Drafts use five-decimal plain arrays, and Eigen quaternions always use WXYZ.
- Lint, formatting check, all 55 tests and build passed. Chromium verified clipboard formats, unchanged canvas, WXYZ edits and normalization at 320 px. Vite still warns about bundle size.
- Integration checks found a negative sign on rounded zero in copied matrices. Exports and previews now omit that sign at every precision. All 67 tests, lint, formatting, build and Chromium checks for exports, shared links and undo passed.

## Plan 13 — Add shareable rotation URLs

- Encode a versioned normalized XYZW quaternion in the URL fragment. Add a copy-link action using the clipboard feedback path. Preserve the deployment base path.
- Parse on load and fragment navigation. Validate all components. Ignore malformed links with useful feedback and preserve the last valid orientation.

**Acceptance checks** Open a copied link in a fresh tab, test back/forward navigation and malformed fragments, and verify precision is independent of export settings.

**Handoff — 2026-12-12**

- Added `RotationLink.vue` and `src/utils/rotationLink.ts` for full-precision `#v1=x,y,z,w` links. Load and fragment changes use the rotation model. Invalid links and navigation during editing preserve the current rotation and draft.
- Lint, formatting, 58 tests and build passed. Chromium verified clipboard links across export settings, fresh tabs, back/forward navigation, malformed fragments, protected drafts and 320px layout. Vite still warns about bundle size.

## Plan 14 — Add undo and redo

- Store bounded immutable orientation snapshots at the rotation command boundary. Include applied edits, steps and reset. Exclude camera moves, draft changes and presentation settings.
- Add accessible buttons and platform-appropriate shortcuts. Preserve native text undo in editors. Clear redo after a new command and avoid duplicate history entries.

**Acceptance checks** Test mixed local/global operations, reset, undo to initial state, redo, branching, history limits and native editor undo.

**Handoff — 2026-12-12**

- `useRotation` provides `undo`, `redo`, `canUndo` and `canRedo` over up to 100 frozen orientation snapshots. `initializeRotation` starts history at the opening link. Later valid link changes are undoable.
- All 62 tests, build, lint and formatting checks passed. Chromium verified keyboard and button history, native draft undo, initial links and layout at 320–1280px. Vite still warns about bundle size.

## Plan 15 — Add custom snap angles

- Extend the existing π/n control with an explicit custom-angle mode. Support finite positive degrees or radians, document limits and preserve the previous π/n setting.
- Route wheel, button and keyboard rotation through the same step calculation. Define how snap adjustment shortcuts work in custom mode and update Help.

**Acceptance checks** Verify 15°, π/6 and invalid values, mode changes, keyboard and wheel consistency, and unchanged orientation when editing the step size.

**Handoff — 2026-12-12**

- `useRotation` exposes `snapMode` and `setCustomStep(value, unit)`. Custom accepts positive steps up to one turn. Invalid drafts retain the previous step. Fraction shortcuts are inactive in Custom mode.
- All 64 tests, lint, formatting and build passed. Chromium verified 15°, π/6, invalid drafts, mode changes, keyboard, buttons, wheel and the 320px layout. Vite still warns about bundle size.

## Plan 16 — Add axis labels to the viewport

- Add X, Y and Z labels to the fixed reference axes. Keep labels readable while orbiting, resizing and switching themes. Distinguish the fixed axes from the rotating frame in Help.
- Reuse the existing scene lifecycle and on-demand redraws. Release any created textures, materials and DOM overlays.

**Acceptance checks** Inspect several camera angles on mobile and desktop. Confirm labels track the correct axes, never intercept controls, and leave the viewport idle between interactions.

**Handoff — 2026-12-12**

- `createRotationScene` projects fixed axis tips during on-demand renders. `Vis3D.vue` owns the pointer-transparent labels and removes them on unmount.
- All 66 tests, lint, formatting and build passed. Chromium verified several camera angles, resize, light and dark themes, pointer handling, idle frames and teardown at 320px and 1280px. Vite still warns about bundle size.
- Final Chromium checks caught transient horizontal scrolling while resizing before the next render. The viewport now clips label overflow. Immediate resizing from desktop to 320px and both themes passed, along with all 67 tests, lint, formatting and build.
