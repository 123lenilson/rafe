import type { ReactNode } from 'react'

const PAGE_CONTAINER_MAX_WIDTH = 'max-w-[80rem]'

interface PageContainerProps {
  children: ReactNode
}

export function PageContainer({ children }: PageContainerProps) {
  return (
    <div className={`mx-auto w-full px-6 ${PAGE_CONTAINER_MAX_WIDTH}`}>
      {children}
    </div>
  )
}
