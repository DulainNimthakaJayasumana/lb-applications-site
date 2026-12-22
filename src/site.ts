// Typed access to public/config.js.
export type Fn = {
  id: string; office: 'fo' | 'bo'; name: string; full: string; lcvp: string; about: string
  photo?: string; linkedin?: string; phone?: string; email?: string; roles?: { name: string; places: number }[]
}
export type Question = {
  id: string; type: 'function' | 'role' | 'choice' | 'text' | 'email' | 'tel' | 'url' | 'long'
  label: string; hint?: string; required?: boolean; auto?: string; place?: string; options?: string[]
}
type Site = {
  firebase: { projectId: string; apiKey: string }; closes: string; lcp: { name: string; image?: string; href?: string; phone?: string; email?: string }; photos: string[]; functions: Fn[]; questions: Question[]
  timeline: { date: string; what: string; more: string }[]
}
export const SITE = (window as unknown as { SITE: Site }).SITE
export const FNS = SITE.functions
export const OFFICE = { fo: 'Front Office', bo: 'Back Office' }

const texts = import.meta.glob<string[][]>('./booklets/*.json', { eager: true, import: 'default' })
/** The text of each slide in a function's booklet, or undefined until scripts/add-booklet.py has been run for it. */
export const bookletOf = (id: string) => texts[`./booklets/${id}.json`]

// Applicants read a function's booklet to the last page before they can apply for it.
const READ = 'usj-lb-2728-read'
const read = new Set<string>()
try { for (const id of JSON.parse(localStorage.getItem(READ) || '[]')) read.add(id) } catch { /* private mode or damaged */ }
export const hasRead = (id: string) => read.has(id)
export const mustRead = (id?: string) => !!id && !!bookletOf(id) && !read.has(id)
export function markRead(id: string) {
  read.add(id)
  try { localStorage.setItem(READ, JSON.stringify([...read])) } catch { /* private mode */ }
}

/** Whole days left before applications close: 0 on the last day, negative once closed. */
export const daysLeft = () => Math.floor((Date.parse(SITE.closes + 'T23:59:59+05:30') - Date.now()) / 864e5)
