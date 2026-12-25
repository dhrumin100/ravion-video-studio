import React from 'react';
import {Composition, Still} from 'remotion';
import {VIDEOS} from './registry';
import {FPS, H, W} from './engine/theme';
import {TAIL, Video} from './engine/Video';
import {Cover} from './Cover';
import COVERS from './covers.json';
import {SantaFilm, filmDuration} from './film/SantaFilm';
import SANTA from './film/santa.json';
import {Santa2, film2Duration} from './film/Santa2';
import SANTA2 from './film/santa2.json';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="santa" component={SantaFilm as any} durationInFrames={Math.ceil(filmDuration(SANTA as any) * FPS)} fps={FPS} width={W} height={H} defaultProps={{spec: SANTA}} />
    <Composition id="santa2" component={Santa2 as any} durationInFrames={Math.ceil(film2Duration(SANTA2 as any) * FPS)} fps={FPS} width={W} height={H} defaultProps={{spec: SANTA2}} />
    {VIDEOS.map((v) => (
      <Composition
        key={v.id}
        id={v.id}
        component={Video as any}
        durationInFrames={Math.ceil((v.duration + (v.spec.beats[v.spec.beats.length - 1]?.type === 'brand' ? 2.8 : TAIL)) * FPS)}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{id: v.id, spec: v.spec, words: v.words, audio: v.audio, music: true}}
      />
    ))}
    {VIDEOS.filter((v) => (COVERS as any)[v.id]).map((v) => (
      <Still key={`cover-${v.id}`} id={`cover-${v.id}`} component={Cover as any} width={W} height={H} defaultProps={{id: v.id, spec: v.spec, cover: (COVERS as any)[v.id]}} />
    ))}
  </>
);
