import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, FileText, Plus, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import ClickSpark from '@/shared/components/ClickSpark'
import { RippleButton } from '@/shared/components/ui/ripple-button'
import { CashRegisterDrawer } from '@/features/pos/components/CashRegisterDrawer'
import { POSCheckoutCart } from '@/features/pos/components/POSCheckoutCart'
import { POSProductCategories } from '@/features/pos/components/POSProductCategories'
import { POSProductGrid } from '@/features/pos/components/POSProductGrid'
import { POSPaymentMethods } from '@/features/pos/components/POSPaymentMethods'
import { useCashRegister } from '@/features/pos/hooks/useCashRegister'
import { defaultPOSCustomer, MAX_POS_TABS, usePOSTabsStore } from '@/features/pos/stores/usePOSTabsStore'
import {
  calculateCartSummary,
  calculatePaymentTotalInCents,
} from '@/features/pos/utils/posCartFormatters'
import { POSSummaryNavigation } from '@/features/pos/components/POSSummaryNavigation'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/shared/components/ui/hover-card'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs'
import {
  InputGroup,
  InputGroupInput,
} from '@/shared/components/ui/input-group'
import type { POSTab } from '@/features/pos/stores/usePOSTabsStore'
import { hasDraftContent } from '@/features/pos/utils/posDraftUtils'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog'

const MAX_POS_CONTENT_WIDTH = 'max-w-[125rem]'
const POS_INVOICE_RECEIPT_ABBREVIATION = 'FR'
const EMPTY_ITEMS: never[] = []
const EMPTY_PAYMENTS: Record<string, string> = {}

function POSTabDraftSummary({ tabId }: { tabId: string }) {
  const items = usePOSTabsStore(
    (state) => state.draftsByTabId[tabId]?.items ?? EMPTY_ITEMS,
  )
  const discount = usePOSTabsStore(
    (state) => state.draftsByTabId[tabId]?.discount ?? null,
  )

  if (items.length === 0) {
    return <p className="text-[0.6875rem] font-normal leading-[0.875rem] text-background opacity-70 dark:text-foreground">Factura vazia</p>
  }

  const productLabel = items.length === 1 ? 'produto' : 'produtos'
  const total = calculateCartSummary(items, discount).totalAPagarFormatted

  return (
    <p className="text-[0.6875rem] font-normal leading-[0.875rem] text-background opacity-70 dark:text-foreground">
      {items.length} {productLabel} · {total}
    </p>
  )
}

interface POSTabItemProps {
  tab: POSTab
  index: number
  tabCount: number
  isActive: boolean
  isOverflowing: boolean
  tabElements: Map<string, HTMLDivElement>
  titleElements: Map<string, HTMLSpanElement>
  onCloseTab: (tabId: string) => void
}

