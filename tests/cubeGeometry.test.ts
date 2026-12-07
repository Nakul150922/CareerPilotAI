import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CONNECTION_PALETTE,
  CUBE_FACES,
  CUBE_HALF_SIZE,
  IO_PATHWAYS,
  MAX_PITCH,
  MAX_YAW,
  MIN_PITCH,
  MIN_YAW,
  REST_PITCH,
  REST_YAW,
  buildHorizontalConnectorPath,
  buildOrthogonalConnectorPath,
  buildRoundedFacePoints,
  buildVerticalConnectorPath,
  buildVerticalOrthogonalConnectorPath,
  computeConvexHull2D,
  evaluateCubicBezier,
  isPointOnCubeExteriorSurface,
  projectVec3,
  rotateVec3,
} from '../src/lib/cubeGeometry.ts';

describe('Central Career Intelligence Section Geometry & Pathways', () => {
  it('shows strictly the 3 visible exterior faces and culls all 3 opposite hidden faces across clamped rotation', () => {
    const sampleAngles = [
      { pitch: REST_PITCH, yaw: REST_YAW },
      { pitch: MIN_PITCH, yaw: MIN_YAW },
      { pitch: MAX_PITCH, yaw: MAX_YAW },
      { pitch: MIN_PITCH, yaw: MAX_YAW },
      { pitch: MAX_PITCH, yaw: MIN_YAW },
    ];

    for (const { pitch, yaw } of sampleAngles) {
      const visible = CUBE_FACES.filter((f) => rotateVec3(f.normal, pitch, yaw).z > 0);
      const hidden = CUBE_FACES.filter((f) => rotateVec3(f.normal, pitch, yaw).z <= 0);
      assert.equal(visible.length, 3);
      assert.equal(hidden.length, 3);
      assert.deepEqual(
        visible.map((f) => f.id).sort(),
        ['left-input', 'right-output', 'top-chassis']
      );
    }
  });

  it('terminates all 5 input and output ports strictly on the outer exterior cube surface', () => {
    for (const pathway of IO_PATHWAYS) {
      assert.ok(isPointOnCubeExteriorSurface(pathway.entryPort, CUBE_HALF_SIZE));
      assert.equal(pathway.entryPort.x, -CUBE_HALF_SIZE);

      assert.ok(isPointOnCubeExteriorSurface(pathway.exitPort, CUBE_HALF_SIZE));
      assert.equal(pathway.exitPort.z, CUBE_HALF_SIZE);
    }
  });

  it('builds horizontal SVG cubic curves strictly outside the cube without crossing interior faces', () => {
    const sampleAngles = [
      { pitch: REST_PITCH, yaw: REST_YAW },
      { pitch: MIN_PITCH, yaw: MIN_YAW },
      { pitch: MAX_PITCH, yaw: MAX_YAW },
    ];

    for (const { pitch, yaw } of sampleAngles) {
      for (const pathway of IO_PATHWAYS) {
        const entryProj = projectVec3(rotateVec3(pathway.entryPort, pitch, yaw), 400, 160, 100);
        const exitProj = projectVec3(rotateVec3(pathway.exitPort, pitch, yaw), 400, 160, 100);

        const inStart = { x: 220, y: 80 + pathway.index * 36 };
        const outEnd = { x: 580, y: 80 + pathway.index * 36 };

        const inCurve = buildHorizontalConnectorPath(inStart, entryProj);
        const outCurve = buildHorizontalConnectorPath(exitProj, outEnd);

        // Input path stays strictly to the left of the entry port (no face overlap)
        assert.ok(inCurve.p0.x < inCurve.p3.x);
        assert.ok(inCurve.p1.x >= inCurve.p0.x && inCurve.p2.x <= inCurve.p3.x);

        // Output path stays strictly to the right of the exit port (no face overlap)
        assert.ok(outCurve.p0.x < outCurve.p3.x);
        assert.ok(outCurve.p1.x >= outCurve.p0.x && outCurve.p2.x <= outCurve.p3.x);

        assert.deepEqual(evaluateCubicBezier(inCurve.p0, inCurve.p1, inCurve.p2, inCurve.p3, 1), {
          x: entryProj.x,
          y: entryProj.y,
        });
        assert.deepEqual(evaluateCubicBezier(outCurve.p0, outCurve.p1, outCurve.p2, outCurve.p3, 0), {
          x: exitProj.x,
          y: exitProj.y,
        });

        const mobileIn = buildVerticalConnectorPath({ x: 100, y: 20 }, entryProj, 'down-to-port');
        assert.deepEqual(evaluateCubicBezier(mobileIn.p0, mobileIn.p1, mobileIn.p2, mobileIn.p3, 1), {
          x: entryProj.x,
          y: entryProj.y,
        });
      }
    }
  });

  it('defines the 5 exact short input labels, matching short solution labels, and 5 connection colours', () => {
    assert.equal(IO_PATHWAYS.length, 5);
    assert.deepEqual(
      IO_PATHWAYS.map((p) => p.inputLabel),
      ['Gap Year', 'Career Confusion', 'Skill Gap', 'Salary Growth', 'Career Switch']
    );
    assert.deepEqual(
      IO_PATHWAYS.map((p) => p.solutionLabel),
      [
        'Career Roadmap',
        'Career Discovery',
        'Skill Analysis',
        'Salary Intelligence',
        'Career Comparison',
      ]
    );

    assert.equal(CONNECTION_PALETTE.red.darkHex, '#FF5268');
    assert.equal(CONNECTION_PALETTE.yellow.darkHex, '#FFD166');
    assert.equal(CONNECTION_PALETTE.blue.darkHex, '#55B8FF');
    assert.equal(CONNECTION_PALETTE.green.darkHex, '#65E6A5');
    assert.equal(CONNECTION_PALETTE.violet.darkHex, '#B58CFF');

    const usedColors = new Set(IO_PATHWAYS.map((p) => p.colorGroup));
    assert.equal(usedColors.size, 5);

    const uniqueDelays = new Set(IO_PATHWAYS.map((p) => p.dashDelaySeconds));
    assert.equal(uniqueDelays.size, 5);
  });

  it('generates coplanar rounded face perimeters and convex hull silhouette cleanly', () => {
    for (const face of CUBE_FACES) {
      const pts = buildRoundedFacePoints(face);
      assert.ok(pts.length >= 16);
      for (const p of pts) {
        const dist = p.x * face.normal.x + p.y * face.normal.y + p.z * face.normal.z;
        assert.ok(Math.abs(dist - CUBE_HALF_SIZE) < 1e-9);
      }
    }

    const hull = computeConvexHull2D([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
      { x: 5, y: 5 },
    ]);
    assert.equal(hull.length, 4);
  });

  it('builds 90-degree orthogonal connector paths cleanly between tiles and cube ports', () => {
    const ortho = buildOrthogonalConnectorPath({ x: 100, y: 80 }, { x: 300, y: 140 }, 0.6);
    assert.equal(ortho.elbowX, 220);
    assert.deepEqual(ortho.points, [
      { x: 100, y: 80 },
      { x: 220, y: 80 },
      { x: 220, y: 140 },
      { x: 300, y: 140 },
    ]);

    const vert = buildVerticalOrthogonalConnectorPath({ x: 120, y: 40 }, { x: 200, y: 140 }, 0.5);
    assert.equal(vert.elbowY, 90);
    assert.deepEqual(vert.points, [
      { x: 120, y: 40 },
      { x: 120, y: 90 },
      { x: 200, y: 90 },
      { x: 200, y: 140 },
    ]);
  });
});
