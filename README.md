# ReHealth ReBuild Assessment

Standalone React + Vite prototype for the six-pillar ReHealth ReBuild Assessment.

## Requirements
- Node.js 20 or newer
- npm
- Visual Studio Code

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Important before client/employer review
1. Replace the temporary Lucide icons with the approved pillar icon files from Nevan.
2. Confirm Robert's approved typography, button styling, homepage CTA reference, and booking URL.
3. Confirm the supplied logo is the approved full-colour PDF logo. The currently supplied WebP has been converted to PNG for PDF capture.
4. Review PDF layout and mobile behavior in the target browsers.
5. Do not deploy or integrate into Wix Studio until the employer approves the prototype.

The assessment currently stores ratings only in browser memory. It does not collect personal information or save historical progress.