const POSTabItem = memo(function POSTabItem({
  tab,
  index,
  tabCount,
  isActive,
  isOverflowing,
  tabElements,
  titleElements,
  onCloseTab,
}: POSTabItemProps) {
  const storedCustomerName = usePOSTabsStore(
    (state) => state.draftsByTabId[tab.id]?.customer?.name,
  )
  const trimmedCustomerName = storedCustomerName?.trim()
  const customerName =
    !trimmedCustomerName || trimmedCustomerName === defaultPOSCustomer.name
      ? 'Consumidor final'
      : trimmedCustomerName
  const positionalNumber = index + 1
  const fullTitle = `#${positionalNumber} ${POS_INVOICE_RECEIPT_ABBREVIATION} - ${customerName}`

  return (
    <div
      ref={(element) => {
        if (element) tabElements.set(tab.id, element)
        else tabElements.delete(tab.id)
      }}
      data-active={isActive}
      className={`pos-tab group group/tab relative isolate flex h-9 min-w-8 max-w-40 basis-40 items-center ${
        isActive
          ? '-mb-px z-30 rounded-t-lg bg-background before:absolute before:bottom-px before:right-full before:h-2 before:w-2 before:bg-[radial-gradient(circle_at_top_left,transparent_0.5rem,var(--background)_0.5rem)] after:absolute after:bottom-px after:left-full after:h-2 after:w-2 after:bg-[radial-gradient(circle_at_top_right,transparent_0.5rem,var(--background)_0.5rem)]'
          : `z-0 bg-transparent hover:z-20 ${index < tabCount - 1 ? 'after:absolute after:-right-px after:top-1/2 after:h-4 after:w-px after:-translate-y-1/2 after:bg-border hover:after:hidden has-[+_.pos-tab:hover]:after:hidden has-[+_.pos-tab[data-active=true]]:after:hidden' : ''}`
      }`}
      role="presentation"
    >
      {!isActive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 inset-y-1 z-0 rounded-md bg-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-10"
        />
      )}
      <HoverCard closeDelay={100} openDelay={350}>
        <HoverCardTrigger asChild>
          <TabsTrigger
            aria-label={fullTitle}
            className={`relative z-10 h-9 min-w-0 flex-1 justify-start rounded-none border border-b-0 px-0 text-left text-foreground shadow-none after:hidden focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 focus-visible:ring-0 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=inactive]:bg-transparent ${
              isActive
                ? 'rounded-t-lg border-background px-0 transition-none'
                : 'border-transparent transition-colors duration-200 hover:z-20 hover:bg-transparent data-[state=inactive]:hover:bg-transparent'
            }`}
            style={{ fontSize: '0.75rem' }}
            value={String(tab.id)}
          >
            <span
              className="flex min-w-0 flex-1 items-center overflow-hidden"
              style={{
                maskImage: isOverflowing
                  ? 'linear-gradient(to right, black calc(100% - 0.75rem), transparent 100%)'
                  : undefined,
              }}
            >
              <FileText
                aria-hidden="true"
                className="ml-2 mr-1 shrink-0"
                size="1rem"
                strokeWidth={1.75}
              />
              <span className="mr-1 shrink-0 whitespace-nowrap">{`#${positionalNumber}`}</span>
              <span
                ref={(element) => {
                  if (element) titleElements.set(tab.id, element)
                  else titleElements.delete(tab.id)
                }}
                className="min-w-0 flex-1 overflow-hidden whitespace-nowrap"
              >
                {`${POS_INVOICE_RECEIPT_ABBREVIATION} - ${customerName}`}
              </span>
            </span>
          </TabsTrigger>
        </HoverCardTrigger>
        <HoverCardContent
          align="start"
          className="w-fit rounded-lg border border-transparent bg-tooltip px-2 py-1 text-background shadow-md ring-0 outline-none"
          side="bottom"
        >
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium leading-4 text-background dark:text-foreground">
              {fullTitle}
            </p>
            <POSTabDraftSummary tabId={tab.id} />
          </div>
        </HoverCardContent>
      </HoverCard>
      <button
        aria-label={`Fechar ${fullTitle}`}
        className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-transparent text-secondary-foreground outline-none transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 focus-visible:ring-0"
        onClick={() => onCloseTab(tab.id)}
        type="button"
      >
        <X aria-hidden="true" size="0.75rem" strokeWidth={1.75} />
      </button>
    </div>
  )
})

