import { useLayoutEffect, useRef, useState } from 'react'
import { Check, FilePenLine, FileText } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import { usePOSTabsStore } from '@/features/pos/stores/usePOSTabsStore'
import {
  FloatingPanelBody,
  FloatingPanelCloseButton,
  FloatingPanelContent,
  FloatingPanelFooter,
  FloatingPanelRoot,
  FloatingPanelTrigger,
  FloatingPanelTriggerTitle,
} from '@/shared/components/ui/floating-panel'

interface POSSummaryPopoverProps {
  className: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

const invoiceFormats = [
  { value: 'A4', label: 'A4', dimensions: '210 x 297 mm', kind: 'sheet' },
  { value: 'A4-right', label: 'A4 Direito', kind: 'sheet' },
  { value: '80mm', label: '80mm', kind: 'roll' },
  { value: '80mm-right', label: '80mm Direito', kind: 'roll' },
  { value: '58mm', label: '58mm', kind: 'roll' },
  { value: '58mm-right', label: '58mm Direito', kind: 'roll' },
] as const

interface POSInvoiceFormatPopoverProps extends POSSummaryPopoverProps {
  onSelectFormat: () => void
}

export function POSInvoiceFormatPopover({
  className,
  isOpen,
  onOpenChange,
  onSelectFormat,
}: POSInvoiceFormatPopoverProps) {
  const selectedInvoiceFormat = usePOSTabsStore((state) => state.activeTabId ? state.draftsByTabId[state.activeTabId]?.invoiceFormat ?? 'A4' : 'A4')
  const updateActiveDraft = usePOSTabsStore((state) => state.updateActiveDraft)
  const selectedInvoiceFormatLabel = invoiceFormats.find(
    (format) => format.value === selectedInvoiceFormat,
  )?.label

  return (
    <FloatingPanelRoot isOpen={isOpen} onOpenChange={onOpenChange}>
      <FloatingPanelTrigger
        className={`${className} ${isOpen ? 'relative z-50' : ''} h-auto flex-col items-start gap-1 border-0 bg-transparent p-0 text-foreground dark:bg-transparent dark:text-foreground`}
        title="Formato da Factura"
      >
        <p className="inline-flex items-center gap-1 font-medium text-foreground text-[0.6875rem] leading-[0.75rem]">
          <FileText aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
          Formato {selectedInvoiceFormatLabel ?? 'A4'}
        </p>
        <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
          <span className="relative inline-flex">
            <span>Formato da Factura</span>
            <FloatingPanelTriggerTitle className="pointer-events-none absolute inset-0">
              Formato da Factura
            </FloatingPanelTriggerTitle>
          </span>
        </p>
      </FloatingPanelTrigger>
      <FloatingPanelContent
        className="w-[18.75rem] rounded-md border-border bg-background shadow-sm dark:border-border dark:bg-background"
      >
        <FloatingPanelBody className="p-4">
          <div className="grid grid-cols-3 gap-2">
            {invoiceFormats.map((format) => {
              const isSelected = selectedInvoiceFormat === format.value

              return (
                <button
                  aria-pressed={isSelected}
                  className={`relative flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-[0.1875rem] border focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 ${isSelected ? 'border-foreground bg-muted' : 'border-border bg-background'}`}
                  key={format.value}
                  onClick={() => {
                    updateActiveDraft((draft) => ({ ...draft, invoiceFormat: format.value }))
                    onSelectFormat()
                  }}
                  type="button"
                >
                  {isSelected && (
                    <span className="absolute right-0 top-0 flex size-3 items-center justify-center rounded-full bg-foreground text-background">
                      <Check aria-hidden="true" size="0.5rem" strokeWidth={2} />
                    </span>
                  )}
                  <svg
                    aria-hidden="true"
                    className="size-8 text-secondary-foreground"
                    fill="none"
                    viewBox="0 0 40 40"
                  >
                    {format.kind === 'sheet' ? (
                      <>
                        <path
                          d="M11 4.5h12l7 7v24H11z"
                          stroke="currentColor"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M23 4.5v7h7"
                          stroke="currentColor"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M15 19h11M15 23h11M15 27h11"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeWidth="1.5"
                        />
                      </>
                    ) : (
                      <>
                        <path
                          d="M13 4.5h14v27l-2 2-2-2-2 2-2-2-2 2-2-2-2 2z"
                          stroke="currentColor"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M16 12h8M16 16h8M16 20h8M16 24h8"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeWidth="1.5"
                        />
                      </>
                    )}
                  </svg>
                  <span className="text-[0.625rem] font-medium leading-3 text-foreground">
                    {format.label}
                  </span>
                  {'dimensions' in format && format.dimensions && (
                    <span className="text-[0.5rem] leading-[0.625rem] text-secondary-foreground">
                      {format.dimensions}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </FloatingPanelBody>
        <FloatingPanelFooter className="justify-start">
          <FloatingPanelCloseButton />
        </FloatingPanelFooter>
      </FloatingPanelContent>
    </FloatingPanelRoot>
  )
}

export function POSInvoiceObservationPopover({
  className,
  isOpen,
  onOpenChange,
}: POSSummaryPopoverProps) {
  const [draftObservation, setDraftObservation] = useState('')
  const observation = usePOSTabsStore((state) => state.activeTabId ? state.draftsByTabId[state.activeTabId]?.observation ?? '' : '')
  const updateActiveDraft = usePOSTabsStore((state) => state.updateActiveDraft)
  const [labelWidth, setLabelWidth] = useState<number>()
  const labelRef = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    const label = labelRef.current
    if (!label) return

    const updateLabelWidth = () => setLabelWidth(label.getBoundingClientRect().width)
    updateLabelWidth()

    const resizeObserver = new ResizeObserver(updateLabelWidth)
    resizeObserver.observe(label)
    return () => resizeObserver.disconnect()
  }, [])

  return (
    <FloatingPanelRoot isOpen={isOpen} onOpenChange={onOpenChange}>
      <FloatingPanelTrigger
        className={`${className} ${isOpen ? 'relative z-50' : ''} h-auto flex-col items-start gap-1 border-0 bg-transparent p-0 text-foreground dark:bg-transparent dark:text-foreground`}
        title="Observação na factura"
      >
        <p
          className="inline-flex items-center gap-1 overflow-hidden font-medium text-foreground text-[0.6875rem] leading-[0.75rem]"
          style={labelWidth === undefined ? undefined : { width: labelWidth }}
        >
          <FilePenLine aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
          <span className="relative min-w-0 flex-1 overflow-hidden whitespace-nowrap">
            {observation || 'Sem observação'}
            {observation && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-3"
                style={{
                  background: `linear-gradient(to right, transparent, ${isOpen ? 'var(--muted)' : 'var(--background)'})`,
                  boxShadow: `-0.125rem 0 0.25rem ${isOpen ? 'var(--muted)' : 'var(--background)'}`,
                }}
              />
            )}
          </span>
        </p>
        <p
          className="text-muted-foreground text-[0.625rem] leading-[0.75rem]"
          ref={labelRef}
        >
          <span className="relative inline-flex">
            <span>Observação na factura</span>
            <FloatingPanelTriggerTitle className="pointer-events-none absolute inset-0">
              Observação na factura
            </FloatingPanelTriggerTitle>
          </span>
        </p>
      </FloatingPanelTrigger>
      <FloatingPanelContent
        className="w-[18.75rem] rounded-md border-border bg-background shadow-sm dark:border-border dark:bg-background"
      >
        <FloatingPanelBody className="flex flex-col gap-2 p-4">
          <Textarea
            autoFocus
            className="min-h-24 rounded-md border-border bg-background text-xs leading-4 focus-visible:border-foreground focus-visible:ring-0 md:text-xs"
            id="invoice-observation"
            onChange={(event) => setDraftObservation(event.target.value)}
            placeholder="Informa aqui uma observação para factura"
            value={draftObservation}
          />
        </FloatingPanelBody>
        <FloatingPanelFooter>
          <FloatingPanelCloseButton />
          <Button
            onClick={() => {
              updateActiveDraft((draft) => ({ ...draft, observation: draftObservation.trim() }))
              onOpenChange(false)
            }}
            type="button"
          >
            Adicionar observação
          </Button>
        </FloatingPanelFooter>
      </FloatingPanelContent>
    </FloatingPanelRoot>
  )
}
