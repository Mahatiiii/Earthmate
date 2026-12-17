import React from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookmarkPlus,
  Car,
  Info,
  Lightbulb,
  Recycle,
  Trash2,
  Zap,
} from 'lucide-react';
import { CategoryDonutChart, InteractiveBarChart } from '../components/Charts';
import { useEarthmate } from '../context/EarthmateContext';
import {
  EMISSION_FACTORS,
  TRANSPORT_MODES,
  TRAVEL_FREQUENCIES,
} from '../services/calculations';
import type { WasteWindowOption } from '../types/earthmate';

export const Co2CalculatorPage: React.FC = () => {
  const {
    theme,
    state,
    co2Impact,
    updateCo2Inputs,
    saveCo2Snapshot,
    deleteCo2Snapshot,
    setActivePage,
  } = useEarthmate();

  const isDark = theme === 'dark';
  const { inputs, wasteSummaryMonthlyKg } = co2Impact;

  const previousRecord = state.co2Calculator.history[0] ?? null;
  const deltaKg = previousRecord
    ? Number((co2Impact.totalMonthlyCo2Kg - previousRecord.totalMonthlyCo2Kg).toFixed(1))
    : null;
  const deltaPct =
    previousRecord && previousRecord.totalMonthlyCo2Kg > 0 && deltaKg !== null
      ? Math.round((deltaKg / previousRecord.totalMonthlyCo2Kg) * 100)
      : null;

  const primaryColor = isDark ? '#C6E88A' : '#315B45';
  const accentColor = isDark ? '#FFAB91' : '#F2A187';
  const highlightColor = '#A8DADC';

  const categorySlices = [
    { label: 'Electricity', value: co2Impact.electricityEmissionsKg, color: accentColor },
    { label: 'Transport', value: co2Impact.transportEmissionsKg, color: primaryColor },
    { label: 'Waste (Landfill)', value: co2Impact.wasteEmissionsKg, color: highlightColor },
  ];

  const categoryBars = [
    {
      label: 'Transport',
      value: co2Impact.transportEmissionsKg,
      potentialSaving: co2Impact.potentialBreakdownKg.transport,
      color: primaryColor,
      detail: `${co2Impact.monthlyDistanceKm} km/mo · ${co2Impact.transportFactorKgPerKm} kg/km`,
    },
    {
      label: 'Electricity',
      value: co2Impact.electricityEmissionsKg,
      potentialSaving: co2Impact.potentialBreakdownKg.electricity,
      color: accentColor,
      detail: `${inputs.monthlyElectricityKwh} kWh/mo · ${EMISSION_FACTORS.electricityCo2PerKwh} kg/kWh`,
    },
    {
      label: 'Waste (Residual)',
      value: co2Impact.wasteEmissionsKg,
      potentialSaving: co2Impact.potentialBreakdownKg.waste,
      color: highlightColor,
      detail: `${wasteSummaryMonthlyKg.residualLandfillKg} kg/mo un-diverted (${wasteSummaryMonthlyKg.windowLabel})`,
    },
  ];

  const comparisonChartData = [
    ...[...state.co2Calculator.history]
      .slice(0, 4)
      .reverse()
      .map((snap) => ({
        label: snap.dateLabel.slice(5),
        primaryValue: snap.totalMonthlyCo2Kg,
        secondaryValue: snap.potentialSavingsMonthlyKg,
        primaryLabel: 'Est. CO₂ / mo',
        secondaryLabel: 'Potential Saving',
      })),
    {
      label: 'Current',
      primaryValue: co2Impact.totalMonthlyCo2Kg,
      secondaryValue: co2Impact.potentialSavingsMonthlyKg,
      primaryLabel: 'Est. CO₂ / mo',
      secondaryLabel: 'Potential Saving',
    },
  ];

  const wasteWindowOptions: { id: WasteWindowOption; label: string }[] = [
    { id: '7d', label: 'Last 7d' },
    { id: '30d', label: 'Last 30d' },
    { id: 'all', label: 'All logs' },
  ];

  const inputClass =
    'w-24 px-2.5 py-1.5 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm font-mono font-semibold text-right text-[var(--em-heading)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]';

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            Connected Activity Model · Synced with Waste Tracker &amp; Saved Locally
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            CO₂ Impact Calculator
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={saveCo2Snapshot}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>Save Snapshot</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage('waste-tracker')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--em-border)] bg-[var(--em-card)] text-[var(--em-heading)] text-sm font-semibold hover:bg-[var(--em-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Waste Tracker</span>
            <ArrowRight className="w-4 h-4 text-[var(--em-primary)]" />
          </button>
        </div>
      </div>

      {/* Results Summary Strip */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        aria-label="CO2 Impact Results Summary"
      >
        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5 space-y-1.5">
          <p className="text-xs font-semibold text-[var(--em-muted)]">Estimated Monthly Emissions</p>
          <p className="text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
            {co2Impact.totalMonthlyCo2Kg} kg
          </p>
          <p className="text-xs text-[var(--em-text)] tabular-nums">
            ~{co2Impact.dailyAverageCo2Kg} kg/day · {co2Impact.annualProjectedCo2Kg} kg CO₂e/yr
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5 space-y-1.5">
          <p className="text-xs font-semibold text-[var(--em-text)]">Potential Monthly Savings</p>
          <p className="text-3xl font-display font-bold text-[var(--em-primary)] tabular-nums">
            {co2Impact.potentialSavingsMonthlyKg} kg
          </p>
          <p className="text-xs text-[var(--em-text)]">
            Achievable via practical travel, power &amp; waste shifts
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5 space-y-1.5">
          <p className="text-xs font-semibold text-[var(--em-muted)]">Already Avoided (Est.)</p>
          <p className="text-3xl font-display font-bold text-[var(--em-primary)] tabular-nums">
            {co2Impact.alreadyAvoidedMonthlyKg} kg
          </p>
          <p className="text-xs text-[var(--em-text)]">
            From your recycling, composting &amp; low-carbon travel
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5 space-y-1.5">
          <p className="text-xs font-semibold text-[var(--em-text)]">vs. Previous Snapshot</p>
          {previousRecord && deltaKg !== null ? (
            <>
              <div className="flex items-center gap-1.5">
                {deltaKg <= 0 ? (
                  <ArrowDownRight className="w-6 h-6 text-[var(--em-primary)] shrink-0" />
                ) : (
                  <ArrowUpRight className="w-6 h-6 text-[var(--em-accent)] shrink-0" />
                )}
                <p
                  className={`text-2xl sm:text-3xl font-display font-bold tabular-nums ${
                    deltaKg <= 0 ? 'text-[var(--em-primary)]' : 'text-[var(--em-accent)]'
                  }`}
                >
                  {deltaKg > 0 ? `+${deltaKg}` : deltaKg} kg
                </p>
              </div>
              <p className="text-xs text-[var(--em-text)] tabular-nums">
                {deltaPct !== null ? `${deltaPct > 0 ? '+' : ''}${deltaPct}% ` : ''}
                vs. {previousRecord.dateLabel} ({previousRecord.totalMonthlyCo2Kg} kg)
              </p>
            </>
          ) : (
            <>
              <p className="text-2xl font-display font-bold text-[var(--em-heading)]">No prior log</p>
              <p className="text-xs text-[var(--em-text)]">
                Save a snapshot to compare future months.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Main Split: Activity Inputs (Left) + Results Dashboard & Charts (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Inputs Column */}
        <div className="xl:col-span-5 space-y-6">
          {/* Transport Input Card */}
          <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Car className="w-5 h-5 text-[var(--em-primary)] shrink-0" />
                <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                  1. Everyday Transport
                </h2>
              </div>
              <span className="text-xs font-mono font-semibold text-[var(--em-primary)] tabular-nums">
                {co2Impact.transportEmissionsKg} kg/mo
              </span>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[var(--em-heading)]">
                Primary Transport Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TRANSPORT_MODES.map((mode) => {
                  const selected = inputs.transportType === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => updateCo2Inputs({ transportType: mode.id })}
                      aria-pressed={selected}
                      className={`px-3 py-2 rounded-xl border text-left transition-colors ${
                        selected
                          ? 'bg-[var(--em-primary)] text-[var(--em-primary-text)] border-[var(--em-primary)]'
                          : 'bg-[var(--em-card-secondary)] text-[var(--em-heading)] border-[var(--em-border)] hover:bg-[var(--em-hover)]'
                      }`}
                    >
                      <div className="text-xs font-semibold leading-tight">{mode.label}</div>
                      <div
                        className={`text-[11px] font-mono mt-0.5 tabular-nums ${
                          selected ? 'opacity-90' : 'text-[var(--em-muted)]'
                        }`}
                      >
                        {mode.factorKgPerKm} kg/km
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="co2-daily-distance"
                  className="text-xs font-semibold text-[var(--em-heading)]"
                >
                  Daily Distance Travelled (km)
                </label>
                <input
                  id="co2-daily-distance"
                  type="number"
                  min={0}
                  max={250}
                  step={0.5}
                  value={inputs.dailyDistanceKm}
                  onChange={(e) =>
                    updateCo2Inputs({
                      dailyDistanceKm: Math.max(0, parseFloat(e.target.value) || 0),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <input
                type="range"
                aria-label="Daily distance slider in km"
                min={0}
                max={100}
                step={0.5}
                value={Math.min(100, inputs.dailyDistanceKm)}
                onChange={(e) =>
                  updateCo2Inputs({ dailyDistanceKm: parseFloat(e.target.value) || 0 })
                }
                className="w-full accent-[var(--em-primary)] cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="co2-travel-frequency"
                className="block text-xs font-semibold text-[var(--em-heading)]"
              >
                Frequency of Travel
              </label>
              <select
                id="co2-travel-frequency"
                value={inputs.travelFrequency}
                onChange={(e) =>
                  updateCo2Inputs({
                    travelFrequency: e.target.value as typeof inputs.travelFrequency,
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]"
              >
                {TRAVEL_FREQUENCIES.map((freq) => (
                  <option key={freq.id} value={freq.id}>
                    {freq.label} (~{freq.daysPerMonth} days/mo)
                  </option>
                ))}
              </select>
              <p className="text-xs text-[var(--em-muted)] tabular-nums">
                Monthly travel volume:{' '}
                <strong className="text-[var(--em-heading)]">{co2Impact.monthlyDistanceKm} km/mo</strong>
              </p>
            </div>
          </section>

          {/* Electricity Input Card */}
          <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[var(--em-accent)] shrink-0" />
                <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                  2. Monthly Electricity
                </h2>
              </div>
              <span className="text-xs font-mono font-semibold text-[var(--em-heading)] tabular-nums">
                {co2Impact.electricityEmissionsKg} kg/mo
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="co2-monthly-kwh"
                  className="text-xs font-semibold text-[var(--em-heading)]"
                >
                  Monthly Consumption (kWh)
                </label>
                <input
                  id="co2-monthly-kwh"
                  type="number"
                  min={0}
                  max={5000}
                  step={5}
                  value={inputs.monthlyElectricityKwh}
                  onChange={(e) =>
                    updateCo2Inputs({
                      monthlyElectricityKwh: Math.max(0, parseFloat(e.target.value) || 0),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <input
                type="range"
                aria-label="Monthly electricity slider in kWh"
                min={0}
                max={1200}
                step={10}
                value={Math.min(1200, inputs.monthlyElectricityKwh)}
                onChange={(e) =>
                  updateCo2Inputs({ monthlyElectricityKwh: parseFloat(e.target.value) || 0 })
                }
                className="w-full accent-[var(--em-primary)] cursor-pointer"
              />
              <p className="text-xs text-[var(--em-muted)] tabular-nums">
                Check your electricity bill for monthly kWh units ({EMISSION_FACTORS.electricityCo2PerKwh} kg CO₂e/kWh factor).
              </p>
            </div>
          </section>

          {/* Connected Waste Tracker Data Card */}
          <section className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Recycle className="w-5 h-5 text-[var(--em-primary)] shrink-0" />
                <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                  3. Waste (Synced from Tracker)
                </h2>
              </div>
              <span className="text-xs font-mono font-semibold text-[var(--em-primary)] tabular-nums">
                {co2Impact.wasteEmissionsKg} kg/mo
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--em-text)]">
                Using {wasteSummaryMonthlyKg.entryCount} logged day(s), scaled to 30 days
              </span>
              <div
                className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[var(--em-card)] border border-[var(--em-border)]"
                role="group"
                aria-label="Waste Tracker date window"
              >
                {wasteWindowOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateCo2Inputs({ wasteWindow: opt.id })}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      inputs.wasteWindow === opt.id
                        ? 'bg-[var(--em-primary)] text-[var(--em-primary-text)]'
                        : 'text-[var(--em-text)] hover:text-[var(--em-heading)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {wasteSummaryMonthlyKg.entryCount === 0 ? (
              <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-4 text-xs text-[var(--em-text)] space-y-2">
                <p>No waste entries logged yet in the Waste Tracker.</p>
                <button
                  type="button"
                  onClick={() => setActivePage('waste-tracker')}
                  className="font-semibold text-[var(--em-primary)] hover:underline"
                >
                  Log daily waste now &rarr;
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
                <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3">
                  <span className="text-[var(--em-muted)] block">Total Waste</span>
                  <strong className="font-mono text-sm text-[var(--em-heading)]">
                    {wasteSummaryMonthlyKg.totalKg} kg/mo
                  </strong>
                </div>
                <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3">
                  <span className="text-[var(--em-muted)] block">Wet / Dry</span>
                  <strong className="font-mono text-sm text-[var(--em-heading)]">
                    {wasteSummaryMonthlyKg.wetKg} / {wasteSummaryMonthlyKg.dryKg} kg
                  </strong>
                </div>
                <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3">
                  <span className="text-[var(--em-muted)] block">Plastic / Paper</span>
                  <strong className="font-mono text-sm text-[var(--em-heading)]">
                    {wasteSummaryMonthlyKg.plasticKg} / {wasteSummaryMonthlyKg.paperKg} kg
                  </strong>
                </div>
                <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3">
                  <span className="text-[var(--em-muted)] block">Recycled</span>
                  <strong className="font-mono text-sm text-[var(--em-primary)]">
                    {wasteSummaryMonthlyKg.recyclableKg} kg/mo
                  </strong>
                </div>
                <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3">
                  <span className="text-[var(--em-muted)] block">Composted</span>
                  <strong className="font-mono text-sm text-[var(--em-primary)]">
                    {wasteSummaryMonthlyKg.compostedKg} kg/mo
                  </strong>
                </div>
                <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3">
                  <span className="text-[var(--em-muted)] block">Landfill Residual</span>
                  <strong className="font-mono text-sm text-[var(--em-accent)]">
                    {wasteSummaryMonthlyKg.residualLandfillKg} kg/mo
                  </strong>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[var(--em-muted)]">
                Reuses your live Waste Tracker records automatically.
              </span>
              <button
                type="button"
                onClick={() => setActivePage('waste-tracker')}
                className="font-semibold text-[var(--em-primary)] hover:underline whitespace-nowrap shrink-0"
              >
                Edit Waste Logs &rarr;
              </button>
            </div>
          </section>
        </div>

        {/* Results & Comparison Column */}
        <div className="xl:col-span-7 space-y-6">
          {/* Category Breakdown Donut + Progress Bars */}
          <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-6">
            <div>
              <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                Emissions by Category (Monthly)
              </h2>
              <p className="text-xs text-[var(--em-muted)]">
                Breakdown of your estimated {co2Impact.totalMonthlyCo2Kg} kg CO₂e/month across transport, electricity, and un-diverted waste.
              </p>
            </div>

            <CategoryDonutChart
              slices={categorySlices}
              centerLabel={`${co2Impact.totalMonthlyCo2Kg} kg`}
              centerSublabel="Monthly Total"
              unit="kg"
            />

            <div className="space-y-3 pt-2 border-t border-[var(--em-border)]">
              {categoryBars.map((cat) => {
                const sharePct =
                  co2Impact.totalMonthlyCo2Kg > 0
                    ? Math.round((cat.value / co2Impact.totalMonthlyCo2Kg) * 100)
                    : 0;
                return (
                  <div key={cat.label} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                      <div>
                        <span className="font-semibold text-[var(--em-heading)]">{cat.label}</span>
                        <span className="ml-2 text-[var(--em-muted)]">{cat.detail}</span>
                      </div>
                      <div className="font-mono font-semibold text-[var(--em-heading)]">
                        {cat.value} kg ({sharePct}%)
                        {cat.potentialSaving > 0 && (
                          <span className="ml-2 text-[var(--em-primary)]">
                            · Save ~{cat.potentialSaving} kg
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[var(--em-card-secondary)] border border-[var(--em-border)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(cat.value > 0 ? 3 : 0, sharePct)}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Comparison with Previous Records */}
          <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                  Comparison with Previous Records
                </h2>
                <p className="text-xs text-[var(--em-muted)]">
                  Compare your live calculation against saved snapshots stored locally.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[var(--em-text)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: primaryColor }} />
                  Est. Emissions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#A8DADC]" />
                  Potential Savings
                </span>
              </div>
            </div>

            <InteractiveBarChart
              data={comparisonChartData}
              primaryColor={primaryColor}
              secondaryColor={highlightColor}
              unit="kg CO₂e"
            />

            {state.co2Calculator.history.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[var(--em-border)]">
                <p className="text-xs font-semibold text-[var(--em-heading)]">
                  Saved Calculation Snapshots ({state.co2Calculator.history.length})
                </p>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {state.co2Calculator.history.map((snap) => (
                    <div
                      key={snap.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] px-3.5 py-2.5 text-xs tabular-nums"
                    >
                      <div className="space-y-0.5">
                        <span className="font-mono font-semibold text-[var(--em-heading)]">
                          {snap.dateLabel}
                        </span>
                        <span className="mx-2 text-[var(--em-muted)]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[var(--em-text)] capitalize">
                          {snap.inputs.transportType} ({snap.inputs.dailyDistanceKm} km/d) ·{' '}
                          {snap.inputs.monthlyElectricityKwh} kWh
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-[var(--em-heading)]">
                          {snap.totalMonthlyCo2Kg} kg/mo
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteCo2Snapshot(snap.id)}
                          aria-label={`Delete CO2 snapshot from ${snap.dateLabel}`}
                          className="p-1 rounded-lg text-[var(--em-muted)] hover:text-[var(--em-danger-text)] hover:bg-[var(--em-danger-bg)] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* What Can I Improve? */}
      <section
        className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-6 space-y-4"
        aria-labelledby="co2-improve-heading"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[var(--em-primary)] shrink-0" />
            <h2
              id="co2-improve-heading"
              className="text-xl font-display font-bold text-[var(--em-heading)]"
            >
              What Can I Improve?
            </h2>
          </div>
          <span className="text-xs text-[var(--em-text)] tabular-nums">
            Combined potential: up to{' '}
            <strong className="font-mono text-[var(--em-primary)]">
              {co2Impact.potentialSavingsMonthlyKg} kg CO₂e/month
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {co2Impact.suggestions.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--em-primary)]">
                    {item.category}
                  </span>
                  {item.estimatedMonthlySavingKg > 0 && (
                    <span className="text-xs font-mono font-semibold text-[var(--em-heading)] tabular-nums">
                      Save ~{item.estimatedMonthlySavingKg} kg/mo
                    </span>
                  )}
                </div>
                <h3 className="text-base font-display font-bold text-[var(--em-heading)]">
                  {item.title}
                </h3>
                <p className="text-xs text-[var(--em-text)] leading-relaxed">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Transparent Factors, Units & Assumptions */}
      <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
        <div className="flex items-center gap-2 text-[var(--em-primary)]">
          <Info className="w-5 h-5 shrink-0" />
          <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
            Transparent Emission Factors, Units &amp; Assumptions
          </h2>
        </div>

        <p className="text-xs text-[var(--em-text)] leading-relaxed max-w-4xl">
          These figures use simplified household reference factors (kg CO₂e) so families can compare
          travel, electricity, and waste choices clearly. Waste quantities are averaged from your
          selected Waste Tracker window and scaled to a 30-day month. Results stay saved locally in
          your browser for the main Dashboard and upcoming Future Predictions module.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs tabular-nums">
          {TRANSPORT_MODES.map((mode) => (
            <div
              key={mode.id}
              className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2"
            >
              <span className="text-[var(--em-text)]">
                {mode.label} ({mode.note})
              </span>
              <strong className="font-mono text-[var(--em-heading)] whitespace-nowrap">
                {mode.factorKgPerKm} kg CO₂e/km
              </strong>
            </div>
          ))}
          <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2">
            <span className="text-[var(--em-text)]">Grid electricity average</span>
            <strong className="font-mono text-[var(--em-heading)] whitespace-nowrap">
              {EMISSION_FACTORS.electricityCo2PerKwh} kg CO₂e/kWh
            </strong>
          </div>
          <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2">
            <span className="text-[var(--em-text)]">Un-diverted landfill waste</span>
            <strong className="font-mono text-[var(--em-heading)] whitespace-nowrap">
              {EMISSION_FACTORS.landfillWasteCo2PerKg} kg CO₂e/kg
            </strong>
          </div>
          <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2">
            <span className="text-[var(--em-text)]">Recycling / Composting offset</span>
            <strong className="font-mono text-[var(--em-heading)] whitespace-nowrap">
              {EMISSION_FACTORS.recyclingAvoidedCo2PerKg} / {EMISSION_FACTORS.compostingAvoidedCo2PerKg} kg/kg
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
};
