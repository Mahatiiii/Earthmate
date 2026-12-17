import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Clock,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { LeafletRecyclingMap } from '../components/LeafletRecyclingMap';
import { useEarthmate } from '../context/EarthmateContext';
import {
  fetchNearbyOsmRecyclingCentres,
  geocodeIndianPinCode,
  isValidIndianPin,
  normalizeIndianPinInput,
  OsmServiceError,
} from '../services/osmRecyclingService';
import type {
  OsmRecyclingCentre,
  PinLocationResult,
  RecyclingMaterial,
} from '../types/earthmate';

const MATERIAL_FILTERS: ('All' | RecyclingMaterial)[] = [
  'All',
  'Plastic',
  'Paper',
  'E-waste',
  'Scrap',
  'Glass',
  'Composting',
];

const DISTANCE_OPTIONS_KM = [3, 5, 10, 15, 25] as const;

const QUICK_INDIAN_PINS = [
  { pin: '560001', label: 'Bengaluru' },
  { pin: '110001', label: 'New Delhi' },
  { pin: '400001', label: 'Mumbai' },
  { pin: '600001', label: 'Chennai' },
] as const;

export const RecyclingCentresPage: React.FC = () => {
  const { state } = useEarthmate();
  const profilePin = normalizeIndianPinInput(state.profile.pinCode);
  const initialPin = isValidIndianPin(profilePin) ? profilePin : '560001';

  const [pinInput, setPinInput] = useState(initialPin);
  const [keywordFilter, setKeywordFilter] = useState('');
  const [materialFilter, setMaterialFilter] = useState<'All' | RecyclingMaterial>('All');
  const [radiusKm, setRadiusKm] = useState<number>(10);

  const [pinLocation, setPinLocation] = useState<PinLocationResult | null>(null);
  const [rawCentres, setRawCentres] = useState<OsmRecyclingCentre[]>([]);
  const [fetchedRadiusKm, setFetchedRadiusKm] = useState<number>(0);
  const [selectedCentreId, setSelectedCentreId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const activeAbortRef = useRef<AbortController | null>(null);
  const lastPinCodeRef = useRef<string | null>(null);

  const runLivePinSearch = useCallback(
    async (targetPin: string, targetRadiusKm: number) => {
      const cleaned = normalizeIndianPinInput(targetPin);
      if (!/^\d{6}$/.test(cleaned)) {
        setErrorMessage(
          'Please enter a complete 6-digit Indian PIN code (for example, 560001 or 110001).'
        );
        return;
      }
      if (!isValidIndianPin(cleaned)) {
        setErrorMessage(
          'Indian PIN codes must start with digits 1 through 9 (for example, 560034).'
        );
        return;
      }

      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      setIsLoading(true);
      setErrorMessage(null);
      setHasSearched(true);

      try {
        const resolvedLocation = await geocodeIndianPinCode(
          cleaned,
          controller.signal
        );
        if (controller.signal.aborted) return;

        if (
          lastPinCodeRef.current &&
          lastPinCodeRef.current !== resolvedLocation.pinCode
        ) {
          setRawCentres([]);
          setFetchedRadiusKm(0);
          setSelectedCentreId(null);
        }
        lastPinCodeRef.current = resolvedLocation.pinCode;
        setPinLocation(resolvedLocation);

        const centres = await fetchNearbyOsmRecyclingCentres(
          resolvedLocation,
          targetRadiusKm,
          controller.signal
        );
        if (controller.signal.aborted) return;

        setRawCentres(centres);
        setFetchedRadiusKm(targetRadiusKm);
        setSelectedCentreId(centres[0]?.id ?? null);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof OsmServiceError
            ? err.message
            : 'Unable to fetch recycling centres from OpenStreetMap right now. Please try again.';
        setErrorMessage(message);
      } finally {
        if (activeAbortRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  // Run initial live search for user's saved 6-digit Indian PIN on mount
  useEffect(() => {
    void runLivePinSearch(initialPin, 10);
    return () => {
      activeAbortRef.current?.abort();
    };
  }, [initialPin, runLivePinSearch]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLivePinSearch(pinInput, radiusKm);
  };

  const handleDistanceChange = async (nextRadiusKm: number) => {
    setRadiusKm(nextRadiusKm);

    if (!pinLocation) {
      if (isValidIndianPin(pinInput)) {
        void runLivePinSearch(pinInput, nextRadiusKm);
      }
      return;
    }

    // If narrowing within already-fetched data, filter instantaneously
    if (nextRadiusKm <= fetchedRadiusKm) {
      return;
    }

    // Expanding beyond fetched radius: query Overpass for the wider area
    activeAbortRef.current?.abort();
    const controller = new AbortController();
    activeAbortRef.current = controller;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const centres = await fetchNearbyOsmRecyclingCentres(
        pinLocation,
        nextRadiusKm,
        controller.signal
      );
      if (controller.signal.aborted) return;

      setRawCentres(centres);
      setFetchedRadiusKm(nextRadiusKm);
      setSelectedCentreId((prev) =>
        centres.some((c) => c.id === prev) ? prev : centres[0]?.id ?? null
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      const message =
        err instanceof OsmServiceError
          ? err.message
          : 'Could not expand the Overpass search radius. Please try again.';
      setErrorMessage(message);
    } finally {
      if (activeAbortRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  const centresWithinRadius = useMemo(() => {
    return rawCentres.filter((c) => c.distanceKm <= radiusKm + 0.05);
  }, [rawCentres, radiusKm]);

  const filteredCentres = useMemo(() => {
    const q = keywordFilter.trim().toLowerCase();

    return centresWithinRadius.filter((centre) => {
      const matchesMaterial =
        materialFilter === 'All' || centre.materials.includes(materialFilter);
      const matchesKeyword =
        !q ||
        centre.name.toLowerCase().includes(q) ||
        centre.facilityKind.toLowerCase().includes(q) ||
        (centre.address?.toLowerCase().includes(q) ?? false) ||
        (centre.locality?.toLowerCase().includes(q) ?? false) ||
        (centre.operator?.toLowerCase().includes(q) ?? false);

      return matchesMaterial && matchesKeyword;
    });
  }, [centresWithinRadius, materialFilter, keywordFilter]);

  const unspecifiedMaterialCount = useMemo(() => {
    return centresWithinRadius.filter(
      (c) => c.materials.length === 0 && c.extraMaterials.length === 0
    ).length;
  }, [centresWithinRadius]);

  const activeCentre =
    filteredCentres.find((c) => c.id === selectedCentreId) ??
    filteredCentres[0] ??
    null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--em-muted)]">
            Live OpenStreetMap · Nominatim PIN Search & Overpass Facility Lookup
          </p>
          <h1 className="text-3xl font-display font-bold text-[var(--em-heading)] tracking-tight">
            Find Your Recycling Centre
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {isValidIndianPin(profilePin) && (
            <button
              type="button"
              onClick={() => {
                setPinInput(profilePin);
                setKeywordFilter('');
                void runLivePinSearch(profilePin, radiusKm);
              }}
              className="px-3.5 py-2 rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] whitespace-nowrap"
            >
              Use My PIN ({profilePin})
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setKeywordFilter('');
              setMaterialFilter('All');
              setRadiusKm(10);
              if (pinLocation) {
                setPinInput(pinLocation.pinCode);
                void runLivePinSearch(pinLocation.pinCode, 10);
              }
            }}
            className="px-3.5 py-2 rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-text)] hover:bg-[var(--em-hover)] whitespace-nowrap"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* PIN Search, Distance & Waste-Type Filters */}
      <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-5 space-y-4">
        <form onSubmit={handlePinSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <MapPin className="w-4 h-4 text-[var(--em-primary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(normalizeIndianPinInput(e.target.value))}
              placeholder="Enter 6-digit Indian PIN (e.g. 560001)"
              aria-label="Enter 6-digit Indian PIN code"
              className="w-full pl-10 pr-24 py-2.5 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm font-mono text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-[var(--em-primary)] text-[var(--em-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Searching</span>
                </>
              ) : (
                <span>Search PIN</span>
              )}
            </button>
          </div>

          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-[var(--em-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={keywordFilter}
              onChange={(e) => setKeywordFilter(e.target.value)}
              placeholder="Filter returned centres by street, locality, name, or operator..."
              aria-label="Filter returned centres by name or street"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--em-border)] bg-[var(--em-input-bg)] text-sm text-[var(--em-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--em-primary)]"
            />
          </div>
        </form>

        {/* Quick Indian PIN Presets + Resolved Location Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[var(--em-muted)] font-medium mr-1">Try PIN:</span>
            {QUICK_INDIAN_PINS.map((item) => (
              <button
                key={item.pin}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setPinInput(item.pin);
                  setKeywordFilter('');
                  void runLivePinSearch(item.pin, radiusKm);
                }}
                className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors ${
                  pinLocation?.pinCode === item.pin
                    ? 'bg-[var(--em-card-secondary)] border-[var(--em-primary)] text-[var(--em-heading)]'
                    : 'bg-[var(--em-card-secondary)]/60 border-[var(--em-border)] text-[var(--em-text)] hover:bg-[var(--em-hover)]'
                }`}
              >
                <span className="font-mono">{item.pin}</span> · {item.label}
              </button>
            ))}
          </div>

          {pinLocation && (
            <p className="text-[var(--em-muted)]">
              Centered on{' '}
              <strong className="text-[var(--em-heading)]">{pinLocation.areaLabel}</strong>{' '}
              (<span className="font-mono">PIN {pinLocation.pinCode}</span>)
            </p>
          )}
        </div>

        {/* Distance + Waste-Type Filters */}
        <div className="pt-2 border-t border-[var(--em-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[var(--em-muted)] mr-1">
              Waste type:
            </span>
            {MATERIAL_FILTERS.map((mat) => (
              <button
                key={mat}
                type="button"
                onClick={() => setMaterialFilter(mat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  materialFilter === mat
                    ? 'bg-[var(--em-primary)] text-[var(--em-primary-text)]'
                    : 'bg-[var(--em-card-secondary)] border border-[var(--em-border)] text-[var(--em-text)] hover:bg-[var(--em-hover)]'
                }`}
              >
                {mat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--em-muted)] mr-1">
              Radius:
            </span>
            {DISTANCE_OPTIONS_KM.map((km) => (
              <button
                key={km}
                type="button"
                disabled={isLoading}
                onClick={() => void handleDistanceChange(km)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-colors whitespace-nowrap ${
                  radiusKm === km
                    ? 'bg-[var(--em-primary)] text-[var(--em-primary-text)]'
                    : 'bg-[var(--em-card-secondary)] border border-[var(--em-border)] text-[var(--em-text)] hover:bg-[var(--em-hover)]'
                }`}
              >
                {km} km
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* API Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--em-danger-border)] bg-[var(--em-danger-bg)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-[var(--em-danger-text)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => void runLivePinSearch(pinInput, radiusKm)}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--em-card)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Search</span>
          </button>
        </div>
      )}

      {/* Interactive Leaflet Map + Selected Location Inspector */}
      <section className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[380px] border-b lg:border-b-0 lg:border-r border-[var(--em-border)] overflow-hidden">
            <LeafletRecyclingMap
              location={pinLocation}
              centres={filteredCentres}
              selectedCentreId={activeCentre?.id ?? null}
              radiusKm={radiusKm}
              onSelectCentre={(id) => setSelectedCentreId(id)}
            />

            {isLoading && (
              <div className="absolute inset-0 z-[500] bg-[var(--em-bg)]/60 backdrop-blur-[1px] flex items-center justify-center p-4">
                <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] px-4 py-3 shadow-md flex items-center gap-2.5 text-xs font-semibold text-[var(--em-heading)]">
                  <Loader2 className="w-4 h-4 animate-spin text-[var(--em-primary)]" />
                  <span>Querying OpenStreetMap Nominatim & Overpass API...</span>
                </div>
              </div>
            )}
          </div>

          {/* Selected Pin Details + Community Data Verification Notice */}
          <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--em-primary)]">
                <Info className="w-4 h-4 shrink-0" />
                <span>Live OpenStreetMap Data · Unverified Listings</span>
              </div>
              <p className="text-xs text-[var(--em-text)] leading-relaxed">
                Locations shown here are fetched live from{' '}
                <strong className="text-[var(--em-heading)]">OpenStreetMap</strong> via
                Nominatim and Overpass API. Community-mapped entries are unverified and may lack
                hours, phone numbers, or material tags—please verify locally before visiting.
              </p>

              {activeCentre ? (
                <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4 space-y-2.5 mt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--em-accent)]">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Unverified{activeCentre.hasMissingDetails ? ' · Incomplete OSM Info' : ' · OSM'}
                      </span>
                    </span>
                    <span className="font-mono font-semibold text-[var(--em-heading)] tabular-nums">
                      {activeCentre.distanceKm.toFixed(2)} km away
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[var(--em-muted)]">
                      {activeCentre.facilityKind}
                      {activeCentre.operator ? ` · Operator: ${activeCentre.operator}` : ''}
                    </p>
                    <h2 className="text-base font-display font-bold text-[var(--em-heading)]">
                      {activeCentre.name}
                    </h2>
                  </div>

                  <p className="text-xs font-medium text-[var(--em-primary)]">
                    {activeCentre.materials.length > 0 || activeCentre.extraMaterials.length > 0
                      ? `Tagged materials: ${[
                          ...activeCentre.materials,
                          ...activeCentre.extraMaterials,
                        ].join(' · ')}`
                      : 'Accepted materials not specified on OpenStreetMap'}
                  </p>

                  <p className="text-xs text-[var(--em-text)]">
                    {activeCentre.address ?? 'Street address not listed on OpenStreetMap'}
                  </p>
                  <p className="text-xs text-[var(--em-muted)]">
                    {activeCentre.openingHours
                      ? `Hours: ${activeCentre.openingHours}`
                      : 'Opening hours not listed — verify locally'}
                  </p>

                  <div className="pt-2 flex flex-wrap gap-2">
                    <a
                      href={activeCentre.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--em-primary)] text-[var(--em-primary-text)] text-xs font-semibold hover:opacity-90"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Directions</span>
                    </a>
                    <a
                      href={activeCentre.osmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--em-card)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Inspect on OSM</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] p-4 text-xs text-[var(--em-muted)] leading-relaxed">
                  {isLoading
                    ? 'Searching OpenStreetMap for nearby facilities...'
                    : 'No mapped OpenStreetMap facility is currently selected. Try expanding the search radius or resetting filters.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Material Filter Context Banner when OSM tags are sparse */}
      {!isLoading &&
        materialFilter !== 'All' &&
        unspecifiedMaterialCount > 0 && (
          <div className="rounded-2xl bg-[var(--em-info-bg)] border border-[var(--em-info-border)] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--em-info-text)]">
            <p>
              Showing only facilities explicitly tagged for{' '}
              <strong>{materialFilter}</strong> on OpenStreetMap.{' '}
              <strong>{unspecifiedMaterialCount}</strong> other nearby facility
              {unspecifiedMaterialCount === 1 ? ' has' : 's have'} no material tags listed.
            </p>
            <button
              type="button"
              onClick={() => setMaterialFilter('All')}
              className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-[var(--em-card)] border border-[var(--em-border)] font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)] whitespace-nowrap"
            >
              Show All Facilities ({centresWithinRadius.length})
            </button>
          </div>
        )}

      {/* Results Header */}
      {hasSearched && !isLoading && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--em-muted)]">
          <span>
            Showing{' '}
            <strong className="font-mono text-[var(--em-heading)]">
              {filteredCentres.length}
            </strong>{' '}
            real OpenStreetMap result{filteredCentres.length === 1 ? '' : 's'}
            {pinLocation ? ` within ${radiusKm} km of PIN ${pinLocation.pinCode}` : ''}
          </span>
          <span>Sorted nearest-first from PIN centre</span>
        </div>
      )}

      {/* Results Cards / Empty State */}
      {isLoading && filteredCentres.length === 0 ? (
        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-8 text-center space-y-2">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--em-primary)] mx-auto" />
          <p className="text-sm font-display font-bold text-[var(--em-heading)]">
            Looking up PIN {pinInput} and nearby OpenStreetMap facilities...
          </p>
          <p className="text-xs text-[var(--em-muted)]">
            Fetching real coordinates from Nominatim and querying Overpass API.
          </p>
        </div>
      ) : filteredCentres.length === 0 ? (
        <div className="rounded-2xl bg-[var(--em-card)] border border-[var(--em-border)] p-8 text-center space-y-3">
          <p className="text-base font-display font-bold text-[var(--em-heading)]">
            {centresWithinRadius.length === 0
              ? `No OpenStreetMap recycling centres found within ${radiusKm} km of PIN ${
                  pinLocation?.pinCode ?? pinInput
                }`
              : 'No centres match the selected waste-type or text filter'}
          </p>
          <p className="text-xs text-[var(--em-muted)] max-w-xl mx-auto leading-relaxed">
            {centresWithinRadius.length === 0
              ? 'OpenStreetMap coverage varies by neighbourhood—many Indian localities do not yet have drop-off points mapped. We only show real mapped results and do not invent centres.'
              : 'Try switching the waste-type filter back to All or clearing the street/name search box.'}
          </p>

          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {centresWithinRadius.length === 0 && radiusKm < 15 && (
              <button
                type="button"
                onClick={() => void handleDistanceChange(15)}
                className="px-4 py-2 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-xs font-semibold hover:opacity-90"
              >
                Expand Search to 15 km
              </button>
            )}
            {centresWithinRadius.length === 0 && radiusKm < 25 && (
              <button
                type="button"
                onClick={() => void handleDistanceChange(25)}
                className="px-4 py-2 rounded-xl bg-[var(--em-card-secondary)] border border-[var(--em-border)] text-xs font-semibold text-[var(--em-heading)] hover:bg-[var(--em-hover)]"
              >
                Expand Search to 25 km
              </button>
            )}
            {(materialFilter !== 'All' || keywordFilter.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setMaterialFilter('All');
                  setKeywordFilter('');
                }}
                className="px-4 py-2 rounded-xl bg-[var(--em-primary)] text-[var(--em-primary-text)] text-xs font-semibold hover:opacity-90"
              >
                Show All Materials
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCentres.map((centre, idx) => {
            const isSelected = activeCentre?.id === centre.id;
            const allMaterials = [...centre.materials, ...centre.extraMaterials];

            return (
              <article
                key={centre.id}
                onClick={() => setSelectedCentreId(centre.id)}
                className={`rounded-2xl border p-5 space-y-3 flex flex-col justify-between cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[var(--em-card-secondary)] border-[var(--em-primary)]'
                    : 'bg-[var(--em-card)] border-[var(--em-border)] hover:border-[var(--em-primary)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="inline-flex items-center gap-2">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-[var(--em-primary)] text-[var(--em-primary-text)] font-mono font-bold">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--em-accent)]">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Unverified{centre.hasMissingDetails ? ' · Partial OSM Info' : ' · OSM'}
                        </span>
                      </span>
                    </div>

                    <span className="font-mono font-semibold text-[var(--em-heading)] tabular-nums">
                      {centre.distanceKm.toFixed(2)} km
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[var(--em-muted)]">
                      {centre.facilityKind}
                      {centre.operator ? ` · ${centre.operator}` : ''}
                    </p>
                    <h2 className="text-lg font-display font-bold text-[var(--em-heading)]">
                      {centre.name}
                    </h2>
                  </div>

                  <p className="text-xs font-medium text-[var(--em-primary)]">
                    {allMaterials.length > 0
                      ? `Accepted: ${allMaterials.join(' · ')}`
                      : 'Accepted materials not specified on OpenStreetMap'}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--em-border)] space-y-2 text-xs text-[var(--em-text)]">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[var(--em-primary)] shrink-0 mt-0.5" />
                    <span className={centre.address ? '' : 'text-[var(--em-muted)]'}>
                      {centre.address ??
                        (centre.locality
                          ? `${centre.locality} (exact street not listed on OSM)`
                          : 'Address not listed on OpenStreetMap')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[var(--em-highlight)] shrink-0" />
                    <span className={centre.openingHours ? '' : 'text-[var(--em-muted)]'}>
                      {centre.openingHours ?? 'Hours not listed — verify locally'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[var(--em-muted)] shrink-0" />
                    <span className={centre.phone ? 'font-mono' : 'text-[var(--em-muted)]'}>
                      {centre.phone ?? 'Phone not listed on OpenStreetMap'}
                    </span>
                  </div>

                  <div
                    className="pt-2 flex flex-wrap items-center gap-3 text-xs font-semibold"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={centre.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--em-primary)] hover:underline"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Directions</span>
                    </a>
                    <a
                      href={centre.osmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--em-heading)] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>OpenStreetMap</span>
                    </a>
                    {centre.website && (
                      <a
                        href={centre.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[var(--em-heading)] hover:underline"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Website</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
