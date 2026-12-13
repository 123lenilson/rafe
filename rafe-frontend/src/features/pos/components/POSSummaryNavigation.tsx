import { BadgePercent, UserRound } from 'lucide-react'
import { faCashRegister } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
} from 'react'
import { toast } from 'sonner'
import {
  FloatingPanelBody,
  FloatingPanelCloseButton,
  FloatingPanelContent,
  FloatingPanelFooter,
  FloatingPanelRoot,
  FloatingPanelTrigger,
  FloatingPanelTriggerTitle,
} from '@/shared/components/ui/floating-panel'
import {
  POSCustomerSelector,
  type POSCustomer,
} from '@/features/pos/components/POSCustomerSelector'
import { POSDiscountEditor } from '@/features/pos/components/POSDiscountEditor'
import {
  POSInvoiceFormatPopover,
  POSInvoiceObservationPopover,
} from '@/features/pos/components/POSSummaryNavigationPopovers'
import { POSActivePagePopover } from '@/features/pos/components/POSActivePagePopover'
import { usePOSCartStore } from '@/features/pos/stores/usePOSCartStore'
import { usePOSTabsStore } from '@/features/pos/stores/usePOSTabsStore'
import {
  calculateMaximumDiscountInCents,
  formatKwanza,
  parseCartItemPriceInCents,
} from '@/features/pos/utils/posCartFormatters'

export type POSSummaryLink =
  | 'pos'
  | 'customer'
  | 'discount'
  | 'invoice-format'
  | 'invoice-observation'
  | 'cash-register'

interface POSSummaryNavigationProps {
  selectedLink: POSSummaryLink | null
  selectedCustomer: POSCustomer
  onSelectCustomer: (customer: POSCustomer) => void
  onSelectLink: Dispatch<SetStateAction<POSSummaryLink | null>>
  onOpenCashRegister: () => void
  totalIliquidoInCents: number
  invoiceDiscountFormatted: string
  discountEditRequest: number
  onRequestDiscountEdit: () => void
}

const buttonClassName =
  'min-w-0 rounded-md px-2 py-1 text-left focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2'
