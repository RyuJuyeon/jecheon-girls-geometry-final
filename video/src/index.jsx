import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Trailer, TRAILER_FRAMES} from './Trailer.jsx';
import {MakingOf, MAKING_FRAMES} from './MakingOf.jsx';
const Root = () => (
  <>
    <Composition id="Trailer" component={Trailer} durationInFrames={TRAILER_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="MakingOf" component={MakingOf} durationInFrames={MAKING_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(Root);
