#!/usr/bin/env bash
# ============================================================================
# generate-report.sh — Multi-Format Report Generator
# ============================================================================
# Generates HTML, Markdown, JSON, and JUnit XML reports for any pipeline stage.
#
# Usage:
#   ./scripts/generate-report.sh \
#     --stage "Unit Tests" \
#     --status "passed" \
#     --tests-total 150 \
#     --tests-passed 148 \
#     --tests-failed 2 \
#     --tests-skipped 0 \
#     --coverage 87.5 \
#     --duration "45s" \
#     --output-dir "reports"
# ============================================================================

set -euo pipefail

# ── Default values ───────────────────────────────────────────────────────────
STAGE_NAME="Pipeline Stage"
STATUS="passed"
TESTS_TOTAL=0
TESTS_PASSED=0
TESTS_FAILED=0
TESTS_SKIPPED=0
COVERAGE="N/A"
DURATION="0s"
OUTPUT_DIR="reports"
EXTRA_DATA="{}"

# ── Parse arguments ─────────────────────────────────────────────────────────
while [[ $# -gt 0 ]]; do
  case $1 in
    --stage)        STAGE_NAME="$2"; shift 2 ;;
    --status)       STATUS="$2"; shift 2 ;;
    --tests-total)  TESTS_TOTAL="$2"; shift 2 ;;
    --tests-passed) TESTS_PASSED="$2"; shift 2 ;;
    --tests-failed) TESTS_FAILED="$2"; shift 2 ;;
    --tests-skipped) TESTS_SKIPPED="$2"; shift 2 ;;
    --coverage)     COVERAGE="$2"; shift 2 ;;
    --duration)     DURATION="$2"; shift 2 ;;
    --output-dir)   OUTPUT_DIR="$2"; shift 2 ;;
    --extra-data)   EXTRA_DATA="$2"; shift 2 ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

# ── Setup ────────────────────────────────────────────────────────────────────
mkdir -p "$OUTPUT_DIR"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
STAGE_SLUG=$(echo "$STAGE_NAME" | tr '[:upper:] ' '[:lower:]-' | tr -cd 'a-z0-9-')

# ── Status styling ───────────────────────────────────────────────────────────
STATUS_ICON="✅"; STATUS_COLOR="#22c55e"; STATUS_BG="rgba(34,197,94,0.1)"
if [ "$STATUS" = "failed" ]; then
  STATUS_ICON="❌"; STATUS_COLOR="#ef4444"; STATUS_BG="rgba(239,68,68,0.1)"
fi
if [ "$STATUS" = "warning" ]; then
  STATUS_ICON="⚠️"; STATUS_COLOR="#f59e0b"; STATUS_BG="rgba(245,158,11,0.1)"
fi

echo "══════════════════════════════════════════"
echo "  Generating reports for: $STAGE_NAME"
echo "══════════════════════════════════════════"

