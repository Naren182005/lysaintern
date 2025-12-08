import React, { useRef, useCallback } from "react";
import { gsap } from "gsap";

interface EnhancedHoverProps {
  children: React.ReactNode;
  effect?:
    | "lift"
    | "tilt"
    | "glow"
    | "scale"
    | "rotate"
    | "bounce"
    | "magnetic"
    | "ripple";
  intensity?: number;
  className?: string;
  glowColor?: string;
}

const EnhancedHover: React.FC<EnhancedHoverProps> = ({
  children,
  effect = "lift",
  intensity = 1,
  className = "",
  glowColor = "#3b82f6",
}) => {
  const elementRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent) => {
      if (!elementRef.current) return;

      const element = elementRef.current;
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const mouseX = e.clientX;
      const mouseY = e.clientY;

      switch (effect) {
        case "lift":
          gsap.to(element, {
            y: -10 * intensity,
            boxShadow: `0 ${20 * intensity}px ${40 * intensity}px rgba(0,0,0,0.15)`,
            filter: `brightness(${1 + 0.1 * intensity})`,
            duration: 0.3,
            ease: "power2.out",
          });
          break;

        case "tilt":
          const tiltX = ((mouseY - centerY) / rect.height) * 15 * intensity;
          const tiltY = ((centerX - mouseX) / rect.width) * 15 * intensity;
          gsap.to(element, {
            rotationX: tiltX,
            rotationY: tiltY,
            filter: `brightness(${1 + 0.1 * intensity})`,
            transformPerspective: 1000,
            duration: 0.3,
            ease: "power2.out",
          });
          break;

        case "glow":
          gsap.to(element, {
            boxShadow: `0 0 ${30 * intensity}px ${glowColor}80, 0 0 ${60 * intensity}px ${glowColor}40`,
            filter: `brightness(${1 + 0.1 * intensity})`,
            duration: 0.3,
            ease: "power2.out",
          });
          break;

        case "scale":
          gsap.to(element, {
            y: -8 * intensity,
            boxShadow: `0 ${15 * intensity}px ${30 * intensity}px rgba(0,0,0,0.2)`,
            filter: `brightness(${1 + 0.15 * intensity})`,
            duration: 0.3,
            ease: "back.out(1.7)",
          });
          break;

        case "rotate":
          gsap.to(element, {
            rotation: 5 * intensity,
            filter: `brightness(${1 + 0.1 * intensity})`,
            duration: 0.3,
            ease: "power2.out",
          });
          break;

        case "bounce":
          gsap.to(element, {
            y: -15 * intensity,
            duration: 0.2,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
          });
          break;

        case "magnetic":
          const magnetX = (mouseX - centerX) * 0.1 * intensity;
          const magnetY = (mouseY - centerY) * 0.1 * intensity;
          gsap.to(element, {
            x: magnetX,
            y: magnetY,
            filter: `brightness(${1 + 0.1 * intensity})`,
            duration: 0.3,
            ease: "power2.out",
          });
          break;

        case "ripple":
          // Create ripple effect
          const ripple = document.createElement("div");
          ripple.style.position = "absolute";
          ripple.style.borderRadius = "50%";
          ripple.style.background = `${glowColor}40`;
          ripple.style.transform = "scale(0)";
          ripple.style.animation = "ripple 0.6s linear";
          ripple.style.left = `${mouseX - rect.left}px`;
          ripple.style.top = `${mouseY - rect.top}px`;
          ripple.style.width = "20px";
          ripple.style.height = "20px";
          ripple.style.marginLeft = "-10px";
          ripple.style.marginTop = "-10px";
          ripple.style.pointerEvents = "none";

          element.appendChild(ripple);
          setTimeout(() => {
            if (ripple.parentNode) {
              ripple.parentNode.removeChild(ripple);
            }
          }, 600);

          gsap.to(element, {
            filter: `brightness(${1 + 0.1 * intensity})`,
            duration: 0.3,
            ease: "power2.out",
          });
          break;
      }
    },
    [effect, intensity, glowColor],
  );

  const handleMouseLeave = useCallback(() => {
    if (!elementRef.current) return;

    gsap.to(elementRef.current, {
      x: 0,
      y: 0,
      rotation: 0,
      rotationX: 0,
      rotationY: 0,
      boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
      filter: "brightness(1)",
      duration: 0.3,
      ease: "power2.out",
    });
  }, []);

  return (
    <div
      ref={elementRef}
      className={`enhanced-hover ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        cursor: "pointer",
        transformStyle: "preserve-3d",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};

export default EnhancedHover;
