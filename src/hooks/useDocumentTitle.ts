import { useEffect } from 'react'

const APP_NAME = 'TaskFlow Teams'

export function useDocumentTitle(title: string) {
  useEffect(() => {
    const previousTitle = document.title

    document.title = title === '' ? APP_NAME : `${title} · ${APP_NAME}`

    return () => {
      document.title = previousTitle
    }
  }, [title])
}
