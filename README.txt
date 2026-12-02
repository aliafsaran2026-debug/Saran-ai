SARAN AI — Phase 1
===================
This is a frontend/PWA prototype. Local tasks, consent-based memory, language preference and chat transcript storage work in the browser.
The chat does NOT call an AI model yet. AI and live web search will be connected in Phase 2 through a secure backend. Never put API keys in public JavaScript.

HOW TO PUBLISH WITH GITHUB PAGES (phone):
1. Extract the ZIP.
2. Open github.com in your browser and sign in.
3. Create a new public repository named saran-ai (or another name).
4. Upload the CONTENTS of this folder, not the outer folder.
5. Make sure index.html is in the repository root.
6. Open Settings > Pages.
7. Under Build and deployment choose Deploy from a branch.
8. Select main and /(root), then Save.
9. Wait for the Pages URL to appear. Open it in Chrome.
10. Chrome menu ⋮ > Add to Home screen / Install app.

IMPORTANT:
- Service worker/PWA installation works over HTTPS, such as GitHub Pages.
- Data is stored locally in this browser/device. Clearing browser site data may erase it.
- Speech recognition support varies by browser and may need internet.
- No AI API key is included.
