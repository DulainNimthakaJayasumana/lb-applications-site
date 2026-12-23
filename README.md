# Leadership Body applications, Summer 27.28

The recruitment website of AIESEC in the University of Sri Jayewardenepura. React, TypeScript, Tailwind and Firebase.

    npm install
    npm run dev      # see changes live
    npm run build    # makes the finished website in dist/
    npm test         # checks that the database rules match the questions and deadline
    npm run test:rules   # tries those rules in a local copy of the database (needs Java)

Names, contacts, dates, descriptions and form questions are in `public/config.js`.

## Connect Firebase

1. At https://console.firebase.google.com create a project. Under **Build > Firestore Database**, create a database in production mode.
2. In **Project settings > Your apps**, add a web app. Copy its `projectId` and `apiKey` into `firebase` in `public/config.js`. These two are not secrets: `firestore.rules` protects the data.
3. Publish the rules in the console (see the dashboard section below), then put the site online:

       npm run build
       npx firebase-tools login
       npx firebase-tools deploy --only hosting --project YOUR_PROJECT_ID

Applications arrive in the `applications` collection. The rules stop accepting them when the deadline passes.

## The dashboard at /admin

`public/admin.html` shows the applications to the emails in `access()` in the database rules, after they sign in with Google. The LCP, LCVP Marketing and LCVP TM see every application, the other LCVPs only those for their own function. In the Firebase console:

1. **Authentication > Sign-in method**: turn on Google.
2. **Authentication > Settings > Authorized domains**: add the website's address, without `https://`.
3. **Firestore Database > Rules**: publish `firestore.rules` with the real emails in `access()`.

The real emails are left out of `firestore.rules` because this repository is public. `firebase deploy` would replace the published rules with this copy and lock the team out, so change rules in the console.

## Emails to applicants

See [emails/README.md](emails/README.md).

## Applicants' photos

Saved in Google Drive as "Name - Role, Function.jpg". See [photos/README.md](photos/README.md).

## Add a booklet

A landscape 16:9 PDF whose first page is the cover. Needs Python with PyMuPDF and Pillow.

    py scripts/add-booklet.py igv-b2b "C:/path/to/booklet.pdf"
    npm run build

## Add LB photos

Put them in `public/photos/`, list the file names under `photos` in `public/config.js`, and build. Until then the booklet covers are shown.
