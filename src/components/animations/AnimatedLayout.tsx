import React, { useRef, useEffect } from "react";
import {
  gsap,
  useGSAP,
  animateElement,
  pageTransition,
} from "@/utils/gsapAnimations";

interface AnimatedLayoutProps {
  children: React.ReactNode;
  className?: string;
  animation?:
    | "fadeIn"
    | "slideInLeft"
    | "slideInRight"
    | "bounceIn"
    | "fadeInScale";
  delay?: number;
}

const AnimatedLayout: React.FC<AnimatedLayoutProps> = ({
  children,
  className = "",
  animation = "fadeIn",
  delay = 0,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (containerRef.current) {
        // Page enter animation
        pageTransition.enter(containerRef.current);

        // Animate child elements with stagger
        const childElements = containerRef.current.children;
        if (childElements.length > 0) {
          gsap.fromTo(
            childElements,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.1,
              delay: delay + 0.3,
              ease: "power2.out",
            },
          );
        }
      }
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      className={`animated-layout ${className}`}
      style={{ opacity: 0 }}
    >
      {children}
    </div>
  );
};

export default AnimatedLayout;
