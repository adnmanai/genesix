import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LightingPreset, LightingPresetId } from '../types';

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPreset> = {
  studio: {
    id: 'studio',
    label: 'Studio',
    description: 'Balanced cyclorama with crisp softbox highlights',
    background: 0x0c0d11,
    fogColor: 0x0c0d11,
    fogDensity: 0.032,
    exposure: 1.08,
    envIntensity: 0.95,
    keyColor: 0xfff8ee,
    keyIntensity: 2.8,
    keyPosition: [4.5, 6.5, 4.5],
    fillColor: 0xc8daf5,
    fillIntensity: 1.1,
    fillPosition: [-5, 3, 2.5],
    rimColor: 0xf4e4cf,
    rimIntensity: 1.5,
    rimPosition: [-2, 4.5, -5.5],
    ambientColor: 0x9aa4b8,
    ambientIntensity: 0.3,
    pedestalColor: 0x15171d,
    pedestalRoughness: 0.42,
    ringColor: 0xf4f3ef,
    ringOpacity: 0.16
  },
  showroom: {
    id: 'showroom',
    label: 'Showroom',
    description: 'Bright architectural light box for material inspection',
    background: 0x191c22,
    fogColor: 0x191c22,
    fogDensity: 0.025,
    exposure: 1.24,
    envIntensity: 1.25,
    keyColor: 0xffffff,
    keyIntensity: 3.1,
    keyPosition: [3.5, 7.5, 5],
    fillColor: 0xe3ebfa,
    fillIntensity: 1.5,
    fillPosition: [-4.5, 4.5, 3.5],
    rimColor: 0xffffff,
    rimIntensity: 1.2,
    rimPosition: [0, 5, -5],
    ambientColor: 0xdbe3f0,
    ambientIntensity: 0.45,
    pedestalColor: 0x242832,
    pedestalRoughness: 0.3,
    ringColor: 0xffffff,
    ringOpacity: 0.22
  },
  gallery: {
    id: 'gallery',
    label: 'Warm Gallery',
    description: 'Museum spotlight with golden alabaster warmth',
    background: 0x120f0d,
    fogColor: 0x120f0d,
    fogDensity: 0.04,
    exposure: 1.1,
    envIntensity: 0.85,
    keyColor: 0xffd7a8,
    keyIntensity: 3.2,
    keyPosition: [2.8, 7.0, 3.2],
    fillColor: 0xbfa992,
    fillIntensity: 0.75,
    fillPosition: [-4.5, 2.5, 2.0],
    rimColor: 0xf6c989,
    rimIntensity: 1.65,
    rimPosition: [-2.5, 4.2, -4.5],
    ambientColor: 0x6f5c49,
    ambientIntensity: 0.24,
    pedestalColor: 0x1a1512,
    pedestalRoughness: 0.52,
    ringColor: 0xe5c185,
    ringOpacity: 0.24
  },
  nocturne: {
    id: 'nocturne',
    label: 'Nocturne',
    description: 'Dramatic dark edge-lit mood emphasizing emissive maps',
    background: 0x050608,
    fogColor: 0x050608,
    fogDensity: 0.052,
    exposure: 1.0,
    envIntensity: 0.55,
    keyColor: 0xd9e8ff,
    keyIntensity: 2.1,
    keyPosition: [4.2, 5.2, 3.5],
    fillColor: 0x5c7ca8,
    fillIntensity: 0.65,
    fillPosition: [-4.5, 2.0, 1.5],
    rimColor: 0xf0cfa0,
    rimIntensity: 2.2,
    rimPosition: [-1.5, 3.5, -4.8],
    ambientColor: 0x262d3d,
    ambientIntensity: 0.16,
    pedestalColor: 0x0b0c10,
    pedestalRoughness: 0.26,
    ringColor: 0xa8c4e8,
    ringOpacity: 0.22
  }
};

export const LIGHTING_PRESET_LIST: LightingPreset[] = Object.values(LIGHTING_PRESETS);

export class StudioEnvironment {
  private pmremGenerator: THREE.PMREMGenerator;
  private envRenderTarget: THREE.WebGLRenderTarget;
  private roomEnvironment: RoomEnvironment;

  public readonly group: THREE.Group;
  public readonly keyLight: THREE.DirectionalLight;
  public readonly fillLight: THREE.DirectionalLight;
  public readonly rimLight: THREE.DirectionalLight;
  public readonly ambientLight: THREE.HemisphereLight;
  public readonly pedestalMesh: THREE.Mesh;
  public readonly pedestalRing: THREE.Mesh;
  public readonly shadowPlane: THREE.Mesh;
  public readonly floorGrid: THREE.GridHelper;

