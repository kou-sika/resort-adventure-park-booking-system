import { useState } from "react";

// A picture that does not break the page when a file is missing:
// it tries each source in turn, and shows the alt text on a green block if none of them load.
export default function Photo({ src, alt, className = "" }) {
  const sources = (Array.isArray(src) ? src : [src]).filter(Boolean);
  const [tried, setTried] = useState(0);
  const current = sources[tried];

  return (
    <div className={`photo ${className}`}>
      {current ? (
        <img key={current} src={current} alt={alt} loading="lazy" onError={() => setTried((n) => n + 1)} />
      ) : (
        <span>{alt}</span>
      )}
    </div>
  );
}
