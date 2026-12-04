import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { getUserRoleLabel } from '../../constants/navigation'
import { ROUTES } from '../../constants/routes'
import { Avatar } from '../ui'
import * as usersService from '../../features/users/users.service'
import { useTranslation } from '../../context/PreferencesContext'

function getSearchRole(user) {
  const role = getUserRoleLabel(user)
  return role === 'Association' ? 'Student Association' : role
}

const ROLE_BADGE = {
  Student: 'bg-blue-100 text-blue-700',
  Director: 'bg-amber-100 text-amber-800',
  'Student Association': 'bg-emerald-100 text-emerald-800',
}

function highlightMatch(text, query) {
  const index = text.toLocaleLowerCase().indexOf(query)
  if (index < 0) return text
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-blue-100 px-0.5 text-blue-900">
        {text.slice(index, index + query.length)}
      </mark>
      {text.slice(index + query.length)}
    </>
  )
}

function UserSearch() {
  const t = useTranslation()
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [searchRevision, setSearchRevision] = useState(0)
  const [searchResult, setSearchResult] = useState({ key: '', users: [], error: '' })
  const searchId = useId()
  const searchRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const searchKey = normalizedQuery ? `${normalizedQuery}:${searchRevision}` : ''

  useEffect(() => {
    if (!searchKey) return undefined
    let active = true
    usersService.getAll()
      .then((records) => {
        if (active) setSearchResult({ key: searchKey, users: records, error: '' })
      })
      .catch((error) => {
        if (active) {
          setSearchResult({
            key: searchKey,
            users: [],
            error: error.message || t('People could not be loaded.'),
          })
        }
      })
    return () => { active = false }
  }, [searchKey, t])

  const resultIsCurrent = searchResult.key === searchKey
  const matches = useMemo(() => {
    if (!normalizedQuery || !resultIsCurrent) return []
    return searchResult.users
      .filter((user) => user.name?.toLocaleLowerCase().includes(normalizedQuery))
      .slice(0, 8)
  }, [normalizedQuery, resultIsCurrent, searchResult.users])

  useEffect(() => {
    function handleOutsidePointerDown(event) {
      if (!searchRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsidePointerDown)
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown)
  }, [])

  function selectUser(user) {
    setIsOpen(false)
    setQuery('')
    setSearchRevision((revision) => revision + 1)
    navigate(ROUTES.USER_PROFILE(user.id))
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' && matches.length > 0) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => Math.min(index + 1, matches.length - 1))
    } else if (event.key === 'ArrowUp' && matches.length > 0) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && isOpen && matches[activeIndex]) {
      event.preventDefault()
      selectUser(matches[activeIndex])
    } else if (event.key === 'Escape') {
      setIsOpen(false)
    }
  }

  const listboxId = `${searchId}-results`
  const activeOptionId = isOpen && matches[activeIndex]
    ? `${listboxId}-${matches[activeIndex].id}`
    : undefined

  const messageClass = 'px-4 py-6 text-center text-sm text-slate-500'

  return (
    <div ref={searchRef} className="relative min-w-0 flex-1 lg:w-[320px] lg:flex-none xl:w-[360px]">
<<<<<<< HEAD
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
              setIsOpen(true)
            }}
            onFocus={() => {
              setIsOpen(true)
              setSearchRevision((revision) => revision + 1)
            }}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-label="Search people"
            aria-controls={listboxId}
            aria-expanded={isOpen}
            aria-autocomplete="list"
            aria-activedescendant={activeOptionId}
            placeholder="Search people…"
            className="h-11 w-full min-w-0 rounded-full border-2 border-blue-400 bg-white pl-5 pr-10 text-sm tracking-wide text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 focus:ring-blue-100"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery('')
                setActiveIndex(0)
                setIsOpen(true)
                setSearchRevision((revision) => revision + 1)
                inputRef.current?.focus()
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-600"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
        </div>
        <button
          type="button"
          aria-label="Search"
          onClick={() => {
            if (matches[activeIndex]) selectUser(matches[activeIndex])
            else inputRef.current?.focus()
          }}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6" />
            <path d="M15 15l5 5" />
          </svg>
        </button>
      </div>
