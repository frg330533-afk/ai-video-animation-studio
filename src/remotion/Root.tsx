import React from 'react';
import { Composition } from 'remotion';
import { ShowcaseScene } from './ShowcaseScene';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Showcase"
      component={ShowcaseScene}
      durationInFrames={150}
      fps={30}
      width={1280}
      height={720}
    />
  );
};
