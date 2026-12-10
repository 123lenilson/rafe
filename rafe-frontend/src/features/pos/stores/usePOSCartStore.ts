import { create } from 'zustand'
import { usePOSTabsStore, type POSDraft } from '@/features/pos/stores/usePOSTabsStore'
import { calculateCartSummary, calculatePOSCartItemNetInCents, formatCartInputValue, normalizePOSDiscount, validatePOSCartQuantity, type POSDiscount, type POSCartQuantityError } from '@/features/pos/utils/posCartFormatters'

export interface POSCartItem { id: string; name: string; quantity: string; unitPrice: string; note: string; offerQuantity: number | null; availableQuantity: number | null; discount: POSDiscount | null }
export interface POSCartEditableField { itemId: string; field: 'quantity' | 'unitPrice' }
interface POSCartUIState {
  setActiveEditableField: (field: POSCartEditableField | null) => void
  applyKeypadInput: (key: string) => POSCartQuantityError | null
  addProduct: (product: { id: string; name: string; price: string; availableQuantity: number | null }) => 'out-of-stock' | 'stock-limit-reached' | null
  setItemDiscount: (id: string, discount: POSDiscount | null) => void
  setItemNote: (id: string, note: string) => void
  setItemOfferQuantity: (id: string, quantity: number | null) => void
  updateQuantity: (id: string, quantity: string) => POSCartQuantityError | null
  updateUnitPrice: (id: string, unitPrice: string) => void
  removeProduct: (id: string) => void
  clearCart: () => void
  setPaymentAmount: (method: string, amount: string) => void
  removePaymentAmount: (method: string) => void
  setDiscount: (discount: POSDiscount | null) => void
}
const formatQuantity = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
const updateDraft = (fn: (draft: POSDraft) => POSDraft) => usePOSTabsStore.getState().updateActiveDraft(fn)
const normalizeItems = (items: POSCartItem[]) => items.map((item) => ({ ...item, discount: normalizePOSDiscount(item.discount, calculatePOSCartItemNetInCents(item)) }))
export const usePOSCartStore = create<POSCartUIState>(() => ({
  setActiveEditableField: (field) => usePOSTabsStore.getState().setActiveEditableField(field),
  setPaymentAmount: (method, amount) => updateDraft((d) => ({ ...d, paymentAmounts: { ...d.paymentAmounts, [method]: amount } })),
  removePaymentAmount: (method) => updateDraft((d) => { const paymentAmounts = { ...d.paymentAmounts }; delete paymentAmounts[method]; return { ...d, paymentAmounts } }),
  setDiscount: (discount) => updateDraft((d) => ({ ...d, discount: normalizePOSDiscount(discount, calculateCartSummary(d.items).iliquidoBeforeDiscountInCents) })),
  addProduct: (product) => {
    const draft = usePOSTabsStore.getState().activeTabId ? usePOSTabsStore.getState().draftsByTabId[usePOSTabsStore.getState().activeTabId!] : null
    if (product.availableQuantity === 0) return 'out-of-stock'
    if (draft?.items.find((item) => item.id === product.id && Number(item.quantity.replace(/\D/g, '')) >= (product.availableQuantity ?? Infinity))) return 'stock-limit-reached'
    const price = formatCartInputValue(String(product.price).replace(/\s+/g, '').replace(/\./g, '').replace(/[^\d,]/g, ''), true)
    updateDraft((current) => {
      const existing = current.items.find((item) => item.id === product.id)
      const items = existing ? current.items.map((item) => item.id === product.id ? { ...item, quantity: formatQuantity((Number(item.quantity.replace(/\D/g, '')) || 0) + 1), availableQuantity: product.availableQuantity ?? item.availableQuantity } : item) : [...current.items, { ...product, quantity: '1', unitPrice: price, note: '', offerQuantity: null, discount: null }]
      return { ...current, items: normalizeItems(items), discount: normalizePOSDiscount(current.discount, calculateCartSummary(items).iliquidoBeforeDiscountInCents) }
    })
    usePOSTabsStore.getState().setLastAddedProduct(product.id, Date.now())
    return null
  },
  setItemDiscount: (id, discount) => updateDraft((d) => { const items = d.items.map((i) => i.id === id ? { ...i, discount: normalizePOSDiscount(discount, calculatePOSCartItemNetInCents(i)) } : i); return { ...d, items, discount: normalizePOSDiscount(d.discount, calculateCartSummary(items).iliquidoBeforeDiscountInCents) } }),
  setItemNote: (id, note) => updateDraft((d) => ({ ...d, items: d.items.map((i) => i.id === id ? { ...i, note } : i) })),
  setItemOfferQuantity: (id, offerQuantity) => updateDraft((d) => ({ ...d, items: d.items.map((i) => i.id === id ? { ...i, offerQuantity } : i) })),
  updateQuantity: (id, quantity) => { let error: POSCartQuantityError | null = null; updateDraft((d) => { const item = d.items.find((i) => i.id === id); if (!item) return d; error = validatePOSCartQuantity(quantity, item.availableQuantity); const items = normalizeItems(d.items.map((i) => i.id === id ? { ...i, quantity: error ? '1' : quantity } : i)); return { ...d, items, discount: normalizePOSDiscount(d.discount, calculateCartSummary(items).iliquidoBeforeDiscountInCents) } }); return error },
  updateUnitPrice: (id, unitPrice) => updateDraft((d) => { const items = normalizeItems(d.items.map((i) => i.id === id ? { ...i, unitPrice } : i)); return { ...d, items, discount: normalizePOSDiscount(d.discount, calculateCartSummary(items).iliquidoBeforeDiscountInCents) } }),
  removeProduct: (id) => { updateDraft((d) => { const items = d.items.filter((i) => i.id !== id); return { ...d, items, discount: normalizePOSDiscount(d.discount, calculateCartSummary(items).iliquidoBeforeDiscountInCents) } }); if (usePOSTabsStore.getState().activeEditableField?.itemId === id) usePOSTabsStore.getState().setActiveEditableField(null) },
  clearCart: () => {
    updateDraft((d) => ({ ...d, items: [], discount: null, paymentAmounts: {} }))
    usePOSTabsStore.getState().clearCartTransientState()
  },
  applyKeypadInput: (key) => {
    let error: POSCartQuantityError | null = null
    const uiState = usePOSTabsStore.getState()
    const active = uiState.activeEditableField
    if (!active) return null
    updateDraft((d) => { const item = d.items.find((i) => i.id === active.itemId); if (!item) return d; const current = item[active.field].replace(/\s/g, ''); const decimals = active.field === 'unitPrice'; let next = current
      if (key === 'clear') next = ''; else if (key === 'backspace') next = current.slice(0, -1); else if (/^\d$/.test(key)) next = uiState.keypadEntryStarted ? current + key : key; else if (key === '.' && decimals && !current.includes(',')) next = uiState.keypadEntryStarted ? current + ',' : '0,'; else return d
      const formatted = formatCartInputValue(next, decimals); error = active.field === 'quantity' ? validatePOSCartQuantity(formatted, item.availableQuantity) : null; const items = normalizeItems(d.items.map((i) => i.id === active.itemId ? { ...i, [active.field]: error ? '1' : formatted } : i)); usePOSTabsStore.getState().setKeypadEntryStarted(error !== 'exceeds-stock'); return { ...d, items, discount: normalizePOSDiscount(d.discount, calculateCartSummary(items).iliquidoBeforeDiscountInCents) }
    }); return error
  },
}))
