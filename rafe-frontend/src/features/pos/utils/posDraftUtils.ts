import type { POSDraft } from '@/features/pos/stores/usePOSTabsStore'
import { calculatePaymentTotalInCents } from '@/features/pos/utils/posCartFormatters'
import { defaultPOSCustomer } from '@/features/pos/stores/usePOSTabsStore'

export function hasDraftContent(draft: POSDraft) {
  const customerName = draft.customer.name.trim()
  const hasDifferentCustomer =
    customerName !== defaultPOSCustomer.name ||
    draft.customer.nif !== defaultPOSCustomer.nif

  return (
    draft.items.length > 0 ||
    hasDifferentCustomer ||
    draft.discount !== null ||
    draft.observation.trim().length > 0 ||
    calculatePaymentTotalInCents(draft.paymentAmounts) !== 0
  )
}
