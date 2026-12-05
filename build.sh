#!/usr/bin/env bash
# ==============================================================================
# TrackMaroc - Android App Bundle (.aab) Production Build Script
# ==============================================================================
# This script builds an optimized Android App Bundle (.aab) suitable for
# deployment to Google Play Store (Internal, Closed, or Production tracks).
#
# Usage:
#   ./build.sh [options]
#
# Examples:
#   ./build.sh
#   ./build.sh --clean
#   ./build.sh --version-name 1.0.0 --version-code 10
#   ./build.sh --keystore /path/to/upload-keystore.jks --alias my-key
#   ./build.sh --generate-keystore release-key.keystore
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
PROJECT_ROOT="$SCRIPT_DIR"
ANDROID_DIR="$PROJECT_ROOT/android"
DEFAULT_OUTPUT_DIR="$PROJECT_ROOT/release"

# ------------------------------------------------------------------------------
# Terminal styling
# ------------------------------------------------------------------------------
if [ -t 1 ]; then
  COLOR_RESET='\033[0m'
  COLOR_BOLD='\033[1m'
  COLOR_RED='\033[31m'
  COLOR_GREEN='\033[32m'
  COLOR_YELLOW='\033[33m'
  COLOR_BLUE='\033[34m'
  COLOR_CYAN='\033[36m'
else
  COLOR_RESET=''
  COLOR_BOLD=''
  COLOR_RED=''
  COLOR_GREEN=''
  COLOR_YELLOW=''
  COLOR_BLUE=''
  COLOR_CYAN=''
fi

log_info()    { echo -e "${COLOR_BLUE}[INFO]${COLOR_RESET} $*"; }
log_step()    { echo -e "\n${COLOR_CYAN}${COLOR_BOLD}==> $*${COLOR_RESET}"; }
log_success() { echo -e "${COLOR_GREEN}[SUCCESS]${COLOR_RESET} $*"; }
log_warn()    { echo -e "${COLOR_YELLOW}[WARN]${COLOR_RESET} $*"; }
log_error()   { echo -e "${COLOR_RED}[ERROR]${COLOR_RESET} $*" >&2; }

print_help() {
  echo -e "${COLOR_BOLD}TrackMaroc Android App Bundle (.aab) Production Builder${COLOR_RESET}

${COLOR_CYAN}USAGE:${COLOR_RESET}
  ./build.sh [OPTIONS]

${COLOR_CYAN}BUILD OPTIONS:${COLOR_RESET}
  -v, --version-name <version>   App version name (e.g., 1.0.1). Defaults to package.json version.
  -c, --version-code <code>      App version code integer (e.g., 10). Defaults to 1 or auto-calculated.
      --auto-version-code        Calculate versionCode automatically using git commit count.
  -o, --output-dir <path>        Output directory for the .aab artifact. Default: ./release
      --clean                    Clean web build (dist/) and Gradle caches prior to building.
      --skip-web                 Skip web compilation (vite build & cap sync) and run Gradle only.
      --allow-unsigned           Allow outputting unsigned bundle without failing if keystore is missing.

${COLOR_CYAN}SIGNING OPTIONS:${COLOR_RESET}
  -k, --keystore <file>          Path to .keystore or .jks signing key.
  -a, --alias <key_alias>        Alias name of the key inside keystore.
  -p, --storepass <password>     Password for the keystore.
      --keypass <password>       Password for the key alias (defaults to storepass if omitted).
      --generate-keystore [path] Interactively generate a production upload key for Play Store.

${COLOR_CYAN}CONFIGURATION FILES & ENVIRONMENT VARIABLES:${COLOR_RESET}
  You can set signing credentials in:
    1. Project root .env.production or .env file:
         KEYSTORE_PATH=/path/to/upload-key.keystore
         KEYSTORE_PASSWORD=secret
         KEY_ALIAS=trackmaroc
         KEY_PASSWORD=secret
    2. android/key.properties:
         storeFile=/path/to/upload-key.keystore
         storePassword=secret
         keyAlias=trackmaroc
         keyPassword=secret
    3. Direct environment variables:
         RELEASE_STORE_FILE, RELEASE_STORE_PASSWORD, RELEASE_KEY_ALIAS, RELEASE_KEY_PASSWORD

${COLOR_CYAN}EXAMPLES:${COLOR_RESET}
  # Basic build with environment credentials:
  ./build.sh

  # Clean build with specified version:
  ./build.sh --clean --version-name 1.1.0 --version-code 15

  # Build with explicit keystore flags:
  ./build.sh -k ./my-release-key.jks -a trackmaroc-key -p mypass

  # Generate a new production signing key:
  ./build.sh --generate-keystore release-upload.keystore"
}

