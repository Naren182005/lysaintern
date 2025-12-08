import React, { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: React.ReactNode;
  baseOpacity?: number;
  enableBlur?: boolean;
  baseRotation?: number;
  blurStrength?: number;
  className?: string;
  triggerStart?: string;
  triggerEnd?: string;
  duration?: number;
}

const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  baseOpacity = 0,
  enableBlur = true,
  baseRotation = 5,
  blurStrength = 10,
  className = "",
  triggerStart = "top 80%",
  triggerEnd = "bottom 20%",
  duration = 1,
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;

    // Set initial state
    gsap.set(element, {
      opacity: baseOpacity,
      rotation: baseRotation,
      filter: enableBlur ? `blur(${blurStrength}px)` : "none",
      y: 50,
    });

    // Create scroll trigger animation
    const scrollTrigger = ScrollTrigger.create({
      trigger: element,
      start: triggerStart,
      end: triggerEnd,
      onEnter: () => {
        setIsVisible(true);
        gsap.to(element, {
          opacity: 1,
          rotation: 0,
          filter: "blur(0px)",
          y: 0,
          duration: duration,
          ease: "power2.out",
        });
      },
      onLeave: () => {
        setIsVisible(false);
        gsap.to(element, {
          opacity: baseOpacity,
          rotation: -baseRotation,
          filter: enableBlur ? `blur(${blurStrength}px)` : "none",
          y: -50,
          duration: duration * 0.5,
          ease: "power2.in",
        });
      },
      onEnterBack: () => {
        setIsVisible(true);
        gsap.to(element, {
          opacity: 1,
          rotation: 0,
          filter: "blur(0px)",
          y: 0,
          duration: duration,
          ease: "power2.out",
        });
      },
      onLeaveBack: () => {
        setIsVisible(false);
        gsap.to(element, {
          opacity: baseOpacity,
          rotation: baseRotation,
          filter: enableBlur ? `blur(${blurStrength}px)` : "none",
          y: 50,
          duration: duration * 0.5,
          ease: "power2.in",
        });
      },
    });

    return () => {
      scrollTrigger.kill();
    };
  }, [
    baseOpacity,
    enableBlur,
    baseRotation,
    blurStrength,
    triggerStart,
    triggerEnd,
    duration,
  ]);

  return (
    <div
      ref={elementRef}
      className={`scroll-reveal ${className}`}
      style={{
        opacity: baseOpacity,
        transform: `rotate(${baseRotation}deg) translateY(50px)`,
        filter: enableBlur ? `blur(${blurStrength}px)` : "none",
      }}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;
