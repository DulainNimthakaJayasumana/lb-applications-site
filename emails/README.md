# Automatic "we received your application" emails

`Code.gs` is a Google Apps Script. Every applicant gets an email from the AIESEC account of the LCVP they applied to, within about 5 minutes. There is no limit on how many people apply for a role. The same person gets one email per role.

## Set up once (LCVP Marketing, signed in as the AIESEC account)

1. Open https://script.google.com, make a new project, and replace `Code.gs` with this one. In **Project Settings**, tick **Show "appsscript.json"**, then replace that file too.
2. In the editor, pick `clientId` and press **Run**. Allow access. Copy the ID it logs.
3. Firebase console > **Authentication > Sign-in method > Google > Safelist client IDs from external projects**: add the ID and save.
4. **Deploy > New deployment > Web app**. Execute as **User accessing the web app**, access **Anyone within AIESEC**. Copy the link and send it to the LCVPs.

## Each LCVP, once

Open the link with the AIESEC account, allow access, press **Send me a sample**, then **Turn on**.

Only people with edit access to the script can change what it sends, so do not share the project itself, only the link. If the LCVPs, roles or dates in `public/config.js` change, change them in `Code.gs` too and paste it again.
