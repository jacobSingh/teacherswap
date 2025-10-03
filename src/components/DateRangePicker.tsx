import { useState } from 'react';
import { DateRange } from '../types';

interface DateRangePickerProps {
  dateRanges: DateRange[];
  onChange: (ranges: DateRange[]) => void;
}

export default function DateRangePicker({ dateRanges, onChange }: DateRangePickerProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const addDateRange = () => {
    if (!startDate || !endDate) {
      alert('Please select both start and end dates');
      return;
    }

    if (new Date(startDate) >= new Date(endDate)) {
      alert('End date must be after start date');
      return;
    }

    const newRange: DateRange = { startDate, endDate };
    onChange([...dateRanges, newRange]);
    setStartDate('');
    setEndDate('');
  };

  const removeDateRange = (index: number) => {
    onChange(dateRanges.filter((_, i) => i !== index));
  };

  const formatDateRange = (range: DateRange) => {
    try {
      const start = new Date(range.startDate);
      const end = new Date(range.endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return 'Invalid Date - Invalid Date';
      }

      const startStr = start.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const endStr = end.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `${startStr} - ${endStr}`;
    } catch (error) {
      return 'Invalid Date - Invalid Date';
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Available Dates
      </label>

      {/* Add New Date Range */}
      <div className="bg-cream/50 border border-slate/20 rounded-lg p-4 mb-4">
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div>
            <label className="block text-xs font-medium text-slate mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker?.()}
              className="w-full px-3 py-2 border border-slate/20 rounded focus:ring-2 focus:ring-primary focus:border-primary bg-white cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate mb-1">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker?.()}
              className="w-full px-3 py-2 border border-slate/20 rounded focus:ring-2 focus:ring-primary focus:border-primary bg-white cursor-pointer"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={addDateRange}
          className="w-full bg-primary text-cream py-2 rounded hover:bg-secondary transition font-medium"
        >
          + Add Availability Period
        </button>
      </div>

      {/* Display Current Date Ranges */}
      {dateRanges.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate">
            {dateRanges.length} Availability Period{dateRanges.length !== 1 ? 's' : ''}:
          </p>
          {dateRanges.map((range, index) => (
            <div
              key={index}
              className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded-lg px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm font-medium text-slate">
                  {formatDateRange(range)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeDateRange(index)}
                className="text-primary hover:text-secondary transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate/60 italic">
          No availability periods added yet. Add at least one period above.
        </p>
      )}
    </div>
  );
}
