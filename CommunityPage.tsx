import React, { useMemo, useState } from 'react';
import { Building2, Search } from 'lucide-react';
import { InteractiveBarChart } from '../components/Charts';
import { useEarthmate } from '../context/EarthmateContext';
import { DEMO_COMMUNITY_LOCALITIES } from '../data/sampleData';

type SortMetric = 'wasteReducedKg' | 'co2SavedKg' | 'treesPlanted' | 'participatingFamilies';

export const CommunityPage: React.FC = () => {
  const { theme, state, metrics } = useEarthmate();
  const isDark = theme === 'dark';
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortMetric>('wasteReducedKg');

  const sortedLocalities = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...DEMO_COMMUNITY_LOCALITIES]
      .filter(
        (loc) =>
          !q ||
          loc.locality.toLowerCase().includes(q) ||
          loc.pinCode.includes(q)
      )
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [searchTerm, sortBy]);

  const totals = DEMO_COMMUNITY_LOCALITIES.reduce(
    (acc, loc) => ({
      families: acc.families + loc.participatingFamilies,
      wasteKg: acc.wasteKg + loc.wasteReducedKg,
      co2Kg: acc.co2Kg + loc.co2SavedKg,
      trees: acc.trees + loc.treesPlanted,
    }),
    { families: 0, wasteKg: 0, co2Kg: 0, trees: 0 }
  );

  const chartData = sortedLocalities.map((loc) => ({
    label: loc.locality.split(' ')[0],
    primaryValue: loc.wasteReducedKg,
    secondaryValue: loc.co2SavedKg,
    primaryLabel: 'Waste Reduced (Demo)',
    secondaryLabel: 'Est. CO₂ Saved (Demo)',
  }));

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-[var(--em-muted)]">
          Demo Community Data · Illustrative Neighbourhood Figures
        </p>
        <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
          Community Contributions
        </h1>
      </div>

      {/* Totals Banner */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5">
          <p className="text-xs text-[var(--em-muted)]">Participating Families (Demo)</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
            {totals.families}
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5">
          <p className="text-xs text-[var(--em-text)]">Waste Reduction (Demo)</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-primary)] tabular-nums">
            {totals.wasteKg.toLocaleString()} kg
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5">
          <p className="text-xs text-[var(--em-text)]">Est. CO₂ Savings (Demo)</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
            {totals.co2Kg.toLocaleString()} kg
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5">
          <p className="text-xs text-[var(--em-muted)]">Real Trees Planted (Demo)</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-primary)] tabular-nums">
            {totals.trees.toLocaleString()}
          </p>
        </div>
      </section>

      {/* Household Contribution Callout */}
      <section className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Building2 className="w-5 h-5 text-[var(--em-primary)] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-display font-bold text-[var(--em-heading)]">
              Your Household Contribution ({state.profile.locality} · {state.profile.pinCode})
            </h2>
            <p className="text-xs text-[var(--em-text)]">
              Your household has diverted{' '}
              <strong className="tabular-nums text-[var(--em-heading)]">
                {(metrics.totalWasteRecycledKg + metrics.totalWasteCompostedKg).toFixed(1)} kg
              </strong>{' '}
              of waste, saved an estimated{' '}
              <strong className="tabular-nums text-[var(--em-heading)]">{metrics.estimatedCo2AvoidedKg} kg CO₂</strong>,
              and recorded <strong className="tabular-nums text-[var(--em-heading)]">{metrics.realTreesPlantedCount}</strong>{' '}
              real trees.
            </p>
          </div>
        </div>
      </section>

      {/* Chart + Controls */}
      <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Locality-Wise Comparison (Demo Data)
            </h2>
            <p className="text-xs text-[var(--em-muted)]">
              Search by locality or PIN code and sort by environmental metric.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--em-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter locality or PIN..."
                className="pl-9 pr-3 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-xs text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]"
              />
            </div>

            <select
              aria-label="Sort localities by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMetric)}
              className="px-3 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-xs font-semibold text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]"
            >
              <option value="wasteReducedKg">Sort: Waste Reduced</option>
              <option value="co2SavedKg">Sort: Est. CO₂ Saved</option>
              <option value="treesPlanted">Sort: Trees Planted</option>
              <option value="participatingFamilies">Sort: Families</option>
            </select>
          </div>
        </div>

        <InteractiveBarChart
          data={chartData}
          primaryColor={isDark ? '#C6E88A' : '#315B45'}
          secondaryColor="#A8DADC"
          unit="kg"
        />

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--em-card-secondary)] text-xs font-semibold text-[var(--em-heading)] border-y border-[var(--em-border)]">
                <th className="py-3 px-4">Locality (Demo)</th>
                <th className="py-3 px-3">PIN Code</th>
                <th className="py-3 px-3 text-right">Families</th>
                <th className="py-3 px-3 text-right">Waste Reduced</th>
                <th className="py-3 px-3 text-right">Est. CO₂ Saved</th>
                <th className="py-3 px-4 text-right">Trees Planted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--em-border)] text-sm">
              {sortedLocalities.map((loc) => (
                <tr key={loc.id} className="hover:bg-[var(--em-hover)] transition-colors">
                  <td className="py-3 px-4 font-semibold text-[var(--em-heading)]">
                    {loc.locality}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-[var(--em-muted)] tabular-nums">
                    {loc.pinCode}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[var(--em-text)] tabular-nums">
                    {loc.participatingFamilies}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-semibold text-[var(--em-primary)] tabular-nums">
                    {loc.wasteReducedKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-semibold text-[var(--em-heading)] tabular-nums">
                    {loc.co2SavedKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[var(--em-primary)] tabular-nums">
                    {loc.treesPlanted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
