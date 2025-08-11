// main.js

const maxActive = 2; // Giới hạn số lượng hình được render cùng lúc
const activeCanvases = []; // Mảng theo dõi các canvas đang hoạt động

/**
 * Tạo một Sprite chứa nhãn văn bản.
 * @param {string} text - Nội dung chữ của nhãn (ví dụ: 'A', 'S').
 * @param {THREE.Vector3} position - Vị trí 3D của điểm cần gắn nhãn.
 * @param {number} fontSize - Kích thước font chữ trên canvas 2D (càng lớn càng nét).
 * @param {number} scale - Kích thước cuối cùng của nhãn trong không gian 3D.
 * @returns {THREE.Sprite} - Đối tượng Sprite đã được tạo.
 */
function createLabel(text, position, fontSize, scale) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    context.font = `Bold ${fontSize}px Arial`;
    const textMetrics = context.measureText(text);
    canvas.width = textMetrics.width;
    canvas.height = fontSize * 1.2;

    // Vẽ lại chữ lên canvas đã được điều chỉnh kích thước
    context.font = `Bold ${fontSize}px Arial`;
    context.fillStyle = "rgba(0, 0, 0, 1)";
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({
        map: texture,
        transparent: true
    });
    const sprite = new THREE.Sprite(spriteMaterial);

    sprite.scale.set(scale, (canvas.height / canvas.width) * scale, 1);
    sprite.position.copy(position).add(new THREE.Vector3(0, 0.15, 0));

    return sprite;
}


/**
 * Hàm vẽ cho Câu 1: Kim tự tháp
 * @param {HTMLElement} container - Element DOM để vẽ canvas vào.
 */
function cau1(container) {
    // --- Cấu hình cho hình chóp ---
    const pyramidHeight = 1.8;
    const pyramidBaseSize = 1.2;
    // --- Cấu hình cho nhãn điểm của Câu 1 ---
    const labelConfig = {
        fontSize: 60,
        scale: 0.1
    };

    // --- Thiết lập Scene, Camera, Renderer ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(400, 400);
    renderer.setClearColor('#ffffff', 1);
    container.appendChild(renderer.domElement);

    // --- Thiết lập OrbitControls ---
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 2;
    controls.maxDistance = 10;

    // --- Định nghĩa các điểm ---
    const S = new THREE.Vector3(0, pyramidHeight, 0);
    const A = new THREE.Vector3(-pyramidBaseSize, 0, pyramidBaseSize);
    const B = new THREE.Vector3(pyramidBaseSize, 0, pyramidBaseSize);
    const C = new THREE.Vector3(pyramidBaseSize, 0, -pyramidBaseSize);
    const D = new THREE.Vector3(-pyramidBaseSize, 0, -pyramidBaseSize);
    const O = new THREE.Vector3(0, 0, 0);
    const M = new THREE.Vector3().addVectors(C, D).multiplyScalar(0.5);

    // --- Định nghĩa vật liệu (Materials) ---
    const solidMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });
    const smMaterial = new THREE.LineBasicMaterial({ color: 0xff4500, linewidth: 2 });
    const dashedMaterial = new THREE.LineDashedMaterial({
        color: 0x0000ff,
        dashSize: 0.1,
        gapSize: 0.08,
    });

    // --- Tạo Group để chứa tất cả các đối tượng ---
    const pyramidGroup = new THREE.Group();
    scene.add(pyramidGroup);

    // --- Vẽ các đường thẳng ---
    const edges = [ S, A, S, B, S, C, S, D, A, B, B, C, C, D, D, A ];
    const edgeGeometry = new THREE.BufferGeometry().setFromPoints(edges);
    const edgeLines = new THREE.LineSegments(edgeGeometry, solidMaterial);
    pyramidGroup.add(edgeLines);
    
    const diagGeometryAC = new THREE.BufferGeometry().setFromPoints([A, C]);
    const lineAC = new THREE.Line(diagGeometryAC, dashedMaterial);
    lineAC.computeLineDistances();
    pyramidGroup.add(lineAC);

    const diagGeometryBD = new THREE.BufferGeometry().setFromPoints([B, D]);
    const lineBD = new THREE.Line(diagGeometryBD, dashedMaterial);
    lineBD.computeLineDistances();
    pyramidGroup.add(lineBD);
    
    const omGeometry = new THREE.BufferGeometry().setFromPoints([O, M]);
    const lineOM = new THREE.Line(omGeometry, dashedMaterial);
    lineOM.computeLineDistances();
    pyramidGroup.add(lineOM);

    const smGeometry = new THREE.BufferGeometry().setFromPoints([S, M]);
    const lineSM = new THREE.Line(smGeometry, smMaterial);
    pyramidGroup.add(lineSM);
    
    // --- Tạo các điểm VÀ NHÃN ---
    const points = { S, A, B, C, D, O, M };
    const pointMaterial = new THREE.PointsMaterial({ color: 0x000000, size: 0.08 });

    for (const name in points) {
        const pointGeometry = new THREE.BufferGeometry().setFromPoints([points[name]]);
        const point = new THREE.Points(pointGeometry, pointMaterial);
        pyramidGroup.add(point);

        const label = createLabel(name, points[name], labelConfig.fontSize, labelConfig.scale);
        pyramidGroup.add(label);
    }
    
    // --- Thiết lập vị trí Camera ---
    camera.position.set(0, 2.5, 4.5);
    camera.lookAt(scene.position);

    // --- Vòng lặp Animation ---
    function animate() {
        requestAnimationFrame(animate);
        controls.update(); 
        renderer.render(scene, camera);
    }
    animate();
}


