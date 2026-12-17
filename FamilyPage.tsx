import React, { useState } from 'react';
import { Flame, Plus, Trash2, Users } from 'lucide-react';
import { InteractiveBarChart } from '../components/Charts';
import { useEarthmate } from '../context/EarthmateContext';
import type { AgeGroup } from '../types/earthmate';

const AVATAR_COLORS = ['#315B45', '#0284C7', '#15803D', '#0EA5E9', '#0D9488'];

export const FamilyPage: React.FC = () => {
  const {
    theme,
    state,
    metrics,
    addFamilyMember,
    removeFamilyMember,
    logFamilyMemberBonus,
  } = useEarthmate();
  const isDark = theme === 'dark';

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('10-14');
  const [formError, setFormError] = useState('');

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Please enter a family member name.');
      return;
    }
    setFormError('');
    const color = AVATAR_COLORS[state.familyMembers.length % AVATAR_COLORS.length];
    addFamilyMember({
      name: name.trim(),
      role: role.trim() || 'Eco Helper',
      ageGroup,
      avatarColor: color,
      ecoPoints: 25,
      wasteReducedKg: 1.0,
      treesPlanted: 0,
      streakDays: 1,
    });
    setName('');
    setRole('');
  };

  const chartData = state.familyMembers.map((member) => ({
    label: member.name.split(' ')[0],
    primaryValue: member.ecoPoints,
    secondaryValue: Math.round(member.wasteReducedKg * 10),
    primaryLabel: 'Eco Points',
    secondaryLabel: 'Waste Reduced (×0.1 kg)',
  }));

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]';

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-[var(--em-muted)]">
          {state.profile.householdName} · Demo Family Profiles Included Initially
        </p>
        <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
          My Family
        </h1>
      </div>

      {/* Combined Family Contribution Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5">
          <p className="text-xs font-medium text-[var(--em-text)]">Combined Waste Reduction</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-primary)] tabular-nums">
            {metrics.familyCombinedWasteReducedKg} kg
          </p>
          <p className="mt-1 text-xs text-[var(--em-muted)]">
            Household logs + member contributions
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5">
          <p className="text-xs font-medium text-[var(--em-text)]">Est. Family CO₂ Savings</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
            {metrics.familyCombinedCo2SavedKg} kg
          </p>
          <p className="mt-1 text-xs text-[var(--em-muted)]">Estimated CO₂e avoided together</p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5">
          <p className="text-xs font-medium text-[var(--em-muted)]">Family Eco Points</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
            {metrics.familyCombinedEcoPoints} pts
          </p>
          <p className="mt-1 text-xs text-[var(--em-muted)]">
            {state.familyMembers.length} active profiles
          </p>
        </div>
      </section>

      {/* Member Cards + Add Family Member Form */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.familyMembers.map((member) => (
              <div
                key={member.id}
                className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg shrink-0"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-display font-bold text-[var(--em-heading)] truncate">
                        {member.name}
                      </h2>
                      <p className="text-xs text-[var(--em-muted)] truncate">
                        {member.role} · Ages {member.ageGroup}
                        {member.isDemo ? ' · Demo Member' : ''}
                      </p>
                    </div>
                  </div>

                  {state.familyMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFamilyMember(member.id)}
                      aria-label={`Remove ${member.name}`}
                      className="p-1.5 rounded-lg text-[var(--em-muted)] hover:text-[var(--em-danger-text)] hover:bg-[var(--em-danger-bg)]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--em-border)] text-xs tabular-nums">
                  <div>
                    <p className="text-[var(--em-muted)]">Eco Points</p>
                    <p className="font-mono font-bold text-[var(--em-primary)]">{member.ecoPoints}</p>
                  </div>
                  <div>
                    <p className="text-[var(--em-muted)]">Waste Saved</p>
                    <p className="font-mono font-bold text-[var(--em-heading)]">
                      {member.wasteReducedKg} kg
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--em-muted)]">Streak</p>
                    <p className="font-mono font-bold text-[var(--em-accent)] inline-flex items-center gap-1">
                      <Flame className="w-3 h-3" />
                      {member.streakDays}d
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => logFamilyMemberBonus(member.id, 20, 0.5)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] transition-colors"
                >
                  + Log Eco Action (+20 pts · 0.5 kg saved)
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Family Member Contribution Comparison
            </h2>
            <InteractiveBarChart
              data={chartData}
              primaryColor={isDark ? '#C6E88A' : '#315B45'}
              secondaryColor="#A8DADC"
              unit="pts"
            />
          </div>
        </div>

        {/* Add Family Member */}
        <form
          onSubmit={handleAddMember}
          className="xl:col-span-4 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4 self-start"
        >
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--em-primary)]" />
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Add Family Member
            </h2>
          </div>

          {formError && (
            <div className="rounded-xl bg-[var(--em-danger-bg)] border border-[var(--em-danger-border)] px-3 py-2 text-xs text-[var(--em-danger-text)]">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Grandma Meera"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
              Eco Role
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Garden Waterer, Lunchbox Hero"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
              Age Group
            </label>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
              className={inputClass}
            >
              <option value="10-14">10–14 years</option>
              <option value="15-18">15–18 years</option>
              <option value="19-35">19–35 years</option>
              <option value="36-55">36–55 years</option>
              <option value="56+">56+ years</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span>Add to Household</span>
          </button>
        </form>
      </div>
    </div>
  );
};
