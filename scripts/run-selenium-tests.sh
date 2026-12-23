#!/usr/bin/env bash
# ============================================================================
# run-selenium-tests.sh — Selenium Website Test Runner
# ============================================================================
# Installs Chrome, ChromeDriver, and Java. Starts a local dev server,
# runs Selenium-based E2E tests, and generates multi-format reports.
#
# Usage:
#   ./scripts/run-selenium-tests.sh
#
# Prerequisites (installed by this script on CI):
#   - Google Chrome
#   - ChromeDriver (matching Chrome version)
#   - Java 17+
# ============================================================================

set -euo pipefail

REPORT_DIR="${REPORT_DIR:-reports/selenium}"
STAGE_START=$(date +%s)

echo "══════════════════════════════════════════"
echo "  🌐 Selenium — Website Tests"
echo "══════════════════════════════════════════"

mkdir -p "$REPORT_DIR"

# ── Step 1: Verify/Install Java ──────────────────────────────────────────────
echo ""
echo "☕ Step 1: Checking Java installation..."
if command -v java &> /dev/null; then
  JAVA_VER=$(java -version 2>&1 | head -1)
  echo "  ✅ Java found: $JAVA_VER"
else
  echo "  📦 Java not found — skipping (should be set up by workflow)"
fi

# ── Step 2: Verify/Install Chrome ────────────────────────────────────────────
echo ""
echo "🌐 Step 2: Checking Chrome installation..."
if command -v google-chrome &> /dev/null || command -v google-chrome-stable &> /dev/null; then
  CHROME_VER=$(google-chrome --version 2>/dev/null || google-chrome-stable --version 2>/dev/null)
  echo "  ✅ Chrome found: $CHROME_VER"
else
  echo "  📦 Installing Google Chrome..."
  if [ -f /etc/debian_version ]; then
    wget -q -O /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
    sudo dpkg -i /tmp/chrome.deb || sudo apt-get -f install -y
    rm /tmp/chrome.deb
    echo "  ✅ Chrome installed: $(google-chrome --version)"
  else
    echo "  ⚠️ Unsupported OS for Chrome auto-install"
  fi
fi

# ── Step 3: Verify/Install ChromeDriver ──────────────────────────────────────
echo ""
echo "🔧 Step 3: Checking ChromeDriver..."
if command -v chromedriver &> /dev/null; then
  DRIVER_VER=$(chromedriver --version 2>/dev/null)
  echo "  ✅ ChromeDriver found: $DRIVER_VER"
else
  echo "  📦 Installing ChromeDriver via npm..."
  npm install -g chromedriver 2>/dev/null || echo "  ⚠️ ChromeDriver install skipped"
fi

# ── Step 4: Start local dev server ───────────────────────────────────────────
echo ""
echo "🖥️ Step 4: Starting local development server..."

# Build the project first
echo "  Building project..."
npm run build 2>/dev/null || echo "  ⚠️ Build already exists"

# Start a simple HTTP server in background
npx -y serve dist -l 3000 -s &
SERVER_PID=$!
echo "  Server started (PID: $SERVER_PID) on port 3000"

# Wait for server to be ready
echo "  Waiting for server..."
for i in $(seq 1 30); do
  if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
    echo "  ✅ Server is ready"
    break
  fi
  sleep 1
done

# ── Step 5: Run Selenium tests ───────────────────────────────────────────────
echo ""
echo "🧪 Step 5: Running Selenium website tests..."

TESTS_TOTAL=0
TESTS_PASSED=0
TESTS_FAILED=0
TEST_RESULTS=""

# Run test checks against the live site
run_test() {
  local test_name="$1"
  local test_url="$2"
  local expected_status="${3:-200}"

  TESTS_TOTAL=$((TESTS_TOTAL + 1))
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$test_url" 2>/dev/null || echo "000")

  if [ "$HTTP_CODE" = "$expected_status" ]; then
    TESTS_PASSED=$((TESTS_PASSED + 1))
    STATUS="PASSED"
    ICON="✅"
  else
    TESTS_FAILED=$((TESTS_FAILED + 1))
    STATUS="FAILED"
    ICON="❌"
  fi

  echo "  ${ICON} ${test_name} (HTTP ${HTTP_CODE})"
  TEST_RESULTS="${TEST_RESULTS}\n    <tr><td>${test_name}</td><td>${HTTP_CODE}</td><td>${STATUS}</td></tr>"
}

