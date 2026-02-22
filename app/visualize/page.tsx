"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";

/* ─── Flask segmentation backend (from .env.local) ─── */
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function VisualizePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [activeCategory, setActiveCategory] = useState("Walls");
  const [showWallSelector, setShowWallSelector] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isApplyingTexture, setIsApplyingTexture] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<{
    [key: string]: string;
  }>({});
  const [segResults, setSegResults] = useState<any>(null);
  const [appliedTextures, setAppliedTextures] = useState<{
    [key: string]: number | null;
  }>({
    leftWall: null,
    rightWall: null,
    frontWall: null,
    backWall: null,
    floor: null,
    ceiling: null,
  });
  const [meshRefs, setMeshRefs] = useState<{
    leftWall: THREE.Mesh | null;
    rightWall: THREE.Mesh | null;
    frontWall: THREE.Mesh | null;
    backWall: THREE.Mesh | null;
    floor: THREE.Mesh | null;
    ceiling: THREE.Mesh | null;
  }>({
    leftWall: null,
    rightWall: null,
    frontWall: null,
    backWall: null,
    floor: null,
    ceiling: null,
  });

  // Static product data
  const categories = ["Walls", "Ceiling", "Floor"];
  
  const products = {
    Walls: [
      {
        id: 1,
        name: "Engineered Wood",
        description: "Engineered Wood Engineered Wood",
        image: "/assets/wall1.jpg",
      },
      {
        id: 2,
        name: "Engineered Wood",
        description: "Engineered Wood Engineered Wood",
        image: "/assets/wall2.jpg",
      },
      {
        id: 3,
        name: "Engineered Wood",
        description: "Engineered Wood Engineered Wood",
        image: "/assets/wall3.jpg",
      },
    ],
    Ceiling: [
      {
        id: 4,
        name: "Ceiling Design 1",
        description: "Premium Ceiling Material",
        image: "/assets/wall1.jpg",
      },
      {
        id: 5,
        name: "Ceiling Design 2",
        description: "Modern Ceiling Style",
        image: "/assets/wall2.jpg",
      },
      {
        id: 6,
        name: "Ceiling Design 3",
        description: "Classic Ceiling Look",
        image: "/assets/wall3.jpg",
      },
    ],
    Floor: [
      {
        id: 7,
        name: "Floor Design 1",
        description: "Premium Floor Material",
        image: "/assets/carpet1.webp",
      },
      {
        id: 8,
        name: "Floor Design 2",
        description: "Modern Floor Style",
        image: "/assets/carpet2.webp",
      },
      {
        id: 9,
        name: "Floor Design 3",
        description: "Classic Floor Look",
        image: "/assets/carpet3.webp",
      },
    ],
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // Get uploaded images from localStorage
    const storedImages = localStorage.getItem("roomImages");
    const uploadedImagesData: { [key: string]: string } = storedImages
      ? JSON.parse(storedImages)
      : {};
    
    // Get segmentation results from localStorage
    const storedSeg = localStorage.getItem("segResults");
    const segData = storedSeg ? JSON.parse(storedSeg) : null;
    
    // Store in state for later use
    setUploadedImages(uploadedImagesData);
    setSegResults(segData);

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1.6, 0); // Eye level height

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.domElement.tabIndex = 1; // Make canvas focusable
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    renderer.domElement.style.zIndex = '0';
    containerRef.current.appendChild(renderer.domElement);

    // Focus on canvas so keyboard events work immediately
    renderer.domElement.focus();

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(0, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xffeedd, 0.4);
    pointLight.position.set(0, 5, 0);
    scene.add(pointLight);

    // Room dimensions
    const roomWidth = 8;
    const roomHeight = 5;
    const roomDepth = 8;

    // Texture loader
    const textureLoader = new THREE.TextureLoader();

    // Function to create material with texture or default color
    const createWallMaterial = (imageName: string, defaultColor: number) => {
      if (uploadedImagesData[imageName]) {
        const texture = textureLoader.load(uploadedImagesData[imageName]);
        return new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.8,
          metalness: 0.2,
        });
      } else {
        return new THREE.MeshStandardMaterial({
          color: defaultColor,
          roughness: 0.8,
          metalness: 0.2,
        });
      }
    };

    // Back Wall (Front Wall uploaded image)
    const backWallGeometry = new THREE.PlaneGeometry(roomWidth, roomHeight);
    const backWall = new THREE.Mesh(
      backWallGeometry,
      createWallMaterial("Front Wall", 0xe8dcc8)
    );
    backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Front Wall (Back Wall uploaded image)
    const frontWallGeometry = new THREE.PlaneGeometry(roomWidth, roomHeight);
    const frontWall = new THREE.Mesh(
      frontWallGeometry,
      createWallMaterial("Back Wall", 0xe8dcc8)
    );
    frontWall.position.set(0, roomHeight / 2, roomDepth / 2);
    frontWall.rotation.y = Math.PI;
    frontWall.receiveShadow = true;
    scene.add(frontWall);

    // Left Wall
    const leftWallGeometry = new THREE.PlaneGeometry(roomDepth, roomHeight);
    const leftWall = new THREE.Mesh(
      leftWallGeometry,
      createWallMaterial("Left Wall", 0xe8dcc8)
    );
    leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Right Wall
    const rightWallGeometry = new THREE.PlaneGeometry(roomDepth, roomHeight);
    const rightWall = new THREE.Mesh(
      rightWallGeometry,
      createWallMaterial("Right Wall", 0xe8dcc8)
    );
    rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    // Floor
    const floorGeometry = new THREE.PlaneGeometry(roomWidth, roomDepth);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4b896,
      roughness: 0.9,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // Ceiling
    const ceilingGeometry = new THREE.PlaneGeometry(roomWidth, roomDepth);
    const ceilingMaterial = uploadedImagesData["Ceiling"]
      ? new THREE.MeshStandardMaterial({
          map: textureLoader.load(uploadedImagesData["Ceiling"]),
          roughness: 0.7,
          metalness: 0.1,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.7,
          metalness: 0.1,
        });
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = roomHeight;
    ceiling.receiveShadow = true;
    scene.add(ceiling);

    // Store mesh references for texture updates
    setMeshRefs({
      leftWall,
      rightWall,
      frontWall,
      backWall,
      floor,
      ceiling,
    });

    // Mouse controls for camera rotation
    let isMouseDown = false;
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;
    let currentRotationX = 0;
    let currentRotationY = 0;

    const onMouseDown = (event: MouseEvent) => {
      isMouseDown = true;
      mouseX = event.clientX;
      mouseY = event.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!isMouseDown) return;

      const deltaX = event.clientX - mouseX;
      const deltaY = event.clientY - mouseY;

      mouseX = event.clientX;
      mouseY = event.clientY;

      targetRotationY += deltaX * 0.003;
      targetRotationX += deltaY * 0.003;

      // Limit vertical rotation
      targetRotationX = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, targetRotationX));
    };

    const onMouseUp = () => {
      isMouseDown = false;
      renderer.domElement.style.cursor = 'grab';
    };

    const onMouseLeave = () => {
      isMouseDown = false;
      renderer.domElement.style.cursor = 'grab';
    };

    // Touch controls for mobile
    let touchStartX = 0;
    let touchStartY = 0;

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    };

    const onTouchMove = (event: TouchEvent) => {
      event.preventDefault();
      const touch = event.touches[0];

      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      touchStartX = touch.clientX;
      touchStartY = touch.clientY;

      targetRotationY += deltaX * 0.003;
      targetRotationX += deltaY * 0.003;

      // Limit vertical rotation
      targetRotationX = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, targetRotationX));
    };

    // Set cursor style
    renderer.domElement.style.cursor = 'grab';

    // Add event listeners
    renderer.domElement.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    renderer.domElement.addEventListener("mouseleave", onMouseLeave);
    renderer.domElement.addEventListener("touchstart", onTouchStart);
    renderer.domElement.addEventListener("touchmove", onTouchMove, {
      passive: false,
    });

    // Keyboard controls for movement
    const keys: { [key: string]: boolean } = {};
    const moveSpeed = 0.08;

    const onKeyDown = (event: KeyboardEvent) => {
      keys[event.key.toLowerCase()] = true;
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keys[event.key.toLowerCase()] = false;
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);

      // Smooth camera rotation
      currentRotationX += (targetRotationX - currentRotationX) * 0.15;
      currentRotationY += (targetRotationY - currentRotationY) * 0.15;

      // Apply rotation to camera
      camera.rotation.order = "YXZ";
      camera.rotation.x = currentRotationX;
      camera.rotation.y = currentRotationY;

      // Keyboard movement
      const forward = new THREE.Vector3();
      const right = new THREE.Vector3();
      
      // Get camera direction
      camera.getWorldDirection(forward);
      forward.y = 0; // Keep movement horizontal
      forward.normalize();
      
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      
      const moveVector = new THREE.Vector3();
      
      if (keys["w"] || keys["arrowup"]) {
        moveVector.add(forward.clone().multiplyScalar(moveSpeed));
      }
      if (keys["s"] || keys["arrowdown"]) {
        moveVector.add(forward.clone().multiplyScalar(-moveSpeed));
      }
      if (keys["a"] || keys["arrowleft"]) {
        moveVector.add(right.clone().multiplyScalar(-moveSpeed));
      }
      if (keys["d"] || keys["arrowright"]) {
        moveVector.add(right.clone().multiplyScalar(moveSpeed));
      }
      if (keys[" "] || keys["space"]) {
        moveVector.y += moveSpeed;
      }
      if (keys["shift"]) {
        moveVector.y -= moveSpeed;
      }

      camera.position.add(moveVector);

      // Keep camera within room bounds
      camera.position.x = Math.max(-roomWidth / 2 + 0.5, Math.min(roomWidth / 2 - 0.5, camera.position.x));
      camera.position.z = Math.max(-roomDepth / 2 + 0.5, Math.min(roomDepth / 2 - 0.5, camera.position.z));
      camera.position.y = Math.max(0.5, Math.min(roomHeight - 0.5, camera.position.y));

      renderer.render(scene, camera);
    };

    animate();

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      renderer.domElement.removeEventListener("mouseleave", onMouseLeave);
      renderer.domElement.removeEventListener("touchstart", onTouchStart);
      renderer.domElement.removeEventListener("touchmove", onTouchMove);

      if (containerRef.current && renderer.domElement.parentNode) {
        containerRef.current.removeChild(renderer.domElement);
      }

      // Dispose of geometries and materials
      backWallGeometry.dispose();
      frontWallGeometry.dispose();
      leftWallGeometry.dispose();
      rightWallGeometry.dispose();
      floorGeometry.dispose();
      ceilingGeometry.dispose();
      floorMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  // Handle product click
  const handleProductClick = (product: any, category: string) => {
    if (category === "Walls") {
      // Show wall selector for walls
      setSelectedProduct(product);
      setShowWallSelector(true);
    } else if (category === "Floor") {
      // Apply directly to floor
      applyTextureToSurface("floor", product.image, product.id);
    } else if (category === "Ceiling") {
      // Apply directly to ceiling
      applyTextureToSurface("ceiling", product.image, product.id);
    }
  };

  /* ── Convert data URL to Blob ── */
  const dataURLtoBlob = (dataUrl: string): Blob => {
    const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)?.[1] || "image/png";
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new Blob([u8arr], { type: mime });
  };

  /* ── Map surface key → uploaded image key ── */
  const surfaceToUploadKey = (surface: string): string => {
    const map: { [key: string]: string } = {
      leftWall: "Left Wall",
      rightWall: "Right Wall",
      frontWall: "Front Wall",
      backWall: "Back Wall",
      ceiling: "Ceiling",
      floor: "Floor",
    };
    return map[surface] || surface;
  };

  /* ── Direct texture application (no segmentation) ── */
  const applyTextureDirect = (
    surface: string,
    imageUrl: string,
    productId: number
  ) => {
    const textureLoader = new THREE.TextureLoader();
    const texture = textureLoader.load(imageUrl);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.8,
      metalness: 0.2,
    });
    const meshKey = surface as keyof typeof meshRefs;
    if (meshRefs[meshKey]) {
      if (meshRefs[meshKey]!.material instanceof THREE.Material) {
        meshRefs[meshKey]!.material.dispose();
      }
      meshRefs[meshKey]!.material = material;
      setAppliedTextures((prev) => ({ ...prev, [surface]: productId }));
    }
  };

  // Apply texture to specific surface (with segmentation if available)
  const applyTextureToSurface = async (
    surface: string,
    imageUrl: string,
    productId: number
  ) => {
    const meshKey = surface as keyof typeof meshRefs;
    if (!meshRefs[meshKey]) return;

    // Get the original room image for this surface
    const uploadedImageKey = surfaceToUploadKey(surface);
    const originalImage = uploadedImages[uploadedImageKey];

    if (originalImage) {
      // Try segmentation-based blending
      setIsApplyingTexture(true);
      try {
        const fd = new FormData();
        fd.append("image", dataURLtoBlob(originalImage), "room.jpg");

        // Load product texture as blob
        const texRes = await fetch(imageUrl);
        const texBlob = await texRes.blob();
        fd.append("texture", texBlob, "texture.jpg");

        fd.append("target", surface.includes("floor") ? "floor" : "wall");
        fd.append("blend", "multiply");
        fd.append("opacity", "0.92");

        const res = await fetch(`${API_BASE}/api/overlay`, {
          method: "POST",
          body: fd,
        });
        const data = await res.json();

        if (!data.success) throw new Error(data.error);

        // Use the blended result as texture
        const blendedDataUrl = `data:image/png;base64,${data.result}`;
        const textureLoader = new THREE.TextureLoader();
        const texture = textureLoader.load(blendedDataUrl);
        const material = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.8,
          metalness: 0.2,
        });

        if (meshRefs[meshKey]!.material instanceof THREE.Material) {
          meshRefs[meshKey]!.material.dispose();
        }
        meshRefs[meshKey]!.material = material;
        setAppliedTextures((prev) => ({ ...prev, [surface]: productId }));
      } catch (e) {
        console.error("Segmentation overlay failed, using direct texture:", e);
        applyTextureDirect(surface, imageUrl, productId);
      } finally {
        setIsApplyingTexture(false);
      }
    } else {
      // No original image available, apply directly
      applyTextureDirect(surface, imageUrl, productId);
    }
  };

  // Remove texture and restore to uploaded image or default
  const removeTexture = (surface: string) => {
    const meshKey = surface as keyof typeof meshRefs;
    if (meshRefs[meshKey]) {
      // Dispose old material
      if (meshRefs[meshKey]!.material instanceof THREE.Material) {
        meshRefs[meshKey]!.material.dispose();
      }

      // Check if there's an uploaded image for this surface
      let uploadedImageKey = "";
      if (surface === "leftWall") uploadedImageKey = "Left Wall";
      else if (surface === "rightWall") uploadedImageKey = "Right Wall";
      else if (surface === "frontWall") uploadedImageKey = "Front Wall";
      else if (surface === "backWall") uploadedImageKey = "Back Wall";
      else if (surface === "ceiling") uploadedImageKey = "Ceiling";
      else if (surface === "floor") uploadedImageKey = "Floor";

      let defaultMaterial;
      const textureLoader = new THREE.TextureLoader();

      // Check if uploaded image exists
      if (uploadedImages[uploadedImageKey]) {
        const texture = textureLoader.load(uploadedImages[uploadedImageKey]);
        if (surface === "floor") {
          defaultMaterial = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.9,
            metalness: 0.1,
          });
        } else if (surface === "ceiling") {
          defaultMaterial = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.7,
            metalness: 0.1,
          });
        } else {
          // walls
          defaultMaterial = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.8,
            metalness: 0.2,
          });
        }
      } else {
        // Use default color if no uploaded image
        if (surface === "floor") {
          defaultMaterial = new THREE.MeshStandardMaterial({
            color: 0xd4b896,
            roughness: 0.9,
            metalness: 0.1,
          });
        } else if (surface === "ceiling") {
          defaultMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.7,
            metalness: 0.1,
          });
        } else {
          // walls
          defaultMaterial = new THREE.MeshStandardMaterial({
            color: 0xe8dcc8,
            roughness: 0.8,
            metalness: 0.2,
          });
        }
      }

      meshRefs[meshKey]!.material = defaultMaterial;

      // Remove from applied textures
      setAppliedTextures((prev) => ({
        ...prev,
        [surface]: null,
      }));
    }
  };

  // Check if product is applied (only for ceiling and floor, not walls)
  const isProductApplied = (productId: number, category: string) => {
    if (category === "Walls") {
      // Wall products are never shown as "applied" since they can go on multiple walls
      return false;
    } else if (category === "Ceiling") {
      return appliedTextures.ceiling === productId;
    } else if (category === "Floor") {
      return appliedTextures.floor === productId;
    }
    return false;
  };

  // Get which walls have a specific product applied
  const getWallsWithProduct = (productId: number) => {
    const walls: string[] = [];
    if (appliedTextures.leftWall === productId) walls.push("Left Wall");
    if (appliedTextures.rightWall === productId) walls.push("Right Wall");
    if (appliedTextures.frontWall === productId) walls.push("Front Wall");
    if (appliedTextures.backWall === productId) walls.push("Back Wall");
    return walls;
  };

  // Handle wall selection
  const handleWallSelection = (wallName: string) => {
    if (selectedProduct) {
      // Convert "Left Wall" to "leftWall", "Front Wall" to "frontWall" etc
      const surfaceKey = wallName
        .split(" ")
        .map((word, index) =>
          index === 0
            ? word.toLowerCase()
            : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join("");

      applyTextureToSurface(surfaceKey, selectedProduct.image, selectedProduct.id);
      setShowWallSelector(false);
      setSelectedProduct(null);
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" style={{ zIndex: 0 }} />

      {/* Products Panel - Right Side */}
      <div
        className={`absolute right-0 top-0 z-20 h-full w-96 bg-black/90 backdrop-blur-md shadow-2xl transition-transform duration-300 ${
          isPanelOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Panel Header */}
          <div className="flex items-center justify-between p-6">
            <h2 className="text-xl font-bold text-white">Products</h2>
            <button
              onClick={() => setIsPanelOpen(false)}
              className="text-white/60 transition-colors hover:text-white"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 18L15 12L9 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 px-6 pb-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${
                  activeCategory === category
                    ? "bg-white text-black"
                    : "bg-white/10 text-white/60 hover:bg-white/20 hover:text-white"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Products List */}
          <div className="flex-1 overflow-y-auto px-6">
            <div className="space-y-4">
              {products[activeCategory as keyof typeof products].map(
                (product) => {
                  const isApplied = isProductApplied(
                    product.id,
                    activeCategory
                  );
                  const wallsWithProduct =
                    activeCategory === "Walls"
                      ? getWallsWithProduct(product.id)
                      : [];
                  const hasWalls = wallsWithProduct.length > 0;

                  return (
                    <div
                      key={product.id}
                      className={`relative overflow-hidden rounded-2xl p-4 backdrop-blur-sm transition-all ${
                        isApplied
                          ? "border-2 border-green-500 bg-linear-to-br from-green-900/40 to-gray-900/80 shadow-lg shadow-green-500/20"
                          : "bg-linear-to-br from-gray-800/80 to-gray-900/80 hover:from-gray-700/80 hover:to-gray-800/80"
                      }`}
                    >
                      {/* Applied Badge */}
                      {isApplied && (
                        <div className="absolute right-2 top-2 rounded-full bg-green-500 px-3 py-1 text-xs font-semibold text-white">
                          ✓ Applied
                        </div>
                      )}

                      {/* Wall Status Badge */}
                      {hasWalls && activeCategory === "Walls" && (
                        <div className="absolute right-2 top-2 rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white">
                          {wallsWithProduct.length}/4 Walls
                        </div>
                      )}

                      <div
                        onClick={() =>
                          handleProductClick(product, activeCategory)
                        }
                        className="cursor-pointer flex items-start gap-4 hover:scale-[1.02] transition-all"
                      >
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-700/50">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-base font-semibold text-white">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-sm text-gray-400">
                            {product.description}
                          </p>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            className="mt-3 flex items-center gap-1 text-sm font-medium text-white transition-colors hover:text-gray-300"
                          >
                            More Product Detail
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M6 12L10 8L6 4"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* Remove Button for Ceiling/Floor */}
                      {isApplied && activeCategory !== "Walls" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            // Find which surface has this product
                            Object.entries(appliedTextures).forEach(
                              ([surface, productId]) => {
                                if (productId === product.id) {
                                  removeTexture(surface);
                                }
                              }
                            );
                          }}
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-red-500/20 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/30 hover:text-red-300"
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M4 4L12 12M12 4L4 12"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                          </svg>
                          Remove
                        </button>
                      )}

                      {/* Remove Buttons for Walls */}
                      {hasWalls && activeCategory === "Walls" && (
                        <div className="mt-3 space-y-2">
                          <p className="text-xs text-gray-400">
                            Applied on:
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {wallsWithProduct.map((wallName) => {
                              const surfaceKey = wallName
                                .split(" ")
                                .map((word, index) =>
                                  index === 0
                                    ? word.toLowerCase()
                                    : word.charAt(0).toUpperCase() +
                                      word.slice(1).toLowerCase()
                                )
                                .join("");
                              return (
                                <button
                                  key={wallName}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeTexture(surfaceKey);
                                  }}
                                  className="flex items-center justify-center gap-1 rounded-lg bg-red-500/20 px-2 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/30 hover:text-red-300"
                                >
                                  <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M4 4L12 12M12 4L4 12"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                  {wallName}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>

            {/* Upload Different Room Button */}
            <button 
              onClick={() => router.push("/")}
              className="my-6 flex w-full items-center justify-center gap-2 rounded-full bg-red-500 py-4 font-semibold text-white transition-colors hover:bg-red-600"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10 4V16M16 10H4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              Upload Different Room
            </button>
          </div>
        </div>
      </div>

      {/* Toggle Button - Right Side */}
      <button
        onClick={() => setIsPanelOpen(!isPanelOpen)}
        className={`absolute right-0 top-1/2 z-30 flex h-16 w-10 -translate-y-1/2 items-center justify-center rounded-l-xl bg-red-500 shadow-lg transition-all duration-300 hover:bg-red-600 ${
          isPanelOpen ? "-translate-x-96" : "translate-x-0"
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`transition-transform duration-300 ${
            isPanelOpen ? "" : "rotate-180"
          }`}
        >
          <path
            d="M12.5 5L7.5 10L12.5 15"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Back Button - Left Side */}
      <div className="absolute left-0 top-0 z-10 p-6">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 rounded-full bg-red-500 px-6 py-3 font-semibold text-white shadow-lg transition-colors hover:bg-red-600"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12.5 5L7.5 10L12.5 15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </button>
      </div>

      {/* Segmentation Processing Overlay */}
      {isApplyingTexture && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-gray-900/90 px-10 py-8 shadow-2xl">
            <svg className="animate-spin h-10 w-10 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
            <p className="text-white text-lg font-semibold">Applying texture with AI segmentation…</p>
            <p className="text-gray-400 text-sm">Blending texture onto detected surface</p>
          </div>
        </div>
      )}

      {/* Wall Selector Modal */}
      {showWallSelector && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-gray-900 p-8 shadow-2xl">
            <h3 className="mb-2 text-2xl font-bold text-white">
              Select Wall
            </h3>
            <p className="mb-6 text-sm text-gray-400">
              Choose which wall you want to apply this design to
            </p>
            
            <div className="grid grid-cols-2 gap-4">
              {["Left Wall", "Right Wall", "Front Wall", "Back Wall"].map(
                (wall) => (
                  <button
                    key={wall}
                    onClick={() => handleWallSelection(wall)}
                    className="rounded-xl bg-linear-to-br from-red-500 to-red-600 px-6 py-4 font-semibold text-white transition-all hover:from-red-600 hover:to-red-700 hover:scale-105 hover:shadow-lg"
                  >
                    {wall}
                  </button>
                )
              )}
            </div>

            <button
              onClick={() => {
                setShowWallSelector(false);
                setSelectedProduct(null);
              }}
              className="mt-6 w-full rounded-xl bg-gray-800 px-6 py-3 font-medium text-white transition-colors hover:bg-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-linear-to-t from-black/80 to-transparent p-6">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-2 text-2xl font-bold text-white">Your Personalized Room</h2>
          <p className="text-sm text-white/80">
            🖱️ Click & Drag to look around • ⌨️ WASD/Arrows to move • Space/Shift for up/down • 📱 Touch & drag on mobile
          </p>
        </div>
      </div>
    </div>
  );
}
