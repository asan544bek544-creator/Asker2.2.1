import { GOODS, GOODS_CYCLE_SECONDS, type GoodId } from '../game/config';
import type { PlayerState } from '../game/types';
import { sendConvoy } from '../game/logic';
import { Coin } from './ArmyPanel';
import { GOOD_NAMES, GOOD_EMOJI, fmtTime } from '../game/utils';

interface GoodsPanelProps {
  state: PlayerState;
  onSend: (good: GoodId) => void;
  onAcceptLease: () => void;
  convoyFlash: { good: GoodId; revenue: number } | null;
}

export default function GoodsPanel({ state, onSend, onAcceptLease, convoyFlash }: GoodsPanelProps) {
  const anyGoods = GOODS.some((g) => (state.goods[g.id] ?? 0) > 0);
  return (
    <div>
      <div className="cartoon-panel" style={{ padding: 12, marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="font-display" style={{ fontWeight: 800, fontSize: 16 }}>⏱ Следующая партия</span>
          <span className="big-num" style={{ fontSize: 18 }}>{fmtTime(state.goodsTimer)}</span>
        </div>
        <div className="bar-outer" style={{ marginTop: 6 }}>
          <div
            className="bar-inner blue"
            style={{ width: `${100 - (state.goodsTimer / GOODS_CYCLE_SECONDS) * 100}%` }}
          />
        </div>
      </div>

      {!state.railway && (
        <div className="cartoon-panel" style={{ padding: 12, marginBottom: 12, background: '#FFE9C9' }}>
          <div className="font-display" style={{ fontWeight: 700 }}>
            🚂 Постройте Железную дорогу в разделе «Производство», чтобы продавать товары
          </div>
        </div>
      )}

      {state.lease?.active && (
        <div className="cartoon-panel" style={{ padding: 12, marginBottom: 12, background: '#DFF0D8' }}>
          <div className="font-display" style={{ fontWeight: 800, fontSize: 16 }}>
            🏢 {state.lease.company} арендует дорогу
          </div>
          <div className="big-num" style={{ fontSize: 16 }}>
            Осталось: {fmtTime(state.lease.secondsLeft)}
          </div>
          <div className="big-num" style={{ fontSize: 14, color: '#FFC93C' }}>
            Выплата: {state.lease.payout} <Coin size={13} />
          </div>
        </div>
      )}

      {GOODS.map((g) => {
        const have = state.goods[g.id as GoodId] ?? 0;
        return (
          <div key={g.id} className="cartoon-panel" style={{ padding: 12, marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 30 }}>{GOOD_EMOJI[g.id]}</span>
              <div style={{ flex: 1 }}>
                <div className="font-display" style={{ fontWeight: 800, fontSize: 16 }}>{g.name}</div>
                <div className="big-num" style={{ fontSize: 15 }}>
                  На складе: {have} шт.
                </div>
              </div>
              <div className="big-num" style={{ fontSize: 13, color: '#FFC93C' }}>
                ~{g.basePrice}<Coin size={12} />/шт
              </div>
            </div>
            {convoyFlash?.good === g.id && (
              <div className="float-up big-num" style={{ position: 'absolute', right: 24, color: '#7ED957', fontSize: 16 }}>
                +{convoyFlash.revenue} <Coin size={12} />
              </div>
            )}
            <button
              className="cartoon-btn small green"
              style={{ marginTop: 8, width: '100%' }}
              disabled={have <= 0 || !state.railway || state.lease?.active}
              onClick={() => onSend(g.id)}
            >
              Отправить партию (~12 шт.)
            </button>
          </div>
        );
      })}

      {!anyGoods && (
        <div className="cartoon-panel" style={{ padding: 16, textAlign: 'center', color: '#666' }}>
          <div className="font-display" style={{ fontWeight: 700, fontSize: 15 }}>
            Прокачайте Фермы и Заводы до 3 уровня, чтобы производить товары
          </div>
        </div>
      )}
    </div>
  );
}
