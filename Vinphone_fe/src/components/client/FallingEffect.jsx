import React, { useEffect } from 'react';
import { gsap } from 'gsap';

const FallingPetals = ({
  numItems = 20,
  size = 40,
  speedRange = [10, 20],
  xRange = [0, 100], // Thay đổi thành phần trăm thay vì pixel
  yRange = [-20, -15], // Thay đổi thành phần trăm
  imageSrc = '/petal.png',
}) => {
  useEffect(() => {
    const container = document.getElementById('falling-container');
    const parent = container.parentElement;
    const w = parent.offsetWidth;
    const h = parent.offsetHeight;

    container.innerHTML = '';

    for (let i = 0; i < numItems; i++) {
      const item = document.createElement('div');
      item.classList.add('falling-item');

      item.style.backgroundImage = `url(${imageSrc})`;
      item.style.backgroundSize = 'contain';
      item.style.backgroundRepeat = 'no-repeat';
      item.style.width = `${size}px`;
      item.style.height = `${size}px`;
      item.style.position = 'absolute';
      item.style.opacity = Math.random() * 0.8 + 0.2;

      gsap.set(item, {
        x: getRandomInRange(xRange[0]/100 * w, xRange[1]/100 * w),
        y: getRandomInRange(yRange[0]/100 * h, yRange[1]/100 * h),
        rotation: getRandomInRange(0, 360),
        z: getRandomInRange(-200, 200)
      });

      container.appendChild(item);
      animate(item, h);
    }

    function animate(elm, parentHeight) {
      gsap.to(elm, {
        y: parentHeight + 100,
        ease: "none",
        duration: getRandomInRange(speedRange[0], speedRange[1]),
        repeat: -1,
        delay: Math.random() * 5
      });


      gsap.to(elm, {
        x: '+=100',
        ease: "sine.inOut",
        duration: getRandomInRange(6, 12),
        yoyo: true,
        repeat: -1
      });

      gsap.to(elm, {
        rotationZ: getRandomInRange(0, 180),
        rotationX: getRandomInRange(0, 180),
        rotationY: getRandomInRange(0, 180),
        duration: getRandomInRange(4, 8),
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      });
    }

    function getRandomInRange(min, max) {
      return min + Math.random() * (max - min);
    }

  }, [numItems, size, speedRange, xRange, yRange, imageSrc]);

  return (
    <div
      id="falling-container"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9999
      }}
    ></div>
  );
};

export default FallingPetals;
