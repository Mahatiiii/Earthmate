import React from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Car,
  CheckCircle2,
  Circle,
  Droplets,
  Lightbulb,
  Recycle,
  RotateCcw,
  ShoppingBag,
  Sprout,
  Sun,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useEarthmate } from '../context/EarthmateContext';
import { SIMPLE_CATEGORIES } from '../services/dailyEarthReportService';
import type { AssessmentCategoryKey, SimpleRating } from '../types/earthmate';

const CATEGORY_ICONS: Record<AssessmentCategoryKey, React.ComponentType<{ className?: string }>> = {
  electricity: Lightbulb,
  transportation: Car,
  waste: Trash2,
  plastic: ShoppingBag,
  food: Utensils,
  recycling: Recycle,
};

const RATING_OPTIONS: { value: SimpleRating; label: string }[] = [
  { value: 'good', label: 'Good' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'needs-improvement', label: 'Needs Improvement' },
];

export const DailyEarthReportPage: React.FC = () => {
  const {
    state,
    metrics,
    dailyReport,
    plantStageInfo,
    updateCategoryRating,
    resetDailyReportOverrides,
    toggleDailyReportAction,
    saveTodayEarthReport,
    deleteSavedEarthReport,
    setActivePage,
  } = useEarthmate();

  const savedToday = state.dailyEarthReport.savedReports.find(
    (r) => r.date === dailyReport.todayDate
  );

  const getSelectedButtonClasses = (rating: SimpleRating) => {
    if (rating === 'good') {
      return 'bg-[var(--em-primary)] text-[var(--em-primary-text)] border-[var(--em-primary)]';
    }
    if (rating === 'moderate') {
      return 'bg-[var(--em-card-secondary)] text-[var(--em-heading)] border-[var(--em-heading)]';
    }
    return 'bg-[var(--em-accent)]/20 text-[var(--em-heading)] border-[var(--em-accent)]';
  };

  const getOverallColorClass = (label: string) => {
    if (label === 'Great' || label === 'Good') return 'text-[var(--em-primary)]';
    if (label === 'Moderate') return 'text-[var(--em-heading)]';
    return 'text-[var(--em-accent)]';
  };

  const getMeaningText = (
    cat: (typeof SIMPLE_CATEGORIES)[number],
    rating: SimpleRating
  ) => {
    if (rating === 'good') return cat.goodMeaning;
    if (rating === 'moderate') return cat.moderateMeaning;
    return cat.needsImprovementMeaning;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Clean Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--em-muted)]">
            {state.profile.householdName} · {dailyReport.todayDate}
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            My Daily Earth Report
          </h1>
          <p className="text-sm text-[var(--em-text)]">
            Rate your everyday habits simply — we’ll show what’s going well and easy next steps.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={resetDailyReportOverrides}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--em-border)] bg-[var(--em-card)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={saveTodayEarthReport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {savedToday ? (
              <BookmarkCheck className="w-4 h-4" />
            ) : (
              <BookmarkPlus className="w-4 h-4" />
            )}
            <span>{savedToday ? 'Update Check-In' : 'Save Check-In'}</span>
          </button>
        </div>
      </header>

      {/* Step 1: Simple Habit Ratings */}
      <section className="space-y-4" aria-label="Quick habit check-in">
        <div>
          <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
            1. How did today go?
          </h2>
          <p className="text-xs text-[var(--em-muted)]">
            Tap Good, Moderate, or Needs Improvement for each everyday area.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SIMPLE_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.key];
            const currentRating = dailyReport.ratings[cat.key] ?? 'moderate';

            return (
              <div
                key={cat.key}
                className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5 space-y-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[var(--em-primary)]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-display font-bold text-[var(--em-heading)]">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-[var(--em-muted)]">{cat.subtitle}</p>
                  </div>
                </div>

                <div
                  className="grid grid-cols-3 gap-2"
                  role="group"
                  aria-label={`Rate ${cat.title}`}
                >
                  {RATING_OPTIONS.map((opt) => {
                    const selected = currentRating === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updateCategoryRating(cat.key, opt.value)}
                        className={`px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors text-center leading-tight ${
                          selected
                            ? getSelectedButtonClasses(opt.value)
                            : 'bg-[var(--em-card)] border-[var(--em-border)] text-[var(--em-text)] hover:bg-[var(--em-hover)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-[var(--em-text)]">
                  {getMeaningText(cat, currentRating)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Step 2: Simple Results */}
      <section className="space-y-4" aria-label="Your simple results">
        <div>
          <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
            2. Your Simple Summary
          </h2>
        </div>

        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[var(--em-border)]">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--em-muted)]">
                Overall Daily Rating
              </p>
              <p
                className={`text-3xl font-display font-bold ${getOverallColorClass(
                  dailyReport.overallLabel
                )}`}
              >
                {dailyReport.overallLabel}
              </p>
              <p className="text-sm text-[var(--em-text)] max-w-xl">
                {dailyReport.overallSummary}
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
                <span className="text-[var(--em-primary)]">
                  {dailyReport.goodCount} Good
                </span>
                <span className="text-[var(--em-heading)]">
                  {dailyReport.moderateCount} Moderate
                </span>
                <span className="text-[var(--em-accent)]">
                  {dailyReport.needsImprovementCount} Needs Improvement
                </span>
              </div>

              {dailyReport.previousReport && dailyReport.goodDeltaFromPrevious !== null && (
                <p className="text-xs text-[var(--em-muted)] tabular-nums">
                  {dailyReport.goodDeltaFromPrevious > 0
                    ? `${dailyReport.goodDeltaFromPrevious} more Good area${
                        dailyReport.goodDeltaFromPrevious > 1 ? 's' : ''
                      } than ${dailyReport.previousReport.date}`
                    : dailyReport.goodDeltaFromPrevious < 0
                    ? `${Math.abs(dailyReport.goodDeltaFromPrevious)} fewer Good area${
                        Math.abs(dailyReport.goodDeltaFromPrevious) > 1 ? 's' : ''
                      } than ${dailyReport.previousReport.date}`
                    : `Matching your ${dailyReport.previousReport.date} check-in`}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* What's Going Well */}
            <div className="space-y-3">
              <h3 className="text-sm font-display font-bold text-[var(--em-primary)]">
                What You’re Doing Well
              </h3>
              {dailyReport.goodAreas.length > 0 ? (
                <ul className="space-y-2.5">
                  {dailyReport.goodAreas.map((item) => (
                    <li
                      key={item.category}
                      className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-3.5 text-xs space-y-1"
                    >
                      <p className="font-semibold text-[var(--em-heading)]">
                        {item.title}
                      </p>
                      <p className="text-[var(--em-text)] leading-relaxed">
                        {item.message}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4 text-xs text-[var(--em-text)]">
                  Mark any habit you kept up with as <strong>Good</strong> above, or try one easy step below to get started.
                </div>
              )}
            </div>

            {/* What Needs Improvement */}
            <div className="space-y-3">
              <h3 className="text-sm font-display font-bold text-[var(--em-heading)]">
                What Needs Improvement
              </h3>
              {dailyReport.improvementAreas.length > 0 ? (
                <ul className="space-y-2.5">
                  {dailyReport.improvementAreas.map((item) => (
                    <li
                      key={item.category}
                      className="rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--em-heading)]">
                          {item.title}
                        </span>
                        <span
                          className={`text-[11px] font-semibold ${
                            item.rating === 'needs-improvement'
                              ? 'text-[var(--em-accent)]'
                              : 'text-[var(--em-muted)]'
                          }`}
                        >
                          {item.rating === 'needs-improvement'
                            ? 'Needs Improvement'
                            : 'Moderate'}
                        </span>
                      </div>
                      <p className="text-[var(--em-text)] leading-relaxed">
                        {item.message}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4 text-xs text-[var(--em-text)]">
                  All six habits are rated <strong>Good</strong> today. Keep enjoying your routine!
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Step 3: Practical Suggestions */}
      <section className="space-y-4" aria-label="Practical suggestions">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              3. Simple Ways to Improve
            </h2>
            <p className="text-xs text-[var(--em-muted)]">
              Easy, practical steps you can try today — checking one off rewards Eco Points and cares for {state.plantPet.name}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('plant-pet')}
            className="inline-flex items-center gap-3 text-xs font-semibold text-[var(--em-primary)] hover:underline self-start sm:self-auto"
          >
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Sprout className="w-3.5 h-3.5" />
              {state.plantPet.name} ({plantStageInfo.stage}) · {metrics.ecoPoints} pts
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--em-muted)] tabular-nums">
              <Droplets className="w-3.5 h-3.5 text-[#A8DADC]" />
              {state.plantPet.hydration}%
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--em-muted)] tabular-nums">
              <Sun className="w-3.5 h-3.5 text-[var(--em-primary)]" />
              {state.plantPet.sunlight}%
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dailyReport.practicalSuggestions.map((sug) => {
            const done = dailyReport.completedActionIdsToday.includes(sug.id);
            return (
              <article
                key={sug.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  done
                    ? 'bg-[var(--em-card-secondary)] border-[var(--em-primary)]'
                    : 'bg-[var(--em-card)] border-[var(--em-border)]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-display font-bold text-[var(--em-heading)]">
                      {sug.categoryTitle}
                    </h3>
                    <span
                      className={`text-[11px] font-semibold ${
                        sug.rating === 'needs-improvement'
                          ? 'text-[var(--em-accent)]'
                          : sug.rating === 'good'
                          ? 'text-[var(--em-primary)]'
                          : 'text-[var(--em-muted)]'
                      }`}
                    >
                      {sug.rating === 'needs-improvement'
                        ? 'Priority Focus'
                        : sug.rating === 'good'
                        ? 'Keep Going'
                        : 'Easy Win'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs leading-relaxed">
                    <div>
                      <span className="font-semibold text-[var(--em-heading)]">
                        What can be improved:{' '}
                      </span>
                      <span className="text-[var(--em-text)]">{sug.whatToImprove}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[var(--em-heading)]">
                        How to improve it:{' '}
                      </span>
                      <span className="text-[var(--em-text)]">{sug.howToImprove}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[var(--em-primary)]">
                        Small step to try:{' '}
                      </span>
                      <span className="text-[var(--em-text)]">{sug.smallStep}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleDailyReportAction(sug.id)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    done
                      ? 'bg-[var(--em-primary)] text-[var(--em-primary-text)]'
                      : 'bg-[var(--em-card-secondary)] border border-[var(--em-border)] text-[var(--em-heading)] hover:bg-[var(--em-hover)]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4 text-[var(--em-muted)]" />
                  )}
                  <span>
                    {done
                      ? `Done Today (+${sug.ecoPoints} pts)`
                      : `Mark Small Step Done (+${sug.ecoPoints} pts)`}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Saved Check-Ins & Plain Note */}
      <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-display font-bold text-[var(--em-heading)]">
              Saved Daily Check-Ins
            </h2>
            <p className="text-xs text-[var(--em-muted)]">
              Your recent saved habit summaries on this device.
            </p>
          </div>
          <span className="text-xs font-semibold text-[var(--em-primary)] tabular-nums">
            {metrics.streakDays}-day streak
          </span>
        </div>

        {state.dailyEarthReport.savedReports.length === 0 ? (
          <p className="text-xs text-[var(--em-muted)]">
            No saved check-ins yet. Tap <strong>Save Check-In</strong> at the top to keep a record of today.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {state.dailyEarthReport.savedReports.slice(0, 6).map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-mono text-[var(--em-muted)] tabular-nums">
                    {rep.date}
                  </p>
                  <p className="text-sm font-display font-bold text-[var(--em-heading)]">
                    {rep.overallLabel ?? rep.scoreBand}
                  </p>
                  {typeof rep.goodCount === 'number' ? (
                    <p className="text-[11px] text-[var(--em-text)] tabular-nums">
                      {rep.goodCount} Good · {rep.moderateCount} Moderate · {rep.needsImprovementCount} Improve
                    </p>
                  ) : (
                    <p className="text-[11px] text-[var(--em-text)] truncate">
                      {rep.bestHabit}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => deleteSavedEarthReport(rep.id)}
                  aria-label={`Delete check-in from ${rep.date}`}
                  className="p-1.5 rounded-lg text-[var(--em-muted)] hover:text-[var(--em-heading)] hover:bg-[var(--em-hover)] shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="pt-3 border-t border-[var(--em-border)] text-xs text-[var(--em-muted)] leading-relaxed">
          This check-in reflects your everyday household habits to help you spot simple improvements. It does not measure outdoor air quality in your neighbourhood.
        </p>
      </section>
    </div>
  );
};
