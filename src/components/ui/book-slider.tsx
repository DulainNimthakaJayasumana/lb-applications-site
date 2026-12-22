import { forwardRef, type ReactNode } from 'react'
import HTMLFlipBook from 'react-pageflip'

export type BookHandle = { pageFlip(): { flipNext(): void; flipPrev(): void } | undefined }
type Props = { pages: ReactNode[]; width: number; height: number; single: boolean; startPage: number; onPage: (n: number) => void }

/** A book whose pages turn by dragging, swiping or clicking a corner. Change its `key` to resize it. */
const Book = forwardRef<BookHandle, Props>(({ pages, width, height, single, startPage, onPage }, ref) => (
  <HTMLFlipBook
    ref={ref} className="" style={{}} width={width} height={height} size="fixed"
    minWidth={width} maxWidth={width} minHeight={height} maxHeight={height}
    maxShadowOpacity={0.5} drawShadow showCover={!single} usePortrait={single} startPage={startPage}
    flippingTime={matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 750}
    startZIndex={0} autoSize mobileScrollSupport clickEventForward useMouseEvents swipeDistance={24}
    showPageCorners disableFlipByClick={false} onFlip={(e: { data: number }) => onPage(e.data)}
  >
    {pages.map((page, i) => <div className="page" key={i}>{page}</div>)}
  </HTMLFlipBook>
))

export default Book
