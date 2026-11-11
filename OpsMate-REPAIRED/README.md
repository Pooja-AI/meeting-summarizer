# OpsMate Plugin Onboarding Portal — safe Angular demo

A standalone Angular 19 demonstration application for business-friendly plugin onboarding. It is **not connected to AWS, Claude Code, or LangGraph**. All deployments, permissions, resource identifiers, logs, and tool responses are simulated.

## Quick start

Prerequisites: Node.js 20 or 22 and npm.

```bash
npm install
npm start
```

Open `http://localhost:4200`.

To validate a production build:

```bash
npm run build
```

## Demo walkthrough

1. Open **Overview** and choose **Create new plugin**.
2. Select **HR Benefits Assistant**, **S3 Data Lookup**, or **Log Analyzer**.
3. Enter the use case and choose mock data sources.
4. In **AWS Setup**, click **Approve demo access**. This changes only local UI state.
5. Review the configuration.
6. Choose **Success**, **Permission denied**, or **Deployment failure**, and click **Run simulation**.
7. For the success path, visit **Test** and run a sample question. For a failure, change the scenario and retry.
8. Use **Activity & Logs** to inspect the simulated events.

The **Save draft** feature uses browser localStorage only; it does not send data to a server. The demo runs without authentication. Do not enter secrets or confidential company data.

## Important architecture boundaries

- Frontend: Angular standalone component, TypeScript, HTML, CSS.
- Simulation: in-memory state and mock responses in `src/app/app.component.ts`.
- No external backend or cloud SDK; no real AWS calls or permissions.
- No real Claude Code plugin invocation, skill execution, or LangGraph registration.
- Google Fonts are optional visual enhancement; system fonts are fallback.
- This demo is separate from your existing OpsMate repo. Copy/merge components only after checking the host project's Angular version and build setup.

## Suggested real integration path

See `docs/CLAUDE_CODE_INTEGRATION.md`. Do **not** invoke the Claude Code CLI directly from the browser or expose AWS credentials in frontend code. Use a controlled backend execution service with explicit authorization, auditable approvals, and a strict dry-run/live-mode boundary.
