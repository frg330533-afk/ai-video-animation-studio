import React from 'react';
import { Composition } from 'remotion';
import { ShowcaseScene } from './ShowcaseScene';
import {
  ARMY81_FPS,
  ARMY81_TOTAL_FRAMES,
  RicksClipsArmy81,
} from '../videos/ricks-clips-army81/RicksClipsArmy81';
import { RicksClipsThumbnail } from '../videos/ricks-clips-army81/components/Thumbnail';
import {
  BACH_DANG_FPS,
  BACH_DANG_TOTAL_FRAMES,
  BachDang1288,
} from '../videos/bach-dang-1288/BachDang1288';
import { BachDangThumbnail } from '../videos/bach-dang-1288/components/BachDangThumbnail';
import '../videos/ricks-clips-army81/styles.css';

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
      <Composition
        id="Army81Thumb16x9"
        component={RicksClipsThumbnail}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          variant: '16x9',
          headlineTop: 'ĐI 80 NGƯỜI',
          headlineHighlight: 'VỀ 81?!',
          badgeText: 'LỊCH SỬ CÓ THẬT · 1866',
          lighting: 'golden',
          heroRole: 'commander',
          heroExpression: 'shocked',
          heroProp: 'clipboard',
          sidekickRole: 'austrian',
          sidekickExpression: 'awkward',
          sidekickProp: 'wave',
          pointerLabel: '+1 AI ĐÂY?!',
        }}
      />
      <Composition
        id="Army81Thumb9x16"
        component={RicksClipsThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          variant: '9x16',
          headlineTop: 'ĐI 80 NGƯỜI',
          headlineHighlight: 'VỀ 81?!',
          badgeText: 'LỊCH SỬ CÓ THẬT · 1866',
          lighting: 'golden',
          heroRole: 'commander',
          heroExpression: 'shocked',
          heroProp: 'clipboard',
          sidekickRole: 'austrian',
          sidekickExpression: 'awkward',
          sidekickProp: 'wave',
          pointerLabel: '+1 AI ĐÂY?!',
        }}
      />
      <Composition
        id="BachDang1288"
        component={BachDang1288}
        durationInFrames={BACH_DANG_TOTAL_FRAMES}
        fps={BACH_DANG_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="BachDangThumb16x9"
        component={BachDangThumbnail}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{ variant: '16x9' }}
      />
      <Composition
        id="BachDangThumb9x16"
        component={BachDangThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ variant: '9x16' }}
      />
    </>
  );
};
