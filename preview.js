/* ═══════════════════════════════════════════════════════════
   EASE IT – LIVE PREVIEW SYSTEM
   Renders canvas state as real HTML in an iframe
   ═══════════════════════════════════════════════════════════ */

const Preview = (() => {
    let _sideFrame = null;
    let _fullFrame = null;
    let _mode = 'desktop';

    function init() {
        _sideFrame = document.getElementById('preview-frame');
        _fullFrame = document.getElementById('fullpreview-frame');
    }

    /* ── Build full HTML doc from canvas components ── */
    function buildHTML(canvasEl, theme) {
        const components = canvasEl.querySelectorAll('.canvas-component');
        let bodyContent = '';
        let has3D = false;
        let hasChart = false;

        components.forEach(comp => {
            // Clone and strip builder chrome
            const clone = comp.cloneNode(true);
            // Remove component toolbar
            const tb = clone.querySelector('.component-toolbar');
            if (tb) tb.remove();
            // Remove selection classes
            clone.classList.remove('canvas-component', 'selected');
            clone.style.border = '';
            clone.style.boxShadow = '';
            clone.style.cursor = '';
            
            // Check for 3D and Chart
            if (clone.querySelector('[data-3d]') || clone.querySelector('[data-threed]')) has3D = true;
            if (clone.querySelector('canvas[id^="chart-"]')) hasChart = true;

            bodyContent += clone.innerHTML;
        });

        const bgColor = theme === 'light' ? '#f5f5fa' : '#0f0f1a';
        const textColor = theme === 'light' ? '#1a1a2e' : '#e8e8f0';

        // Re-extract chart scripts
        const scriptMatches = bodyContent.match(/<script>[\s\S]*?<\/script>/gi) || [];
        const chartScripts = scriptMatches.filter(s => s.includes('Chart'));
        // Remove scripts from body
        bodyContent = bodyContent.replace(/<script>[\s\S]*?<\/script>/gi, '');

        let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Preview</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
html{scroll-behavior:smooth;}
body{font-family:'Inter',-apple-system,sans-serif;background:${bgColor};color:${textColor};-webkit-font-smoothing:antialiased;}
img{max-width:100%;}

/* Animations */
.anim-fade{animation:compFade 0.8s ease both;}
.anim-slide-up{animation:compSlideUp 0.6s ease both;}
.anim-slide-left{animation:compSlideLeft 0.6s ease both;}
.anim-rotate{animation:compRotate 0.8s ease both;}
.anim-bounce{animation:compBounce 0.8s ease both;}
.anim-scale{animation:compScale 0.6s ease both;}
@keyframes compFade{from{opacity:0}to{opacity:1}}
@keyframes compSlideUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:translateY(0)}}
@keyframes compSlideLeft{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:translateX(0)}}
@keyframes compRotate{from{opacity:0;transform:rotate(-15deg)}to{opacity:1;transform:rotate(0)}}
@keyframes compBounce{0%{transform:scale(0.3);opacity:0}50%{transform:scale(1.05)}70%{transform:scale(0.95)}100%{transform:scale(1);opacity:1}}
@keyframes compScale{from{opacity:0;transform:scale(0.5)}to{opacity:1;transform:scale(1)}}
</style>
</head>
<body>
${bodyContent}
${hasChart ? '<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"><\/script>' : ''}
${has3D ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"><\/script>' : ''}
<script>
// Re-initialize charts
${chartScripts.map(s => s.replace(/<\/?script>/gi, '')).join('\n')}
</script>
${has3D ? `<script>
// Re-initialize 3D
document.querySelectorAll('[data-3d]').forEach(function(el){
    var container = el.querySelector('.three-canvas-wrapper') || el;
    var type = el.dataset['3d'] || el.dataset.threeD;
    if(!type || !window.THREE) return;
    var w=container.clientWidth||400,h=container.clientHeight||300;
    var scene=new THREE.Scene();
    var camera=new THREE.PerspectiveCamera(50,w/h,0.1,1000);
    var renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
    renderer.setSize(w,h);renderer.setClearColor(0x0a0a15,1);
    container.innerHTML='';container.appendChild(renderer.domElement);
    var mesh;
    if(type==='cube')mesh=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),new THREE.MeshPhongMaterial({color:0x6c5ce7,specular:0xa855f7,shininess:80}));
    else if(type==='sphere')mesh=new THREE.Mesh(new THREE.SphereGeometry(1.5,32,32),new THREE.MeshPhongMaterial({color:0x00d68f}));
    else if(type==='card')mesh=new THREE.Mesh(new THREE.BoxGeometry(3,2,0.1),new THREE.MeshPhongMaterial({color:0x1e1e35}));
    if(mesh)scene.add(mesh);
    scene.add(new THREE.AmbientLight(0x404060,0.6));
    var dl=new THREE.DirectionalLight(0xffffff,1);dl.position.set(5,5,5);scene.add(dl);
    camera.position.z=5;
    (function animate(){requestAnimationFrame(animate);if(mesh){mesh.rotation.x+=0.005;mesh.rotation.y+=0.01;}renderer.render(scene,camera);})();
});
<\/script>` : ''}
</body>
</html>`;
        return html;
    }

    /* ── Update preview iframe ── */
    function update(canvasEl, theme) {
        const html = buildHTML(canvasEl, theme || 'dark');
        if (_sideFrame) {
            _sideFrame.srcdoc = html;
        }
    }

    function updateFull(canvasEl, theme) {
        const html = buildHTML(canvasEl, theme || 'dark');
        if (_fullFrame) {
            _fullFrame.srcdoc = html;
        }
    }

    /* ── Set responsive mode ── */
    function setMode(mode) {
        _mode = mode;
        if (_fullFrame) {
            _fullFrame.classList.remove('tablet', 'mobile');
            if (mode === 'tablet') _fullFrame.classList.add('tablet');
            if (mode === 'mobile') _fullFrame.classList.add('mobile');
        }
    }

    function getMode() { return _mode; }

    return { init, buildHTML, update, updateFull, setMode, getMode };
})();
