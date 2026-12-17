import { Calendar, ChevronDown } from 'lucide-react';
import type { DateRangePreset } from '@/lib/dateRanges';

interface DateRangePickerProps {
  value: DateRangePreset;
  onChange: (value: DateRangePreset) => void;
}

const PRESETS: Array<{ value: DateRangePreset; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last7days', label: 'Last 7 Days' },
];

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  return (
    <div className="relative inline-flex items-center">
      <Calendar
        className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500"
        aria-hidden="true"
      />
      <select
        id="date-range-select"
        name="dateRange"
        aria-label="Select date range"
        value={value}
        onChange={(e) => onChange(e.target.value as DateRangePreset)}
        className="h-9 min-w-[140px] cursor-pointer appearance-none rounded-md border border-slate-200 bg-white pl-9 pr-8 text-sm font-medium text-slate-700 shadow-card transition-colors hover:border-slate-300 focus:border-brand-500 focus:outline-none"
      >
        {PRESETS.map((preset) => (
          <option key={preset.value} value={preset.value}>
            {preset.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 h-4 w-4 text-slate-400"
        aria-hidden="true"
      />
    </div>
  );
}
