import React from 'react';
import {
  ArrowRight,
  Award,
  Globe2,
  LogIn,
  Sprout,
  Trash2,
  Trees,
  Users,
} from 'lucide-react';
import { HeroCarousel } from '../components/HeroCarousel';
import { useEarthmate } from '../context/EarthmateContext';
import { DEMO_COMMUNITY_LOCALITIES } from '../data/sampleData';

export const HomePage: React.FC = () => {
  const { setActivePage, setIsLoginOpen, metrics, state } = useEarthmate();

  const demoCommunityTotals = DEMO_COMMUNITY_LOCALITIES.reduce(
    (acc, loc) => ({
      families: acc.families + loc.participatingFamilies,
      wasteKg: acc.wasteKg + loc.wasteReducedKg,
      co2Kg: acc.co2Kg + loc.co2SavedKg,
      trees: acc.trees + loc.treesPlanted,
    }),
    { families: 0, wasteKg: 0, co2Kg: 0, trees: 0 }
  );

  const howItWorksSteps = [
    {
      number: '01.',
      title: 'Log Daily Household Waste',
      description:
        'Measure wet, dry, plastic, paper, recyclable, and composted waste in seconds with your family.',
      actionLabel: 'Open Waste Tracker',
      page: 'waste-tracker' as const,
      icon: Trash2,
    },
    {
      number: '02.',
      title: 'Complete Everyday Eco Challenges',
      description:
        'Take practical challenges for ages 10+ like skipping single-use plastic, saving water, and zero food waste.',
      actionLabel: 'View Challenges',
      page: 'challenges' as const,
      icon: Award,
    },
    {
      number: '03.',
      title: 'Grow Botanical Stages & Real Trees',
      description:
        'Eco points advance your botanical specimen from Seed to Tree while you separately record real saplings planted outdoors.',
      actionLabel: 'Visit Plant Pet',
      page: 'plant-pet' as const,
      icon: Sprout,
    },
    {
      number: '04.',
      title: 'Track Family & Locality Impact',
      description:
        'Combine efforts across your household, model 1-year carbon savings, and explore neighbourhood recycling hubs.',
      actionLabel: 'Open Dashboard',
      page: 'dashboard' as const,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-12">
      {/* Editorial Photo-Led Hero */}
      <section className="rounded-3xl bg-[var(--em-card)] border border-[var(--em-border)] overflow-hidden transition-colors">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--em-primary)]">
                <Globe2 className="w-4 h-4 shrink-0" />
                <span className="font-display font-bold tracking-tight text-sm text-[var(--em-heading)]">
                  EARTHMATE
                </span>
                <span aria-hidden="true" className="text-[var(--em-muted)]">·</span>
                <span className="text-xs text-[var(--em-muted)]">
                  Household Climate Platform · Ages 10+
                </span>
              </div>

              <h1 className="font-display font-bold text-[var(--em-heading)] tracking-tight leading-[1.08] text-[clamp(2.1rem,3.8vw,3.35rem)] [text-wrap:balance]">
                Small Actions Today, A Greener Tomorrow.
              </h1>

              <p className="text-base text-[var(--em-text)] leading-relaxed max-w-xl">
                A clear, practical platform for families to log daily waste, estimate carbon
                reductions, build everyday sustainability habits, and document real trees planted
                in their community.
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActivePage('dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--em-primary)]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsLoginOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[var(--em-border)] bg-[var(--em-card-secondary)] text-[var(--em-heading)] text-sm font-semibold hover:bg-[var(--em-hover)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--em-primary)]"
                >
                  <LogIn className="w-4 h-4 text-[var(--em-primary)]" />
                  <span>{state.profile.isSignedIn ? 'Switch Household' : 'Login'}</span>
                </button>
              </div>

              <div className="pt-4 border-t border-[var(--em-border)] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--em-muted)] tabular-nums">
                <span>
                  Household:{' '}
                  <strong className="text-[var(--em-heading)]">{state.profile.householdName}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Eco Points:{' '}
                  <strong className="text-[var(--em-primary)] font-mono">{metrics.ecoPoints} pts</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Real Trees:{' '}
                  <strong className="text-[var(--em-heading)] font-mono">{metrics.realTreesPlantedCount}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* 5-Slide User-Controlled Photography Carousel */}
          <div className="lg:col-span-6 border-t lg:border-t-0 lg:border-l border-[var(--em-border)]">
            <HeroCarousel />
          </div>
        </div>
      </section>

      {/* Community Environmental Statistics (Clearly Labelled Demo Data) */}
      <section className="space-y-4" aria-labelledby="demo-community-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[var(--em-muted)]">
              Demo Community Data · Sample Neighbourhood Snapshot
            </p>
            <h2
              id="demo-community-heading"
              className="text-2xl font-display font-bold text-[var(--em-heading)] tracking-tight"
            >
              Collective Neighbourhood Impact (Demo)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('community')}
            className="text-sm font-semibold text-[var(--em-primary)] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Explore Community Breakdown</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5">
            <p className="text-xs font-medium text-[var(--em-muted)]">Participating Families (Demo)</p>
            <p className="mt-2 text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
              {demoCommunityTotals.families.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[var(--em-muted)]">Across 5 sample localities</p>
          </div>

          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5">
            <p className="text-xs font-medium text-[var(--em-muted)]">Waste Diverted (Demo)</p>
            <p className="mt-2 text-3xl font-display font-bold text-[var(--em-primary)] tabular-nums">
              {demoCommunityTotals.wasteKg.toLocaleString()} kg
            </p>
            <p className="mt-1 text-xs text-[var(--em-muted)]">Recycled & home composted</p>
          </div>

          <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5">
            <p className="text-xs font-medium text-[var(--em-text)]">Est. CO₂ Saved (Demo)</p>
            <p className="mt-2 text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
              {demoCommunityTotals.co2Kg.toLocaleString()} kg
            </p>
            <p className="mt-1 text-xs text-[var(--em-muted)]">Estimated CO₂e avoided</p>
          </div>

          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5">
            <p className="text-xs font-medium text-[var(--em-muted)]">Real Trees Planted (Demo)</p>
            <p className="mt-2 text-3xl font-display font-bold text-[var(--em-primary)] tabular-nums">
              {demoCommunityTotals.trees.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[var(--em-muted)]">Logged in parks & yards</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-5" aria-labelledby="how-it-works-heading">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            Simple Daily Rhythm · Built for Ages 10+
          </p>
          <h2
            id="how-it-works-heading"
            className="text-2xl font-display font-bold text-[var(--em-heading)] tracking-tight"
          >
            How EARTHMATE Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {howItWorksSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 flex flex-col justify-between gap-4 hover:border-[var(--em-primary)] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-[var(--em-primary)]">
                      {step.number}
                    </span>
                    <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--em-card-secondary)] text-[var(--em-primary)]">
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="text-lg font-display font-bold text-[var(--em-heading)]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[var(--em-text)] leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setActivePage(step.page)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--em-primary)] hover:underline whitespace-nowrap"
                  >
                    <span>{step.actionLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editorial Distinction Strip (Clean Typography, Zero Decorative Clutter) */}
      <section className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--em-primary)]">
            <Trees className="w-4 h-4" />
            <span>Transparent Impact Tracking</span>
          </div>
          <h2 className="text-xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            Virtual habit milestones stay separate from verified outdoor plantations.
          </h2>
          <p className="text-sm text-[var(--em-text)] leading-relaxed">
            Record real saplings with plantation dates, survival status, and field photos in Tree
            Plantation, or explore nearby demo drop-off points in Recycling Centres.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage('tree-plantation')}
            className="px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Record a Real Tree
          </button>
          <button
            type="button"
            onClick={() => setActivePage('recycling-centres')}
            className="px-4 py-2.5 rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] text-[var(--em-heading)] text-sm font-semibold hover:bg-[var(--em-hover)] transition-colors whitespace-nowrap"
          >
            Recycling Map
          </button>
        </div>
      </section>
    </div>
  );
};
