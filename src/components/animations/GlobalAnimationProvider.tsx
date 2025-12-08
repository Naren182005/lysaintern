import React, { createContext, useContext, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";
import { CustomEase } from "gsap/CustomEase";

// Register plugins
gsap.registerPlugin(ScrollTrigger, TextPlugin, CustomEase);

interface AnimationContextType {
  animateIn: (element: Element, options?: any) => void;
  animateOut: (element: Element, options?: any) => void;
  animateOnScroll: (element: Element, options?: any) => void;
  animateText: (element: Element, text: string, options?: any) => void;
  createHoverEffect: (element: Element, options?: any) => void;
}

const AnimationContext = createContext<AnimationContextType | null>(null);

export const useAnimation = () => {
  const context = useContext(AnimationContext);
  if (!context) {
    throw new Error("useAnimation must be used within AnimationProvider");
  }
  return context;
};

interface GlobalAnimationProviderProps {
  children: React.ReactNode;
}

export const GlobalAnimationProvider: React.FC<
  GlobalAnimationProviderProps
> = ({ children }) => {
  const masterTimeline = useRef<gsap.core.Timeline>();

  useEffect(() => {
    // Create master timeline
    masterTimeline.current = gsap.timeline();

    // Global animation settings
    gsap.defaults({
      duration: 0.6,
      ease: "power2.out",
    });

    // Custom eases
    CustomEase.create("smooth", "0.25, 0.46, 0.45, 0.94");
    CustomEase.create("bounce", "0.68, -0.55, 0.265, 1.55");
    CustomEase.create("elastic", "0.175, 0.885, 0.32, 1.275");

    // Global scroll animations
    gsap.utils.toArray(".animate-on-scroll").forEach((element: any) => {
      gsap.fromTo(
        element,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: element,
            start: "top 85%",
            end: "bottom 15%",
            toggleActions: "play none none reverse",
          },
        },
      );
    });

    // Global hover effects - NO SCALE
    gsap.utils.toArray(".hover-lift").forEach((element: any) => {
      element.addEventListener("mouseenter", () => {
        gsap.to(element, {
          y: -5,
          boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
          brightness: 1.1,
          duration: 0.3,
          ease: "power2.out",
        });
      });

      element.addEventListener("mouseleave", () => {
        gsap.to(element, {
          y: 0,
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          brightness: 1,
          duration: 0.3,
          ease: "power2.out",
        });
      });
    });

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  const animateIn = (element: Element, options = {}) => {
    gsap.fromTo(
      element,
      { opacity: 0, y: 30, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        ease: "back.out(1.7)",
        ...options,
      },
    );
  };

  const animateOut = (element: Element, options = {}) => {
    gsap.to(element, {
      opacity: 0,
      y: -30,
      scale: 1.05,
      duration: 0.4,
      ease: "power2.in",
      ...options,
    });
  };

  const animateOnScroll = (element: Element, options = {}) => {
    gsap.fromTo(
      element,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: element,
          start: "top 85%",
          toggleActions: "play none none reverse",
          ...options,
        },
      },
    );
  };

  const animateText = (element: Element, text: string, options = {}) => {
    gsap.to(element, {
      duration: 2,
      text: text,
      ease: "none",
      ...options,
    });
  };

  const createHoverEffect = (element: Element, options = {}) => {
    const defaultOptions = {
      y: -3,
      boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
      brightness: 1.1,
      duration: 0.3,
      ease: "power2.out",
    };

    const hoverOptions = { ...defaultOptions, ...options };

    element.addEventListener("mouseenter", () => {
      gsap.to(element, hoverOptions);
    });

    element.addEventListener("mouseleave", () => {
      gsap.to(element, {
        y: 0,
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        brightness: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    });
  };

  const contextValue: AnimationContextType = {
    animateIn,
    animateOut,
    animateOnScroll,
    animateText,
    createHoverEffect,
  };

  return (
    <AnimationContext.Provider value={contextValue}>
      {children}
    </AnimationContext.Provider>
  );
};

export default GlobalAnimationProvider;
