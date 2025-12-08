import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";

interface MorphingBorderProps {
  children: React.ReactNode;
  borderColor?: string;
  borderWidth?: number;
  animationSpeed?: number;
  morphType?: "wave" | "pulse" | "rotate" | "glow";
  className?: string;
}

const MorphingBorder: React.FC<MorphingBorderProps> = ({
  children,
  borderColor = "#3b82f6",
  borderWidth = 2,
  animationSpeed = 2,
  morphType = "wave",
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const borderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !borderRef.current) return;

    const border = borderRef.current;

    switch (morphType) {
      case "wave":
        gsap.to(border, {
          borderRadius: "20px 50px 30px 40px",
          duration: animationSpeed,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        break;

      case "pulse":
        gsap.to(border, {
          borderWidth: `${borderWidth * 2}px`,
          opacity: 0.5,
          duration: animationSpeed,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        break;

      case "rotate":
        gsap.to(border, {
          rotation: 360,
          duration: animationSpeed * 2,
          repeat: -1,
          ease: "none",
        });
        break;

      case "glow":
        gsap.to(border, {
          boxShadow: `0 0 20px ${borderColor}, inset 0 0 20px ${borderColor}`,
          duration: animationSpeed,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        break;
    }
  }, [borderColor, borderWidth, animationSpeed, morphType]);

  return (
    <div
      ref={containerRef}
      className={`morphing-border ${className}`}
      style={{ position: "relative" }}
    >
      <div
        ref={borderRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          border: `${borderWidth}px solid ${borderColor}`,
          borderRadius: "12px",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      <div style={{ position: "relative", zIndex: 2 }}>{children}</div>
    </div>
  );
};

export default MorphingBorder;
