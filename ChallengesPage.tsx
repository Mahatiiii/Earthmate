import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Circle, Plus } from 'lucide-react';
import { useEarthmate } from '../context/EarthmateContext';
import type { ChallengeCategory } from '../types/earthmate';

const CATEGORIES: { id: 'all' | ChallengeCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'plastic', label: 'Avoid Plastic' },
  { id: 'energy', label: 'Save Electricity' },
  { id: 'water', label: 'Save Water' },
  { id: 'waste', label: 'Separate Waste' },
  { id: 'food', label: 'Zero Food Waste' },
];

export const ChallengesPage: React.FC = () => {
  const {
    state,
    metrics,
    plantStageInfo,
    toggleChallengeToday,
    addCustomChallenge,
  } = useEarthmate();

  const [categoryFilter, setCategoryFilter] = useState<'all' | ChallengeCategory>('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ChallengeCategory>('plastic');
  const [points, setPoints] = useState('25');
  const [formError, setFormError] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);
  const completedToday = state.completedChallengeLog[todayIso] ?? [];

  const filteredChallenges = useMemo(() => {
    if (categoryFilter === 'all') return state.challenges;
    return state.challenges.filter((c) => c.category === categoryFilter);
  }, [state.challenges, categoryFilter]);

  const handleAddChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setFormError('Please enter a challenge title (at least 4 characters).');
      return;
    }
    const pts = parseInt(points, 10);
    if (Number.isNaN(pts) || pts < 5 || pts > 100) {
      setFormError('Points must be between 5 and 100.');
      return;
    }
    setFormError('');
    addCustomChallenge({
      title: title.trim(),
      description:
        description.trim() || 'Custom daily habit created by your household.',
      category,
      points: pts,
      estimatedCo2SavedKg: Number((pts * 0.02).toFixed(2)),
      audience: 'Family',
    });
    setTitle('');
    setDescription('');
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            Today: {todayIso} · Completing challenges increases Eco Points & grows {state.plantPet.name}
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            Eco Challenges
          </h1>
        </div>

        <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] px-4 py-2 text-xs font-semibold text-[var(--em-heading)] tabular-nums whitespace-nowrap self-start sm:self-auto">
          {completedToday.length} / {state.challenges.length} completed today · {metrics.ecoPoints} total pts ({plantStageInfo.stage})
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryFilter(cat.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === cat.id
                ? 'bg-[var(--em-primary)] text-[var(--em-primary-text)]'
                : 'bg-[var(--em-card)] border border-[var(--em-border)] text-[var(--em-text)] hover:bg-[var(--em-hover)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Challenge Cards + Custom Challenge Form */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4 self-start">
          {filteredChallenges.map((challenge) => {
            const isDone = completedToday.includes(challenge.id);
            return (
              <div
                key={challenge.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isDone
                    ? 'bg-[var(--em-card-secondary)] border-[var(--em-primary)]'
                    : 'bg-[var(--em-card)] border-[var(--em-border)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[var(--em-muted)]">
                    <span className="capitalize font-medium">
                      {challenge.category} · {challenge.audience}
                    </span>
                    <span className="font-mono font-bold text-[var(--em-primary)] tabular-nums">
                      +{challenge.points} pts
                    </span>
                  </div>

                  <h2 className="text-base font-display font-bold text-[var(--em-heading)]">
                    {challenge.title}
                  </h2>

                  <p className="text-xs text-[var(--em-text)] leading-relaxed">
                    {challenge.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--em-border)]">
                  <span className="text-[11px] text-[var(--em-muted)] tabular-nums">
                    Est. {challenge.estimatedCo2SavedKg} kg CO₂ saved
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleChallengeToday(challenge.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isDone
                        ? 'bg-[var(--em-card)] text-[var(--em-heading)] border border-[var(--em-primary)]'
                        : 'bg-[var(--em-primary)] text-[var(--em-primary-text)] hover:opacity-90'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[var(--em-primary)]" />
                        <span>Completed Today</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        <span>Complete (+{challenge.points} pts)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleAddChallenge}
          className="xl:col-span-4 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4 self-start"
        >
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--em-primary)]" />
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Create Custom Challenge
            </h2>
          </div>

          {formError && (
            <div className="rounded-xl bg-[var(--em-danger-bg)] border border-[var(--em-danger-border)] px-3 py-2 text-xs text-[var(--em-danger-text)]">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
              Challenge Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Pack zero-trash school tiffin"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Use steel lunchbox and cloth napkin."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ChallengeCategory)}
                className={inputClass}
              >
                <option value="plastic">Avoid Plastic</option>
                <option value="energy">Save Electricity</option>
                <option value="water">Save Water</option>
                <option value="waste">Separate Waste</option>
                <option value="food">Zero Food Waste</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Eco Points (5–100)
              </label>
              <input
                type="number"
                min={5}
                max={100}
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span>Add Daily Challenge</span>
          </button>
        </form>
      </div>
    </div>
  );
};
