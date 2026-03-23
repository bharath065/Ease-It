/* ═══════════════════════════════════════════════════════════
   EASE IT – THREE.JS 3D COMPONENTS
   Real 3D components using Three.js
   ═══════════════════════════════════════════════════════════ */

const ThreeComponents = (() => {
    const scenes = [];

    function init3D(container, type) {
        if (!container || !window.THREE) return;
        
        const width = container.clientWidth || 400;
        const height = container.clientHeight || 300;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x0a0a15, 1);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        let mesh;

        switch (type) {
            case 'cube': {
                const geo = new THREE.BoxGeometry(2, 2, 2);
                const mat = new THREE.MeshPhongMaterial({
                    color: 0x6c5ce7,
                    specular: 0xa855f7,
                    shininess: 80,
                    transparent: true,
                    opacity: 0.9
                });
                mesh = new THREE.Mesh(geo, mat);
                // Add wireframe
                const wire = new THREE.LineSegments(
                    new THREE.EdgesGeometry(geo),
                    new THREE.LineBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.4 })
                );
                mesh.add(wire);
                scene.add(mesh);
                camera.position.z = 5;
                break;
            }
            case 'sphere': {
                const geo = new THREE.SphereGeometry(1.5, 32, 32);
                const mat = new THREE.MeshPhongMaterial({
                    color: 0x00d68f,
                    specular: 0x0abde3,
                    shininess: 100,
                    wireframe: false
                });
                mesh = new THREE.Mesh(geo, mat);
                // Add wireframe overlay
                const wireGeo = new THREE.SphereGeometry(1.52, 16, 16);
                const wireMat = new THREE.MeshBasicMaterial({ color: 0x00d68f, wireframe: true, transparent: true, opacity: 0.15 });
                const wireMesh = new THREE.Mesh(wireGeo, wireMat);
                mesh.add(wireMesh);
                scene.add(mesh);
                camera.position.z = 5;
                break;
            }
            case 'card': {
                const geo = new THREE.BoxGeometry(3, 2, 0.1);
                const mat = new THREE.MeshPhongMaterial({
                    color: 0x1e1e35,
                    specular: 0x6c5ce7,
                    shininess: 60
                });
                mesh = new THREE.Mesh(geo, mat);
                // Add border glow
                const edges = new THREE.LineSegments(
                    new THREE.EdgesGeometry(geo),
                    new THREE.LineBasicMaterial({ color: 0x6c5ce7 })
                );
                mesh.add(edges);
                scene.add(mesh);
                camera.position.z = 5;
                break;
            }
            case 'text': {
                // Create 3D text using basic shapes since FontLoader adds complexity
                const group = new THREE.Group();
                const positions = [
                    [-1.5, 0, 0], [-0.5, 0, 0], [0.5, 0, 0], [1.5, 0, 0]
                ];
                const colors = [0x6c5ce7, 0xa855f7, 0x00d68f, 0x0abde3];
                positions.forEach((pos, i) => {
                    const geo = new THREE.BoxGeometry(0.6, 1.2, 0.3);
                    const mat = new THREE.MeshPhongMaterial({ color: colors[i], specular: 0xffffff, shininess: 50 });
                    const m = new THREE.Mesh(geo, mat);
                    m.position.set(...pos);
                    group.add(m);
                });
                mesh = group;
                scene.add(mesh);
                camera.position.z = 6;
                break;
            }
            case 'bg': {
                // Particle background
                const count = 500;
                const positions = new Float32Array(count * 3);
                for (let i = 0; i < count * 3; i++) {
                    positions[i] = (Math.random() - 0.5) * 20;
                }
                const geo = new THREE.BufferGeometry();
                geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
                const mat = new THREE.PointsMaterial({
                    color: 0x6c5ce7,
                    size: 0.05,
                    transparent: true,
                    opacity: 0.8
                });
                mesh = new THREE.Points(geo, mat);
                scene.add(mesh);
                // Add some glowing spheres
                for (let i = 0; i < 5; i++) {
                    const sGeo = new THREE.SphereGeometry(0.15, 16, 16);
                    const sMat = new THREE.MeshBasicMaterial({
                        color: [0x6c5ce7, 0xa855f7, 0x00d68f, 0x0abde3, 0xff5c7c][i],
                        transparent: true,
                        opacity: 0.6
                    });
                    const s = new THREE.Mesh(sGeo, sMat);
                    s.position.set(
                        (Math.random() - 0.5) * 8,
                        (Math.random() - 0.5) * 6,
                        (Math.random() - 0.5) * 4
                    );
                    scene.add(s);
                }
                camera.position.z = 8;
                break;
            }
        }

        // Lighting
        const ambient = new THREE.AmbientLight(0x404060, 0.6);
        scene.add(ambient);
        const light1 = new THREE.DirectionalLight(0xffffff, 1);
        light1.position.set(5, 5, 5);
        scene.add(light1);
        const light2 = new THREE.PointLight(0x6c5ce7, 0.8, 20);
        light2.position.set(-3, 2, 3);
        scene.add(light2);

        // Animation loop
        const entry = { renderer, scene, camera, mesh, container, active: true };
        scenes.push(entry);

        function animate() {
            if (!entry.active) return;
            requestAnimationFrame(animate);
            if (mesh) {
                mesh.rotation.x += 0.005;
                mesh.rotation.y += 0.01;
            }
            renderer.render(scene, camera);
        }
        animate();

        return entry;
    }

    function initAll() {
        document.querySelectorAll('[data-3d]').forEach(el => {
            const wrapper = el.querySelector('.three-canvas-wrapper');
            if (wrapper && !wrapper.querySelector('canvas')) {
                init3D(wrapper, el.dataset['3d'] || el.dataset.threeD);
            }
        });
    }

    function cleanup(container) {
        const idx = scenes.findIndex(s => s.container === container);
        if (idx !== -1) {
            scenes[idx].active = false;
            scenes[idx].renderer.dispose();
            scenes.splice(idx, 1);
        }
    }

    // Generate export code for 3D components
    function getExportCode(type) {
        return `
<!-- Three.js 3D Component: ${type} -->
<div class="three-canvas-wrapper" data-3d="${type}" style="width:100%;height:300px;border-radius:12px;overflow:hidden;background:#0a0a15;"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"><\/script>
<script>
(function(){
    document.querySelectorAll('[data-3d]').forEach(function(container){
        var type = container.dataset['3d'] || container.dataset.threeD;
        var w = container.clientWidth || 400;
        var h = container.clientHeight || 300;
        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(50, w/h, 0.1, 1000);
        var renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
        renderer.setSize(w,h);
        renderer.setClearColor(0x0a0a15,1);
        container.appendChild(renderer.domElement);
        var mesh;
        if(type==='cube'){
            mesh = new THREE.Mesh(new THREE.BoxGeometry(2,2,2), new THREE.MeshPhongMaterial({color:0x6c5ce7,specular:0xa855f7,shininess:80}));
        } else if(type==='sphere'){
            mesh = new THREE.Mesh(new THREE.SphereGeometry(1.5,32,32), new THREE.MeshPhongMaterial({color:0x00d68f,specular:0x0abde3,shininess:100}));
        } else if(type==='card'){
            mesh = new THREE.Mesh(new THREE.BoxGeometry(3,2,0.1), new THREE.MeshPhongMaterial({color:0x1e1e35,specular:0x6c5ce7}));
        }
        if(mesh) scene.add(mesh);
        scene.add(new THREE.AmbientLight(0x404060,0.6));
        var dl=new THREE.DirectionalLight(0xffffff,1);dl.position.set(5,5,5);scene.add(dl);
        camera.position.z=5;
        (function animate(){requestAnimationFrame(animate);if(mesh){mesh.rotation.x+=0.005;mesh.rotation.y+=0.01;}renderer.render(scene,camera);})();
    });
})();
<\/script>`;
    }

    return { init3D, initAll, cleanup, getExportCode };
})();