/**
 * Hàm vẽ cho Câu 2: Hình thang cân 3D
 * @param {HTMLElement} container - Element DOM để vẽ canvas vào.
 */
function cau2(container) {
    // --- Cấu hình cho hình thang cân ---
    const config = {
        bottomBase: 2.2,
        topBase: 1.0,
        leg: 1.0,
        thickness: 0.01
    };
    // --- Cấu hình cho nhãn điểm của Câu 2 ---
    const labelConfig = {
        fontSize: 50,
        scale: 0.12
    };

    // --- Thiết lập Scene, Camera, Renderer ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(400, 400);
    renderer.setClearColor('#ffffff', 1);
    container.appendChild(renderer.domElement);

    // --- Ánh sáng ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 7.5);
    scene.add(dirLight);

    // --- Thiết lập OrbitControls ---
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // --- Tính toán các đỉnh của hình thang ---
    const halfBaseDiff = (config.bottomBase - config.topBase) / 2;
    if (config.leg < halfBaseDiff) {
        container.innerHTML = "<p style='padding: 20px; color: red;'>Lỗi: Kích thước không hợp lệ. Cạnh bên phải lớn hơn hoặc bằng một nửa hiệu của hai đáy.</p>";
        return;
    }
    const height = Math.sqrt(Math.pow(config.leg, 2) - Math.pow(halfBaseDiff, 2));
    const halfBottomBase = config.bottomBase / 2;
    const halfTopBase = config.topBase / 2;

    // --- Tạo hình dạng 2D của hình thang ---
    const trapezoidShape = new THREE.Shape();
    trapezoidShape.moveTo(-halfBottomBase, 0);
    trapezoidShape.lineTo(halfBottomBase, 0);
    trapezoidShape.lineTo(halfTopBase, height);
    trapezoidShape.lineTo(-halfTopBase, height);
    trapezoidShape.closePath();

    // --- Tạo khối 3D ---
    const extrudeSettings = {
        steps: 1,
        depth: config.thickness,
        bevelEnabled: false
    };
    const geometry = new THREE.ExtrudeGeometry(trapezoidShape, extrudeSettings);
    geometry.center();

    // --- Tạo vật thể (Mesh) ---
    const material = new THREE.MeshStandardMaterial({ color: 0x007bff, roughness: 0.4, metalness: 0.1 });
    const trapezoidMesh = new THREE.Mesh(geometry, material);
    scene.add(trapezoidMesh);

    // --- Tạo các điểm và nhãn ---
    const centerOffset = new THREE.Vector3(0, -height / 2, -config.thickness / 2);
    const points = {
        A: new THREE.Vector3(-halfTopBase, height, 0).add(centerOffset),
        B: new THREE.Vector3(halfTopBase, height, 0).add(centerOffset),
        C: new THREE.Vector3(halfBottomBase, 0, 0).add(centerOffset),
        D: new THREE.Vector3(-halfBottomBase, 0, 0).add(centerOffset),
        H: new THREE.Vector3(-halfTopBase, 0, 0).add(centerOffset)
    };

    const pointMaterial = new THREE.PointsMaterial({ color: 0x000000, size: 0.06 });
    for (const name in points) {
        const pointGeometry = new THREE.BufferGeometry().setFromPoints([points[name]]);
        const point = new THREE.Points(pointGeometry, pointMaterial);
        scene.add(point);

        const label = createLabel(name, points[name], labelConfig.fontSize, labelConfig.scale);
        if (name === 'H') {
            label.position.y -= 0.25; 
        }
        scene.add(label);
    }

    // --- Vẽ các đường cao ---
    const heightLineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
    const A_front = points.A;
    const B_front = points.B;
    const H_front = points.H;
    const K_front = new THREE.Vector3(halfTopBase, 0, 0).add(centerOffset);
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([A_front, H_front]), heightLineMaterial));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([B_front, K_front]), heightLineMaterial));

    const z_shift = new THREE.Vector3(0, 0, config.thickness);
    const A_back = A_front.clone().add(z_shift);
    const B_back = B_front.clone().add(z_shift);
    const H_back = H_front.clone().add(z_shift);
    const K_back = K_front.clone().add(z_shift);
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([A_back, H_back]), heightLineMaterial));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([B_back, K_back]), heightLineMaterial));

    // --- Thiết lập Camera ---
    camera.position.set(0, 0, 3.5);
    camera.lookAt(scene.position);

    // --- Vòng lặp Animation ---
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();
}

