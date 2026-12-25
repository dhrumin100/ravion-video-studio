// One Ravion Lab video: grid page + frame + beats + chapter tab + wipes + voice, music and effects.
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BEATS} from './beats';
import {resolve} from './timeline';
import {BorderFrame, ChapterTab, GridPage, HatchWipe} from './ui';

export const TAIL = 1.5; // seconds after the voice ends

export const Video: React.FC<{id: string; spec: any; words: any; audio: string; music?: boolean}> = ({id, spec, words, audio, music = true}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const total = durationInFrames / fps;
  const {beats, sfx} = useMemo(() => resolve(JSON.parse(JSON.stringify(spec)), words, total), [spec, words, total]);

  // current chapter + when it started
  let tag: string | undefined;
  let tagStart = 0;
  for (const b of beats) {
    if (b.start > t + 0.3) break;
    if (b.tag !== tag) {
      tag = b.tag;
      tagStart = b.start;
    }
  }
  const wipes = beats.filter((b) => b.tagChanged).map((b) => b.start);

  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <GridPage t={t} />
      {beats.map((b, k) => {
        const R = BEATS[b.type] || BEATS.headline;
        const from = Math.round(b.start * fps);
        const to = Math.round(b.end * fps);
        if (to <= from) return null;
        return (
          <Sequence key={k} from={from} durationInFrames={to - from} layout="none" name={`${k} ${b.type}`}>
            <BeatHost R={R} b={b} id={id} dur={b.end - b.start} />
          </Sequence>
        );
      })}
      <ChapterTab tag={tag} tagStart={tagStart} t={t} progress={t / total} />
      {wipes.map((w, k) => (
        <HatchWipe key={k} t={t} at={w} />
      ))}
      <BorderFrame />
      <Audio src={staticFile(audio)} volume={1} />
      {music && (
        <Audio
          src={staticFile(spec.music ?? 'sfx/music.wav')}
          volume={(f) => interpolate(f / fps, [0, 0.6, total - 1.6, total], [0, 0.32, 0.32, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      )}
      {sfx.map((s, k) => (
        <Sequence key={`s${k}`} from={Math.max(0, Math.round(s.t * fps))} durationInFrames={Math.round(2.5 * fps)} layout="none">
          <Audio src={staticFile(`sfx/${s.kind}.wav`)} volume={s.vol ?? 0.4} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const BeatHost: React.FC<{R: React.FC<any>; b: any; id: string; dur: number}> = ({R, b, id, dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <R b={b} t={frame / fps} dur={dur} id={id} />;
};
