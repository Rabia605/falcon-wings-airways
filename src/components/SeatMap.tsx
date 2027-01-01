import { useMemo } from 'react';
import { Check } from 'lucide-react';

export type CabinClass = 'First Class' | 'Business Class' | 'Economy';

export interface SelectedSeat {
  seatNumber: string;
  cabinClass: CabinClass;
  position: 'Window' | 'Aisle' | 'Middle';
  row: number;
  column: string;
}

interface SeatMapProps {
  selectedSeat: SelectedSeat | null;
  onSelectSeat: (seat: SelectedSeat) => void;
  activeCabin: CabinClass;
  onCabinChange: (cabin: CabinClass) => void;
}

const OCCUPIED_SEATS = new Set([
  '1A',
  '2F',
  '3D',
  '4A',
  '5E',
  '6K',
  '8B',
  '8C',
  '9F',
  '10A',
  '10H',
  '11D',
  '12G',
  '13B',
  '14J',
]);

interface CabinLayoutConfig {
  label: CabinClass;
  subtitle: string;
  pitch: string;
  rows: number[];
  leftCols: string[];
  centerCols: string[];
  rightCols: string[];
  positionFor: (col: string) => 'Window' | 'Aisle' | 'Middle';
}

const CABIN_CONFIGS: Record<CabinClass, CabinLayoutConfig> = {
  'First Class': {
    label: 'First Class',
    subtitle: 'Private 1–2–1 enclosed suites',
    pitch: '82" pitch · Lie-flat',
    rows: [1, 2],
    leftCols: ['A'],
    centerCols: ['D', 'E'],
    rightCols: ['F'],
    positionFor: (col) => (col === 'A' || col === 'F' ? 'Window' : 'Aisle'),
  },
  'Business Class': {
    label: 'Business Class',
    subtitle: 'Direct-aisle 1–2–1 suites',
    pitch: '62" pitch · Lie-flat',
    rows: [3, 4, 5, 6],
    leftCols: ['A'],
    centerCols: ['D', 'E'],
    rightCols: ['K'],
    positionFor: (col) => (col === 'A' || col === 'K' ? 'Window' : 'Aisle'),
  },
  Economy: {
    label: 'Economy',
    subtitle: 'Ergonomic 3–3–3 main cabin',
    pitch: '33" pitch · Recline',
    rows: [8, 9, 10, 11, 12, 13, 14],
    leftCols: ['A', 'B', 'C'],
    centerCols: ['D', 'E', 'G'],
    rightCols: ['H', 'J', 'K'],
    positionFor: (col) => {
      if (col === 'A' || col === 'K') return 'Window';
      if (col === 'B' || col === 'E' || col === 'J') return 'Middle';
      return 'Aisle';
    },
  },
};

const CABIN_LIST: CabinClass[] = ['First Class', 'Business Class', 'Economy'];

