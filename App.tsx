import React from 'react';
import { LoginModal } from './components/LoginModal';
import { SidebarNav } from './components/SidebarNav';
import { ToastBanner } from './components/ToastBanner';
import { EarthmateProvider, useEarthmate } from './context/EarthmateContext';
import { ChallengesPage } from './pages/ChallengesPage';
import { ClimateImpactPage } from './pages/ClimateImpactPage';
import { Co2CalculatorPage } from './pages/Co2CalculatorPage';
import { CommunityPage } from './pages/CommunityPage';
import { DailyEarthReportPage } from './pages/DailyEarthReportPage';
import { DashboardPage } from './pages/DashboardPage';
import { FamilyPage } from './pages/FamilyPage';
import { HomePage } from './pages/HomePage';
import { PlantPetPage } from './pages/PlantPetPage';
import { ProfilePage } from './pages/ProfilePage';
import { RecyclingCentresPage } from './pages/RecyclingCentresPage';
import { TreePlantationPage } from './pages/TreePlantationPage';
import { WasteTrackerPage } from './pages/WasteTrackerPage';

const EarthmateShell: React.FC = () => {
  const { activePage, setActivePage } = useEarthmate();

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'waste-tracker':
        return <WasteTrackerPage />;
      case 'co2-calculator':
        return <Co2CalculatorPage />;
      case 'daily-earth-report':
        return <DailyEarthReportPage />;
      case 'climate-impact':
        return <ClimateImpactPage />;
      case 'plant-pet':
        return <PlantPetPage />;
      case 'tree-plantation':
        return <TreePlantationPage />;
      case 'family':
        return <FamilyPage />;
      case 'recycling-centres':
        return <RecyclingCentresPage />;
      case 'challenges':
        return <ChallengesPage />;
      case 'community':
        return <CommunityPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--em-bg)] text-[var(--em-text)] transition-colors duration-250">
      <SidebarNav />

      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {renderPage()}
        </main>

        <footer className="border-t border-[var(--em-border)] bg-[var(--em-card)]/90 px-4 sm:px-8 py-5 mt-8 transition-colors duration-250">
          <div className="max-w-[1220px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--em-muted)]">
            <div>
              <span className="font-display font-bold text-[var(--em-heading)]">EARTHMATE</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Small Actions Today, A Greener Tomorrow.</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setActivePage('climate-impact')}
                className="hover:text-[var(--em-primary)] hover:underline"
              >
                Impact Assumptions
              </button>
              <button
                type="button"
                onClick={() => setActivePage('recycling-centres')}
                className="hover:text-[var(--em-primary)] hover:underline"
              >
                Demo Centres
              </button>
              <button
                type="button"
                onClick={() => setActivePage('profile')}
                className="hover:text-[var(--em-primary)] hover:underline"
              >
                Local Storage Settings
              </button>
            </div>
          </div>
        </footer>
      </div>

      <LoginModal />
      <ToastBanner />
    </div>
  );
};

export default function App() {
  return (
    <EarthmateProvider>
      <EarthmateShell />
    </EarthmateProvider>
  );
}
