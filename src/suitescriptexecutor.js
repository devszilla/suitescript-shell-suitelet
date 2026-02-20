/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(["N/ui/serverWidget", "N/redirect", "N/url", "N/runtime"], function (
  serverWidget,
  redirect,
  url,
  runtime
) {
  const RCBROWSER_URL = "/app/recordscatalog/rcbrowser.nl";

  function getInlineHtml() {
    const defaultSnippet = `/**
 * @NApiVersion 2.1
 *
 * DESCRIPTION: SuiteScript Shell sample. Use N/runtime, N/log, and other modules to run and debug code.
 * 
 * MULTI-WORKER MODE: Use workerPool.execute(code, workerId) to run on specific workers.
 * Use workerPool.broadcast(code) to run on all workers simultaneously.
 */
define(['N/runtime', 'N/log'], function (runtime, log) {
    log.audit('accountId', runtime.accountId);
});`;

    return `
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/editor/editor.main.min.css"/>
      <link rel="stylesheet" href="https://cdn.datatables.net/1.13.7/css/jquery.dataTables.min.css"/>
      <style>
        /* Global Theme Toggle - Invert Mode (applied to html element) */
        html.theme-dark {
          filter: invert(90%) hue-rotate(180deg) brightness(120%) !important;
        }
        html.theme-dark img,
        html.theme-dark video {
          filter: invert(100%) hue-rotate(180deg) !important;
        }
        
        /* Responsive Fixes */
        .uir-outside-fields-table { table-layout: fixed !important; width: 100% !important; }
        .shell-viewport-wrap { width: 100%; max-width: 100%; overflow-x: auto; box-sizing: border-box; }
        .shell-viewport-inner { width: 100%; min-width: 0; box-sizing: border-box; }
        
        /* Editor + Dashboard Side-by-Side Layout */
        .editor-dashboard-row {
          display: flex;
          gap: 12px;
          align-items: stretch;
          min-height: 250px;
        }
        .editor-column {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }
        
        .shell-editor-wrap { 
          width: 100%; height: 55vh; min-height: 250px; max-height: 750px; 
          border: 1px solid #e5e5e5; border-radius: 6px; overflow: hidden; 
          resize: vertical; background: #fafafa; position: relative;
        }
        
        #monaco-viewport { width: 100% !important; height: 100%; }
        #monaco-viewport .monaco-editor,
        #monaco-viewport .monaco-editor-background,
        #monaco-viewport .monaco-editor .margin,
        #monaco-viewport .monaco-editor .overflow-guard { background-color: #fafafa !important; }
        .editor-run-overlay {
          position: absolute; inset: 0; display: none;
          align-items: center; justify-content: center; flex-direction: column;
          background: rgba(255,255,255,.72); z-index: 30;
        }
        .editor-run-overlay.visible { display: flex; }
        .editor-run-spinner {
          width: 32px; height: 32px; border-radius: 50%;
          border: 3px solid #d4d4d4; border-top-color: #2563eb;
          animation: shell-spin .8s linear infinite;
        }
        .editor-run-overlay .run-text { margin-top: 8px; color: #334155; font-size: 0.8125rem; }
        @keyframes shell-spin { to { transform: rotate(360deg); } }
        
        .shell-error { 
          display: none; margin-top: 16px; padding: 16px; background: #fef2f2; 
          border: 1px solid #fecaca; border-radius: 6px; color: #b91c1c; 
          font-family: monospace; font-size: 0.8125rem; white-space: pre-wrap; 
        }
        .shell-error.visible { display: block; }
        
        .snippet-result-table-wrap { 
          width: 100%; margin-top: 1rem; padding: 12px; border: 1px solid #e5e5e5; 
          border-radius: 6px; overflow: auto; box-sizing: border-box; background: #fafafa;
        }
        .snippet-result-table { width: 100% !important; font-size: 0.8125rem; }
        .snippet-result-table td { vertical-align: top; white-space: pre-wrap; word-break: break-all; }
        .dataTables_wrapper .dt-buttons { display: none !important; }
        
        /* Toolbar & Manager UI */
        .shell-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 10px;
          font-size: 0.8125rem;
        }
        .shell-toolbar, .snippet-manager {
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          gap: 8px;
          font-size: inherit;
        }
        .log-actions-toolbar { margin-top: 10px; margin-bottom: 12px; }
        .snippet-manager { justify-content: flex-end; }
        .shell-btn { 
          display: inline-flex; align-items: center; gap: 6px;
          padding: 4px 10px; cursor: pointer; border: 1px solid #cfcfcf; 
          border-radius: 4px; background: #f5f5f5; color: #333;
          transition: background-color .15s ease, border-color .15s ease, box-shadow .15s ease, color .15s ease;
        }
        .shell-btn:hover { background: #ebebeb; border-color: #b8b8b8; }
        .shell-btn:focus-visible { outline: none; box-shadow: 0 0 0 2px rgba(37,99,235,.25); }
        .shell-btn .btn-icon { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2; fill: none; stroke-linecap: round; stroke-linejoin: round; }
        .shell-btn-primary { background: #2563eb; border-color: #1d4ed8; color: #fff; }
        .shell-btn-primary:hover { background: #1d4ed8; border-color: #1e40af; }
        .shell-btn-success { background: #16a34a; border-color: #15803d; color: #fff; }
        .shell-btn-success:hover { background: #15803d; border-color: #166534; }
        .shell-btn-danger { background: #dc2626; border-color: #b91c1c; color: #fff; }
        .shell-btn-danger:hover { background: #b91c1c; border-color: #991b1b; }
        .shell-btn-warning { background: #f59e0b; border-color: #d97706; color: #fff; }
        .shell-btn-warning:hover { background: #d97706; border-color: #b45309; }
        .snippet-manager input[type="text"] { width: 160px; padding: 4px 8px; border: 1px solid #e5e5e5; border-radius: 4px; background: #fafafa; }
        .snippet-manager select { padding: 4px 8px; border: 1px solid #e5e5e5; border-radius: 4px; min-width: 180px; background: #fafafa; }
        
        .worker-frames { display: none; }

        /* Compact Sidebar Worker Dashboard */
        .worker-dashboard {
          width: 280px;
          flex-shrink: 0;
          background: #fafafa;
          border: 1px solid #e5e5e5;
          border-radius: 6px;
          padding: 12px;
          color: #1e293b;
          font-size: 0.8125rem;
          min-height: 250px;
          overflow: hidden;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
        }
        
        /* Sticky header section */
        .worker-dashboard-sticky {
          flex-shrink: 0;
        }
        
        /* Scrollable worker grid */
        .worker-grid-scroll {
          flex: 1;
          overflow-y: auto;
          margin-top: 8px;
        }
        .worker-grid-scroll::-webkit-scrollbar { width: 4px; }
        .worker-grid-scroll::-webkit-scrollbar-track { background: #e5e5e5; }
        .worker-grid-scroll::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 2px; }
        
        .worker-dashboard-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
          padding-bottom: 8px;
          border-bottom: 1px solid #d4d4d4;
        }
        .worker-dashboard-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: #0f172a;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .worker-dashboard-title svg { width: 16px; height: 16px; stroke: #2563eb; }
        .worker-controls {
          display: flex;
          gap: 4px;
          align-items: center;
        }
        .worker-controls .shell-btn {
          padding: 3px 8px;
          font-size: 0.75rem;
        }
        .worker-controls .shell-btn .btn-icon { width: 12px; height: 12px; }
        .worker-controls .shell-btn span { display: none; }
        
        /* Compact Stats Row */
        .worker-stats-compact {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4px;
          margin-bottom: 8px;
          padding-bottom: 8px;
          border-bottom: 1px solid #334155;
        }
        .stat-mini {
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 4px;
          padding: 6px 8px;
          text-align: center;
        }
        .stat-mini-value {
          font-size: 1.125rem;
          font-weight: 700;
          line-height: 1.1;
        }
        .stat-mini-value.text-blue { color: #2563eb; }
        .stat-mini-value.text-green { color: #16a34a; }
        .stat-mini-value.text-yellow { color: #ca8a04; }
        .stat-mini-value.text-red { color: #dc2626; }
        .stat-mini-value.text-purple { color: #9333ea; }
        .stat-mini-label {
          font-size: 0.6875rem;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        
        /* Total Governance Bar */
        .total-gov-section {
          margin-bottom: 10px;
          padding-bottom: 10px;
          border-bottom: 1px solid #d4d4d4;
        }
        .total-gov-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
          font-size: 0.8125rem;
        }
        .total-gov-label { color: #64748b; }
        .total-gov-value { color: #9333ea; font-weight: 600; font-size: 1rem; }
        .total-gov-bar {
          height: 6px;
          background: #e5e5e5;
          border-radius: 3px;
          overflow: hidden;
        }
        .total-gov-fill {
          height: 100%;
          background: linear-gradient(90deg, #a855f7, #c084fc);
          border-radius: 2px;
          transition: width 0.3s ease;
        }
        
        /* Worker Controls Row */
        .worker-actions-row {
          display: flex;
          gap: 6px;
          margin-bottom: 10px;
        }
        .worker-actions-row .shell-btn {
          flex: 1;
          padding: 6px 8px;
          font-size: 0.75rem;
          justify-content: center;
        }
        .worker-actions-row .shell-btn .btn-icon { width: 12px; height: 12px; }
        
        /* Auto-Switch Compact */
        .auto-switch-compact {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 10px;
          padding: 6px 8px;
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.8125rem;
        }
        .auto-switch-compact:has(input:checked) {
          background: rgba(22, 163, 74, 0.1);
          border: 1px solid rgba(22, 163, 74, 0.4);
        }
        .auto-switch-compact input { 
          width: 14px; height: 14px; 
          accent-color: #16a34a;
          margin: 0;
        }
        .auto-switch-compact span { color: #64748b; }
        .auto-switch-compact:has(input:checked) span { color: #16a34a; }
        
        /* Compact Worker Cards */
        .worker-grid {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .worker-card {
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 4px;
          padding: 8px 10px;
          transition: all 0.2s ease;
        }
        .worker-card:hover { border-color: #2563eb; }
        .worker-card.worker-running { 
          border-color: #2563eb; 
          box-shadow: 0 0 8px rgba(37, 99, 235, 0.2);
        }
        .worker-card.worker-exhausted { 
          border-color: #dc2626; 
          background: rgba(220, 38, 38, 0.05);
        }
        .worker-card.worker-warning { border-color: #d97706; }
        
        .worker-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 6px;
        }
        .worker-id {
          font-weight: 600;
          font-size: 0.875rem;
          color: #0f172a;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .worker-status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #16a34a;
        }
        .worker-status-dot.idle { background: #16a34a; }
        .worker-status-dot.running { background: #2563eb; animation: pulse 1s infinite; }
        .worker-status-dot.exhausted { background: #dc2626; }
        .worker-status-dot.initializing { background: #d97706; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        
        .worker-gov-mini {
          font-size: 0.8125rem;
          color: #64748b;
        }
        .worker-gov-mini strong { color: #0f172a; }
        
        .worker-governance-bar {
          height: 4px;
          background: #e5e5e5;
          border-radius: 2px;
          overflow: hidden;
          margin-top: 6px;
        }
        .worker-governance-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 0.3s ease, background 0.3s ease;
        }
        .worker-governance-fill.high { background: linear-gradient(90deg, #22c55e, #4ade80); }
        .worker-governance-fill.medium { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
        .worker-governance-fill.low { background: linear-gradient(90deg, #ef4444, #f87171); }
        
        .worker-card-actions {
          display: flex;
          gap: 4px;
          margin-top: 6px;
        }
        .worker-action-btn {
          flex: 1;
          padding: 4px 6px;
          font-size: 0.75rem;
          border: 1px solid #d4d4d4;
          border-radius: 3px;
          background: #f1f5f9;
          color: #334155;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .worker-action-btn:hover { background: #e5e5e5; }
        .worker-action-btn.reset { border-color: #d97706; color: #d97706; }
        .worker-action-btn.reset:hover { background: rgba(217, 119, 6, 0.1); }
        .worker-action-btn.remove { border-color: #dc2626; color: #dc2626; }
        .worker-action-btn.remove:hover { background: rgba(220, 38, 38, 0.1); }
        
        /* Execution Mode Select */
        .exec-mode-select {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-left: 12px;
          padding-left: 12px;
          border-left: 1px solid #e5e5e5;
        }
        .exec-mode-select label { font-size: 0.75rem; color: #555; }
        .exec-mode-select select { 
          padding: 4px 8px; 
          border: 1px solid #e5e5e5; 
          border-radius: 4px; 
          font-size: 0.75rem;
          min-width: 140px;
          background: #fafafa;
        }
      </style>

      <div class="shell-viewport-wrap">
        <div class="shell-viewport-inner">
          <div class="shell-topbar">
            <div class="shell-toolbar">
              <button type="button" class="shell-btn shell-btn-primary" onclick="runCode()">
                <svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8V4z"/></svg>
                Run Code
              </button>
              <div class="exec-mode-select">
                <label for="exec-mode">Mode:</label>
                <select id="exec-mode">
                  <option value="auto">Auto (Best Available)</option>
                  <option value="round-robin">Round Robin</option>
                  <option value="broadcast">Broadcast (All Workers)</option>
                  <option value="specific">Specific Worker</option>
                </select>
                <select id="specific-worker" style="display:none; min-width:100px;">
                  <option value="0">Worker 1</option>
                </select>
              </div>
              <button type="button" class="shell-btn" onclick="toggleEditorTheme()">
                <svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/></svg>
                Toggle Theme
              </button>
            </div>
            <div class="snippet-manager">
              <input type="text" id="snippet-name-input" placeholder="Snippet name" />
              <button type="button" class="shell-btn" id="snippet-save-as-btn">Save As</button>
              <span style="color:#555">Saved:</span>
              <select id="snippet-select"><option value="">— Select snippet —</option></select>
              <button type="button" class="shell-btn" id="snippet-save-btn">Save</button>
              <button type="button" class="shell-btn" id="snippet-load-btn">Load</button>
              <button type="button" class="shell-btn" id="snippet-delete-btn">Delete</button>
            </div>
          </div>

          <!-- Editor + Dashboard Side by Side -->
          <div class="editor-dashboard-row">
            <div class="editor-column">
              <div class="shell-editor-wrap">
                <div id="monaco-viewport"></div>
                <div class="editor-run-overlay" id="editor-run-overlay">
                  <div class="editor-run-spinner" aria-hidden="true"></div>
                  <div class="run-text" id="run-text">Running snippet...</div>
                </div>
              </div>
            </div>
            
            <!-- Compact Worker Dashboard Sidebar -->
            <div class="worker-dashboard" id="worker-dashboard">
              <!-- Sticky Header Section -->
              <div class="worker-dashboard-sticky">
                <div class="worker-dashboard-header">
                  <div class="worker-dashboard-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                      <line x1="8" y1="21" x2="16" y2="21"></line>
                      <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>
                    Workers
                  </div>
                  <div class="worker-controls">
                    <button type="button" class="shell-btn shell-btn-success" onclick="addWorker()" title="Add Worker">
                      <svg class="btn-icon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
                      <span>Add</span>
                    </button>
                  </div>
                </div>
                
                <!-- Compact Stats -->
                <div class="worker-stats-compact">
                  <div class="stat-mini">
                    <div class="stat-mini-value text-blue" id="stat-total-workers">1</div>
                    <div class="stat-mini-label">Total</div>
                  </div>
                  <div class="stat-mini">
                    <div class="stat-mini-value text-green" id="stat-idle-workers">1</div>
                    <div class="stat-mini-label">Idle</div>
                  </div>
                  <div class="stat-mini">
                    <div class="stat-mini-value text-yellow" id="stat-running-workers">0</div>
                    <div class="stat-mini-label">Run</div>
                  </div>
                </div>
                
                <!-- Total Governance -->
                <div class="total-gov-section">
                  <div class="total-gov-header">
                    <span class="total-gov-label">Total Gov</span>
                    <span class="total-gov-value" id="stat-total-governance">1000</span>
                  </div>
                  <div class="total-gov-bar">
                    <div class="total-gov-fill" id="total-gov-fill" style="width: 100%"></div>
                  </div>
                </div>
                
                <!-- Action Buttons -->
                <div class="worker-actions-row">
                  <button type="button" class="shell-btn shell-btn-warning" onclick="resetAllWorkers()" title="Reset All">
                    <svg class="btn-icon" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                    Reset All
                  </button>
                </div>
                
                <!-- Auto-Add Workers Toggle -->
                <label class="auto-switch-compact" title="Automatically spawn new workers when governance drops to ≤10 units">
                  <input type="checkbox" id="auto-switch-toggle" checked onchange="toggleAutoSwitch(this.checked)">
                  <span>Auto-Add Workers</span>
                </label>
              </div>
              
              <!-- Scrollable Worker Cards -->
              <div class="worker-grid-scroll">
                <div class="worker-grid" id="worker-grid">
                  <!-- Worker cards rendered dynamically -->
                </div>
              </div>
            </div>
          </div>
          <pre class="shell-error" id="error-panel"></pre>
          <div class="shell-toolbar log-actions-toolbar">
            <button type="button" class="shell-btn shell-btn-danger" onclick="clearLogs()">
              <svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 12h10l1-12"/><path d="M9 7V4h6v3"/></svg>
              Clear Logs
            </button>
            <button type="button" class="shell-btn" onclick="exportCsv()">
              <svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="M8 11l4 4 4-4"/><path d="M4 21h16"/></svg>
              Export Logs as CSV
            </button>
          </div>

          <div class="snippet-result-table-wrap">
            <table class="snippet-result-table display" id="snippet-result-table">
              <thead>
                <tr><th>Time</th><th>Worker</th><th>Level</th><th>Title</th><th>Details</th></tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Worker iframes container -->
      <div class="worker-frames" id="worker-frames"></div>

      <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
      <script src="https://cdn.datatables.net/1.13.7/js/jquery.dataTables.min.js"></script>
      <script src="https://cdn.datatables.net/buttons/2.4.2/js/dataTables.buttons.min.js"></script>
      <script src="https://cdn.datatables.net/buttons/2.4.2/js/buttons.html5.min.js"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js"></script>

      <script>
        require.config({ paths: { "vs": "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs" }});
        
        var editor;
        var errorPanel = document.getElementById("error-panel");
        var runOverlay = document.getElementById("editor-run-overlay");
        var runWatchdog = null;
        var SNIPPETS_KEY = "ns_shell_snippets";
        var RCBROWSER_URL = "${RCBROWSER_URL}";
        var MAX_WORKERS = 10;
        var GOVERNANCE_LIMIT = 1000;
        var AUTO_SWITCH_THRESHOLD = 10; // Auto-switch/add worker when governance drops to this level
        
        // Governance cost estimates for common operations
        var GOV_COSTS = {
          search: 10,
          searchPage: 10,
          load: 10,
          save: 20,
          create: 10,
          delete: 20,
          copy: 10,
          transform: 10,
          lookupFields: 5,
          submitFields: 10,
          attach: 10,
          detach: 10,
          getValue: 1,
          setValue: 1,
          getSublistValue: 1,
          setSublistValue: 1,
          log: 1,
          default: 5
        };
        
        // Worker Pool State
        var workerPool = {
          workers: [],
          roundRobinIndex: 0,
          totalExecutions: 0,
          autoSwitchEnabled: true, // Auto-add/switch workers when governance is low
          
          init: function() {
            this.addWorker();
            this.updateDashboard();
          },
          
          addWorker: function() {
            if (this.workers.length >= MAX_WORKERS) {
              addResultRow(null, 'warning', 'Worker limit reached', 'Maximum ' + MAX_WORKERS + ' workers allowed');
              return null;
            }
            
            var workerId = this.workers.length;
            var iframe = document.createElement('iframe');
            iframe.id = 'worker-frame-' + workerId;
            iframe.src = RCBROWSER_URL + '?_worker=' + workerId + '&_t=' + Date.now();
            iframe.style.display = 'none';
            document.getElementById('worker-frames').appendChild(iframe);
            
            var worker = {
              id: workerId,
              iframe: iframe,
              status: 'initializing',
              governanceUsed: 0,
              governanceRemaining: GOVERNANCE_LIMIT,
              executions: 0,
              lastExecution: null,
              errors: 0,
              ready: false
            };
            
            this.workers.push(worker);
            
            // Check if iframe is ready
            var checkReady = setInterval(function() {
              try {
                if (iframe.contentWindow && iframe.contentWindow.require) {
                  worker.status = 'idle';
                  worker.ready = true;
                  clearInterval(checkReady);
                  workerPool.updateDashboard();
                }
              } catch(e) {}
            }, 500);
            
            // Timeout for initialization
            setTimeout(function() {
              if (!worker.ready) {
                worker.status = 'idle';
                worker.ready = true;
                clearInterval(checkReady);
                workerPool.updateDashboard();
              }
            }, 5000);
            
            this.updateDashboard();
            this.updateWorkerSelect();
            return worker;
          },
          
          removeWorker: function(workerId) {
            if (this.workers.length <= 1) {
              addResultRow(null, 'warning', 'Cannot remove', 'At least one worker is required');
              return;
            }
            
            var worker = this.workers[workerId];
            if (worker && worker.iframe) {
              worker.iframe.remove();
            }
            this.workers.splice(workerId, 1);
            
            // Re-index remaining workers
            this.workers.forEach(function(w, i) {
              w.id = i;
              w.iframe.id = 'worker-frame-' + i;
            });
            
            this.updateDashboard();
            this.updateWorkerSelect();
          },
          
          resetWorker: function(workerId) {
            var worker = this.workers[workerId];
            if (!worker) return;
            
            // Remove old iframe
            var oldIframe = worker.iframe;
            
            // Create new iframe
            var iframe = document.createElement('iframe');
            iframe.id = 'worker-frame-' + workerId;
            iframe.src = RCBROWSER_URL + '?_worker=' + workerId + '&_t=' + Date.now();
            iframe.style.display = 'none';
            document.getElementById('worker-frames').appendChild(iframe);
            
            // Update worker
            worker.iframe = iframe;
            worker.status = 'initializing';
            worker.governanceUsed = 0;
            worker.governanceRemaining = GOVERNANCE_LIMIT;
            worker.ready = false;
            
            // Remove old iframe after new one starts loading
            setTimeout(function() { oldIframe.remove(); }, 100);
            
            // Check if iframe is ready
            var checkReady = setInterval(function() {
              try {
                if (iframe.contentWindow && iframe.contentWindow.require) {
                  worker.status = 'idle';
                  worker.ready = true;
                  clearInterval(checkReady);
                  workerPool.updateDashboard();
                }
              } catch(e) {}
            }, 500);
            
            setTimeout(function() {
              if (!worker.ready) {
                worker.status = 'idle';
                worker.ready = true;
                clearInterval(checkReady);
                workerPool.updateDashboard();
              }
            }, 5000);
            
            this.updateDashboard();
            addResultRow(workerId, 'info', 'Worker Reset', 'Worker ' + (workerId + 1) + ' has been reset with fresh governance');
          },
          
          resetAllWorkers: function() {
            for (var i = 0; i < this.workers.length; i++) {
              this.resetWorker(i);
            }
          },
          
          getBestWorker: function() {
            var available = this.workers.filter(function(w) {
              return w.ready && w.status !== 'exhausted' && w.governanceRemaining > 50;
            });
            
            if (available.length === 0) return null;
            
            // Return worker with most governance remaining
            available.sort(function(a, b) {
              return b.governanceRemaining - a.governanceRemaining;
            });
            
            return available[0];
          },
          
          getNextRoundRobin: function() {
            var available = this.workers.filter(function(w) {
              return w.ready && w.status !== 'exhausted' && w.governanceRemaining > 50;
            });
            
            if (available.length === 0) return null;
            
            this.roundRobinIndex = (this.roundRobinIndex + 1) % available.length;
            return available[this.roundRobinIndex];
          },
          
          estimateGovernanceCost: function(code) {
            var cost = 0;
            
            // Count various operations
            var searchMatches = (code.match(/\\.runPaged|search\\.create|search\\.load/gi) || []).length;
            var loadMatches = (code.match(/record\\.load/gi) || []).length;
            var saveMatches = (code.match(/\\.save\\s*\\(/gi) || []).length;
            var createMatches = (code.match(/record\\.create/gi) || []).length;
            var deleteMatches = (code.match(/record\\.delete/gi) || []).length;
            var lookupMatches = (code.match(/search\\.lookupFields/gi) || []).length;
            var submitMatches = (code.match(/record\\.submitFields/gi) || []).length;
            var logMatches = (code.match(/log\\.(debug|audit|error)/gi) || []).length;
            
            cost += searchMatches * GOV_COSTS.search;
            cost += loadMatches * GOV_COSTS.load;
            cost += saveMatches * GOV_COSTS.save;
            cost += createMatches * GOV_COSTS.create;
            cost += deleteMatches * GOV_COSTS.delete;
            cost += lookupMatches * GOV_COSTS.lookupFields;
            cost += submitMatches * GOV_COSTS.submitFields;
            cost += logMatches * GOV_COSTS.log;
            
            return Math.max(cost, GOV_COSTS.default);
          },
          
          consumeGovernance: function(workerId, amount) {
            var worker = this.workers[workerId];
            if (!worker) return;
            
            worker.governanceUsed += amount;
            worker.governanceRemaining = Math.max(0, GOVERNANCE_LIMIT - worker.governanceUsed);
            
            if (worker.governanceRemaining <= 0) {
              worker.status = 'exhausted';
              this.handleWorkerExhausted(workerId);
            } else if (worker.governanceRemaining <= AUTO_SWITCH_THRESHOLD) {
              this.handleLowGovernance(workerId);
            }
            
            this.updateDashboard();
          },
          
          handleLowGovernance: function(workerId) {
            var worker = this.workers[workerId];
            if (!worker || !this.autoSwitchEnabled) return;
            
            // Check if there's another worker with more governance
            var betterWorker = this.getBestWorker();
            if (betterWorker && betterWorker.id !== workerId && betterWorker.governanceRemaining > AUTO_SWITCH_THRESHOLD) {
              addResultRow(workerId, 'warning', 'Low Governance', 
                'Worker ' + (workerId + 1) + ' has only ' + worker.governanceRemaining + ' units remaining. ' +
                'Next execution will use Worker ' + (betterWorker.id + 1) + '.');
              return;
            }
            
            // No better worker available, try to add one
            if (this.workers.length < MAX_WORKERS) {
              var newWorker = this.addWorker();
              if (newWorker) {
                addResultRow(workerId, 'info', 'Auto-Added Worker', 
                  'Worker ' + (workerId + 1) + ' is low on governance (' + worker.governanceRemaining + ' units). ' +
                  'Added Worker ' + (newWorker.id + 1) + ' automatically.');
              }
            } else {
              addResultRow(workerId, 'warning', 'Governance Warning', 
                'Worker ' + (workerId + 1) + ' has only ' + worker.governanceRemaining + ' units remaining. ' +
                'Max workers reached. Consider resetting workers.');
            }
          },
          
          handleWorkerExhausted: function(workerId) {
            if (!this.autoSwitchEnabled) return;
            
            // Check if there's any worker available
            var availableWorker = this.getBestWorker();
            if (availableWorker) {
              addResultRow(workerId, 'warning', 'Worker Exhausted', 
                'Worker ' + (workerId + 1) + ' is exhausted. Switching to Worker ' + (availableWorker.id + 1) + '.');
              return;
            }
            
            // No workers available, try to add one
            if (this.workers.length < MAX_WORKERS) {
              var newWorker = this.addWorker();
              if (newWorker) {
                addResultRow(workerId, 'info', 'Auto-Added Worker', 
                  'Worker ' + (workerId + 1) + ' exhausted. Added Worker ' + (newWorker.id + 1) + ' automatically.');
              }
            } else {
              addResultRow(workerId, 'error', 'All Workers Exhausted', 
                'All workers are exhausted and max limit reached. Reset workers to continue.');
            }
          },
          
          updateWorkerSelect: function() {
            var select = document.getElementById('specific-worker');
            select.innerHTML = '';
            this.workers.forEach(function(w, i) {
              var opt = document.createElement('option');
              opt.value = i;
              opt.textContent = 'Worker ' + (i + 1) + ' (' + w.governanceRemaining + ' gov)';
              select.appendChild(opt);
            });
          },
          
          updateDashboard: function() {
            var totalWorkers = this.workers.length;
            var idleWorkers = this.workers.filter(function(w) { return w.status === 'idle' && w.governanceRemaining > 100; }).length;
            var runningWorkers = this.workers.filter(function(w) { return w.status === 'running'; }).length;
            var totalGovernance = this.workers.reduce(function(sum, w) { return sum + w.governanceRemaining; }, 0);
            var maxPossibleGov = totalWorkers * GOVERNANCE_LIMIT;
            var govPercent = maxPossibleGov > 0 ? (totalGovernance / maxPossibleGov) * 100 : 0;
            
            // Update compact stats
            document.getElementById('stat-total-workers').textContent = totalWorkers;
            document.getElementById('stat-idle-workers').textContent = idleWorkers;
            document.getElementById('stat-running-workers').textContent = runningWorkers;
            document.getElementById('stat-total-governance').textContent = totalGovernance.toLocaleString();
            
            // Update total governance bar
            var govFill = document.getElementById('total-gov-fill');
            if (govFill) govFill.style.width = govPercent + '%';
            
            // Render compact worker cards
            var grid = document.getElementById('worker-grid');
            grid.innerHTML = '';
            
            this.workers.forEach(function(worker) {
              var govPercent = (worker.governanceRemaining / GOVERNANCE_LIMIT) * 100;
              var govClass = govPercent > 50 ? 'high' : govPercent > 20 ? 'medium' : 'low';
              var cardClass = 'worker-card';
              if (worker.status === 'running') cardClass += ' worker-running';
              if (worker.status === 'exhausted' || worker.governanceRemaining <= 0) cardClass += ' worker-exhausted';
              else if (worker.governanceRemaining < 100) cardClass += ' worker-warning';
              
              var html = '<div class="' + cardClass + '" id="worker-card-' + worker.id + '">' +
                '<div class="worker-card-header">' +
                  '<div class="worker-id">' +
                    '<span class="worker-status-dot ' + worker.status + '"></span>' +
                    'W' + (worker.id + 1) +
                  '</div>' +
                  '<div class="worker-gov-mini"><strong>' + worker.governanceRemaining + '</strong>/' + GOVERNANCE_LIMIT + '</div>' +
                '</div>' +
                '<div class="worker-governance-bar">' +
                  '<div class="worker-governance-fill ' + govClass + '" style="width: ' + govPercent + '%"></div>' +
                '</div>' +
                '<div class="worker-card-actions">' +
                  '<button class="worker-action-btn" onclick="workerPool.executeOnWorker(' + worker.id + ')">Run</button>' +
                  '<button class="worker-action-btn reset" onclick="workerPool.resetWorker(' + worker.id + ')">Reset</button>' +
                  '<button class="worker-action-btn remove" onclick="workerPool.removeWorker(' + worker.id + ')">X</button>' +
                '</div>' +
              '</div>';
              
              grid.innerHTML += html;
            });
          },
          
          executeOnWorker: function(workerId, code) {
            var worker = this.workers[workerId];
            if (!worker || !worker.ready) {
              addResultRow(workerId, 'error', 'Worker unavailable', 'Worker ' + (workerId + 1) + ' is not ready');
              return;
            }
            
            if (worker.status === 'exhausted' || worker.governanceRemaining <= 0) {
              addResultRow(workerId, 'error', 'Worker exhausted', 'Worker ' + (workerId + 1) + ' has no governance remaining. Reset the worker to continue.');
              return;
            }
            
            code = code || editor.getValue();
            var estimatedCost = this.estimateGovernanceCost(code);
            
            worker.status = 'running';
            worker.executions++;
            worker.lastExecution = new Date();
            this.totalExecutions++;
            this.updateDashboard();
            
            executeCodeOnIframe(worker, code, estimatedCost);
          },
          
          broadcast: function(code) {
            var self = this;
            code = code || editor.getValue();
            
            this.workers.forEach(function(worker) {
              if (worker.ready && worker.status !== 'exhausted' && worker.governanceRemaining > 50) {
                self.executeOnWorker(worker.id, code);
              }
            });
          }
        };
        
        // Make workerPool globally accessible
        window.workerPool = workerPool;
        
        function setRunningState(isRunning, message){
          if(!runOverlay) return;
          runOverlay.classList.toggle("visible", !!isRunning);
          if (message) {
            document.getElementById('run-text').textContent = message;
          }
          if(isRunning){
            if(runWatchdog) clearTimeout(runWatchdog);
            runWatchdog = setTimeout(function(){
              setRunningState(false);
              addResultRow(null, "error", "Execution timeout", "Snippet execution timed out after 60 seconds.");
              // Mark all running workers as idle
              workerPool.workers.forEach(function(w) {
                if (w.status === 'running') w.status = 'idle';
              });
              workerPool.updateDashboard();
            }, 60000);
          } else if(runWatchdog){
            clearTimeout(runWatchdog);
            runWatchdog = null;
          }
        }

        // SNIPPET MANAGEMENT
        function getSnippets(){ try { return JSON.parse(localStorage.getItem(SNIPPETS_KEY) || "{}"); } catch(e){ return {}; } }
        function setSnippets(obj){ localStorage.setItem(SNIPPETS_KEY, JSON.stringify(obj)); }
        
        function populateSnippetSelect(selectedName){
          var sel = document.getElementById("snippet-select");
          var names = Object.keys(getSnippets()).sort();
          sel.innerHTML = '<option value="">— Select snippet —</option>';
          names.forEach(n => {
            var o = document.createElement("option");
            o.value = n; o.textContent = n;
            sel.appendChild(o);
          });
          if (selectedName && names.indexOf(selectedName) !== -1) {
            sel.value = selectedName;
          }
        }

        function findSnippetNameByCode(code){
          var snippets = getSnippets();
          var names = Object.keys(snippets);
          for (var i = 0; i < names.length; i++) {
            if (snippets[names[i]] === code) return names[i];
          }
          return "";
        }

        // LOGGING & TABLES
        function addResultRow(workerId, level, title, details){
          var ts = new Date().toLocaleTimeString();
          var workerLabel = workerId !== null && workerId !== undefined ? 'Worker ' + (workerId + 1) : '-';
          if(window.logDataTable){
            window.logDataTable.row.add([ts, workerLabel, level||"", title||"", details||""]).draw(false);
          }
        }

        function initLogTable(){
          window.logDataTable = $("#snippet-result-table").DataTable({
            dom: "flrtip", buttons: ["csv"], paging: true, pageLength: 25, autoWidth: false,
            order: [[0, 'desc']]
          });
        }

        // MONACO INIT
        require(["vs/editor/editor.main"], function(){
          var savedCode = localStorage.getItem("ns_shell_code");
          editor = monaco.editor.create(document.getElementById("monaco-viewport"), {
            value: savedCode || \`${defaultSnippet}\`,
            language: "javascript",
            theme: "vs",
            automaticLayout: true,
            minimap: { enabled: false }
          });

          editor.onDidChangeModelContent(() => {
            localStorage.setItem("ns_shell_code", editor.getValue());
          });

          var initialCode = editor.getValue();
          populateSnippetSelect(findSnippetNameByCode(initialCode));

          // Button Event Listeners
          document.getElementById("snippet-save-as-btn").onclick = function(){
            var nameInput = document.getElementById("snippet-name-input");
            var name = nameInput.value.trim();
            if(!name) return alert("Enter a name for Save As");
            var snippets = getSnippets();
            snippets[name] = editor.getValue();
            setSnippets(snippets);
            populateSnippetSelect(name);
            nameInput.value = "";
          };
          
          document.getElementById("snippet-save-btn").onclick = function(){
            var selectedName = document.getElementById("snippet-select").value;
            if(!selectedName) return alert("Select a snippet to save");
            var snippets = getSnippets();
            snippets[selectedName] = editor.getValue();
            setSnippets(snippets);
            populateSnippetSelect(selectedName);
            document.getElementById("snippet-name-input").value = "";
          };

          document.getElementById("snippet-load-btn").onclick = function(){
            var name = document.getElementById("snippet-select").value;
            if(name){
              editor.setValue(getSnippets()[name]);
              document.getElementById("snippet-select").value = name;
              document.getElementById("snippet-name-input").value = "";
            }
          };

          document.getElementById("snippet-delete-btn").onclick = function(){
            var name = document.getElementById("snippet-select").value;
            if(name && confirm("Delete " + name + "?")){
              var s = getSnippets(); delete s[name]; setSnippets(s);
              populateSnippetSelect();
            }
          };
          
          // Exec mode change handler
          document.getElementById("exec-mode").onchange = function() {
            var mode = this.value;
            document.getElementById("specific-worker").style.display = mode === 'specific' ? 'inline-block' : 'none';
          };
          
          // Initialize worker pool
          workerPool.init();
        });

        // EXECUTION BRIDGE - Execute on specific worker iframe
        function executeCodeOnIframe(worker, userCode, estimatedCost) {
          var iframe = worker.iframe;
          setRunningState(true, 'Running on Worker ' + (worker.id + 1) + '...');
          
          // Inject custom log handler and governance tracking into the iframe
          var transposed = userCode
            .replace(/\\bdefine\\s*\\(/g, "require(")
            .replace(/log\\.(debug|audit|error)\\s*\\(/g, "__snippetLog('$1', ");
          
          // Inject governance tracking calls for common operations (only static module calls)
          transposed = transposed
            .replace(/record\\.load\\s*\\(/g, "(__trackGov('load'), record.load)(")
            .replace(/record\\.create\\s*\\(/g, "(__trackGov('create'), record.create)(")
            .replace(/record\\.delete\\s*\\(/g, "(__trackGov('delete'), record.delete)(")
            .replace(/record\\.copy\\s*\\(/g, "(__trackGov('copy'), record.copy)(")
            .replace(/record\\.submitFields\\s*\\(/g, "(__trackGov('submitFields'), record.submitFields)(")
            .replace(/search\\.create\\s*\\(/g, "(__trackGov('search'), search.create)(")
            .replace(/search\\.load\\s*\\(/g, "(__trackGov('search'), search.load)(")
            .replace(/search\\.lookupFields\\s*\\(/g, "(__trackGov('lookupFields'), search.lookupFields)(");

          var wrapper = \`(async function(){
            var __workerId = \${worker.id};
            var __govUsed = 0;
            var __govCosts = {
              search: 10, searchPage: 10, load: 10, save: 20, create: 10, 
              delete: 20, copy: 10, submitFields: 10, lookupFields: 5, log: 1
            };
            
            window.__trackGov = function(op) {
              var cost = __govCosts[op] || 5;
              __govUsed += cost;
              parent.postMessage({ type:'govConsumed', workerId: __workerId, amount: cost, op: op }, '*');
              return false; // Always return false so the || continues to the actual call
            };
            
            window.__snippetLog = function(lvl, a, b){
              __govUsed++;
              parent.postMessage({ type:'govConsumed', workerId: __workerId, amount: 1, op: 'log' }, '*');
              var t = b !== undefined ? a : (a && a.title ? a.title : a);
              var d = b !== undefined ? b : (a && a.details ? a.details : '');
              parent.postMessage({ type:'snippetLogRow', workerId: __workerId, level:lvl, title:String(t), details:typeof d === 'object' ? JSON.stringify(d) : String(d) }, '*');
            };
            
            // Helper to report governance for N/runtime if available
            window.__reportRuntimeGov = function(runtime) {
              if (runtime && runtime.getCurrentScript) {
                try {
                  var script = runtime.getCurrentScript();
                  if (script && script.getRemainingUsage) {
                    var remaining = script.getRemainingUsage();
                    parent.postMessage({ type:'runtimeGov', workerId: __workerId, remaining: remaining }, '*');
                  }
                } catch(e) {}
              }
            };
            
            try {
              var res = await (new Function(\\\`\${transposed.replace(/\\\`/g, "\\\\\\\\\\\`")}\\\`))();
              if(res !== undefined) parent.postMessage({ type:'snippetResult', workerId: __workerId, result:res, govUsed: __govUsed }, '*');
            } catch(e) {
              parent.postMessage({ type:'snippetError', workerId: __workerId, error:e.message, stack:e.stack }, '*');
            } finally {
              parent.postMessage({ type:'snippetDone', workerId: __workerId, govUsed: __govUsed }, '*');
            }
          })()\`;

          try{
            if(!iframe || !iframe.contentWindow || !iframe.contentWindow.eval){
              worker.status = 'idle';
              worker.errors++;
              workerPool.updateDashboard();
              setRunningState(false);
              addResultRow(worker.id, "error", "Bridge unavailable", "Worker " + (worker.id + 1) + " iframe is not ready.");
              return;
            }
            iframe.contentWindow.eval(wrapper);
            
            // Apply base estimated cost upfront (will be adjusted by real tracking)
            workerPool.consumeGovernance(worker.id, Math.min(estimatedCost, 5));
          } catch (e) {
            worker.status = 'idle';
            worker.errors++;
            workerPool.updateDashboard();
            setRunningState(false);
            addResultRow(worker.id, "error", "Execution failed", e && e.message ? e.message : String(e));
          }
        }

        function runCode() {
          var mode = document.getElementById('exec-mode').value;
          var userCode = editor.getValue();
          
          if (mode === 'broadcast') {
            workerPool.broadcast(userCode);
          } else if (mode === 'specific') {
            var workerId = parseInt(document.getElementById('specific-worker').value, 10);
            workerPool.executeOnWorker(workerId, userCode);
          } else if (mode === 'round-robin') {
            var worker = workerPool.getNextRoundRobin();
            if (worker) {
              workerPool.executeOnWorker(worker.id, userCode);
            } else {
              addResultRow(null, 'error', 'No workers available', 'All workers are exhausted. Reset workers to continue.');
            }
          } else {
            // Auto mode - pick best available worker
            var worker = workerPool.getBestWorker();
            if (worker) {
              workerPool.executeOnWorker(worker.id, userCode);
            } else {
              addResultRow(null, 'error', 'No workers available', 'All workers are exhausted. Reset workers to continue.');
            }
          }
        }

        window.runCode = runCode;
        window.addWorker = function() { workerPool.addWorker(); };
        window.resetAllWorkers = function() { workerPool.resetAllWorkers(); };
        window.toggleAutoSwitch = function(enabled) { 
          workerPool.autoSwitchEnabled = enabled; 
          addResultRow(null, 'info', 'Auto-Add Workers ' + (enabled ? 'Enabled' : 'Disabled'), 
            enabled ? 'New workers will be automatically spawned when governance drops to ≤' + AUTO_SWITCH_THRESHOLD + ' units' : 'Manual worker management only');
        };
        window.clearLogs = () => window.logDataTable.clear().draw();
        window.toggleEditorTheme = () => {
          document.documentElement.classList.toggle('theme-dark');
          localStorage.setItem('ns_shell_theme', document.documentElement.classList.contains('theme-dark') ? 'dark' : 'light');
        };
        window.exportCsv = () => window.logDataTable.button(0).trigger();
        
        // Restore saved theme preference
        (function() {
          var savedTheme = localStorage.getItem('ns_shell_theme');
          if (savedTheme === 'dark') {
            document.documentElement.classList.add('theme-dark');
          }
        })();

        window.addEventListener("message", function(ev){
          var d = ev.data;
          if(!d || !d.type) return;
          
          var workerId = d.workerId !== undefined ? d.workerId : null;
          
          if(d.type === 'snippetLogRow') addResultRow(workerId, d.level, d.title, d.details);
          
          if(d.type === 'govConsumed' && workerId !== null) {
            workerPool.consumeGovernance(workerId, d.amount);
          }
          
          // Real governance from N/runtime if available
          if(d.type === 'runtimeGov' && workerId !== null) {
            var worker = workerPool.workers[workerId];
            if (worker && d.remaining !== undefined) {
              // Sync with actual runtime governance
              worker.governanceRemaining = d.remaining;
              worker.governanceUsed = GOVERNANCE_LIMIT - d.remaining;
              if (worker.governanceRemaining <= 0) {
                worker.status = 'exhausted';
                workerPool.handleWorkerExhausted(workerId);
              } else if (worker.governanceRemaining <= AUTO_SWITCH_THRESHOLD) {
                workerPool.handleLowGovernance(workerId);
              }
              workerPool.updateDashboard();
            }
          }
          
          if(d.type === 'snippetResult') {
            addResultRow(workerId, 'result', 'Success', typeof d.result === 'object' ? JSON.stringify(d.result) : String(d.result));
            if (workerId !== null) {
              var worker = workerPool.workers[workerId];
              if (worker) {
                worker.status = worker.governanceRemaining > 0 ? 'idle' : 'exhausted';
                workerPool.updateDashboard();
              }
            }
            // Check if all workers are done
            var anyRunning = workerPool.workers.some(function(w) { return w.status === 'running'; });
            if (!anyRunning) setRunningState(false);
          }
          
          if(d.type === 'snippetError') {
            addResultRow(workerId, 'error', d.error, d.stack);
            document.getElementById('error-panel').textContent = d.stack;
            document.getElementById('error-panel').classList.add('visible');
            if (workerId !== null) {
              var worker = workerPool.workers[workerId];
              if (worker) {
                worker.status = worker.governanceRemaining > 0 ? 'idle' : 'exhausted';
                worker.errors++;
                workerPool.updateDashboard();
              }
            }
            var anyRunning = workerPool.workers.some(function(w) { return w.status === 'running'; });
            if (!anyRunning) setRunningState(false);
          }
          
          if(d.type === 'snippetDone') {
            if (workerId !== null) {
              var worker = workerPool.workers[workerId];
              if (worker) {
                worker.status = worker.governanceRemaining > 0 ? 'idle' : 'exhausted';
                workerPool.updateDashboard();
              }
            }
            var anyRunning = workerPool.workers.some(function(w) { return w.status === 'running'; });
            if (!anyRunning) setRunningState(false);
          }
        });

        window.addEventListener('resize', () => {
            if(editor) editor.layout();
            if(window.logDataTable) window.logDataTable.columns.adjust();
            syncDashboardHeight();
        });
        
        // Sync dashboard height with editor height
        function syncDashboardHeight() {
          var editorWrap = document.querySelector('.shell-editor-wrap');
          var dashboard = document.getElementById('worker-dashboard');
          if (editorWrap && dashboard) {
            dashboard.style.height = editorWrap.offsetHeight + 'px';
          }
        }
        
        // Watch for editor resize (user dragging the resize handle)
        var editorResizeObserver = new ResizeObserver(function(entries) {
          syncDashboardHeight();
          if(editor) editor.layout();
        });
        
        // Initialize observer after DOM is ready
        setTimeout(function() {
          var editorWrap = document.querySelector('.shell-editor-wrap');
          if (editorWrap) {
            editorResizeObserver.observe(editorWrap);
            syncDashboardHeight();
          }
        }, 100);

        initLogTable();
      </script>
    `;
  }

  var onRequest = function (context) {
    if (context.request.method === "POST") {
      redirect.redirect({
        url: url.resolveScript({
          scriptId: runtime.getCurrentScript().id,
          deploymentId: runtime.getCurrentScript().deploymentId,
        }),
      });
      return;
    }
    var form = serverWidget.createForm({ title: "SuiteScript Shell" });
    form.addField({
      id: "custpage_shell_html",
      type: serverWidget.FieldType.INLINEHTML,
      label: " ",
    }).defaultValue = getInlineHtml();
    context.response.writePage(form);
  };

  return { onRequest: onRequest };
});
