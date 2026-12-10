import { useMemo, useState } from 'react';
import FlagBall, { HERO_BALLS } from './FlagBall';
import { COUNTRY_NAMES, NON_SOVEREIGN } from '../game/countries';

interface TitleScreenProps {
  onStartSingle: () => void;
  hasSave: boolean;
  onContinue: () => void;
}

export default function TitleScreen({ onStartSingle, hasSave, onContinue }: TitleScreenProps) {
  return (
    <div
      className="title-bg"
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
        padding: 24,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', gap: 12 }}>
        {HERO_BALLS.map((b, i) => (
          <div key={b.iso2} style={{ animationDelay: `${i * 0.2}s` }}>
            <FlagBall iso2={b.iso2} size={52} accessory={b.accessory} custom={b.custom} />
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center' }}>
        <h1
          className="font-display big-num"
          style={{ fontSize: 42, margin: 0, lineHeight: 1.1, color: '#FFC93C' }}
        >
          ПУТЬ
        </h1>
        <h1
          className="font-display big-num"
          style={{ fontSize: 38, margin: 0, color: '#E5484D', transform: 'rotate(-2deg)' }}
        >
          ГЛУХАРЯ
        </h1>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%', maxWidth: 320 }}>
        {hasSave && (
          <button className="cartoon-btn green" style={{ fontSize: 22, padding: 16 }} onClick={onContinue}>
            ▶ Продолжить
          </button>
        )}
        <button className="cartoon-btn gold" style={{ fontSize: 22, padding: 16 }} onClick={onStartSingle}>
          🎮 Одиночная игра
        </button>
        <button className="cartoon-btn" style={{ fontSize: 22, padding: 16, opacity: 0.6 }} disabled>
          👥 Мультиплеер (в разработке)
        </button>
      </div>

      <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.5)', position: 'absolute', bottom: 12 }}>
        Захвати весь мир, начиная с одной страны
      </div>
    </div>
  );
}

export function CountryPicker({ onPick, onBack }: { onPick: (atlasName: string) => void; onBack: () => void }) {
  const [search, setSearch] = useState('');
  const all = useMemo(
    () =>
      Object.entries(COUNTRY_NAMES)
        .filter(([k, v]) => v.hero && !NON_SOVEREIGN.has(k)) // only hero countries with a countryball
        .map(([k, v]) => ({ name: k, ...v }))
        .sort((a, b) => a.ru.localeCompare(b.ru, 'ru')),
    [],
  );
  const filtered = all.filter((c) => c.ru.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="title-bg" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
        <button className="cartoon-btn small" onClick={onBack}>←</button>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск страны..."
          style={{
            flex: 1,
            padding: '12px 16px',
            border: '3px solid #1a1a1a',
            borderRadius: 14,
            fontSize: 16,
            fontFamily: 'Rubik, sans-serif',
            outline: 'none',
            background: '#fff',
          }}
        />
      </div>
      <div className="scrollable" style={{ flex: 1, padding: '0 14px 14px' }}>
        {filtered.map((c) => (
          <button
            key={c.name}
            className="cartoon-btn"
            style={{ width: '100%', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 14px' }}
            onClick={() => onPick(c.name)}
          >
            <FlagBall iso2={c.iso2} size={36} showEyes={false} custom={c.customBall} />
            <span style={{ fontSize: 16 }}>{c.ru}</span>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="font-display" style={{ textAlign: 'center', padding: 30, fontWeight: 700 }}>
            Ничего не найдено
          </div>
        )}
      </div>
      <div style={{ padding: 12, textAlign: 'center', color: 'rgba(0,0,0,0.6)', fontSize: 13 }}>
        Доступны только страны с кантри-болами
      </div>
    </div>
  );
}
