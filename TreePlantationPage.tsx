import React, { useState } from 'react';
import { Calendar, CheckCircle2, Info, MapPin, Plus, Trash2, Trees, Upload } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useEarthmate } from '../context/EarthmateContext';
import { GENERATED_ASSETS } from '../data/sampleData';
import type { TreeHealthStatus } from '../types/earthmate';

export const TreePlantationPage: React.FC = () => {
  const {
    state,
    metrics,
    plantStageInfo,
    addRealTree,
    updateTreeStatus,
    deleteRealTree,
    updateProfile,
    setActivePage,
  } = useEarthmate();

  const [species, setSpecies] = useState('');
  const [nickname, setNickname] = useState('');
  const [plantedDate, setPlantedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState(state.profile.locality);
  const [pinCode, setPinCode] = useState(state.profile.pinCode);
  const [plantedBy, setPlantedBy] = useState(state.profile.name);
  const [status, setStatus] = useState<TreeHealthStatus>('Healthy');
  const [notes, setNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState(GENERATED_ASSETS.treeSapling);
  const [formError, setFormError] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (PNG or JPG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 480;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setPhotoUrl(canvas.toDataURL('image/jpeg', 0.8));
          setFormError('');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!species.trim()) {
      setFormError('Please enter the tree species or common name.');
      return;
    }
    if (!plantedDate) {
      setFormError('Please select a plantation date.');
      return;
    }
    if (!location.trim()) {
      setFormError('Please enter where the real tree was planted.');
      return;
    }
    if (!/^\d{5,6}$/.test(pinCode.trim())) {
      setFormError('Please enter a valid 5 or 6 digit PIN code.');
      return;
    }

    setFormError('');
    addRealTree({
      species: species.trim(),
      nickname: nickname.trim() || species.trim(),
      plantedDate,
      location: location.trim(),
      pinCode: pinCode.trim(),
      status,
      photoUrl,
      notes: notes.trim() || 'Recorded via EARTHMATE family plantation log.',
      plantedBy: plantedBy.trim() || state.profile.name,
    });

    setSpecies('');
    setNickname('');
    setNotes('');
  };

  const survivalRatePct =
    state.realTrees.length > 0
      ? Math.round((metrics.survivingTreesCount / state.realTrees.length) * 100)
      : 100;

  const monthlyGoalPct =
    state.profile.monthlyTreeGoal > 0
      ? Math.min(100, Math.round((state.realTrees.length / state.profile.monthlyTreeGoal) * 100))
      : 0;

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            Outdoor Sapling Registry · Updates Dashboard Tree Count (+50 Eco Points/tree)
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            Real Tree Plantation
          </h1>
        </div>
      </div>

      {/* Clear Distinction Between Real Trees & Virtual Plant Pet */}
      <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--em-primary)]">
            <Info className="w-4 h-4 shrink-0" />
            <span>Real Trees vs. Virtual Plant Pet</span>
          </div>
          <p className="text-xs text-[var(--em-text)] leading-relaxed">
            This page tracks <strong className="text-[var(--em-heading)]">real physical trees</strong> planted outdoors in yards,
            parks, or schools ({metrics.realTreesPlantedCount} recorded). Your virtual companion{' '}
            <strong className="text-[var(--em-heading)]">{state.plantPet.name}</strong> (currently Stage: {plantStageInfo.stage}) lives
            separately in My Plant Pet and is never counted as a real tree.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePage('plant-pet')}
          className="px-3.5 py-2 rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          View Virtual Plant Pet
        </button>
      </div>

      {/* Survival & Monthly Goal Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5">
          <p className="text-xs font-medium text-[var(--em-muted)]">Real Trees Recorded</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-heading)] tabular-nums">
            {metrics.realTreesPlantedCount}
          </p>
          <p className="mt-1 text-xs text-[var(--em-muted)]">Physical saplings tracked outdoors</p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-5">
          <p className="text-xs font-medium text-[var(--em-text)]">Survival & Health Rate</p>
          <p className="mt-1 text-3xl font-display font-bold text-[var(--em-primary)] tabular-nums">
            {survivalRatePct}%
          </p>
          <p className="mt-1 text-xs text-[var(--em-text)] tabular-nums">
            {metrics.survivingTreesCount} of {state.realTrees.length} thriving or healthy
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--em-muted)]">Monthly Plantation Goal</span>
            <div className="flex items-center gap-1.5">
              <label htmlFor="monthlyGoalInput" className="text-[var(--em-muted)]">
                Goal:
              </label>
              <input
                id="monthlyGoalInput"
                type="number"
                min={1}
                max={50}
                value={state.profile.monthlyTreeGoal}
                onChange={(e) => {
                  const val = Math.max(1, parseInt(e.target.value, 10) || 1);
                  updateProfile({ monthlyTreeGoal: val });
                }}
                className="w-12 px-1.5 py-0.5 rounded-lg border border-[var(--em-border)] bg-[var(--em-input-bg)] text-xs font-mono text-center text-[var(--em-heading)]"
              />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-display font-bold text-[var(--em-heading)] tabular-nums">
              {state.realTrees.length} / {state.profile.monthlyTreeGoal}
            </span>
            <span className="text-xs font-mono font-semibold text-[var(--em-primary)] tabular-nums">
              {monthlyGoalPct}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--em-card-secondary)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--em-primary)] transition-all duration-300"
              style={{ width: `${monthlyGoalPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Form + Recorded Trees Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4 self-start"
        >
          <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
            Record a Real Tree Planted
          </h2>

          {formError && (
            <div className="rounded-xl bg-[var(--em-danger-bg)] border border-[var(--em-danger-border)] px-3.5 py-2.5 text-xs text-[var(--em-danger-text)]">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
              Tree Species / Type
            </label>
            <input
              type="text"
              value={species}
              onChange={(e) => setSpecies(e.target.value)}
              placeholder="e.g. Neem Sapling, Mango, Native Oak"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Tree Nickname
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g. Courtyard Shade"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Plantation Date
              </label>
              <input
                type="date"
                value={plantedDate}
                onChange={(e) => setPlantedDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Location / Park / Yard
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Greenwood East Park"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                PIN Code
              </label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="560034"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Planted By
              </label>
              <input
                type="text"
                value={plantedBy}
                onChange={(e) => setPlantedBy(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Survival Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TreeHealthStatus)}
                className={inputClass}
              >
                <option value="Thriving">Thriving</option>
                <option value="Healthy">Healthy</option>
                <option value="Needs Care">Needs Care</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1.5">
              Sapling Photograph
            </label>
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-[var(--em-border)] shrink-0 bg-[var(--em-card-secondary)]">
                <SafeImage
                  src={photoUrl}
                  alt="Selected sapling preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 space-y-1.5">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--em-border)] bg-[var(--em-card-secondary)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[var(--em-primary)]" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-[var(--em-muted)]">
                  Saved locally in browser storage (or uses default sapling photo).
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
              Care Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Added organic compost and bamboo support."
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span>Save Real Tree Record</span>
          </button>
        </form>

        {/* Recorded Trees List */}
        <div className="xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Your Recorded Real Trees ({state.realTrees.length})
            </h2>
          </div>

          {state.realTrees.length === 0 ? (
            <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-8 text-center space-y-2">
              <Trees className="w-8 h-8 text-[var(--em-primary)] mx-auto" />
              <p className="text-sm font-semibold text-[var(--em-heading)]">No real trees recorded yet</p>
              <p className="text-xs text-[var(--em-muted)]">
                Plant a sapling in your yard, school, or community park and log it using the form.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {state.realTrees.map((tree) => (
                <article
                  key={tree.id}
                  className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] bg-[var(--em-card-secondary)] overflow-hidden">
                      <SafeImage
                        src={tree.photoUrl}
                        alt={`${tree.nickname} (${tree.species})`}
                        fallbackTitle={tree.species}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-4 space-y-2.5">
                      <div>
                        <p className="text-xs text-[var(--em-muted)]">
                          {tree.species} · By {tree.plantedBy}
                        </p>
                        <h3 className="text-base font-display font-bold text-[var(--em-heading)]">
                          {tree.nickname}
                        </h3>
                      </div>

                      <div className="space-y-1 text-xs text-[var(--em-text)]">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[var(--em-primary)] shrink-0" />
                          <span className="font-mono tabular-nums">{tree.plantedDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[var(--em-highlight)] shrink-0" />
                          <span className="truncate">
                            {tree.location} ({tree.pinCode})
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-[var(--em-muted)] leading-relaxed">{tree.notes}</p>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-[var(--em-card-secondary)] border-t border-[var(--em-border)] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2
                        className={`w-4 h-4 ${
                          tree.status === 'Needs Care'
                            ? 'text-[var(--em-accent)]'
                            : 'text-[var(--em-primary)]'
                        }`}
                      />
                      <select
                        aria-label={`Update survival status for ${tree.nickname}`}
                        value={tree.status}
                        onChange={(e) =>
                          updateTreeStatus(tree.id, e.target.value as TreeHealthStatus)
                        }
                        className="text-xs font-semibold text-[var(--em-heading)] bg-[var(--em-input-bg)] border border-[var(--em-border)] rounded-lg px-2 py-1 focus:outline-none"
                      >
                        <option value="Thriving">Thriving</option>
                        <option value="Healthy">Healthy</option>
                        <option value="Needs Care">Needs Care</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteRealTree(tree.id)}
                      aria-label={`Remove ${tree.nickname}`}
                      className="p-1.5 rounded-lg text-[var(--em-muted)] hover:text-[var(--em-danger-text)] hover:bg-[var(--em-danger-bg)] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
