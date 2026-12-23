# Applicants' photos

The form asks for a photo before the CV. `Code.gs` is a Google Apps Script that saves it in a Google Drive folder as `Name - Role, Function.jpg`, for example `Nethmi Perera - Art Director, Marketing.jpg`. The function is included because several functions have a role called "Team Leader". Sending the same application again replaces the photo.

## Set up once

Use a Google account that can add files to the folder.

1. In Drive, open the folder's **Share** settings and set **General access** to **Restricted**. Add only the people who should see the photos.
2. Open https://script.google.com and make a new project, separate from the emails one. Replace `Code.gs` with this one and put the folder's ID (the end of its link) in `FOLDER`. In **Project Settings**, tick **Show "appsscript.json"**, then replace that file too.
3. In the editor, pick `setup` and press **Run**. Allow access. It logs the folder's name.
4. **Deploy > New deployment > Web app**. Execute as **Me**, access **Anyone**. Copy the web app link, which ends in `/exec`.
5. Put the link in `photoUpload` in `public/config.js` and publish the website. Until then the form does not ask for a photo.

If **Anyone** is not offered, the AIESEC account does not allow it. Share the folder with a personal Google account as an editor and do steps 2 to 4 with that one.

After changing the script, use **Deploy > Manage deployments > Edit > New version**, which keeps the same link.

The application is saved before the photo. If the photo fails, the applicant is told and can try again, and the application is never lost. The link is public, so the script only accepts JPEG photos of limited size, and stops when applications close.
