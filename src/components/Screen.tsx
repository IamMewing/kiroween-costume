// Wake - Screen
// The app locked inside the photo's monitor glass. Rendered at a fixed
// design size and scaled DOWN to fit the glass, so that when the camera
// (the .stage transform) dollies in, the net scale reaches ~1 and the UI
// is crisp and fully interactive. No self-zoom here - the camera does it.

import { getScreenRect } from '../utils/screenHotspot';
import WakeOS, { WakeView, WakeControls } from './WakeOS';

interface ScreenProps {
  vw: number;
  vh: number;
  designW: number;
  designH: number;
  view: WakeView;
  setView: (v: WakeView) => void;
  controls: WakeControls;
}

function Screen({ vw, vh, designW, designH, view, setView, controls }: ScreenProps) {
  const rect = getScreenRect(vw, vh);
  const scale = rect.width / designW;

  return (
    <div
      className="wake-screen"
      style={{
        width: designW,
        height: designH,
        transform: `translate(${rect.left}px, ${rect.top}px) scale(${scale})`,
      }}
    >
      <div className="wake-screen-inner">
        <div className="screen-zoom-scanlines" aria-hidden="true" />
        <div className="screen-zoom-vignette" aria-hidden="true" />
        <div className="screen-zoom-content">
          <WakeOS view={view} setView={setView} controls={controls} />
        </div>
      </div>
    </div>
  );
}

export default Screen;
