import { cn } from '@/lib/utils'

export interface TeamMember { name: string; role: string; /** Cut-out portrait. Without one, initials are shown. */ image?: string; /** Opens when the box is clicked. */ href?: string }

/** From shadcn studio's Team section 01, cut down to a portrait, a name and a position. Every box is the same size. */
export default function Team({ teamMembers, className }: { teamMembers: TeamMember[]; className?: string }) {
  return (
    <ul className={cn('grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4', className)}>
      {teamMembers.map(({ name, role, image, href }) => {
        const Box = href ? 'a' : 'div'
        return (
          <li key={role} className="flex">
            <Box {...(href && { href, target: '_blank', rel: 'noopener' })}
              className={cn('group flex w-full flex-col overflow-hidden rounded-[22px] bg-white', href && 'transition-shadow duration-300 hover:shadow-[0_0_0_2px_var(--blue)]')}>
              <span className="flex aspect-[480/500] items-end justify-center overflow-hidden bg-[#dcebfc]">
                {image
                  ? <img src={image} alt="" width="480" height="500" loading="lazy" className="w-full origin-bottom transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none" />
                  : <span aria-hidden="true" className="m-auto text-6xl font-semibold tracking-tight text-[#0059bd]">{name.split(' ').map(w => w[0]).join('')}</span>}
              </span>
              <span className="flex flex-col gap-0.5 p-4 sm:px-5">
                <b className="text-[17px] leading-tight font-semibold sm:text-[19px]">{name}</b>
                <span className="text-sm text-[var(--soft)]">{role}</span>
                {href && <span className="sr-only">LinkedIn, opens in a new tab</span>}
              </span>
            </Box>
          </li>
        )
      })}
    </ul>
  )
}
