import { useState } from 'react';
import { Chips } from '../../../components/ui/Chips';
import { TIERS, type Tier } from '../../../lib/catalog';
import { strings } from '../../../lib/strings';
import type { GachaCard } from '../cards';
import { useRollShow } from '../useRollShow';
import { useSound } from '../useSound';
import { RollShow } from './RollShow';

const text = strings.gacha.lab;

type Sample = Pick<GachaCard, 'name' | 'category'>;
const SAMPLES: Record<Tier, [card: Sample, gift: Sample]> = {
  blue: [
    { name: 'Cà rốt', category: null },
    { name: 'Cà chua', category: null },
  ],
  purple: [
    { name: 'Bánh flan', category: 'trang_mieng' },
    { name: 'Bắp xào', category: 'an_vat' },
  ],
  gold: [
    { name: 'Canh chua cá lóc', category: 'canh' },
    { name: 'Thịt kho trứng', category: 'mon_man' },
  ],
  rainbow: [
    { name: 'Phở bò', category: 'special' },
    { name: 'Cơm tấm', category: 'special' },
  ],
};

function sampleCards(tiers: readonly Tier[], double: boolean): GachaCard[] {
  return tiers.flatMap((tier, index) => {
    const position = index * 2 + 1;
    const [first, gift] = SAMPLES[tier];
    const card = { tier, isPity: false, bonusOf: null, id: `${position}`, ...first, position };
    return double && tier !== 'blue'
      ? [card, { ...card, ...gift, position: position + 1, bonusOf: position }]
      : [card];
  });
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
type Option = 'double' | 'slow' | 'broken';

/** Nút thử từng bậc với dữ liệu giả, chỉ có khi chạy local với ?debug=1. */
export default function GachaLab() {
  const audio = useSound();
  const show = useRollShow(audio.sound);
  const [options, setOptions] = useState<Option[]>([]);

  const roll = (tiers: readonly Tier[]) =>
    show.start(async () => {
      if (options.includes('slow')) await wait(6000);
      if (options.includes('broken')) throw new TypeError('Failed to fetch');
      return sampleCards(tiers, options.includes('double'));
    });

  return (
    <main className="mx-auto grid max-w-app gap-4 px-4">
      <RollShow
        show={show}
        audio={audio}
        pityThreshold={20}
        onPlan={() => undefined}
        onPropose={() => undefined}
      >
        <Chips
          label={text.options}
          options={[
            { value: 'double', label: strings.gacha.double },
            { value: 'slow', label: text.slow },
            { value: 'broken', label: text.broken },
          ]}
          selected={options}
          onToggle={(option) =>
            setOptions(
              options.includes(option)
                ? options.filter((other) => other !== option)
                : [...options, option],
            )
          }
        />
        <Chips
          label={text.tiers}
          options={[
            ...TIERS.map((tier) => ({ value: tier, label: strings.tiers[tier] })),
            { value: 'all', label: text.all },
          ]}
          selected={[]}
          onToggle={(choice) =>
            roll(choice === 'all' ? ['gold', 'blue', 'purple', 'rainbow', 'blue'] : [choice])
          }
        />
      </RollShow>
    </main>
  );
}
