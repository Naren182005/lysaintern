import React, { useRef } from "react";
import { gsap, useGSAP } from "@/utils/gsapAnimations";

interface AnimatedNavigationProps {
  children: React.ReactNode;
  className?: string;
  animateOnMount?: boolean;
  staggerDelay?: number;
}

const AnimatedNavigation: React.FC<AnimatedNavigationProps> = ({
  children,
  className = "",
  animateOnMount = true,
  staggerDelay = 0.1,
}) => {
  const navRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!navRef.current || !animateOnMount) return;

      // Navigation entrance animation
      gsap.fromTo(
        navRef.current,
        { opacity: 0, y: -20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
        },
      );

      // Animate navigation items
      const navItems = navRef.current.querySelectorAll(".nav-item");
      if (navItems.length > 0) {
        gsap.fromTo(
          navItems,
          { opacity: 0, y: -10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: staggerDelay,
            ease: "power2.out",
            delay: 0.2,
          },
        );
      }

      // Add hover effects to navigation items - NO SCALE
      navItems.forEach((item) => {
        const handleMouseEnter = () => {
          gsap.to(item, {
            y: -2,
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.12)",
            brightness: 1.1,
            duration: 0.3,
            ease: "power2.out",
          });
        };

        const handleMouseLeave = () => {
          gsap.to(item, {
            y: 0,
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
            brightness: 1,
            duration: 0.3,
            ease: "power2.out",
          });
        };

        item.addEventListener("mouseenter", handleMouseEnter);
        item.addEventListener("mouseleave", handleMouseLeave);

        // Cleanup
        return () => {
          item.removeEventListener("mouseenter", handleMouseEnter);
          item.removeEventListener("mouseleave", handleMouseLeave);
        };
      });

      // Add click animation to navigation items
      navItems.forEach((item) => {
        const handleClick = () => {
          gsap.to(item, {
            scale: 0.95,
            duration: 0.1,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
          });
        };

        item.addEventListener("click", handleClick);

        return () => {
          item.removeEventListener("click", handleClick);
        };
      });
    },
    { scope: navRef },
  );

  return (
    <nav
      ref={navRef}
      className={`animated-navigation ${className}`}
      style={{ opacity: animateOnMount ? 0 : 1 }}
    >
      {children}
    </nav>
  );
};

export default AnimatedNavigation;