/**
 * Hàm vẽ cho Câu 3: Ngôi nhà 3D
 * @param {HTMLElement} container - Element DOM để vẽ canvas vào.
 */
function cau3(container) {
    // --- Cấu hình cho ngôi nhà ---
    const config = {
        bodyWidth: 2.5,
        bodyHeight: 1.5,
        bodyDepth: 3.5,
        roofHeight: 1.0,
    };
    // --- Cấu hình cho nhãn điểm của Câu 3 ---
    const labelConfig = {
        fontSize: 70,
        scale: 0.15
    };

    // --- Thiết lập Scene, Camera, Renderer ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(400, 400);
    renderer.setClearColor('#ffffff', 1);
    container.appendChild(renderer.domElement);

    // --- Ánh sáng ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 7.5);
    scene.add(dirLight);

    // --- Thiết lập OrbitControls ---
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // --- Tạo Group để chứa toàn bộ ngôi nhà ---
    const houseGroup = new THREE.Group();
    scene.add(houseGroup);

    // --- Vẽ thân nhà ---
    const bodyGeometry = new THREE.BoxGeometry(config.bodyWidth, config.bodyHeight, config.bodyDepth);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xdc5543 });
    const houseBody = new THREE.Mesh(bodyGeometry, bodyMaterial);
    houseBody.position.y = config.bodyHeight / 2;
    houseGroup.add(houseBody);

    // --- Vẽ mái nhà ---
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-config.bodyWidth / 2, 0);
    roofShape.lineTo(config.bodyWidth / 2, 0);
    roofShape.lineTo(0, config.roofHeight);
    roofShape.closePath();
    const extrudeSettings = {
        steps: 1,
        depth: config.bodyDepth,
        bevelEnabled: false
    };
    const roofGeometry = new THREE.ExtrudeGeometry(roofShape, extrudeSettings);
    const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x6b6b6b });
    const houseRoof = new THREE.Mesh(roofGeometry, roofMaterial);
    houseRoof.position.set(0, config.bodyHeight, -config.bodyDepth / 2);
    houseGroup.add(houseRoof);

    // --- Tạo các điểm và nhãn O, A, B ---
    const points = {
        O: new THREE.Vector3(0, config.bodyHeight + config.roofHeight, config.bodyDepth / 2),
        A: new THREE.Vector3(-config.bodyWidth / 2, config.bodyHeight, config.bodyDepth / 2),
        B: new THREE.Vector3(config.bodyWidth / 2, config.bodyHeight, config.bodyDepth / 2)
    };

    const pointMaterial = new THREE.PointsMaterial({ color: 0x000000, size: 0.08 });
    for (const name in points) {
        const pointGeometry = new THREE.BufferGeometry().setFromPoints([points[name]]);
        const point = new THREE.Points(pointGeometry, pointMaterial);
        houseGroup.add(point);

        const label = createLabel(name, points[name], labelConfig.fontSize, labelConfig.scale);
        if(name === 'O') label.position.y += 0.1;
        if(name === 'A') label.position.x -= 0.15;
        if(name === 'B') label.position.x += 0.15;
        houseGroup.add(label);
    }
    
    // --- Vẽ đường viền cho tam giác OAB ---
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x33ff33, linewidth: 3 });
    const lineGeometry = new THREE.BufferGeometry().setFromPoints([points.A, points.O, points.B, points.A]);
    const line = new THREE.Line(lineGeometry, lineMaterial);
    houseGroup.add(line);

    // --- Thiết lập Camera ---
    camera.position.set(3, 3, 5);
    camera.lookAt(scene.position);

    // --- Vòng lặp Animation ---
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();
}

