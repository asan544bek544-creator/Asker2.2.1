import { UPGRADE_PRICES, TAX_INCOME, FARM_INCOME, FACTORY_INCOME, FACTORY_CASHBACK_LEVEL, RAILWAY_PRICE, type GoodId } from '../game/config';
import { canUpgrade, upgradePrice } from '../game/logic';
import type { PlayerState } from '../game/types';
import { Coin } from './ArmyPanel';
import { fmtTime } from '../game/utils';

interface ProductionPanelProps {
  state: PlayerState;
  onUpgrade: (kind: 'tax' | 'farm' | 'factory') => void;
  onBuildRailway: () => void;
}

function UpgradeRow({
  icon, name, level, desc, price, canUp, onUp, coins,
}: {
  icon: string;
  name: string;
  level: number;
  desc: (lvl: number) => string;
  price: number;
  canUp: boolean;
  onUp: () => void;
  coins: number;
}) {
  return (
    <div className="cartoon-panel" style={{ padding: 12, marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 32 }}>{icon}</span>
        <div style={{ flex: 1 }}>
          <div className="font-display" style={{ fontWeight: 800, fontSize: 17 }}>{name}</div>
          <div style={{ fontSize: 12, color: '#555' }}>{desc(level)}</div>
        </div>
        <div className="big-num" style={{ fontSize: 14 }}>{level}/3</div>
      </div>
      {canUp && (
        <button
          className="cartoon-btn small gold"
          style={{ marginTop: 8, width: '100%' }}
          onClick={onUp}
          disabled={coins < price}
        >
          Улучшить за {price} <Coin size={13} />
        </button>
      )}
      {!canUp && <div className="font-display" style={{ marginTop: 6, textAlign: 'center', color: '#3D8C4A', fontWeight: 700 }}>Максимальный уровень ✓</div>}
    </div>
  );
}

export default function ProductionPanel({ state, onUpgrade, onBuildRailway }: ProductionPanelProps) {
  return (
    <div>
      <UpgradeRow
        icon="📄"
        name="Налоги"
        level={state.taxLevel}
        desc={(l) => (l === 0 ? `Включить за ${UPGRADE_PRICES.tax[1]} — даст +${TAX_INCOME[1]} монету/сек` : `+${TAX_INCOME[l]} монет/сек`)}
        price={upgradePrice('tax', state.taxLevel)}
        canUp={canUpgrade('tax', state.taxLevel)}
        onUp={() => onUpgrade('tax')}
        coins={state.coins}
      />
      <UpgradeRow
        icon="🌾"
        name="Фермы"
        level={state.farmLevel}
        desc={(l) =>
          l === 0
            ? `Включить за ${UPGRADE_PRICES.farm[1]} — даст +${FARM_INCOME[1]} монету/сек`
            : l < 3
              ? `+${FARM_INCOME[l]} монет/сек`
              : `+${FARM_INCOME[3]} монет/сек + производит Пшеницу`
        }
        price={upgradePrice('farm', state.farmLevel)}
        canUp={canUpgrade('farm', state.farmLevel)}
        onUp={() => onUpgrade('farm')}
        coins={state.coins}
      />
      <UpgradeRow
        icon="🏭"
        name="Заводы"
        level={state.factoryLevel}
        desc={(l) =>
          l === 0
            ? `Включить за ${UPGRADE_PRICES.factory[1]} — даст +${FACTORY_INCOME[1]} монету/сек`
            : l < FACTORY_CASHBACK_LEVEL
              ? `+${FACTORY_INCOME[l]} монет/сек`
              : `+${FACTORY_INCOME[3]} монет/сек + 10% кэшбэк на армию + производит Сталь, Нефть, Электронику`
        }
        price={upgradePrice('factory', state.factoryLevel)}
        canUp={canUpgrade('factory', state.factoryLevel)}
        onUp={() => onUpgrade('factory')}
        coins={state.coins}
      />

      <div className="cartoon-panel" style={{ padding: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 32 }}>🚂</span>
          <div style={{ flex: 1 }}>
            <div className="font-display" style={{ fontWeight: 800, fontSize: 17 }}>Железная дорога</div>
            <div style={{ fontSize: 12, color: '#555' }}>
              {state.railway
                ? 'Построена — можно возить товары на продажу'
                : 'Соединяет производство с торговой сетью'}
            </div>
          </div>
        </div>
        {!state.railway && (
          <button
            className="cartoon-btn small gold"
            style={{ marginTop: 8, width: '100%' }}
            onClick={onBuildRailway}
            disabled={state.coins < RAILWAY_PRICE}
          >
            Построить за {RAILWAY_PRICE} <Coin size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
