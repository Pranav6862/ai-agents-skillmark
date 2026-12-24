import { useEffect, useRef, useState } from "react";

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  stepDelay?: number;
}

export default function BlurText({
  text,
  className = "",
  delay = 0,
  stepDelay = 45,
}: BlurTextProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.split(" ");

  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          style={{
            display: "inline-block",
            filter: visible ? "blur(0px)" : "blur(10px)",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0px)" : "translateY(10px)",
            transition: `filter 0.55s cubic-bezier(0.22,1,0.36,1) ${delay + idx * stepDelay}ms, opacity 0.55s cubic-bezier(0.22,1,0.36,1) ${delay + idx * stepDelay}ms, transform 0.55s cubic-bezier(0.22,1,0.36,1) ${delay + idx * stepDelay}ms`,
            marginRight: idx < words.length - 1 ? "0.28em" : 0,
          }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
