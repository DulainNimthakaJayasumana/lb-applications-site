// Everything you are likely to edit lives in this file. It is read when the page opens.
// Edit public/config.js and build again, or edit the copy in dist/ and upload it.
window.SITE = {
  // From the Firebase console, under Project settings > Your apps (see README.md).
  firebase: { projectId: 'aiesecinusj-summerlb2728', apiKey: 'AIzaSyC--3ilgMFEejrHv8TSldfEOc5K1hRrphU' },

  // The web address of photos/Code.gs, which saves applicants' photos in Google Drive (see photos/README.md).
  // While this is empty, the form does not ask for a photo.
  photoUpload: 'https://script.google.com/macros/s/AKfycby-tFKU1v3WzEX3-tQLSv_J5XnP-q8jA-lNZvIM_qBsV1eT9ds-FODqz4YdQjxuZ18CyQ/exec',

  // From the booklet. `closes` drives the "days left" line and is the end of that day in Sri Lanka. Change it in firestore.rules and photos/Code.gs too.
  closes: '2027-01-01',
  timeline: [
    { date: '23rd Dec', what: 'Applications open', more: 'Pick a function, read its booklet and fill in the form.' },
    { date: '1st Jan', what: 'Applications close', more: 'Send your application before the day ends.' },
    { date: '1st to 7th Jan', what: 'Interviews', more: 'You get a 20 minute slot with the LCVP, with functional and general questions.' },
    { date: '8th Jan', what: 'Announcement', more: 'The new Leadership Body is announced.' }
  ],

  // The footer shows the phone (WhatsApp) of the LCP and of the LCVP TM.
  lcp: { name: 'Tharuka Gunarathne', phone: '+94 76 757 5568', image: 'team/lcp.webp', href: 'https://www.linkedin.com/in/tharuka-gunarathne-5a16572b5' },

  // LB photos for the opening screen, from public/photos, for example ['team.jpg', 'camp.jpg']. 9 to 15 upright photos look best.
  // While this is empty, the booklet covers are shown.
  photos: [],

  // office: 'fo' = Front Office, 'bo' = Back Office. Every function gets the same size tile.
  // Optional: photo (a cut-out in public/team, 480 x 500, without it the box shows initials), linkedin, phone (WhatsApp), roles [{ name, places }]. Without roles, the form asks applicants to type the role they want.
  functions: [
    { id: 'igt-mir', office: 'fo', name: 'iGT M & IR', full: 'Incoming Global Talent, Matching & International Relations', lcvp: 'Dinithi Muthukumarana',
      photo: 'team/igt-mir.webp', linkedin: 'https://www.linkedin.com/in/dinithi-muthukumarana-636594348', phone: '+94 70 498 2264',
      roles: [{ name: 'Matching Team Leader', places: 4 }, { name: 'IR Team Leader', places: 2 }],
      about: 'Match interns from around the world with companies in Sri Lanka, and build relationships with the AIESEC entities that send them.' },
    { id: 'igt-b2b', office: 'fo', name: 'iGT B2B & CXP', full: 'Incoming Global Talent, B2B & Customer Experience', lcvp: 'Thrinayani Selvanathan',
      photo: 'team/igt-b2b.webp', linkedin: 'https://www.linkedin.com/in/thrinayanis', phone: '+94 77 968 0928',
      roles: [{ name: 'B2B Team Leader', places: 2 }, { name: 'B2B Specialist', places: 2 }, { name: 'CXP Team Leader', places: 1 }, { name: 'CXP Specialist', places: 1 }, { name: 'Campaign Strategist', places: 1 }],
      about: 'Bring companies on board to host international interns, then look after both sides while the internship runs.' },
    { id: 'igv-mir', office: 'fo', name: 'iGV M & IR', full: 'Incoming Global Volunteer, Matching & International Relations', lcvp: 'Neha Shanaz',
      photo: 'team/igv-mir.webp', linkedin: 'https://www.linkedin.com/in/neha-shanaz', phone: '+94 77 322 2004',
      roles: [{ name: 'Matching Manager', places: 1 }, { name: 'IR Manager', places: 1 }, { name: 'Matching Team Leader', places: 4 }, { name: 'IR Team Leader', places: 3 }, { name: 'Campaign Strategist', places: 1 }],
      about: 'Work with AIESEC entities abroad to find volunteers, and match each one with the right project here.' },
    { id: 'igv-b2b', office: 'fo', name: 'iGV B2B', full: 'Incoming Global Volunteer, B2B', lcvp: 'Sheshani Silva',
      photo: 'team/igv-b2b.webp', linkedin: 'https://www.linkedin.com/in/sheshani-silva-560a09368', phone: '+94 75 735 0659',
      roles: [{ name: 'Team Leader', places: 4 }],
      about: 'Find the schools, NGOs and projects in Sri Lanka that international volunteers come to work with.' },
    { id: 'igv-cxp', office: 'fo', name: 'iGV CXP', full: 'Incoming Global Volunteer, Customer Experience', lcvp: 'Thakshika Fernando',
      photo: 'team/igv-cxp.webp', linkedin: 'https://www.linkedin.com/in/thakshika-fernando-796991382', phone: '+94 77 271 3251',
      roles: [{ name: 'CXP Manager', places: 1 }, { name: 'Document Specialist', places: 1 }, { name: 'Team Leader', places: 4 }],
      about: 'Take care of volunteers from the day they are accepted to the day they fly home.' },
    { id: 'ogta', office: 'fo', name: 'oGTa', full: 'Outgoing Global Talent', lcvp: 'Pumuthu Weerakoon',
      photo: 'team/ogta.webp', linkedin: 'https://www.linkedin.com/in/pumuthu-weerakoon', phone: '+94 76 102 0132',
      roles: [{ name: 'Digital Marketing Team Leader', places: 2 }, { name: 'Physical Marketing Team Leader', places: 1 }, { name: 'Customer Relations Team Leader', places: 4 }, { name: 'International Relations Team Leader', places: 2 }],
      about: 'Send students abroad on professional internships, and guide them through every stage of getting there.' },
    { id: 'ogte', office: 'fo', name: 'oGTe', full: 'Outgoing Global Teacher', lcvp: 'Imaya Jayarathna',
      photo: 'team/ogte.webp', linkedin: 'https://www.linkedin.com/in/imaya-jayarathna-024169413', phone: '+94 77 667 4606',
      roles: [{ name: 'Digital Marketing Team Leader', places: 2 }, { name: 'Physical Marketing Team Leader', places: 1 }, { name: 'Customer Relations Team Leader', places: 4 }, { name: 'International Relations Team Leader', places: 2 }],
      about: 'Send students abroad to teach, and guide them through every stage of getting there.' },
    { id: 'ogv-b2c', office: 'fo', name: 'oGV B2C', full: 'Outgoing Global Volunteer, B2C', lcvp: 'Disen Sathnidu',
      photo: 'team/ogv-b2c.webp', linkedin: 'https://www.linkedin.com/in/disen-sathnidu-19a8b52b0', phone: '+94 76 476 1285',
      roles: [{ name: 'B2C Manager', places: 1 }, { name: 'Digital Marketing Team Leader', places: 2 }, { name: 'Physical Marketing Team Leader', places: 1 }],
      about: 'Introduce students to volunteering abroad and answer their first questions.' },
    { id: 'ogv-ps', office: 'fo', name: 'oGV PS', full: 'Outgoing Global Volunteer, PS', lcvp: 'Niyoma Bodinie',
      photo: 'team/ogv-ps.webp', linkedin: 'https://www.linkedin.com/in/niyoma', phone: '+94 77 081 2900',
      roles: [{ name: 'IR Strategist', places: 1 }, { name: 'PS Team Leader', places: 3 }],
      about: 'Support students who want to volunteer abroad until they are ready for their exchange.' },
    { id: 'mkt', office: 'bo', name: 'Marketing', full: 'Jayewardenepura Showcasing Team', lcvp: 'Dulain Jayasumana',
      photo: 'team/mkt.webp', linkedin: 'https://www.linkedin.com/in/dulain-jayasumana',
      about: 'Bring ideas to life through graphics, photography, videography and content, and show the stories and impact of AIESEC in USJ.',
      phone: '+94 70 150 6924',
      roles: [{ name: 'Art Director', places: 2 }, { name: 'Production Head', places: 1 }, { name: 'Content Lead', places: 1 }, { name: 'HR Specialist', places: 1 }] },
    { id: 'pr-im', office: 'bo', name: 'PR & IM', full: 'Public Relations & Information Management', lcvp: 'Abiram Mathivathanan',
      photo: 'team/pr-im.webp', linkedin: 'https://www.linkedin.com/in/abiram-mathivathanan', phone: '+94 74 129 3233',
      roles: [{ name: 'Internal Relations TL', places: 1 }, { name: 'External PR TL', places: 1 }, { name: 'Strategic Alliances TL', places: 1 }, { name: 'Creative Communications TL', places: 1 }, { name: 'Public Impact TL', places: 1 }, { name: 'IM & Analytics TL', places: 1 }, { name: 'Strategic Collab Specialist', places: 1 }, { name: 'People & Culture Coordinator', places: 1 }],
      about: 'Build the name of AIESEC in USJ through media, events and outside relationships, and keep our information in order.' },
    { id: 'bd', office: 'bo', name: 'BD', full: 'Business Development', lcvp: 'Migara Wijewardana',
      photo: 'team/bd.webp', linkedin: 'https://www.linkedin.com/in/migara-wijewardana-379a962b6', phone: '+94 71 013 1784',
      roles: [{ name: 'Entity Strategy TL', places: 3 }, { name: 'iCX Partnership TL', places: 1 }, { name: 'oGX Partnership TL', places: 1 }, { name: 'Partnership Marketing TL', places: 1 }],
      about: 'Win the partners and sponsors who help our projects and events happen.' },
    { id: 'fnl', office: 'bo', name: 'FnL', full: 'Finance & Legal', lcvp: 'Nimna Tharushika',
      photo: 'team/fnl.webp', linkedin: 'https://www.linkedin.com/in/nimna-tharushika-kandauda-arachchige-98543a316', phone: '+94 71 352 1556',
      roles: [{ name: 'Product Specialist', places: 1 }, { name: 'Logistics Specialist', places: 1 }],
      about: 'Keep the money and the paperwork right, from budgets and payments to contracts.' },
    { id: 'ed', office: 'bo', name: 'ED', full: 'Expansions Development', lcvp: 'Anupam Hettiarachchi',
      photo: 'team/ed.webp', linkedin: 'https://www.linkedin.com/in/anupam-hettiarachchi-433459221', phone: '+94 77 570 4011',
      roles: [{ name: 'Expansions Specialist', places: 1 }, { name: 'Operations Specialist', places: 1 }, { name: 'MX Specialist', places: 1 }, { name: 'BD & Finance Specialist', places: 1 }],
      about: 'Take AIESEC to new places and help young teams there find their feet.' },
    { id: 'tm', office: 'bo', name: 'TM', full: 'Talent Management', lcvp: 'Tuvini Ranchagoda',
      photo: 'team/tm.webp', linkedin: 'https://www.linkedin.com/in/tuvini-ranchagoda-891a63332', phone: '+94 76 467 9438',
      roles: [{ name: 'HR Manager', places: 1 }, { name: 'Member Engagement TL', places: 2 }, { name: 'Talent & MXP TL', places: 2 }, { name: 'Content Strategist', places: 1 }, { name: 'Campaign TL', places: 2 }],
      about: 'Recruit, train and look after the members who make everything else possible.' }
  ],

  // The application form, one question per screen. {name} and {fn} are filled in from earlier answers.
  // only: 'bo' asks a question only when the chosen function is Back Office ('fo' for Front Office).
  // type: 'function' | 'role' | 'choice' | 'multi' (a choice with several answers) | 'text' | 'email' | 'tel' | 'url' | 'long' | 'photo'.
  // A 'photo' goes to Google Drive, not to the database, so it is not in firestore.rules.
  // 'role' offers the chosen function's roles, or a text box when that function lists none.
  // After applications start arriving, do not rename an id. The ids are also listed in firestore.rules.
  questions: [
    { id: 'first_choice', type: 'function', label: 'Which function do you want to join?', hint: 'To apply for more than one, send a separate application for each.', required: true },
    { id: 'role', type: 'role', label: 'Which role in {fn}?', hint: 'The booklet describes each role.', required: true },
    { id: 'front_office', type: 'choice', only: 'bo', label: 'What is your current front office?', required: true, options: ['iGT', 'iGV', 'oGT', 'oGV'] },
    { id: 'back_office', type: 'multi', only: 'bo', label: 'What are your current back offices?', hint: 'Choose all that apply.', required: true, options: ['MKT', 'BD', 'PR', 'TM', 'ED', 'FnL'] },
    { id: 'name', type: 'text', label: 'What is your full name?', required: true, auto: 'name' },
    { id: 'email', type: 'email', label: 'Hi {name}, what is your email address?', required: true, auto: 'email', place: 'name@example.com' },
    { id: 'phone', type: 'tel', label: 'What is your WhatsApp number?', required: true, auto: 'tel', place: '07X XXX XXXX' },
    { id: 'faculty', type: 'text', label: 'Which faculty are you in?', required: true },
    { id: 'year', type: 'choice', label: 'Which academic year are you in?', required: true, options: ['1st year', '2nd year', '3rd year', '4th year'] },
    { id: 'current_role', type: 'text', label: 'What is your current role in AIESEC in USJ?', hint: 'Include your function, for example “Member, TM”.', required: true },
    { id: 'why', type: 'long', label: 'Why do you want to lead in {fn}?', required: true },
    { id: 'experience', type: 'long', label: 'What have you done that prepares you for this?', hint: 'AIESEC, university, school or work all count.', required: true },
    { id: 'idea', type: 'long', label: 'What is one thing you would change or start in {fn}?', required: true },
    { id: 'hours', type: 'choice', label: 'How many hours a week can you give?', required: true, options: ['Under 5', '5 to 10', '10 to 15', 'More than 15'] },
    { id: 'photo', type: 'photo', label: 'Add a photo of yourself', hint: 'A clear, recent photo of your face. JPG or PNG.', required: true },
    { id: 'cv', type: 'url', label: 'Do you have a CV to share?', hint: 'Paste a Google Drive link and set it so anyone with the link can view.', place: 'https://' }
  ]
};
