import { useEffect, useRef } from 'react'
import { FiMic, FiPlus, FiZap } from 'react-icons/fi'

function TaskInput({
  value,
  onChange,
  onAdd,
  onVoice,
  isListening = false,
  placeholder = 'Describe your day in messy, human language...',
}) {
  const textareaRef = useRef(null)

  useEffect(() => {
    if (!textareaRef.current) return
    textareaRef.current.style.height = 'auto'
    textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
  }, [value])

  return (
    <div className="glass-panel p-5 md:p-6">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-sky-500/15 text-sky-300">
          <FiZap />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">Task Forge</h3>
          <p className="text-sm text-slate-400">Turn messy input into an actionable day.</p>
        </div>
      </div>

      <div className="mt-5">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={4}
          className="min-h-[140px] w-full resize-none rounded-[1.5rem] border border-white/10 bg-slate-950/60 px-4 py-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400/60 focus:ring-4 focus:ring-sky-500/10"
        />
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onVoice}
          className={`inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/5 ${
            isListening ? 'bg-rose-500/15 text-rose-200' : 'bg-white/5'
          }`}
        >
          <FiMic />
          {isListening ? 'Listening...' : 'Voice Input'}
        </button>

        <button
          type="button"
          onClick={onAdd}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-glow transition hover:scale-[1.01]"
        >
          <FiPlus />
          Add to Plan
        </button>
      </div>
    </div>
  )
}

export default TaskInput
