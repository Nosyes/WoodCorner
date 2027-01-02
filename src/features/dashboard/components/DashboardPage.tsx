import { useState } from 'react';
import { Link } from 'react-router';
import { Card } from '../../../components/ui/Card';
import { Chips } from '../../../components/ui/Chips';
import { DishArt } from '../../../components/ui/DishArt';
import { ErrorState, LoadingState } from '../../../components/ui/states';
import type { Tier } from '../../../lib/catalog';
import { shortDate, today } from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { useDashboard, type UsedDish } from '../api/dashboardApi';
import { periodRange, PERIODS, type Period } from '../periods';
import { CountBars } from './CountBars';

const text = strings.dashboard;
const TIER_FILLS: Record<Tier, string> = {
  blue: 'var(--color-tier-blue)',
  purple: 'var(--color-tier-purple)',
  gold: 'var(--color-tier-gold)',
  rainbow: 'rainbow',
};
const isEmpty = (rows: { count: number }[]) => rows.every((row) => row.count === 0);

export function DashboardPage() {
  const [period, setPeriod] = useState<Period>('week');
  const range = periodRange(period, today());
  const dashboard = useDashboard(range);

  return (
    <div className="grid gap-3">
      <h1 className="text-3xl">{strings.nav.dashboard}</h1>
      <Chips
        label={text.period}
        options={PERIODS.map((value) => ({ value, label: text.periods[value] }))}
        selected={[period]}
        onToggle={setPeriod}
      />
      <p>
        {shortDate(range.from)}
        {range.to !== range.from && ` – ${shortDate(range.to)}`}
      </p>
      {dashboard.data ? (
        <Numbers data={dashboard.data} />
      ) : dashboard.isError ? (
        <ErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} />
      ) : (
        <LoadingState rows={4} />
      )}
    </div>
  );
}

function Numbers({ data }: { data: NonNullable<ReturnType<typeof useDashboard>['data']> }) {
  return (
    <>
      <Card>
        <h2 className="mb-2 text-xl">{text.byCategory}</h2>
        {isEmpty(data.by_category) ? (
          <p>{text.noMenus}</p>
        ) : (
          <CountBars
            label={text.byCategory}
            rows={data.by_category.map(({ category, count }) => ({
              label: strings.categories[category],
              count,
              color: 'var(--color-pink)',
            }))}
          />
        )}
      </Card>
      <DishRanking title={text.top} dishes={data.top} empty={text.noMenus} />
      <DishRanking title={text.bottom} dishes={data.bottom} empty={strings.dishes.emptyTitle} />
      <Card>
        <h2 className="mb-2 text-xl">{text.perUser}</h2>
        <table className="w-full text-left">
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{text.person}</span>
              </th>
              <th scope="col" className="pb-1 text-right text-sm">
                {text.dishesAdded}
              </th>
              <th scope="col" className="pb-1 text-right text-sm">
                {text.proposalsSent}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.per_user.map((person) => (
              <tr key={person.id} className="border-t border-kitchen">
                <th scope="row" className="py-2 font-bold break-words">
                  {person.name}
                </th>
                <td className="text-right font-title text-xl font-bold">{person.dishes}</td>
                <td className="text-right font-title text-xl font-bold">{person.proposals}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card>
        <h2 className="mb-2 text-xl">{text.gacha}</h2>
        {isEmpty(data.gacha) ? (
          <p>{text.noRolls}</p>
        ) : (
          <CountBars
            label={text.gacha}
            rows={data.gacha.map(({ tier, count }) => ({
              label: strings.tiers[tier],
              count,
              color: TIER_FILLS[tier],
            }))}
          />
        )}
      </Card>
    </>
  );
}

function DishRanking({
  title,
  dishes,
  empty,
}: {
  title: string;
  dishes: UsedDish[];
  empty: string;
}) {
  return (
    <Card aria-label={title}>
      <h2 className="mb-1 text-xl">{title}</h2>
      {dishes.length === 0 && <p>{empty}</p>}
      <ol>
        {dishes.map((dish) => (
          <li key={dish.id} className="border-t border-kitchen first:border-t-0">
            <Link to={`/mon-an/${dish.id}`} className="flex min-h-11 items-center gap-3 py-1">
              <DishArt name={dish.name} category={dish.category} className="size-9" />
              <span className="min-w-0 flex-1 break-words">{dish.name}</span>
              <span className="font-bold whitespace-nowrap">{text.times(dish.count)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}
