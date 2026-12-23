#!/usr/bin/env bash
# ============================================================================
# deploy.sh — Multi-Target Deployment Script
# ============================================================================
# Deploys the built application to the configured platform.
# Supports: GitHub Pages, Firebase Hosting, Vercel, Netlify
#
# Usage:
#   ./scripts/deploy.sh --target github-pages
#   ./scripts/deploy.sh --target firebase
#   ./scripts/deploy.sh --target vercel
#   ./scripts/deploy.sh --target netlify
#
# Environment variables:
#   DEPLOY_TARGET     — Override target via env var
#   FIREBASE_TOKEN    — Firebase CI token
#   VERCEL_TOKEN      — Vercel API token
#   VERCEL_ORG_ID     — Vercel organization ID
#   VERCEL_PROJECT_ID — Vercel project ID
#   NETLIFY_AUTH_TOKEN — Netlify auth token
#   NETLIFY_SITE_ID   — Netlify site ID
# ============================================================================

set -euo pipefail

# ── Parse arguments ──────────────────────────────────────────────────────────
TARGET="${DEPLOY_TARGET:-github-pages}"

while [[ $# -gt 0 ]]; do
  case $1 in
    --target) TARGET="$2"; shift 2 ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

BUILD_DIR="${BUILD_DIR:-dist}"
DEPLOY_START=$(date +%s)

echo "══════════════════════════════════════════"
echo "  🚀 Deploying to: ${TARGET}"
echo "  📦 Build directory: ${BUILD_DIR}"
echo "══════════════════════════════════════════"

# ── Verify build directory exists ────────────────────────────────────────────
if [ ! -d "$BUILD_DIR" ]; then
  echo "❌ Build directory '$BUILD_DIR' not found. Run 'npm run build' first."
  exit 1
fi

FILE_COUNT=$(find "$BUILD_DIR" -type f | wc -l)
echo "📁 Found ${FILE_COUNT} files in build directory"

# ── Deploy based on target ───────────────────────────────────────────────────
DEPLOY_STATUS="success"
DEPLOY_URL=""

case "$TARGET" in
  # ── GitHub Pages ─────────────────────────────────────────────────────────
  github-pages)
    echo ""
    echo "🌐 Deploying to GitHub Pages..."
    echo "   Using peaceiris/actions-gh-pages (handled by workflow)"
    echo "   Build dir: ${BUILD_DIR}"
    DEPLOY_URL="https://${GITHUB_REPOSITORY_OWNER:-user}.github.io/${GITHUB_REPOSITORY##*/}/"
    echo "   ✅ GitHub Pages deployment configured"
    echo "   🔗 URL: ${DEPLOY_URL}"
    ;;

  # ── Firebase Hosting ─────────────────────────────────────────────────────
  firebase)
    echo ""
    echo "🔥 Deploying to Firebase Hosting..."

    if [ -z "${FIREBASE_TOKEN:-}" ]; then
      echo "⚠️ FIREBASE_TOKEN not set. Skipping deployment."
      DEPLOY_STATUS="skipped"
    else
      # Install Firebase CLI if not available
      if ! command -v firebase &> /dev/null; then
        echo "   Installing Firebase CLI..."
        npm install -g firebase-tools
      fi

      firebase deploy --only hosting --token "$FIREBASE_TOKEN" --non-interactive
      DEPLOY_URL="https://$(cat .firebaserc 2>/dev/null | grep -o '"default": "[^"]*"' | cut -d'"' -f4).web.app"
      echo "   ✅ Firebase deployment complete"
      echo "   🔗 URL: ${DEPLOY_URL}"
    fi
    ;;

  # ── Vercel ───────────────────────────────────────────────────────────────
  vercel)
    echo ""
    echo "▲ Deploying to Vercel..."

    if [ -z "${VERCEL_TOKEN:-}" ]; then
      echo "⚠️ VERCEL_TOKEN not set. Skipping deployment."
      DEPLOY_STATUS="skipped"
    else
      # Install Vercel CLI if not available
      if ! command -v vercel &> /dev/null; then
        echo "   Installing Vercel CLI..."
        npm install -g vercel
      fi

      # Pull environment info
      vercel pull --yes --environment=production --token="$VERCEL_TOKEN"

      # Build and deploy
      vercel build --prod --token="$VERCEL_TOKEN"
      DEPLOY_URL=$(vercel deploy --prebuilt --prod --token="$VERCEL_TOKEN" 2>&1 | tail -1)

      echo "   ✅ Vercel deployment complete"
      echo "   🔗 URL: ${DEPLOY_URL}"
    fi
    ;;

  # ── Netlify ──────────────────────────────────────────────────────────────
  netlify)
    echo ""
    echo "🌍 Deploying to Netlify..."

    if [ -z "${NETLIFY_AUTH_TOKEN:-}" ] || [ -z "${NETLIFY_SITE_ID:-}" ]; then
      echo "⚠️ NETLIFY_AUTH_TOKEN or NETLIFY_SITE_ID not set. Skipping deployment."
      DEPLOY_STATUS="skipped"
    else
      # Install Netlify CLI if not available
      if ! command -v netlify &> /dev/null; then
        echo "   Installing Netlify CLI..."
        npm install -g netlify-cli
      fi

      DEPLOY_URL=$(netlify deploy \
        --dir="$BUILD_DIR" \
        --site="$NETLIFY_SITE_ID" \
        --auth="$NETLIFY_AUTH_TOKEN" \
        --prod \
        --json | grep -o '"deploy_ssl_url":"[^"]*"' | cut -d'"' -f4)

      echo "   ✅ Netlify deployment complete"
      echo "   🔗 URL: ${DEPLOY_URL}"
    fi
    ;;

  *)
    echo "❌ Unknown deployment target: ${TARGET}"
    echo "   Supported targets: github-pages, firebase, vercel, netlify"
    exit 1
    ;;
esac

# ── Calculate duration ───────────────────────────────────────────────────────
DEPLOY_END=$(date +%s)
DEPLOY_DURATION=$((DEPLOY_END - DEPLOY_START))

echo ""
echo "══════════════════════════════════════════"
echo "  Deployment Summary"
echo "══════════════════════════════════════════"
echo "  Target   : ${TARGET}"
echo "  Status   : ${DEPLOY_STATUS}"
echo "  URL      : ${DEPLOY_URL:-N/A}"
echo "  Duration : ${DEPLOY_DURATION}s"
echo "══════════════════════════════════════════"

# ── Generate deployment report ───────────────────────────────────────────────
REPORT_DIR="${REPORT_DIR:-reports}"
mkdir -p "$REPORT_DIR"

cat > "$REPORT_DIR/deployment-report.json" <<JSONEOF
{
  "target": "${TARGET}",
  "status": "${DEPLOY_STATUS}",
  "url": "${DEPLOY_URL:-N/A}",
  "duration": "${DEPLOY_DURATION}s",
  "build_dir": "${BUILD_DIR}",
  "files_deployed": ${FILE_COUNT},
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")"
}
JSONEOF

echo "✅ Deployment report saved to $REPORT_DIR/deployment-report.json"
