import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eye,
  EyeOff,
  Grid3x3,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { Object3DSpec, Shape3DKind } from '../types/whiteboard';

interface ThreeDWhiteboardCanvasProps {
  spec: Object3DSpec;
}

type ViewPreset = 'iso' | 'front' | 'top' | 'bottom' | 'side';

const SHAPE_NAMES_MS: Record<Shape3DKind, string> = {
  pyramid: 'Piramid Tapak Segi Empat',
  'triangular-pyramid': 'Piramid Tapak Segi Tiga',
  cube: 'Kubus',
  cuboid: 'Kuboid',
  prism: 'Prisma Segi Tiga',
  cylinder: 'Silinder',
  cone: 'Kon',
  sphere: 'Sfera',
};

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelSprite(
  text: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = 'bold 28px system-ui, -apple-system, sans-serif';
  let textW = 140;
  if (ctx) {
    ctx.font = font;
    textW = Math.ceil(ctx.measureText(text).width);
  }
  const padX = 26;
  const width = Math.max(96, textW + padX * 2);
  const height = 56;
  canvas.width = width;
  canvas.height = height;

  if (ctx) {
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Rounded pill card
    const r = 16;
    ctx.beginPath();
    ctx.moveTo(r, 4);
    ctx.lineTo(width - r, 4);
    ctx.quadraticCurveTo(width - 4, 4, width - 4, r);
    ctx.lineTo(width - 4, height - r);
    ctx.quadraticCurveTo(width - 4, height - 4, width - r, height - 4);
    ctx.lineTo(r, height - 4);
    ctx.quadraticCurveTo(4, height - 4, 4, height - r);
    ctx.lineTo(4, r);
    ctx.quadraticCurveTo(4, 4, r, 4);
    ctx.closePath();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.fillText(text, width / 2, height / 2 + 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.renderOrder = 20;
  const worldHeight = 0.42;
  sprite.scale.set((width / height) * worldHeight, worldHeight, 1);
  return sprite;
}

function createDashedRod(
  start: THREE.Vector3,
  end: THREE.Vector3,
  color: number,
  radius = 0.022
): THREE.Group {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  if (len < 0.01) return group;

  const dashCount = Math.max(4, Math.floor(len / 0.22));
  const stepVec = dir.clone().divideScalar(dashCount);
  const segLen = stepVec.length() * 0.58;
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.4,
    metalness: 0.15,
  });
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  for (let i = 0; i < dashCount; i += 1) {
    const geom = new THREE.CylinderGeometry(radius, radius, segLen, 10);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position
      .copy(start)
      .addScaledVector(stepVec, i + 0.35);
    mesh.quaternion.copy(quat);
    group.add(mesh);
  }
  return group;
}

function addVertexDots(
  group: THREE.Group,
  points: THREE.Vector3[],
  color = 0x0f172a,
  radius = 0.055
) {
  const geom = new THREE.SphereGeometry(radius, 14, 14);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.25,
    metalness: 0.35,
  });
  for (const pt of points) {
    const dot = new THREE.Mesh(geom, mat);
    dot.position.copy(pt);
    group.add(dot);
  }
}

