import React, { useMemo } from 'react';
import { Info, RefreshCw } from 'lucide-react';
import { InteractiveBarChart } from '../components/Charts';
import { useEarthmate } from '../context/EarthmateContext';
import { calculateClimateProjection, EMISSION_FACTORS } from '../services/calculations';

export const ClimateImpactPage: React.FC = () => {
  const { theme, state, metrics, updateCalculatorInputs, notify } = useEarthmate();
  const inputs = state.calculatorInputs;
  const isDark = theme === 'dark';

  const projection = useMemo(
    () => calculateClimateProjection(inputs, metrics.realTreesPlantedCount),
    [inputs, metrics.realTreesPlantedCount]
  );

  const syncFromTrackedWaste = () => {
    const entries = state.wasteEntries;
    if (entries.length === 0) {
      notify('Log at least one waste entry first to sync averages.', 'info');
      return;
    }
    const avgCompostPerDay =
      entries.reduce((sum, e) => sum + e.compostedKg, 0) / entries.length;
    const avgPaperPerDay =
      entries.reduce((sum, e) => sum + e.paperKg, 0) / entries.length;

    updateCalculatorInputs({
      weeklyCompostedKg: Number((avgCompostPerDay * 7).toFixed(1)),
      weeklyRecycledPaperKg: Number((avgPaperPerDay * 7).toFixed(1)),
    });
    notify('Synced weekly compost and paper recycling from your Waste Tracker averages.');
  };

  const horizonCards = [projection.oneMonth, projection.sixMonths, projection.oneYear];

  const comparisonChartData = horizonCards.map((h) => ({
    label: h.label,
    primaryValue: h.emissionsAvoidedKg,
    secondaryValue: h.estimatedEmissionsKg,
    primaryLabel: 'Est. CO₂ Avoided',
    secondaryLabel: 'Est. Net Emissions',
  }));

  const sliders: {
    key: keyof typeof inputs;
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
  }[] = [
    {
      key: 'weeklyPlasticAvoidedKg',
      label: 'Single-use plastic avoided per week',
      unit: 'kg/wk',
      min: 0,
      max: 5,
      step: 0.1,
    },
    {
      key: 'weeklyCompostedKg',
      label: 'Kitchen & garden waste composted per week',
      unit: 'kg/wk',
      min: 0,
      max: 15,
      step: 0.5,
    },
    {
      key: 'weeklyRecycledPaperKg',
      label: 'Paper & cardboard recycled per week',
      unit: 'kg/wk',
      min: 0,
      max: 12,
      step: 0.5,
    },
    {
      key: 'weeklyElectricitySavedKwh',
      label: 'Electricity conserved per week',
      unit: 'kWh/wk',
      min: 0,
      max: 40,
      step: 1,
    },
    {
      key: 'weeklyWaterSavedLiters',
      label: 'Water saved per week',
      unit: 'L/wk',
      min: 0,
      max: 1000,
      step: 20,
    },
    {
      key: 'weeklyCarFreeKm',
      label: 'Walking or cycling instead of car trips',
      unit: 'km/wk',
      min: 0,
      max: 60,
      step: 1,
    },
  ];

  const primaryBar = isDark ? '#C6E88A' : '#315B45';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            Estimated Household Projections · Educational Model (Not Certified Carbon Audit)
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            Climate Impact Calculator
          </h1>
        </div>

        <button
          type="button"
          onClick={syncFromTrackedWaste}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-card)] text-sm font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4 text-[var(--em-primary)]" />
          <span>Sync My Waste Averages</span>
        </button>
      </div>

      {/* Interactive Controls + 1 Month / 6 Months / 1 Year Projections */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-5">
          <div>
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Adjust Weekly Eco Habits
            </h2>
            <p className="text-xs text-[var(--em-muted)]">
              Move any slider to preview 1-month, 6-month, and 1-year estimated impacts.
            </p>
          </div>

          <div className="space-y-4">
            {sliders.map((slider) => (
              <div key={slider.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor={slider.key} className="font-medium text-[var(--em-text)]">
                    {slider.label}
                  </label>
                  <span className="font-mono font-semibold text-[var(--em-primary)] tabular-nums whitespace-nowrap">
                    {inputs[slider.key]} {slider.unit}
                  </span>
                </div>
                <input
                  id={slider.key}
                  type="range"
                  min={slider.min}
                  max={slider.max}
                  step={slider.step}
                  value={inputs[slider.key]}
                  onChange={(e) =>
                    updateCalculatorInputs({
                      [slider.key]: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-[var(--em-primary)] cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {horizonCards.map((horizon) => (
              <div
                key={horizon.label}
                className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-lg text-[var(--em-heading)]">
                    {horizon.label}
                  </h3>
                  <span className="text-xs text-[var(--em-muted)]">Estimate</span>
                </div>

                <div className="space-y-2 pt-1 border-t border-[var(--em-border)]">
                  <div>
                    <p className="text-xs text-[var(--em-muted)]">CO₂ Emissions Avoided</p>
                    <p className="text-2xl font-display font-bold text-[var(--em-primary)] tabular-nums">
                      {horizon.emissionsAvoidedKg} kg
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[var(--em-muted)]">Est. Net Emissions</p>
                    <p className="text-lg font-mono font-semibold text-[var(--em-text)] tabular-nums">
                      {horizon.estimatedEmissionsKg} kg CO₂e
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[var(--em-border)] space-y-1 text-xs text-[var(--em-muted)] tabular-nums">
                    <div className="flex justify-between">
                      <span>Plastic kept out</span>
                      <strong className="text-[var(--em-heading)]">{horizon.plasticDivertedKg} kg</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Water conserved</span>
                      <strong className="text-[var(--em-heading)]">
                        {horizon.waterSavedLiters.toLocaleString()} L
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Mature tree-yr eq.</span>
                      <strong className="text-[var(--em-primary)]">{horizon.treeEquivalent} trees</strong>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                Estimated Emissions Avoided vs. Net Footprint
              </h2>
              <div className="flex items-center gap-4 text-xs text-[var(--em-text)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: primaryBar }} />
                  CO₂ Avoided
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#A8DADC]" />
                  Net Emissions
                </span>
              </div>
            </div>

            <InteractiveBarChart
              data={comparisonChartData}
              primaryColor={primaryBar}
              secondaryColor="#A8DADC"
              unit="kg CO₂e"
            />
          </div>
        </div>
      </div>

      {/* Clear Calculation Assumptions */}
      <section className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-6 space-y-4">
        <div className="flex items-center gap-2 text-[var(--em-primary)]">
          <Info className="w-5 h-5 shrink-0" />
          <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
            Calculation Assumptions & Methodology
          </h2>
        </div>

        <p className="text-xs text-[var(--em-text)] leading-relaxed max-w-4xl">
          All carbon figures in EARTHMATE are simplified educational estimates designed to help
          families and kids compare everyday habits. Real-world lifecycle footprints vary by city
          electricity mix, composting method, and local landfill capture.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2 tabular-nums">
            <span className="text-[var(--em-text)]">Plastic avoided factor</span>
            <strong className="font-mono text-[var(--em-heading)]">
              {EMISSION_FACTORS.plasticAvoidedCo2PerKg} kg CO₂e / kg
            </strong>
          </div>
          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2 tabular-nums">
            <span className="text-[var(--em-text)]">Composting methane offset</span>
            <strong className="font-mono text-[var(--em-heading)]">
              {EMISSION_FACTORS.compostingAvoidedCo2PerKg} kg CO₂e / kg
            </strong>
          </div>
          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2 tabular-nums">
            <span className="text-[var(--em-text)]">Paper recycling factor</span>
            <strong className="font-mono text-[var(--em-heading)]">
              {EMISSION_FACTORS.paperRecycledCo2PerKg} kg CO₂e / kg
            </strong>
          </div>
          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2 tabular-nums">
            <span className="text-[var(--em-text)]">Grid electricity average</span>
            <strong className="font-mono text-[var(--em-heading)]">
              {EMISSION_FACTORS.electricityCo2PerKwh} kg CO₂e / kWh
            </strong>
          </div>
          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2 tabular-nums">
            <span className="text-[var(--em-text)]">Car-free walking/cycling</span>
            <strong className="font-mono text-[var(--em-heading)]">
              {EMISSION_FACTORS.carFreeCo2PerKm} kg CO₂e / km
            </strong>
          </div>
          <div className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3.5 flex justify-between gap-2 tabular-nums">
            <span className="text-[var(--em-text)]">Tree annual absorption</span>
            <strong className="font-mono text-[var(--em-heading)]">
              {EMISSION_FACTORS.treeAnnualCo2SequestrationKg} kg CO₂ / yr
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
};
