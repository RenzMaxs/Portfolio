// Adapted from Dillion Verma’s Marquee in the 21st registry.
// https://21st.dev/@dillionverma/components/marquee
import { Fragment } from "react";

export default function InterestMarquee({ interests }) {
  return (
    <div className="marquee-track" data-loop="">
      {[false, true].map(duplicate => (
        <div key={String(duplicate)} className="marquee-set" aria-hidden={duplicate || undefined}>
          {interests.map(({ label, opensGallery }) => (
            <Fragment key={label}>
              {opensGallery ? (
                <button type="button" data-photo-gallery="" aria-controls="photo-gallery"
                  aria-haspopup="dialog" tabIndex={duplicate ? -1 : 0}>{label}</button>
              ) : <span>{label}</span>}
              <i aria-hidden="true">✳</i>
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
