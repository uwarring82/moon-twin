// Each accepted segment contributes to the same stride, even at a low frame rate.
export function makeStride() {
  const spacing=.70;
  let remaining=spacing/2, side=1;
  return {
    reset() { remaining=spacing/2; side=1; },
    walk(x,z,endX,endZ,heading,stamp) {
      const dx=endX-x, dz=endZ-z, length=Math.hypot(dx,dz);
      if(!length) return;
      let distance=remaining;
      while(distance<=length) {
        stamp(x+dx*distance/length+side*.105*Math.cos(heading),
          z+dz*distance/length+side*.105*Math.sin(heading),heading,side);
        side=-side;
        distance+=spacing;
      }
      remaining=distance-length;
    },
  };
}

export function grainPosition(grain,t,gravity) {
  return [grain.x+t*grain.vx, grain.y+t*(grain.vy-.5*gravity*t), grain.z+t*grain.vz];
}

// Bracket the first terrain crossing even when a tab resumes after a long frame.
export function firstContact(grain,start,end,gravity,ground) {
  function clearance(t) {
    const [x,y,z]=grainPosition(grain,t,gravity);
    return y-ground(x,z);
  }
  for(let lo=start;lo<end;) {
    let hi=Math.min(end,lo+.025);
    if(clearance(hi)<=0) {
      for(let i=0;i<12;i++) {
        const mid=(lo+hi)/2;
        if(clearance(mid)>0) lo=mid; else hi=mid;
      }
      return grainPosition(grain,hi,gravity);
    }
    lo=hi;
  }
  return null;
}