export function POSSummaryNavigation({
  selectedLink,
  selectedCustomer,
  onSelectCustomer,
  onSelectLink,
  onOpenCashRegister,
  totalIliquidoInCents,
  invoiceDiscountFormatted,
  discountEditRequest,
  onRequestDiscountEdit,
}: POSSummaryNavigationProps) {
  const discount = usePOSTabsStore((state) => state.activeTabId ? state.draftsByTabId[state.activeTabId]?.discount ?? null : null)
  const activeTabId = usePOSTabsStore((state) => state.activeTabId)
  const setDiscount = usePOSCartStore((state) => state.setDiscount)
  const previousDiscountState = useRef({
    activeTabId,
    discount,
    totalIliquidoInCents,
  })
  const maximumDiscountInCents = calculateMaximumDiscountInCents(
    totalIliquidoInCents,
  )
  const isDiscountDisabled = totalIliquidoInCents === 0
  useEffect(() => {
    const previous = previousDiscountState.current
    if (previous.activeTabId !== activeTabId) {
      previousDiscountState.current = { activeTabId, discount, totalIliquidoInCents }
      return
    }
    const currentDiscountValue = discount?.type === 'money'
      ? parseCartItemPriceInCents(discount.value)
      : null
    const previousDiscountValue = previous.discount?.type === 'money'
      ? parseCartItemPriceInCents(previous.discount.value)
      : null

    if (
      totalIliquidoInCents > 0 &&
      previous.totalIliquidoInCents !== totalIliquidoInCents &&
      previousDiscountValue !== null &&
      (currentDiscountValue === null || currentDiscountValue < previousDiscountValue)
    ) {
      toast.warning('Limite de desconto actualizado', {
        description: `Só pode aplicar desconto até ${formatKwanza(maximumDiscountInCents)}`,
      })
    }

    previousDiscountState.current = { activeTabId, discount, totalIliquidoInCents }
  }, [activeTabId, discount, maximumDiscountInCents, totalIliquidoInCents])

  useEffect(() => {
    if (totalIliquidoInCents === 0 && selectedLink === 'discount') {
      onSelectLink(null)
    }
  }, [onSelectLink, selectedLink, totalIliquidoInCents])

  function getButtonClassName(link: POSSummaryLink) {
    const isDisabled = link === 'discount' && isDiscountDisabled
    const stateClassName = isDisabled
      ? 'cursor-not-allowed text-muted-foreground'
      : selectedLink === link
        ? 'cursor-pointer bg-muted'
        : 'cursor-pointer bg-transparent hover:bg-muted'
    return `${buttonClassName} ${stateClassName}`
  }

  function handlePopoverOpenChange(link: POSSummaryLink, open: boolean) {
    if (open) {
      onSelectLink(link)
    } else {
      onSelectLink((currentLink) => (currentLink === link ? null : currentLink))
    }
  }

  return (
    <nav
      aria-label="Resumo da operação POS"
      className="flex w-full items-center justify-center gap-6"
    >
      <POSActivePagePopover
        key={`${activeTabId ?? 'no-active-tab'}-pagina-activa`}
        className={getButtonClassName('pos')}
        isOpen={selectedLink === 'pos'}
        onOpenChange={(open) => handlePopoverOpenChange('pos', open)}
      />
      <FloatingPanelRoot
        isOpen={selectedLink === 'customer'}
        onOpenChange={(open) => handlePopoverOpenChange('customer', open)}
      >
        <FloatingPanelTrigger
          aria-pressed={selectedLink === 'customer'}
          className={`${getButtonClassName('customer')} ${selectedLink === 'customer' ? 'relative z-50' : ''} h-auto flex-col items-start gap-1 border-0 bg-transparent p-0 text-foreground dark:bg-transparent dark:text-foreground`}
          title="Cliente Selecionado"
        >
          <p className="inline-flex items-center gap-1 font-medium text-foreground text-[0.6875rem] leading-[0.75rem]">
            <UserRound aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
            {selectedCustomer.name}
          </p>
          <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
            <span className="relative inline-flex">
              <span>Cliente Selecionado</span>
              <FloatingPanelTriggerTitle className="pointer-events-none absolute inset-0">
                Cliente Selecionado
              </FloatingPanelTriggerTitle>
            </span>
          </p>
        </FloatingPanelTrigger>
        <FloatingPanelContent
          className="w-[18.75rem] overflow-visible rounded-md border-border bg-background shadow-sm dark:border-border dark:bg-background"
        >
          <POSCustomerSelector
            key={`${activeTabId ?? 'no-active-tab'}-cliente`}
            onSelectCustomer={(customer) => {
              onSelectCustomer(customer)
              onSelectLink(null)
            }}
            selectedCustomer={selectedCustomer}
          />
          <FloatingPanelFooter className="-mt-1 justify-start">
            <FloatingPanelCloseButton className="rounded-sm px-2 py-2" />
          </FloatingPanelFooter>
        </FloatingPanelContent>
      </FloatingPanelRoot>
      <FloatingPanelRoot
        isOpen={selectedLink === 'discount'}
        onOpenChange={(open) => {
          if (open && discount) onRequestDiscountEdit()
          handlePopoverOpenChange('discount', open)
        }}
      >
        <FloatingPanelTrigger
          aria-pressed={selectedLink === 'discount'}
          className={`${getButtonClassName('discount')} ${selectedLink === 'discount' ? 'relative z-50' : ''} h-auto flex-col items-start gap-1 border-0 bg-transparent p-0 text-foreground dark:bg-transparent dark:text-foreground`}
          disabled={isDiscountDisabled}
          title="Desconto na factura"
        >
          <p
            className={`inline-flex items-center gap-1 font-medium text-[0.6875rem] leading-[0.75rem] ${isDiscountDisabled ? 'text-muted-foreground' : 'text-foreground'}`}
          >
            <BadgePercent aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
            {discount?.type === 'percentage'
              ? `${discount.value}% de desc.`
              : `${invoiceDiscountFormatted} de desc.`}
          </p>
          <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
            <span className="relative inline-flex">
              <span>Desconto na factura</span>
              <FloatingPanelTriggerTitle className="pointer-events-none absolute inset-0">
                Desconto na factura
              </FloatingPanelTriggerTitle>
            </span>
          </p>
        </FloatingPanelTrigger>
        <FloatingPanelContent
          className="w-[18.75rem] rounded-md border-border bg-background shadow-sm dark:border-border dark:bg-background"
        >
          <FloatingPanelBody className="px-4 pb-4 pt-2">
            <POSDiscountEditor
              key={`${activeTabId ?? 'no-active-tab'}-desconto`}
              discount={discount}
              focusRequest={discountEditRequest}
              inputIdPrefix="invoice-discount"
              onApply={(nextDiscount) => {
                setDiscount(nextDiscount)
                onSelectLink(null)
              }}
              showPanelFooter
              targetLabel="esta factura"
              totalIliquidoInCents={totalIliquidoInCents}
            />
          </FloatingPanelBody>
        </FloatingPanelContent>
      </FloatingPanelRoot>
      <POSInvoiceFormatPopover
        key={`${activeTabId ?? 'no-active-tab'}-formato`}
        className={getButtonClassName('invoice-format')}
        isOpen={selectedLink === 'invoice-format'}
        onOpenChange={(open) => handlePopoverOpenChange('invoice-format', open)}
        onSelectFormat={() => onSelectLink(null)}
      />
      <POSInvoiceObservationPopover
        key={`${activeTabId ?? 'no-active-tab'}-observacao`}
        className={getButtonClassName('invoice-observation')}
        isOpen={selectedLink === 'invoice-observation'}
        onOpenChange={(open) => handlePopoverOpenChange('invoice-observation', open)}
      />
      <button
        aria-pressed={selectedLink === 'cash-register'}
        className={getButtonClassName('cash-register')}
        onClick={(event) => {
          event.stopPropagation()
          onSelectLink('cash-register')
          onOpenCashRegister()
        }}
        type="button"
      >
        <p className="inline-flex items-center gap-1 font-medium text-foreground text-[0.6875rem] leading-[0.75rem]">
          <FontAwesomeIcon aria-hidden="true" icon={faCashRegister} style={{ fontSize: '0.6875rem' }} />
          Aberto a 00:00:00
        </p>
        <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
          Tempo do caixa aberto
        </p>
      </button>
    </nav>
  )
}
