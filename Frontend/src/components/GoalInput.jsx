import { FiTarget } from 'react-icons/fi'

function GoalInput({ value, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <FiTarget className="text-sky-300" />
        <label className="text-sm font-medium text-slate-200">Weekly Goals</label>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Example: ship onboarding, exercise 3x, close support tickets, prep review"
        rows={3}
        maxLength={220}
        className="w-full resize-none rounded-[1.35rem] border border-white/10 bg-slate-950/60 px-4 py-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400/60 focus:ring-4 focus:ring-sky-500/10"
      />
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Used to align daily tasks with your longer-term outcomes.</span>
        <span>{value.length}/220</span>
      </div>
    </div>
  )
}

export default GoalInput
