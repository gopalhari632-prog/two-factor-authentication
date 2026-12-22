# Two-Factor Authentication Lab

A browser-only educational demonstration of a two-step login, using JavaScript and the browser WebCrypto API for the time-based one-time password (TOTP) algorithm. This is an AI-assisted starter project; review and customize it before representing your work.

**This does not secure any account.** The example PIN is public and client-side verification can be bypassed. The demo displays the secret for manual enrollment and does not persist it. Never enter actual account credentials or real secrets. Never publish screenshots of authentic account setup keys.

## Run without Python
1. Extract the six files to one folder and open index.html in Chrome or Edge. If your browser reports WebCrypto unavailable, run the project on HTTPS (GitHub Pages) or localhost using a trusted local server.
2. Enter the example PIN 2468. A fresh cryptographically random 20-byte secret appears as a 32-character Base32 key alongside an enrollment URI.
3. In an authenticator app you already trust, manually add a **new demo-only** time-based account named Local 2FA Lab. Enter that key. Standard settings: SHA-1, 6 digits, 30 seconds. Do not reuse an actual account. No QR service or external code is used.
4. Enter its currently displayed code into the web demo. If the window expires, try the next one. Three incorrect codes lock the demo, and a verified session rejects further codes. Reset to begin a fresh session; delete the old demo account in your authenticator app.
5. Refreshing clears memory. No backend, analytics, external scripts, user accounts, or data storage. Do not manually upload demo keys or QR images to GitHub.

## How it works
The shared secret is a key for HMAC-SHA-1. The time counter is the integer number of 30-second periods since Unix epoch. It is encoded into eight bytes, HMAC-authenticated, then truncated to a positive 31-bit value and reduced modulo 1,000,000. Six-character formatting preserves leading zeroes. Verification accepts only the current window in this demo, so synced clocks matter. The six-digit secret code is not a password replacement.

Real applications must verify credentials and TOTP on a server, store secrets securely, enforce replay prevention and rate limits across sessions, use secure sessions and HTTPS, and provide account recovery. This demo's three-attempt limit and verification state vanish on reset and do not protect real systems.

## Files and tests
- index.html, style.css: layout and controls
- totp.js: reusable RFC-based calculation logic
- app.js: demo state, permission-free enrollment and verification
- test.js: optional Node.js v18+ tests, run node test.js. Includes all six RFC 6238 Appendix B SHA-1 test vectors (8 digits), six-digit checks, time-window edge cases, RFC 4648 Base32 examples, counter boundaries, secret size, and demo URI.

## GitHub
1. Go to https://github.com/new, name the repository two-factor-authentication-lab.
2. Choose public only if you want anyone to see the source. Otherwise choose private. Leave automatic README creation unchecked.
3. Create the repository; select uploading an existing file. Extract the ZIP and upload all six files directly into the repo root. Commit changes.
4. Optional HTTPS demo on a public GitHub Free repo: Settings > Pages > Build and deployment. Source: Deploy from a branch; Branch: main; Folder: /(root); Save. Wait until GitHub shows the link.

## Manual QA
- Wrong PIN: no key appears. Correct example PIN: fresh key appears.
- Add demo key to an authenticator: verify current valid six-digit code, and check code cannot be submitted again.
- Reset and try three incorrect six-digit codes: demo locks; reset enables a new session.
- Verify an expired code: rejected if no accidental collision with the current code.
- Refresh: secrets and session reset. Record only results (not secrets). Make a genuine change to the UI or tests and commit it yourself before describing contributions.

## References
- RFC 6238, TOTP: https://www.rfc-editor.org/rfc/rfc6238
- RFC 4226, HOTP dynamic truncation: https://www.rfc-editor.org/rfc/rfc4226
- RFC 4648, Base32: https://www.rfc-editor.org/rfc/rfc4648
- WebCrypto API: https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/sign
- Authenticator URI format: https://github.com/google/google-authenticator/wiki/Key-Uri-Format
