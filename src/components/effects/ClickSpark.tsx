import React, { useRef, useCallback } from "react";
import { gsap } from "gsap";

interface ClickSparkProps {
  children: React.ReactNode;
  sparkColor?: string;
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  duration?: number;
  className?: string;
}

const ClickSpark: React.FC<ClickSparkProps> = ({
  children,
  sparkColor = "#fff",
  sparkSize = 10,
  sparkRadius = 15,
  sparkCount = 8,
  duration = 400,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const createSpark = useCallback(
    (x: number, y: number) => {
      if (!containerRef.current) return;

      const sparks: HTMLDivElement[] = [];

      for (let i = 0; i < sparkCount; i++) {
        const spark = document.createElement("div");
        spark.style.position = "absolute";
        spark.style.width = `${sparkSize}px`;
        spark.style.height = `${sparkSize}px`;
        spark.style.backgroundColor = sparkColor;
        spark.style.borderRadius = "50%";
        spark.style.pointerEvents = "none";
        spark.style.zIndex = "9999";
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        spark.style.transform = "translate(-50%, -50%)";

        containerRef.current.appendChild(spark);
        sparks.push(spark);

        // Calculate random direction
        const angle = (i / sparkCount) * Math.PI * 2;
        const distance = sparkRadius + Math.random() * sparkRadius;
        const endX = x + Math.cos(angle) * distance;
        const endY = y + Math.sin(angle) * distance;

        // Animate spark
        gsap.fromTo(
          spark,
          {
            scale: 0,
            opacity: 1,
          },
          {
            x: endX - x,
            y: endY - y,
            scale: 1,
            opacity: 0,
            duration: duration / 1000,
            ease: "power2.out",
            onComplete: () => {
              if (spark.parentNode) {
                spark.parentNode.removeChild(spark);
              }
            },
          },
        );
      }
    },
    [sparkColor, sparkSize, sparkRadius, sparkCount, duration],
  );

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      createSpark(x, y);
    },
    [createSpark],
  );

  return (
    <div
      ref={containerRef}
      className={`click-spark ${className}`}
      onClick={handleClick}
      style={{ position: "relative", cursor: "pointer" }}
    >
      {children}
    </div>
  );
};

export default ClickSpark;