export function SeatMap({
  selectedSeat,
  onSelectSeat,
  activeCabin,
  onCabinChange,
}: SeatMapProps) {
  const config = CABIN_CONFIGS[activeCabin];

  const availableCount = useMemo(() => {
    const cols = [...config.leftCols, ...config.centerCols, ...config.rightCols];
    let count = 0;
    for (const r of config.rows) {
      for (const c of cols) {
        if (!OCCUPIED_SEATS.has(`${r}${c}`)) count += 1;
      }
    }
    return count;
  }, [config]);

  const renderSeatButton = (row: number, col: string) => {
    const seatNumber = `${row}${col}`;
    const isOccupied = OCCUPIED_SEATS.has(seatNumber);
    const isSelected = selectedSeat?.seatNumber === seatNumber;
    const position = config.positionFor(col);
    const isSuite = activeCabin === 'First Class' || activeCabin === 'Business Class';

    return (
      <button
        key={seatNumber}
        type="button"
        disabled={isOccupied}
        aria-pressed={isSelected}
        aria-label={`Seat ${seatNumber}, ${activeCabin}, ${position}, ${
          isOccupied ? 'unavailable' : isSelected ? 'selected' : 'available'
        }`}
        onClick={() =>
          onSelectSeat({
            seatNumber,
            cabinClass: activeCabin,
            position,
            row,
            column: col,
          })
        }
        className={`relative flex items-center justify-center rounded-xl border text-xs font-semibold tabular-nums transition-all duration-150 ${
          isSuite ? 'h-12 w-12 sm:h-13 sm:w-13' : 'h-10 w-9 sm:h-11 sm:w-10'
        } ${
          isOccupied
            ? 'bg-[#0A1F44]/8 border-[#0A1F44]/8 text-[#5B6478]/50 cursor-not-allowed'
            : isSelected
              ? 'bg-[#C9A24B] border-[#A68232] text-[#071530] shadow-[0_6px_16px_-6px_rgba(201,162,75,0.75)] scale-[1.04] cursor-pointer'
              : 'bg-white border-[#0A1F44]/20 text-[#0A1F44] hover:border-[#C9A24B] hover:bg-[#FAF7F0] cursor-pointer'
        }`}
      >
        {isSelected ? (
          <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
        ) : (
          <span>{col}</span>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Cabin Selector */}
      <div
        role="tablist"
        aria-label="Select cabin class"
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#FAF7F0] border border-[#0A1F44]/10"
      >
        {CABIN_LIST.map((cabin) => {
          const active = cabin === activeCabin;
          return (
            <button
              key={cabin}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCabinChange(cabin)}
              className={`flex-1 min-w-[110px] px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-[#0A1F44] text-white shadow-sm'
                  : 'text-[#5B6478] hover:text-[#0A1F44] hover:bg-white/60'
              }`}
            >
              {cabin}
            </button>
          );
        })}
      </div>

      {/* Cabin Info + Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#0A1F44]/10">
        <div>
          <h3 className="text-lg font-medium text-[#0A1F44]">{config.label}</h3>
          <p className="text-xs text-[#5B6478] mt-0.5 tabular-nums">
            {config.subtitle} · {config.pitch} · {availableCount} seats open
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#5B6478]">
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-white border border-[#0A1F44]/25" aria-hidden="true" />
            Available
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-[#C9A24B] border border-[#A68232]" aria-hidden="true" />
            Selected
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-[#0A1F44]/10 border border-[#0A1F44]/10" aria-hidden="true" />
            Occupied
          </span>
        </div>
      </div>

      {/* Aircraft Fuselage Frame */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[360px] mx-auto rounded-t-[3.5rem] rounded-b-2xl bg-[#FAF7F0] border border-[#0A1F44]/10 px-4 sm:px-7 pt-8 pb-7">
          <div className="flex flex-col items-center mb-6">
            <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#A68232]">
              Front of Aircraft
            </span>
            <div className="gold-hairline w-32 mt-2" aria-hidden="true" />
          </div>

          <div className="space-y-3">
            {config.rows.map((row) => (
              <div key={row} className="flex items-center justify-center gap-2 sm:gap-3">
                <span className="w-6 text-right text-xs font-medium text-[#5B6478] tabular-nums shrink-0">
                  {row}
                </span>

                <div className="flex items-center gap-1.5">
                  {config.leftCols.map((col) => renderSeatButton(row, col))}
                </div>

                <div className="w-5 sm:w-8 shrink-0" aria-hidden="true" />

                <div className="flex items-center gap-1.5">
                  {config.centerCols.map((col) => renderSeatButton(row, col))}
                </div>

                <div className="w-5 sm:w-8 shrink-0" aria-hidden="true" />

                <div className="flex items-center gap-1.5">
                  {config.rightCols.map((col) => renderSeatButton(row, col))}
                </div>

                <span className="w-6 text-left text-xs font-medium text-[#5B6478] tabular-nums shrink-0">
                  {row}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7 pt-4 border-t border-[#0A1F44]/8 text-center text-[11px] text-[#5B6478]">
            Seat map illustrates cabin layout on our Boeing 787-9 Dreamliner. Final availability is confirmed by our reservation manager.
          </div>
        </div>
      </div>
    </div>
  );
}
