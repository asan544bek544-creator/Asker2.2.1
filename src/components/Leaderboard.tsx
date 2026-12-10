import { useEffect, useState } from 'react';
import { fetchLeaderboard, type LeaderRow } from '../game/save';

export default function Leaderboard() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<LeaderRow[]>([]);

  const load = async () => {
    const r = await fetchLeaderboard();
    setRows(r);
  };

  useEffect(() => {
    if (open) load();
  }, [open]);

  useEffect(() => {
    const iv = window.setInterval(() => {
      if (open) load();
    }, 15000);
    return () => window.clearInterval(iv);
  }, [open]);

  return (
    <div style={{ position: 'absolute', top: 60, right: 10, zIndex: 60 }}>
      <button
        className="cartoon-btn small gold"
        style={{ padding: '6px 12px', fontSize: 14 }}
        onClick={() => setOpen(!open)}
      >
        🏆 Топ игроков
      </button>
      {open && (
        <div className="cartoon-panel pop-in" style={{ marginTop: 8, padding: 12, width: 220 }}>
          <div className="font-display" style={{ fontWeight: 800, fontSize: 15, marginBottom: 8, textAlign: 'center' }}>
            🏆 Богатейшие страны
          </div>
          {rows.length === 0 && (
            <div style={{ fontSize: 13, color: '#777', textAlign: 'center', padding: 8 }}>Пока никто не накопил</div>
          )}
          {rows.map((r, i) => (
            <div
              key={r.nickname}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '4px 2px',
                fontWeight: i === 0 ? 800 : 500, fontSize: 14,
                borderBottom: i < rows.length - 1 ? '1px solid rgba(0,0,0,0.08)' : 'none',
              }}
            >
              <span style={{ width: 22, textAlign: 'center' }}>{['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`}</span>
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.nickname}</span>
              <span className="big-num" style={{ fontSize: 13, color: '#B8860B' }}>{r.coins}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
