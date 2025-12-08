import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";

interface ParticleBackgroundProps {
  children: React.ReactNode;
  particleCount?: number;
  particleColor?: string;
  particleSize?: number;
  animationSpeed?: number;
  interactive?: boolean;
  className?: string;
}

const ParticleBackground: React.FC<ParticleBackgroundProps> = ({
  children,
  particleCount = 15,
  particleColor = "#3b82f6",
  particleSize = 2,
  animationSpeed = 3,
  interactive = true,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const particles: HTMLElement[] = [];

    // Create particles
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("div");
      particle.style.position = "absolute";
      particle.style.width = `${particleSize}px`;
      particle.style.height = `${particleSize}px`;
      particle.style.backgroundColor = particleColor;
      particle.style.borderRadius = "50%";
      particle.style.pointerEvents = "none";
      particle.style.opacity = "0.4";
      particle.style.zIndex = "1";

      // Random initial position
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;

      container.appendChild(particle);
      particles.push(particle);

      // Animate particle
      gsap.to(particle, {
        x: `+=${Math.random() * 200 - 100}`,
        y: `+=${Math.random() * 200 - 100}`,
        duration: animationSpeed + Math.random() * 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: Math.random() * 2,
      });

      // Scale animation
      gsap.to(particle, {
        scale: 0.5 + Math.random() * 1.5,
        duration: 2 + Math.random(),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: Math.random(),
      });
    }

    particlesRef.current = particles;

    // Interactive mouse effect
    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;

      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      particles.forEach((particle, index) => {
        const particleRect = particle.getBoundingClientRect();
        const particleX =
          particleRect.left - rect.left + particleRect.width / 2;
        const particleY = particleRect.top - rect.top + particleRect.height / 2;

        const distance = Math.sqrt(
          Math.pow(mouseX - particleX, 2) + Math.pow(mouseY - particleY, 2),
        );

        if (distance < 100) {
          const force = (100 - distance) / 100;
          const angle = Math.atan2(particleY - mouseY, particleX - mouseX);
          const moveX = Math.cos(angle) * force * 20;
          const moveY = Math.sin(angle) * force * 20;

          gsap.to(particle, {
            x: `+=${moveX}`,
            y: `+=${moveY}`,
            scale: 1 + force * 0.5,
            duration: 0.3,
            ease: "power2.out",
          });
        }
      });
    };

    if (interactive) {
      container.addEventListener("mousemove", handleMouseMove);
    }

    // Cleanup
    return () => {
      if (interactive) {
        container.removeEventListener("mousemove", handleMouseMove);
      }
      particles.forEach((particle) => {
        if (particle.parentNode) {
          particle.parentNode.removeChild(particle);
        }
      });
    };
  }, [particleCount, particleColor, particleSize, animationSpeed, interactive]);

  return (
    <div
      ref={containerRef}
      className={`particle-background ${className}`}
      style={{ position: "relative", overflow: "hidden" }}
    >
      {children}
    </div>
  );
};

export default ParticleBackground;
