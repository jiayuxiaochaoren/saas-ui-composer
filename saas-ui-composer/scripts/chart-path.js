// SVG line through observations in increasing x order. A missing observation
// starts a new subpath. Never bridge a gap or smooth across a local extremum.
function chartPath(points, curve = "linear") {
  const commands = [];
  let run = [];
  function draw() {
    if (!run.length) return;
    const slopes = run.slice(1).map(([x,y],i) => (y-run[i][1])/(x-run[i][0]));
    const tangent = i => {
      if (i===0) return slopes[0];
      if (i===slopes.length) return slopes[i-1];
      const a=slopes[i-1], b=slopes[i];
      return a*b>0 ? 2*a*b/(a+b) : 0;
    };
    commands.push("M"+run[0].join(","));
    for (let i=1;i<run.length;i++) {
      const [x,y]=run[i], [u,v]=run[i-1], w=(x-u)/3;
      if (curve==="monotone" && run.length>2)
        commands.push("C"+[u+w,v+tangent(i-1)*w,x-w,y-tangent(i)*w,x,y].join(","));
      else commands.push("L"+x+","+y);
    }
    run=[];
  }
  for (const point of points) {
    if (!Array.isArray(point) || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
      draw();
      continue;
    }
    if (run.length && point[0]<=run[run.length-1][0]) throw RangeError("横坐标须按升序传入");
    run.push([point[0],point[1]]);
  }
  draw();
  return commands.join(" ");
}
if (typeof module!=="undefined" && module.exports) module.exports={ chartPath };
