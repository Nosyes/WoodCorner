import { CHEF_VIEW_BOX, chefMarkup, type ChefMood } from './art/chef';

export function Chef({ mood = 'smile', className }: { mood?: ChefMood; className?: string }) {
  return (
    <svg
      viewBox={CHEF_VIEW_BOX}
      aria-hidden="true"
      className={className}
      dangerouslySetInnerHTML={{ __html: chefMarkup(mood) }}
    />
  );
}
