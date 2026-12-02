import React from 'react';
import { Composition } from 'remotion';
import { ShowcaseScene } from './ShowcaseScene';
import {
  ARMY81_FPS,
  ARMY81_TOTAL_FRAMES,
  RicksClipsArmy81,
} from '../videos/ricks-clips-army81/RicksClipsArmy81';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Showcase"
        component={ShowcaseScene}
        durationInFrames={150}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="RicksClipsArmy81"
        component={RicksClipsArmy81}
        durationInFrames={ARMY81_TOTAL_FRAMES}
        fps={ARMY81_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
