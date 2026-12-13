import { useCallback, useSyncExternalStore } from "react";
import MusicPlayer from "./MusicPlayer";
import PortraitLanyard from "./PortraitLanyard";
import ElasticSlider from "./react-bits/ElasticSlider";
import { mount } from "./island";

function VolumeControl({ audio }) {
  const subscribeVolume = useCallback(notify => {
    audio.addEventListener("volumechange", notify);
    return () => audio.removeEventListener("volumechange", notify);
  }, [audio]);
  const volume = useSyncExternalStore(subscribeVolume, () =>
    audio.muted ? 0 : Math.round(audio.volume * 100),
  );
  return (
    <>
      <div className="volume-heading">
        Music volume <output aria-hidden="true">{volume}%</output>
        <button className="mute-toggle" type="button" onClick={() => {
          if (!audio.volume) audio.volume = .38;
          audio.muted = volume > 0;
        }}>{volume ? "Mute" : "Unmute"}</button>
      </div>
      <ElasticSlider
        ariaLabel="Music volume"
        value={volume}
        onChange={(n) => {
          audio.volume = n / 100;
          if (n > 0) audio.muted = false;
        }}
        isStepped
        stepSize={1}
        thumb
        restOpacity={1}
        maxStretch={16}
        valuePosition="none"
        formatValue={(n) => n + "%"}
        rangeColor="var(--action)"
        style={{ "--elastic-slider-hit": "44px" }}
      />
    </>
  );
}

function PortfolioPlayer() {
  const audio = document.getElementById("music");
  return <MusicPlayer audio={audio} volumeControl={<VolumeControl audio={audio} />} />;
}

mount("volume-control", <PortfolioPlayer />);
const flipped = document.querySelector("#lanyard .pass").getAttribute("aria-pressed") === "true";
mount("lanyard", <PortraitLanyard initialFlip={flipped} />);

// Startup defers compact screens until interaction or idle time after load.
require("./Sections");
