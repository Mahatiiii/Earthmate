import React, { useMemo, useState } from 'react';
import { Lightbulb, Plus, Trash2 } from 'lucide-react';
import { CategoryDonutChart, InteractiveBarChart } from '../components/Charts';
import { GiveItAnotherLife } from '../components/GiveItAnotherLife';
import { useEarthmate } from '../context/EarthmateContext';
import { getWasteReductionSuggestions } from '../services/calculations';

export const WasteTrackerPage: React.FC = () => {
  const { theme, state, addWasteEntry, deleteWasteEntry } = useEarthmate();
  const isDark = theme === 'dark';

  const [reportPeriod, setReportPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [wetWaste, setWetWaste] = useState('0.8');
  const [dryWaste, setDryWaste] = useState('1.1');
  const [totalWaste, setTotalWaste] = useState('1.9');
  const [autoTotal, setAutoTotal] = useState(true);
  const [plastic, setPlastic] = useState('0.2');
  const [paper, setPaper] = useState('0.5');
  const [recyclable, setRecyclable] = useState('0.9');
  const [composted, setComposted] = useState('0.7');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const handleWetOrDryChange = (nextWet: string, nextDry: string) => {
    setWetWaste(nextWet);
    setDryWaste(nextDry);
    if (autoTotal) {
      const w = parseFloat(nextWet) || 0;
      const d = parseFloat(nextDry) || 0;
      setTotalWaste((w + d).toFixed(2));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      setFormError('Please select a valid date.');
      return;
    }

    const nums = {
      total: parseFloat(totalWaste),
      wet: parseFloat(wetWaste),
      dry: parseFloat(dryWaste),
      plastic: parseFloat(plastic),
      paper: parseFloat(paper),
      recyclable: parseFloat(recyclable),
      composted: parseFloat(composted),
    };

    for (const [key, val] of Object.entries(nums)) {
      if (Number.isNaN(val) || val < 0) {
        setFormError(`Please enter a valid non-negative number for ${key} waste.`);
        return;
      }
    }

    if (nums.total <= 0) {
      setFormError('Total waste must be greater than 0 kg.');
      return;
    }

    if (nums.plastic + nums.paper > nums.dry + 0.05) {
      setFormError('Plastic + Paper cannot exceed Dry Waste.');
      return;
    }

    if (nums.recyclable + nums.composted > nums.total + 0.05) {
      setFormError('Recyclable + Composted waste cannot exceed Total Waste.');
      return;
    }

    setFormError('');
    addWasteEntry({
      date,
      totalWasteKg: Number(nums.total.toFixed(2)),
      wetWasteKg: Number(nums.wet.toFixed(2)),
      dryWasteKg: Number(nums.dry.toFixed(2)),
      plasticKg: Number(nums.plastic.toFixed(2)),
      paperKg: Number(nums.paper.toFixed(2)),
      recyclableKg: Number(nums.recyclable.toFixed(2)),
      compostedKg: Number(nums.composted.toFixed(2)),
      notes: notes.trim() || undefined,
    });
    setNotes('');
  };

  const filteredEntries = useMemo(() => {
    const daysLimit = reportPeriod === 'weekly' ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysLimit);
    const cutoffIso = cutoff.toISOString().slice(0, 10);

    return state.wasteEntries
      .filter((entry) => entry.date >= cutoffIso)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.wasteEntries, reportPeriod]);

  const summary = useMemo(() => {
    return filteredEntries.reduce(
      (acc, e) => ({
        total: acc.total + e.totalWasteKg,
        wet: acc.wet + e.wetWasteKg,
        dry: acc.dry + e.dryWasteKg,
        plastic: acc.plastic + e.plasticKg,
        paper: acc.paper + e.paperKg,
        recyclable: acc.recyclable + e.recyclableKg,
        composted: acc.composted + e.compostedKg,
      }),
      { total: 0, wet: 0, dry: 0, plastic: 0, paper: 0, recyclable: 0, composted: 0 }
    );
  }, [filteredEntries]);

  const chartData = useMemo(() => {
    return [...filteredEntries]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-12)
      .map((e) => ({
        label: e.date.slice(5),
        primaryValue: e.totalWasteKg,
        secondaryValue: Number((e.recyclableKg + e.compostedKg).toFixed(2)),
        primaryLabel: 'Total Waste',
        secondaryLabel: 'Recycled + Composted',
      }));
  }, [filteredEntries]);

  const donutSlices = [
    { label: 'Wet Waste', value: summary.wet, color: isDark ? '#C6E88A' : '#315B45' },
    { label: 'Paper', value: summary.paper, color: '#A8DADC' },
    { label: 'Plastic', value: summary.plastic, color: isDark ? '#FFAB91' : '#F2A187' },
    {
      label: 'Other Dry',
      value: Math.max(0, summary.dry - summary.plastic - summary.paper),
      color: isDark ? '#6EE7B7' : '#718174',
    },
  ];

  const suggestions = useMemo(
    () => getWasteReductionSuggestions(filteredEntries),
    [filteredEntries]
  );

  const recoveryRate =
    summary.total > 0
      ? Math.min(100, Math.round(((summary.recyclable + summary.composted) / summary.total) * 100))
      : 0;

  const inputClass =
    'w-full px-3 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm font-mono text-[var(--em-heading)] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            Daily Garbage & Recovery Log · Updates Dashboard & Eco Points (+15 pts/entry)
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            Waste Tracker
          </h1>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] self-start sm:self-auto"
          role="tablist"
          aria-label="Report period"
        >
          <button
            type="button"
            role="tab"
            aria-selected={reportPeriod === 'weekly'}
            onClick={() => setReportPeriod('weekly')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              reportPeriod === 'weekly'
                ? 'bg-[var(--em-card)] text-[var(--em-heading)] shadow-2xs'
                : 'text-[var(--em-text)] hover:text-[var(--em-heading)]'
            }`}
          >
            Weekly Report (7d)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={reportPeriod === 'monthly'}
            onClick={() => setReportPeriod('monthly')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              reportPeriod === 'monthly'
                ? 'bg-[var(--em-card)] text-[var(--em-heading)] shadow-2xs'
                : 'text-[var(--em-text)] hover:text-[var(--em-heading)]'
            }`}
          >
            Monthly Report (30d)
          </button>
        </div>
      </div>

      {/* Form + Period Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Log Daily Waste (kg)
            </h2>
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--em-text)] cursor-pointer">
              <input
                type="checkbox"
                checked={autoTotal}
                onChange={(e) => setAutoTotal(e.target.checked)}
                className="rounded accent-[var(--em-primary)]"
              />
              <span>Auto-sum Wet + Dry</span>
            </label>
          </div>

          {formError && (
            <div className="rounded-xl bg-[var(--em-danger-bg)] border border-[var(--em-danger-border)] px-3.5 py-2.5 text-xs text-[var(--em-danger-text)]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Total Waste (kg)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={totalWaste}
                disabled={autoTotal}
                onChange={(e) => setTotalWaste(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Wet Waste (kg)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={wetWaste}
                onChange={(e) => handleWetOrDryChange(e.target.value, dryWaste)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Dry Waste (kg)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={dryWaste}
                onChange={(e) => handleWetOrDryChange(wetWaste, e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Plastic (kg)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={plastic}
                onChange={(e) => setPlastic(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Paper (kg)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={paper}
                onChange={(e) => setPaper(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Recyclable Waste (kg)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={recyclable}
                onChange={(e) => setRecyclable(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Composted Waste (kg)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={composted}
                onChange={(e) => setComposted(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
              Note (optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Composted kitchen scraps and flattened cartons"
              className="w-full px-3 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span>Save Daily Waste Entry</span>
          </button>
        </form>

        {/* Report Summary + Charts */}
        <div className="xl:col-span-7 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-4">
              <p className="text-xs text-[var(--em-muted)]">Total Generated</p>
              <p className="mt-1 text-2xl font-display font-bold text-[var(--em-heading)] tabular-nums">
                {summary.total.toFixed(1)} kg
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4">
              <p className="text-xs text-[var(--em-text)]">Recycled</p>
              <p className="mt-1 text-2xl font-display font-bold text-[var(--em-primary)] tabular-nums">
                {summary.recyclable.toFixed(1)} kg
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4">
              <p className="text-xs text-[var(--em-text)]">Composted</p>
              <p className="mt-1 text-2xl font-display font-bold text-[var(--em-heading)] tabular-nums">
                {summary.composted.toFixed(1)} kg
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-4">
              <p className="text-xs text-[var(--em-muted)]">Recovery Rate</p>
              <p className="mt-1 text-2xl font-display font-bold text-[var(--em-primary)] tabular-nums">
                {recoveryRate}%
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                {reportPeriod === 'weekly' ? 'Weekly' : 'Monthly'} Waste vs. Recovery Trend
              </h2>
              <span className="text-xs text-[var(--em-muted)] tabular-nums">
                {filteredEntries.length} logged days
              </span>
            </div>
            <InteractiveBarChart
              data={chartData}
              primaryColor={isDark ? '#C6E88A' : '#315B45'}
              secondaryColor="#A8DADC"
              unit="kg"
            />
          </div>
        </div>
      </div>

      {/* Creative Reuse Guide: Give It Another Life */}
      <GiveItAnotherLife />

      {/* Category Breakdown & Tailored Reduction Suggestions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
          <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
            {reportPeriod === 'weekly' ? '7-Day' : '30-Day'} Category Breakdown
          </h2>
          <CategoryDonutChart
            slices={donutSlices}
            centerLabel={`${summary.total.toFixed(1)} kg`}
            centerSublabel={reportPeriod === 'weekly' ? '7-Day Total' : '30-Day Total'}
            unit="kg"
          />
        </div>

        <div className="xl:col-span-6 rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[var(--em-primary)]" />
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Waste Reduction Suggestions
            </h2>
          </div>

          <div className="space-y-3">
            {suggestions.map((tip) => (
              <div
                key={tip.title}
                className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-4 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--em-heading)]">{tip.title}</h3>
                  <span className="text-xs font-medium text-[var(--em-primary)] whitespace-nowrap">
                    {tip.focus}
                  </span>
                </div>
                <p className="text-xs text-[var(--em-text)] leading-relaxed">{tip.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Logged Entries Table */}
      <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--em-border)] flex items-center justify-between">
          <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
            Logged Entries ({filteredEntries.length})
          </h2>
          <span className="text-xs text-[var(--em-muted)]">
            Target: &le; {state.profile.dailyWasteTargetKg} kg/day
          </span>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--em-muted)]">
            No entries recorded for this window yet. Use the form above to add your first daily log.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--em-card-secondary)] text-xs font-semibold text-[var(--em-heading)] border-b border-[var(--em-border)]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-3 text-right">Total</th>
                  <th className="py-3 px-3 text-right">Wet</th>
                  <th className="py-3 px-3 text-right">Dry</th>
                  <th className="py-3 px-3 text-right">Plastic</th>
                  <th className="py-3 px-3 text-right">Paper</th>
                  <th className="py-3 px-3 text-right">Recycled</th>
                  <th className="py-3 px-3 text-right">Composted</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--em-border)] text-sm">
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[var(--em-hover)] transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-[var(--em-heading)] whitespace-nowrap tabular-nums">
                      {entry.date}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-[var(--em-heading)] tabular-nums">
                      {entry.totalWasteKg.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[var(--em-text)] tabular-nums">
                      {entry.wetWasteKg.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[var(--em-text)] tabular-nums">
                      {entry.dryWasteKg.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[var(--em-accent)] tabular-nums">
                      {entry.plasticKg.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[var(--em-text)] tabular-nums">
                      {entry.paperKg.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[var(--em-primary)] tabular-nums">
                      {entry.recyclableKg.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[var(--em-primary)] tabular-nums">
                      {entry.compostedKg.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--em-muted)] max-w-[200px] truncate">
                      {entry.notes ?? '—'}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteWasteEntry(entry.id)}
                        aria-label={`Delete entry from ${entry.date}`}
                        className="p-1.5 rounded-lg text-[var(--em-muted)] hover:text-[var(--em-danger-text)] hover:bg-[var(--em-danger-bg)] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