/**
 * Hàm vẽ cho Câu 4: Cây cột và bóng
 * @param {HTMLElement} container - Element DOM để vẽ canvas vào.
 */
function cau4(container) {
    // --- Cấu hình cho bài toán ---
    const config = {
        poleLength: 10,
        groundAngle: 60,
        shadowLength: 12,
    };
    // --- Cấu hình cho nhãn điểm của Câu 4 ---
    const labelConfig = {
        fontSize: 80,
        scale: 0.95
    };
    // --- Cấu hình cho cảnh (camera, mặt trời) ---
    const sceneConfig = {
        cameraPosition: new THREE.Vector3(-10, 20, 20),
        sunDistance: 3 // Khoảng cách từ điểm A đến mặt trời
    };

    // --- Thiết lập Scene, Camera, Renderer ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(400, 400);
    renderer.setClearColor('#ffffff', 1);
    container.appendChild(renderer.domElement);

    // --- Ánh sáng ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    // --- Thiết lập OrbitControls ---
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // --- Vẽ mặt đất ---
    const groundGeometry = new THREE.PlaneGeometry(40, 40);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, side: THREE.DoubleSide });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2; // Xoay mặt phẳng để nó nằm ngang
    scene.add(ground);

    // --- Tính toán tọa độ các điểm ---
    const groundAngleRad = config.groundAngle * Math.PI / 180;
    const height_AH = config.poleLength * Math.sin(groundAngleRad);
    const proj_BH = config.poleLength * Math.cos(groundAngleRad);
    
    // Giả định góc HBC là 145 độ để dựng hình
    const angle_HBC_rad = 145 * Math.PI / 180;

    // ĐỘ CAO NHỎ ĐỂ TRÁNH Z-FIGHTING (chồng lấn hình ảnh)
    const yOffset = 0.02; 

    // Các điểm trên mặt đất được nâng lên một chút
    const B = new THREE.Vector3(0, yOffset, 0);
    const H = new THREE.Vector3(-proj_BH, yOffset, 0);
    const C = new THREE.Vector3(
        config.shadowLength * Math.cos(angle_HBC_rad),
        yOffset,
        config.shadowLength * Math.sin(angle_HBC_rad)
    );
    // Điểm A không cần nâng
    const A = new THREE.Vector3(-proj_BH, height_AH, 0);


    // --- Vẽ các đối tượng (Tất cả là nét liền) ---
    const poleMaterial = new THREE.LineBasicMaterial({ color: 0x8B4513, linewidth: 5 });
    const heightMaterial = new THREE.LineBasicMaterial({ color: 0x0000ff, linewidth: 2 });
    const shadowMaterial = new THREE.LineBasicMaterial({ color: 0x666666, linewidth: 4 });
    const rayMaterial = new THREE.LineBasicMaterial({ color: 0xffd700, linewidth: 3 });
    const groundLineMaterial = new THREE.LineBasicMaterial({ color: 0x009933, linewidth: 3 }); // Cho đường HC và HB, làm dày hơn

    // Nối A với các điểm trên mặt đất (dùng điểm gốc, không nâng, để đường thẳng chạm đúng mặt đất)
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([A, new THREE.Vector3(B.x, 0, B.z)]), poleMaterial));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([A, new THREE.Vector3(H.x, 0, H.z)]), heightMaterial));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([A, new THREE.Vector3(C.x, 0, C.z)]), rayMaterial));
    
    // Nối các điểm trên mặt đất (dùng điểm đã được nâng để đường thẳng nổi lên trên)
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([B, C]), shadowMaterial));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([H, C]), groundLineMaterial));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([H, B]), groundLineMaterial)); // THÊM ĐƯỜNG HB

    // --- Vẽ mặt trời ---
    const sunDirection = new THREE.Vector3().subVectors(A, C).normalize();
    const sunPosition = new THREE.Vector3().copy(A).add(sunDirection.multiplyScalar(sceneConfig.sunDistance));
    const sunGeom = new THREE.SphereGeometry(0.8, 32, 16);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffd700 });
    const sun = new THREE.Mesh(sunGeom, sunMaterial);
    sun.position.copy(sunPosition);
    scene.add(sun);

    // --- Thêm các điểm và nhãn ---
    const points = { A, B, C, H };
    const pointMaterial = new THREE.PointsMaterial({ color: 0x000000, size: 0.15 });
    for (const name in points) {
        const pointGeom = new THREE.BufferGeometry().setFromPoints([points[name]]);
        const point = new THREE.Points(pointGeom, pointMaterial);
        scene.add(point);

        const label = createLabel(name, points[name], labelConfig.fontSize, labelConfig.scale);
        // Nhãn đã được nâng lên cùng với điểm nên không cần điều chỉnh thêm
        scene.add(label);
    }

    // --- Thiết lập Camera ---
    camera.position.copy(sceneConfig.cameraPosition);
    camera.lookAt(scene.position);

    // --- Vòng lặp Animation ---
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();
}
function cau5(container) {
    // --- Cấu hình cho lăng trụ ---
    const config = {
        sideLength: 2.0, // Cạnh đáy hình vuông
        height: 3.0,     // Chiều cao lăng trụ
        slant: 1.0       // Độ nghiêng
    };

    const labelConfig = {
        fontSize: 60,
        scale: 0.15
    };

    // --- Scene, Camera, Renderer ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(400, 400);
    renderer.setClearColor('#ffffff', 1);
    container.appendChild(renderer.domElement);

    // --- Ánh sáng ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(5, 10, 7.5);
    scene.add(dirLight);

    // --- Điều khiển ---
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // --- Nhóm chính ---
    const prismGroup = new THREE.Group();
    scene.add(prismGroup);

    // --- Tính đỉnh ---
    const s = config.sideLength / 2;
    const h = config.height;
    const slant = config.slant;

    const vertices = {
        "A'": new THREE.Vector3(-s, 0, s),
        "B'": new THREE.Vector3(s, 0, s),
        "C'": new THREE.Vector3(s, 0, -s),
        "D'": new THREE.Vector3(-s, 0, -s),
        "A": new THREE.Vector3(-s, h, s - slant),
        "B": new THREE.Vector3(s, h, s - slant),
        "C": new THREE.Vector3(s, h, -s - slant),
        "D": new THREE.Vector3(-s, h, -s - slant)
    };

    // --- Khung lăng trụ ---
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });
    const edgePoints = [
        vertices["A'"], vertices["B'"], vertices["B'"], vertices["C'"],
        vertices["C'"], vertices["D'"], vertices["D'"], vertices["A'"],
        vertices["A"], vertices["B"], vertices["B"], vertices["C"],
        vertices["C"], vertices["D"], vertices["D"], vertices["A"],
        vertices["A"], vertices["A'"], vertices["B"], vertices["B'"],
        vertices["C"], vertices["C'"], vertices["D"], vertices["D'"]
    ];
    prismGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edgePoints), edgeMaterial));

    // --- Đường đặc biệt ---
    const specialLineMaterial = {
        BK: new THREE.LineBasicMaterial({ color: 0xff00ff, linewidth: 2 }),
        CH: new THREE.LineBasicMaterial({ color: 0x00ffff, linewidth: 2 })
    };

    // BK ⟂ CC'
    const v_C = vertices["C"];
    const v_C_prime = vertices["C'"];
    const v_B = vertices["B"];
    const dir_CCp = new THREE.Vector3().subVectors(v_C_prime, v_C);
    const t_k = new THREE.Vector3().subVectors(v_B, v_C).dot(dir_CCp) / dir_CCp.lengthSq();
    const K = new THREE.Vector3().copy(v_C).addScaledVector(dir_CCp, t_k);
    vertices["K"] = K;
    prismGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([v_B, K]), specialLineMaterial.BK));

    // C'H ⟂ BC
    const dir_BC = new THREE.Vector3().subVectors(v_C, v_B);
    const t_h = new THREE.Vector3().subVectors(v_C_prime, v_B).dot(dir_BC) / dir_BC.lengthSq();
    const H = new THREE.Vector3().copy(v_B).addScaledVector(dir_BC, t_h);
    vertices["H"] = H;
    prismGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([v_C_prime, H]), specialLineMaterial.CH));

    // --- Hàm vẽ ký hiệu vuông góc ---
    function drawRightAngleSymbol(p, dir1, dir2, size, color) {
        // Chuẩn hóa
        const u = dir1.clone().normalize().multiplyScalar(size);
        const v = dir2.clone().normalize().multiplyScalar(size);
        const geom = new THREE.BufferGeometry().setFromPoints([
            p.clone(),
            p.clone().add(u),
            p.clone().add(u).add(v),
            p.clone().add(v),
            p.clone() // đóng lại hình
        ]);
        const mat = new THREE.LineBasicMaterial({ color: color, linewidth: 2 });
        return new THREE.Line(geom, mat);
    }

    // --- Thêm ký hiệu vuông góc ---
    // BK ⟂ CC'
    const symbol_BK = drawRightAngleSymbol(K, v_B.clone().sub(K), v_C.clone().sub(K), 0.2, 0xff00ff);
    prismGroup.add(symbol_BK);

    // C'H ⟂ BC
    const symbol_CH = drawRightAngleSymbol(H, v_C_prime.clone().sub(H), v_B.clone().sub(H), 0.2, 0x00ffff);
    prismGroup.add(symbol_CH);

    // --- Điểm và nhãn ---
    const pointMaterial = new THREE.PointsMaterial({ color: 0x000000, size: 0.08 });
    for (const name in vertices) {
        const pointGeom = new THREE.BufferGeometry().setFromPoints([vertices[name]]);
        prismGroup.add(new THREE.Points(pointGeom, pointMaterial));
        const label = createLabel(name, vertices[name], labelConfig.fontSize, labelConfig.scale);
        prismGroup.add(label);
    }

    // --- Camera ---
    camera.position.set(4, 8, 6);
    camera.lookAt(scene.position);

    // --- Render loop ---
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();
}

