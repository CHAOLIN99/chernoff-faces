import { useRef, useState } from 'react'
import sampleUrl from '../../data/sample-expenses.csv?url'
import { parseExpenses, type ParseResult } from '../../lib/parse'

export type Loaded = ParseResult & { name: string }

interface Props {
  current: Loaded
  isSample: boolean
  onLoad: (data: Loaded) => void
  onReset: () => void
}

export function Dropzone({ current, isSample, onLoad, onReset }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const read = async (file: File | undefined) => {
    if (!file) return
    let result
    try {
      result = parseExpenses(await file.text())
    } catch {
      setError(`${file.name}: could not be read.`)
      return
    }
    if (result.error) setError(`${file.name}: ${result.error}`)
    else {
      setError(null)
      onLoad({ name: file.name, ...result })
    }
  }

  return (
    <div
      className={`dropzone ${dragging ? 'dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        void read(e.dataTransfer.files[0])
      }}
    >
      <div>
        <p className="dropzone-title">
          Showing <strong>{current.name}</strong>: {current.rows.length} rows
          {current.skipped > 0 && <span className="muted"> ({current.skipped} skipped)</span>}
        </p>
        <p className="muted">
          Drop a CSV with <code>Date</code>, <code>Category</code> and <code>Amount</code> columns, or{' '}
          <a href={sampleUrl} download="sample-expenses.csv">
            download the sample
          </a>{' '}
          to see the format. Files never leave your browser.
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="dropzone-actions">
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={(e) => {
            void read(e.target.files?.[0])
            e.target.value = '' // so choosing the same file again still fires change
          }}
        />
        <button className="btn btn-primary" onClick={() => input.current?.click()}>
          Choose CSV
        </button>
        {!isSample && (
          <button
            className="btn btn-ghost"
            onClick={() => {
              setError(null)
              onReset()
            }}
          >
            Back to sample
          </button>
        )}
      </div>
    </div>
  )
}
