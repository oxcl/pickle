import { readFile, writeFile } from "node:fs/promises";

// Rive v7 object and property keys come from the runtime's generated headers.
// https://github.com/rive-app/rive-runtime/tree/main/include/rive/generated
const Type = {
  artboard: 1,
  backboard: 23,
  keyedObject: 25,
  keyedProperty: 26,
  cubicEase: 28,
  keyframeDouble: 30,
  linearAnimation: 31,
  image: 100,
  imageAsset: 105,
  fileAssetContents: 106,
} as const;

const Property = {
  name: 4,
  parentId: 5,
  artboardWidth: 7,
  artboardHeight: 8,
  x: 13,
  y: 14,
  rotation: 15,
  objectId: 51,
  propertyKey: 53,
  animationName: 55,
  fps: 56,
  duration: 57,
  loop: 59,
  frame: 67,
  interpolationType: 68,
  interpolatorId: 69,
  value: 70,
  assetName: 203,
  assetId: 204,
  imageAssetId: 206,
  assetHeight: 207,
  assetWidth: 208,
  bytes: 212,
} as const;

function uint(value: number): Buffer {
  const bytes = [];
  while (value >= 128) {
    bytes.push((value % 128) + 128);
    value = Math.floor(value / 128);
  }
  bytes.push(value);
  return Buffer.from(bytes);
}

function float(value: number): Buffer {
  const bytes = Buffer.alloc(4);
  bytes.writeFloatLE(value);
  return bytes;
}

function lengthPrefixed(bytes: Buffer): Buffer {
  return Buffer.concat([uint(bytes.length), bytes]);
}

function string(value: string): Buffer {
  return lengthPrefixed(Buffer.from(value, "utf8"));
}

function object(type: number, properties: [number, Buffer][] = []): Buffer {
  return Buffer.concat([
    uint(type),
    ...properties.flatMap(([key, value]) => [uint(key), value]),
    uint(0),
  ]);
}

function track(property: number, start: number, opposite: number, duration: number): Buffer[] {
  return [
    object(Type.keyedProperty, [[Property.propertyKey, uint(property)]]),
    ...[start, opposite, start].map((value, index) =>
      object(Type.keyframeDouble, [
        [Property.frame, uint(index * duration / 2)],
        [Property.interpolationType, uint(2)],
        [Property.interpolatorId, uint(1)],
        [Property.value, float(value)],
      ]),
    ),
  ];
}

// Run from the repository root with Bun.
const png = await readFile("public/assets/pickle-mascot.png");
if (
  png.length < 33 ||
  png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
  png.toString("ascii", 12, 16) !== "IHDR"
) {
  throw new Error("Expected a PNG mascot with an IHDR chunk");
}

const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
const padding = Math.ceil(Math.max(width, height) * 0.05);
const centerX = width / 2 + padding;
const centerY = height / 2 + padding;
const bob = height * 0.014;
const tilt = 1.5 * Math.PI / 180;
const fps = 60;
const duration = fps * 4;

const riv = Buffer.concat([
  // Major, minor, file ID, empty property table.
  Buffer.from([0x52, 0x49, 0x56, 0x45, 7, 0, 0, 0]),
  object(Type.backboard),
  object(Type.imageAsset, [
    [Property.assetName, string("pickle-mascot")],
    [Property.assetId, uint(0)],
    [Property.assetHeight, float(height)],
    [Property.assetWidth, float(width)],
  ]),
  object(Type.fileAssetContents, [[Property.bytes, lengthPrefixed(png)]]),
  // Artboard-local IDs follow object order: artboard 0, ease 1, image 2.
  object(Type.artboard, [
    [Property.name, string("Pickle")],
    [Property.artboardWidth, float(centerX * 2)],
    [Property.artboardHeight, float(centerY * 2)],
  ]),
  object(Type.cubicEase),
  object(Type.image, [
    [Property.name, string("Pickle mascot")],
    [Property.parentId, uint(0)],
    [Property.x, float(centerX)],
    [Property.y, float(centerY + bob)],
    [Property.rotation, float(-tilt)],
    [Property.imageAssetId, uint(0)],
  ]),
  object(Type.linearAnimation, [
    [Property.animationName, string("idle")],
    [Property.fps, uint(fps)],
    [Property.duration, uint(duration)],
    [Property.loop, uint(1)],
  ]),
  object(Type.keyedObject, [[Property.objectId, uint(2)]]),
  ...track(Property.y, centerY + bob, centerY - bob, duration),
  ...track(Property.rotation, -tilt, tilt, duration),
]);

await writeFile("public/assets/pickle.riv", riv);
