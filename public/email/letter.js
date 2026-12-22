// The email every applicant gets. /admin loads this file. emails/Code.gs holds an exact copy, which `npm test` checks.
function letter(name, fn, role) {
  const site = 'https://summer-lb-applications-site.vercel.app', interviews = '1st to 7th January'
  // Applicants type their own name, so only letters go into the email.
  const first = (name.trim().split(/\s+/)[0] || '').replace(/[^\p{L}\p{M}'-]/gu, '').slice(0, 30) || 'there'
  const safe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const title = fn.id === 'mkt' ? 'Marketing' : fn.full // the site calls Marketing by its team name
  const tel = fn.phone.replace(/[^\d+]/g, '')
  const lines = [`Thank you for applying to join the Leadership Body. We have received your application for ${fn.name}${role ? ` (${role})` : ''}.`,
    `The next step is your interview. Interviews run from ${interviews}, and I will contact you to set your time.`]
  const p = 'margin:0 0 18px;font-size:16px;line-height:1.55;color:#1d1d1f', a = 'color:#0066cc;text-decoration:underline'
  return {
    subject: `We received your application for ${fn.name}`,
    text: [`Hi ${first},`, ...lines, 'See you at the interview!', `Best regards,\n${fn.lcvp}\nLocal Committee Vice President\n${title}\nTerm 27.28\nAIESEC in University of Sri Jayewardenepura\nMobile: ${fn.phone}\nLinkedIn: ${fn.linkedin}\nWebsite: www.aiesec.lk`].join('\n\n'),
    html: `<!DOCTYPE html><html lang="en"><body style="margin:0;padding:0;background:#f5f5f7">
<div style="display:none;max-height:0;overflow:hidden">Thank you for applying. Interviews run from ${interviews}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:Inter,'Helvetica Neue',Helvetica,Arial,sans-serif">
<tr><td><img src="${site}/email/header.jpg" width="600" alt="AIESEC in USJ. Step up. Leadership Body, Summer 27.28" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:36px 36px 8px">
<h1 style="margin:0 0 22px;font-size:26px;line-height:1.2;letter-spacing:-.02em;color:#1d1d1f">We received your application.</h1>
<p style="${p}">Hi ${safe(first)},</p>
${lines.map(l => `<p style="${p}">${safe(l)}</p>`).join('\n')}
<p style="${p}">See you at the interview!</p>
</td></tr>
<tr><td style="padding:8px 36px 36px;font-size:14px;line-height:1.6;color:#1d1d1f">
<p style="margin:0 0 12px;font-size:16px">Best regards,</p>
<b style="font-size:18px;color:#037ef3">${safe(fn.lcvp)}</b><br>Local Committee Vice President<br>${safe(title)}<br>Term 27.28<br><span style="color:#037ef3">AIESEC in University of Sri Jayewardenepura</span><br>
<img src="${site}/email/aiesec.png" width="190" alt="AIESEC" style="display:block;width:190px;height:auto;margin:14px 0 10px;border:0">
Mobile: <a href="tel:${tel}" style="${a}">${fn.phone}</a><br>LinkedIn: <a href="${fn.linkedin}" style="${a}">${safe(fn.lcvp)}</a><br>Website: <a href="https://www.aiesec.lk" style="${a}">www.aiesec.lk</a>
</td></tr></table></td></tr></table></body></html>`,
  }
}