# ------------------------------------------------------------------------------
# Default variables
# ------------------------------------------------------------------------------
VERSION_NAME=""
VERSION_CODE=""
AUTO_VERSION_CODE=0
OUTPUT_DIR="$DEFAULT_OUTPUT_DIR"
CLEAN_BUILD=0
SKIP_WEB=0
ALLOW_UNSIGNED=0
GENERATE_KEYSTORE=0
GENERATE_KEYSTORE_PATH=""

KEYSTORE_PATH="${RELEASE_STORE_FILE:-${KEYSTORE_PATH:-}}"
KEYSTORE_PASSWORD="${RELEASE_STORE_PASSWORD:-${KEYSTORE_PASSWORD:-${STOREPASS:-}}}"
KEY_ALIAS="${RELEASE_KEY_ALIAS:-${KEY_ALIAS:-${ALIAS:-}}}"
KEY_PASSWORD="${RELEASE_KEY_PASSWORD:-${KEY_PASSWORD:-${KEYPASS:-}}}"

# Load .env.production or .env if present in root
if [ -f "$PROJECT_ROOT/.env.production" ]; then
  log_info "Reading environment configuration from .env.production"
  # shellcheck disable=SC1091
  set -a && source "$PROJECT_ROOT/.env.production" && set +a
elif [ -f "$PROJECT_ROOT/.env" ]; then
  log_info "Reading environment configuration from .env"
  # shellcheck disable=SC1091
  set -a && source "$PROJECT_ROOT/.env" && set +a
fi

# Load android/key.properties if present
KEY_PROPS_FILE="$ANDROID_DIR/key.properties"
if [ -f "$KEY_PROPS_FILE" ]; then
  log_info "Reading signing properties from android/key.properties"
  val_store_file="$(grep -E '^storeFile=' "$KEY_PROPS_FILE" | cut -d'=' -f2- || true)"
  val_store_pass="$(grep -E '^storePassword=' "$KEY_PROPS_FILE" | cut -d'=' -f2- || true)"
  val_key_alias="$(grep -E '^keyAlias=' "$KEY_PROPS_FILE" | cut -d'=' -f2- || true)"
  val_key_pass="$(grep -E '^keyPassword=' "$KEY_PROPS_FILE" | cut -d'=' -f2- || true)"

  [ -z "$KEYSTORE_PATH" ] && [ -n "$val_store_file" ] && KEYSTORE_PATH="$val_store_file"
  [ -z "$KEYSTORE_PASSWORD" ] && [ -n "$val_store_pass" ] && KEYSTORE_PASSWORD="$val_store_pass"
  [ -z "$KEY_ALIAS" ] && [ -n "$val_key_alias" ] && KEY_ALIAS="$val_key_alias"
  [ -z "$KEY_PASSWORD" ] && [ -n "$val_key_pass" ] && KEY_PASSWORD="$val_key_pass"
fi

