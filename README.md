# 4eyes

### A second set of eyes before you click

My name is Alex Santa Maria. I am a sophomore at FIU studying cybersecurity. I am still learning how to program and I wanted to work on a problem people actually deal with.

It can be hard to tell if a website is real. A page can have a familiar name and still send your information somewhere else. I wanted 4eyes to help someone slow down and see those details before they share a password.

This is my solo project for ShellHacks 2026. The idea started as PhishVision. I changed the name to 4eyes because it is like having another set of eyes looking with you.

## What it does

4eyes is a Chrome extension that checks the page you are looking at. It shows warning signs in plain language. You can also paste a link and check its address without opening it.

It checks for things like:

- A password form on a page without HTTPS
- A password form that sends information to another website
- A link that displays one address but opens another
- A familiar company name on an unexpected sign in domain
- An address that uses an IP number or text before an @ sign

The AI second look reads limited page details and explains a possible trick. It might notice pressure to act fast or a page pretending to be a familiar company. There is no chat box. The user gets a card with the clues and a next step.

The extension can outline password fields and misleading links on the page. If it recognizes one of the supported organizations, it can open that organization's website from a small fixed list. AI does not choose that destination.

## How to start on my Mac

You only need Node.js 20 or later and Google Chrome. There are no extra packages to install. You do not need Python.

1. Download and unzip the project.
2. Open the **4eyes** folder in VS Code. Choose **File > Open Folder** if needed.
3. In VS Code, choose **Terminal > New Terminal**. This opens a terminal at the bottom of the window. The Mac Terminal app works too, but the VS Code terminal is easier because it starts in your project folder.
4. Type this and press Return:

```bash
node --version
```

If it says command not found, install Node.js from https://nodejs.org and reopen VS Code. The version needs to be 20 or higher.

5. Start 4eyes:

```bash
npm start
```

6. Leave that terminal running. Open this in Chrome:

http://127.0.0.1:8787

That is the setup page. The address points to your own computer. This version uses one server for the setup page, demo pages and AI review.

You can also run `bash START-MAC.command` from the project folder. It starts the same server. Use one start method at a time.

## Add the extension

1. Open `chrome://extensions` in Chrome.
2. Remove the old PhishVision extension if you still have it.
3. Turn on **Developer mode** in the top right.
4. Click **Load unpacked**.
5. Select the **extension** folder inside **4eyes**. Do not select the whole 4eyes folder.
6. Click the puzzle icon near Chrome's address bar and pin **4eyes**.

If you edit an extension file later, click its reload button on `chrome://extensions` before trying the change.

## Try it first without AI

1. Keep the server running.
2. Open http://127.0.0.1:8787/demo/ordinary in Chrome.
3. Stay on that tab. Click 4eyes and then **Inspect this page**.
4. The ordinary page should have no obvious warning signs.
5. Now open http://127.0.0.1:8787/demo/suspicious.
6. Inspect it. This fictional page should show several warning signs.
7. Click **Show on page** and close the popup to see the outlined password field and misleading link.

The suspicious page is just a demo. It does not submit anything. Do not enter a real password. Both demo pages run on your computer, so 4eyes labels them as local pages.

You can also paste an address on the setup page. Try:

```text
https://www.microsoft.com@account-check.example.invalid
```

The real destination is `account-check.example.invalid`. The Microsoft text appears before the @ sign. The pasted link check does not visit the website.

## Connect the AI

Local checks work without an API key. For the Microsoft challenge demo, connect AI and show a successful live AI second look. A rules only demo does not meet the AI part of the prompt.

1. Get your own API key from https://platform.openai.com/api-keys. API usage has separate billing. A ChatGPT subscription does not supply this project with API credit.
2. In VS Code, click the plus button in the Terminal panel to open another terminal in this folder.
3. Run:

```bash
npm run setup
```

4. Paste your API key into the terminal. The key is visible while you paste it, so do not share a screenshot of this step. Press Return.
5. Press Return again to use the default model. You can enter another supported model if your account needs one.
6. Go to the first terminal. Press **Control + C** to stop the server. Then run `npm start` again.
7. Open a demo and inspect it with **Add an AI second look** checked.

You should now see a separate **AI SECOND LOOK** card. If there is a key, billing, model or connection issue, 4eyes explains it and keeps the local results visible.

The key is saved in `.env` on your computer. That file is excluded by `.gitignore`. Do not upload it or send it to anyone.

## If something goes wrong

| What I see | What to do |
| --- | --- |
| Connection refused | Run `npm start` in the 4eyes folder and keep the terminal open. Use port 8787, not the old port 8000. |
| Port 8787 is already in use | Stop the old PhishVision or 4eyes server with Control + C, then start the new one. |
| Select a website tab first | Open the demo page and stay on it while clicking the extension. Chrome settings, new tabs and local files cannot be scanned. |
| The extension folder will not load | Select the folder that contains `manifest.json`. |
| npm or node is not found | Install Node.js and reopen VS Code. |
| package.json cannot be found | Open the folder that contains `package.json` and `server.mjs`, then open a new terminal there. |
| No AI card | Turn on Add an AI second look. Run setup and restart the server if the key is missing. |
| AI key rejected or billing limit | Check your API account and key. The local checks still work. |
| Scan takes a while | AI may take several seconds. Leave the popup open. It falls back to the local result if it cannot finish. |

## How the parts work

- `extension/engine.js` contains the local checks. It also removes URL paths, queries and fragments before sending evidence to AI.
- `extension/capture.js` reads limited details from the current page. It does not read anything typed into a field.
- `extension/popup.js` connects the buttons to the scan.
- `extension/ui.js` builds the result cards using text, not raw page HTML.
- `server.mjs` runs the local setup page and the AI endpoint.
- `ai.mjs` asks the model for a short structured response. The model cannot change the local warning level or select a website to open.
- `setup.mjs` saves the API settings on my computer.
- `public/` contains the setup screen and practice pages.
- `test/` contains the checks used while building this version.

## What gets shared

Local checks stay in the browser. If AI is turned on, 4eyes sends the site origin, page title, up to five headings, the number of visible password fields, password form destinations and up to 40 visible link labels and destination origins to the local server and then OpenAI. Some headings and link labels can contain personal information, so use public pages or the demos when presenting.

It does not read passwords, other field values, cookies or browsing history. It does not send the full page, screenshots or URL paths, queries and fragments. The server does not write scan history. The AI request uses `store: false`; provider data policies still apply.

## What I want the demo to show

Someone lands on a page asking them to verify an account. They use 4eyes to notice the warning signs, see the AI explanation and move to the real organization's website instead of entering their password.

That is how I want this to answer Microsoft's “What's Missing?” prompt. The person does a real task and AI is one part of the experience.

## Limits and help used

This is a student prototype, not a replacement for a browser's security tools. It can miss scams and flag real sites. The domain list is small. Some real companies use other domains. An HTTPS connection does not prove a site is trustworthy. A low result is not a guarantee.

I used ChatGPT to help plan the project, generate code, work through errors and write setup instructions. I am learning how each part works so I can explain it myself.

The 12 automated tests cover local checks, privacy cleanup and simulated AI responses. The server routes and error responses were also checked. The development environment could not install Chrome, so the final browser flow still needs to be checked on my laptop. A live AI response needs my own API key. Run the tests with:

```bash
npm test
```