function buildCompositeShapeGroup(
  spec: Object3DSpec,
  transparentFaces: boolean,
  showHeightLine: boolean,
  showLabels: boolean,
  maxAnisotropy: number
): { group: THREE.Group; centerY: number; boundingRadius: number } {
  const root = new THREE.Group();
  const labelGroup = new THREE.Group();
  labelGroup.visible = showLabels;
  root.add(labelGroup);

  const unit = spec.unit || 'cm';
  const rawW = Math.max(1, spec.width ?? 6);
  const rawD = Math.max(1, spec.depth ?? (spec.shape === 'cube' ? rawW : 6));
  const rawH = Math.max(1, spec.height ?? (spec.shape === 'cube' ? rawW : 8));
  const rawR = Math.max(1, spec.radius ?? rawW / 2);

  // Normalize so every model sits nicely around 2.4–3.2 world units tall/wide
  const maxRaw = Math.max(rawW, rawD, rawH, rawR * 2, 1);
  const scale = 2.8 / maxRaw;

  const w = Math.max(0.9, rawW * scale);
  const d = Math.max(0.9, rawD * scale);
  const h = Math.max(0.9, rawH * scale);
  const r = Math.max(0.65, rawR * scale);

  const primaryColor = new THREE.Color(spec.color || '#3b82f6');
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: primaryColor,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
    transparent: transparentFaces,
    opacity: transparentFaces ? 0.52 : 0.96,
    side: THREE.DoubleSide,
    depthWrite: !transparentFaces,
  });

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.58,
    metalness: 0.05,
    transparent: transparentFaces,
    opacity: transparentFaces ? 0.72 : 0.98,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x0f172a,
    linewidth: 1,
  });

  let centerY = h * 0.5;
  let boundingRadius = Math.max(w, d, h, r * 2) * 0.85;

  if (spec.shape === 'pyramid') {
    const hw = w / 2;
    const hd = d / 2;
    const v0 = new THREE.Vector3(-hw, 0, hd);
    const v1 = new THREE.Vector3(hw, 0, hd);
    const v2 = new THREE.Vector3(hw, 0, -hd);
    const v3 = new THREE.Vector3(-hw, 0, -hd);
    const apex = new THREE.Vector3(0, h, 0);

    // 1. Slant faces BufferGeometry
    const sidePositions = new Float32Array([
      v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, apex.x, apex.y, apex.z,
      v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, apex.x, apex.y, apex.z,
      v2.x, v2.y, v2.z, v3.x, v3.y, v3.z, apex.x, apex.y, apex.z,
      v3.x, v3.y, v3.z, v0.x, v0.y, v0.z, apex.x, apex.y, apex.z,
    ]);
    const sideGeom = new THREE.BufferGeometry();
    sideGeom.setAttribute('position', new THREE.BufferAttribute(sidePositions, 3));
    sideGeom.computeVertexNormals();
    const sideMesh = new THREE.Mesh(sideGeom, bodyMat);
    sideMesh.castShadow = !transparentFaces;
    sideMesh.receiveShadow = true;
    root.add(sideMesh);

    // 2. Highlighted Base Plate
    const baseGeom = new THREE.BoxGeometry(w, 0.035, d);
    const baseMesh = new THREE.Mesh(baseGeom, baseMat);
    baseMesh.position.y = 0.0175;
    baseMesh.receiveShadow = true;
    root.add(baseMesh);

    // 3. Crisp Wireframe Edges
    const edgeGeom = new THREE.BufferGeometry().setFromPoints([
      v0, v1, v1, v2, v2, v3, v3, v0,
      v0, apex, v1, apex, v2, apex, v3, apex,
    ]);
    root.add(new THREE.LineSegments(edgeGeom, edgeMat));

    // 4. Corner & Apex Spheres
    addVertexDots(root, [v0, v1, v2, v3], 0x0f172a, 0.055);
    addVertexDots(root, [apex], 0x2563eb, 0.08);
    addVertexDots(root, [new THREE.Vector3(0, 0.02, 0)], 0xdc2626, 0.06);

    // 5. Internal Vertical Height Line
    if (showHeightLine) {
      root.add(
        createDashedRod(new THREE.Vector3(0, 0.04, 0), apex, 0xdc2626, 0.024)
      );
    }

    // 6. Floating 3D Sprites
    const sW = createLabelSprite(`${rawW} ${unit}`, '#0f172a', maxAnisotropy);
    sW.position.set(0, -0.22, hd + 0.3);
    labelGroup.add(sW);

    const sD = createLabelSprite(`${rawD} ${unit}`, '#0f172a', maxAnisotropy);
    sD.position.set(hw + 0.42, -0.22, 0);
    labelGroup.add(sD);

    const sH = createLabelSprite(`t = ${rawH} ${unit}`, '#dc2626', maxAnisotropy);
    sH.position.set(0.45, h * 0.55, 0);
    labelGroup.add(sH);

    const sV = createLabelSprite('V (Puncak)', '#2563eb', maxAnisotropy);
    sV.position.set(0, h + 0.28, 0);
    labelGroup.add(sV);

    centerY = h * 0.45;
  } else if (spec.shape === 'triangular-pyramid') {
    const rad = Math.max(w, d) * 0.62;
    const v0 = new THREE.Vector3(0, 0, rad);
    const v1 = new THREE.Vector3(rad * Math.sin((2 * Math.PI) / 3), 0, rad * Math.cos((2 * Math.PI) / 3));
    const v2 = new THREE.Vector3(rad * Math.sin((4 * Math.PI) / 3), 0, rad * Math.cos((4 * Math.PI) / 3));
    const apex = new THREE.Vector3(0, h, 0);

    const sidePos = new Float32Array([
      v0.x, 0, v0.z, v1.x, 0, v1.z, apex.x, apex.y, apex.z,
      v1.x, 0, v1.z, v2.x, 0, v2.z, apex.x, apex.y, apex.z,
      v2.x, 0, v2.z, v0.x, 0, v0.z, apex.x, apex.y, apex.z,
    ]);
    const sideGeom = new THREE.BufferGeometry();
    sideGeom.setAttribute('position', new THREE.BufferAttribute(sidePos, 3));
    sideGeom.computeVertexNormals();
    root.add(new THREE.Mesh(sideGeom, bodyMat));

    const basePos = new Float32Array([v0.x, 0.015, v0.z, v2.x, 0.015, v2.z, v1.x, 0.015, v1.z]);
    const baseGeom = new THREE.BufferGeometry();
    baseGeom.setAttribute('position', new THREE.BufferAttribute(basePos, 3));
    baseGeom.computeVertexNormals();
    root.add(new THREE.Mesh(baseGeom, baseMat));

    const edgeGeom = new THREE.BufferGeometry().setFromPoints([
      v0, v1, v1, v2, v2, v0,
      v0, apex, v1, apex, v2, apex,
    ]);
    root.add(new THREE.LineSegments(edgeGeom, edgeMat));
    addVertexDots(root, [v0, v1, v2], 0x0f172a, 0.055);
    addVertexDots(root, [apex], 0x2563eb, 0.08);

    if (showHeightLine) {
      root.add(createDashedRod(new THREE.Vector3(0, 0.02, 0), apex, 0xdc2626, 0.024));
    }

    const sH = createLabelSprite(`t = ${rawH} ${unit}`, '#dc2626', maxAnisotropy);
    sH.position.set(0.45, h * 0.55, 0);
    labelGroup.add(sH);

    const sW = createLabelSprite(`Tapak = ${rawW} ${unit}`, '#0f172a', maxAnisotropy);
    sW.position.set(0, -0.22, rad + 0.25);
    labelGroup.add(sW);

    centerY = h * 0.45;
  } else if (spec.shape === 'cube' || spec.shape === 'cuboid') {
    const bw = spec.shape === 'cube' ? w : w;
    const bh = spec.shape === 'cube' ? w : h;
    const bd = spec.shape === 'cube' ? w : d;

    const boxGeom = new THREE.BoxGeometry(bw, bh, bd);
    const boxMesh = new THREE.Mesh(boxGeom, bodyMat);
    boxMesh.position.y = bh / 2;
    boxMesh.castShadow = !transparentFaces;
    root.add(boxMesh);

    const baseGeom = new THREE.BoxGeometry(bw * 0.99, 0.04, bd * 0.99);
    const baseMesh = new THREE.Mesh(baseGeom, baseMat);
    baseMesh.position.y = 0.02;
    root.add(baseMesh);

    const edges = new THREE.EdgesGeometry(boxGeom);
    const edgeLines = new THREE.LineSegments(edges, edgeMat);
    edgeLines.position.y = bh / 2;
    root.add(edgeLines);

    const corners: THREE.Vector3[] = [];
    for (const sx of [-bw / 2, bw / 2]) {
      for (const sy of [0, bh]) {
        for (const sz of [-bd / 2, bd / 2]) {
          corners.push(new THREE.Vector3(sx, sy, sz));
        }
      }
    }
    addVertexDots(root, corners, 0x0f172a, 0.05);

    if (showHeightLine) {
      root.add(
        createDashedRod(
          new THREE.Vector3(-bw / 2, 0, bd / 2),
          new THREE.Vector3(bw / 2, bh, -bd / 2),
          0xdc2626,
          0.018
        )
      );
    }

    const sW = createLabelSprite(`${rawW} ${unit}`, '#0f172a', maxAnisotropy);
    sW.position.set(0, -0.22, bd / 2 + 0.25);
    labelGroup.add(sW);

    if (spec.shape === 'cuboid') {
      const sD = createLabelSprite(`${rawD} ${unit}`, '#0f172a', maxAnisotropy);
      sD.position.set(bw / 2 + 0.42, -0.22, 0);
      labelGroup.add(sD);

      const sH = createLabelSprite(`t = ${rawH} ${unit}`, '#dc2626', maxAnisotropy);
      sH.position.set(bw / 2 + 0.42, bh / 2, bd / 2);
      labelGroup.add(sH);
    } else {
      const sH = createLabelSprite(`sisi = ${rawW} ${unit}`, '#2563eb', maxAnisotropy);
      sH.position.set(bw / 2 + 0.45, bh / 2, bd / 2);
      labelGroup.add(sH);
    }

    centerY = bh / 2;
    boundingRadius = Math.max(bw, bh, bd) * 0.9;
  } else if (spec.shape === 'prism') {
    const triShape = new THREE.Shape();
    triShape.moveTo(-w / 2, 0);
    triShape.lineTo(w / 2, 0);
    triShape.lineTo(0, h);
    triShape.closePath();

    const prismGeom = new THREE.ExtrudeGeometry(triShape, {
      depth: d,
      bevelEnabled: false,
    });
    prismGeom.translate(0, 0, -d / 2);
    const prismMesh = new THREE.Mesh(prismGeom, bodyMat);
    root.add(prismMesh);

    const baseGeom = new THREE.BoxGeometry(w, 0.04, d);
    const baseMesh = new THREE.Mesh(baseGeom, baseMat);
    baseMesh.position.y = 0.02;
    root.add(baseMesh);

    const edges = new THREE.EdgesGeometry(prismGeom, 15);
    root.add(new THREE.LineSegments(edges, edgeMat));

    addVertexDots(
      root,
      [
        new THREE.Vector3(-w / 2, 0, -d / 2),
        new THREE.Vector3(w / 2, 0, -d / 2),
        new THREE.Vector3(0, h, -d / 2),
        new THREE.Vector3(-w / 2, 0, d / 2),
        new THREE.Vector3(w / 2, 0, d / 2),
        new THREE.Vector3(0, h, d / 2),
      ],
      0x0f172a,
      0.055
    );

    if (showHeightLine) {
      root.add(createDashedRod(new THREE.Vector3(0, 0.02, d / 2), new THREE.Vector3(0, h, d / 2), 0xdc2626, 0.02));
    }

    const sW = createLabelSprite(`b = ${rawW} ${unit}`, '#0f172a', maxAnisotropy);
    sW.position.set(0, -0.22, d / 2 + 0.25);
    labelGroup.add(sW);

    const sH = createLabelSprite(`t = ${rawH} ${unit}`, '#dc2626', maxAnisotropy);
    sH.position.set(0.45, h * 0.55, d / 2 + 0.15);
    labelGroup.add(sH);

    const sD = createLabelSprite(`panjang = ${rawD} ${unit}`, '#2563eb', maxAnisotropy);
    sD.position.set(w / 2 + 0.48, 0.1, 0);
    labelGroup.add(sD);

    centerY = h * 0.45;
  } else if (spec.shape === 'cylinder') {
    const cylGeom = new THREE.CylinderGeometry(r, r, h, 40, 1, false);
    const cylMesh = new THREE.Mesh(cylGeom, bodyMat);
    cylMesh.position.y = h / 2;
    root.add(cylMesh);

    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.99, r * 0.99, 0.04, 40), baseMat);
    baseDisc.position.y = 0.02;
    root.add(baseDisc);

    const rimGeom = new THREE.TorusGeometry(r, 0.02, 10, 48);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const botRim = new THREE.Mesh(rimGeom, rimMat);
    botRim.rotation.x = Math.PI / 2;
    root.add(botRim);

    const topRim = new THREE.Mesh(rimGeom, rimMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = h;
    root.add(topRim);

    if (showHeightLine) {
      root.add(createDashedRod(new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(0, h, 0), 0xdc2626, 0.022));
      root.add(createDashedRod(new THREE.Vector3(0, h, 0), new THREE.Vector3(r, h, 0), 0x2563eb, 0.022));
    }
    addVertexDots(root, [new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0, h, 0)], 0xdc2626, 0.055);

    const sR = createLabelSprite(`j = ${rawR} ${unit}`, '#2563eb', maxAnisotropy);
    sR.position.set(r * 0.6, h + 0.25, 0);
    labelGroup.add(sR);

    const sH = createLabelSprite(`t = ${rawH} ${unit}`, '#dc2626', maxAnisotropy);
    sH.position.set(0.45, h / 2, 0);
    labelGroup.add(sH);

    centerY = h / 2;
    boundingRadius = Math.max(r * 2, h) * 0.85;
  } else if (spec.shape === 'cone') {
    const coneGeom = new THREE.ConeGeometry(r, h, 40, 1, false);
    const coneMesh = new THREE.Mesh(coneGeom, bodyMat);
    coneMesh.position.y = h / 2;
    root.add(coneMesh);

    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.99, r * 0.99, 0.04, 40), baseMat);
    baseDisc.position.y = 0.02;
    root.add(baseDisc);

    const rimGeom = new THREE.TorusGeometry(r, 0.02, 10, 48);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const botRim = new THREE.Mesh(rimGeom, rimMat);
    botRim.rotation.x = Math.PI / 2;
    root.add(botRim);

    const apex = new THREE.Vector3(0, h, 0);
    addVertexDots(root, [apex], 0x2563eb, 0.075);
    addVertexDots(root, [new THREE.Vector3(0, 0.02, 0)], 0xdc2626, 0.055);

    if (showHeightLine) {
      root.add(createDashedRod(new THREE.Vector3(0, 0.03, 0), apex, 0xdc2626, 0.022));
      root.add(createDashedRod(new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(r, 0.03, 0), 0x2563eb, 0.022));
    }

    const sR = createLabelSprite(`j = ${rawR} ${unit}`, '#2563eb', maxAnisotropy);
    sR.position.set(r * 0.65, -0.22, 0.25);
    labelGroup.add(sR);

    const sH = createLabelSprite(`t = ${rawH} ${unit}`, '#dc2626', maxAnisotropy);
    sH.position.set(0.42, h * 0.52, 0);
    labelGroup.add(sH);

    centerY = h * 0.45;
    boundingRadius = Math.max(r * 2, h) * 0.85;
  } else {
    // sphere
    const sr = Math.max(0.95, Math.min(1.45, r));
    const sphGeom = new THREE.SphereGeometry(sr, 40, 28);
    const sphMesh = new THREE.Mesh(sphGeom, bodyMat);
    sphMesh.position.y = sr;
    root.add(sphMesh);

    const eqRingGeom = new THREE.TorusGeometry(sr * 1.004, 0.018, 10, 56);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const eqRing = new THREE.Mesh(eqRingGeom, ringMat);
    eqRing.position.y = sr;
    eqRing.rotation.x = Math.PI / 2;
    root.add(eqRing);

    const merRing = new THREE.Mesh(eqRingGeom, ringMat);
    merRing.position.y = sr;
    root.add(merRing);

    addVertexDots(root, [new THREE.Vector3(0, sr, 0)], 0xdc2626, 0.07);
    if (showHeightLine) {
      root.add(
        createDashedRod(new THREE.Vector3(0, sr, 0), new THREE.Vector3(sr, sr, 0), 0xdc2626, 0.024)
      );
    }

    const sR = createLabelSprite(`j = ${rawR} ${unit}`, '#dc2626', maxAnisotropy);
    sR.position.set(sr * 0.65, sr + 0.34, 0.15);
    labelGroup.add(sR);

    centerY = sr;
    boundingRadius = sr * 1.75;
  }

  return { group: root, centerY, boundingRadius };
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh || (child as THREE.LineSegments).isLineSegments) {
      const renderable = child as THREE.Mesh | THREE.LineSegments;
      renderable.geometry?.dispose();
      if (Array.isArray(renderable.material)) {
        renderable.material.forEach((m) => m.dispose());
      } else {
        renderable.material?.dispose();
      }
    } else if ((child as THREE.Sprite).isSprite) {
      const sp = child as THREE.Sprite;
      sp.material.map?.dispose();
      sp.material.dispose();
    }
  });
}

