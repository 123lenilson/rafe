import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { POSDiscountEditor } from '@/features/pos/components/POSDiscountEditor'
import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import {
  MAX_PRODUCT_OFFER_QUANTITY,
  POSProductOfferForm,
  POSProductOfferMenu,
} from '@/features/pos/components/POSProductOfferForm'
import {
  usePOSCartStore,
  type POSCartItem,
} from '@/features/pos/stores/usePOSCartStore'
import { calculatePOSCartItemNetInCents } from '@/features/pos/utils/posCartFormatters'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover'

interface POSProductActionsPopoverProps {
  item: POSCartItem
}

const productActions = ['Desconto', 'Nota', 'Ofertar'] as const
type POSProductAction = (typeof productActions)[number]

export function POSProductActionsPopover({
  item,
}: POSProductActionsPopoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isDiscountMenuOpen, setIsDiscountMenuOpen] = useState(false)
  const [noteDraft, setNoteDraft] = useState(item.note)
  const [offerQuantityDraft, setOfferQuantityDraft] = useState(
    String(item.offerQuantity ?? ''),
  )
  const [offerEditRequest, setOfferEditRequest] = useState(0)
  const [activeAction, setActiveAction] =
    useState<POSProductAction>('Desconto')
  const noteInput = useRef<HTMLTextAreaElement>(null)
  const actionOnOpen = useRef<POSProductAction>('Desconto')
  const offerLimitWarningShown = useRef(false)
  const setItemDiscount = usePOSCartStore((state) => state.setItemDiscount)
  const setItemNote = usePOSCartStore((state) => state.setItemNote)
  const setItemOfferQuantity = usePOSCartStore(
    (state) => state.setItemOfferQuantity,
  )
  const parsedOfferQuantity = Number(offerQuantityDraft)
  const isOfferQuantityValid =
    Number.isInteger(parsedOfferQuantity) &&
    parsedOfferQuantity >= 1 &&
    parsedOfferQuantity <= MAX_PRODUCT_OFFER_QUANTITY
  const productNetInCents = calculatePOSCartItemNetInCents(item)

  useEffect(() => {
    if (activeAction !== 'Nota') return

    const frameId = requestAnimationFrame(() => noteInput.current?.focus())
    return () => cancelAnimationFrame(frameId)
  }, [activeAction])

  function handleOfferQuantityChange(value: string, input: HTMLInputElement) {
    const digits = value.replace(/\D/g, '')

    if (!digits) {
      setOfferQuantityDraft('')
      offerLimitWarningShown.current = false
      return
    }

    const enteredQuantity = Number(digits)
    const isOverLimit = enteredQuantity > MAX_PRODUCT_OFFER_QUANTITY

    if (isOverLimit) {
      if (!offerLimitWarningShown.current) {
        toast.warning('Limite de oferta', {
          description: `Só pode ofertar até ${MAX_PRODUCT_OFFER_QUANTITY} unidades.`,
        })
      }
      offerLimitWarningShown.current = true
    } else {
      offerLimitWarningShown.current = false
    }

    const nextQuantity = String(
      Math.min(enteredQuantity, MAX_PRODUCT_OFFER_QUANTITY),
    )
    setOfferQuantityDraft(nextQuantity)

    if (isOverLimit) {
      requestAnimationFrame(() => {
        input.setSelectionRange(0, nextQuantity.length)
      })
    }
  }

  return (
    <>
      <Popover
        onOpenChange={(open) => {
          setIsOpen(open)
          if (open) {
            setActiveAction(actionOnOpen.current)
            actionOnOpen.current = 'Desconto'
          }
        }}
        open={isOpen}
      >
      <PopoverTrigger asChild>
        <button
          aria-label={`Mais opções para ${item.name}`}
          className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-sm leading-none text-foreground hover:bg-border ${
            isOpen ? 'bg-border' : ''
          }`}
          onClick={() => {
            actionOnOpen.current = 'Desconto'
            setOfferEditRequest(0)
          }}
          type="button"
        >
          +
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="center"
        aria-label={`Opções de ${item.name}`}
        className="w-[25rem] overflow-hidden rounded-md border border-border bg-background p-0 shadow-sm"
        side="top"
        sideOffset={4}
      >
        <div className="flex">
          <div
            aria-label="Opções do produto"
            role="group"
            className="shrink-0 bg-muted pl-2 pr-6 py-6"
          >
            <ul className="flex list-none flex-col gap-1.5">
              {productActions.map((action) => {
                const isActive = activeAction === action
                return (
                  <li key={action}>
                    <button
                      aria-pressed={isActive}
                      className={`flex w-full items-center gap-1 whitespace-nowrap rounded-sm px-2 py-2 text-left text-xs text-foreground focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 ${
                        isActive ? 'bg-border font-medium' : 'hover:bg-border'
                      }`}
                      onClick={() => setActiveAction(action)}
                      type="button"
                    >
                      {action}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          <div
            aria-label="Área de conteúdo das opções do produto"
            className="relative grid min-w-0 flex-1 grid-cols-1 px-4 pb-4 pt-8"
            role="region"
          >
            <button
              aria-label="Fechar opções do produto"
              className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full text-secondary-foreground focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2"
              onClick={() => setIsOpen(false)}
              type="button"
            >
              <X aria-hidden="true" size="0.75rem" strokeWidth={1.75} />
            </button>
            <div
              aria-hidden={activeAction !== 'Desconto'}
              className={`col-start-1 row-start-1 ${
                activeAction === 'Desconto' ? 'visible' : 'invisible'
              }`}
            >
              <POSDiscountEditor
                discount={item.discount}
                inputIdPrefix={`product-${item.id}-discount`}
                onApply={(discount) => {
                  setItemDiscount(item.id, discount)
                  setIsOpen(false)
                }}
                targetLabel={`este produto (${item.name})`}
                totalIliquidoInCents={productNetInCents}
              />
            </div>
            <div
              aria-hidden={activeAction !== 'Nota'}
              className={`col-start-1 row-start-1 ${
                activeAction === 'Nota' ? 'visible' : 'invisible'
              }`}
            >
              <div className="flex h-full flex-col gap-2">
                <label
                  className="text-xs font-medium text-foreground"
                  htmlFor={`product-${item.id}-note`}
                >
                  Nota (opcional)
                </label>
                <Textarea
                  className="min-h-24 resize-y rounded-md border-border bg-background text-xs focus-visible:border-foreground focus-visible:ring-0"
                  id={`product-${item.id}-note`}
                  onChange={(event) => setNoteDraft(event.currentTarget.value)}
                  ref={noteInput}
                  value={noteDraft}
                />
                <Button
                  className="self-end"
                  onClick={() => {
                    setItemNote(item.id, noteDraft.trim())
                    setIsOpen(false)
                  }}
                  type="button"
                >
                  Adicionar Nota
                </Button>
              </div>
            </div>
            <div
              aria-hidden={activeAction !== 'Ofertar'}
              className={`col-start-1 row-start-1 ${
                activeAction === 'Ofertar' ? 'visible' : 'invisible'
              }`}
            >
              <POSProductOfferForm
                focusRequest={offerEditRequest}
                isActive={activeAction === 'Ofertar'}
                isQuantityValid={isOfferQuantityValid}
                onOffer={() => {
                  setItemOfferQuantity(item.id, parsedOfferQuantity)
                  setIsOpen(false)
                }}
                onQuantityChange={handleOfferQuantityChange}
                productName={item.name}
                quantity={offerQuantityDraft}
              />
            </div>
          </div>
        </div>
      </PopoverContent>
      </Popover>
      {(item.discount || item.offerQuantity !== null) && (
        <div className="flex items-center gap-1 pos-compact:col-span-full pos-compact:gap-4">
          {item.discount && (
            <Popover onOpenChange={setIsDiscountMenuOpen} open={isDiscountMenuOpen}>
              <PopoverTrigger asChild>
                <button
                  aria-label={`Opções do desconto de ${item.name}`}
                  className="cursor-pointer whitespace-nowrap text-[0.625rem] leading-[0.75rem] text-foreground underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2"
                  type="button"
                >
                  Desc: {item.discount.value}
                  {item.discount.type === 'percentage' ? '%' : ' Kz'}
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="w-72 rounded-md border border-border bg-background p-2 shadow-sm"
                side="top"
                sideOffset={4}
              >
                <div className="flex flex-col">
                  <Button
                    className="w-full justify-start text-left"
                    onClick={() => {
                      setIsDiscountMenuOpen(false)
                      actionOnOpen.current = 'Desconto'
                      setActiveAction('Desconto')
                      setOfferEditRequest(0)
                      setIsOpen(true)
                    }}
                    type="button"
                    variant="ghost"
                  >
                    Editar desconto
                  </Button>
                  <Button
                    className="w-full justify-start text-left"
                    onClick={() => {
                      setItemDiscount(item.id, null)
                      setIsDiscountMenuOpen(false)
                    }}
                    type="button"
                    variant="ghost"
                  >
                    Remover desconto
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}
          {item.offerQuantity !== null && (
            <POSProductOfferMenu
              onEdit={() => {
                setOfferQuantityDraft(String(item.offerQuantity ?? ''))
                setOfferEditRequest((request) => request + 1)
                actionOnOpen.current = 'Ofertar'
                setActiveAction('Ofertar')
                setIsOpen(true)
              }}
              onRemove={() => {
                setItemOfferQuantity(item.id, null)
                setOfferQuantityDraft('')
              }}
              productName={item.name}
              quantity={item.offerQuantity}
            />
          )}
        </div>
      )}
    </>
  )
}
