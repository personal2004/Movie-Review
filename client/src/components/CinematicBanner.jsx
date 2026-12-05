import { useState } from 'react';

const VIDEO_URL = 'https://videos.pexels.com/video-files/856196/856196-sd_640_360_25fps.mp4';
const POSTER_URL = 'https://images.pexels.com/videos/856196/free-video-856196.jpg?auto=compress&cs=tinysrgb&w=1920';

export default function CinematicBanner({ onSurprise }) {
  const [videoUnavailable, setVideoUnavailable] = useState(false);

  return (
    <section className="featured-banner" aria-labelledby="featured-title">
      {!videoUnavailable && (
        <video
          className="featured-banner__video"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={POSTER_URL}
          aria-hidden="true"
          onError={() => setVideoUnavailable(true)}
        >
          <source src={VIDEO_URL} type="video/mp4" />
        </video>
      )}
      <div className="featured-banner__shade" />
      <div className="featured-banner__content">
        <h2 id="featured-title">Still undecided?</h2>
        <p className="featured-banner__copy">
          We’ll pick a mood at random and show you what turns up. Worst case, you save something for later.
        </p>
        <button type="button" className="btn btn--lg" onClick={onSurprise}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
          </svg>
          Surprise me
        </button>
      </div>
      <span className="featured-banner__credit">Video from Pexels</span>
    </section>
  );
}
