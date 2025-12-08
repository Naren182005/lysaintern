import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { CustomEase } from "gsap/CustomEase";
import { CustomBounce } from "gsap/CustomBounce";
import { CustomWiggle } from "gsap/CustomWiggle";
import { RoughEase, ExpoScaleEase, SlowMo } from "gsap/EasePack";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { Physics2DPlugin } from "gsap/Physics2DPlugin";
import { PhysicsPropsPlugin } from "gsap/PhysicsPropsPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";
import { TextPlugin } from "gsap/TextPlugin";

// Register all GSAP plugins
gsap.registerPlugin(
  useGSAP,
  Draggable,
  Flip,
  Physics2DPlugin,
  PhysicsPropsPlugin,
  ScrambleTextPlugin,
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  TextPlugin,
  RoughEase,
  ExpoScaleEase,
  SlowMo,
  CustomEase,
  CustomBounce,
  CustomWiggle,
);

// Custom eases for beautiful animations
export const customEases = {
  smooth: "power2.inOut",
  bounce: "back.out(1.7)",
  elastic: "elastic.out(1, 0.3)",
  expo: "expo.out",
  custom: CustomEase.create("custom", "M0,0 C0.25,0.46 0.45,0.94 1,1"),
};

// Animation presets
export const animationPresets = {
  // Fade animations
  fadeIn: {
    from: { opacity: 0, y: 30 },
    to: { opacity: 1, y: 0, duration: 0.8, ease: customEases.smooth },
  },

  fadeInUp: {
    from: { opacity: 0, y: 50 },
    to: { opacity: 1, y: 0, duration: 1, ease: customEases.bounce },
  },

  fadeInScale: {
    from: { opacity: 0, scale: 0.8 },
    to: { opacity: 1, scale: 1, duration: 0.6, ease: customEases.elastic },
  },

  // Slide animations
  slideInLeft: {
    from: { x: -100, opacity: 0 },
    to: { x: 0, opacity: 1, duration: 0.8, ease: customEases.expo },
  },

  slideInRight: {
    from: { x: 100, opacity: 0 },
    to: { x: 0, opacity: 1, duration: 0.8, ease: customEases.expo },
  },

  // Bounce animations
  bounceIn: {
    from: { scale: 0, rotation: 180 },
    to: { scale: 1, rotation: 0, duration: 1.2, ease: "back.out(2)" },
  },

  // Floating animation
  float: {
    to: { y: -10, duration: 2, ease: "power1.inOut", repeat: -1, yoyo: true },
  },

  // Pulse animation
  pulse: {
    to: {
      scale: 1.05,
      duration: 1,
      ease: "power1.inOut",
      repeat: -1,
      yoyo: true,
    },
  },

  // Wiggle animation
  wiggle: {
    to: {
      rotation: 5,
      duration: 0.1,
      ease: "power1.inOut",
      repeat: 5,
      yoyo: true,
    },
  },
};

// Animation utility functions
export const animateElement = (
  element: string | Element,
  preset: keyof typeof animationPresets,
  delay = 0,
) => {
  const animation = animationPresets[preset];

  if (animation.from) {
    gsap.fromTo(element, animation.from, { ...animation.to, delay });
  } else {
    gsap.to(element, { ...animation.to, delay });
  }
};

export const animateStagger = (
  elements: string | Element[],
  preset: keyof typeof animationPresets,
  staggerDelay = 0.1,
) => {
  const animation = animationPresets[preset];

  if (animation.from) {
    gsap.fromTo(elements, animation.from, {
      ...animation.to,
      stagger: staggerDelay,
    });
  } else {
    gsap.to(elements, {
      ...animation.to,
      stagger: staggerDelay,
    });
  }
};

// Text animations
export const animateText = (
  element: string | Element,
  text: string,
  options = {},
) => {
  gsap.to(element, {
    duration: 2,
    text: text,
    ease: "none",
    ...options,
  });
};

export const scrambleText = (
  element: string | Element,
  newText: string,
  options = {},
) => {
  gsap.to(element, {
    duration: 1.5,
    scrambleText: {
      text: newText,
      chars: "XO",
      revealDelay: 0.5,
      speed: 0.3,
    },
    ...options,
  });
};

// Scroll animations
export const createScrollAnimation = (
  trigger: string | Element,
  animation: any,
) => {
  return ScrollTrigger.create({
    trigger,
    start: "top 80%",
    end: "bottom 20%",
    animation: gsap.timeline().add(animation),
    toggleActions: "play none none reverse",
  });
};

// Page transition animations
export const pageTransition = {
  enter: (element: string | Element) => {
    return gsap.fromTo(
      element,
      { opacity: 0, y: 50, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: customEases.smooth },
    );
  },

  exit: (element: string | Element) => {
    return gsap.to(element, {
      opacity: 0,
      y: -50,
      scale: 1.05,
      duration: 0.5,
      ease: customEases.expo,
    });
  },
};

// Hover animations
export const createHoverAnimation = (element: string | Element) => {
  const el =
    typeof element === "string" ? document.querySelector(element) : element;

  if (el) {
    el.addEventListener("mouseenter", () => {
      gsap.to(el, { scale: 1.05, duration: 0.3, ease: customEases.elastic });
    });

    el.addEventListener("mouseleave", () => {
      gsap.to(el, { scale: 1, duration: 0.3, ease: customEases.elastic });
    });
  }
};

// Loading animations
export const loadingAnimation = {
  spinner: (element: string | Element) => {
    return gsap.to(element, {
      rotation: 360,
      duration: 1,
      ease: "none",
      repeat: -1,
    });
  },

  dots: (elements: string | Element[]) => {
    return gsap.to(elements, {
      y: -10,
      duration: 0.6,
      ease: "power1.inOut",
      stagger: 0.2,
      repeat: -1,
      yoyo: true,
    });
  },
};

export { gsap, useGSAP };
