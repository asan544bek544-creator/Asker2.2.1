import { useCallback, useEffect, useRef, useState } from 'react';
import WorldMap from './components/WorldMap';
import TitleScreen, { CountryPicker } from './components/TitleScreen';
import AuthScreen from './components/AuthScreen';
import Leaderboard from './components/Leaderboard';
import ArmyPanel from './components/ArmyPanel';
import ProductionPanel from './components/ProductionPanel';
import GoodsPanel from './components/GoodsPanel';
import FlagBall from './components/FlagBall';
import { Coin } from './components/ArmyPanel';
import { COUNTRY_NAMES } from './game/countries';
import {
  newGame, buyUnits, totalStrength, tickLease, tickProduction, sendConvoy,
  offerLease, startLease, type BuyResult,
} from './game/logic';
import { UPGRADE_PRICES, TAX_INCOME, FARM_INCOME, FACTORY_INCOME, RAILWAY_PRICE, type GoodId } from './game/config';
import type { SaveState } from './game/types';
import { fmtNum, fmtTime } from './game/utils';
import { loadGame, saveGame, saveGameOnExit } from './game/save';
import { getSupabase } from './game/supabaseClient';

type Screen = 'loading' | 'auth' | 'title' | 'pick' | 'play';
type PanelTab = 'army' | 'production' | 'goods';

