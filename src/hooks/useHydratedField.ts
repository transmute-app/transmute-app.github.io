import { useEffectEvent, useLayoutEffect, useRef } from 'react'

/** Keep edits made to the prerendered form before its route JavaScript loaded. */
export function useHydratedField<T extends HTMLInputElement | HTMLSelectElement>(
  value: string,
  restore: (field: T) => void,
) {
  const ref = useRef<T>(null)
  const readInitialEdit = useEffectEvent(() => {
    const field = ref.current
    if (field && field.value !== value) restore(field)
  })

  useLayoutEffect(() => {
    readInitialEdit()
  }, [])

  return ref
}
