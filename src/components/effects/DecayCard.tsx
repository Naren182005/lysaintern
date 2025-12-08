import React, { useRef, useCallback, useState } from "react";
import { gsap } from "gsap";

interface DecayCardProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
  image?: string;
  className?: string;
  decayIntensity?: number;
  particleCount?: number;
  decayDuration?: number;
}

const DecayCard: React.FC<DecayCardProps> = ({
  children,
  width = 200,
  height = 300,
  image,
  className = "",
  decayIntensity = 20,
  particleCount = 50,
  decayDuration = 2,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDecaying, setIsDecaying] = useState(false);

  const createDecayEffect = useCallback(() => {
    if (!cardRef.current || isDecaying) return;

    setIsDecaying(true);
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();

    // Create particles
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("div");
      particle.style.position = "absolute";
      particle.style.width = `${Math.random() * 8 + 2}px`;
      particle.style.height = `${Math.random() * 8 + 2}px`;
      particle.style.backgroundColor = "#666";
      particle.style.borderRadius = "50%";
      particle.style.pointerEvents = "none";
      particle.style.zIndex = "1000";

      const startX = Math.random() * width;
      const startY = Math.random() * height;
      particle.style.left = `${startX}px`;
      particle.style.top = `${startY}px`;

      card.appendChild(particle);

      // Animate particle decay
      gsap.to(particle, {
        x: (Math.random() - 0.5) * decayIntensity * 10,
        y: Math.random() * decayIntensity * 5 + 50,
        opacity: 0,
        scale: 0,
        duration: decayDuration + Math.random(),
        ease: "power2.out",
        onComplete: () => {
          if (particle.parentNode) {
            particle.parentNode.removeChild(particle);
          }
        },
      });
    }

    // Decay the card itself
    gsap.to(card, {
      opacity: 0.3,
      scale: 0.95,
      filter: "grayscale(100%) blur(1px)",
      duration: decayDuration,
      ease: "power2.out",
      onComplete: () => {
        // Reset after decay
        setTimeout(() => {
          gsap.to(card, {
            opacity: 1,
            scale: 1,
            filter: "none",
            duration: 1,
            ease: "power2.out",
            onComplete: () => {
              setIsDecaying(false);
            },
          });
        }, 1000);
      },
    });
  }, [isDecaying, width, height, decayIntensity, particleCount, decayDuration]);

  return (
    <div
      ref={cardRef}
      className={`decay-card ${className}`}
      onClick={createDecayEffect}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
        borderRadius: "12px",
        backgroundImage: image ? `url(${image})` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundColor: image ? "transparent" : "#f3f4f6",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        transition: "transform 0.3s ease",
      }}
    >
      <div
        style={{
          position: "relative",
          zIndex: 2,
          color: image ? "#fff" : "#333",
          textAlign: "center",
          fontWeight: "bold",
          textShadow: image ? "0 2px 4px rgba(0,0,0,0.5)" : "none",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default DecayCard;
