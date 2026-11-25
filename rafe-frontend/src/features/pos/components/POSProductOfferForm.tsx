import { useEffect, useRef, useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover'

export const MAX_PRODUCT_OFFER_QUANTITY = 3

interface POSProductOfferFormProps {
  productName: string
  quantity: string
  isActive: boolean
  isQuantityValid: boolean
  focusRequest?: number
  onQuantityChange: (quantity: string, input: HTMLInputElement) => void
  onOffer: () => void
}

export function POSProductOfferForm({
  productName,
  quantity,
  isActive,
  isQuantityValid,
  focusRequest = 0,
  onQuantityChange,
  onOffer,
}: POSProductOfferFormProps) {
  const quantityInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isActive) return

    const frameId = requestAnimationFrame(() => {
      quantityInput.current?.focus()
      if (focusRequest > 0) quantityInput.current?.select()
    })

    return () => cancelAnimationFrame(frameId)
  }, [focusRequest, isActive])

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-xs font-medium text-foreground">
          {productName}
        </p>
        <span className="shrink-0 text-right text-[0.6875rem] text-muted-foreground">
          Limite: até {MAX_PRODUCT_OFFER_QUANTITY} unidades
        </span>
      </div>
      <Input
        aria-label={`Quantidade a ofertar de ${productName}`}
        className="rounded-md border-border bg-background text-xs leading-4 placeholder:text-xs focus-visible:border-foreground focus-visible:ring-0 md:text-xs"
        inputMode="numeric"
        onChange={(event) =>
          onQuantityChange(event.currentTarget.value, event.currentTarget)
        }
        placeholder="Quantidade a ser ofertada"
        ref={quantityInput}
        type="text"
        value={quantity}
      />
      <Button
        className="self-end"
        disabled={!isQuantityValid}
        onClick={onOffer}
        type="button"
      >
        Ofertar
      </Button>
    </div>
  )
}

interface POSProductOfferMenuProps {
  productName: string
  quantity: number
  onEdit: () => void
  onRemove: () => void
}

export function POSProductOfferMenu({
  productName,
  quantity,
  onEdit,
  onRemove,
}: POSProductOfferMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const editRequested = useRef(false)

  function handleEdit() {
    editRequested.current = true
    setIsOpen(false)
  }

  function handleRemove() {
    setIsOpen(false)
    onRemove()
  }

  return (
    <Popover onOpenChange={setIsOpen} open={isOpen}>
      <PopoverTrigger asChild>
        <button
          aria-label={`Opções da oferta de ${productName}`}
          className="cursor-pointer whitespace-nowrap text-[0.625rem] leading-[0.75rem] text-foreground underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2"
          type="button"
        >
          Ofer: {quantity}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-72 rounded-md border border-border bg-background p-2 shadow-sm"
        onCloseAutoFocus={(event) => {
          if (!editRequested.current) return

          event.preventDefault()
          editRequested.current = false
          requestAnimationFrame(onEdit)
        }}
        side="top"
        sideOffset={4}
      >
        <div className="flex flex-col">
          <Button
            className="w-full justify-start text-left"
            onClick={handleEdit}
            type="button"
            variant="ghost"
          >
            Editar oferta
          </Button>
          <Button
            className="w-full justify-start text-left"
            onClick={handleRemove}
            type="button"
            variant="ghost"
          >
            Remover oferta
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
