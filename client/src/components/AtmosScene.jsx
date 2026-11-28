import { useEffect, useRef } from 'react';

// A subdivided relief surface gives the panorama depth as the camera moves.
// The poster remains visible while WebGL initializes or when motion is paused.
export default function AtmosScene({
  paused,
  code = 802,
  night = false,
  wide = false,
  windField = false,
  wind,
  artwork,
}) {
  const host = useRef(null);
  const speed = wind?.speed ?? 0;
  const bearing = wind?.direction ?? 0;
  useEffect(() => {
    if (paused) return;
    const node = host.current;
    const parent = node.parentElement;
    let disposed = false;
    let cleanup = () => {};
    import('three')
      .then((THREE) => {
        if (disposed) return;
        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: false,
            powerPreference: 'low-power',
          });
        } catch {
          return;
        }
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 25);
        camera.position.z = 4;
        const geometry = new THREE.PlaneGeometry(1, 1, 150, 60);
        const texture = new THREE.TextureLoader().load(
          artwork,
          () => {
            ready = true;
          },
        );
        let ready = false;
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.ShaderMaterial({
          uniforms: {
            picture: { value: texture },
            ratio: { value: 1 },
            time: { value: 0 },
            night: { value: night ? 1 : 0 },
            rain: { value: code >= 200 && code < 600 ? 1 : 0 },
            snow: { value: code >= 600 && code < 700 ? 1 : 0 },
          },
          vertexShader: `
          uniform sampler2D picture;
          uniform float ratio;
          varying vec2 vUv;
          void main() {
            vec2 crop = vec2(min(1., ratio / 2.664), min(1., 3.65 / ratio));
            vUv = (uv - .5) * crop + .5;
            vUv.x += (1. - crop.x) * .19;
            float lum = dot(texture2D(picture, vUv).rgb, vec3(.3,.59,.11));
            float depth = .12 * smoothstep(.6, .95, 1.-vUv.y) + .095 * lum;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, depth, 1.);
          }`,
          fragmentShader: `
          uniform sampler2D picture;
          uniform float time, rain, snow, night;
          varying vec2 vUv;
          float hash(vec2 cell) { return fract(sin(dot(cell, vec2(12.9898,78.233))) * 43758.5453); }
          void main() {
            vec2 uv = vUv;
            float sky = smoothstep(.25, .62, uv.y);
            uv.x += sin(uv.y * 6. + time * .075) * .0018 * sky;
            vec3 color = texture2D(picture, uv).rgb;
            color *= mix(vec3(1.), vec3(.54,.61,.92), night * .55);
            color *= mix(vec3(1.), vec3(.66,.7,.83), rain);
            vec2 drops = uv * vec2(240., 9.) + vec2(uv.y * 18., time * 3.4);
            float streak = pow(1.-fract(drops.y), 8.) * step(.87, fract(drops.x)) * step(.91, hash(floor(drops)));
            vec2 flakes = uv * vec2(120.,42.) + vec2(sin(time * .3 + uv.y * 7.), time * .7);
            float flake = (1.-smoothstep(.03,.12,length(fract(flakes)-.5))) * step(.8,hash(floor(flakes)));
            gl_FragColor = vec4(color + vec3(streak * rain * .16 + flake * snow * .38), 1.);
            #include <colorspace_fragment>
          }`,
        });
        const plane = new THREE.Mesh(geometry, material);
        scene.add(plane);
        // Depth-separated tracer streaks illustrate the forecast wind bearing.
        let tracers;
        let lines;
        let vectors;
        const angle = THREE.MathUtils.degToRad(bearing);
        const east = -Math.sin(angle);
        const north = -Math.cos(angle);
        if (windField) {
          vectors = new Float32Array(6 * 180);
          for (let i = 0; i < vectors.length; i += 6) {
            vectors[i] = (Math.random() - 0.5) * 10;
            vectors[i + 1] = (Math.random() - 0.5) * 4;
            vectors[i + 2] = 0.2 + Math.random() * 1.4;
            vectors[i + 5] = vectors[i + 2];
          }
          tracers = new THREE.BufferGeometry();
          tracers.setAttribute(
            'position',
            new THREE.BufferAttribute(vectors, 3).setUsage(
              THREE.DynamicDrawUsage,
            ),
          );
          lines = new THREE.LineBasicMaterial({
            color: 0xe7d3ff,
            transparent: true,
            opacity: 0.47,
            depthWrite: false,
          });
          const field = new THREE.LineSegments(tracers, lines);
          field.frustumCulled = false;
          scene.add(field);
        }
        node.appendChild(renderer.domElement);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        function resize() {
          const { width, height } = node.getBoundingClientRect();
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          const viewHeight =
            2 * Math.tan(THREE.MathUtils.degToRad(17.5)) * camera.position.z;
          plane.scale.set(
            viewHeight * camera.aspect * 1.055,
            viewHeight * 1.055,
            1,
          );
          material.uniforms.ratio.value = camera.aspect;
        }
        const sizeObserver = new ResizeObserver(resize);
        sizeObserver.observe(node);
        resize();
        const target = new THREE.Vector2();
        function move(event) {
          const box = node.getBoundingClientRect();
          target.set(
            ((event.clientX - box.left) / box.width - 0.5) * 0.18,
            (0.5 - (event.clientY - box.top) / box.height) * 0.1,
          );
        }
        const reset = () => target.set(0, 0);
        parent.addEventListener('pointermove', move);
        parent.addEventListener('pointerleave', reset);
        let visible = true;
        const visibility = new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
        });
        visibility.observe(node);
        let last = 0;
        renderer.setAnimationLoop((now) => {
          if (!ready || !visible || document.hidden || now - last < 32) return;
          last = now;
          material.uniforms.time.value += 0.033;
          if (vectors) {
            const step = Math.min(speed, 35) * 0.0015;
            for (let i = 0; i < vectors.length; i += 6) {
              const ripple =
                Math.sin(vectors[i] * 2 + vectors[i + 2] * 4 + now * 0.0005) *
                0.15;
              vectors[i] += east * step;
              vectors[i + 1] += (north + ripple) * step;
              if (Math.abs(vectors[i]) > 5) vectors[i] *= -0.995;
              if (Math.abs(vectors[i + 1]) > 2) vectors[i + 1] *= -0.995;
              vectors[i + 3] = vectors[i] - east * step * 10;
              vectors[i + 4] = vectors[i + 1] - (north + ripple) * step * 10;
            }
            tracers.attributes.position.needsUpdate = true;
          }
          camera.position.x += (target.x - camera.position.x) * 0.055;
          camera.position.y += (target.y - camera.position.y) * 0.055;
          camera.lookAt(0, 0, 0);
          renderer.render(scene, camera);
        });
        cleanup = () => {
          parent.removeEventListener('pointermove', move);
          parent.removeEventListener('pointerleave', reset);
          sizeObserver.disconnect();
          visibility.disconnect();
          renderer.setAnimationLoop(null);
          tracers?.dispose();
          lines?.dispose();
          geometry.dispose();
          material.dispose();
          texture.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {});
    return () => {
      disposed = true;
      cleanup();
    };
  }, [paused, code, night, windField, speed, bearing, artwork]);
  return (
    <div
      ref={host}
      style={{ backgroundImage: 'url(' + artwork + ')' }}
      className={`atmos-scene ${wide ? 'wide-scene' : ''}`}
      aria-hidden="true"
    />
  );
}