export function POSLayout() {
  const navigate = useNavigate()
  const tabs = usePOSTabsStore((state) => state.tabs)
  const activeTabId = usePOSTabsStore((state) => state.activeTabId)
  const cartItems = usePOSTabsStore((state) => state.activeTabId ? state.draftsByTabId[state.activeTabId]?.items ?? EMPTY_ITEMS : EMPTY_ITEMS)
  const paymentAmounts = usePOSTabsStore((state) => state.activeTabId ? state.draftsByTabId[state.activeTabId]?.paymentAmounts ?? EMPTY_PAYMENTS : EMPTY_PAYMENTS)
  const discount = usePOSTabsStore((state) => state.activeTabId ? state.draftsByTabId[state.activeTabId]?.discount ?? null : null)
  const selectedCustomer = usePOSTabsStore((state) => state.activeTabId ? state.draftsByTabId[state.activeTabId]?.customer ?? defaultPOSCustomer : defaultPOSCustomer)
  const setActiveTab = usePOSTabsStore((state) => state.setActiveTab)
  const addTab = usePOSTabsStore((state) => state.addTab)
  const closeTab = usePOSTabsStore((state) => state.closeTab)
  const resetTabsForExit = usePOSTabsStore((state) => state.resetTabsForExit)
  const updateActiveDraft = usePOSTabsStore((state) => state.updateActiveDraft)
  const selectedSummaryLink = usePOSTabsStore((state) => state.selectedSummaryLink)
  const setSelectedSummaryLink = usePOSTabsStore((state) => state.setSelectedSummaryLink)
  const discountEditRequest = usePOSTabsStore((state) => state.discountEditRequest)
  const requestDiscountEdit = usePOSTabsStore((state) => state.requestDiscountEdit)
  const cartSummary = calculateCartSummary(cartItems, discount)
  const totalPaidInCents = calculatePaymentTotalInCents(paymentAmounts)
  const canPay =
    cartSummary.totalAPagarInCents > 0 &&
    totalPaidInCents >= cartSummary.totalAPagarInCents
  const [isCashRegisterDrawerOpen, setIsCashRegisterDrawerOpen] = useState(false)
  const productSearchTerm = usePOSTabsStore((state) => state.productSearchTerm)
  const setProductSearchTerm = usePOSTabsStore((state) => state.setProductSearchTerm)
  const selectedProductCategory = usePOSTabsStore((state) => state.selectedProductCategory)
  const setSelectedProductCategory = usePOSTabsStore((state) => state.setSelectedProductCategory)
  const cashRegister = useCashRegister()
  const tabElements = useRef(new Map<string, HTMLDivElement>())
  const titleElements = useRef(new Map<string, HTMLSpanElement>())
  const knownTabIds = useRef(new Set(tabs.map((tab) => tab.id)))
  const closingTabIds = useRef(new Set<string>())
  const [overflowingTabIds, setOverflowingTabIds] = useState<Set<string>>(
    () => new Set(),
  )
  const [tabPendingCloseId, setTabPendingCloseId] = useState<string | null>(null)
  const cancelCloseButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => () => {
    usePOSTabsStore.getState().resetInterfaceState()
  }, [])

  useEffect(() => {
    for (const tab of tabs) {
      if (knownTabIds.current.has(tab.id)) continue

      knownTabIds.current.add(tab.id)
      tabElements.current.get(tab.id)?.animate(
        [
          { transform: 'translateY(100%)' },
          { transform: 'translateY(0%)' },
        ],
        { duration: 200, easing: 'ease-out' },
      )
    }
  }, [tabs])

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      setOverflowingTabIds((currentIds) => {
        const nextIds = new Set(currentIds)
        let changed = false

        for (const [tabId, element] of titleElements.current) {
          const isOverflowing = element.scrollWidth > element.clientWidth
          if (isOverflowing === nextIds.has(tabId)) continue

          changed = true
          if (isOverflowing) nextIds.add(tabId)
          else nextIds.delete(tabId)
        }

        return changed ? nextIds : currentIds
      })
    })

    titleElements.current.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [tabs, selectedCustomer.name])

  function handleAddTab() {
    const openTabCount = tabs.filter(
      (tab) => !closingTabIds.current.has(tab.id),
    ).length

    if (openTabCount >= MAX_POS_TABS) {
      toast.info(`Limite de ${MAX_POS_TABS} abas atingido`, {
        description: 'Feche algumas abas para abrir uma nova.',
      })
      return
    }

    addTab()
  }

  const isTabLimitReached = tabs.filter(
    (tab) => !closingTabIds.current.has(tab.id),
  ).length >= MAX_POS_TABS

  const animateCloseTab = useCallback((tabId: string) => {
    const tabIndex = tabs.findIndex((tab) => tab.id === tabId)
    if (tabIndex === -1 || closingTabIds.current.has(tabId)) return

    closingTabIds.current.add(tabId)

    if (activeTabId === tabId) {
      const nextActiveTab =
        tabs
          .slice(0, tabIndex)
          .reverse()
          .find((tab) => !closingTabIds.current.has(tab.id)) ??
        tabs
          .slice(tabIndex + 1)
          .find((tab) => !closingTabIds.current.has(tab.id))
      setActiveTab(nextActiveTab?.id ?? null)
    }

    const tabElement = tabElements.current.get(tabId)
    const finishClosing = () => {
      closeTab(tabId)
      tabElements.current.delete(tabId)
      knownTabIds.current.delete(tabId)
      closingTabIds.current.delete(tabId)
      setOverflowingTabIds((currentIds) => {
        if (!currentIds.has(tabId)) return currentIds

        const nextIds = new Set(currentIds)
        nextIds.delete(tabId)
        return nextIds
      })
    }

    if (!tabElement) {
      finishClosing()
      return
    }

    tabElement.animate(
      [{ transform: 'translateY(0%)' }, { transform: 'translateY(100%)' }],
      { duration: 200, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = finishClosing
  }, [activeTabId, closeTab, setActiveTab, tabs])

  const handleCloseTab = useCallback((tabId: string) => {
    const tab = tabs.find((currentTab) => currentTab.id === tabId)
    if (!tab || closingTabIds.current.has(tabId)) return

    const draft = usePOSTabsStore.getState().draftsByTabId[tabId]
    if (tabs.length === 1 || (draft && hasDraftContent(draft))) {
      setTabPendingCloseId(tabId)
      return
    }

    animateCloseTab(tabId)
  }, [animateCloseTab, tabs])

  const pendingTab = tabs.find((tab) => tab.id === tabPendingCloseId) ?? null
  const pendingTabIndex = pendingTab
    ? tabs.findIndex((tab) => tab.id === pendingTab.id)
    : -1
  const pendingTabNumber = pendingTabIndex >= 0 ? pendingTabIndex + 1 : null
  const pendingDraft = usePOSTabsStore((state) =>
    tabPendingCloseId ? state.draftsByTabId[tabPendingCloseId] : undefined,
  )
  const isLastTabPending = pendingTab !== null && tabs.length === 1
  const pendingHasContent = pendingDraft ? hasDraftContent(pendingDraft) : false
  const pendingCustomerName = pendingDraft?.customer.name.trim()
  const pendingCustomer =
    !pendingCustomerName || pendingCustomerName === defaultPOSCustomer.name
      ? 'Consumidor final'
      : pendingCustomerName
  const pendingTitle = pendingTab && pendingTabNumber !== null
    ? `#${pendingTabNumber} ${POS_INVOICE_RECEIPT_ABBREVIATION} - ${pendingCustomer}`
    : ''
  const pendingSummary = pendingDraft
    ? [
        pendingDraft.items.length > 0
          ? `${pendingDraft.items.length} ${pendingDraft.items.length === 1 ? 'produto' : 'produtos'} no carrinho`
          : null,
        pendingDraft.customer.name.trim() !== defaultPOSCustomer.name ||
        pendingDraft.customer.nif !== defaultPOSCustomer.nif
          ? 'cliente seleccionado'
          : null,
        pendingDraft.discount ? 'desconto aplicado' : null,
        pendingDraft.observation.trim() ? 'observação preenchida' : null,
        calculatePaymentTotalInCents(pendingDraft.paymentAmounts) !== 0
          ? 'valores de pagamento registados'
          : null,
      ].filter(Boolean).join(', ')
    : ''

  function handleConfirmPendingClose() {
    if (!pendingTab) return

    if (isLastTabPending) {
      resetTabsForExit()
      setTabPendingCloseId(null)
      navigate('/dashboard')
      return
    }

    const tabId = pendingTab.id
    setTabPendingCloseId(null)
    animateCloseTab(tabId)
  }

  return (
    <ClickSpark>
      <CashRegisterDrawer
        cashRegister={cashRegister}
        onOpenChange={setIsCashRegisterDrawerOpen}
        open={isCashRegisterDrawerOpen}
      />
      <AlertDialog
        onOpenChange={(open) => {
          if (!open) setTabPendingCloseId(null)
        }}
        open={tabPendingCloseId !== null}
      >
        <AlertDialogContent
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            cancelCloseButtonRef.current?.focus()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isLastTabPending
                ? pendingHasContent
                  ? `Fechar ${pendingTitle} e sair do POS?`
                  : 'Sair do POS?'
                : `Fechar ${pendingTitle}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isLastTabPending
                ? pendingHasContent
                  ? `Os dados deste rascunho serão perdidos: ${pendingSummary}.`
                  : 'Esta é a última aba aberta. Quer voltar à página inicial? O caixa ficará como está.'
                : `Será perdido: ${pendingSummary}.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel ref={cancelCloseButtonRef}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              className={pendingHasContent ? 'border-destructive bg-background text-destructive hover:bg-background hover:text-destructive' : undefined}
              onClick={handleConfirmPendingClose}
              variant={pendingHasContent ? 'destructive' : 'default'}
            >
              {isLastTabPending
                ? pendingHasContent
                  ? 'Descartar e sair'
                  : 'Sair do POS'
                : 'Fechar aba'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Tabs
        className="fixed inset-0 flex flex-col gap-0 overflow-hidden bg-background"
        onValueChange={(value) => setActiveTab(value || null)}
        value={activeTabId === null ? '' : String(activeTabId)}
      >
      <div className="flex h-9 shrink-0 items-end gap-1 border-b border-background bg-canvas px-0">
        <TabsList
          aria-label="Abas do POS"
          className="flex h-full min-w-0 flex-1 items-end justify-start gap-0 rounded-none border-0 bg-canvas p-0 pl-2"
          variant="line"
        >
          {tabs.map((tab, index) => (
            <POSTabItem
              key={tab.id}
              index={index}
              isActive={tab.id === activeTabId}
              isOverflowing={overflowingTabIds.has(tab.id)}
              onCloseTab={handleCloseTab}
              tab={tab}
              tabCount={tabs.length}
              tabElements={tabElements.current}
              titleElements={titleElements.current}
            />
          ))}
          <span className="shrink-0 self-center" title={isTabLimitReached ? `Limite de ${MAX_POS_TABS} abas` : undefined}>
            <button
              aria-disabled={isTabLimitReached}
              aria-label="Criar nova aba POS"
              className={`group relative ml-1 flex h-7 w-7 shrink-0 self-center items-center justify-center rounded-full text-secondary-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 focus-visible:ring-0 ${isTabLimitReached ? 'cursor-not-allowed text-muted-foreground' : ''}`}
              onClick={handleAddTab}
              disabled={isTabLimitReached}
              type="button"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-10 group-disabled:opacity-0"
              />
              <Plus
                aria-hidden="true"
                className="relative z-10"
                size="0.75rem"
                strokeWidth={1.75}
              />
            </button>
          </span>
        </TabsList>
      </div>

      {activeTabId !== null && (
        <TabsContent
          className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-md border-x border-b border-background bg-background ${tabs.findIndex((currentTab) => currentTab.id === activeTabId) > 0 ? 'rounded-tl-lg' : 'rounded-tl-none'}`}
          value={activeTabId}
        >
          <div className={`mx-auto w-full shrink-0 ${MAX_POS_CONTENT_WIDTH}`}>
            <POSSummaryNavigation
              onSelectCustomer={(customer) => updateActiveDraft((draft) => ({ ...draft, customer }))}
              onOpenCashRegister={() => setIsCashRegisterDrawerOpen(true)}
              onSelectLink={setSelectedSummaryLink}
              selectedCustomer={selectedCustomer}
              selectedLink={selectedSummaryLink}
              discountEditRequest={discountEditRequest}
              invoiceDiscountFormatted={cartSummary.discountFormatted}
              onRequestDiscountEdit={requestDiscountEdit}
              totalIliquidoInCents={cartSummary.iliquidoBeforeDiscountInCents}
            />
          </div>
          <div className="flex min-h-0 w-full flex-1 rounded-t-2xl bg-canvas">
            <div
              aria-label="Conteúdo principal do POS"
              className={`mx-auto grid min-h-0 w-full flex-1 grid-cols-[53fr_47fr] p-2 ${MAX_POS_CONTENT_WIDTH}`}
            >
              <div className="flex min-h-0 min-w-0 flex-col gap-2 rounded-t-2xl bg-background p-2">
                <div className="w-full shrink-0">
                  <InputGroup className="h-9 rounded-full border-border bg-background">
                    <InputGroupInput
                      aria-label="Pesquisar produto"
                      className="h-full text-xs placeholder:text-muted-foreground"
                      id="pos-product-search"
                      onChange={(event) => setProductSearchTerm(event.target.value)}
                      placeholder="Pesquisa Produto"
                      type="search"
                      value={productSearchTerm}
                    />
                    <RippleButton
                      aria-label="Pesquisar produto"
                      className="inline-flex h-full shrink-0 cursor-pointer items-center justify-center rounded-r-full border-0 bg-muted pl-4 pr-3 text-secondary-foreground focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 active:outline-2 active:outline-secondary-foreground active:shadow-sm"
                      duration="250ms"
                      rippleColor="#575757"
                      type="button"
                    >
                      <Search aria-hidden="true" size="1rem" strokeWidth={1.75} />
                    </RippleButton>
                  </InputGroup>
                  <POSProductCategories
                    onSelectCategory={setSelectedProductCategory}
                    selectedCategory={selectedProductCategory}
                  />
                </div>
                <POSProductGrid
                  searchTerm={productSearchTerm}
                  selectedCategory={selectedProductCategory}
                />
              </div>
              <div className="flex min-h-0 min-w-0 flex-col gap-2 bg-canvas px-2 pt-0">
                <div
                  className="grid min-h-0 min-w-0 flex-1 gap-2"
                  style={{ gridTemplateColumns: '60fr 40fr' }}
                >
                  <div className="min-h-0 min-w-0 rounded-t-2xl bg-border px-2 pt-1">
                    <POSCheckoutCart
                      onEditDiscount={() => {
                        requestDiscountEdit()
                        setSelectedSummaryLink('discount')
                      }}
                      selectedCustomer={selectedCustomer}
                    />
                  </div>
                  <div className="min-h-0 min-w-0 rounded-t-2xl bg-border px-2 pt-1">
                    <POSPaymentMethods
                      formatDisplayValue={cashRegister.formatDisplayValue}
                      totalAPagarInCents={cartSummary.totalAPagarInCents}
                    />
                  </div>
                </div>
                <div className="w-full">
                  <button
                    className="group grid h-11 w-full grid-cols-[60fr_40fr] items-center rounded-sm bg-primary text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-primary/80"
                    disabled={!canPay}
                    type="button"
                  >
                    <div className="flex items-center justify-between px-4">
                      <span className="text-[0.8125rem] font-normal leading-[1.125rem] text-primary-foreground/70">Total a pagar:</span>
                      <span className="text-[1.0625rem] font-semibold leading-6">{cartSummary.totalAPagarFormatted}</span>
                    </div>
                    <div className="flex items-center justify-end gap-1 px-4">
                      <span className="group-disabled:text-muted-foreground">Pagar</span>
                      <ArrowRight aria-hidden="true" className="group-disabled:text-muted-foreground" size="1.125rem" strokeWidth={1.75} />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      )}
      </Tabs>
    </ClickSpark>
  )
}
