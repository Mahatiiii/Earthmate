import React, { useState } from 'react';
import { Award, Droplets, Edit3, Info, Sun, Trash2 } from 'lucide-react';
import { useEarthmate } from '../context/EarthmateContext';
import { PLANT_STAGES } from '../services/calculations';
import type { PlantStage } from '../types/earthmate';

/**
 * Clean architectural botanical specimen graphic (CSS & fine SVG geometry).
 * No cartoon faces or floating plastic objects.
 */
const BotanicalSpecimenView: React.FC<{
  stage: PlantStage;
  burst: 'water' | 'sun' | null;
}> = ({ stage, burst }) => {
  return (
    <div className="relative flex items-center justify-center w-full max-w-[280px] aspect-square mx-auto rounded-3xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] overflow-hidden p-6 transition-colors">
      {/* Subtle botanical grid rings */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full border border-dashed border-[var(--em-border)] opacity-70 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-12 rounded-full border border-[var(--em-border)] opacity-50 pointer-events-none"
      />

      {burst === 'sun' && (
        <div className="absolute top-3.5 right-3.5 flex items-center gap-1 text-xs font-medium text-[var(--em-accent)]">
          <Sun className="w-4 h-4" />
          <span>+Light</span>
        </div>
      )}
      {burst === 'water' && (
        <div className="absolute top-3.5 left-3.5 flex items-center gap-1 text-xs font-medium text-[var(--em-highlight)]">
          <Droplets className="w-4 h-4" />
          <span>+Hydrated</span>
        </div>
      )}

      <svg
        viewBox="0 0 220 220"
        className="relative z-10 w-full h-full transition-transform duration-300"
        role="img"
        aria-label={`Botanical growth specimen at ${stage} stage`}
      >
        {/* Minimal soil horizon & ceramic planter silhouette */}
        <line
          x1="44"
          y1="168"
          x2="176"
          y2="168"
          stroke="var(--em-border)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M78 168 L142 168 L134 198 L86 198 Z"
          fill="var(--em-card)"
          stroke="var(--em-border)"
          strokeWidth="2"
        />

        {/* Stage 1: Seed */}
        {stage === 'Seed' && (
          <g>
            <ellipse
              cx="110"
              cy="154"
              rx="13"
              ry="17"
              fill="var(--em-primary)"
              opacity="0.88"
            />
            <path
              d="M110 137 C110 128 117 123 124 123"
              stroke="var(--em-primary)"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Stage 2: Sprout */}
        {stage === 'Sprout' && (
          <g>
            <path
              d="M110 168 Q110 135 110 112"
              stroke="var(--em-primary)"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M110 122 C94 122 82 111 84 99 C96 99 108 109 110 122 Z"
              fill="var(--em-primary)"
              opacity="0.85"
            />
            <path
              d="M110 116 C126 116 138 105 136 93 C124 93 112 103 110 116 Z"
              fill="var(--em-highlight)"
            />
          </g>
        )}

        {/* Stage 3: Small Plant */}
        {stage === 'Small Plant' && (
          <g>
            <path
              d="M110 168 Q109 124 110 82"
              stroke="var(--em-primary)"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M110 136 C88 134 74 119 78 105 C92 106 106 120 110 136 Z"
              fill="var(--em-primary)"
              opacity="0.82"
            />
            <path
              d="M110 126 C132 124 146 109 142 95 C128 96 114 110 110 126 Z"
              fill="var(--em-primary)"
              opacity="0.95"
            />
            <path
              d="M110 100 C92 98 81 84 86 72 C98 74 108 86 110 100 Z"
              fill="var(--em-highlight)"
            />
            <path
              d="M110 92 C126 90 136 78 132 66 C121 68 112 79 110 92 Z"
              fill="var(--em-accent)"
              opacity="0.85"
            />
          </g>
        )}

        {/* Stage 4: Big Plant */}
        {stage === 'Big Plant' && (
          <g>
            <path
              d="M110 168 Q109 114 110 56"
              stroke="var(--em-primary)"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M110 138 Q86 124 72 106"
              stroke="var(--em-primary)"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M110 126 Q134 112 148 94"
              stroke="var(--em-primary)"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
            <ellipse cx="70" cy="102" rx="18" ry="10" transform="rotate(-24 70 102)" fill="var(--em-primary)" opacity="0.85" />
            <ellipse cx="150" cy="90" rx="18" ry="10" transform="rotate(24 150 90)" fill="var(--em-primary)" opacity="0.95" />
            <ellipse cx="88" cy="80" rx="17" ry="9" transform="rotate(-18 88 80)" fill="var(--em-highlight)" />
            <ellipse cx="132" cy="74" rx="17" ry="9" transform="rotate(18 132 74)" fill="var(--em-primary)" opacity="0.75" />
            <ellipse cx="110" cy="52" rx="12" ry="18" fill="var(--em-primary)" />
          </g>
        )}

        {/* Stage 5: Botanical Tree */}
        {stage === 'Tree' && (
          <g>
            <path
              d="M105 168 L107 96 L113 96 L115 168 Z"
              fill="var(--em-heading)"
              opacity="0.85"
            />
            <path
              d="M109 118 L82 94"
              stroke="var(--em-heading)"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.8"
            />
            <path
              d="M111 112 L138 88"
              stroke="var(--em-heading)"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.8"
            />
            <circle cx="82" cy="84" r="24" fill="var(--em-primary)" opacity="0.82" />
            <circle cx="138" cy="84" r="24" fill="var(--em-primary)" opacity="0.9" />
            <circle cx="110" cy="58" r="32" fill="var(--em-primary)" />
            <circle cx="110" cy="70" r="20" fill="var(--em-highlight)" opacity="0.75" />
            <circle cx="94" cy="52" r="5" fill="var(--em-accent)" />
            <circle cx="128" cy="60" r="4" fill="var(--em-accent)" />
          </g>
        )}
      </svg>

      <div className="absolute bottom-3 right-3.5 text-[11px] font-mono text-[var(--em-muted)]">
        {stage}
      </div>
    </div>
  );
};

export const PlantPetPage: React.FC = () => {
  const {
    state,
    metrics,
    plantStageInfo,
    renamePlantPet,
    careForPlantPet,
    setActivePage,
  } = useEarthmate();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(state.plantPet.name);
  const [nameError, setNameError] = useState('');
  const [burst, setBurst] = useState<'water' | 'sun' | null>(null);

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim().length < 2) {
      setNameError('Plant name should be at least 2 characters.');
      return;
    }
    setNameError('');
    renamePlantPet(nameInput);
    setIsEditingName(false);
  };

  const handleCare = (type: 'water' | 'sunlight') => {
    careForPlantPet(type);
    setBurst(type === 'water' ? 'water' : 'sun');
    window.setTimeout(() => setBurst(null), 1100);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            Virtual Botanical Companion · Grows with your household Eco Points
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            My Plant Pet
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('tree-plantation')}
          className="px-4 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-card)] text-sm font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Log Real Outdoor Trees Instead
        </button>
      </div>

      {/* Main Botanical Companion Showcase */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 rounded-3xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-5">
          <BotanicalSpecimenView stage={plantStageInfo.stage} burst={burst} />

          <div className="text-center space-y-2">
            {isEditingName ? (
              <form onSubmit={handleRenameSubmit} className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={24}
                    className="flex-1 px-3 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm font-medium text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-xs font-semibold hover:opacity-90"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingName(false);
                      setNameInput(state.plantPet.name);
                      setNameError('');
                    }}
                    className="px-3 py-2 rounded-xl border border-[var(--em-border)] text-xs font-medium text-[var(--em-muted)]"
                  >
                    Cancel
                  </button>
                </div>
                {nameError && <p className="text-xs text-[var(--em-danger-text)]">{nameError}</p>}
              </form>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <h2 className="text-2xl font-display font-bold text-[var(--em-heading)]">
                  {state.plantPet.name}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(state.plantPet.name);
                    setIsEditingName(true);
                  }}
                  aria-label="Rename your plant pet"
                  className="p-1.5 rounded-lg text-[var(--em-muted)] hover:bg-[var(--em-hover)] hover:text-[var(--em-primary)]"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            )}

            <p className="text-xs font-medium text-[var(--em-primary)]">
              Current Stage: {plantStageInfo.stage} · {metrics.ecoPoints} Eco Points
            </p>
            <p className="text-sm text-[var(--em-text)]">{state.plantPet.moodMessage}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleCare('water')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#A8DADC] text-[#20352A] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Droplets className="w-4 h-4" />
              <span>Water (+5 pts)</span>
            </button>
            <button
              type="button"
              onClick={() => handleCare('sunlight')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Sun className="w-4 h-4" />
              <span>Sunlight (+5 pts)</span>
            </button>
          </div>
        </div>

        {/* Growth Stages & Care Metrics */}
        <div className="xl:col-span-7 space-y-6">
          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                Growth Progress & Care Meters
              </h2>
              <span className="text-xs font-mono font-semibold text-[var(--em-primary)] tabular-nums">
                {metrics.ecoPoints} total pts
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-[var(--em-text)] mb-1 tabular-nums">
                  <span>
                    Stage Progress ({plantStageInfo.stage} →{' '}
                    {plantStageInfo.nextStage ?? 'Fully Grown'})
                  </span>
                  <span className="font-mono font-semibold">{plantStageInfo.progressPct}%</span>
                </div>
                <div className="h-3 rounded-full bg-[var(--em-card-secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--em-primary)] transition-all duration-300"
                    style={{ width: `${plantStageInfo.progressPct}%` }}
                  />
                </div>
                {plantStageInfo.nextStage && (
                  <p className="mt-1 text-xs text-[var(--em-muted)] tabular-nums">
                    Earn {plantStageInfo.pointsToNext} more Eco Points to unlock{' '}
                    <strong className="text-[var(--em-heading)]">{plantStageInfo.nextStage}</strong>.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4">
                  <div className="flex justify-between text-xs font-semibold text-[var(--em-heading)] mb-1.5 tabular-nums">
                    <span>Hydration</span>
                    <span className="font-mono">{state.plantPet.hydration}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--em-card)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#A8DADC] transition-all duration-300"
                      style={{ width: `${state.plantPet.hydration}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4">
                  <div className="flex justify-between text-xs font-semibold text-[var(--em-heading)] mb-1.5 tabular-nums">
                    <span>Sunlight</span>
                    <span className="font-mono">{state.plantPet.sunlight}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--em-card)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--em-primary)] transition-all duration-300"
                      style={{ width: `${state.plantPet.sunlight}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5 Growth Stages Roadmap */}
          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              5 Virtual Growth Stages
            </h2>
            <div className="space-y-2.5">
              {PLANT_STAGES.map((item, idx) => {
                const unlocked = idx <= plantStageInfo.stageIndex;
                const isCurrent = idx === plantStageInfo.stageIndex;
                return (
                  <div
                    key={item.stage}
                    className={`flex items-center justify-between gap-4 px-4 py-3 rounded-xl border ${
                      isCurrent
                        ? 'bg-[var(--em-card-secondary)] border-[var(--em-primary)]'
                        : unlocked
                        ? 'bg-[var(--em-card)] border-[var(--em-border)]'
                        : 'bg-[var(--em-card)] border-[var(--em-border)] opacity-65'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-sm font-bold text-[var(--em-heading)]">
                        <span>
                          0{idx + 1}. {item.stage}
                        </span>
                        {isCurrent && (
                          <span className="text-xs font-semibold text-[var(--em-primary)]">
                            (Current)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--em-muted)]">{item.tagline}</p>
                    </div>
                    <span className="text-xs font-mono font-semibold text-[var(--em-text)] whitespace-nowrap tabular-nums">
                      {item.minPoints}+ pts
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ways to Grow Fast */}
          <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--em-primary)]">
                <Info className="w-4 h-4" />
                <span>Virtual Companion Notice</span>
              </div>
              <p className="text-xs text-[var(--em-text)] leading-relaxed">
                Your virtual plant grows as you log Waste Tracker entries (+15 pts) and complete
                Eco Challenges (+25–40 pts). For real outdoor saplings, use Tree Plantation.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActivePage('waste-tracker')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5 text-[var(--em-primary)]" />
                <span>Log Waste</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('challenges')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-xs font-semibold hover:opacity-90 whitespace-nowrap"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Challenges</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
