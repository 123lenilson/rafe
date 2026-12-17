import { FileText, Home, ShoppingCart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  FloatingPanelCloseButton,
  FloatingPanelContent,
  FloatingPanelRoot,
  FloatingPanelTrigger,
  FloatingPanelTitle,
  FloatingPanelTriggerTitle,
} from '@/shared/components/ui/floating-panel'

interface POSActivePagePopoverProps {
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

export function POSActivePagePopover({
  className,
  isOpen,
  onOpenChange,
}: POSActivePagePopoverProps) {
  const navigate = useNavigate()

  return (
    <FloatingPanelRoot isOpen={isOpen} onOpenChange={onOpenChange}>
      <FloatingPanelTrigger
        aria-pressed={isOpen}
        className={`${className} ${isOpen ? 'relative z-50' : ''} h-auto flex-col items-start gap-1 border-0 bg-transparent p-0 text-foreground dark:bg-transparent dark:text-foreground`}
        title="Página Activa"
      >
        <p className="inline-flex items-center gap-1 font-medium text-foreground text-[0.6875rem] leading-[0.75rem]">
          <ShoppingCart aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
          POS
        </p>
        <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
          <span className="relative inline-flex">
            <span>Página Activa</span>
            <FloatingPanelTriggerTitle className="pointer-events-none absolute inset-0">
              Página Activa
            </FloatingPanelTriggerTitle>
          </span>
        </p>
      </FloatingPanelTrigger>
      <FloatingPanelContent
        className="w-[25rem] overflow-hidden rounded-md border-border bg-background p-0 shadow-sm dark:border-border dark:bg-background"
        showTitle={false}
      >
        <div className="flex">
          <nav
            aria-label="Navegação do POS"
            className="flex shrink-0 flex-col gap-1.5 bg-sidebar pl-2 pr-6 py-6"
          >
            <FloatingPanelTitle className="bg-sidebar px-2">
              Página Activa
            </FloatingPanelTitle>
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
            <FloatingPanelCloseButton className="self-start rounded-sm px-2 py-2" />
          </nav>
          <div aria-label="Área de conteúdo do POS" className="min-w-0 flex-1" />
        </div>
      </FloatingPanelContent>
    </FloatingPanelRoot>
  )
}