function ReloadButton({ onDone }: { onDone?: () => void }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        className="cartoon-btn small"
        style={{ position: 'absolute', top: 60, left: 10, zIndex: 70, padding: '4px 10px', fontSize: 13 }}
        title="Перезапустить игру"
        onClick={() => setConfirming(true)}
      >
        🔄
      </button>
    );
  }
  return (
    <div
      className="cartoon-panel pop-in"
      style={{ position: 'absolute', top: 60, left: 10, zIndex: 70, padding: 12, width: 220 }}
    >
      <div className="font-display" style={{ fontWeight: 800, fontSize: 14, marginBottom: 10, textAlign: 'center' }}>
        Перезапустить игру?
      </div>
      <div style={{ fontSize: 12, color: '#555', textAlign: 'center', marginBottom: 10 }}>
        Прогресс сохранён и не пропадёт
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="cartoon-btn small green"
          style={{ flex: 1 }}
          onClick={() => {
            if (onDone) onDone();
            else window.location.reload();
          }}
        >
          Да
        </button>
        <button className="cartoon-btn small red" style={{ flex: 1 }} onClick={() => setConfirming(false)}>
          Нет
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('loading');
  const [state, setState] = useState<SaveState | null>(null);
  const [hasSave, setHasSave] = useState<boolean>(false);
  const [tab, setTab] = useState<PanelTab>('army');
  const [panelOpen, setPanelOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [convoyFlash, setConvoyFlash] = useState<{ good: GoodId; revenue: number } | null>(null);
  const [leaseOffer, setLeaseOffer] = useState<{ company: string; payout: number; seconds: number } | null>(null);
  const [mapKey, setMapKey] = useState(0);
  const [newGameConfirm, setNewGameConfirm] = useState<{ country: string; existing: SaveState } | null>(null);
  const stateRef = useRef<SaveState | null>(null);
  stateRef.current = state;

  // restore session on start: a returning user skips registration entirely
  useEffect(() => {
    (async () => {
      const sb = getSupabase();
      if (!sb) {
        setScreen('auth');
        return;
      }
      const { data } = await sb.auth.getSession();
      if (!data.session?.user) {
        setScreen('auth');
        return;
      }
      const s = await loadGame();
      setHasSave(!!s);
      if (s) {
        setState(s);
        setMapKey((k) => k + 1);
        setScreen('play');
      } else {
        setScreen('title');
      }
    })();
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  // main game loop: 1s tick, frozen while the app is hidden — no income in background
  const lastTickRef = useRef<number>(Date.now());

  useEffect(() => {
    if (screen !== 'play') return;
    lastTickRef.current = Date.now();
    const iv = window.setInterval(() => {
      if (document.hidden) {
        // app in background: freeze the clock so nothing accrues
        lastTickRef.current = Date.now();
        return;
      }
      const now = Date.now();
      // real elapsed visible time (capped) — intervals can be throttled
      const dt = Math.min((now - lastTickRef.current) / 1000, 5);
      lastTickRef.current = now;
      setState((prev) => {
        if (!prev) return prev;
        const next: SaveState = {
          ...prev,
          player: { ...prev.player, units: { ...prev.player.units }, goods: { ...prev.player.goods } },
        };
        // passive income: +1/сек базово, плюс уровни производства
        const income =
          1 +
          TAX_INCOME[next.player.taxLevel] +
          FARM_INCOME[next.player.farmLevel] +
          FACTORY_INCOME[next.player.factoryLevel];
        next.player.coins += income * dt;
        // production goods
        tickProduction(next.player, dt);
        // lease
        const payout = tickLease(next.player, dt);
        if (payout !== null) showToast(`💰 Аренда завершена: +${payout} монет!`);
        // lease offers
        if (next.player.railway && !next.player.lease?.active) {
          next.player.leaseCooldown -= dt;
          const offer = offerLease(next.player);
          if (offer) setLeaseOffer(offer);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [screen, showToast]);

  // autosave every 15s: state changes no longer restart this timer
  useEffect(() => {
    if (screen !== 'play') return;
    const iv = window.setInterval(() => {
      const s = stateRef.current;
      if (s) saveGame(s);
    }, 15000);
    const onExit = () => {
      const s = stateRef.current;
      if (s) saveGameOnExit(s);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') onExit();
    };
    window.addEventListener('pagehide', onExit);
    window.addEventListener('beforeunload', onExit);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(iv);
      window.removeEventListener('pagehide', onExit);
      window.removeEventListener('beforeunload', onExit);
      document.removeEventListener('visibilitychange', onVisibility);
      onExit();
    };
  }, [screen]);

  const beginFresh = (countryName: string) => {
    const fresh = newGame(countryName);
    setState(fresh);
    setScreen('play');
    setMapKey((k) => k + 1);
    setNewGameConfirm(null);
    saveGame(fresh);
    showToast(`Вы выбрали: ${COUNTRY_NAMES[countryName]?.ru ?? countryName}. Стартовый капитал: 200 монет!`);
  };

  const startNew = async (countryName: string) => {
    // never silently overwrite an existing save — ask first
    const existing = await loadGame();
    setHasSave(!!existing);
    if (existing) {
      setNewGameConfirm({ country: countryName, existing });
      return;
    }
    beginFresh(countryName);
  };

  const continueGame = async () => {
    const s = await loadGame();
    if (s) {
      setState(s);
      setScreen('play');
      setMapKey((k) => k + 1);
    } else {
      showToast('Сохранение не найдено');
    }
  };

  const handlePickMap = () => {
    // On the pick screen the map is displayed for orientation; country selection
    // happens through the list below (map click ignored until a country exists).
  };

  const handleBuy = (slotId: string, amount: number | 'max'): BuyResult => {
    if (!state) return { bought: 0, spent: 0, cashback: 0, error: 'Нет состояния' };
    const next: SaveState = { ...state, player: { ...state.player, units: { ...state.player.units } } };
    const res = buyUnits(next.player, slotId, amount);
    if (res.bought > 0) {
      setState(next);
      saveGame(next);
      if (res.cashback > 0) showToast(`🏭 Кэшбэк завода: +${res.cashback} монет`);
    } else if (res.error) {
      showToast(res.error);
    }
    return res;
  };

  const handleUpgrade = (kind: 'tax' | 'farm' | 'factory') => {
    if (!state) return;
    const p = { ...state.player };
    const price = UPGRADE_PRICES[kind][p[kind === 'tax' ? 'taxLevel' : kind === 'farm' ? 'farmLevel' : 'factoryLevel'] + 1];
    if (p.coins < price) {
      showToast('Недостаточно монет');
      return;
    }
    p.coins -= price;
    if (kind === 'tax') p.taxLevel += 1;
    if (kind === 'farm') p.farmLevel += 1;
    if (kind === 'factory') p.factoryLevel += 1;
    const next = { ...state, player: p };
    setState(next);
    saveGame(next);
    showToast('Улучшено!');
  };

  const handleBuildRailway = () => {
    if (!state) return;
    if (state.player.coins < RAILWAY_PRICE) {
      showToast('Недостаточно монет');
      return;
    }
    const next = { ...state, player: { ...state.player, coins: state.player.coins - RAILWAY_PRICE, railway: true } };
    setState(next);
    saveGame(next);
    showToast('🚂 Железная дорога построена!');
  };

  const handleSend = (good: GoodId) => {
    if (!state) return;
    const p = { ...state.player, goods: { ...state.player.goods } };
    const res = sendConvoy(p, good);
    if (res) {
      const next = { ...state, player: p };
      setState(next);
      saveGame(next);
      setConvoyFlash({ good: res.good, revenue: res.revenue });
      window.setTimeout(() => setConvoyFlash(null), 1100);
    }
  };

  const acceptLease = () => {
    if (!state || !leaseOffer) return;
    const p = { ...state.player };
    startLease(p, leaseOffer);
    const next = { ...state, player: p };
    setState(next);
    saveGame(next);
    setLeaseOffer(null);
    showToast(`🏢 ${leaseOffer.company} арендовала дорогу!`);
  };

  if (screen === 'loading') return null;

  if (screen === 'auth') {
    return (
      <>
        <AuthScreen
          onAuthed={() => {
            // re-check the save AFTER login: at mount the user was not signed in yet
            loadGame().then((s) => setHasSave(!!s));
            setScreen('title');
          }}
        />
        <ReloadButton />
      </>
    );
  }

  if (screen === 'title') {
    return (
      <>
        <TitleScreen onStartSingle={() => setScreen('pick')} hasSave={hasSave} onContinue={continueGame} />
        <ReloadButton />
      </>
    );
  }

  if (screen === 'pick') {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <ReloadButton />
        <div style={{ height: '45%' }}>
          <WorldMap
            key={`pick-${mapKey}`}
            playerCountry={null}
            conquered={[]}
            onSelectCountry={handlePickMap}
            mode="pick"
          />
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <CountryPicker onPick={startNew} onBack={() => setScreen('title')} />
        </div>
        {newGameConfirm && (
          <div className="modal-backdrop">
            <div className="cartoon-panel modal-content" style={{ padding: 18, textAlign: 'center' }}>
              <div style={{ fontSize: 36 }}>⚠️</div>
              <div className="font-display" style={{ fontWeight: 800, fontSize: 19, margin: '8px 0' }}>
                У вас уже есть игра
              </div>
              <div style={{ color: '#555', fontSize: 14, marginBottom: 14 }}>
                У страны «{COUNTRY_NAMES[newGameConfirm.existing.player.countryName]?.ru ?? newGameConfirm.existing.player.countryName}»
                уже есть прогресс. Начать заново за другую страну? Старый прогресс удалится навсегда.
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="cartoon-btn green"
                  style={{ flex: 1 }}
                  onClick={() => beginFresh(newGameConfirm.country)}
                >
                  Начать заново
                </button>
                <button
                  className="cartoon-btn red"
                  style={{ flex: 1 }}
                  onClick={() => setNewGameConfirm(null)}
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!state) return null;

  const meta = COUNTRY_NAMES[state.player.countryName];
  const playerIso = meta?.iso2 ?? 'xx';
  const playerCustom = meta?.customBall;
  const myTotal = totalStrength(state.player);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* top HUD */}
      <div
        style={{
          position: 'absolute', top: 10, left: 10, right: 10, zIndex: 50,
          display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'none',
        }}
      >
        <div className="cartoon-panel" style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'auto' }}>
          <Coin size={26} />
          <span className="big-num" style={{ fontSize: 22, color: '#FFC93C' }}>{fmtNum(Math.floor(state.player.coins))}</span>
        </div>
        <span style={{ flex: 1 }} />
        <div className="cartoon-panel" style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'auto' }}>
          <span style={{ fontSize: 18 }}>⚔️</span>
          <span className="big-num" style={{ fontSize: 20 }}>{myTotal}</span>
        </div>
      </div>

      {/* Restart button, top-left corner, progress-safe */}
      <ReloadButton />

      {/* Leaderboard toggle */}
      <Leaderboard />

      {/* Map */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <WorldMap
          key={`play-${mapKey}`}
          playerCountry={state.player.countryName}
          conquered={[]}
          onSelectCountry={() => {
            // Only own country opens the panel for now
            setPanelOpen(true);
          }}
          mode="play"
        />
      </div>

      {/* Bottom bar */}
      <div
        style={{
          padding: '10px 14px', display: 'flex', gap: 10, alignItems: 'center',
          background: 'linear-gradient(0deg, rgba(0,0,0,0.15), rgba(0,0,0,0))',
        }}
      >
        <div
          className="cartoon-panel pulse-glow"
          style={{ padding: 8, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          onClick={() => setPanelOpen(true)}
        >
          <FlagBall iso2={playerIso} size={44} custom={playerCustom} />
          <div>
            <div className="font-display" style={{ fontWeight: 800, fontSize: 15 }}>{meta?.ru}</div>
            <div className="big-num" style={{ fontSize: 12 }}>нажми, чтобы управлять</div>
          </div>
        </div>
        <span style={{ flex: 1 }} />
        <div
          className="cartoon-panel"
          style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 6 }}
          title="Игра сохраняется автоматически после каждого действия"
        >
          <span style={{ fontSize: 14 }}>☁️</span>
          <span className="big-num" style={{ fontSize: 12 }}>автосохранение</span>
        </div>
      </div>

      {/* Own country panel */}
      {panelOpen && (
        <div className="modal-backdrop" onClick={() => setPanelOpen(false)}>
          <div
            className="cartoon-panel modal-content scrollable"
            style={{ padding: 14 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <FlagBall iso2={playerIso} size={48} custom={playerCustom} />
              <div style={{ flex: 1 }}>
                <div className="font-display" style={{ fontWeight: 800, fontSize: 19 }}>{meta?.ru}</div>
                <div className="big-num" style={{ fontSize: 14 }}>
                  {fmtNum(Math.floor(state.player.coins))} <Coin size={12} /> · Сила: {myTotal}
                </div>
              </div>
              <button className="cartoon-btn small red" onClick={() => setPanelOpen(false)}>✕</button>
            </div>

            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              {([['army', 'Армия'], ['production', 'Производство'], ['goods', 'Товары']] as [PanelTab, string][]).map(([id, label]) => (
                <button
                  key={id}
                  className={`cartoon-btn small ${tab === id ? 'gold' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === 'army' && <ArmyPanel state={state.player} onBuy={handleBuy} />}
            {tab === 'production' && (
              <ProductionPanel state={state.player} onUpgrade={handleUpgrade} onBuildRailway={handleBuildRailway} />
            )}
            {tab === 'goods' && (
              <GoodsPanel
                state={state.player}
                onSend={handleSend}
                onAcceptLease={acceptLease}
                convoyFlash={convoyFlash}
              />
            )}
          </div>
        </div>
      )}

      {/* Lease offer modal */}
      {leaseOffer && (
        <div className="modal-backdrop">
          <div className="cartoon-panel modal-content" style={{ padding: 18, textAlign: 'center' }}>
            <div style={{ fontSize: 40 }}>🚂🏢</div>
            <div className="font-display" style={{ fontWeight: 800, fontSize: 20, margin: '8px 0' }}>
              {leaseOffer.company} предлагает аренду
            </div>
            <div style={{ color: '#555', marginBottom: 10, fontSize: 14 }}>
              Дорога будет занята {fmtTime(leaseOffer.seconds)}, затем вы получите выплату.
            </div>
            <div className="big-num" style={{ fontSize: 24, color: '#FFC93C', marginBottom: 14 }}>
              +{leaseOffer.payout} <Coin size={18} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="cartoon-btn green" style={{ flex: 1 }} onClick={acceptLease}>Согласиться</button>
              <button className="cartoon-btn red" style={{ flex: 1 }} onClick={() => setLeaseOffer(null)}>Отказаться</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className="cartoon-panel pop-in"
          style={{
            position: 'absolute', bottom: 90, left: '50%', transform: 'translateX(-50%)',
            padding: '10px 18px', zIndex: 200, maxWidth: '90%', textAlign: 'center',
          }}
        >
          <span className="font-display" style={{ fontWeight: 700, fontSize: 15 }}>{toast}</span>
        </div>
      )}
    </div>
  );
}
