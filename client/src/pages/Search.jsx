import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BackIcon, SearchIcon } from '../components/Icons.jsx'
import { ErrorMessage, LoadingRows } from '../components/Status.jsx'
import TaskRow from '../components/TaskRow.jsx'
import { useSearch } from '../lib/queries.js'

function Results({ query, search }) {
  if (!query) return <p className="text-sm text-muted">Search by title or description.</p>
  if (search.error) return <ErrorMessage error={search.error} onRetry={search.refetch} />
  if (!search.data) return <LoadingRows />
  if (!search.data.length) return <p className="text-sm text-muted">No tasks match “{query}”.</p>
  return (
    <ul>
      {search.data.map((task) => (
        <TaskRow key={task.id} task={task} showDate />
      ))}
    </ul>
  )
}

export default function Search() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const [text, setText] = useState(query)
  const search = useSearch(query)

  // wait for a pause in typing before asking the API
  useEffect(() => {
    const next = text.trim()
    if (next === query) return
    const timer = setTimeout(() => setParams(next ? { q: next } : {}, { replace: true }), 250)
    return () => clearTimeout(timer)
  }, [text, query, setParams])

  return (
    <main className="mx-auto min-h-dvh bg-white max-w-md px-6 pt-7.75 pb-12 lg:max-w-2xl">
      <h1 className="sr-only">Search tasks</h1>
      <Link to="/" aria-label="Back to home" className="-m-2.5 inline-block p-2.5 text-black">
        <BackIcon />
      </Link>
      <label className="mt-6 flex h-11.75 items-center rounded-sm border border-[#e6e6e6] bg-white pr-3.5 focus-within:border-brand">
        <span className="sr-only">Search for a task</span>
        <input
          type="search"
          autoFocus
          enterKeyHint="search"
          placeholder="Search for a task"
          maxLength={100}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent pl-5 text-xs font-light outline-none placeholder:text-black/60"
        />
        <SearchIcon />
      </label>
      <div className="mt-8.25">
        <Results query={query} search={search} />
      </div>
    </main>
  )
}
