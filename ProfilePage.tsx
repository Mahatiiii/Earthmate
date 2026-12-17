import React, { useState } from 'react';
import { Database, Download, Moon, RotateCcw, Save, Sun, UserCircle2 } from 'lucide-react';
import { useEarthmate } from '../context/EarthmateContext';
import { storageService } from '../services/storageService';
import type { AgeGroup } from '../types/earthmate';

export const ProfilePage: React.FC = () => {
  const { theme, setTheme, state, updateProfile, resetAllData, notify } = useEarthmate();
  const isDark = theme === 'dark';

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(state.profile.ageGroup);
  const [locality, setLocality] = useState(state.profile.locality);
  const [pinCode, setPinCode] = useState(state.profile.pinCode);
  const [householdName, setHouseholdName] = useState(state.profile.householdName);
  const [householdSize, setHouseholdSize] = useState(String(state.profile.householdSize));
  const [dailyWasteTarget, setDailyWasteTarget] = useState(
    String(state.profile.dailyWasteTargetKg)
  );
  const [monthlyTreeGoal, setMonthlyTreeGoal] = useState(
    String(state.profile.monthlyTreeGoal)
  );
  const [formError, setFormError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!locality.trim()) {
      setFormError('Please enter your locality or neighbourhood.');
      return;
    }
    if (!/^\d{5,6}$/.test(pinCode.trim())) {
      setFormError('Please enter a valid 5 or 6 digit PIN / postal code.');
      return;
    }
    const hhSize = parseInt(householdSize, 10);
    const wasteTarget = parseFloat(dailyWasteTarget);
    const treeGoal = parseInt(monthlyTreeGoal, 10);

    if (Number.isNaN(hhSize) || hhSize < 1 || hhSize > 25) {
      setFormError('Household size must be between 1 and 25.');
      return;
    }
    if (Number.isNaN(wasteTarget) || wasteTarget <= 0) {
      setFormError('Daily waste target must be greater than 0 kg.');
      return;
    }
    if (Number.isNaN(treeGoal) || treeGoal < 1) {
      setFormError('Monthly tree goal must be at least 1.');
      return;
    }

    setFormError('');
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      ageGroup,
      locality: locality.trim(),
      pinCode: pinCode.trim(),
      householdName: householdName.trim() || `${name.trim()} Household`,
      householdSize: hhSize,
      dailyWasteTargetKg: Number(wasteTarget.toFixed(1)),
      monthlyTreeGoal: treeGoal,
    });
  };

  const handleExportJson = () => {
    const json = storageService.exportJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `earthmate-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    notify('Downloaded EARTHMATE local data backup (.json).', 'info');
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]';

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-[var(--em-muted)]">
          Personal & Household Settings · Saved Locally in Browser
        </p>
        <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
          Profile & Household
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="xl:col-span-7 rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--em-border)]">
            <UserCircle2 className="w-5 h-5 text-[var(--em-primary)]" />
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Member & Locality Details
            </h2>
          </div>

          {formError && (
            <div className="rounded-xl bg-[var(--em-danger-bg)] border border-[var(--em-danger-border)] px-3.5 py-2.5 text-xs text-[var(--em-danger-text)]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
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

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Locality / Neighbourhood
              </label>
              <input
                type="text"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                PIN / Postal Code
              </label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Household Name
              </label>
              <input
                type="text"
                value={householdName}
                onChange={(e) => setHouseholdName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Household Size (people)
              </label>
              <input
                type="number"
                min={1}
                max={25}
                value={householdSize}
                onChange={(e) => setHouseholdSize(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Daily Waste Target (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.2"
                value={dailyWasteTarget}
                onChange={(e) => setDailyWasteTarget(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--em-heading)] mb-1">
                Monthly Real Tree Goal
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={monthlyTreeGoal}
                onChange={(e) => setMonthlyTreeGoal(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile Changes</span>
          </button>
        </form>

        {/* Appearance, Storage & Backup */}
        <div className="xl:col-span-5 space-y-5">
          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-3">
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Appearance Theme
            </h2>
            <p className="text-xs text-[var(--em-muted)]">
              Choose Light Mode (default) or Dark Mode. Your preference is saved in localStorage.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={!isDark}
                className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  !isDark
                    ? 'bg-[var(--em-primary)] text-[var(--em-primary-text)] border-[var(--em-primary)]'
                    : 'bg-[var(--em-card-secondary)] text-[var(--em-text)] border-[var(--em-border)] hover:bg-[var(--em-hover)]'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light Mode</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={isDark}
                className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  isDark
                    ? 'bg-[var(--em-primary)] text-[var(--em-primary-text)] border-[var(--em-primary)]'
                    : 'bg-[var(--em-card-secondary)] text-[var(--em-text)] border-[var(--em-border)] hover:bg-[var(--em-hover)]'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Mode</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[var(--em-primary)]">
              <Database className="w-5 h-5" />
              <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                Data Storage & Future Sync
              </h2>
            </div>
            <p className="text-xs text-[var(--em-text)] leading-relaxed">
              EARTHMATE currently saves all waste logs, eco challenges, virtual plant care, family
              members, and tree records locally in your browser using <strong className="text-[var(--em-heading)]">localStorage</strong>.
            </p>
            <p className="text-xs text-[var(--em-text)] leading-relaxed">
              The data layer is cleanly separated into typed entities and an adapter service so you
              can connect a live <strong className="text-[var(--em-heading)]">Supabase</strong> PostgreSQL database and authentication in
              the future without rewriting UI screens.
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
              Backup & Demo Reset
            </h2>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--em-border)] bg-[var(--em-card-secondary)] text-sm font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] transition-colors"
              >
                <Download className="w-4 h-4 text-[var(--em-primary)]" />
                <span>Download My Data (.json)</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--em-danger-border)] bg-[var(--em-danger-bg)] text-sm font-semibold text-[var(--em-danger-text)] hover:opacity-90 transition-opacity"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restore Default Demo Data</span>
                </button>
              ) : (
                <div className="rounded-xl border border-[var(--em-danger-border)] bg-[var(--em-danger-bg)] p-3.5 space-y-2.5">
                  <p className="text-xs text-[var(--em-danger-text)] font-medium">
                    This replaces your current browser logs with the initial EARTHMATE sample data.
                    Continue?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetAllData();
                        setConfirmReset(false);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-semibold hover:bg-[#B91C1C]"
                    >
                      Yes, Reset Data
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3.5 py-1.5 rounded-lg bg-[var(--em-card)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-heading)]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