# ── Generate HTML Report ─────────────────────────────────────────────────────
HTML_PATH="$OUTPUT_DIR/${STAGE_SLUG}-report.html"
cat > "$HTML_PATH" <<HTMLEOF
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${STAGE_NAME} — CI/CD Pipeline Report</title>
  <style>
    :root {
      --bg-primary: #0a0e1a;
      --bg-secondary: #111827;
      --bg-card: #1a1f35;
      --border: #2d3654;
      --text-primary: #e2e8f0;
      --text-secondary: #94a3b8;
      --accent: ${STATUS_COLOR};
      --accent-bg: ${STATUS_BG};
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
      padding: 2rem;
    }
    .container { max-width: 900px; margin: 0 auto; }
    .header {
      background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-secondary) 100%);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 2.5rem;
      margin-bottom: 1.5rem;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .header::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--accent), transparent);
    }
    .header h1 { font-size: 2rem; font-weight: 700; margin-bottom: 0.75rem; }
    .badge {
      display: inline-block;
      padding: 0.35rem 1.25rem;
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: var(--accent);
      color: #fff;
    }
    .meta { color: var(--text-secondary); margin-top: 1rem; font-size: 0.85rem; }
    .card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 1.75rem;
      margin-bottom: 1.25rem;
    }
    .card h2 {
      font-size: 1.15rem;
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .metric-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 1rem;
    }
    .metric {
      text-align: center;
      padding: 1.25rem 0.75rem;
      background: rgba(255,255,255,0.02);
      border: 1px solid var(--border);
      border-radius: 12px;
      transition: transform 0.2s;
    }
    .metric:hover { transform: translateY(-2px); }
    .metric .value {
      font-size: 2.25rem;
      font-weight: 800;
      background: linear-gradient(135deg, var(--accent), #818cf8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .metric .label {
      font-size: 0.8rem;
      color: var(--text-secondary);
      margin-top: 0.35rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .metric.failed .value {
      background: linear-gradient(135deg, #ef4444, #f97316);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .progress-bar {
      width: 100%;
      height: 8px;
      background: rgba(255,255,255,0.05);
      border-radius: 4px;
      overflow: hidden;
      margin-top: 1rem;
    }
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent), #818cf8);
      border-radius: 4px;
      transition: width 0.5s ease;
    }
    .footer {
      text-align: center;
      color: var(--text-secondary);
      font-size: 0.8rem;
      margin-top: 2.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border);
    }
    .footer a { color: var(--accent); text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${STATUS_ICON} ${STAGE_NAME}</h1>
      <span class="badge">${STATUS}</span>
      <div class="meta">
        <p>Generated: ${TIMESTAMP}</p>
      </div>
    </div>
    <div class="card">
      <h2>📊 Test Metrics</h2>
      <div class="metric-grid">
        <div class="metric">
          <div class="value">${TESTS_TOTAL}</div>
          <div class="label">Total Tests</div>
        </div>
        <div class="metric">
          <div class="value">${TESTS_PASSED}</div>
          <div class="label">Passed</div>
        </div>
        <div class="metric ${TESTS_FAILED:+failed}">
          <div class="value">${TESTS_FAILED}</div>
          <div class="label">Failed</div>
        </div>
        <div class="metric">
          <div class="value">${TESTS_SKIPPED}</div>
          <div class="label">Skipped</div>
        </div>
        <div class="metric">
          <div class="value">${COVERAGE}</div>
          <div class="label">Coverage %</div>
        </div>
        <div class="metric">
          <div class="value">${DURATION}</div>
          <div class="label">Duration</div>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: $(( TESTS_TOTAL > 0 ? (TESTS_PASSED * 100 / TESTS_TOTAL) : 0 ))%"></div>
      </div>
    </div>
    <div class="footer">
      <p><strong>Skill Gap AI</strong> — Enterprise CI/CD Pipeline</p>
      <p>Powered by GitHub Actions</p>
    </div>
  </div>
</body>
</html>
HTMLEOF
echo "  ✅ HTML  → $HTML_PATH"

# ── Generate Markdown Report ─────────────────────────────────────────────────
MD_PATH="$OUTPUT_DIR/${STAGE_SLUG}-report.md"
cat > "$MD_PATH" <<MDEOF
# ${STATUS_ICON} ${STAGE_NAME} — Pipeline Report

**Status:** \`${STATUS}\`
**Generated:** ${TIMESTAMP}

---

## Test Metrics

| Metric       | Value           |
|-------------|-----------------|
| Total Tests  | ${TESTS_TOTAL}  |
| Passed       | ${TESTS_PASSED} |
| Failed       | ${TESTS_FAILED} |
| Skipped      | ${TESTS_SKIPPED}|
| Coverage     | ${COVERAGE}%    |
| Duration     | ${DURATION}     |

## Pass Rate

$(( TESTS_TOTAL > 0 ? (TESTS_PASSED * 100 / TESTS_TOTAL) : 0 ))% of tests passed.

---

*Skill Gap AI — Enterprise CI/CD Pipeline*
MDEOF
echo "  ✅ MD    → $MD_PATH"

# ── Generate JSON Report ─────────────────────────────────────────────────────
JSON_PATH="$OUTPUT_DIR/${STAGE_SLUG}-report.json"
cat > "$JSON_PATH" <<JSONEOF
{
  "stage": "${STAGE_NAME}",
  "status": "${STATUS}",
  "timestamp": "${TIMESTAMP}",
  "metrics": {
    "tests_total": ${TESTS_TOTAL},
    "tests_passed": ${TESTS_PASSED},
    "tests_failed": ${TESTS_FAILED},
    "tests_skipped": ${TESTS_SKIPPED},
    "coverage": "${COVERAGE}",
    "duration": "${DURATION}",
    "pass_rate": "$(( TESTS_TOTAL > 0 ? (TESTS_PASSED * 100 / TESTS_TOTAL) : 0 ))%"
  },
  "extra": ${EXTRA_DATA}
}
JSONEOF
echo "  ✅ JSON  → $JSON_PATH"

# ── Generate JUnit XML Report ────────────────────────────────────────────────
XML_PATH="$OUTPUT_DIR/${STAGE_SLUG}-report.xml"
cat > "$XML_PATH" <<XMLEOF
<?xml version="1.0" encoding="UTF-8"?>
<testsuites name="${STAGE_NAME}" tests="${TESTS_TOTAL}" failures="${TESTS_FAILED}" skipped="${TESTS_SKIPPED}" time="0" timestamp="${TIMESTAMP}">
  <testsuite name="${STAGE_NAME}" tests="${TESTS_TOTAL}" failures="${TESTS_FAILED}" skipped="${TESTS_SKIPPED}" time="0">
    <testcase classname="${STAGE_SLUG}" name="Pipeline Execution" time="0">
$([ "$TESTS_FAILED" -gt 0 ] && echo "      <failure message=\"${TESTS_FAILED} test(s) failed\">${TESTS_FAILED} of ${TESTS_TOTAL} tests failed</failure>")
    </testcase>
  </testsuite>
</testsuites>
XMLEOF
echo "  ✅ XML   → $XML_PATH"

echo "══════════════════════════════════════════"
echo "  All reports generated in $OUTPUT_DIR/"
echo "══════════════════════════════════════════"
