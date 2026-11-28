import { useEffect } from 'react'

const APP_NAME = 'TaskFlow Teams'

/** Met à jour l'onglet du navigateur, puis le restaure au démontage. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title === '' ? APP_NAME : `${title} · ${APP_NAME}`
    return () => {
      document.title = APP_NAME
    }
  }, [title])
}