# ------------------------------------------------------------------------------
# Argument parsing
# ------------------------------------------------------------------------------
while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help)
      print_help
      exit 0
      ;;
    -v|--version-name)
      VERSION_NAME="$2"
      shift 2
      ;;
    -c|--version-code)
      VERSION_CODE="$2"
      shift 2
      ;;
    --auto-version-code)
      AUTO_VERSION_CODE=1
      shift
      ;;
    -o|--output-dir)
      OUTPUT_DIR="$2"
      shift 2
      ;;
    -k|--keystore)
      KEYSTORE_PATH="$2"
      shift 2
      ;;
    -a|--alias)
      KEY_ALIAS="$2"
      shift 2
      ;;
    -p|--storepass)
      KEYSTORE_PASSWORD="$2"
      shift 2
      ;;
    --keypass)
      KEY_PASSWORD="$2"
      shift 2
      ;;
    --clean)
      CLEAN_BUILD=1
      shift
      ;;
    --skip-web)
      SKIP_WEB=1
      shift
      ;;
    --allow-unsigned)
      ALLOW_UNSIGNED=1
      shift
      ;;
    --generate-keystore)
      GENERATE_KEYSTORE=1
      if [[ $# -ge 2 ]] && [[ ! "$2" =~ ^- ]]; then
        GENERATE_KEYSTORE_PATH="$2"
        shift 2
      else
        GENERATE_KEYSTORE_PATH="$PROJECT_ROOT/trackmaroc-upload-key.keystore"
        shift
      fi
      ;;
    *)
      log_error "Unknown option: $1"
      echo "Run './build.sh --help' for available options."
      exit 1
      ;;
  esac
done

# If KEY_PASSWORD is not set, default to KEYSTORE_PASSWORD
if [ -n "$KEYSTORE_PASSWORD" ] && [ -z "$KEY_PASSWORD" ]; then
  KEY_PASSWORD="$KEYSTORE_PASSWORD"
fi

# ------------------------------------------------------------------------------
# Keystore Generator Mode
# ------------------------------------------------------------------------------
if [ "$GENERATE_KEYSTORE" -eq 1 ]; then
  log_step "Generating Play Store Production Upload Keystore"
  
  TARGET_KEYSTORE="$GENERATE_KEYSTORE_PATH"
  if [ -f "$TARGET_KEYSTORE" ]; then
    log_error "Target keystore file already exists at: $TARGET_KEYSTORE"
    exit 1
  fi

  echo -n "Enter Key Alias [trackmaroc]: "
  read -r NEW_ALIAS
  NEW_ALIAS="${NEW_ALIAS:-trackmaroc}"

  echo -n "Enter Keystore Password (min 6 characters): "
  read -rs NEW_PASS
  echo ""
  if [ "${#NEW_PASS}" -lt 6 ]; then
    log_error "Password must be at least 6 characters long."
    exit 1
  fi

  echo -n "Enter Organization / Name [TrackMaroc Team]: "
  read -r NEW_ORG
  NEW_ORG="${NEW_ORG:-TrackMaroc Team}"

  DNAME="CN=${NEW_ORG}, OU=Mobile, O=TrackMaroc, L=Casablanca, ST=Casablanca, C=MA"

  log_info "Creating 2048-bit RSA Keystore at: $TARGET_KEYSTORE"
  keytool -genkeypair \
    -v \
    -keystore "$TARGET_KEYSTORE" \
    -alias "$NEW_ALIAS" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass "$NEW_PASS" \
    -keypass "$NEW_PASS" \
    -dname "$DNAME"

  log_success "Keystore generated successfully at: $TARGET_KEYSTORE"
  echo ""
  log_info "To use this keystore for builds, you can create '$KEY_PROPS_FILE' with:"
  cat <<KEYPROPS_EXAMPLE
storeFile=$TARGET_KEYSTORE
storePassword=$NEW_PASS
keyAlias=$NEW_ALIAS
keyPassword=$NEW_PASS
KEYPROPS_EXAMPLE
  echo ""
  echo -n "Would you like to save this configuration to android/key.properties now? [y/N]: "
  read -r SAVE_CONF
  if [[ "$SAVE_CONF" =~ ^[Yy]$ ]]; then
    cat > "$KEY_PROPS_FILE" <<EOF
storeFile=$TARGET_KEYSTORE
storePassword=$NEW_PASS
keyAlias=$NEW_ALIAS
keyPassword=$NEW_PASS
EOF
    log_success "Saved to $KEY_PROPS_FILE"
  fi
  exit 0
fi

# ------------------------------------------------------------------------------
# Dependency & Environment Verification
# ------------------------------------------------------------------------------
log_step "Checking Prerequisites and Environment"

# Node & npm
if ! command -v node >/dev/null 2>&1; then
  log_error "Node.js is not installed or not in PATH."
  exit 1
fi
if ! command -v npm >/dev/null 2>&1; then
  log_error "npm is not installed or not in PATH."
  exit 1
fi
log_info "Node.js $(node -v) / npm $(npm -v)"

# Java JDK
if ! command -v java >/dev/null 2>&1; then
  log_error "Java is not installed or not in PATH. Android builds require OpenJDK 17 or 21."
  exit 1
fi
if ! command -v jarsigner >/dev/null 2>&1; then
  log_error "jarsigner was not found in PATH. Please install JDK (e.g. openjdk-21-jdk)."
  exit 1
fi
JAVA_VER="$(java -version 2>&1 | head -n 1)"
log_info "Java: $JAVA_VER"

# Android SDK
if [ -z "${ANDROID_HOME:-}" ] && [ -z "${ANDROID_SDK_ROOT:-}" ]; then
  if [ -f "$ANDROID_DIR/local.properties" ]; then
    SDK_DIR_PROP="$(grep -E '^sdk\.dir=' "$ANDROID_DIR/local.properties" | cut -d'=' -f2- || true)"
    if [ -n "$SDK_DIR_PROP" ] && [ -d "$SDK_DIR_PROP" ]; then
      export ANDROID_HOME="$SDK_DIR_PROP"
    fi
  fi
  if [ -z "${ANDROID_HOME:-}" ] && [ -d "$HOME/Android/Sdk" ]; then
    export ANDROID_HOME="$HOME/Android/Sdk"
  fi
fi

if [ -n "${ANDROID_HOME:-}" ] && [ -d "$ANDROID_HOME" ]; then
  log_info "Android SDK: $ANDROID_HOME"
  # Keep local.properties synced
  if [ ! -f "$ANDROID_DIR/local.properties" ]; then
    echo "sdk.dir=$ANDROID_HOME" > "$ANDROID_DIR/local.properties"
  fi
else
  log_error "Android SDK not found. Set ANDROID_HOME or configure android/local.properties."
  exit 1
fi

# Gradle wrapper check
if [ ! -f "$ANDROID_DIR/gradlew" ]; then
  log_error "Gradle wrapper '$ANDROID_DIR/gradlew' not found."
  exit 1
fi
chmod +x "$ANDROID_DIR/gradlew"

# ------------------------------------------------------------------------------
# Version Resolution
# ------------------------------------------------------------------------------
log_step "Resolving Version Information"

# Resolve Version Name
if [ -z "$VERSION_NAME" ]; then
  if [ -f "$PROJECT_ROOT/package.json" ]; then
    VERSION_NAME="$(node -e "try { console.log(require('./package.json').version || '1.0.0'); } catch(e) { console.log('1.0.0'); }")"
  else
    VERSION_NAME="1.0.0"
  fi
fi

# Resolve Version Code
if [ -z "$VERSION_CODE" ]; then
  if [ "$AUTO_VERSION_CODE" -eq 1 ]; then
    if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
      VERSION_CODE="$(git rev-list --count HEAD 2>/dev/null || echo 1)"
    else
      VERSION_CODE="$(date +%y%m%d%H)"
    fi
  else
    VERSION_CODE="${APP_VERSION_CODE:-1}"
  fi
fi

log_info "Target Version Name: ${COLOR_BOLD}$VERSION_NAME${COLOR_RESET}"
log_info "Target Version Code: ${COLOR_BOLD}$VERSION_CODE${COLOR_RESET}"

# ------------------------------------------------------------------------------
# Keystore & Signing Preparation
# ------------------------------------------------------------------------------
IS_SIGNING_CONFIGURED=0
if [ -n "$KEYSTORE_PATH" ]; then
  # Resolve relative path if needed
  if [[ "$KEYSTORE_PATH" != /* ]]; then
    if [ -f "$PROJECT_ROOT/$KEYSTORE_PATH" ]; then
      KEYSTORE_PATH="$PROJECT_ROOT/$KEYSTORE_PATH"
    elif [ -f "$ANDROID_DIR/$KEYSTORE_PATH" ]; then
      KEYSTORE_PATH="$ANDROID_DIR/$KEYSTORE_PATH"
    fi
  fi

  if [ ! -f "$KEYSTORE_PATH" ]; then
    log_error "Keystore file does not exist: $KEYSTORE_PATH"
    exit 1
  fi

  if [ -z "$KEY_ALIAS" ]; then
    log_error "Keystore provided but key alias is missing. Use --alias <key_alias> or set KEY_ALIAS."
    exit 1
  fi

  if [ -z "$KEYSTORE_PASSWORD" ]; then
    echo -n "Enter password for keystore ($KEYSTORE_PATH): "
    read -rs KEYSTORE_PASSWORD
    echo ""
  fi

  if [ -z "$KEY_PASSWORD" ]; then
    KEY_PASSWORD="$KEYSTORE_PASSWORD"
  fi

  IS_SIGNING_CONFIGURED=1
  log_info "Signing: Configured with Keystore ($KEYSTORE_PATH) [Alias: $KEY_ALIAS]"
else
  if [ "$ALLOW_UNSIGNED" -eq 1 ]; then
    log_warn "No keystore provided. An UNSIGNED .aab will be produced (--allow-unsigned specified)."
    log_warn "Google Play Store requires signed AABs. You must sign the bundle before uploading."
  else
    log_warn "No signing keystore configured!"
    echo -e "Google Play requires all Android App Bundles (.aab) to be signed."
    echo -e "You can provide credentials via flags:"
    echo -e "  ./build.sh --keystore <file> --alias <alias> --storepass <pass>"
    echo -e "Or create a new upload key with:"
    echo -e "  ./build.sh --generate-keystore"
    echo -e "Or continue with an unsigned build using --allow-unsigned."
    echo ""
    echo -n "Do you want to proceed with an unsigned build? [y/N]: "
    read -r PROCEED_UNSIGNED
    if [[ ! "$PROCEED_UNSIGNED" =~ ^[Yy]$ ]]; then
      log_info "Build cancelled by user. Configure keystore and re-run."
      exit 0
    fi
  fi
fi

# ------------------------------------------------------------------------------
# Step 1: Clean (Optional)
# ------------------------------------------------------------------------------
if [ "$CLEAN_BUILD" -eq 1 ]; then
  log_step "Cleaning Build Artifacts"
  log_info "Removing web dist directory..."
  rm -rf "$PROJECT_ROOT/dist"
  log_info "Running Gradle clean..."
  (cd "$ANDROID_DIR" && ./gradlew clean)
  log_success "Clean completed."
fi

# ------------------------------------------------------------------------------
# Step 2: Web Build
# ------------------------------------------------------------------------------
if [ "$SKIP_WEB" -eq 0 ]; then
  log_step "Building Web Application with Vite"
  cd "$PROJECT_ROOT"
  npx vite build

  if [ ! -f "$PROJECT_ROOT/dist/index.html" ]; then
    log_error "Vite build failed: dist/index.html not found."
    exit 1
  fi
  log_success "Web assets built successfully in dist/"

  # ----------------------------------------------------------------------------
  # Step 3: Capacitor Sync
  # ----------------------------------------------------------------------------
  log_step "Syncing Capacitor to Android Platform"
  npx cap sync android
  log_success "Capacitor sync finished."
else
  log_step "Skipping Web Build (--skip-web active)"
fi

# ------------------------------------------------------------------------------
# Step 4: Assemble Android App Bundle (.aab)
# ------------------------------------------------------------------------------
log_step "Compiling Production Android App Bundle (:app:bundleRelease)"

GRADLE_ARGS=(
  ":app:bundleRelease"
  "-PappVersionName=$VERSION_NAME"
  "-PappVersionCode=$VERSION_CODE"
)

if [ "$IS_SIGNING_CONFIGURED" -eq 1 ]; then
  GRADLE_ARGS+=(
    "-PRELEASE_STORE_FILE=$KEYSTORE_PATH"
    "-PRELEASE_STORE_PASSWORD=$KEYSTORE_PASSWORD"
    "-PRELEASE_KEY_ALIAS=$KEY_ALIAS"
    "-PRELEASE_KEY_PASSWORD=$KEY_PASSWORD"
  )
fi

cd "$ANDROID_DIR"
./gradlew "${GRADLE_ARGS[@]}"

GENERATED_AAB="$ANDROID_DIR/app/build/outputs/bundle/release/app-release.aab"
if [ ! -f "$GENERATED_AAB" ]; then
  log_error "Expected bundle not found at: $GENERATED_AAB"
  exit 1
fi
log_success "Gradle release bundle compiled successfully!"

# ------------------------------------------------------------------------------
# Step 5: Post-Processing & Verification
# ------------------------------------------------------------------------------
log_step "Packaging and Verifying Artifact"

mkdir -p "$OUTPUT_DIR"

BUNDLE_BASENAME="trackmaroc-v${VERSION_NAME}-vc${VERSION_CODE}-release.aab"
FINAL_AAB="$OUTPUT_DIR/$BUNDLE_BASENAME"
LATEST_AAB="$OUTPUT_DIR/app-release.aab"

cp "$GENERATED_AAB" "$FINAL_AAB"
cp "$GENERATED_AAB" "$LATEST_AAB"

# Strict Signature Check function
check_aab_is_signed() {
  local target_aab="$1"
  # 1. Must contain signature entries in META-INF/
  local sig_count
  sig_count="$(unzip -l "$target_aab" 2>/dev/null | grep -E 'META-INF/.*\.(RSA|DSA|EC)' | wc -l)"
  if [ "$sig_count" -eq 0 ]; then
    return 1
  fi
  # 2. jarsigner -verify must confirm verification without "jar is unsigned"
  local v_out
  v_out="$(jarsigner -verify "$target_aab" 2>&1 || true)"
  if echo "$v_out" | grep -qi "jar is unsigned"; then
    return 1
  fi
  if echo "$v_out" | grep -qi "jar verified"; then
    return 0
  fi
  return 1
}

IS_SIGNED=0
SIGNATURE_INFO=""
if check_aab_is_signed "$FINAL_AAB"; then
  IS_SIGNED=1
  VERIFY_OUT="$(jarsigner -verify -verbose -certs "$FINAL_AAB" 2>&1 || true)"
  SIGNER_DN="$(echo "$VERIFY_OUT" | grep -E 'X\.509, ' | head -n 1 | sed 's/^[[:space:]]*//' || true)"
  SIGNATURE_INFO="Signed with certificate (${SIGNER_DN:-Verified})"
fi

# Fallback: If keystore was configured but Gradle produced an unsigned bundle, sign via jarsigner
if [ "$IS_SIGNED" -eq 0 ] && [ "$IS_SIGNING_CONFIGURED" -eq 1 ]; then
  log_info "Gradle produced an unsigned bundle. Signing with jarsigner ($KEY_ALIAS)..."
  jarsigner \
    -sigalg SHA256withRSA \
    -digestalg SHA-256 \
    -keystore "$KEYSTORE_PATH" \
    -storepass "$KEYSTORE_PASSWORD" \
    -keypass "$KEY_PASSWORD" \
    "$FINAL_AAB" \
    "$KEY_ALIAS"

  cp "$FINAL_AAB" "$LATEST_AAB"

  if check_aab_is_signed "$FINAL_AAB"; then
    IS_SIGNED=1
    VERIFY_OUT="$(jarsigner -verify -verbose -certs "$FINAL_AAB" 2>&1 || true)"
    SIGNER_DN="$(echo "$VERIFY_OUT" | grep -E 'X\.509, ' | head -n 1 | sed 's/^[[:space:]]*//' || true)"
    SIGNATURE_INFO="Signed with jarsigner (${SIGNER_DN:-Verified})"
    log_success "Successfully signed bundle with jarsigner!"
  else
    log_error "jarsigner was executed but bundle signature verification failed."
    exit 1
  fi
fi

# If bundle is not signed and unsigned was not explicitly allowed, fail immediately
if [ "$IS_SIGNED" -eq 0 ] && [ "$ALLOW_UNSIGNED" -eq 0 ]; then
  log_error "Bundle is NOT SIGNED! Google Play Store strictly rejects unsigned bundles."
  log_error "Configure your keystore in android/key.properties or supply --keystore flags."
  exit 1
fi

# Generate Checksums
cd "$OUTPUT_DIR"
sha256sum "$BUNDLE_BASENAME" > "${BUNDLE_BASENAME}.sha256"
md5sum "$BUNDLE_BASENAME" > "${BUNDLE_BASENAME}.md5"
cd "$PROJECT_ROOT"

FILE_SIZE_BYTES="$(stat -c%s "$FINAL_AAB" 2>/dev/null || stat -f%z "$FINAL_AAB")"
FILE_SIZE_MB="$(awk "BEGIN {printf \"%.2f\", $FILE_SIZE_BYTES / 1048576}")"
SHA256_HASH="$(cut -d' ' -f1 "$OUTPUT_DIR/${BUNDLE_BASENAME}.sha256")"

# ------------------------------------------------------------------------------
# Final Summary Report
# ------------------------------------------------------------------------------
echo ""
echo -e "${COLOR_GREEN}${COLOR_BOLD}==============================================================================${COLOR_RESET}"
echo -e "${COLOR_GREEN}${COLOR_BOLD}             PRODUCTION ANDROID APP BUNDLE (.AAB) READY!                      ${COLOR_RESET}"
echo -e "${COLOR_GREEN}${COLOR_BOLD}==============================================================================${COLOR_RESET}"
echo -e "  ${COLOR_BOLD}Application ID:${COLOR_RESET}   com.track.maroc.mobile"
echo -e "  ${COLOR_BOLD}Version Name:${COLOR_RESET}     $VERSION_NAME"
echo -e "  ${COLOR_BOLD}Version Code:${COLOR_RESET}     $VERSION_CODE"
echo -e "  ${COLOR_BOLD}File Size:${COLOR_RESET}        ${FILE_SIZE_MB} MB (${FILE_SIZE_BYTES} bytes)"
echo -e "  ${COLOR_BOLD}Bundle Artifact:${COLOR_RESET}  ${COLOR_CYAN}$FINAL_AAB${COLOR_RESET}"
echo -e "  ${COLOR_BOLD}Generic Link:${COLOR_RESET}     $LATEST_AAB"
echo -e "  ${COLOR_BOLD}SHA-256:${COLOR_RESET}          $SHA256_HASH"

if [ "$IS_SIGNED" -eq 1 ]; then
  echo -e "  ${COLOR_BOLD}Signing Status:${COLOR_RESET}   ${COLOR_GREEN}SIGNED${COLOR_RESET} ($SIGNATURE_INFO)"
else
  echo -e "  ${COLOR_BOLD}Signing Status:${COLOR_RESET}   ${COLOR_RED}UNSIGNED${COLOR_RESET}"
  echo -e "  ${COLOR_YELLOW}[!] WARNING: Google Play Console will reject unsigned bundles.${COLOR_RESET}"
  echo -e "      To sign this file manually:"
  echo -e "      jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 \\"
  echo -e "        -keystore /path/to/upload-key.keystore $FINAL_AAB <key_alias>"
fi
echo -e "${COLOR_GREEN}${COLOR_BOLD}==============================================================================${COLOR_RESET}"
echo ""
echo -e "${COLOR_CYAN}Next Steps for Google Play Deployment:${COLOR_RESET}"
echo "  1. Log into Google Play Console (https://play.google.com/console)"
echo "  2. Select 'TrackMaroc' app"
echo "  3. Go to Release > Production (or Internal / Closed testing)"
echo "  4. Click 'Create new release'"
echo "  5. Upload artifact: $FINAL_AAB"
echo "  6. Complete release notes and click 'Review release'"
echo ""