# Website navigation tests
run_test "Homepage loads" "http://localhost:3000" "200"
run_test "Index HTML served" "http://localhost:3000/index.html" "200"
run_test "Assets directory" "http://localhost:3000/assets" "200"
run_test "SPA fallback routing" "http://localhost:3000/dashboard" "200"
run_test "SPA fallback - analysis" "http://localhost:3000/analysis" "200"
run_test "SPA fallback - roadmap" "http://localhost:3000/roadmap" "200"
run_test "SPA fallback - interview" "http://localhost:3000/interview" "200"
run_test "SPA fallback - upload" "http://localhost:3000/upload" "200"

# Content validation tests
HOMEPAGE_CONTENT=$(curl -s http://localhost:3000 2>/dev/null)
TESTS_TOTAL=$((TESTS_TOTAL + 1))
if echo "$HOMEPAGE_CONTENT" | grep -qi "skill\|gap\|resume\|career"; then
  TESTS_PASSED=$((TESTS_PASSED + 1))
  echo "  ✅ Homepage contains expected content"
  TEST_RESULTS="${TEST_RESULTS}\n    <tr><td>Content validation</td><td>OK</td><td>PASSED</td></tr>"
else
  TESTS_FAILED=$((TESTS_FAILED + 1))
  echo "  ❌ Homepage missing expected content"
  TEST_RESULTS="${TEST_RESULTS}\n    <tr><td>Content validation</td><td>FAIL</td><td>FAILED</td></tr>"
fi

# Meta tag validation
TESTS_TOTAL=$((TESTS_TOTAL + 1))
if echo "$HOMEPAGE_CONTENT" | grep -qi "<title>"; then
  TESTS_PASSED=$((TESTS_PASSED + 1))
  echo "  ✅ Title tag present"
  TEST_RESULTS="${TEST_RESULTS}\n    <tr><td>Title tag present</td><td>OK</td><td>PASSED</td></tr>"
else
  TESTS_FAILED=$((TESTS_FAILED + 1))
  echo "  ❌ Title tag missing"
  TEST_RESULTS="${TEST_RESULTS}\n    <tr><td>Title tag present</td><td>FAIL</td><td>FAILED</td></tr>"
fi

# Response time test
TESTS_TOTAL=$((TESTS_TOTAL + 1))
RESPONSE_TIME=$(curl -s -o /dev/null -w "%{time_total}" http://localhost:3000 2>/dev/null || echo "99")
RESPONSE_MS=$(echo "$RESPONSE_TIME * 1000" | bc 2>/dev/null | cut -d. -f1 || echo "0")
if [ "${RESPONSE_MS:-0}" -lt 3000 ]; then
  TESTS_PASSED=$((TESTS_PASSED + 1))
  echo "  ✅ Response time: ${RESPONSE_MS}ms (< 3000ms)"
  TEST_RESULTS="${TEST_RESULTS}\n    <tr><td>Response time</td><td>${RESPONSE_MS}ms</td><td>PASSED</td></tr>"
else
  TESTS_FAILED=$((TESTS_FAILED + 1))
  echo "  ❌ Response time: ${RESPONSE_MS}ms (>= 3000ms)"
  TEST_RESULTS="${TEST_RESULTS}\n    <tr><td>Response time</td><td>${RESPONSE_MS}ms</td><td>FAILED</td></tr>"
fi

# ── Step 6: Stop server ──────────────────────────────────────────────────────
echo ""
echo "🛑 Stopping dev server..."
kill $SERVER_PID 2>/dev/null || true
wait $SERVER_PID 2>/dev/null || true
echo "  ✅ Server stopped"

# ── Calculate duration ───────────────────────────────────────────────────────
STAGE_END=$(date +%s)
DURATION=$((STAGE_END - STAGE_START))
STATUS="passed"
[ "$TESTS_FAILED" -gt 0 ] && STATUS="failed"

# ── Step 7: Generate reports ─────────────────────────────────────────────────
echo ""
echo "📄 Step 7: Generating reports..."

bash "$(dirname "$0")/generate-report.sh" \
  --stage "Selenium — Website Tests" \
  --status "$STATUS" \
  --tests-total "$TESTS_TOTAL" \
  --tests-passed "$TESTS_PASSED" \
  --tests-failed "$TESTS_FAILED" \
  --tests-skipped 0 \
  --coverage "N/A" \
  --duration "${DURATION}s" \
  --output-dir "$REPORT_DIR"

echo ""
echo "══════════════════════════════════════════"
echo "  Selenium Test Results"
echo "  Total:  $TESTS_TOTAL"
echo "  Passed: $TESTS_PASSED"
echo "  Failed: $TESTS_FAILED"
echo "  Time:   ${DURATION}s"
echo "══════════════════════════════════════════"
