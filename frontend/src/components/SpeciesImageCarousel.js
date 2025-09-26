import React, { useEffect, useMemo, useRef, useState } from "react";
import heroImage from "../assets/images/heroImage.png";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default function SpeciesImageCarousel({
  images = [],
  alt = "species image",
  intervalMs = 4000,
}) {
  const normalized = useMemo(() => {
    const arr = Array.isArray(images) ? images : [];
    const rels = arr.map((p) => String(p).trim()).filter(Boolean);
    const sources = rels.length > 0 ? rels : [];
    return sources.length > 0
      ? sources.map((rel) => `${API_BASE_URL}${rel}`)
      : [heroImage];
  }, [images]);

  const [index, setIndex] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    setIndex(0);
  }, [normalized.length]);

  useEffect(() => {
    if (normalized.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % normalized.length);
    }, intervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [normalized.length, intervalMs]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        paddingTop: "56.25%",
        overflow: "hidden",
        borderTopLeftRadius: 6,
        borderTopRightRadius: 6,
      }}
    >
      {normalized.map((src, i) => (
        <img
          key={src + i}
          src={src}
          alt={alt}
          onError={(e) => {
            e.currentTarget.src = heroImage;
          }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "opacity 500ms ease",
            opacity: i === index ? 1 : 0,
          }}
        />
      ))}
      {normalized.length > 1 && (
        <div
          style={{
            position: "absolute",
            bottom: 8,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 6,
          }}
        >
          {normalized.map((_, i) => (
            <span
              key={i}
              onClick={() => setIndex(i)}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background:
                  i === index
                    ? "var(--primary-color)"
                    : "rgba(255,255,255,0.7)",
                boxShadow: "0 0 2px rgba(0,0,0,0.4)",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