export const ThreeDWhiteboardCanvas: React.FC<ThreeDWhiteboardCanvasProps> = ({ spec }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [transparentFaces, setTransparentFaces] = useState<boolean>(
    spec.transparentFaces ?? true
  );
  const [autoRotate, setAutoRotate] = useState<boolean>(Boolean(spec.autoRotate));
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetPresetRef = useRef<THREE.Vector3 | null>(null);
  const centerYRef = useRef<number>(1.2);
  const distRef = useRef<number>(4.8);
  const requestRenderRef = useRef<() => void>(() => {});
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    setTransparentFaces(spec.transparentFaces ?? true);
    setAutoRotate(Boolean(spec.autoRotate));
  }, [spec]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(280, container.clientWidth || 560);
    const height = Math.max(240, container.clientHeight || 320);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f8fafc');
    scene.fog = new THREE.Fog('#f8fafc', 12, 26);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm/cool 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rimLight.position.set(-5, 3, -5);
    scene.add(rimLight);

    // Ground grid + soft contact shadow disc
    const grid = new THREE.GridHelper(10, 14, 0x94a3b8, 0xe2e8f0);
    grid.position.y = -0.025;
    grid.visible = showGrid;
    scene.add(grid);

    const contactTex = createContactShadowTexture();
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 4.2),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.5,
      })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.02;
    scene.add(contactPlane);

    // Build 3D Math Subject
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const { group: subjectGroup, centerY, boundingRadius } = buildCompositeShapeGroup(
      spec,
      transparentFaces,
      spec.showHeightLine ?? true,
      showLabels,
      maxAnisotropy
    );
    scene.add(subjectGroup);
    centerYRef.current = centerY;

    const idealDist = Math.max(4.4, boundingRadius * 2.15);
    distRef.current = idealDist;

    camera.position.set(idealDist * 0.72, centerY + idealDist * 0.46, idealDist * 0.72);
    camera.lookAt(0, centerY, 0);

    // OrbitControls — full 360° horizontal & top/bottom vertical rotation!
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.target.set(0, centerY, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.minDistance = 2.0;
    controls.maxDistance = 14.0;
    controls.minPolarAngle = 0.04;
    controls.maxPolarAngle = Math.PI - 0.04;
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 1.6;
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced / Paced rendering per Three.js skill guidelines
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        // Smooth camera preset transition
        let animatingCamera = false;
        if (targetPresetRef.current) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            targetPresetRef.current.x,
            8,
            dt
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            targetPresetRef.current.y,
            8,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            targetPresetRef.current.z,
            8,
            dt
          );
          if (camera.position.distanceTo(targetPresetRef.current) < 0.03) {
            camera.position.copy(targetPresetRef.current);
            targetPresetRef.current = null;
          } else {
            animatingCamera = true;
          }
        }

        const didUpdate = controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || animatingCamera || didUpdate || (!isSoftwareGl && autoRotateRef.current)) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;

    const handleControlStart = () => {
      targetPresetRef.current = null;
    };
    const handleControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(240, Math.round(entry.contentRect.width));
      const h = Math.max(220, Math.round(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      disposeObject3D(subjectGroup);
      contactPlane.geometry.dispose();
      (contactPlane.material as THREE.Material).dispose();
      contactTex.dispose();
      grid.geometry.dispose();
      if (Array.isArray(grid.material)) grid.material.forEach((m) => m.dispose());
      else grid.material.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [spec, transparentFaces, showGrid, showLabels]);

  // Sync autoRotate toggle without rebuilding the scene
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.autoRotate = autoRotate;
    if (autoRotate) {
      requestRenderRef.current();
    }
  }, [autoRotate]);

  const setCameraPreset = (preset: ViewPreset) => {
    const d = distRef.current;
    const cy = centerYRef.current;
    let nextPos: THREE.Vector3;

    if (preset === 'front') {
      nextPos = new THREE.Vector3(0, cy + 0.15, d);
    } else if (preset === 'top') {
      nextPos = new THREE.Vector3(0.01, cy + d, 0.01);
    } else if (preset === 'bottom') {
      nextPos = new THREE.Vector3(0.01, cy - d, 0.01);
    } else if (preset === 'side') {
      nextPos = new THREE.Vector3(d, cy + 0.15, 0);
    } else {
      nextPos = new THREE.Vector3(d * 0.72, cy + d * 0.46, d * 0.72);
    }

    controlsRef.current?.target.set(0, cy, 0);
    targetPresetRef.current = nextPos;
    requestRenderRef.current();
  };

  const nudgeOrbit = (dAzimuthDeg: number, dPolarDeg: number) => {
    const cam = cameraRef.current;
    const controls = controlsRef.current;
    if (!cam || !controls) return;
    targetPresetRef.current = null;
    const offset = cam.position.clone().sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    sph.theta += THREE.MathUtils.degToRad(dAzimuthDeg);
    sph.phi = THREE.MathUtils.clamp(
      sph.phi + THREE.MathUtils.degToRad(dPolarDeg),
      0.06,
      Math.PI - 0.06
    );
    offset.setFromSpherical(sph);
    cam.position.copy(controls.target).add(offset);
    controls.update();
    requestRenderRef.current();
  };

  return (
    <div className="w-full space-y-2.5">
      {/* Unobstructed 3D Viewport */}
      <div className="relative w-full h-[300px] sm:h-[340px] rounded-2xl overflow-hidden border-2 border-slate-950 bg-slate-50">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Minimal static badge top-left */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-white/95 border border-slate-300 text-[11px] font-bold text-slate-800 shadow-xs">
          {SHAPE_NAMES_MS[spec.shape]} · Seret untuk pusing 360°
        </div>
      </div>

      {/* Unified Compact Control Bar underneath viewport (zero viewport occlusion) */}
      <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Directional Nudge Buttons (Kiri, Kanan, Atas, Bawah) */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-bold text-slate-600 mr-1 hidden sm:inline">Pusing:</span>
          <button
            type="button"
            onClick={() => nudgeOrbit(-25, 0)}
            title="Pusing Kiri"
            aria-label="Pusing Kiri"
            className="p-1.5 rounded-lg bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => nudgeOrbit(25, 0)}
            title="Pusing Kanan"
            aria-label="Pusing Kanan"
            className="p-1.5 rounded-lg bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => nudgeOrbit(0, -22)}
            title="Lihat dari Atas"
            aria-label="Pusing Atas"
            className="p-1.5 rounded-lg bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => nudgeOrbit(0, 22)}
            title="Lihat dari Bawah"
            aria-label="Pusing Bawah"
            className="p-1.5 rounded-lg bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Camera Angle Presets */}
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              { id: 'iso', label: '3D' },
              { id: 'front', label: 'Depan' },
              { id: 'side', label: 'Sisi' },
              { id: 'top', label: 'Atas' },
              { id: 'bottom', label: 'Bawah' },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setCameraPreset(v.id)}
              className="px-2 py-1 rounded-lg bg-white hover:bg-blue-50 border border-slate-300 text-[11px] font-bold text-slate-800 cursor-pointer"
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Visual Toggles */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setTransparentFaces((t) => !t)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
              transparentFaces
                ? 'bg-sky-100 border-blue-500 text-blue-900'
                : 'bg-white border-slate-300 text-slate-700'
            }`}
          >
            {transparentFaces ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            <span>Lutsinar</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLabels((l) => !l)}
            className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
              showLabels
                ? 'bg-amber-100 border-amber-500 text-amber-950'
                : 'bg-white border-slate-300 text-slate-700'
            }`}
          >
            Label
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            title="Tunjuk/Sorok Grid Lantai"
            className={`p-1.5 rounded-lg border cursor-pointer ${
              showGrid
                ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                : 'bg-white border-slate-300 text-slate-700'
            }`}
          >
            <Grid3x3 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((a) => !a)}
            title="Putar Automatik"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
              autoRotate
                ? 'bg-violet-600 border-violet-700 text-white'
                : 'bg-white border-slate-300 text-slate-700'
            }`}
          >
            {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>Auto</span>
          </button>

          <button
            type="button"
            onClick={() => setCameraPreset('iso')}
            title="Reset Pandangan"
            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
