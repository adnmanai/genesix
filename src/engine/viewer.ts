import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';
import { XRHandModelFactory } from 'three/addons/webxr/XRHandModelFactory.js';
import {
  CatalogAsset,
  HotspotDef,
  LightingPresetId,
  ModelStats
} from '../types';
import { resolveAssetUrl } from '../data/catalog';
import { StudioEnvironment } from './studio';

export interface ProjectedHotspot {
  def: HotspotDef;
  x: number;
  y: number;
  visible: boolean;
  depth: number;
}

export interface ViewerCallbacks {
  onProgress?: (percent: number, loadedBytes: number, totalBytes: number) => void;
  onLoaded?: (stats: ModelStats) => void;
  onError?: (message: string) => void;
  onHotspotsUpdate?: (projected: ProjectedHotspot[]) => void;
  onXRSessionStart?: (mode: 'immersive-ar' | 'immersive-vr') => void;
  onXRSessionEnd?: () => void;
  onXRStatus?: (message: string) => void;
}

export interface ViewerOptions {
  compact?: boolean;
  initialPreset?: LightingPresetId;
  autoRotate?: boolean;
  showStage?: boolean;
  enableXR?: boolean;
  callbacks?: ViewerCallbacks;
}

interface GLTFVariantMapping {
  material: number;
  variants: number[];
}

interface GLTFVariantMeshExtension {
  mappings?: GLTFVariantMapping[];
}

interface GLTFVariantsExtension {
  variants?: Array<{ name: string }>;
}

export class SpatialViewerEngine {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private studio: StudioEnvironment;
  private loader: GLTFLoader;
  private callbacks: ViewerCallbacks;
  private compact: boolean;

  private modelRoot: THREE.Group;
  private currentAsset: CatalogAsset | null = null;
  private currentGLTF: GLTF | null = null;
  private currentModel: THREE.Object3D | null = null;
  private normalizedScale = 1;
  private realWorldScale = 1;
  private modelBounds = new THREE.Box3();
  private modelCenter = new THREE.Vector3();
  private modelSize = new THREE.Vector3();
  private bboxHelper: THREE.Box3Helper | null = null;

  // Materials variants tracking (KHR_materials_variants)
  private variantNames: string[] = [];
  private activeVariantName: string | null = null;
  private originalWireframes = new WeakMap<THREE.Material, boolean>();
  private wireframeEnabled = false;
  private hotspotsEnabled = true;

  // Smooth camera transition
  private cameraGoalPos: THREE.Vector3 | null = null;
  private cameraGoalTarget: THREE.Vector3 | null = null;
  private userInteracting = false;

  // WebXR state
  private xrMode: 'immersive-ar' | 'immersive-vr' | null = null;
  private xrSession: XRSession | null = null;
  private hitTestSource: XRHitTestSource | null = null;
  private hitTestSourceRequested = false;
  private reticle: THREE.Mesh | null = null;
  private arPlaced = false;
  private xrControllers: THREE.XRTargetRaySpace[] = [];
  private xrGrips: THREE.XRGripSpace[] = [];
  private xrHands: THREE.XRHandSpace[] = [];
  private grabbingController: THREE.XRTargetRaySpace | null = null;
  private prevGrabPos = new THREE.Vector3();
  private prevGrabQuat = new THREE.Quaternion();
  private resizeObserver: ResizeObserver;
  private disposed = false;
  private clock = new THREE.Clock();

  // Temp vectors
  private tmpVec = new THREE.Vector3();
  private tmpWorldPos = new THREE.Vector3();
  private savedCamPos = new THREE.Vector3();
  private savedTarget = new THREE.Vector3();

