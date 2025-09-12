export class Movement {
  static computeTwoBodiesMomentum(body1, body2) {
    const { mass: m1, vx: vx1, vy: vy1 } = body1;
    const { mass: m2, vx: vx2, vy: vy2 } = body2;

    const vx = (m1 * vx1 + m2 * vx2) / (m1 + m2);
    const vy = (m1 * vy1 + m2 * vy2) / (m1 + m2);

    return { vx, vy };
  }
}

export class Gravity {
  static computeGravitationalForce(body1, body2, gravityConstant) {
    const { mass: mass1 } = body1;
    const { mass: mass2 } = body2;
    const { d, dx, dy } = Geometry.distanceBetween2Points(body1, body2);

    const f = (mass1 * mass2 * gravityConstant) / Math.pow(d, 2);
    const fx = f * dx;
    const fy = f * dy;

    return { f, fx, fy };
  }
}

export class Geometry {
  static distanceBetween2Points(point1, point2) {
    const { x: x1, y: y1 } = point1;
    const { x: x2, y: y2 } = point2;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.sqrt(dx * dx + dy * dy);
    return { d, dx, dy };
  }

  static polar2Cartasian(angle, orbitRadius){
    return {
      x: orbitRadius * Math.cos(angle),
      y: orbitRadius * Math.sin(angle),
    };
  }

  
}
