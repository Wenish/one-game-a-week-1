import { CapsuleGeometry, DirectionalLight, Material3D, Mesh3D, PlaneGeometry, View3D } from "@pixi/3d";
import { Application } from "pixi.js";
import { ARENA_HEIGHT, ARENA_WIDTH, PLAYER_HALF } from "../shared/constants.js";

const PLAYER_HEIGHT = 1.8;

export async function createScene() {
  const app = new Application();
  await app.init({
    resizeTo: window,
    antialias: true,
    background: 0x1b2030,
    resolution: Math.min(devicePixelRatio, 2),
    autoDensity: true,
  });
  document.getElementById("game")!.appendChild(app.canvas);

  // 2D Pixi objects added to app.stage after the view draw on top of it
  const view = new View3D({
    autoResize: true,
    environment: { skyColor: 0xc9d6ff, groundColor: 0x3a2f45, intensity: 0.7 },
  });
  app.stage.addChild(view);

  const sun = new DirectionalLight({ color: 0xfff1dc, intensity: 3, castShadow: true });
  sun.rotation.set(-Math.PI / 3.5, Math.PI / 6, 0);
  const ground = new Mesh3D({
    geometry: new PlaneGeometry({ width: ARENA_WIDTH, height: ARENA_HEIGHT }),
    material: new Material3D({ baseColor: 0x6d7a94, roughness: 0.95, metallic: 0 }),
    rotation: { x: -Math.PI / 2, y: 0, z: 0 },
    castShadow: false,
  });
  view.root.addChild(sun, ground);

  view.camera.position.set(0, 15, 14);
  view.camera.lookAt({ x: 0, y: 0, z: 1 });

  const body = new CapsuleGeometry({ radius: PLAYER_HALF, height: PLAYER_HEIGHT });
  const selfMaterial = new Material3D({ baseColor: 0xffd24e, roughness: 0.5, metallic: 0 });
  const otherMaterial = new Material3D({ baseColor: 0x4ea1ff, roughness: 0.5, metallic: 0 });
  const players = new Map<string, Mesh3D>();

  return {
    app,
    view,
    addPlayer(id: string, isSelf: boolean) {
      players.set(id, new Mesh3D({ geometry: body, material: isSelf ? selfMaterial : otherMaterial, parent: view.root }));
    },
    removePlayer(id: string) {
      players.get(id)?.destroy();
      players.delete(id);
    },
    /** Takes simulation coordinates: origin in a corner, `y` along the ground. */
    movePlayer(id: string, x: number, y: number) {
      players.get(id)?.position.set(x - ARENA_WIDTH / 2, PLAYER_HEIGHT / 2, y - ARENA_HEIGHT / 2);
    },
  };
}
