import React, { useRef, useCallback, useState } from "react";
import { gsap } from "gsap";

interface GlareHoverProps {
  children: React.ReactNode;
  glareColor?: string;
  glareOpacity?: number;
  glareAngle?: number;
  glareSize?: number;
  transitionDuration?: number;
  playOnce?: boolean;
  className?: string;
}

const GlareHover: React.FC<GlareHoverProps> = ({
  children,
  glareColor = "#ffffff",
  glareOpacity = 0.3,
  glareAngle = -30,
  glareSize = 300,
  transitionDuration = 800,
  playOnce = false,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  const createGlare = useCallback(() => {
    if (!containerRef.current || !glareRef.current) return;

    const container = containerRef.current;
    const glare = glareRef.current;

    // Set up glare element
    glare.style.position = "absolute";
    glare.style.top = "0";
    glare.style.left = "-100%";
    glare.style.width = `${glareSize}px`;
    glare.style.height = "100%";
    glare.style.background = `linear-gradient(${glareAngle}deg, transparent, ${glareColor}, transparent)`;
    glare.style.opacity = glareOpacity.toString();
    glare.style.pointerEvents = "none";
    glare.style.transform = `skewX(${glareAngle}deg)`;
    glare.style.zIndex = "10";

    return { container, glare };
  }, [glareColor, glareOpacity, glareAngle, glareSize]);

  const handleMouseEnter = useCallback(() => {
    if (playOnce && hasPlayed) return;

    const elements = createGlare();
    if (!elements) return;

    const { glare } = elements;

    // Animate glare across the element
    gsap.fromTo(
      glare,
      {
        left: "-100%",
      },
      {
        left: "100%",
        duration: transitionDuration / 1000,
        ease: "power2.out",
        onComplete: () => {
          if (playOnce) {
            setHasPlayed(true);
          }
        },
      },
    );
  }, [createGlare, transitionDuration, playOnce, hasPlayed]);

  const handleMouseLeave = useCallback(() => {
    if (!glareRef.current) return;

    // Reset glare position
    gsap.set(glareRef.current, {
      left: "-100%",
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className={`glare-hover ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
      }}
    >
      <div ref={glareRef} className="glare-element" />
      {children}
    </div>
  );
};

export default GlareHover;
