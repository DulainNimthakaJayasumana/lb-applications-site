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
3. Put the site and the rules online:

       npm run build
       npx firebase-tools login
       npx firebase-tools deploy --project YOUR_PROJECT_ID

Applications arrive in the `applications` collection, which only people added to the Firebase project can read. The rules stop accepting them when the deadline passes.

## Add a booklet

A landscape 16:9 PDF whose first page is the cover. Needs Python with PyMuPDF and Pillow.

    py scripts/add-booklet.py igv-b2b "C:/path/to/booklet.pdf"
    npm run build

## Add LB photos

Put them in `public/photos/`, list the file names under `photos` in `public/config.js`, and build. Until then the booklet covers are shown.
