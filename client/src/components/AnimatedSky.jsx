import { useEffect, useRef, useMemo, memo } from 'react';
import * as THREE from 'three';

/**
 * Optimized Three.js animated sky background.
 * Features: dynamic gradient sky, volumetric clouds, particle effects (rain/snow).
 * Performance: limited draw calls, requestAnimationFrame, reduced effects mode.
 */
function AnimatedSky({ weatherId = 800, isDay = true, reducedEffects = false }) {
  const containerRef = useRef(null);
  const stateRef = useRef({ renderer: null, scene: null, camera: null, frameId: null });

  const config = useMemo(() => getConfig(weatherId, isDay), [weatherId, isDay]);

  useEffect(() => {
    if (reducedEffects) return;

    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // Scene + Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.z = 5;

    // Sky gradient plane
    const skyGeo = new THREE.PlaneGeometry(20, 12);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color(config.sky[0]) },
        uColor2: { value: new THREE.Color(config.sky[1]) },
        uColor3: { value: new THREE.Color(config.sky[2]) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        varying vec2 vUv;
        void main() {
          float t = vUv.y + sin(uTime * 0.15) * 0.05;
          vec3 color = mix(uColor1, uColor2, smoothstep(0.0, 0.5, t));
          color = mix(color, uColor3, smoothstep(0.5, 1.0, t));
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      depthWrite: false,
    });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    sky.position.z = -8;
    scene.add(sky);

    // Cloud particles
    const cloudCount = config.cloudCount;
    if (cloudCount > 0) {
      const cloudGeo = new THREE.BufferGeometry();
      const cloudPositions = new Float32Array(cloudCount * 3);
      const cloudSizes = new Float32Array(cloudCount);
      for (let i = 0; i < cloudCount; i++) {
        cloudPositions[i * 3] = (Math.random() - 0.5) * 18;
        cloudPositions[i * 3 + 1] = Math.random() * 4 + 1;
        cloudPositions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 3;
        cloudSizes[i] = Math.random() * 40 + 20;
      }
      cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPositions, 3));
      cloudGeo.setAttribute('size', new THREE.BufferAttribute(cloudSizes, 1));

      const cloudMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: config.cloudOpacity },
        },
        vertexShader: `
          attribute float size;
          uniform float uTime;
          varying float vAlpha;
          void main() {
            vec3 pos = position;
            pos.x += sin(uTime * 0.1 + position.y) * 0.3;
            vAlpha = 0.5 + 0.5 * sin(uTime * 0.2 + position.x);
            vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = size * (3.0 / -mvPos.z);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float alpha = smoothstep(0.5, 0.1, d) * uOpacity * vAlpha;
            gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const clouds = new THREE.Points(cloudGeo, cloudMat);
      scene.add(clouds);
    }

    // Rain/snow particles
    let particles = null;
    if (config.particleCount > 0) {
      const pGeo = new THREE.BufferGeometry();
      const pPositions = new Float32Array(config.particleCount * 3);
      const pVelocities = new Float32Array(config.particleCount);
      for (let i = 0; i < config.particleCount; i++) {
        pPositions[i * 3] = (Math.random() - 0.5) * 16;
        pPositions[i * 3 + 1] = Math.random() * 12 - 2;
        pPositions[i * 3 + 2] = (Math.random() - 0.5) * 8;
        pVelocities[i] = config.particleSpeed * (0.5 + Math.random());
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));

      const pMat = new THREE.PointsMaterial({
        color: config.particleColor,
        size: config.particleSize,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      particles = { mesh: new THREE.Points(pGeo, pMat), velocities: pVelocities };
      scene.add(particles.mesh);
    }

    stateRef.current = { renderer, scene, camera, sky: skyMat, particles };

    // Animation loop
    let time = 0;
    function animate() {
      time += 0.016;
      skyMat.uniforms.uTime.value = time;

      // Animate clouds
      scene.children.forEach((child) => {
        if (child.material?.uniforms?.uTime) {
          child.material.uniforms.uTime.value = time;
        }
      });

      // Animate particles (rain/snow fall)
      if (particles) {
        const positions = particles.mesh.geometry.attributes.position.array;
        for (let i = 0; i < config.particleCount; i++) {
          positions[i * 3 + 1] -= particles.velocities[i] * 0.016;
          if (config.isSnow) {
            positions[i * 3] += Math.sin(time + i) * 0.002;
          }
          if (positions[i * 3 + 1] < -2) {
            positions[i * 3 + 1] = 8;
            positions[i * 3] = (Math.random() - 0.5) * 16;
          }
        }
        particles.mesh.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
      stateRef.current.frameId = requestAnimationFrame(animate);
    }
    animate();

    // Resize handler
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(stateRef.current.frameId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [config, reducedEffects]);

  // Reduced effects: CSS gradient fallback
  if (reducedEffects) {
    return (
      <div
        className="absolute inset-0 -z-10 transition-all duration-1000"
        style={{
          background: `linear-gradient(180deg, ${config.sky[0]}, ${config.sky[1]}, ${config.sky[2]})`,
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 -z-10"
      style={{ pointerEvents: 'none' }}
    />
  );
}

function getConfig(weatherId, isDay) {
  const base = {
    cloudCount: 30,
    cloudOpacity: 0.3,
    particleCount: 0,
    particleSpeed: 0,
    particleSize: 0.03,
    particleColor: '#ffffff',
    isSnow: false,
  };

  // Thunderstorm
  if (weatherId >= 200 && weatherId < 300) {
    return {
      ...base,
      sky: ['#0d0d1a', '#1a1a2e', '#16213e'],
      cloudCount: 60,
      cloudOpacity: 0.5,
      particleCount: 300,
      particleSpeed: 8,
      particleSize: 0.02,
      particleColor: '#a0c4ff',
    };
  }

  // Drizzle
  if (weatherId >= 300 && weatherId < 400) {
    return {
      ...base,
      sky: isDay ? ['#4a6572', '#607d8b', '#90a4ae'] : ['#1a1a2e', '#2d3436', '#4a6572'],
      cloudCount: 40,
      cloudOpacity: 0.4,
      particleCount: 150,
      particleSpeed: 4,
      particleSize: 0.015,
      particleColor: '#b0c4de',
    };
  }

  // Rain
  if (weatherId >= 500 && weatherId < 600) {
    return {
      ...base,
      sky: isDay ? ['#37474f', '#546e7a', '#78909c'] : ['#0d0d1a', '#263238', '#37474f'],
      cloudCount: 50,
      cloudOpacity: 0.5,
      particleCount: 400,
      particleSpeed: 6,
      particleSize: 0.02,
      particleColor: '#90caf9',
    };
  }

  // Snow
  if (weatherId >= 600 && weatherId < 700) {
    return {
      ...base,
      sky: isDay ? ['#b0bec5', '#cfd8dc', '#eceff1'] : ['#1a1a2e', '#37474f', '#546e7a'],
      cloudCount: 30,
      cloudOpacity: 0.4,
      particleCount: 200,
      particleSpeed: 1.5,
      particleSize: 0.04,
      particleColor: '#ffffff',
      isSnow: true,
    };
  }

  // Mist/Fog
  if (weatherId >= 700 && weatherId < 800) {
    return {
      ...base,
      sky: isDay ? ['#78909c', '#90a4ae', '#b0bec5'] : ['#1a1a2e', '#37474f', '#546e7a'],
      cloudCount: 80,
      cloudOpacity: 0.6,
    };
  }

  // Clear
  if (weatherId === 800) {
    return {
      ...base,
      sky: isDay ? ['#0c4a6e', '#0369a1', '#38bdf8'] : ['#0a0e1a', '#0f172a', '#1e1b4b'],
      cloudCount: 10,
      cloudOpacity: 0.15,
    };
  }

  // Partly cloudy
  if (weatherId === 801 || weatherId === 802) {
    return {
      ...base,
      sky: isDay ? ['#1e6091', '#2980b9', '#5dade2'] : ['#0a0e1a', '#1a1a3e', '#2c3e50'],
      cloudCount: 35,
      cloudOpacity: 0.35,
    };
  }

  // Overcast
  return {
    ...base,
    sky: isDay ? ['#455a64', '#607d8b', '#78909c'] : ['#1a1a2e', '#2c3e50', '#34495e'],
    cloudCount: 50,
    cloudOpacity: 0.5,
  };
}

export default memo(AnimatedSky);
