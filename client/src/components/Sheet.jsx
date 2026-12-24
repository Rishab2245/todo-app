import { useEffect, useRef } from 'react'
import { CloseIcon } from './Icons.jsx'

// Bottom sheet on phones, centred dialog on larger screens.
// The native <dialog> gives us the focus trap, Escape and the backdrop.
export default function Sheet({ title, onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('[data-autofocus]')?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="sheet-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onMouseDown={(event) => event.target === ref.current && onClose()}
      className="mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain bg-white text-ink backdrop:bg-black/25 sm:mx-auto sm:my-auto sm:max-w-md"
    >
      <div className="px-6 pt-6 pb-8">
        <header className="flex items-center justify-between">
          <h2 id="sheet-title" className="text-lg leading-6.75 font-medium">
            {title}
          </h2>
          <button onClick={onClose} aria-label="Close" className="-m-2.5 p-2.5">
            <CloseIcon />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
