import { FiMaximize2, FiMinimize2 } from 'react-icons/fi'

function FocusModeButton({ isActive, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(!isActive)}
      className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
        isActive
          ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-100'
          : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/8'
      }`}
    >
      {isActive ? <FiMinimize2 /> : <FiMaximize2 />}
      {isActive ? 'Exit Focus' : 'Focus Mode'}
    </button>
  )
}

export default FocusModeButton