function cau6(container) {
    // --- Cấu hình cho hình chóp cụt ---
    const config = {
        bottomSide: 3.0, // Cạnh đáy lớn ABCD
        topSide: 1.5,    // Cạnh đáy nhỏ A'B'C'D'
        height: 2.0      // Chiều cao OO'
    };

    const labelConfig = {
        fontSize: 60,
        scale: 0.15
    };

    const sceneConfig = {
        cameraPosition: new THREE.Vector3(0, 4, 7)
    };

    // --- Thiết lập Scene, Camera, Renderer ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(400, 400);
    renderer.setClearColor('#ffffff', 1);
    container.appendChild(renderer.domElement);

    // --- Ánh sáng ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(5, 10, 7.5);
    scene.add(dirLight);

    // --- OrbitControls ---
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // --- Group ---
    const frustumGroup = new THREE.Group();
    scene.add(frustumGroup);

    // --- Tính các đỉnh ---
    const s_bot = config.bottomSide / 2;
    const s_top = config.topSide / 2;
    const h = config.height;

    const vertices = {
        // Đáy dưới (y=0)
        'A': new THREE.Vector3(-s_bot, 0, s_bot),
        'B': new THREE.Vector3(s_bot, 0, s_bot),
        'C': new THREE.Vector3(s_bot, 0, -s_bot),
        'D': new THREE.Vector3(-s_bot, 0, -s_bot),
        // Đáy trên (y=h)
        "A'": new THREE.Vector3(-s_top, h, s_top),
        "B'": new THREE.Vector3(s_top, h, s_top),
        "C'": new THREE.Vector3(s_top, h, -s_top),
        "D'": new THREE.Vector3(-s_top, h, -s_top),
        // Các điểm đặc biệt
        'O': new THREE.Vector3(0, 0, 0),
        "O'": new THREE.Vector3(0, h, 0),
        'M': new THREE.Vector3(s_bot, 0, 0),
        "M'": new THREE.Vector3(s_top, h, 0)
    };

    // H là hình chiếu của M' xuống OM
    vertices['H'] = new THREE.Vector3(vertices["M'"].x, 0, 0);

    // --- Khung chóp cụt ---
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });
    const edgePoints = [
        // Đáy dưới
        vertices["A"], vertices["B"], vertices["B"], vertices["C"],
        vertices["C"], vertices["D"], vertices["D"], vertices["A"],
        // Đáy trên
        vertices["A'"], vertices["B'"], vertices["B'"], vertices["C'"],
        vertices["C'"], vertices["D'"], vertices["D'"], vertices["A'"],
        // Cạnh bên
        vertices["A"], vertices["A'"], vertices["B"], vertices["B'"],
        vertices["C"], vertices["C'"], vertices["D"], vertices["D'"]
    ];
    frustumGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edgePoints), edgeMaterial));

    // --- Đường đặc biệt ---
    const solidSpecialMaterial = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 }); // nét liền xanh
    const dashedSpecialMaterial = new THREE.LineDashedMaterial({ color: 0x000000, dashSize: 0.1, gapSize: 0.08 }); // nét đứt đỏ

    // MM' (nét liền xanh)
    frustumGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([vertices["M"], vertices["M'"]]), solidSpecialMaterial));

    // O'M' (nét liền xanh)
    frustumGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([vertices["O'"], vertices["M'"]]), solidSpecialMaterial));

    // OO' (nét đứt đỏ)
    const lineOO = new THREE.Line(new THREE.BufferGeometry().setFromPoints([vertices["O"], vertices["O'"]]), dashedSpecialMaterial);
    lineOO.computeLineDistances();
    frustumGroup.add(lineOO);

    // OM (nét đứt đỏ)
    const lineOM = new THREE.Line(new THREE.BufferGeometry().setFromPoints([vertices["O"], vertices["M"]]), dashedSpecialMaterial);
    lineOM.computeLineDistances();
    frustumGroup.add(lineOM);

    // M'H (nét đứt đỏ)
    const lineMH = new THREE.Line(new THREE.BufferGeometry().setFromPoints([vertices["M'"], vertices["H"]]), dashedSpecialMaterial);
    lineMH.computeLineDistances();
    frustumGroup.add(lineMH);

    // --- Điểm và nhãn (chỉ giữ O, O', M, M', H) ---
    const pointMaterial = new THREE.PointsMaterial({ color: 0x000000, size: 0.08 });
    const keepLabels = ['O', "O'", 'M', "M'", 'H'];

    for (const name in vertices) {
        const pointGeom = new THREE.BufferGeometry().setFromPoints([vertices[name]]);
        frustumGroup.add(new THREE.Points(pointGeom, pointMaterial));

        if (keepLabels.includes(name)) {
            const label = createLabel(name, vertices[name], labelConfig.fontSize, labelConfig.scale);
            frustumGroup.add(label);
        }
    }

    // --- Camera ---
    camera.position.copy(sceneConfig.cameraPosition);
    camera.lookAt(scene.position);

    // --- Animation loop ---
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();
}



