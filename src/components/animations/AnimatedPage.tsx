import React, { useRef, useEffect } from "react";
import { gsap, useGSAP } from "@/utils/gsapAnimations";

interface AnimatedPageProps {
  children: React.ReactNode;
  className?: string;
  animationType?: "fade" | "slide" | "scale" | "rotate" | "bounce";
  staggerChildren?: boolean;
  enableScrollAnimations?: boolean;
}

const AnimatedPage: React.FC<AnimatedPageProps> = ({
  children,
  className = "",
  animationType = "fade",
  staggerChildren = true,
  enableScrollAnimations = true,
}) => {
  const pageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!pageRef.current) return;

      // Page entrance animation
      const getPageAnimation = () => {
        switch (animationType) {
          case "slide":
            return {
              from: { opacity: 0, x: 100 },
              to: { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" },
            };
          case "scale":
            return {
              from: { opacity: 0, scale: 0.8 },
              to: {
                opacity: 1,
                scale: 1,
                duration: 0.8,
                ease: "back.out(1.7)",
              },
            };
          case "rotate":
            return {
              from: { opacity: 0, rotation: 10, scale: 0.9 },
              to: {
                opacity: 1,
                rotation: 0,
                scale: 1,
                duration: 1,
                ease: "power2.out",
              },
            };
          case "bounce":
            return {
              from: { opacity: 0, y: 50, scale: 0.8 },
              to: {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 1,
                ease: "bounce.out",
              },
            };
          default: // fade
            return {
              from: { opacity: 0, y: 20 },
              to: { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
            };
        }
      };

      const animation = getPageAnimation();
      gsap.fromTo(pageRef.current, animation.from, animation.to);

      // Stagger children animation
      if (staggerChildren && contentRef.current) {
        const children = contentRef.current.children;
        if (children.length > 0) {
          gsap.fromTo(
            children,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: "power2.out",
              delay: 0.3,
            },
          );
        }
      }

      // Scroll-triggered animations
      if (enableScrollAnimations) {
        const scrollElements =
          pageRef.current.querySelectorAll(".scroll-animate");
        scrollElements.forEach((element, index) => {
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
      }

      // Add floating animation to special elements
      const floatingElements =
        pageRef.current.querySelectorAll(".float-animation");
      floatingElements.forEach((element) => {
        gsap.to(element, {
          y: -10,
          duration: 2,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      // Add pulse animation to special elements
      const pulseElements =
        pageRef.current.querySelectorAll(".pulse-animation");
      pulseElements.forEach((element) => {
        gsap.to(element, {
          scale: 1.05,
          duration: 1.5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      // Add glow animation to special elements
      const glowElements = pageRef.current.querySelectorAll(".glow-animation");
      glowElements.forEach((element) => {
        gsap.to(element, {
          boxShadow: "0 0 20px rgba(59, 130, 246, 0.6)",
          duration: 2,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });
    },
    { scope: pageRef },
  );

  // Add intersection observer for advanced scroll animations
  useEffect(() => {
    if (!enableScrollAnimations) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            gsap.to(entry.target, {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power2.out",
            });
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
    );

    const elements = pageRef.current?.querySelectorAll(".observe-scroll");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [enableScrollAnimations]);

  return (
    <div
      ref={pageRef}
      className={`animated-page ${className}`}
      style={{ opacity: 0 }}
    >
      <div ref={contentRef} className="animated-content">
        {children}
      </div>
    </div>
  );
};

export default AnimatedPage;