  constructor(container: HTMLElement, options: ViewerOptions = {}) {
    this.container = container;
    this.compact = Boolean(options.compact);
    this.callbacks = options.callbacks || {};

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'spatial-canvas';
    this.container.appendChild(this.canvas);

    // WebGL2 Renderer configured for photorealistic PBR + WebXR
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.compact ? 1.75 : 2));
    this.renderer.setSize(
      Math.max(1, container.clientWidth),
      Math.max(1, container.clientHeight),
      false
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.xr.enabled = options.enableXR !== false;

    this.scene = new THREE.Scene();

    const aspect = Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(40, aspect, 0.05, 80);
    this.camera.position.set(2.1, 1.25, 2.55);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = !this.compact;
    this.controls.minDistance = 0.65;
    this.controls.maxDistance = 8.5;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.autoRotate = options.autoRotate ?? true;
    this.controls.autoRotateSpeed = this.compact ? 0.95 : 0.7;
    this.controls.target.set(0, 0.62, 0);

    this.controls.addEventListener('start', () => {
      this.userInteracting = true;
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
    });
    this.controls.addEventListener('end', () => {
      this.userInteracting = false;
    });

    // Studio HDR environment & three-point lighting
    this.studio = new StudioEnvironment(this.renderer);
    this.scene.add(this.studio.group);
    this.studio.applyPreset(options.initialPreset || 'studio', this.scene, this.renderer);
    if (options.showStage === false) {
      this.studio.setStageVisible(false);
    }

    this.modelRoot = new THREE.Group();
    this.modelRoot.name = 'CatalogAssetRoot';
    this.scene.add(this.modelRoot);

    this.loader = new GLTFLoader();

    if (options.enableXR !== false) {
      this.setupXRPrimitives();
    }

    // ResizeObserver for seamless responsive canvas sizing
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
    window.addEventListener('resize', this.handleResize);

    // Use renderer.setAnimationLoop (required for WebXR compatibility)
    this.renderer.setAnimationLoop((_time, frame) => this.renderFrame(frame));
  }

  private setupXRPrimitives(): void {
    // Hit-test reticle for AR surface placement
    const reticleGeo = new THREE.RingGeometry(0.11, 0.145, 48);
    reticleGeo.rotateX(-Math.PI / 2);
    const reticleMat = new THREE.MeshBasicMaterial({
      color: 0xf4f3ef,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
    this.reticle = new THREE.Mesh(reticleGeo, reticleMat);
    this.reticle.matrixAutoUpdate = false;
    this.reticle.visible = false;

    const innerDotGeo = new THREE.CircleGeometry(0.025, 24);
    innerDotGeo.rotateX(-Math.PI / 2);
    const innerDotMat = new THREE.MeshBasicMaterial({
      color: 0xe2a856,
      transparent: true,
      opacity: 0.95
    });
    this.reticle.add(new THREE.Mesh(innerDotGeo, innerDotMat));
    this.scene.add(this.reticle);

    // VR controllers & hand tracking
    const controllerModelFactory = new XRControllerModelFactory();
    const handModelFactory = new XRHandModelFactory();

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -2.5)
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xe2a856,
      transparent: true,
      opacity: 0.55
    });

    for (let i = 0; i < 2; i++) {
      const controller = this.renderer.xr.getController(i);
      const rayLine = new THREE.Line(lineGeo, lineMat);
      controller.add(rayLine);

      controller.addEventListener('select', () => {
        if (this.xrMode === 'immersive-ar' && this.reticle && this.reticle.visible) {
          this.placeAssetAtReticle();
        }
      });

      controller.addEventListener('selectstart', () => {
        if (this.xrMode === 'immersive-vr') {
          this.grabbingController = controller;
          this.prevGrabPos.copy(controller.position);
          this.prevGrabQuat.copy(controller.quaternion);
          this.callbacks.onXRStatus?.('Grabbing model — move or rotate wrist');
        }
      });

      controller.addEventListener('selectend', () => {
        if (this.grabbingController === controller) {
          this.grabbingController = null;
          this.callbacks.onXRStatus?.('Released — trigger to grab & inspect');
        }
      });

      this.scene.add(controller);
      this.xrControllers.push(controller);

      const grip = this.renderer.xr.getControllerGrip(i);
      grip.add(controllerModelFactory.createControllerModel(grip));
      this.scene.add(grip);
      this.xrGrips.push(grip);

      const hand = this.renderer.xr.getHand(i);
      hand.add(handModelFactory.createHandModel(hand, 'mesh'));
      this.scene.add(hand);
      this.xrHands.push(hand);
    }
  }

  private placeAssetAtReticle(): void {
    if (!this.reticle || !this.currentModel) return;
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    this.reticle.matrix.decompose(pos, quat, scale);

    this.modelRoot.position.copy(pos);
    this.modelRoot.scale.setScalar(1);
    this.currentModel.scale.setScalar(this.realWorldScale);
    this.modelRoot.visible = true;
    this.arPlaced = true;
    this.callbacks.onXRStatus?.('Asset placed at true 1:1 scale — tap anywhere to move');
  }

  public async loadAsset(asset: CatalogAsset): Promise<ModelStats | null> {
    this.clearCurrentModel();
    this.currentAsset = asset;

    if (!asset.modelFile) {
      return null;
    }

    const url = resolveAssetUrl(asset.modelFile);

    return new Promise((resolve) => {
      this.loader.load(
        url,
        (gltf) => {
          if (this.disposed || this.currentAsset?.id !== asset.id) {
            resolve(null);
            return;
          }

          this.currentGLTF = gltf;
          const scene = gltf.scene;
          scene.rotation.y = asset.defaultRotationY || 0;

          // Enable shadows & collect materials/stats
          const materialSet = new Set<THREE.Material>();
          const textureSet = new Set<THREE.Texture>();
          const pbrFeatures = new Set<string>();
          let triangles = 0;
          let vertices = 0;
          let meshes = 0;

          scene.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              meshes += 1;
              mesh.castShadow = true;
              mesh.receiveShadow = true;

              const geo = mesh.geometry;
              if (geo) {
                const posAttr = geo.attributes.position;
                if (posAttr) vertices += posAttr.count;
                if (geo.index) {
                  triangles += geo.index.count / 3;
                } else if (posAttr) {
                  triangles += posAttr.count / 3;
                }
              }

              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const mat of mats) {
                if (!mat) continue;
                materialSet.add(mat);
                if (mat instanceof THREE.MeshStandardMaterial) {
                  if (mat.map) textureSet.add(mat.map);
                  if (mat.normalMap) {
                    textureSet.add(mat.normalMap);
                    pbrFeatures.add('Normal Map');
                  }
                  if (mat.roughnessMap || mat.metalnessMap) {
                    if (mat.roughnessMap) textureSet.add(mat.roughnessMap);
                    if (mat.metalnessMap) textureSet.add(mat.metalnessMap);
                    pbrFeatures.add('Metal/Rough');
                  }
                  if (mat.aoMap) {
                    textureSet.add(mat.aoMap);
                    pbrFeatures.add('Ambient Occlusion');
                  }
                  if (mat.emissiveMap) {
                    textureSet.add(mat.emissiveMap);
                    pbrFeatures.add('Emissive');
                  }
                }
                if (mat instanceof THREE.MeshPhysicalMaterial) {
                  if (mat.clearcoat > 0) pbrFeatures.add('Clearcoat');
                  if (mat.sheen > 0) pbrFeatures.add('Sheen');
                  if (mat.transmission > 0) pbrFeatures.add('Transmission');
                  if (mat.iridescence > 0) pbrFeatures.add('Iridescence');
                }
              }
            }
          });

          // Measure raw bounds and compute normalized studio scale + true AR scale
          const rawBox = new THREE.Box3().setFromObject(scene);
          const rawSize = rawBox.getSize(new THREE.Vector3());
          const rawCenter = rawBox.getCenter(new THREE.Vector3());

          const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.0001);
          const targetStudioSize = 1.48;
          this.normalizedScale = targetStudioSize / maxDim;
          this.realWorldScale = asset.realWorldHeightM / Math.max(rawSize.y, 0.0001);

          // Center horizontally and sit flush on y = 0 in local space
          scene.position.set(
            -rawCenter.x * this.normalizedScale,
            -rawBox.min.y * this.normalizedScale,
            -rawCenter.z * this.normalizedScale
          );

          const pivot = new THREE.Group();
          pivot.add(scene);

          // Store base scale so switching between studio/AR stays accurate
          scene.scale.setScalar(this.normalizedScale);

          this.currentModel = pivot;
          this.modelRoot.add(pivot);
          this.modelRoot.position.set(0, 0, 0);
          this.modelRoot.rotation.set(0, 0, 0);
          this.modelRoot.scale.setScalar(1);

          // Recompute normalized bounds for hotspots & camera framing
          this.modelBounds.setFromObject(this.modelRoot);
          this.modelBounds.getCenter(this.modelCenter);
          this.modelBounds.getSize(this.modelSize);

          // Rebuild bounding box helper (hidden until toggled)
          this.bboxHelper = new THREE.Box3Helper(this.modelBounds, 0xe2a856);
          const helperMat = this.bboxHelper.material as THREE.LineBasicMaterial;
          helperMat.transparent = true;
          helperMat.opacity = 0.55;
          this.bboxHelper.visible = false;
          this.scene.add(this.bboxHelper);

          // Extract KHR_materials_variants if present
          this.extractVariants(gltf);
          if (this.variantNames.length > 0) {
            pbrFeatures.add('Material Variants');
          }

          // Smoothly frame asset using its hero camera preset
          this.setCameraPreset('hero', true);

          // Estimate real-world dimensions from asset spec
          const aspectX = this.modelSize.x / Math.max(this.modelSize.y, 0.0001);
          const aspectZ = this.modelSize.z / Math.max(this.modelSize.y, 0.0001);

          const stats: ModelStats = {
            triangles: Math.round(triangles),
            vertices: Math.round(vertices),
            meshes,
            materials: materialSet.size,
            textures: textureSet.size,
            widthM: Number((asset.realWorldHeightM * aspectX).toFixed(2)),
            heightM: Number(asset.realWorldHeightM.toFixed(2)),
            depthM: Number((asset.realWorldHeightM * aspectZ).toFixed(2)),
            pbrFeatures: Array.from(pbrFeatures),
            variants: [...this.variantNames],
            activeVariant: this.activeVariantName
          };

          this.callbacks.onLoaded?.(stats);
          resolve(stats);
        },
        (progress) => {
          if (progress.total > 0) {
            const pct = Math.min(100, Math.round((progress.loaded / progress.total) * 100));
            this.callbacks.onProgress?.(pct, progress.loaded, progress.total);
          } else {
            // Fallback smooth estimate when Content-Length is omitted
            const approxMB = (asset.fileSizeMB ?? 5) * 1024 * 1024;
            const pct = Math.min(95, Math.round((progress.loaded / Math.max(approxMB, 1)) * 100));
            this.callbacks.onProgress?.(pct, progress.loaded, approxMB);
          }
        },
        (error) => {
          console.error('[SpatialViewer] Failed to load GLB:', error);
          this.callbacks.onError?.(`Failed to load 3D model (${asset.title}).`);
          resolve(null);
        }
      );
    });
  }

  private extractVariants(gltf: GLTF): void {
    this.variantNames = [];
    this.activeVariantName = null;

    const parserJson = gltf.parser?.json as
      | { extensions?: { KHR_materials_variants?: GLTFVariantsExtension } }
      | undefined;
    const ext = parserJson?.extensions?.KHR_materials_variants;
    if (!ext?.variants || ext.variants.length === 0) return;

    this.variantNames = ext.variants.map((v) => v.name);
    this.activeVariantName = this.variantNames[0] || null;
  }

  public async selectVariant(variantName: string): Promise<void> {
    if (!this.currentGLTF || !this.variantNames.includes(variantName)) return;
    const parser = this.currentGLTF.parser;
    const variantIndex = this.variantNames.indexOf(variantName);
    if (variantIndex < 0) return;

    const tasks: Promise<void>[] = [];

    this.currentGLTF.scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const ext = mesh.userData?.gltfExtensions?.KHR_materials_variants as
        | GLTFVariantMeshExtension
        | undefined;
      if (!ext?.mappings) return;

      const match = ext.mappings.find((m) => m.variants.includes(variantIndex));
      if (!match) return;

      const task = parser.getDependency('material', match.material).then((material) => {
        mesh.material = material as THREE.Material;
        if (this.wireframeEnabled) {
          this.applyWireframeToMesh(mesh, true);
        }
        return parser.assignFinalMaterial(mesh);
      });
      tasks.push(task);
    });

    await Promise.all(tasks);
    this.activeVariantName = variantName;
  }

  public getActiveVariant(): string | null {
    return this.activeVariantName;
  }

  public setLightingPreset(presetId: LightingPresetId): void {
    this.studio.applyPreset(presetId, this.scene, this.renderer);
  }

  public setAutoRotate(enabled: boolean): void {
    this.controls.autoRotate = enabled;
  }

  public setHotspotsEnabled(enabled: boolean): void {
    this.hotspotsEnabled = enabled;
    if (!enabled) {
      this.callbacks.onHotspotsUpdate?.([]);
    }
  }

  public setDimensionsVisible(visible: boolean): void {
    if (this.bboxHelper) {
      this.bboxHelper.visible = visible;
    }
  }

  public setWireframe(enabled: boolean): void {
    this.wireframeEnabled = enabled;
    if (!this.currentModel) return;
    this.currentModel.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        this.applyWireframeToMesh(obj as THREE.Mesh, enabled);
      }
    });
  }

  private applyWireframeToMesh(mesh: THREE.Mesh, enabled: boolean): void {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if ('wireframe' in mat) {
        const wMat = mat as THREE.MeshStandardMaterial;
        if (!this.originalWireframes.has(mat)) {
          this.originalWireframes.set(mat, Boolean(wMat.wireframe));
        }
        wMat.wireframe = enabled ? true : (this.originalWireframes.get(mat) ?? false);
        wMat.needsUpdate = true;
      }
    }
  }

  public setCameraPreset(preset: 'hero' | 'detail' | 'side' | 'top', instant = false): void {
    if (!this.currentAsset) return;
    const coords = this.currentAsset.cameraPresets[preset];
    const targetY = this.modelCenter.y || 0.62;
    const goalPos = new THREE.Vector3(coords[0], coords[1], coords[2]);
    const goalTarget = new THREE.Vector3(this.modelCenter.x, targetY, this.modelCenter.z);

    if (instant) {
      this.camera.position.copy(goalPos);
      this.controls.target.copy(goalTarget);
      this.controls.update();
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
    } else {
      this.cameraGoalPos = goalPos;
      this.cameraGoalTarget = goalTarget;
    }
  }

  public focusHotspot(hotspot: HotspotDef): void {
    const worldPos = this.getHotspotWorldPosition(hotspot);
    const dir = new THREE.Vector3(...hotspot.focusDirection).normalize();
    const distance = hotspot.focusDistance ?? 1.7;
    this.cameraGoalTarget = worldPos.clone();
    this.cameraGoalPos = worldPos.clone().addScaledVector(dir, distance);
  }

  public async enterXR(mode: 'immersive-ar' | 'immersive-vr'): Promise<boolean> {
    const xr = (navigator as Navigator & {
      xr?: {
        requestSession: (mode: string, options?: XRSessionInit) => Promise<XRSession>;
      };
    }).xr;

    if (!xr) {
      this.callbacks.onXRStatus?.('WebXR is not available in this browser.');
      return false;
    }

    try {
      const sessionInit: XRSessionInit =
        mode === 'immersive-ar'
          ? {
              requiredFeatures: ['hit-test'],
              optionalFeatures: ['dom-overlay', 'local-floor', 'anchors', 'hand-tracking']
            }
          : {
              optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking']
            };

      const session = await xr.requestSession(mode, sessionInit);
      this.xrSession = session;
      this.xrMode = mode;
      this.savedCamPos.copy(this.camera.position);
      this.savedTarget.copy(this.controls.target);

      this.controls.enabled = false;
      this.hitTestSource = null;
      this.hitTestSourceRequested = false;
      this.arPlaced = false;

      if (mode === 'immersive-ar') {
        this.scene.background = null;
        this.scene.fog = null;
        this.studio.setStageVisible(false);
        this.modelRoot.visible = false;
        this.callbacks.onXRStatus?.('Move phone slowly to detect a flat surface, then tap to place');
      } else {
        this.studio.setStageVisible(true);
        this.modelRoot.visible = true;
        this.modelRoot.position.set(0, 0.85, -1.65);
        this.callbacks.onXRStatus?.('VR Showroom active — use controller trigger or hands to inspect');
      }

      session.addEventListener('end', () => this.onXRSessionEnded());
      await this.renderer.xr.setSession(session);
      this.callbacks.onXRSessionStart?.(mode);
      return true;
    } catch (error) {
      console.error(`[SpatialViewer] Could not start ${mode}:`, error);
      this.callbacks.onXRStatus?.(
        mode === 'immersive-ar'
          ? 'Could not start WebXR AR session on this device.'
          : 'Could not start WebXR VR session on this device.'
      );
      return false;
    }
  }

  public async exitXR(): Promise<void> {
    if (this.xrSession) {
      await this.xrSession.end();
    }
  }

  private onXRSessionEnded(): void {
    this.xrSession = null;
    this.xrMode = null;
    this.hitTestSource = null;
    this.hitTestSourceRequested = false;
    this.arPlaced = false;
    this.grabbingController = null;

    if (this.reticle) this.reticle.visible = false;
    this.controls.enabled = true;
    this.studio.setStageVisible(true);
    this.studio.applyPreset('studio', this.scene, this.renderer);

    this.modelRoot.visible = true;
    this.modelRoot.position.set(0, 0, 0);
    this.modelRoot.rotation.set(0, 0, 0);
    if (this.currentModel) {
      this.currentModel.scale.setScalar(1);
    }

    this.camera.position.copy(this.savedCamPos);
    this.controls.target.copy(this.savedTarget);
    this.controls.update();

    this.callbacks.onXRSessionEnd?.();
  }

  public captureSnapshot(): string {
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL('image/png');
  }

  public handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private getHotspotWorldPosition(hotspot: HotspotDef): THREE.Vector3 {
    this.tmpWorldPos.set(
      this.modelCenter.x + hotspot.normalizedPosition[0] * this.modelSize.x,
      this.modelCenter.y + hotspot.normalizedPosition[1] * this.modelSize.y,
      this.modelCenter.z + hotspot.normalizedPosition[2] * this.modelSize.z
    );
    return this.tmpWorldPos;
  }

  private updateHotspotsProjection(): void {
    if (!this.hotspotsEnabled || !this.currentAsset || this.xrMode) return;
    if (!this.callbacks.onHotspotsUpdate) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;

    const projected: ProjectedHotspot[] = this.currentAsset.hotspots.map((def) => {
      const worldPos = this.getHotspotWorldPosition(def);
      this.tmpVec.copy(worldPos).project(this.camera);
      const visible = this.tmpVec.z >= -1 && this.tmpVec.z <= 1;
      const x = (this.tmpVec.x * 0.5 + 0.5) * width;
      const y = (-this.tmpVec.y * 0.5 + 0.5) * height;
      return { def, x, y, visible, depth: this.tmpVec.z };
    });

    this.callbacks.onHotspotsUpdate(projected);
  }

  private renderFrame(frame?: XRFrame): void {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);

    // Handle AR hit-testing frame
    if (this.xrMode === 'immersive-ar' && frame && this.xrSession && this.reticle) {
      const referenceSpace = this.renderer.xr.getReferenceSpace();
      if (!this.hitTestSourceRequested) {
        this.hitTestSourceRequested = true;
        this.xrSession.requestReferenceSpace('viewer').then((viewerSpace) => {
          this.xrSession
            ?.requestHitTestSource?.({ space: viewerSpace })
            ?.then((source) => {
              this.hitTestSource = source;
            })
            .catch(() => {
              this.callbacks.onXRStatus?.('Surface detection unavailable on this device.');
            });
        });
      }

      if (this.hitTestSource && referenceSpace) {
        const hitTestResults = frame.getHitTestResults(this.hitTestSource);
        if (hitTestResults.length > 0) {
          const hit = hitTestResults[0];
          const pose = hit.getPose(referenceSpace);
          if (pose) {
            this.reticle.visible = true;
            this.reticle.matrix.fromArray(pose.transform.matrix);
            if (!this.arPlaced) {
              this.callbacks.onXRStatus?.('Surface detected — tap to place asset');
            }
          }
        } else {
          this.reticle.visible = false;
        }
      }
    }

    // Handle VR controller grab & inspect
    if (this.xrMode === 'immersive-vr' && this.grabbingController) {
      const deltaPos = this.tmpVec
        .copy(this.grabbingController.position)
        .sub(this.prevGrabPos);
      this.modelRoot.position.add(deltaPos);

      const deltaQuat = this.grabbingController.quaternion
        .clone()
        .multiply(this.prevGrabQuat.clone().invert());
      this.modelRoot.quaternion.premultiply(deltaQuat);

      this.prevGrabPos.copy(this.grabbingController.position);
      this.prevGrabQuat.copy(this.grabbingController.quaternion);
    }

    // Smooth camera preset / hotspot fly-to
    if (!this.xrMode && !this.userInteracting && this.cameraGoalPos && this.cameraGoalTarget) {
      const lerpAlpha = 1 - Math.exp(-dt * 5.8);
      this.camera.position.lerp(this.cameraGoalPos, lerpAlpha);
      this.controls.target.lerp(this.cameraGoalTarget, lerpAlpha);

      if (
        this.camera.position.distanceTo(this.cameraGoalPos) < 0.01 &&
        this.controls.target.distanceTo(this.cameraGoalTarget) < 0.01
      ) {
        this.cameraGoalPos = null;
        this.cameraGoalTarget = null;
      }
    }

    if (!this.xrMode) {
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);
    this.updateHotspotsProjection();
  }

  private clearCurrentModel(): void {
    if (this.currentModel) {
      this.currentModel.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (mat && 'dispose' in mat) mat.dispose();
          }
        }
      });
      this.modelRoot.remove(this.currentModel);
      this.currentModel = null;
    }

    if (this.bboxHelper) {
      this.scene.remove(this.bboxHelper);
      this.bboxHelper.geometry.dispose();
      (this.bboxHelper.material as THREE.Material).dispose();
      this.bboxHelper = null;
    }

    this.currentGLTF = null;
    this.variantNames = [];
    this.activeVariantName = null;
  }

  public dispose(): void {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    window.removeEventListener('resize', this.handleResize);
    if (this.xrSession) {
      this.xrSession.end().catch(() => undefined);
    }
    this.clearCurrentModel();
    this.studio.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }
}
