import React from 'react';
import {
  ArrowRight,
  Award,
  Flame,
  Leaf,
  Recycle,
  Sprout,
  Trash2,
  Trees,
  Users,
} from 'lucide-react';
import { CategoryDonutChart, InteractiveBarChart } from '../components/Charts';
import { useEarthmate } from '../context/EarthmateContext';
import { calculateEntryEmissions } from '../services/calculations';

export const DashboardPage: React.FC = () => {
  const { theme, state, metrics, co2Impact, plantStageInfo, setActivePage } = useEarthmate();
  const isDark = theme === 'dark';

  const recentEntries = [...state.wasteEntries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7);

  const trendData = recentEntries.map((entry) => ({
    label: entry.date.slice(5),
    primaryValue: Number(entry.totalWasteKg.toFixed(1)),
    secondaryValue: Number((entry.recyclableKg + entry.compostedKg).toFixed(1)),
    primaryLabel: 'Total Waste',
    secondaryLabel: 'Recycled + Composted',
  }));

  const categoryTotals = state.wasteEntries.reduce(
    (acc, e) => ({
      wet: acc.wet + e.wetWasteKg,
      plastic: acc.plastic + e.plasticKg,
      paper: acc.paper + e.paperKg,
      otherDry: acc.otherDry + Math.max(0, e.dryWasteKg - e.plasticKg - e.paperKg),
    }),
    { wet: 0, plastic: 0, paper: 0, otherDry: 0 }
  );

  const donutSlices = [
    { label: 'Wet / Organic', value: categoryTotals.wet, color: isDark ? '#C6E88A' : '#315B45' },
    { label: 'Paper & Card', value: categoryTotals.paper, color: '#A8DADC' },
    { label: 'Plastic', value: categoryTotals.plastic, color: isDark ? '#FFAB91' : '#F2A187' },
    { label: 'Other Dry', value: categoryTotals.otherDry, color: isDark ? '#6EE7B7' : '#718174' },
  ];

  const co2ChartData = recentEntries.map((entry) => {
    const calc = calculateEntryEmissions(entry);
    return {
      label: entry.date.slice(5),
      primaryValue: calc.estimatedAvoidedKg,
      secondaryValue: calc.estimatedEmissionsKg,
      primaryLabel: 'Est. CO₂ Avoided',
      secondaryLabel: 'Est. CO₂ Emitted',
    };
  });

  const statCards = [
    {
      label: 'Total Waste Generated',
      value: `${metrics.totalWasteGeneratedKg} kg`,
      subtext: `Across ${state.wasteEntries.length} logged days`,
      icon: Trash2,
      secondary: true,
    },
    {
      label: 'Waste Recycled & Composted',
      value: `${(metrics.totalWasteRecycledKg + metrics.totalWasteCompostedKg).toFixed(1)} kg`,
      subtext: `${metrics.recyclingRatePct}% recovery rate (${metrics.totalWasteRecycledKg} kg recycled)`,
      icon: Recycle,
      secondary: false,
    },
    {
      label: 'Estimated CO₂ Emissions',
      value: `${metrics.estimatedCo2EmissionsKg} kg`,
      subtext: 'Estimated landfill CO₂e from un-diverted waste',
      icon: Leaf,
      secondary: false,
    },
    {
      label: 'CO₂ Emissions Avoided (Est.)',
      value: `${metrics.estimatedCo2AvoidedKg} kg`,
      subtext: 'From recycling, composting, challenges & trees',
      icon: Sprout,
      secondary: true,
    },
    {
      label: 'Real Trees Planted',
      value: `${metrics.realTreesPlantedCount}`,
      subtext: `${metrics.survivingTreesCount} thriving/healthy · Goal: ${state.profile.monthlyTreeGoal}/mo`,
      icon: Trees,
      secondary: false,
    },
    {
      label: 'Eco Points',
      value: `${metrics.ecoPoints} pts`,
      subtext: `Virtual Plant Pet: ${state.plantPet.name} (${plantStageInfo.stage})`,
      icon: Award,
      secondary: false,
    },
    {
      label: 'Daily Activity Streak',
      value: `${metrics.streakDays} days`,
      subtext: `Last active ${state.lastActiveDate}`,
      icon: Flame,
      secondary: true,
    },
    {
      label: 'Family Contribution',
      value: `${metrics.familyCombinedWasteReducedKg} kg`,
      subtext: `${metrics.familyCombinedEcoPoints} combined pts · ${state.familyMembers.length} members`,
      icon: Users,
      secondary: false,
    },
  ];

  const primaryBar = isDark ? '#C6E88A' : '#315B45';
  const accentBar = isDark ? '#FFAB91' : '#F2A187';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            {state.profile.householdName} · {state.profile.locality} ({state.profile.pinCode}) · Live Local Data
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            Climate Action Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActivePage('waste-tracker')}
            className="px-4 py-2 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            + Log Daily Waste
          </button>
          <button
            type="button"
            onClick={() => setActivePage('daily-earth-report')}
            className="px-4 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-card)] text-[var(--em-heading)] text-sm font-semibold hover:bg-[var(--em-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            Daily Earth Report
          </button>
          <button
            type="button"
            onClick={() => setActivePage('challenges')}
            className="px-4 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-card)] text-[var(--em-heading)] text-sm font-semibold hover:bg-[var(--em-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            Daily Challenges
          </button>
        </div>
      </div>

      {/* 8 Required Dashboard KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Dashboard statistics">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border border-[var(--em-border)] p-5 flex flex-col justify-between gap-3 transition-colors ${
                card.secondary ? 'bg-[var(--em-card-secondary)]' : 'bg-[var(--em-card)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--em-muted)]">{card.label}</span>
                <Icon className="w-4 h-4 shrink-0 text-[var(--em-primary)]" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[var(--em-text)] leading-snug">{card.subtext}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Interactive Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                Recent Waste Generated vs. Diverted
              </h2>
              <p className="text-xs text-[var(--em-muted)]">
                Hover bars for daily totals (kg). Diverted includes recycled + composted waste.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--em-text)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: primaryBar }} />
                Total Waste
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#A8DADC]" />
                Diverted
              </span>
            </div>
          </div>

          <InteractiveBarChart
            data={trendData}
            primaryColor={primaryBar}
            secondaryColor="#A8DADC"
            unit="kg"
          />
        </div>

        <div className="xl:col-span-5 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Waste Category Breakdown
            </h2>
            <p className="text-xs text-[var(--em-muted)]">
              Cumulative composition across all logged days.
            </p>
          </div>

          <CategoryDonutChart
            slices={donutSlices}
            centerLabel={`${metrics.totalWasteGeneratedKg} kg`}
            centerSublabel="Total Logged"
            unit="kg"
          />
        </div>
      </section>

      {/* Estimated CO2 Emissions vs Avoided + Plant Pet / Quick Navigation */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                Estimated Daily CO₂ Avoided vs. Emitted
              </h2>
              <p className="text-xs text-[var(--em-muted)]">
                Calculated using simplified household emission factors (educational estimates).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('climate-impact')}
              className="text-xs font-semibold text-[var(--em-primary)] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Open 1-Year Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <InteractiveBarChart
            data={co2ChartData}
            primaryColor={primaryBar}
            secondaryColor={accentBar}
            unit="kg CO₂e"
          />
        </div>

        <div className="xl:col-span-5 rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--em-primary)]">
                Virtual Companion Progress
              </span>
              <span className="text-xs font-mono font-semibold text-[var(--em-heading)] tabular-nums">
                Stage {plantStageInfo.stageIndex + 1}/5
              </span>
            </div>

            <h2 className="text-xl font-display font-bold text-[var(--em-heading)]">
              {plantStageInfo.stage}: {state.plantPet.name}
            </h2>
            <p className="text-sm text-[var(--em-text)]">{state.plantPet.moodMessage}</p>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs text-[var(--em-text)] tabular-nums">
                <span>Growth toward {plantStageInfo.nextStage ?? 'Max Stage'}</span>
                <span className="font-mono font-semibold">{plantStageInfo.progressPct}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[var(--em-card)] border border-[var(--em-border)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--em-primary)] transition-all duration-300"
                  style={{ width: `${plantStageInfo.progressPct}%` }}
                />
              </div>
              {plantStageInfo.nextStage && (
                <p className="text-xs text-[var(--em-muted)] tabular-nums">
                  {plantStageInfo.pointsToNext} more Eco Points to reach {plantStageInfo.nextStage}.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setActivePage('plant-pet')}
              className="px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Care for Plant Pet
            </button>
            <button
              type="button"
              onClick={() => setActivePage('tree-plantation')}
              className="px-4 py-2.5 rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] text-[var(--em-heading)] text-xs font-semibold hover:bg-[var(--em-hover)] transition-colors whitespace-nowrap"
            >
              Record Real Tree
            </button>
          </div>
        </div>
      </section>

      {/* Connected CO2 Impact Calculator Summary */}
      <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--em-muted)]">
              Connected Activity Model · Live from Waste Tracker, Transport &amp; Electricity
            </p>
            <h2 className="text-xl font-display font-bold text-[var(--em-heading)]">
              Household CO₂ Impact Summary
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setActivePage('co2-calculator')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Open CO₂ Calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 tabular-nums">
          <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4">
            <p className="text-xs text-[var(--em-text)]">Est. Monthly Total</p>
            <p className="mt-1 text-xl font-display font-bold text-[var(--em-heading)]">
              {co2Impact.totalMonthlyCo2Kg} kg
            </p>
            <p className="text-[11px] text-[var(--em-muted)]">
              ~{co2Impact.dailyAverageCo2Kg} kg CO₂e/day
            </p>
          </div>

          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-4">
            <p className="text-xs text-[var(--em-muted)]">Transport</p>
            <p className="mt-1 text-xl font-display font-bold text-[var(--em-heading)]">
              {co2Impact.transportEmissionsKg} kg
            </p>
            <p className="text-[11px] text-[var(--em-muted)] capitalize">
              {co2Impact.inputs.transportType} · {co2Impact.monthlyDistanceKm} km/mo
            </p>
          </div>

          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-4">
            <p className="text-xs text-[var(--em-muted)]">Electricity</p>
            <p className="mt-1 text-xl font-display font-bold text-[var(--em-heading)]">
              {co2Impact.electricityEmissionsKg} kg
            </p>
            <p className="text-[11px] text-[var(--em-muted)]">
              {co2Impact.inputs.monthlyElectricityKwh} kWh/mo
            </p>
          </div>

          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-4">
            <p className="text-xs text-[var(--em-muted)]">Waste (Landfill)</p>
            <p className="mt-1 text-xl font-display font-bold text-[var(--em-heading)]">
              {co2Impact.wasteEmissionsKg} kg
            </p>
            <p className="text-[11px] text-[var(--em-muted)]">
              {co2Impact.wasteSummaryMonthlyKg.residualLandfillKg} kg un-diverted
            </p>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4">
            <p className="text-xs text-[var(--em-text)]">Potential Savings</p>
            <p className="mt-1 text-xl font-display font-bold text-[var(--em-primary)]">
              {co2Impact.potentialSavingsMonthlyKg} kg
            </p>
            <p className="text-[11px] text-[var(--em-muted)]">Per month achievable</p>
          </div>
        </div>
      </section>
    </div>
  );
};
