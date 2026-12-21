import { create } from 'zustand'
import type { POSCartItem } from '@/features/pos/stores/usePOSCartStore'
import type { POSDiscount } from '@/features/pos/utils/posCartFormatters'

export const MAX_POS_TABS = 12

export interface POSTab { id: string; number: number }
export interface POSCustomer { name: string; nif: string }
export const defaultPOSCustomer: POSCustomer = { name: 'Consumidor Final', nif: '50000000ABCD01' }
export interface POSDraft {
  items: POSCartItem[]
  discount: POSDiscount | null
  paymentAmounts: Record<string, string>
  activePaymentMethod: string | null
  customer: POSCustomer
  observation: string
  invoiceFormat: string
}
export interface POSCartEditableField { itemId: string; field: 'quantity' | 'unitPrice' }
export type POSSummaryLink = 'pos' | 'customer' | 'discount' | 'invoice-format' | 'invoice-observation' | 'cash-register'
const createDraft = (): POSDraft => ({ items: [], discount: null, paymentAmounts: {}, activePaymentMethod: null, customer: defaultPOSCustomer, observation: '', invoiceFormat: 'A4' })
interface POSTabsState {
  tabs: POSTab[]
  activeTabId: string | null
  nextVisibleNumber: number
  draftsByTabId: Record<string, POSDraft>
  productSearchTerm: string
  selectedProductCategory: string
  activeEditableField: POSCartEditableField | null
  keypadEntryStarted: boolean
  lastAddedId: string | null
  lastAddedAt: number | null
  paymentExpression: string | null
  selectedSummaryLink: POSSummaryLink | null
  discountEditRequest: number
  itemPendingRemoval: POSCartItem | null
  isClearCartModalOpen: boolean
  addTab: () => POSTab | null
  setActiveTab: (id: string | null) => void
  closeTab: (id: string) => void
  resetTabsForExit: () => void
  setProductSearchTerm: (value: string) => void
  setSelectedProductCategory: (value: string) => void
  updateActiveDraft: (update: (draft: POSDraft) => POSDraft) => void
  setActiveEditableField: (field: POSCartEditableField | null) => void
  setKeypadEntryStarted: (started: boolean) => void
  setLastAddedProduct: (id: string | null, at: number | null) => void
  clearCartTransientState: () => void
  setPaymentExpression: (expression: string | null) => void
  setSelectedSummaryLink: (link: POSSummaryLink | null) => void
  requestDiscountEdit: () => void
  setItemPendingRemoval: (item: POSCartItem | null) => void
  setIsClearCartModalOpen: (open: boolean) => void
  resetInterfaceState: () => void
}
function activeTabTransition(activeTabId: string | null) {
  return {
    activeTabId,
    activeEditableField: null,
    keypadEntryStarted: false,
    lastAddedId: null,
    lastAddedAt: null,
    paymentExpression: null,
    selectedSummaryLink: null,
    discountEditRequest: 0,
    itemPendingRemoval: null,
    isClearCartModalOpen: false,
  }
}
export const usePOSTabsStore = create<POSTabsState>((set, get) => ({
  tabs: [{ id: 'pos-tab-1', number: 1 }],
  activeTabId: 'pos-tab-1', nextVisibleNumber: 2,
  draftsByTabId: { 'pos-tab-1': createDraft() },
  productSearchTerm: '', selectedProductCategory: 'Todos',
  activeEditableField: null, keypadEntryStarted: false, lastAddedId: null, lastAddedAt: null,
  paymentExpression: null, selectedSummaryLink: null, discountEditRequest: 0,
  itemPendingRemoval: null, isClearCartModalOpen: false,
  addTab: () => {
    const state = get()
    if (state.tabs.length >= MAX_POS_TABS) return null
    const number = state.nextVisibleNumber
    const tab = { id: `pos-tab-${crypto.randomUUID()}`, number }
    set({ ...state, ...activeTabTransition(tab.id), tabs: [...state.tabs, tab], nextVisibleNumber: number + 1, draftsByTabId: { ...state.draftsByTabId, [tab.id]: createDraft() } })
    return tab
  },
  setActiveTab: (activeTabId) => set((state) => activeTabId === state.activeTabId ? state : activeTabTransition(activeTabId)),
  closeTab: (id) => set((state) => {
    const tabs = state.tabs.filter((tab) => tab.id !== id)
    const draftsByTabId = { ...state.draftsByTabId }
    delete draftsByTabId[id]
    if (state.activeTabId === id) {
      const tabIndex = state.tabs.findIndex((tab) => tab.id === id)
      const nextActiveTab = state.tabs.slice(0, tabIndex).reverse()[0] ?? state.tabs[tabIndex + 1]
      return { ...state, ...activeTabTransition(nextActiveTab?.id ?? null), tabs, draftsByTabId }
    }
    return { tabs, draftsByTabId }
  }),
  resetTabsForExit: () => set((state) => {
    const tab = { id: `pos-tab-${crypto.randomUUID()}`, number: state.nextVisibleNumber }
    return {
      ...activeTabTransition(tab.id),
      tabs: [tab],
      nextVisibleNumber: state.nextVisibleNumber + 1,
      draftsByTabId: { [tab.id]: createDraft() },
    }
  }),
  setProductSearchTerm: (productSearchTerm) => set({ productSearchTerm }),
  setSelectedProductCategory: (selectedProductCategory) => set({ selectedProductCategory }),
  updateActiveDraft: (update) => set((state) => {
    const id = state.activeTabId
    if (!id || !state.draftsByTabId[id]) return state
    return { draftsByTabId: { ...state.draftsByTabId, [id]: update(state.draftsByTabId[id]) } }
  }),
  setActiveEditableField: (activeEditableField) => set({ activeEditableField, keypadEntryStarted: false }),
  setKeypadEntryStarted: (keypadEntryStarted) => set({ keypadEntryStarted }),
  setLastAddedProduct: (lastAddedId, lastAddedAt) => set({ lastAddedId, lastAddedAt }),
  clearCartTransientState: () => set({ activeEditableField: null, keypadEntryStarted: false, lastAddedId: null, lastAddedAt: null }),
  setPaymentExpression: (paymentExpression) => set({ paymentExpression }),
  setSelectedSummaryLink: (selectedSummaryLink) => set({ selectedSummaryLink }),
  requestDiscountEdit: () => set((state) => ({ discountEditRequest: state.discountEditRequest + 1 })),
  setItemPendingRemoval: (itemPendingRemoval) => set({ itemPendingRemoval }),
  setIsClearCartModalOpen: (isClearCartModalOpen) => set({ isClearCartModalOpen }),
  resetInterfaceState: () => set({
    selectedSummaryLink: null,
    activeEditableField: null,
    keypadEntryStarted: false,
    lastAddedId: null,
    lastAddedAt: null,
    discountEditRequest: 0,
    itemPendingRemoval: null,
    isClearCartModalOpen: false,
    paymentExpression: null,
    productSearchTerm: '',
    selectedProductCategory: 'Todos',
  }),
}))

