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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover'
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
  discountEditRequest: number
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
  discountEditRequest,
}: POSSummaryNavigationProps) {
  const discount = usePOSCartStore((state) => state.discount)
  const setDiscount = usePOSCartStore((state) => state.setDiscount)
  const previousDiscountState = useRef({
    discount,
    totalIliquidoInCents,
  })
  const maximumDiscountInCents = calculateMaximumDiscountInCents(
    totalIliquidoInCents,
  )
  const isDiscountDisabled = totalIliquidoInCents === 0
  useEffect(() => {
    const previous = previousDiscountState.current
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

    previousDiscountState.current = { discount, totalIliquidoInCents }
  }, [discount, maximumDiscountInCents, totalIliquidoInCents])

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
        className={getButtonClassName('pos')}
        isOpen={selectedLink === 'pos'}
        onOpenChange={(open) => handlePopoverOpenChange('pos', open)}
      />
      <Popover
        onOpenChange={(open) => handlePopoverOpenChange('customer', open)}
        open={selectedLink === 'customer'}
      >
        <PopoverTrigger asChild>
          <button
            aria-pressed={selectedLink === 'customer'}
            className={getButtonClassName('customer')}
            type="button"
          >
            <p className="inline-flex items-center gap-1 font-medium text-foreground text-[0.6875rem] leading-[0.75rem]">
              <UserRound aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
              {selectedCustomer.name}
            </p>
            <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
              Cliente Selecionado
            </p>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[18.75rem] overflow-visible rounded-md border border-border bg-background p-0 shadow-sm"
          side="bottom"
          sideOffset={4}
        >
          <POSCustomerSelector
            onSelectCustomer={(customer) => {
              onSelectCustomer(customer)
              onSelectLink(null)
            }}
            selectedCustomer={selectedCustomer}
          />
        </PopoverContent>
      </Popover>
      <Popover
        onOpenChange={(open) => handlePopoverOpenChange('discount', open)}
        open={selectedLink === 'discount'}
      >
        <PopoverTrigger asChild>
          <button
            aria-pressed={selectedLink === 'discount'}
            className={getButtonClassName('discount')}
            disabled={isDiscountDisabled}
            type="button"
          >
            <p
              className={`inline-flex items-center gap-1 font-medium text-[0.6875rem] leading-[0.75rem] ${isDiscountDisabled ? 'text-muted-foreground' : 'text-foreground'}`}
            >
              <BadgePercent aria-hidden="true" size="0.6875rem" strokeWidth={1.75} />
              0% de desc.
            </p>
            <p className="text-muted-foreground text-[0.625rem] leading-[0.75rem]">
              Desconto na factura
            </p>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label="Contentor de desconto"
          className="w-[18.75rem] rounded-md border border-border bg-background p-4 shadow-sm"
          side="bottom"
          sideOffset={4}
        >
            <POSDiscountEditor
              discount={discount}
              focusRequest={discountEditRequest}
              inputIdPrefix="invoice-discount"
              onApply={(nextDiscount) => {
                setDiscount(nextDiscount)
                onSelectLink(null)
              }}
              targetLabel="esta factura"
              totalIliquidoInCents={totalIliquidoInCents}
            />
        </PopoverContent>
      </Popover>
      <POSInvoiceFormatPopover
        className={getButtonClassName('invoice-format')}
        isOpen={selectedLink === 'invoice-format'}
        onOpenChange={(open) => handlePopoverOpenChange('invoice-format', open)}
        onSelectFormat={() => onSelectLink(null)}
      />
      <POSInvoiceObservationPopover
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
