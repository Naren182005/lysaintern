import React, { useRef } from "react";
import { gsap, useGSAP } from "@/utils/gsapAnimations";
import { Button } from "@/components/ui/button";

interface AnimatedButtonProps {
  children: React.ReactNode;
  className?: string;
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
  size?: "default" | "sm" | "lg" | "icon";
  animation?: "bounce" | "pulse" | "wiggle" | "glow" | "float";
  onClick?: () => void;
  disabled?: boolean;
  delay?: number;
}

const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  children,
  className = "",
  variant = "default",
  size = "default",
  animation = "bounce",
  onClick,
  disabled = false,
  delay = 0,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      if (buttonRef.current) {
        // Initial animation
        gsap.fromTo(
          buttonRef.current,
          { opacity: 0, scale: 0.8 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.6,
            delay,
            ease: "back.out(1.7)",
          },
        );

        // Continuous animation based on type
        switch (animation) {
          case "bounce":
            gsap.to(buttonRef.current, {
              y: -3,
              duration: 0.6,
              ease: "power1.inOut",
              repeat: -1,
              yoyo: true,
              delay: delay + 0.6,
            });
            break;
          case "pulse":
            gsap.to(buttonRef.current, {
              scale: 1.05,
              duration: 1,
              ease: "power1.inOut",
              repeat: -1,
              yoyo: true,
              delay: delay + 0.6,
            });
            break;
          case "glow":
            gsap.to(buttonRef.current, {
              boxShadow: "0 0 20px rgba(59, 130, 246, 0.6)",
              duration: 1.5,
              ease: "power1.inOut",
              repeat: -1,
              yoyo: true,
              delay: delay + 0.6,
            });
            break;
          case "float":
            gsap.to(buttonRef.current, {
              y: -5,
              duration: 2,
              ease: "power1.inOut",
              repeat: -1,
              yoyo: true,
              delay: delay + 0.6,
            });
            break;
          case "wiggle":
            gsap.to(buttonRef.current, {
              rotation: 2,
              duration: 0.1,
              ease: "power1.inOut",
              repeat: 5,
              yoyo: true,
              delay: delay + 0.6,
              repeatDelay: 3,
            });
            break;
        }

        // Click animation
        const handleClick = () => {
          gsap.to(buttonRef.current, {
            scale: 0.95,
            duration: 0.1,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
          });

          if (onClick) {
            setTimeout(onClick, 100);
          }
        };

        const button = buttonRef.current;
        button.addEventListener("click", handleClick);

        // Cleanup
        return () => {
          button.removeEventListener("click", handleClick);
        };
      }
    },
    { scope: buttonRef },
  );

  return (
    <Button
      ref={buttonRef}
      variant={variant}
      size={size}
      className={`animated-button ${className}`}
      disabled={disabled}
      style={{ opacity: 0 }}
    >
      {children}
    </Button>
  );
};

export default AnimatedButton;
