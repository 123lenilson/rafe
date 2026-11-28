import { useLayoutEffect, useRef, useState } from 'react'
import { Check, FilePenLine, FileText, Home, ShoppingCart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover'

interface POSSummaryPopoverProps {
  className: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

const posNavigationItems = [
  { label: 'Home', icon: Home },
  { label: 'POS', icon: ShoppingCart, isActive: true },
  { label: 'Factura-Proforma', icon: FileText },
  { label: 'Factura', icon: FileText },
  { label: 'Orçamento', icon: FileText },
  { label: 'Nota de Crédito', icon: FileText },
  { label: 'Recibo', icon: FileText },
]

const invoiceFormats = [
  { value: 'A4', label: 'A4', dimensions: '210 x 297 mm', kind: 'sheet' },
  { value: 'A4-right', label: 'A4 Direito', kind: 'sheet' },
  { value: '80mm', label: '80mm', kind: 'roll' },
  { value: '80mm-right', label: '80mm Direito', kind: 'roll' },
  { value: '58mm', label: '58mm', kind: 'roll' },
  { value: '58mm-right', label: '58mm Direito', kind: 'roll' },
] as const

export function POSActivePagePopover({
  className,
  isOpen,
  onOpenChange,
}: POSSummaryPopoverProps) {
  const navigate = useNavigate()

  return (
    <Popover onOpenChange={onOpenChange} open={isOpen}>
      <PopoverTrigger asChild>
        <button
          aria-pressed={isOpen}
          className={className}
          type="button"
        >
          <p className="inline-flex items-center gap-1 font-medium text-foreground text-[0.6875rem] leading-[0.75rem]">
            <ShoppingCart aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
            POS
          </p>
          <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
            Página Activa
          </p>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[25rem] overflow-hidden rounded-md border border-border bg-background p-0 shadow-sm"
        side="bottom"
        sideOffset={4}
      >
        <div className="flex">
          <nav
            aria-label="Navegação do POS"
            className="flex shrink-0 flex-col gap-1.5 bg-sidebar pl-2 pr-6 py-6"
          >
            {posNavigationItems.map((item) => (
              <button
                aria-current={item.isActive ? 'page' : undefined}
                className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-sm px-2 py-2 text-left text-xs text-foreground hover:bg-border focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 ${item.isActive ? 'bg-border font-medium' : ''}`}
                key={item.label}
                onClick={item.label === 'Home' ? () => navigate('/dashboard') : undefined}
                type="button"
              >
                <item.icon aria-hidden="true" size="1rem" strokeWidth={1.75} />
                {item.label}
              </button>
            ))}
          </nav>
          <div aria-label="Área de conteúdo do POS" className="min-w-0 flex-1" />
        </div>
      </PopoverContent>
    </Popover>
  )
}

interface POSInvoiceFormatPopoverProps extends POSSummaryPopoverProps {
  onSelectFormat: () => void
}

export function POSInvoiceFormatPopover({
  className,
  isOpen,
  onOpenChange,
  onSelectFormat,
}: POSInvoiceFormatPopoverProps) {
  const [selectedInvoiceFormat, setSelectedInvoiceFormat] = useState<string | null>('A4')
  const selectedInvoiceFormatLabel = invoiceFormats.find(
    (format) => format.value === selectedInvoiceFormat,
  )?.label

  return (
    <Popover onOpenChange={onOpenChange} open={isOpen}>
      <PopoverTrigger asChild>
        <button
          aria-pressed={isOpen}
          className={className}
          type="button"
        >
          <p className="inline-flex items-center gap-1 font-medium text-foreground text-[0.6875rem] leading-[0.75rem]">
            <FileText aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
            Formato {selectedInvoiceFormatLabel ?? 'A4'}
          </p>
          <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
            Formato da Factura
          </p>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="Contentor do formato da factura"
        className="w-[18.75rem] rounded-md border border-border bg-background p-4 shadow-sm"
        side="bottom"
        sideOffset={4}
      >
        <p className="mb-3 text-[0.625rem] leading-3 text-secondary-foreground">
          {selectedInvoiceFormatLabel
            ? `O formato da folha para imprimir a factura é ${selectedInvoiceFormatLabel}.`
            : 'Seleciona o formato da folha para imprimir a factura.'}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {invoiceFormats.map((format) => {
            const isSelected = selectedInvoiceFormat === format.value

            return (
              <button
                aria-pressed={isSelected}
                className={`relative flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-[0.1875rem] border focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 ${isSelected ? 'border-foreground bg-muted' : 'border-border bg-background'}`}
                key={format.value}
                onClick={() => {
                  setSelectedInvoiceFormat(format.value)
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
                {format.dimensions && (
                  <span className="text-[0.5rem] leading-[0.625rem] text-secondary-foreground">
                    {format.dimensions}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function POSInvoiceObservationPopover({
  className,
  isOpen,
  onOpenChange,
}: POSSummaryPopoverProps) {
  const [draftObservation, setDraftObservation] = useState('')
  const [observation, setObservation] = useState('')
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
    <Popover onOpenChange={onOpenChange} open={isOpen}>
      <PopoverTrigger asChild>
        <button
          aria-pressed={isOpen}
          className={className}
          type="button"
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
            Observação na factura
          </p>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="Observação na factura"
        className="w-[18.75rem] rounded-md border border-border bg-background p-4 shadow-sm"
        side="bottom"
        sideOffset={4}
      >
        <div className="flex flex-col gap-2">
          <label
            className="text-xs font-medium text-foreground"
            htmlFor="invoice-observation"
          >
            Informa aqui uma observação para factura
          </label>
          <Textarea
            className="min-h-24 rounded-md border-border bg-background text-xs leading-4 focus-visible:border-foreground focus-visible:ring-0 md:text-xs"
            id="invoice-observation"
            onChange={(event) => setDraftObservation(event.target.value)}
            value={draftObservation}
          />
          <Button
            className="self-end"
            onClick={() => {
              setObservation(draftObservation.trim())
              onOpenChange(false)
            }}
            type="button"
          >
            Adicionar observação
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
