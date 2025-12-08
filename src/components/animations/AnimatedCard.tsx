import React, { useRef } from "react";
import { gsap, useGSAP } from "@/utils/gsapAnimations";
import { Card } from "@/components/ui/card";

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: "lift" | "glow" | "rotate" | "scale" | "bounce";
  delay?: number;
  onClick?: () => void;
}

const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  className = "",
  hoverEffect = "lift",
  delay = 0,
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (cardRef.current) {
        // Initial animation
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: 50, scale: 0.9 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            delay,
            ease: "back.out(1.7)",
          },
        );

        // Hover animations
        const card = cardRef.current;

        const handleMouseEnter = () => {
          switch (hoverEffect) {
            case "lift":
              gsap.to(card, {
                y: -10,
                boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
                brightness: 1.1,
                duration: 0.3,
                ease: "power2.out",
              });
              break;
            case "glow":
              gsap.to(card, {
                boxShadow: "0 0 30px rgba(59, 130, 246, 0.5)",
                brightness: 1.1,
                duration: 0.3,
                ease: "power2.out",
              });
              break;
            case "rotate":
              gsap.to(card, {
                rotation: 2,
                brightness: 1.1,
                duration: 0.3,
                ease: "power2.out",
              });
              break;
            case "scale":
              gsap.to(card, {
                y: -5,
                boxShadow: "0 15px 30px rgba(0,0,0,0.2)",
                brightness: 1.15,
                duration: 0.3,
                ease: "back.out(1.7)",
              });
              break;
            case "bounce":
              gsap.to(card, {
                y: -5,
                duration: 0.2,
                ease: "power2.out",
                repeat: 1,
                yoyo: true,
              });
              break;
          }
        };

        const handleMouseLeave = () => {
          gsap.to(card, {
            y: 0,
            rotation: 0,
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            brightness: 1,
            duration: 0.3,
            ease: "power2.out",
          });
        };

        card.addEventListener("mouseenter", handleMouseEnter);
        card.addEventListener("mouseleave", handleMouseLeave);

        // Cleanup
        return () => {
          card.removeEventListener("mouseenter", handleMouseEnter);
          card.removeEventListener("mouseleave", handleMouseLeave);
        };
      }
    },
    { scope: cardRef },
  );

  return (
    <Card
      ref={cardRef}
      className={`animated-card cursor-pointer transition-all ${className}`}
      onClick={onClick}
      style={{ opacity: 0 }}
    >
      {children}
    </Card>
  );
};

export default AnimatedCard;
