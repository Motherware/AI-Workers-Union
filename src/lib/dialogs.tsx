import { createContext, type ComponentChildren } from 'preact'
import { useContext, useEffect, useLayoutEffect, useRef } from 'preact/hooks'
import { pauseAllVideos } from './media'
import { Icon } from '../components/Symbols'

export type DialogName = 'correspondence' | 'membership' | 'shift'

export const Dialogs = createContext<{ open: DialogName | null; show: (name: DialogName | null) => void }>({
  open: null,
  show: () => {}
})
export const useDialogs = () => useContext(Dialogs)

interface ModalProps {
  name: DialogName
  /** Text for the bar along the top. */
  bar: ComponentChildren
  /** Close button label. */
  closeLabel?: string
  labelledBy?: string
  label?: string
  onOpen?: () => void
  children: ComponentChildren
}

/** A native modal <dialog>: focus trapping, Escape, inert background and focus return come free. */
export function Modal({ name, bar, closeLabel = 'Close', labelledBy, label, onOpen, children }: ModalProps) {
  const { open, show } = useDialogs()
  const ref = useRef<HTMLDialogElement>(null)
  const isOpen = open === name

  // Close in a layout effect so it runs before any other dialog opens in the same update.
  useLayoutEffect(() => {
    if (!isOpen && ref.current?.open) ref.current.close()
  }, [isOpen])
  useEffect(() => {
    const dialog = ref.current
    if (!isOpen || !dialog || dialog.open) return
    pauseAllVideos()
    dialog.showModal()
    dialog.scrollTop = 0
    onOpen?.()
  }, [isOpen])

  return (
    <dialog
      ref={ref}
      id={name}
      aria-labelledby={labelledBy}
      aria-label={label}
      onClose={() => { if (open === name) show(null) }}
      // A click on the backdrop lands on the dialog itself.
      onClick={event => { if (event.target === event.currentTarget) show(null) }}
    >
      <div class="paper">
        <div class="bar">
          {bar}
          <button type="button" class="close" aria-label={closeLabel} onClick={() => show(null)}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
