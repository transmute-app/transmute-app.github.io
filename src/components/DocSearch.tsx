import { useDeferredValue, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHydratedField } from '../hooks/useHydratedField'
import { highlightQuery, searchDocs, type DocsSearchEntry, type LocalSearchResult } from '../lib/docsSearch'

const subscribe = () => () => {}

export default function DocSearch() {
  const modifier = useSyncExternalStore(
    subscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'),
    () => 'Ctrl',
  )
  const listId = useId()
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [searchIndex, setSearchIndex] = useState<DocsSearchEntry[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const input = useHydratedField<HTMLInputElement>(query, (field) => {
    setQuery(field.value)
    setOpen(document.activeElement === field && Boolean(field.value.trim()))
  })
  const navigate = useNavigate()
  const deferredQuery = useDeferredValue(query)
  const results = deferredQuery.trim() ? searchDocs(searchIndex, deferredQuery) : []
  const selectedIndex = Math.min(activeIndex, Math.max(results.length - 1, 0))

  useEffect(() => {
    let cancelled = false

    fetch('/docs-search.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load local search index')
        }

        return response.json() as Promise<DocsSearchEntry[]>
      })
      .then((data) => {
        if (!cancelled) {
          setSearchIndex(Array.isArray(data) ? data : [])
          setLoadState('ready')
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSearchIndex([])
          setLoadState('error')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey) return
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      if (document.querySelector('dialog[open]')) return
      event.preventDefault()
      input.current?.focus()
      input.current?.select()
    }
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', focusSearch)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('keydown', focusSearch)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [input])

  useEffect(() => {
    if (open) document.getElementById(`${listId}-${selectedIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [listId, selectedIndex, open])

  function handleSelect(result: LocalSearchResult) {
    const search = new URLSearchParams({
      match: result.matchText,
      section: result.headingId,
    })

    navigate({
      pathname: `/docs/${result.slug}/`,
      search: `?${search.toString()}`,
      hash: result.headingId ? `#${result.headingId}` : '',
    })

    input.current?.blur()
    setQuery('')
    setOpen(false)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      input.current?.blur()
      return
    }
    if (!open || results.length === 0) {
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((current) => (current + 1) % results.length)
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((current) => (current - 1 + results.length) % results.length)
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      handleSelect(results[selectedIndex])
      return
    }
  }

  return (
    <div ref={containerRef} className="doc-search">
      <div className="doc-search-field">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
          <path strokeLinecap="round" d="m21 21-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0" />
        </svg>
        <input
          ref={input}
          aria-keyshortcuts="Control+k Meta+k"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
            setOpen(Boolean(event.target.value.trim()))
          }}
          onBlur={() => setOpen(false)}
          onFocus={() => query.trim() && setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search docs…"
          aria-label="Search documentation"
          aria-controls={open ? listId : undefined}
          aria-expanded={open}
          aria-activedescendant={open && results.length ? `${listId}-${selectedIndex}` : undefined}
        />
        {!query && <kbd aria-hidden="true">{modifier} K</kbd>}
      </div>
      {open && query.trim() && (
        <div className="doc-search-results">
          <div id={listId} role="listbox" aria-label="Documentation search results">
            {results.map((result, index) => (
              <button
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={selectedIndex === index}
                id={`${listId}-${index}`}
                key={`${result.slug}-${result.headingId}-${index}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelect(result)}
              >
                <span className="doc-search-result-title">
                  {result.title}
                  {result.sectionTitle !== result.title && <small>{result.sectionTitle}</small>}
                </span>
                <span className="doc-search-excerpt">
                  {highlightQuery(result.excerpt, result.matchText).map((part, partIndex) =>
                    part.match ? <mark key={partIndex}>{part.text}</mark> : <span key={partIndex}>{part.text}</span>,
                  )}
                </span>
              </button>
            ))}
          </div>
          {results.length === 0 && (
            <p className="doc-search-message" role="status">
              {loadState === 'loading'
                ? 'Loading the handbook…'
                : loadState === 'error'
                  ? 'Search is unavailable. You can still browse every guide below.'
                  : 'No matches yet. Try a feature, format, or setting name.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