  constructor(renderer: THREE.WebGLRenderer) {
    this.group = new THREE.Group();
    this.group.name = 'StudioEnvironment';

    // Procedural HDR environment via PMREM + RoomEnvironment (works offline!)
    this.pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator.compileEquirectangularShader();
    this.roomEnvironment = new RoomEnvironment();
    this.envRenderTarget = this.pmremGenerator.fromScene(this.roomEnvironment, 0.04);

    // Three-point studio rig
    this.keyLight = new THREE.DirectionalLight(0xfff8ee, 2.8);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 20;
    const d = 3.2;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.025;
    this.keyLight.shadow.radius = 3.5;

    this.fillLight = new THREE.DirectionalLight(0xc8daf5, 1.1);
    this.rimLight = new THREE.DirectionalLight(0xf4e4cf, 1.5);
    this.ambientLight = new THREE.HemisphereLight(0xdce3ef, 0x1a1c24, 0.35);

    this.group.add(this.keyLight, this.fillLight, this.rimLight, this.ambientLight);

    // Refined architectural cylindrical plinth
    const pedestalGeo = new THREE.CylinderGeometry(1.45, 1.58, 0.08, 72);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x15171d,
      roughness: 0.42,
      metalness: 0.25
    });
    this.pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
    this.pedestalMesh.position.y = -0.04;
    this.pedestalMesh.receiveShadow = true;
    this.group.add(this.pedestalMesh);

    // Subtle hairline glowing halo ring around plinth
    const ringGeo = new THREE.RingGeometry(1.47, 1.485, 96);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf4f3ef,
      transparent: true,
      opacity: 0.16,
      depthWrite: false
    });
    this.pedestalRing = new THREE.Mesh(ringGeo, ringMat);
    this.pedestalRing.position.y = 0.002;
    this.group.add(this.pedestalRing);

    // Soft studio shadow receiver plane under plinth
    const shadowGeo = new THREE.PlaneGeometry(24, 24);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.42 });
    this.shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowPlane.position.y = -0.081;
    this.shadowPlane.receiveShadow = true;
    this.group.add(this.shadowPlane);

    // Subtle architectural floor grid for VR/Studio spatial grounding
    this.floorGrid = new THREE.GridHelper(18, 36, 0x2c303a, 0x181a20);
    this.floorGrid.position.y = -0.082;
    const gridMaterials = Array.isArray(this.floorGrid.material)
      ? this.floorGrid.material
      : [this.floorGrid.material];
    for (const mat of gridMaterials) {
      mat.transparent = true;
      mat.opacity = 0.42;
      mat.depthWrite = false;
    }
    this.group.add(this.floorGrid);
  }

  public get environmentMap(): THREE.Texture {
    return this.envRenderTarget.texture;
  }

  public applyPreset(
    presetId: LightingPresetId,
    scene: THREE.Scene,
    renderer: THREE.WebGLRenderer
  ): LightingPreset {
    const preset = LIGHTING_PRESETS[presetId];

    scene.background = new THREE.Color(preset.background);
    scene.fog = new THREE.FogExp2(preset.fogColor, preset.fogDensity);
    scene.environment = this.envRenderTarget.texture;
    scene.environmentIntensity = preset.envIntensity;

    renderer.toneMappingExposure = preset.exposure;

    this.keyLight.color.setHex(preset.keyColor);
    this.keyLight.intensity = preset.keyIntensity;
    this.keyLight.position.set(...preset.keyPosition);

    this.fillLight.color.setHex(preset.fillColor);
    this.fillLight.intensity = preset.fillIntensity;
    this.fillLight.position.set(...preset.fillPosition);

    this.rimLight.color.setHex(preset.rimColor);
    this.rimLight.intensity = preset.rimIntensity;
    this.rimLight.position.set(...preset.rimPosition);

    this.ambientLight.color.setHex(preset.ambientColor);
    this.ambientLight.intensity = preset.ambientIntensity;

    const pedMat = this.pedestalMesh.material as THREE.MeshStandardMaterial;
    pedMat.color.setHex(preset.pedestalColor);
    pedMat.roughness = preset.pedestalRoughness;

    const ringMat = this.pedestalRing.material as THREE.MeshBasicMaterial;
    ringMat.color.setHex(preset.ringColor);
    ringMat.opacity = preset.ringOpacity;

    return preset;
  }

  public setStageVisible(visible: boolean): void {
    this.pedestalMesh.visible = visible;
    this.pedestalRing.visible = visible;
    this.floorGrid.visible = visible;
  }

  public dispose(): void {
    this.envRenderTarget.dispose();
    this.roomEnvironment.dispose();
    this.pmremGenerator.dispose();

    this.pedestalMesh.geometry.dispose();
    (this.pedestalMesh.material as THREE.Material).dispose();
    this.pedestalRing.geometry.dispose();
    (this.pedestalRing.material as THREE.Material).dispose();
    this.shadowPlane.geometry.dispose();
    (this.shadowPlane.material as THREE.Material).dispose();
    this.floorGrid.dispose();
  }
}
