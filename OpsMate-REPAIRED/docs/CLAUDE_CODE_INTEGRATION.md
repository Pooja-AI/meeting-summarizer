# Instructions for Claude Code: integrate OpsMate demo safely

You are integrating an existing standalone Angular demo into the real OpsMate repository.

1. Inspect the existing Angular version, project layout, SKILL.md definitions, Claude plugin commands, and existing backend contracts. Do not assume they match this sample.
2. Keep the current UI behavior and styling. Reuse the existing project's Angular dependencies; do not force an Angular downgrade/upgrade.
3. Treat the demo's state transitions in `src/app/app.component.ts` as a mock adapter. Refactor to `OnboardingService` + `SimulationAdapter` and, later, `RealExecutionAdapter`.
4. Define typed contracts for `PluginTemplate`, `OnboardingSession`, `PermissionRequest`, `ExecutionEvent`, `DeploymentResult`, and `TestInvocation`.
5. Load supported steps and fields from validated SKILL.md/plugin metadata through a backend parser. Do not execute arbitrary text from SKILL.md as commands.
6. For real execution, use a **server-side orchestrator** with authenticated users, authorization, human approval gates, environment restrictions, immutable audit logs, timeout/retry controls, and explicit allowed operations. Never run arbitrary Claude-generated shell commands with unrestricted credentials.
7. Use a backend-owned Claude Code invocation mechanism only after validating the supported CLI/SDK/runtime, access model, and security review. Do not embed Claude credentials in Angular.
8. Implement streaming execution events over SSE or WebSockets, with durable run IDs and resumable state. Render friendly summaries in the UI and keep technical logs collapsible.
9. Keep **Demo Mode** isolated and enabled by default. Simulated approvals must never authorize live operations. For live execution, require a distinct explicit confirmation and appropriate role-based approval.
10. Build and test the frontend, mock scenario paths, denied permission, retry, cancellation, and navigation. Do not run real deployments during validation.

Suggested backend API design (proposal, not implemented):
- GET /api/plugin-templates
- POST /api/onboarding/sessions
- GET /api/onboarding/sessions/:id
- POST /api/onboarding/sessions/:id/approvals
- POST /api/onboarding/sessions/:id/simulate
- POST /api/onboarding/sessions/:id/execute (separate authenticated live-only endpoint)
- GET /api/onboarding/sessions/:id/events (SSE)
- POST /api/onboarding/sessions/:id/test

**Important:** This project intentionally does not contain a backend, real Claude Code integration, AWS access, or real LangGraph execution. Do not represent mock results as real.
