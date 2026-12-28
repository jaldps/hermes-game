#!/bin/bash
# Run once, on your own computer: creates the app's fixed signing key and stores it as two secrets in this GitHub repository.
# Needs Java (keytool) and the GitHub CLI signed in (gh auth login). The key never goes into the repository.
# Keep a copy of the folder it prints: GitHub cannot show a secret again, and an app signed with another key
# cannot update this one (people would have to uninstall it and lose their progress).
set -e
D="$HOME/.clearplay-arcade"; mkdir -p "$D"; chmod 700 "$D"
if [ -f "$D/release.jks" ]; then echo "Using the key that is already in $D"; else
  LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 32 > "$D/password.txt" || true
  KS="$D/release.jks"; command -v cygpath >/dev/null && KS="$(cygpath -m "$KS")"
  ARCADE_PW="$(cat "$D/password.txt")" keytool -genkeypair -keystore "$KS" -storetype PKCS12 -alias arcade -keyalg RSA -keysize 3072 -validity 18250 -dname "CN=Clearplay Arcade" -storepass:env ARCADE_PW -keypass:env ARCADE_PW
  chmod 600 "$D"/*
fi
if ! command -v gh >/dev/null; then echo "Key ready in $D. Install the GitHub CLI and run this again to store it as a secret."; exit 1; fi
cd "$(dirname "${BASH_SOURCE[0]}")/.."
base64 < "$D/release.jks" | tr -d '\n' | gh secret set ARCADE_KEYSTORE_B64
gh secret set ARCADE_KEYSTORE_PASSWORD < "$D/password.txt"
echo "Done. The secrets are stored. Back up the folder $D somewhere safe."
