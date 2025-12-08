import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";

interface FloatingElementsProps {
  children: React.ReactNode;
  elementCount?: number;
  elementType?: "dots" | "stars" | "circles" | "squares" | "triangles";
  color?: string;
  size?: number;
  speed?: number;
  className?: string;
}

const FloatingElements: React.FC<FloatingElementsProps> = ({
  children,
  elementCount = 8,
  elementType = "dots",
  color = "#3b82f6",
  size = 4,
  speed = 2,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const elements: HTMLElement[] = [];

    // Create floating elements
    for (let i = 0; i < elementCount; i++) {
      const element = document.createElement("div");
      element.style.position = "absolute";
      element.style.pointerEvents = "none";
      element.style.zIndex = "1";
      element.style.opacity = "0.3";

      // Set element appearance based on type
      switch (elementType) {
        case "dots":
          element.style.width = `${size}px`;
          element.style.height = `${size}px`;
          element.style.backgroundColor = color;
          element.style.borderRadius = "50%";
          break;
        case "stars":
          element.innerHTML = "⭐";
          element.style.fontSize = `${size * 3}px`;
          element.style.color = color;
          break;
        case "circles":
          element.style.width = `${size * 2}px`;
          element.style.height = `${size * 2}px`;
          element.style.border = `2px solid ${color}`;
          element.style.borderRadius = "50%";
          break;
        case "squares":
          element.style.width = `${size}px`;
          element.style.height = `${size}px`;
          element.style.backgroundColor = color;
          element.style.transform = "rotate(45deg)";
          break;
        case "triangles":
          element.style.width = "0";
          element.style.height = "0";
          element.style.borderLeft = `${size}px solid transparent`;
          element.style.borderRight = `${size}px solid transparent`;
          element.style.borderBottom = `${size * 1.5}px solid ${color}`;
          break;
      }

      // Random initial position
      element.style.left = `${Math.random() * 100}%`;
      element.style.top = `${Math.random() * 100}%`;

      container.appendChild(element);
      elements.push(element);

      // Animate element
      gsap.to(element, {
        y: `+=${Math.random() * 100 - 50}`,
        x: `+=${Math.random() * 100 - 50}`,
        rotation: Math.random() * 360,
        duration: speed + Math.random() * 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: Math.random() * 2,
      });

      // Opacity animation
      gsap.to(element, {
        opacity: 0.1 + Math.random() * 0.4,
        duration: 1 + Math.random(),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: Math.random(),
      });
    }

    // Cleanup
    return () => {
      elements.forEach((element) => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
      });
    };
  }, [elementCount, elementType, color, size, speed]);

  return (
    <div
      ref={containerRef}
      className={`floating-elements ${className}`}
      style={{ position: "relative", overflow: "hidden" }}
    >
      {children}
    </div>
  );
};

export default FloatingElements;