=======
      <SearchInput
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActiveIndex(0)
          setIsOpen(true)
        }}
        onClear={() => {
          setQuery('')
          setActiveIndex(0)
          setIsOpen(true)
          setSearchRevision((revision) => revision + 1)
        }}
        onFocus={() => {
          setIsOpen(true)
          setSearchRevision((revision) => revision + 1)
        }}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-label={t('Search people')}
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-autocomplete="list"
        aria-activedescendant={activeOptionId}
        placeholder={t('Search people')}
        size="sm"
        wrapperClassName="w-full"
        className="min-w-0 rounded-xl bg-slate-50 focus:bg-white"
      />
>>>>>>> upstream/master

      {isOpen && (
        <div
          id={listboxId}
          className="fixed inset-x-3 top-[72px] z-50 max-h-[min(70vh,26rem)] overflow-y-auto rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/5 sm:absolute sm:inset-x-0 sm:top-full sm:mt-2 sm:max-h-96"
        >
          {!normalizedQuery ? (
<<<<<<< HEAD
            <p role="status" className={messageClass}>
              Search for students, directors, associations, or representatives.
            </p>
          ) : !resultIsCurrent ? (
            <p role="status" className={messageClass}>
              Searching people…
=======
            <p role="status" className="px-4 py-3 text-sm text-slate-500">
              {t('Search for students, directors, associations, or representatives.')}
            </p>
          ) : !resultIsCurrent ? (
            <p role="status" className="px-4 py-3 text-sm text-slate-500">
              {t('Searching people…')}
>>>>>>> upstream/master
            </p>
          ) : searchResult.error ? (
            <p role="alert" className="px-4 py-6 text-center text-sm text-red-700">
              {searchResult.error}
              <button
                type="button"
                onClick={() => setSearchRevision((revision) => revision + 1)}
                className="ms-2 font-semibold underline"
              >
                {t('Try again')}
              </button>
            </p>
          ) : matches.length === 0 ? (
<<<<<<< HEAD
            <p role="status" className={messageClass}>
              No people found for “{query.trim()}”.
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <span>People</span>
                <span>{matches.length} found</span>
              </div>
              <div role="listbox" aria-label="People search results" className="px-2 pb-2">
                {matches.map((user, index) => {
                  const role = getSearchRole(user)
                  const isActive = index === activeIndex
                  return (
                    <button
                      key={user.id}
                      id={`${listboxId}-${user.id}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      tabIndex={-1}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectUser(user)}
                      className={`flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition focus-visible:outline-none ${
                        isActive ? 'bg-blue-50 ring-1 ring-blue-200' : 'hover:bg-slate-50'
                      }`}
                    >
                      <Avatar
                        src={user.avatarUrl}
                        name={user.name}
                        alt=""
                        size="md"
                      />
                      <span className="block min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">
                        {highlightMatch(user.name, normalizedQuery)}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          ROLE_BADGE[role] || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {role}
=======
            <p role="status" className="px-4 py-3 text-sm text-slate-500">
              {t('No people found for “{query}”.', { query: query.trim() })}
            </p>
          ) : (
            <div role="listbox" aria-label={t('People search results')}>
              {matches.map((user, index) => {
                return (
                  <button
                    key={user.id}
                    id={`${listboxId}-${user.id}`}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    tabIndex={-1}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectUser(user)}
                    className="flex w-full min-w-0 items-center gap-3 px-3 py-2.5 text-start hover:bg-violet-50 focus-visible:bg-violet-50 focus-visible:outline-none"
                  >
                    <Avatar
                      src={user.avatarUrl}
                      name={user.name}
                      alt=""
                      size="sm"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {t(getSearchRole(user))}
>>>>>>> upstream/master
                      </span>
                    </button>
                  )
                })}
              </div>
              <div className="hidden items-center gap-4 border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500 sm:flex">
                <span>↑↓ navigate</span>
                <span>↵ open profile</span>
                <span>esc close</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default UserSearch