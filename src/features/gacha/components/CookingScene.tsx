import { useRef, type ReactNode, type RefObject } from 'react';
import { strings } from '../../../lib/strings';
import { friendsMarkup, SCENE_VIEW_BOX, sceneMarkup } from '../art/kitchen';
import type { Sound } from '../sound';
import { useCookingLoop, type LiveShow } from '../useCookingLoop';

interface CookingSceneProps {
  live: RefObject<LiveShow>;
  sound: Sound;
  onPhaseEnd: () => void;
  /** Tên màn và các nút nằm trên cảnh bếp. */
  children: ReactNode;
}

/** Cảnh bếp. Hình là chuỗi SVG cố định, useCookingLoop cử động từng phần qua data-layer và id. */
export function CookingScene({ live, sound, onPhaseEnd, children }: CookingSceneProps) {
  const stage = useRef<HTMLDivElement>(null);
  useCookingLoop(stage, live, sound, onPhaseEnd);
  return (
    <div ref={stage} className="rr-stage -mx-4 h-[clamp(240px,46dvh,440px)] sm:rounded-card">
      <svg
        data-layer="scene"
        viewBox={SCENE_VIEW_BOX}
        preserveAspectRatio="xMidYMax slice"
        role="img"
        aria-label={strings.gacha.scene}
        dangerouslySetInnerHTML={{ __html: sceneMarkup }}
      />
      <div data-layer="dim" className="rr-dim" />
      <canvas aria-hidden="true" />
      <svg
        data-layer="friends"
        viewBox={SCENE_VIEW_BOX}
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: friendsMarkup }}
      />
      <div data-layer="double" aria-hidden="true" className="rr-double">
        {strings.gacha.doubleShout}
      </div>
      {children}
    </div>
  );
}
