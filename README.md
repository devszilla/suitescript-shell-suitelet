# SuiteScript Shell

A NetSuite Suitelet that provides an interactive SuiteScript shell for running and debugging code directly in the browser. Built with Monaco Editor, multi-worker execution, and governance management.

![SuiteScript Shell - Light Mode](assets/screenshots/SuiteScriptShell_lightmode.png)

![SuiteScript Shell - Dark Mode](assets/screenshots/SuiteScriptShell_darkmode.png)

## Features

- **Monaco Editor** — Full-featured code editor with JavaScript syntax highlighting
- **Multi-Worker Execution** — Run code across multiple workers to maximize governance usage
- **Execution Modes**:
  - **Auto** — Selects the worker with the most governance remaining
  - **Round Robin** — Distributes executions across workers evenly
  - **Broadcast** — Runs code on all workers simultaneously
  - **Specific Worker** — Target a single worker by choice
- **Governance Dashboard** — Per-worker governance tracking with visual bars
- **Auto-Add Workers** — Optionally spawn new workers when governance is low
- **Snippet Manager** — Save, load, and manage code snippets in browser localStorage
- **Log Table** — DataTable view of execution results with timestamp, worker, level, title, and details
- **Dark/Light Theme Toggle**
- **Governance Cost Estimation** — Estimates governance usage before execution based on API calls in your code

## Requirements

- NetSuite account with SuiteScript 2.1 support
- Administrator or equivalent role to deploy Suitelets

## Installation

1. **Create the Suitelet in NetSuite**
   - In NetSuite, go to **Customization > Scripting > Scripts**
   - Click **New**
   - Name: `SuiteScript Shell` (or your preference)
   - API Version: 2.1
   - Script File: Upload or paste the contents of `src/suitescriptexecutor.js`
   - Script Type: **Suitelet**
   - Click **Save**

2. **Deploy the Suitelet**
   - Click **Deploy Script**
   - Status: **Released**
   - Log Level: **Debug** (optional, for troubleshooting)
   - Under **Audience**, select the roles that should have access (e.g., Administrator)
   - Ensure the deployment is **internal only** (do not enable external access)
   - Click **Save**

3. **Access the Shell**
   - Copy the **Internal URL** from the deployment record and open it in your browser (internal access only)

## Project Structure

```
suitescript-shell-suitelet/
├── src/
│   └── suitescriptexecutor.js   # Main Suitelet script
├── assets/
│   └── screenshots/             # Screenshots
├── README.md
└── LICENSE
```

## Usage

Write standard SuiteScript and click **Run Code**. Use the **Mode** dropdown to choose how it executes:

- **Auto** (default) — Uses the worker with the most governance remaining
- **Round Robin** — Rotates across available workers
- **Broadcast** — Runs on all workers at once
- **Specific Worker** — Targets a single worker you select

No special worker code is required; the shell handles routing automatically.

### Example

```javascript
define(["N/runtime", "N/log"], function (runtime, log) {
  log.audit("accountId", runtime.accountId);
});
```

### Supported Modules

The shell runs in the Record Catalog Browser context, so standard SuiteScript 2.x modules are available: `N/runtime`, `N/log`, `N/search`, `N/record`, `N/format`, `N/url`, and more.

## Governance & Performance

- **Session-Based Execution:** Unlike standard Suitelets, this shell executes code within the session context (via the Records Catalog bridge), meaning it is not subject to the standard 1,000-unit Suitelet governance cap.

- **Parallel Power:** By using the Worker Pool, you can trigger multiple long-running processes simultaneously without blocking the UI.

- **Real-time Monitoring:** Even though limits are lifted, the dashboard still tracks estimated costs so you can monitor the efficiency of your logic.

## License

This project is open source and available under the [MIT License](LICENSE).

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.
