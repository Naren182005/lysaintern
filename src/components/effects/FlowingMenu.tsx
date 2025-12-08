import React, { useRef, useState, useCallback } from "react";
import { gsap } from "gsap";

interface FlowingMenuItem {
  link: string;
  text: string;
  image: string;
}

interface FlowingMenuProps {
  items: FlowingMenuItem[];
  className?: string;
}

const FlowingMenu: React.FC<FlowingMenuProps> = ({ items, className = "" }) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const handleItemHover = useCallback(
    (index: number, event: React.MouseEvent) => {
      if (!menuRef.current) return;

      setActiveIndex(index);
      const menuItems = menuRef.current.querySelectorAll(".menu-item");
      const backgroundImage = menuRef.current.querySelector(
        ".background-image",
      ) as HTMLElement;

      // Animate other items
      menuItems.forEach((item, i) => {
        if (i !== index) {
          gsap.to(item, {
            opacity: 0.3,
            scale: 0.95,
            duration: 0.3,
            ease: "power2.out",
          });
        } else {
          gsap.to(item, {
            opacity: 1,
            scale: 1.05,
            duration: 0.3,
            ease: "power2.out",
          });
        }
      });

      // Update background image
      if (backgroundImage) {
        gsap.to(backgroundImage, {
          opacity: 0,
          duration: 0.2,
          ease: "power2.out",
          onComplete: () => {
            backgroundImage.style.backgroundImage = `url(${items[index].image})`;
            gsap.to(backgroundImage, {
              opacity: 0.3,
              duration: 0.3,
              ease: "power2.out",
            });
          },
        });
      }
    },
    [items],
  );

  const handleMenuLeave = useCallback(() => {
    if (!menuRef.current) return;

    setActiveIndex(null);
    const menuItems = menuRef.current.querySelectorAll(".menu-item");
    const backgroundImage = menuRef.current.querySelector(
      ".background-image",
    ) as HTMLElement;

    // Reset all items
    menuItems.forEach((item) => {
      gsap.to(item, {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    });

    // Hide background image
    if (backgroundImage) {
      gsap.to(backgroundImage, {
        opacity: 0,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  }, []);

  return (
    <div
      ref={menuRef}
      className={`flowing-menu ${className}`}
      onMouseLeave={handleMenuLeave}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Background Image */}
      <div
        className="background-image"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0,
          filter: "blur(10px)",
          zIndex: 1,
        }}
      />

      {/* Menu Items */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        {items.map((item, index) => (
          <a
            key={index}
            href={item.link}
            className="menu-item"
            onMouseEnter={(e) => handleItemHover(index, e)}
            style={{
              fontSize: "3rem",
              fontWeight: "900",
              color: "#333",
              textDecoration: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              transition: "all 0.3s ease",
              cursor: "pointer",
              textAlign: "center",
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            {item.text}
          </a>
        ))}
      </div>
    </div>
  );
};

export default FlowingMenu;
