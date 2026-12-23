// Typed access to public/config.js.
export type Fn = {
  id: string; office: 'fo' | 'bo'; name: string; full: string; lcvp: string; about: string
  photo?: string; linkedin?: string; phone?: string; roles?: { name: string; places: number }[]
}
export type Question = {
  id: string; type: 'function' | 'role' | 'choice' | 'multi' | 'text' | 'email' | 'tel' | 'url' | 'long' | 'photo'
  label: string; hint?: string; required?: boolean; auto?: string; place?: string; options?: string[]; only?: Fn['office']
}
type Site = {
  firebase: { projectId: string; apiKey: string }; photoUpload?: string; closes: string; lcp: { name: string; image?: string; href?: string; phone?: string }; photos: string[]; functions: Fn[]; questions: Question[]
  timeline: { date: string; what: string; more: string }[]
}
export const SITE = (window as unknown as { SITE: Site }).SITE
export const FNS = SITE.functions
export const OFFICE = { fo: 'Front Office', bo: 'Back Office' }

const texts = import.meta.glob<string[][]>('./booklets/*.json', { eager: true, import: 'default' })
/** The text of each slide in a function's booklet, or undefined until scripts/add-booklet.py has been run for it. */
export const bookletOf = (id: string) => texts[`./booklets/${id}.json`]

/** Whole days left before applications close: 0 on the last day, negative once closed. */
export const daysLeft = () => Math.floor((Date.parse(SITE.closes + 'T23:59:59+05:30') - Date.now()) / 864e5)
