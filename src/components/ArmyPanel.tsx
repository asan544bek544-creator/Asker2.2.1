import { ARMY_BRANCHES, SLOT_UNIT_LIMIT } from '../game/config';
import { hasSea, branchStrength, type BuyResult } from '../game/logic';
import type { BranchId } from '../game/types';
import type { PlayerState } from '../game/types';
import { COUNTRY_NAMES } from '../game/countries';
import FlagBall from './FlagBall';

interface ArmyPanelProps {
  state: PlayerState;
  onBuy: (slotId: string, amount: number | 'max') => BuyResult;
}

function StarRow({ n }: { n: number }) {
  return (
    <span style={{ fontSize: 14 }}>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className="star">★</span>
      ))}
      {Array.from({ length: 5 - n }).map((_, i) => (
        <span key={`e${i}`} className="star empty">★</span>
      ))}
    </span>
  );
}

function Coin({ size = 16 }: { size?: number }) {
  return (
    <svg className="coin-icon" width={size} height={size} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" fill="#FFC93C" stroke="#1a1a1a" strokeWidth="2.5" />
      <circle cx="12" cy="12" r="6" fill="#FFE28A" stroke="#1a1a1a" strokeWidth="1.5" />
    </svg>
  );
}

export default function ArmyPanel({ state, onBuy }: ArmyPanelProps) {
  const iso2 = COUNTRY_NAMES[state.countryName]?.iso2 ?? 'xx';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {ARMY_BRANCHES.map((branch) => {
        const locked = branch.id === 'navy' && !hasSea(state.countryName);
        const strength = branchStrength(state, branch.id);
        return (
          <div key={branch.id} className="cartoon-panel" style={{ padding: 12, opacity: locked ? 0.5 : 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <FlagBall
                iso2={iso2}
                size={52}
                custom={COUNTRY_NAMES[state.countryName]?.customBall}
              />
              <div style={{ flex: 1 }}>
                <div className="font-display" style={{ fontWeight: 800, fontSize: 18 }}>{branch.name}</div>
                <div className="big-num" style={{ fontSize: 16, color: '#fff' }}>
                  Сила: {strength}
                </div>
              </div>
              {locked && <div className="font-display" style={{ fontWeight: 700, color: '#B5303A' }}>Нет выхода к морю</div>}
            </div>

            {branch.slots.map((slot, idx) => {
              const cnt = state.units[slot.id] ?? 0;
              const pct = (cnt / SLOT_UNIT_LIMIT) * 100;
              const full = cnt >= SLOT_UNIT_LIMIT;
              return (
                <div key={slot.id} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-display" style={{ fontWeight: 700, fontSize: 14 }}>
                      <StarRow n={idx + 1} /> {slot.name}
                    </span>
                    <span className="big-num" style={{ fontSize: 14 }}>
                      {cnt}/{SLOT_UNIT_LIMIT}
                    </span>
                  </div>
                  <div className="bar-outer" style={{ marginTop: 4 }}>
                    <div
                      className={`bar-inner ${full ? 'gold' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6, alignItems: 'center' }}>
                    <span className="big-num" style={{ fontSize: 13, color: '#FFC93C' }}>
                      {slot.price}<Coin size={14} />
                    </span>
                    <span style={{ flex: 1 }} />
                    {!locked && !full && (
                      <>
                        <button className="cartoon-btn small gold" onClick={() => onBuy(slot.id, 1)}>+1</button>
                        <button className="cartoon-btn small gold" onClick={() => onBuy(slot.id, 10)}>+10</button>
                        <button className="cartoon-btn small green" onClick={() => onBuy(slot.id, 'max')}>MAX</button>
                      </>
                    )}
                    {full && <span className="font-display" style={{ fontWeight: 700, color: '#3D8C4A' }}>Полный ✓</span>}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export { Coin };