/**
 * Quản lý việc hiển thị và xóa các scene
 * @param {string} canvasId - ID của canvas container ('canvas_c1', 'canvas_c2', ...).
 * @param {Function} drawFunction - Hàm để vẽ scene (cau1, cau2, ...).
 */
function renderScene(canvasId, drawFunction) {
    const container = document.getElementById(canvasId);

    if (activeCanvases.includes(container)) {
        console.log("Canvas đã được render.");
        return;
    }

    if (activeCanvases.length >= maxActive) {
        const oldestContainer = activeCanvases.shift();
        oldestContainer.innerHTML = '';
        console.log(`Đã xóa canvas cũ: ${oldestContainer.id}`);
    }

    activeCanvases.push(container);
    drawFunction(container);
    console.log(`Đã render canvas mới: ${container.id}. Active:`, activeCanvases.map(c => c.id));
}

// --- Gán sự kiện cho các nút ---
document.getElementById("btn_c1").addEventListener("click", () => renderScene("canvas_c1", cau1));
document.getElementById("btn_c2").addEventListener("click", () => renderScene("canvas_c2", cau2));
document.getElementById("btn_c3").addEventListener("click", () => renderScene("canvas_c3", cau3));
document.getElementById("btn_c4").addEventListener("click", () => renderScene("canvas_c4", cau4));
document.getElementById("btn_c5").addEventListener("click", () => renderScene("canvas_c5", cau5));
document.getElementById("btn_c6").addEventListener("click", () => renderScene("canvas_c6", cau6));


