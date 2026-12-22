# Automatic "we received your application" emails

`Code.gs` is a Google Apps Script. Every applicant gets an email from the AIESEC account of the LCVP they applied to, within about 5 minutes. There is no limit on how many people apply for a role. The same person gets one email per role.

## Set up once (LCVP Marketing, signed in as the AIESEC account)

1. Open https://script.google.com, make a new project, and replace `Code.gs` with this one. In **Project Settings**, tick **Show "appsscript.json"**, then replace that file too.
2. In the editor, pick `clientId` and press **Run**. Allow access. Copy the ID it logs.
3. Firebase console > **Authentication > Sign-in method > Google > Safelist client IDs from external projects**: add the ID and save.
4. **Deploy > New deployment > Web app**. Execute as **User accessing the web app**, access **Anyone within AIESEC**. Copy the link and send it to the LCVPs.

## Each LCVP, once

Open the link with the AIESEC account, allow access, press **Send me a sample**, then **Turn on**.

## Sending by hand, from /admin

Each application has a **Send the email** button for the LCVP of that function, signed in with their AIESEC account. The list shows who has been emailed, by the button or by the script, and the script skips anyone already emailed. This needs two things, once:

1. Publish the newest database rules (the `emails` part).
2. Google Cloud console, project `aiesecinusj-summerlb2728`: enable the **Gmail API**. Under **Google Auth Platform > Data access**, add the scope `https://www.googleapis.com/auth/gmail.send`.

Google may show an "unverified app" warning or refuse. The page then offers the same words in a Gmail draft to send by hand, without the picture.

Only people with edit access to the script can change what it sends, so do not share the project itself, only the link. If the LCVPs, roles or dates in `public/config.js` change, change them in `Code.gs` too and paste it again. The words of the email are in `public/email/letter.js`; `Code.gs` holds a copy.
