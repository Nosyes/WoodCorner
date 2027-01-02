import { DishArt } from '../../../components/ui/DishArt';
import { CategoryTag, Tag } from '../../../components/ui/Tag';
import type { DishCategory, Tier } from '../../../lib/catalog';
import { strings } from '../../../lib/strings';
import type { GachaCard } from '../cards';

const text = strings.gacha;
const BORDERS: Record<Tier, string> = {
  blue: 'border-tier-blue bg-card',
  purple: 'border-tier-purple bg-card',
  gold: 'border-tier-gold bg-card',
  rainbow: 'rr-rainbow-border',
};

export interface GachaDish {
  id: string;
  name: string;
  category: DishCategory;
}

export interface CardActions {
  onPlan: (dish: GachaDish) => void;
  onPropose: (dish: GachaDish) => void;
}

interface CardTileProps extends CardActions {
  card: GachaCard;
  pityThreshold: number;
}

/** RR-05: thẻ món ăn có hai nút, thẻ nguyên liệu thì không. */
export function CardTile({ card, pityThreshold, onPlan, onPropose }: CardTileProps) {
  const { id, name, category, tier, isPity, bonusOf } = card;
  const action =
    'min-h-11 w-full cursor-pointer rounded-full px-2 text-[15px] font-bold active:translate-y-0.5';
  return (
    <li
      className={`flex w-full flex-col items-center gap-1.5 rounded-card border-[5px] p-2.5 text-center ${BORDERS[tier]}`}
    >
      <DishArt name={name} category={category} className="size-24" />
      <span className="font-title text-lg leading-tight font-bold break-words">{name}</span>
      {category ? <CategoryTag category={category} /> : <Tag tone="blue">{text.ingredient}</Tag>}
      {bonusOf !== null && <Tag tone="plain">{text.gift}</Tag>}
      {isPity && <span className="text-sm font-extrabold">{text.pityLabel(pityThreshold)}</span>}
      {category ? (
        <span className="mt-auto grid w-full gap-1.5">
          <button
            type="button"
            className={`${action} bg-kitchen`}
            onClick={() => onPlan({ id, name, category })}
          >
            {text.plan}
          </button>
          <button
            type="button"
            className={`${action} bg-mint`}
            onClick={() => onPropose({ id, name, category })}
          >
            {text.propose}
          </button>
        </span>
      ) : (
        <span className="my-auto text-[15px]">{text.onlyIngredient}</span>
      )}
    </li>
  );
}

/** Lưới thẻ dùng ở tổng kết và ở mục "Hôm nay đã quay". */
export function CardGrid({
  cards,
  ...rest
}: { cards: readonly GachaCard[] } & Omit<CardTileProps, 'card'>) {
  return (
    <ul className="grid w-full grid-cols-[repeat(auto-fit,minmax(136px,178px))] justify-center gap-3">
      {cards.map((card, index) => (
        <CardTile key={index} card={card} {...rest} />
      ))}
    </ul>
  );
}
