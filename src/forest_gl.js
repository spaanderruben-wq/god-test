(function () {
  const F = window.FOREST = window.FOREST || {};
  const LTG = !/[?&]atmo=0(&|$)/.test(location.search), lt = (a, b) => LTG ? a : (b || '');
  const ENDG = /[?&]end(=|&|$)/.test(location.search), en = a => ENDG ? a : '';
  const COMMON = `
precision highp float; precision highp sampler2D;
uniform vec3 uCam; uniform float uTime; uniform vec3 uFogCol; uniform float uFogD; uniform vec3 uSkyAmb;
uniform vec3 uMoonDir; uniform vec3 uMoonCol; uniform vec3 uShaftCol; uniform vec4 uFlash; uniform vec3 uFlashDir; uniform vec3 uFlashCol;
uniform float uAdapt; uniform sampler2D uLand; uniform sampler2D uNoise; uniform vec2 uRes; uniform int uSteps;
uniform float uSat; uniform vec3 uTint; uniform float uGround0; uniform float uSeed; uniform float uVig;
uniform vec3 uZenith; uniform vec3 uHorizon; uniform float uFieldK; uniform float uBeamFog; uniform vec2 uWin; uniform sampler2D uLand2;
uniform float uMeadowDim; uniform float uCamOpen; uniform sampler2D uNear; uniform vec2 uNearC; uniform sampler2D uBark; uniform sampler2D uFloor; uniform float uPool; uniform float uDim; uniform float uGAmb;
uniform vec4 uTun; uniform vec4 uTun2; uniform vec4 uBr; uniform vec4 uBr2; uniform float uCamTun; uniform float uWrap; uniform float uLmk; uniform float uBrK; uniform vec4 uCarL; uniform vec4 uCarB; uniform vec3 uCarD; uniform vec4 uCarP[2]; uniform vec4 uCarQ[2]; uniform float uGrassK; uniform float uFieldMoon; uniform float uEdge;
${lt(`uniform vec4 uLt; uniform vec3 uLtCol; uniform vec3 uLtFog; uniform vec4 uLtP; uniform vec2 uLtQ; uniform vec2 uLtE; uniform sampler2D uLtSh; uniform float uSee;
`)}${F.edge.glsl}float gFlashK = 0.; float gFogK = 1.;
float tunS(vec2 xz){ return dot(xz - uTun.xy, uTun.zw); }
float tunIn(vec3 p){
  vec2 d = p.xz - uTun.xy; float s = dot(d, uTun.zw), q = abs(d.x * uTun.w - d.y * uTun.z), y = p.y - (uTun2.z + uTun2.w * s);
  return step(0., s) * step(s, uTun2.x) * step(q, uTun2.y) * step(y, 7.3) * step(-1.5, y);
}
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec4 land(vec2 xz){ return textureLod(uLand, (xz - uWin) / 1024., 0.); }
vec4 land2(vec2 xz){ return textureLod(uLand2, (xz - uWin) / 1024., 0.); }
float canopyT(vec3 p, float gy){
  float cy = gy + 22., lift = max(0., cy - p.y);
  float T = land(p.xz + uMoonDir.xz / uMoonDir.y * lift).a;
  return mix(T, 1., smoothstep(cy - 8., cy + 6., p.y));
}
${en(`
uniform vec4 uMz; uniform vec3 uMzC; uniform sampler2D uMzS;
float gMzN = 1.;
float mzShade(vec3 d, float dh, float bias){
  float a = (atan(d.z, d.x) / 6.2831853 + .5) * 1024. - .5, i = floor(a), f = a - i, up = d.y / max(dh, .05), s = 0.;
  for (int k = 0; k < 4; k++) { int u = (int(i) + k + 1023) & 1023; float w = (k == 0 ? 1. - f : k == 3 ? f : 1.) / 3.;
    float t = texelFetch(uMzS, ivec2(u, 0), 0).r; vec2 q = texelFetch(uMzS, ivec2(u, 1), 0).rg;
    s += w * max(smoothstep(t + bias, t + bias + .3, dh), smoothstep(q.r + .9, q.r + 1.5, dh) * smoothstep(q.g + .04, q.g - .06, up)); }
  return 1. - s; }
float mzI(vec3 n, vec3 p, float wrap, float bias){
  if (uMz.w <= 0.) return 0.; vec3 d = p - uMz.xyz; float d2 = dot(d, d); if (d2 > 1156.) return 0.; float dd = sqrt(d2), nl = (dot(n, -d) / max(dd, 1e-3) + wrap) / (1. + wrap); if (nl <= 0.) return 0.; gMzN = nl;
  float I = uMz.w * nl / (d2 * .042 + 1.1) * (1. - smoothstep(14., 34., dd)); if (I < .004) return 0.;
  I *= mzShade(d, length(d.xz), bias); gFlashK = max(gFlashK, clamp(I * 1.5, 0., 1.)); gFogK = min(gFogK, 1. - .45 * clamp(I * 1.2, 0., 1.)); return I; }
uniform vec4 uHell; uniform vec4 uHellO; uniform vec2 uHellU; uniform sampler2D uHellT;
const vec3 HFOG = vec3(.185, .0205, .0032);
vec3 hellSky(vec3 vd){
  vec2 h = normalize(vd.xz + 1e-5); float y = vd.y + (textureLod(uNoise, h * .9 + vec2(vd.y * 4., -uTime * .13), 0.).r - .5) * .014 * exp(-abs(vd.y) * 9.);
  float e = max(y, 0.); vec2 q = vd.xz / (e + .16); float n = textureLod(uNoise, q * .045 + uTime * .0035, 0.).r * .6 + textureLod(uNoise, q * .13 - uTime * .005, 0.).g * .4;
  vec3 c = (vec3(.26, .030, .0045) * exp(-e * 5.) + vec3(.022, .0026, .0016)) * (.3 + 1.4 * smoothstep(.36, .64, n)); c += vec3(.17, .018, .0025) * smoothstep(.52, .7, n) * exp(-e * 2.4); c *= mix(1., .3, smoothstep(.35, 1., e));
  float rh = .012 + .15 * smoothstep(.36, .68, textureLod(uNoise, h * .16 + .1, 0.).r) + .030 * textureLod(uNoise, h * 1.1, 0.).g + .012 * textureLod(uNoise, h * 5., 0.).b;
  return mix(c, mix(HFOG, vec3(.010, .0016, .0012), smoothstep(-.01, .06, y)), smoothstep(rh + .003, rh - .003, y)); }
vec3 dawnFog(vec3 vd){ vec2 h = normalize(vd.xz + 1e-5), s = normalize(uHellO.xz + 1e-5); float a = max(dot(vd, normalize(uHellO.xyz)), 0.); return mix(vec3(.40, .33, .34), vec3(.92, .54, .27), pow(.5 + .5 * dot(h, s), 3.)) + vec3(1., .60, .24) * (.30 * exp((a - 1.) * 40.) + .20 * exp((a - 1.) * 7.)) + vec3(.26, -.02, .02) * 4. * uHell.w * (1. - uHell.w);   }
vec3 dawnSky(vec3 vd){ float y = max(vd.y, 0.), a = dot(vd, normalize(uHellO.xyz)); vec3 c = mix(mix(dawnFog(vd), vec3(.62, .47, .42), smoothstep(.02, .16, y) * .75), vec3(.12, .27, .55), smoothstep(.07, .48, y));
  vec2 q = vd.xz / (y + .14); float n = textureLod(uNoise, q * vec2(.030, .052) + uTime * .0006, 0.).r * .62 + textureLod(uNoise, q * .13 + .3, 0.).g * .38; c = mix(c, vec3(1.05, .72, .50) * (.75 + .5 * pow(max(a, 0.), 6.)), smoothstep(.54, .78, n) * .42 * smoothstep(.03, .16, y));
  return c + vec3(1.3, 1.02, .66) * (smoothstep(.99935, .99965, a) * 3. + exp((a - 1.) * 700.) * .6); }
vec3 hellAt(vec3 alb, vec3 n, vec3 p){ if (uHell.z <= 0.) return vec3(0.); return alb * vec3(1., .19, .032) * uHell.z * (.6 - .4 * n.y) * exp(-max(p.y - uHellO.y, 0.) * .17); }
`)}
float flashI(vec3 n, vec3 p){
  if (uFlash.w <= 0.) return 0.;
  vec3 d = p - uFlash.xyz; float dd = length(d); vec3 dl = d / dd;
  float cs = dot(dl, uFlashDir), cor = smoothstep(0.95106, 0.95882, cs);
  float cone = smoothstep(0.99255, 0.99756, cs) + .27 * cor + .08 * cor * (1. - smoothstep(0.95882, 0.97030, cs)) + .12 * smoothstep(0.743, 0.788, cs);
  float nf = max(dot(n, -dl), 0.) * .75 + .25;
  float fi = cone * nf / (pow(dd, 1.6) * .3 + 1.5) * uFlash.w; gFlashK = max(gFlashK, clamp(fi * 9., 0., 1.));
  return fi;
}
float webCrack(vec2 p, vec2 c, float sd, float sc){
  vec2 d = p - c; float r = length(d), th = atan(d.y, d.x) / 6.2832 + .5; const float N = 26.; float f = th * N, id = floor(f);
  float jit = (hash12(vec2(id, sd)) - .5) * .55, da = abs(fract(f) - .5 - jit * .5) / N * 6.2832 * r;
  float len = (.25 + 1.25 * hash12(vec2(id * 1.7, sd + 3.))) * sc, on = step(.16, hash12(vec2(id * 3.3, sd + 9.)));
  float rad = (1. - smoothstep(.0009, .0030 * (1. - .5 * min(r, 1.)) + .0006, da)) * step(r, len) * on * smoothstep(.0, .012, r);
  float rr = r * (1. + .08 * sin(th * 31. + sd) + .06 * sin(th * 79. + sd * 2.)), rn = rr / (.055 * sc), rid = floor(rn), rd = min(fract(rn), 1. - fract(rn)) * .055 * sc;
  float rOn = step(.3, hash12(vec2(rid + sd, floor(f * .5)))) * step(rid, 14.), ring = (1. - smoothstep(.0008, .0024, rd)) * rOn;
  return max(rad, ring); }
vec2 h22v(vec2 p){ return vec2(hash12(p), hash12(p + 17.3)); }
float vorE(vec2 p){ vec2 ip = floor(p), fp = fract(p); float d1 = 8., d2 = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + h22v(ip + g) - fp; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  return sqrt(d2) - sqrt(d1); }
vec3 carLight(vec3 n, vec3 p){
  if (uCarL.w <= 0.) return vec3(0.);
  if (uCarB.x > 0.) {
    vec3 dq = p - uCarL.xyz; float far = length(dq); if (far > 60.) return vec3(0.); vec2 fw = normalize(uCarD.xz), rt = vec2(-fw.y, fw.x); float hy = p.y - uCarD.y * max(dot(dq.xz, fw), 0.)  , up = 1. - smoothstep(uCarB.y - uCarB.z, uCarB.y + uCarB.z, hy), I2 = 0.; if (up <= 0.) return vec3(0.);
    for (int i = 0; i < 2; i++) { vec3 e = dq; e.xz -= rt * (i == 0 ? -uCarB.x : uCarB.x); float ah = dot(e.xz, fw); if (ah < .15) continue; float an = dot(e.xz, rt) / ah - .045  , dn = uCarD.y - e.y / ah, r = length(e); I2 += (exp(-an * an * uCarB.w) + .10 * exp(-an * an * uCarB.w * .12)) * smoothstep(-.10, .015, dn + .05) * (1. - smoothstep(.22, .5, dn)) * (max(dot(n, -e / r), 0.) * .8 + .2) / (r * r * .012 + 1.); }
    I2 *= up * uCarL.w * (1. - smoothstep(32., 60., far)); gFlashK = max(gFlashK, clamp(I2 * .25, 0., .6)); return vec3(1., .9, .72) * I2; }
  vec3 d = p - uCarL.xyz; float dd = length(d); if (dd > 70.) return vec3(0.); vec3 dl = d / dd;
  float cs = dot(dl, uCarD), cone = smoothstep(.80, .95, cs) * (.3 + .7 * smoothstep(.95, .99, cs)) * smoothstep(-.12, .02, -dl.y + .1);
  float I = cone * (max(dot(n, -dl), 0.) * .7 + .3) / (dd * dd * .03 + 1.) * uCarL.w * (1. - smoothstep(45., 70., dd));
  gFlashK = max(gFlashK, clamp(I * .5, 0., 1.));
  return vec3(1., .9, .74) * I;
}
float carShade(vec3 p){ float s = 1.;
  for (int i = 0; i < 2; i++) { vec2 d = p.xz - uCarP[i].xz; if (dot(d, d) < 20. && p.y < uCarP[i].y + .7) { float lx = dot(d, uCarQ[i].xy), lz = dot(d, vec2(-uCarQ[i].y, uCarQ[i].x));
    float q = max(abs(lx) / uCarQ[i].z, abs(lz) / uCarQ[i].w); s *= mix(.05, 1., smoothstep(.82, 1.14, q)) * mix(.7, 1., smoothstep(1.1, 1.9, q)); } }
  return s; }
vec3 flashAt(vec3 alb, vec3 n, vec3 p){ return alb * (uFlashCol * flashI(n, p) + carLight(n, p)); }
float canopyTs(vec3 p, float gy){
  float cy = gy + 22., lift = max(0., cy - p.y); vec4 q = land(p.xz + uMoonDir.xz / uMoonDir.y * lift);
  return mix(q.a, 1., smoothstep(cy - 8., cy + 6., p.y)) * (1. - max(q.g, land(p.xz).g) * (1. - uFieldK));
}
vec3 floorAlb(vec2 xz, vec2 gx, vec2 gy, out float mossK){
  vec4 nz = textureGrad(uNoise, xz * .045, gx * .045, gy * .045), nb = textureGrad(uNoise, xz * .013 + .3, gx * .013, gy * .013);
  vec2 r2 = vec2(xz.x * .8 + xz.y * .6, xz.y * .8 - xz.x * .6) * 1.27, g2x = vec2(gx.x * .8 + gx.y * .6, gx.y * .8 - gx.x * .6) * 1.27, g2y = vec2(gy.x * .8 + gy.y * .6, gy.y * .8 - gy.x * .6) * 1.27;
  vec4 d1 = textureGrad(uFloor, xz * .31, gx * .31, gy * .31), d2 = textureGrad(uFloor, r2, g2x, g2y);
  float needles = clamp((d1.r * .5 + d2.r * .5 - .36) * 2.2 + .4, 0., 1.);
  vec3 c = vec3(.09, .072, .054) * (.22 + 1.7 * needles);
  mossK = smoothstep(.40, .58, nz.r + (d1.g - .5) * .45);
  c = mix(c, vec3(.045, .095, .036) * (.3 + 1.5 * d2.g * d1.g * 2.), mossK);
  c = mix(c, vec3(.038, .058, .038) * (.6 + .7 * d1.g), smoothstep(.55, .75, nz.g) * .7);
  c = mix(c, vec3(.024, .02, .017) * (.4 + 1.4 * needles), smoothstep(.54, .68, nb.r * .6 + nz.a * .4) * .9);
  c = mix(c, vec3(.2, .16, .115) * (.3 + 1.5 * needles), smoothstep(.56, .72, nb.g * .5 + nz.b * .5) * .8);
  float cush = smoothstep(.60, .74, nb.b * .5 + nz.r * .5); mossK = max(mossK, cush);
  c = mix(c, vec3(.07, .15, .045) * (.3 + 1.5 * d2.g * d1.g * 2.), cush * .9);
  c = mix(c, vec3(.17, .15, .125), max(d1.b, d2.b * .8) * .85 * (1. - .5 * mossK));
  return c;
}
vec3 fogColAt(vec3 vd, vec3 p, float pocket){
  vec3 fc = uFogCol * (.72 + .42 * pocket);
  fc *= 1. - .3 * smoothstep(8., 30., p.y - uGround0) * (1. - uFieldK) * (1. - uCamOpen);
  fc *= 1. + .4 * pow(max(dot(vd, uMoonDir), 0.), 5.) * (1. - uBrK);
  if (uBrK > 0.) {
    float wisp = texture(uNoise, vd.xz * .31 + vec2(vd.y * .6, uTime * .0015)).r * .6 + texture(uNoise, vd.zx * .9 + vec2(uTime * .002, vd.y * .5)).g * .4;
    float band = (.42 + .58 * smoothstep(-.4, -.02, vd.y)) * (1. - .62 * smoothstep(.03, .5, vd.y));
    fc *= mix(1., band * (.62 + .76 * wisp), uBrK); }
${en(`  if (uHell.x > 0.) return mix(fc * uAdapt, HFOG, uHell.x);
  if (uHell.w > 0.) return mix(fc * uAdapt, dawnFog(vd), uHell.w);
`)}  return fc * uAdapt;
}
vec3 scatter(vec3 vd, float D, float gEnd){
  float Dm = min(D, 46.); vec3 sc = vec3(0.);
  if (uSteps > 0 && uCamTun < .5) {
    float j = hash12(gl_FragCoord.xy + uSeed), acc = 0.;
    for (int i = 0; i < 8; i++) {
      if (i >= uSteps) break;
      float t = (float(i) + j) / float(uSteps) * Dm; vec3 s = uCam + vd * t;
      acc += smoothstep(.5, .92, canopyTs(s, mix(uGround0, gEnd, t / max(D, .01)))) * exp(-t * uFogD * .9);
    }
    sc = uShaftCol * acc * (Dm / float(uSteps) * uFogD);
  }
  if (uFlash.w > 0.) {
    float cs = dot(vd, uFlashDir), cone = .5 * smoothstep(0.985, 0.99756, cs) + .26 * smoothstep(0.94, 0.95882, cs) + .03 * smoothstep(0.79, 0.84, cs);
    float Db = min(D, 40.); sc += uFlashCol * uBeamFog * cone * (atan(Db / .9) - atan(.6 / .9)) / .9 * uFogD * uFlash.w;
  }
${en(`  if (uMz.w > 0.) { vec3 m = uMz.xyz - uCam; float b = dot(m, vd), h = sqrt(max(dot(m, m) - b * b, 0.) + .16); sc += uMzC * uMz.w * uFogD * .0135 * (atan((D - b) / h) + atan(b / h)) / h * smoothstep(1.5, .2, h); }
`)}  return sc;
}
${lt(`
float ltVis(vec3 p, float bias, float lod){
  vec2 uv = (p.xz - uLtQ * (p.y - uLtP.w) - uLtP.xy) * uLtP.z + .5, e = abs(uv - .5);
  vec4 s = textureLod(uLtSh, uv, lod);
  float h = s.r / max(s.g, 1e-4) * uLtE.x - uLtE.y + uLtP.w;
  return 1. - s.g * smoothstep(p.y + bias, p.y + bias + .3, h) * (1. - smoothstep(.43, .49, max(e.x, e.y)));
}
vec3 ltFog(vec3 vd, float D){
  float cs = dot(vd, uLt.xyz), cp = max(cs, 0.), c2 = cp * cp;
  float Dm = min(D, 48.), j = hash12(gl_FragCoord.xy * 1.31 + uSeed + 7.), acc = 0., ws = 0.;
  for (int i = 0; i < 4; i++) { float t = (float(i) + j) * .25 * Dm, w = exp(-t * uFogD * 1.2); acc += w * ltVis(uCam + vd * t, .3, 2.8); ws += w; }
  vec3 l = uLtFog * (.2 + (.14 + .16 * (cs * .5 + .5) + .8 * c2 * c2 + 1.5 * pow(cp, 24.)) * mix(.25, 1., acc / ws));
  return l / (1. + .5 * l);
}
vec3 ltSky(vec3 vd, float cl){ float az = max(dot(normalize(vd.xz + 1e-5), normalize(uLt.xz + 1e-5)), 0.); vec3 l = uLtFog * (.04 + .5 * cl * cl) * (.2 + 1.5 * az * az * az) * (1. - .5 * max(vd.y, 0.)); return l / (1. + .5 * l); }
float ltShape(vec3 fc){ return clamp(dot(fc, vec3(1.)) / (dot(uFogCol, vec3(1.)) * uAdapt + 1e-4), .35, 1.25); }
vec3 ltAtV(vec3 alb, vec3 n, vec3 p, float vis){
  if (uLt.w <= 0.) return vec3(0.);
  float cy = uGround0 + 22., T = mix(land(p.xz + uLtQ * max(0., cy - p.y)).a, 1., smoothstep(cy - 8., cy + 6., p.y));
  return alb * uLtCol * (max(dot(n, uLt.xyz), 0.) * vis * mix(.38, 1., T) + .004 * (.5 + .5 * n.y));
}
vec3 ltAt(vec3 alb, vec3 n, vec3 p, float bias, float lod){ if (uLt.w <= 0.) return vec3(0.); return ltAtV(alb, n, p, ltVis(p, bias, lod)); }
`)}float gFull = 0.;
#ifdef CREST
float gCrest = 0.; vec3 gCrestTo = vec3(0.);
#endif
float fogAmt(vec3 p, float D){
  float hc = uCam.y - uGround0, hp = p.y - uGround0;
  float k = .3 + .43 * (exp(-max(hc, 0.) / 9.) + exp(-max(hp, 0.) / 9.));
  return 1. - exp(-pow(D * uFogD * gFogK * k${lt(` * uSee`)}, 1.6));
}
vec3 enc(vec3 c){ c = max(c, 0.); c = c / (1. + c * .12); return pow(c, vec3(1. / 2.2)); }
vec3 addLin(vec3 d, vec3 l){ return enc(pow(d, vec3(2.2)) + l); }
vec3 finish(vec3 c, vec3 p, vec4 lm, float gy){
  vec3 v = p - uCam; float D = length(v); vec3 vd = v / D;
  float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l) * mix(uTint, vec3(1.), gFlashK), c, mix(uSat, .85, gFlashK));
  float Do = D;
  if (uLmk > .5) if (uCamTun + tunIn(p) > .5) { float s0 = tunS(uCam.xz), s1 = tunS(p.xz), lo = min(s0, s1), hi = max(s0, s1); Do = D * (1. - max(0., min(hi, uTun2.x) - max(lo, 0.)) / max(hi - lo, 1e-3)); }
  float beyondK = 0.;
  if (uEdge > .5) {
    if (min(min(uCam.x, uCam.z), min(p.x, p.z)) < 125.) { vec2 a = uCam.xz, b = p.xz; float dp = edD(b);
      float g = (smoothstep(6., 0., edD(mix(a, b, .2))) + smoothstep(6., 0., edD(mix(a, b, .45))) + smoothstep(6., 0., edD(mix(a, b, .7))) + smoothstep(6., 0., dp)) * .25;
      Do *= 1. - .93 * g; beyondK = smoothstep(4., 0., dp); } }
  float fa = fogAmt(p, Do), ov = lm.g * (1. - uFieldK);
  if (uEdge > .5) {
    fa = max(fa, beyondK * smoothstep(-10., -75., p.y - uGround0) * smoothstep(10., 45., D) * .97); }
  fa = max(fa, ov * .94);
  gFull = smoothstep(2.1, 3.1, Do * uFogD) * (1. - uFieldK);
  fa = max(fa, smoothstep(2.1, 3.1, Do * uFogD) * (1. - uFieldK));
  if (uLmk > .5) {
    float bs = dot(p.xz - uBr.xy, uBr.zw), bq = abs(dot(p.xz - uBr.xy, vec2(-uBr.w, uBr.z))); fa = max(fa, smoothstep(-25., 25., bs) * smoothstep(uBr2.x + 25., uBr2.x - 25., bs) * smoothstep(470., 400., bq) * smoothstep(uBr2.y - 4., uBr2.y - 20., p.y) * smoothstep(6., 26., Do) * .97); }
  vec3 fcol = fogColAt(vd, p, lm.b) * mix(1., uMeadowDim, ov);
${lt(`  if (uLt.w > 0.) fcol += ltFog(vd, D) * ltShape(fcol);
`)}#ifdef CREST
  return addLin(mix(mix(enc(c), enc(fcol), fa), gCrestTo, gCrest), scatter(vd, D, gy));
#else
  return addLin(mix(enc(c), enc(fcol), fa), scatter(vd, D, gy));
#endif
}
vec4 outColor(vec3 c, float a){
  vec2 uv = gl_FragCoord.xy / uRes - .5; c *= 1. - uVig * dot(uv, uv) * 1.6;
  c += (hash12(gl_FragCoord.xy * 1.37 + uSeed * 7.) - .5) * (2.2 / 255.);
  return vec4(c, a);
}`;
  const TREE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUV; layout(location=3) in vec2 aK;
layout(location=4) in vec4 aI0; layout(location=5) in vec4 aI1; layout(location=6) in vec4 aI2;
uniform mat4 uVP; uniform float uTime; uniform highp sampler2D uHgtT; uniform vec2 uWinT;${lt(` uniform vec4 uWind;`)}
${lt(`uniform vec4 uLt; uniform vec4 uLtP; uniform vec2 uLtQ; uniform vec2 uLtE; uniform highp sampler2D uLtSh;
`)}out vec3 vP; out vec3 vN; out vec2 vUV; out float vKind; out float vLocalY; out vec4 vI1; out float vBaseY;${lt(` out float vLt;`)}
${lt(`
float ltV(vec2 xz, float y, float bias){
  vec2 uv = (xz - uLtQ * (y - uLtP.w) - uLtP.xy) * uLtP.z + .5, e = abs(uv - .5);
  vec4 s = textureLod(uLtSh, uv, 0.);
  float h = s.r / max(s.g, 1e-4) * uLtE.x - uLtE.y + uLtP.w;
  return 1. - s.g * smoothstep(y + bias, y + bias + .3, h) * (1. - smoothstep(.43, .49, max(e.x, e.y)));
}
`)}float hfT(vec2 q){ q = clamp(q - uWinT, vec2(0.), vec2(1023.99)); ivec2 i = ivec2(floor(q)); vec2 f = q - vec2(i);
  float a = texelFetch(uHgtT, i, 0).r, b = texelFetch(uHgtT, i + ivec2(1, 0), 0).r, c = texelFetch(uHgtT, i + ivec2(0, 1), 0).r, d = texelFetch(uHgtT, i + ivec2(1, 1), 0).r;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
void main(){
  float s = aI1.x, c = cos(aI0.w), sn = sin(aI0.w);
  vec3 p = aPos * s; p.xz *= mix(aI2.z, 1., aK.x < .5 ? 0. : .7);
  float lyx = p.x${lt(`, rr = length(p.xz)`)};
  p = vec3(c * p.x - sn * p.z, p.y, sn * p.x + c * p.z);
  ${en(`float fa = length(aI2.xy); vec2 fd = fa > 5. ? aI2.xy / fa : vec2(0.); if (fa > 5.) {   fa -= 10.; float cf = cos(fa), sf = sin(fa), al = dot(p.xz, fd); p.xz += fd * (al * cf + p.y * sf - al); p.y = p.y * cf - al * sf; } else `)}p.xz += aI2.xy * max(p.y, 0.);
${lt(`
  if (uWind.z > 0.) { float ph = uTime * 2. + aI0.x * .31 + aI0.z * .17, hh = max(p.y, 0.);
    p.xz += uWind.xy * (uWind.z * (hh * hh * .00055 * (.45 + .55 * sin(ph)) + aK.y * (.03 + .05 * sin(ph * 2.7 + hh * .6)))); }
`, `
`)}  vP = p + aI0.xyz;
  if (aI1.w > .5) vP.y = hfT(vP.xz) + p.y - .12 + 0. * lyx${en(` - (aI1.w - 1.)`)};
${lt(`  vLt = 1.;
  if (uLt.w > 0.) {
    if (aK.x < .5 && aI1.w < .5) { vec2 ax = aI0.xz + aI2.xy * max(p.y, 0.), q = normalize(vec2(-uLtQ.y, uLtQ.x) + 1e-5) * (min(rr, .6) + .3); vLt = .5 * (ltV(ax + q, vP.y, .3) + ltV(ax - q, vP.y, .3)); }
    else vLt = ltV(vP.xz, vP.y, aI1.z > 1.5 ? -.2 : .8); }
`)}  vec3 n = aNrm; n = vec3(c * n.x - sn * n.z, n.y, sn * n.x + c * n.z);${en(` if (fd != vec2(0.)) { float cf = cos(fa), sf = sin(fa), al = dot(n.xz, fd); n.xz += fd * (al * cf + n.y * sf - al); n.y = n.y * cf - al * sf; }`)} vN = n;
  vUV = aUV; vKind = aK.x; vLocalY = aPos.y * s; vI1 = aI1; vBaseY = aI0.y + .15;
  gl_Position = uVP * vec4(vP, 1.);
}`;
  const WOOD_FS = `#version 300 es
${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUV; in float vKind; in float vLocalY; in vec4 vI1; in float vBaseY;${lt(` in float vLt;`)}
out vec4 o;
void main(){
  vec3 n = normalize(vN); vec3 alb; float k = vKind;
  vec4 lm = land(vP.xz); float open = max(lm.a, lm.g);
  float dc = length(vP - uCam);
  bool pineT = vI1.z > .5 && vI1.z < 1.5;
  vec2 bu = vec2(vUV.x, vUV.y * (pineT ? 1.15 : 1.65)) + vI1.y * vec2(3., 7.);
  vec2 bgx = dFdx(bu), bgy = dFdy(bu), fgx = dFdx(vP.xz), fgy = dFdy(vP.xz);
  vec4 bk = vec4(.62, .5, .5, .5);
  if (dc < 24. && k < .5) bk = mix(textureGrad(uBark, bu, bgx, bgy), bk, smoothstep(12., 24., dc));
  vec3 n0 = n, tng = normalize(cross(vec3(0., 1., 0.), n) + 1e-4);
  n = normalize(n + (tng * (bk.g - .5) + vec3(0., 1., 0.) * (bk.b - .5)) * 1.8 * step(k, .5));
  vec4 nq = texture(uNoise, vUV * vec2(.13, .09) + vI1.y * 3.);
  float plate = mix(.78, 1.08, bk.r) * (.8 + .4 * nq.g);
  if (k < .5) {
    alb = mix(vec3(.088, .072, .058), vec3(.12, .08, .052), bk.a) * plate * mix(.55, 1., smoothstep(.08, .4, bk.r));
    alb = mix(alb, vec3(.125, .135, .115) * (.7 + .4 * bk.r), smoothstep(.6, .8, nq.b) * .45 * bk.r);
    if (pineT) alb = mix(alb, vec3(.20, .11, .07) * plate, smoothstep(10., 20., vLocalY));
    float moss = smoothstep(.45, .75, nq.r + .25 * n0.z) * (1. - smoothstep(.3, 2.2 + 1.5 * vI1.y, vLocalY));
    alb = mix(alb, vec3(.055, .095, .045) * (.6 + .7 * bk.r), moss);
  } else if (k > 1.15) {
    vec4 fd = texture(uFloor, vUV * vec2(.5, .6)), fe = texture(uFloor, vUV * 1.9 + .37);
    alb = mix(vec3(.045, .036, .028), vec3(.125, .098, .07), fd.r * .6 + nq.g * .4) * (.5 + .9 * nq.a);
    alb = mix(alb, vec3(.2, .19, .175), smoothstep(.75, .9, fe.b + .25 * nq.b) * .9);
    alb = mix(alb, vec3(.17, .135, .095), fd.b * .8);
    alb = mix(alb, vec3(.045, .085, .04) * (.6 + .8 * fe.g), smoothstep(.55, .8, fe.g * .5 + n0.y * .55 + .1) * .65);
    n = normalize(n + (vec3(fd.r, fe.r, fd.g) - .5) * 1.2);
  }
  else alb = vec3(.11, .105, .1) * (.75 + .5 * nq.g);
  if (vI1.z > 2.5 && vI1.z < 3.5) alb = vec3(.05, .09, .042) * (.6 + .8 * nq.g);
  if (vI1.z > 3.5) alb = mix(vec3(.12, .125, .13) * (.7 + .6 * nq.g), vec3(.05, .09, .042), smoothstep(.5, .7, nq.r) * .7);
  if (vI1.z > 5.5) {
    vec4 r1 = texture(uNoise, vP.xz * .23 + vP.y * .31 + vI1.y * 5.), r2 = texture(uNoise, vP.xz * 1.3 + vP.y * .9 + .4);
    alb = vec3(.082, .086, .09) * (.55 + .8 * r1.g) * (.75 + .5 * r2.r);
    alb *= mix(1., .4, 1. - smoothstep(.0, .035, abs(r1.r - .5)));
    alb = mix(alb, vec3(.15, .155, .135) * (.8 + .3 * r2.g), smoothstep(.6, .74, r1.b) * smoothstep(.42, .62, r2.b) * .5);
    alb = mix(alb, mix(vec3(.04, .056, .038), vec3(.072, .088, .056), r2.g) * (.6 + .7 * r2.b), smoothstep(.25, .7, n0.y * .8 + r1.a * .5 - .12) * .92);
    n = normalize(n0 + (r2.rgb - .5) * .45); }
  float ao = .3 + .7 * smoothstep(0., 2.6, vLocalY), gb = 0., gsh = 1., gA = 1.${lt(`, ltK = 1.`)};
  if (vLocalY < 1.5) {
    float mk; vec3 fl = floorAlb(vP.xz, fgx, fgy, mk);
    float top = .22 + .75 * nq.a * nq.a + .5 * mk * nq.r;
    gb = 1. - smoothstep(-.08, top, vLocalY * (vI1.z > 5.5 ? 3. : 1.));
    alb = mix(alb, fl, gb * .93); n = normalize(mix(n, vec3(0., 1., 0.), gb * .55));
    ao *= 1. - .3 * gb;
    vec2 nd = vP.xz - uNearC; vec4 nr = textureLod(uNear, nd / 128. + .5, 0.); float nk = gb * (1. - smoothstep(50., 62., max(abs(nd.x), abs(nd.y))));
    ${lt(`ltK = mix(1., .3 + .7 * nr.g, nk);   `)}gsh = mix(1., nr.r * (.3 + .7 * nr.g), nk); gA = uGAmb * mix(uDim, 1.3, lm.a * lm.a) * (.07 + .93 * mix(1., nr.g * nr.g, nk > 0. ? 1. : 0.));
  }
  float side = dot(normalize(n.xz + 1e-4), normalize(uMoonDir.xz)), wrap = mix(mix(k > 1.15 ? .45 : uWrap, 1.3, smoothstep(-.75, .9, side)), 1., max(gb, uFieldK));
  float T = canopyT(vP, vBaseY), nl = max(dot(n, uMoonDir), 0.);
  float gk = gb * gb * (1. - uFieldK);
  vec3 c = alb * (uSkyAmb * (.55 + .45 * n.y) * mix(ao * wrap * mix(uDim, 1., open * open), gA, gk) + uMoonCol * mix((nl * .9 + .1) * .6 * mix(.5, 1., ao), (nl * .75 + .25) * .55, gk) * T * T * uPool * gsh) * uAdapt;
  c += flashAt(alb, n, vP) * uAdapt;
${en(`  c += hellAt(alb, n, vP);
`)}${lt(`  c += ltAtV(alb, n, vP, vLt) * ltK * (vI1.z > 2.5 && vI1.z < 3.5 ? .6 : 1.);
`)}${en(`  if (uMz.w > 0.) {
    vec4 b2 = vec4(.62, .5, .5, .5); if (k < .5 && dc < 14.) b2 = mix(textureGrad(uBark, bu * vec2(2.3, .55) + .37, bgx * vec2(2.3, .55), bgy * vec2(2.3, .55)), b2, smoothstep(7., 14., dc));
    vec3 nm = k < .5 ? normalize(mix(normalize(n0 + (tng * (bk.g + b2.g * 1.3 - 1.15) + vec3(0., 1., 0.) * (bk.b + b2.b * .5 - .75)) * 2.5), vec3(0., 1., 0.), gb * .4)) : n; float cv = k < .5 ? mix(mix(mix(.42, .62, smoothstep(4., 11., dc)), 1.15, smoothstep(.1, .75, bk.r)) * mix(.4, 1.1, smoothstep(.1, .6, b2.r)) * (.45 + 1.1 * nq.g), 1., gb * .7) : .7 + .6 * nq.g;
    float I = mzI(nm, vP, .06, vI1.w > .5 || vI1.z > 1.5 ? .5 : .12); I *= .45 + .65 * gMzN * gMzN; vec3 rl = reflect(normalize(vP - uCam), nm); c += (mix(vec3(dot(alb, vec3(.3333))) * vec3(1.12, 1., .85), alb, .62) * 1.25 * cv + .035 * bk.r * step(k, .5) * pow(max(dot(rl, normalize(uMz.xyz - vP)), 0.), 10.)) * uMzC * I * mix(1., gsh * .5 + .5, gb); }
`)}  o = outColor(finish(c, vP, lm, vBaseY), 1.);
}`;
  const CARD_FS = `#version 300 es
${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUV; in float vKind; in float vLocalY; in vec4 vI1; in float vBaseY;${lt(` in float vLt;`)}
uniform sampler2D uAtlas; uniform int uA2C;
out vec4 o;
void main(){
  vec3 n = normalize(vN);
  vec4 lm = land(vP.xz); float open = max(lm.a, lm.g);
  float mip = max(0., .5 * log2(max(dot(dFdx(vUV * 2048.), dFdx(vUV * 2048.)), dot(dFdy(vUV * 1024.), dFdy(vUV * 1024.)))));
  mip = min(mip, 3.); vec4 t = textureLod(uAtlas, vUV, mip);
  float a = t.a * (1. + mip * mix(.14, .28, uFieldK));
  if (uA2C == 1) { a = (a - .45) / max(fwidth(t.a), 1e-4) + .5; a = clamp(a, 0., 1.); if (a < .02) discard; }
  else if (a < .45) discard;
  float dc = length(vP - uCam); if (dc < 1.6) { a *= smoothstep(.7, 1.6, dc); if (a < .02) discard; }
  if (!gl_FrontFacing) n.xz = -n.xz;
  n = normalize(n);
  bool grass = vI1.z > 1.5 && vI1.z < 2.5; float low = step(1.5, vI1.z) * (1. - uFieldK);
  vec3 alb = t.rgb * (.85 + .3 * vI1.y) * (grass ? 1. : .7);
  if (grass) alb *= mix(vec3(.26, .33, .23) * uGrassK * vec3(.8, 1., .72), vec3(1.), lm.g); else alb *= .75 * (1. + .9 * low * uGrassK);
  float ao = vKind > 2.5 ? .5 : mix(.3, .75, clamp(vLocalY / 30., 0., 1.));
  ao = mix(ao, .8, low);
  float foot = (1. - smoothstep(0., .3, vLocalY)) * (1. - uFieldK); alb = mix(alb, vec3(.035, .04, .03), foot * .6); ao *= 1. - .45 * foot;
  float T = canopyT(vP, vBaseY), nl = max(dot(n, uMoonDir), 0.) * .75 + .25;
  vec3 c = alb * (uSkyAmb * (.55 + .45 * n.y) * ao * mix(.6, 1., open * open) + uMoonCol * nl * T * T * mix(.6, 1., ao) * mix(mix(.4, uPool * .52 * uGrassK, low), uFieldMoon, uFieldK)) * uAdapt;
  c *= carShade(vec3(vP.x, vP.y - .5, vP.z));
  c += flashAt(alb, n, vP) * uAdapt;
${en(`  c += hellAt(alb, n, vP);
`)}${lt(`  c += ltAtV(alb, n, vP, vLt);
`)}${en(`  if (uMz.w > 0.) c += alb * (grass ? 1.1 : 1.6) * vec3(1.15, .85, .9) * (.45 + .55 * clamp(vLocalY * 3., 0., 1.)) * uMzC * mzI(n, vP, .7, .5);
`)}  o = outColor(finish(c, vP, lm, vBaseY), a);
}`;
  const GROUND_VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 aG;
uniform mat4 uVP; uniform vec2 uCenter; uniform float uGR; uniform sampler2D uHgt; uniform vec2 uWin;
out vec3 vP; out vec3 vN;
float hf(vec2 q){ q = clamp(q - uWin, vec2(0.), vec2(1023.99)); ivec2 i = ivec2(floor(q)); vec2 f = q - vec2(i);
  float a = texelFetch(uHgt, i, 0).r, b = texelFetch(uHgt, i + ivec2(1, 0), 0).r, c = texelFetch(uHgt, i + ivec2(0, 1), 0).r, d = texelFetch(uHgt, i + ivec2(1, 1), 0).r;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
void main(){
  vec2 g = aG; vec2 w = uGR * (.27 * g + .73 * g * g * g * sign(g) * sign(g));
  vec2 q = uCenter + w;
  float h = hf(q);
  vec3 n = normalize(vec3(hf(q - vec2(1, 0)) - hf(q + vec2(1, 0)), 2., hf(q - vec2(0, 1)) - hf(q + vec2(0, 1))));
  vP = vec3(q.x, h, q.y); vN = n;
  gl_Position = uVP * vec4(vP, 1.);
}`;
  const GROUND_FS = (hole, edge) => `#version 300 es
${hole ? '#define HOLE' : ''}
${edge ? '#define EDGE' : ''}
${COMMON}
in vec3 vP; in vec3 vN; out vec4 o;
void main(){
#ifdef HOLE
  if (tunIn(vP) > .5) discard;
#endif
#ifdef EDGE
  if (uEdge > .5) if (edgeGone(vP.xz)) discard;
#endif
  vec3 n = normalize(vN); vec4 lm = land(vP.xz), l2 = land2(vP.xz);
  float field = lm.g;
  vec2 gx = dFdx(vP.xz), gy = dFdy(vP.xz);
  float mk; vec3 c = floorAlb(vP.xz, gx, gy, mk);
  vec2 nd = vP.xz - uNearC; float far = smoothstep(50., 62., max(abs(nd.x), abs(nd.y)));
  vec4 nr = textureLod(uNear, nd / 128. + .5, 0.);
  float cao = mix(nr.g, l2.a, far), shd = mix(nr.r, l2.r, far), skirt = nr.b * (1. - far);
  vec4 nf = texture(uNoise, vP.xz * .37);
  float tq = (lm.r - .5) * 16., ta = abs(tq), wC = max(0., l2.g - .502) * 2.008, wF = max(0., .502 - l2.g) * 1.992, water = 0., road = 0., rutK = 0., ao = 1.;
  vec3 dirt = vec3(0.), verge = vec3(0.);
  if (wC + wF > .004 && ta < 3.6) {
    vec4 nw = textureLod(uNoise, vP.xz * .023 + .41, 0.);
    float kC = clamp(wC * 1.7 - nw.g * (1. - wC) * 1.5, 0., 1.), kF = clamp(wF * 1.7 - nw.g * (1. - wF) * 1.5, 0., 1.);
    float rut = smoothstep(.42, .6, ta) * (1. - smoothstep(1.1, 1.32, ta)) * kC, bed = (1. - smoothstep(1.5, 2.3 + nf.r * .9, ta)) * kC;
    float trod = (1. - smoothstep(.22, .5 + .25 * nf.r, ta)) * kF, pk = nw.r * .55 + nw.a * .25 + nf.a * .2;
    dirt = vec3(.15, .13, .105) * (.55 + .7 * nf.b) + vec3(.05) * step(.84, nf.g);
    dirt = mix(dirt, c * .8, smoothstep(.55, .8, nf.a) * .5);
    dirt *= 1. - .45 * smoothstep(.52, .6, pk) * rut;
    verge = vec3(.055, .078, .04) * (.6 + .8 * nf.r);
    water = rut * smoothstep(.6, .64, pk); rutK = max(rut, trod * .9); road = max(bed, trod);
    c = mix(c, verge, bed * .75);
  }
  float cov = nr.a * (1. - far) * (1. - field) * (1. - road);
  c = mix(c, vec3(.04, .066, .034) * (.45 + 1.1 * nf.r * (.5 + nf.g)), smoothstep(.25, .9, cov) * .72);
  c = mix(c, vec3(.05, .043, .034) * (.4 + .6 * c.g / .07), skirt * .7);
  c = mix(c, dirt, rutK);
  c = mix(c, vec3(.010, .013, .016), water);
  float rockK = 0.;
#ifdef EDGE
  { float rk = smoothstep(.84, .62, n.y) * max(step(5744., vP.x) * step(3600., vP.z), step(5744., vP.z) * step(3300., vP.x));
    if (rk > .001) { vec4 r1 = texture(uNoise, vec2(vP.x + vP.z, vP.y * 1.4) * .05), r2 = texture(uNoise, vec2(vP.x - vP.z, vP.y * 2.) * .23);
      vec3 rock = vec3(.066, .07, .076) * (.5 + .8 * r1.g) * (.7 + .6 * r2.r) * mix(.4, 1., smoothstep(.0, .05, abs(r1.r - .5)));
      rock = mix(rock, vec3(.04, .052, .036) * (.6 + .7 * r2.g), smoothstep(.5, .7, r2.a) * .5); c = mix(c, rock * .5, rk); n = normalize(n + (vec3(r2.r, r2.g, r2.b) - .5) * 1.1 * rk); rockK = rk; } }
#endif
  if (field > .002) {
    vec4 nz = textureGrad(uNoise, vP.xz * .045, gx * .045, gy * .045);
    float streak = textureGrad(uNoise, vP.xz * vec2(1.9, .5), gx * vec2(1.9, .5), gy * vec2(1.9, .5)).r * .5 + textureGrad(uNoise, vP.xz * vec2(.6, 2.3), gx * vec2(.6, 2.3), gy * vec2(.6, 2.3)).g * .5;
    vec3 meadow = vec3(.33, .26, .15) * (.6 + .55 * streak) * (.85 + .3 * nz.b);
    meadow = mix(meadow, vec3(.12, .12, .07), smoothstep(.6, .8, nz.g) * .5);
    c = mix(c, meadow, field); ao = mix(1., .8 + .2 * nf.a, field);
  }
  float wetk = l2.b;
  c = mix(c, c * vec3(.55, .7, .6), wetk * (1. - field) * (1. - water));
  if (water > .01) n = normalize(mix(n, vec3(0., 1., 0.), water));
  cao = mix(cao, 1., field); shd = mix(shd, 1., field);
${en(`  if (uHell.x > 0.) { cao = mix(cao, 1., uHell.x * .85); shd = mix(shd, 1., uHell.x); c = mix(c, vec3(dot(c, vec3(.333))) * vec3(.62, .52, .5), uHell.x * .85); }
`)}  float T = canopyT(vP, vP.y), nl = max(dot(n, uMoonDir), 0.) * .75 + .25;
  vec3 amb = uSkyAmb * (.55 + .45 * n.y) * ao * mix(uGAmb * mix(uDim, 1.3, lm.a * lm.a) * (.07 + .93 * cao * cao), 1., field);
  vec3 moon = uMoonCol * nl * T * T * mix(uPool * shd * (.3 + .7 * cao), mix(.6, 1., ao) * uFieldMoon, field) * (1. - .9 * rockK);
  float csh = carShade(vP);
  vec3 col = c * (amb + moon) * csh * uAdapt + flashAt(c, n, vP) * uAdapt * mix(.25 + .75 * cao, 1., field) * mix(.3, 1., csh);
${lt(`  col += ltAt(c, n, vP, -.3, 0.) * mix(.3 + .7 * cao, 1., field) * mix(.4, 1., csh);
`)}${en(`  if (uMz.w > 0.) { vec3 dm = vP - uMz.xyz; float q2 = dot(dm, dm); if (q2 < 900.) { vec3 nm = n; float hv = .5;
    if (q2 < 260.) { float fk = 1. - smoothstep(90., 260., q2), e = .012; vec2 q = vP.xz * .31, r = vec2(vP.x * .8 + vP.z * .6, vP.z * .8 - vP.x * .6) * 1.27; vec2 rx = vec2(.8, -.6) * 1.27 * e, rz = vec2(.6, .8) * 1.27 * e, g2x = vec2(gx.x * .8 + gx.y * .6, gx.y * .8 - gx.x * .6) * 1.27, g2y = vec2(gy.x * .8 + gy.y * .6, gy.y * .8 - gy.x * .6) * 1.27; const vec4 H = vec4(.7, .35, .9, 0.);
      float h0 = dot(textureGrad(uFloor, r, g2x, g2y), H), hx = dot(textureGrad(uFloor, r + rx, g2x, g2y), H), hz = dot(textureGrad(uFloor, r + rz, g2x, g2y), H); hv = mix(.5, h0, fk); nm = normalize(n + vec3(h0 - hx, 0., h0 - hz) * 2.6 * fk * (1. - .8 * water)); }
    float I = mzI(nm, vP, .1, .25); vec3 rl = reflect(normalize(vP - uCam), nm); col += (c * vec3(1.6, 1.3, 1.25) * (.45 + 1.1 * hv) + (.02 + .5 * water) * pow(max(dot(rl, -normalize(dm)), 0.), 14.)) * uMzC * I * mix(.35 + .65 * cao, 1., field) * csh; } }
  if (uHell.y > 0.) {
    vec2 rp = (vP.xz - uHellU) / 48.; float dq = length(vP - uCam); vec3 vq = (vP - uCam) / dq; vec2 sh = vq.xz / max(-vq.y, .2) * .34 / 48., g0 = gx / 48. * .45, g1 = gy / 48. * .45;
    vec4 h = textureGrad(uHellT, rp, g0, g1), h2 = textureGrad(uHellT, rp + sh, g0, g1); float on = smoothstep(0., 3.2, uHell.y - length(vP.xz - uHellO.xz) * .11 - h.a * 2.2);
    if (on > 0.) { float d = h.r * 1.5, w = on * h.b * .27, px = .012 + dq * .0016, ins = smoothstep(w + px, w - px, d) * smoothstep(0., .03, w), lava = smoothstep(w * 1.02 + px, w * .35, h2.r * 1.5);
      float fl = textureLod(uNoise, (rp + sh) * 7. + vec2(uTime * .010, -uTime * .007), 0.).r * .62 + textureLod(uNoise, (rp + sh) * 26. - uTime * .014, 0.).g * .38;
      vec3 hot = mix(vec3(.55, .022, .001), vec3(2.6, .52, .018), smoothstep(.40, .66, fl)), wall = vec3(.20, .011, .001) * (.3 + 1.1 * fl); float hw = smoothstep(.02, .16, w);
      col *= 1. - .8 * on * hw * smoothstep(.45, 0., d - w); wall *= mix(1.3, .22, smoothstep(w * .5, w * 1.7, h2.r * 1.5)); col += (dot(c, vec3(.333)) + .004) * vec3(1., .12, .012) * uHell.z * on * hw * 12. * exp(-max(d - w, 0.) * 3.); col = mix(col, mix(wall, hot, lava), ins);
      float f = smoothstep(on * .028 + px * .7, 0., h.g * .5) * on * smoothstep(20., 7., dq) * smoothstep(.40, .60, textureLod(uNoise, rp * 9., 0.).b); col += vec3(1.1, .12, .008) * f * (.15 + .85 * fl) * (1. - ins); } }
`)}  vec3 vd0 = normalize(vP - uCam);
  col += water * uMoonCol * .9 * pow(max(dot(reflect(vd0, n), uMoonDir), 0.), 60.) * T * uAdapt;
  col += water * uFogCol * (.03 + .9 * pow(1. - max(-vd0.y, 0.), 4.)) * mix(.12, .8, T) * uAdapt;
  o = outColor(finish(col, vP, lm, vP.y), 1.);
}`;
  const STRUCT_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUV; layout(location=3) in vec2 aK; layout(location=4) in vec4 aR; layout(location=5) in vec4 aRN;
uniform mat4 uVP; uniform mat3 uMd; uniform vec3 uMt; out vec3 vP; out vec3 vN; out vec2 vUV; out float vMat; out float vAux; out vec3 vR; out vec4 vRN; flat out float vRK;
void main(){ vR = aR.xyz; vRK = aR.w; vRN = aRN; vP = aPos + uMd * aPos + uMt; vN = aNrm + uMd * aNrm; vUV = aUV; vMat = aK.x; vAux = aK.y; gl_Position = uVP * vec4(vP, 1.); }`;
  const STRUCT_FS = (crest, moon) => `#version 300 es
${crest ? '#define CREST' : ''}
${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUV; in float vMat; in float vAux; out vec4 o; uniform float uFade; in vec3 vR; in vec4 vRN; flat in float vRK; uniform highp sampler2DArray uDet;
uniform vec4 uPL0; uniform vec3 uPC0; uniform vec4 uPL1; uniform vec3 uPC1; uniform float uCarLamp; uniform float uHeadK; uniform vec4 uSc; uniform vec4 uScC;
${moon ? 'uniform vec4 uMn; uniform vec4 uMnC; uniform vec4 uMnR; uniform vec4 uMnH; uniform vec4 uMnB; uniform vec4 uMnF; uniform vec4 uMnQ[3]; uniform float uMnD; uniform float uMnK;\n' : ''}
vec3 det3(float L, float s, vec3 w, vec3 dx, vec3 dy, out vec3 g){ g = vec3(0.); float c = 0.; vec3 q = vR * s; dx *= s; dy *= s;
  if (w.z > .03) { vec3 t = textureGrad(uDet, vec3(q.xy, L), dx.xy, dy.xy).rgb; g.xy += (t.rg * 2. - 1.) * w.z; c += t.b * w.z; }
  if (w.x > .03) { vec3 t = textureGrad(uDet, vec3(q.zy + .37, L), dx.zy, dy.zy).rgb; g.zy += (t.rg * 2. - 1.) * w.x; c += t.b * w.x; }
  if (w.y > .03) { vec3 t = textureGrad(uDet, vec3(q.xz + .71, L), dx.xz, dy.xz).rgb; g.xz += (t.rg * 2. - 1.) * w.y; c += t.b * w.y; }
  return vec3(c); }
vec3 carEnv(vec3 r, float open, float T){
  float az = atan(r.z, r.x + 1e-5) / 6.2832;
  float gap = smoothstep(.38, .62, textureLod(uNoise, vec2(az * 5., .37), 0.).r * .55 + textureLod(uNoise, vec2(az * 18., .71), 0.).g * .45);
  vec3 forest = uFogCol * mix(.03, .7, gap) * smoothstep(.8, .05, r.y);
  vec3 crown = uFogCol * .02 + mix(uHorizon, uZenith, .5) * T * 1.5;
  vec3 up = mix(forest, crown, smoothstep(.25, .7, r.y));
  vec3 sky = mix(uSkyAmb * 5.5, uSkyAmb * 1.6, smoothstep(.0, .6, r.y));
  float line = 1. - smoothstep(.06 + .05 * gap, .075 + .05 * gap, r.y);
  vec3 upF = mix(sky, uSkyAmb * .1, line);
  up = mix(up, upF, open);
  vec3 gnd = mix(uFogCol * .025, uSkyAmb * vec3(.5, .42, .3) * (.9 + .8 * textureLod(uNoise, r.xz * 1.7, 0.).g), open) * (1. + .7 * r.y);
  return mix(gnd, up, smoothstep(-.015, .015, r.y)); }
void main(){ if (uFade > 0. && hash12(gl_FragCoord.xy + floor(uTime * 12.) * 7.) < uFade) discard;
  vec3 n = normalize(vN); if (dot(n, vP - uCam) > 0.) n = -n;
  vec4 lm = land(vP.xz); vec2 uv = vUV; float m = vMat, aux = vAux;
  vec4 n1 = texture(uNoise, uv * .11), n2 = texture(uNoise, uv * .53 + .2), n3 = texture(uNoise, uv * 2.9 + .6);
  vec2 fgx = dFdx(vP.xz), fgy = dFdy(vP.xz);
  float ts = tunS(vP.xz), tin = tunIn(vP), tdep = min(ts, uTun2.x - ts), mouth = exp(-abs(tdep) / 9.) * step(abs(dot(vP.xz - uTun.xy, vec2(-uTun.w, uTun.z))), 14.);
  float bs = dot(vP.xz - uBr.xy, uBr.zw), onBr = step(0., bs) * step(bs, uBr2.x) * step(abs(dot(vP.xz - uBr.xy, vec2(-uBr.w, uBr.z))), 8.);
  vec3 alb = vec3(.1), emC = vec3(0.); float wet = 0., emis = 0., moss = 0., gloss = 0., carAO = 1., flake = 0., metal = 0., glassA = 0., swirl = 0., rockAmb = 0.;
  if (m < .5) {
    float au = abs(uv.x), agg = n3.r * .5 + texture(uNoise, uv * 8.3).g * .5, hard = max(tin, onBr);
    if (hard < .5) { if (au > 3.3 && n2.a * .6 + n3.g * .4 < smoothstep(3.4, 4.9, au)) discard; if (aux + (n1.g - .5) * .7 + (n2.a - .5) * .3 < .17) discard; }
    float tar = smoothstep(.34, .66, aux + (n2.r - .5) * .45 + (n1.b - .5) * .55) * mix(1. - smoothstep(3.0, 3.28, au + (n2.g - .5) * .5 + (n1.r - .5) * .5), 1., hard);
    vec3 gravel = vec3(.13, .12, .105) * (.4 + .9 * agg) + vec3(.06) * step(.8, n3.b);
    vec3 tm = vec3(.062, .064, .068) * (.6 + .75 * agg) * mix(.78, 1.14, n1.b);
    vec2 pq = vec2(uv.x + 20., uv.y) / vec2(1.62, 5.3), pf = fract(pq); if (hash12(floor(pq)) > .9) tm *= mix(1., .68, step(.06, pf.x) * step(pf.x, .94) * step(.03, pf.y) * step(pf.y, .97));
    float c1 = abs(n1.r + .45 * n2.g - .7), c2 = abs(n2.b - .5), fw = fwidth(uv.y) * .15;
    float crack = max(1. - smoothstep(.004, .013 + fw, c1), (1. - smoothstep(.006, .03 + fw, c2)) * smoothstep(.55, .7, n1.g));
    float wear = smoothstep(.2, .5, n2.r * .55 + n3.g * .35 + .3 * n1.a - .08), aa = fwidth(uv.x) * .7 + .004;
    float cl = (1. - smoothstep(.06 - aa, .06 + aa, au)) * step(mod(uv.y, 12.), 4.), el = 1. - smoothstep(.06 - aa, .06 + aa, abs(au - 3.));
    tm = mix(tm, vec3(.4, .4, .375) * (.75 + .35 * agg), max(cl, el) * wear * (1. - crack) * .92);
    float damp = n1.a + mouth * .45;
    tm = mix(tm, vec3(.012), crack * .85);
    tm = mix(tm, vec3(.038, .08, .034) * (.6 + .8 * n3.g), (1. - smoothstep(.0, .04, c1)) * smoothstep(.42, .62, damp) * .85);
    tm = mix(tm, vec3(.04, .075, .035) * (.6 + .8 * n3.g), smoothstep(.62, .8, n2.g * .5 + n1.g * .3 + smoothstep(2.0, 3.2, au) * .32 + mouth * .2) * (1. - tin) * .8);
    gravel *= mix(.5, 1., smoothstep(.22, .6, aux));
    alb = mix(gravel, tm, tar);
    float mk; vec3 fl = floorAlb(vP.xz, fgx, fgy, mk);
    float lit = smoothstep(.56, .74, n2.a * .45 + n1.b * .3 + smoothstep(2.2, 3.3, au) * .3 + mouth * .5 * (1. - smoothstep(18., 30., tdep)) - tin * .25 + (1. - tar) * .25);
    alb = mix(alb, fl * 1.15, lit * .85);
    float pud = smoothstep(.66, .69, n1.a * .5 + n1.r * .3 + n2.b * .2) * tar * (1. - lit);
    alb = mix(alb, vec3(.008, .01, .012), pud); wet = max(.07 * tar * (1. - lit), pud);
    if (pud > .5) n = vec3(0., 1., 0.); else n = normalize(n + vec3(agg - .5, 0., n3.g - .5) * .12);
  } else if (m < 1.5) {
    if (aux > 2.9) { moss = aux - 3.; alb = vec3(.15, .15, .14) * (.55 + .6 * n2.g) * (.8 + .4 * n3.r); alb = mix(alb, vec3(.19, .195, .18), smoothstep(.6, .75, n1.b) * .5); alb *= mix(.55, 1., smoothstep(.02, .1, abs(n2.r - .5))); }
    else { vec2 sz = aux > 1.5 ? vec2(.52, .62) : vec2(.72, .36); vec2 b = uv / sz; if (aux < 1.5) b.x += .5 * mod(floor(b.y), 2.); vec2 id = floor(b), f = fract(b);
      float joint = smoothstep(0., .05, f.x) * smoothstep(1., .95, f.x) * smoothstep(0., .09, f.y) * smoothstep(1., .91, f.y);
      alb = (aux > 1.5 ? vec3(.17, .165, .15) : vec3(.125, .12, .11)) * (.55 + .7 * hash12(id)) * (.75 + .5 * n3.g) * mix(.3, 1., joint);
      alb *= 1. - .4 * smoothstep(.5, .75, texture(uNoise, vec2(uv.x * .3, uv.y * .04)).r);
      moss = fract(aux) + mouth * .5 + (1. - joint) * .25; n = normalize(n + vec3(0., (f.y - .5) * (1. - joint) * 1.5, 0.)); }
  } else if (m < 2.5) {
    alb = vec3(.15, .145, .135) * (.7 + .4 * n1.g) * (.85 + .3 * n3.r);
    float st = texture(uNoise, vec2(uv.y * .21, uv.x * .017)).r, st2 = texture(uNoise, vec2(uv.y * .57 + .3, uv.x * .03)).g;
    alb *= mix(1., .4, smoothstep(.5, .72, st));
    alb = mix(alb, vec3(.3, .3, .28), smoothstep(.7, .8, st2) * .5);
    alb *= mix(.45, 1., smoothstep(.0, .006, abs(fract(uv.y / 5.08) - .5)));
    alb *= 1. - .12 * step(.5, fract(uv.x / .6));
    alb = mix(alb, vec3(.03, .05, .03), clamp(smoothstep(.45, .7, n2.g + mouth * .5 - .3) * mouth * 1.2, 0., 1.) * step(aux, .5));
    alb *= mix(.6, 1., smoothstep(.3, 1.6, vP.y - (uTun2.z + uTun2.w * ts)));
    wet = .25 * smoothstep(.45, .7, st); moss = aux > .5 ? .2 + mouth * .5 : 0.;
  } else if (m < 3.5) {
    alb = mix(vec3(.16, .07, .035), vec3(.065, .04, .03), n2.r) * (.55 + .8 * n3.g);
    alb = mix(alb, vec3(.19, .2, .2) * (.8 + .3 * n3.r), smoothstep(.5, .66, n1.g + n2.b * .3) * (1. - aux * .6));
  } else if (m < 4.5) {
    float g = texture(uNoise, vec2(uv.x * .13, uv.y * 5.5)).r, g2 = texture(uNoise, vec2(uv.x * .6, uv.y * 23.)).g;
    alb = vec3(.135, .125, .11) * (.45 + .6 * g + .35 * g2);
    if (aux > .5) { float pl = fract(uv.x / .17); alb *= mix(.25, 1., smoothstep(.0, .09, pl) * smoothstep(1., .93, pl)) * (.75 + .5 * hash12(vec2(floor(uv.x / .17), 3.))); }
    moss = .75; wet = .15;
  } else if (m < 5.5) {
    alb = vec3(.47, .47, .44) * (.8 + .3 * n3.g);
    if (aux < .5) { vec4 gq = texture(uNoise, uv * vec2(.33, 1.3) + .1), gr = texture(uNoise, uv * vec2(.9, 2.1));
      alb = mix(alb, vec3(.5, .08, .07), (1. - smoothstep(.0, .016, abs(gq.r - .5))) * step(.5, gr.g));
      alb = mix(alb, vec3(.03, .03, .04), (1. - smoothstep(.0, .014, abs(gq.g - .52))) * step(.45, gr.r));
      alb = mix(alb, vec3(.08, .2, .42), (1. - smoothstep(.0, .012, abs(gq.b - .47))) * step(.55, gr.b)); }
    alb = mix(alb, vec3(.15, .07, .035) * (.6 + .8 * n3.r), smoothstep(.6, .75, n2.r + .25 * n3.b));
  } else if (m < 6.5) {
    alb = vec3(.07, .072, .075) * (.7 + .5 * n3.g); if (aux > 1.5) { alb = vec3(.11, .11, .1); emis = aux - 2.; }
  } else if (m < 7.5) {
    float part = floor(aux + .01), old = step(.25, aux - part);
    int ci = dot(vP.xz - uCarP[0].xz, vP.xz - uCarP[0].xz) < dot(vP.xz - uCarP[1].xz, vP.xz - uCarP[1].xz) ? 0 : 1; float hy = vP.y - uCarP[ci].y;
    vec4 w1 = texture(uNoise, vP.xz * .9 + vP.y * .7), w2 = texture(uNoise, vP.xz * 4.3 + vP.y * 3.1);
    vec3 dust = vec3(.06, .055, .042) * (.6 + .8 * n3.g);
    carAO = mix(.3, 1., smoothstep(.02, .5, hy));
    if (part < .5) { vec3 red = vec3(.33, .006, .006);
      vec3 faded = mix(vec3(.060, .026, .020), vec3(.070, .052, .042), smoothstep(.3, .7, n1.g)) * (.65 + .5 * n2.r);
      vec3 rust = mix(vec3(.085, .040, .018), vec3(.030, .020, .016), smoothstep(.3, .7, n2.g)) * (.6 + .8 * n3.r);
      float rk = smoothstep(.40, .60, n2.r * .5 + n1.b * .4 + w1.r * .25 + .3 * smoothstep(.6, .2, uv.y)), streak = smoothstep(.45, .7, texture(uNoise, vec2(uv.x * .9, uv.y * .07)).r);
      vec3 oldc = mix(faded, rust, rk) * (1. - .4 * streak); oldc = mix(oldc, vec3(.085, .09, .08) * (.7 + .5 * n3.g), smoothstep(.7, .85, n3.b) * smoothstep(.5, .7, n1.r) * .5);
      oldc = mix(oldc, dust, smoothstep(.6, .22, uv.y) * .7);
      float held = (1. - rk) * smoothstep(.4, .62, n1.g + n2.a * .3);
      float topk = smoothstep(.55, .95, n.y), chipz = smoothstep(.2, .6, uv.x - 1.45) + .7 * smoothstep(.5, .3, uv.y) * step(uv.y, .62);
      float chip = step(.965 - .05 * clamp(chipz, 0., 1.), textureLod(uNoise, uv * 9.3 + vP.y * 3., 0.).a) * step(.02, chipz);
      float ox = 0., splash = 0., film = 0.;
      if (old < .5) { ox = smoothstep(.3, .75, textureLod(uNoise, vP.xz * .55 + vP.y * .3 + .2, 0.).g * .7 + w1.g * .3); float fine = textureLod(uNoise, uv * vec2(37., 5.) + vP.y * 7., 0.).r;
      red = vec3(.255, .014, .013) * (.9 + .2 * n1.b); red = mix(red, vec3(.33, .085, .075), topk * (.35 + .55 * ox)); red = mix(red, red * .8 + vec3(.02), smoothstep(.7, .9, fine) * .5);
      chip = step(.93 - .09 * clamp(chipz, 0., 1.), textureLod(uNoise, uv * 9.3 + vP.y * 3., 0.).a) * step(.02, chipz); chip = max(chip, step(.985, textureLod(uNoise, uv * 14.1 + vP.y * 5. + .37, 0.).g));
      red = mix(red, mix(vec3(.05, .045, .045), vec3(.16, .15, .14), step(.5, w2.g)), chip * .9);
      splash = smoothstep(.62, .2, uv.y) * smoothstep(.2, .65, n2.g * .6 + w1.r * .5 + .25 * smoothstep(.5, .25, uv.y)); film = .16 + .2 * smoothstep(.35, .75, w1.b); }
      alb = mix(red, oldc, old); moss = old * .05; gloss = mix(.44 * (1. - .75 * topk * ox) * (1. - .9 * chip), .5 * held, old); flake = (1. - old) * .8; swirl = (1. - old) * .85;
      alb = mix(alb, dust * 1.5, (1. - old) * max(splash * .8, film * (.6 + .4 * topk))); gloss *= mix(1., .2, (1. - old) * splash) * mix(1., .75, (1. - old) * film); }
    else if (part < 1.5) {
      float tr = step(.9, uv.y), th = uv.x, rr = uv.y, w = uv.y - 1.;
      float sideR = 1. - .35 * (smoothstep(.006, .0, abs(rr - .300)) + smoothstep(.004, .0, abs(rr - .262)) + smoothstep(.003, .0, abs(rr - .246)));
      float lt = step(.272, rr) * step(rr, .292) * step(.35, fract(th * 28.)) * step(.5, textureLod(uNoise, vec2(floor(th * 28.) * .137, .3), 0.).r) * step(fract(th / 6.2832 * 2. + .1), .42);
      float sipes = step(.18, fract(th * 15. + abs(w) * 9.)), groove = min(min(smoothstep(.003, .007, abs(abs(w) - .022)), smoothstep(.003, .007, abs(abs(w) - .058))), mix(.55, 1., sipes));
      alb = vec3(.016, .016, .017) * (.8 + .4 * w2.r) * mix(sideR * (1. + .5 * lt), mix(.25, 1., groove), tr);
      alb = mix(alb, vec3(.04, .036, .028) * (.6 + .8 * w2.g), old * .7 + (1. - old) * (.3 + .4 * w1.g)); wet = mix(.1, .03, old);   moss = old * .35; carAO *= mix(.75, 1., smoothstep(.0, .25, hy)); }
    else if (part < 2.5) { alb = mix(vec3(.006, .008, .01), mix(vec3(.022, .03, .024), vec3(.05, .06, .04), smoothstep(.4, .7, n1.g + n2.r * .4)) * (.6 + .8 * n3.g), old); wet = mix(1.3, .25, old); moss = old * .2; gloss = .6 * (1. - old); }
    else if (part < 3.5) {
      alb = mix(vec3(.22, .222, .23), mix(vec3(.11, .06, .035), vec3(.1, .1, .1), n2.g) * (.6 + .8 * n3.r), old); alb *= mix(.45, 1., smoothstep(.05, .2, uv.y)) * (.85 + .3 * w2.r); alb = mix(alb, vec3(.05, .042, .035), (1. - old) * (.5 + .4 * smoothstep(.3, .7, w1.g)) * smoothstep(.06, .2, uv.y));   wet = mix(.3, .0, old); gloss = .2 * (1. - old); metal = 1. - old; carAO = mix(.55, 1., smoothstep(.1, .5, hy)); }
    else if (part < 4.5) { alb = mix(vec3(.5, .5, .48), vec3(.1, .105, .095) * (.6 + .8 * n3.g), old); emC = vec3(11., 10., 8.2) * (1. - old) * uCarLamp * uHeadK; wet = .6; }
    else if (part < 5.5) { alb = mix(vec3(.3, .012, .01), vec3(.07, .018, .015) * (.6 + .8 * n3.g), old); emC = vec3(.85, .028, .016) * (1. - old) * uCarLamp; wet = .5;   gloss = .5 * (1. - old); }
    else if (part < 6.5) {
      alb = vec3(.10, .098, .097) * (.88 + .24 * w2.r) * (.9 + .2 * texture(uNoise, vP.xz * 31. + vP.y * 27.).g); alb = mix(alb, mix(vec3(.05, .048, .042), vec3(.034, .042, .03), smoothstep(.25, .8, w1.g)) * (.8 + .4 * w2.r), old); carAO = mix(.6, 1., smoothstep(.55, 1.2, hy)); }
    else if (part < 7.5) { alb = vec3(.012, .012, .013) * (.6 + .8 * n3.g); moss = old * .3; wet = .15 * (1. - old); }
    else if (part < 8.5) { alb = mix(vec3(.5, .22, .03), vec3(.1, .06, .025), old); emC = vec3(0.); gloss = .4 * (1. - old);   }
    else if (part < 9.5) { alb = mix(vec3(.5, .5, .47), vec3(.13, .13, .11) * (.6 + .8 * n3.g), old); }
    else if (part < 10.5) { alb = vec3(.03, .034, .042) * (.5 + .9 * n3.g) * (.7 + .6 * n2.r); alb = mix(alb, vec3(.03, .045, .028), smoothstep(.5, .75, n2.g) * .6); carAO = .7; }
    else if (part < 11.5) { alb = vec3(.15, .145, .125) * (.55 + .6 * n3.r) * (.7 + .5 * n2.g); alb = mix(alb, vec3(.05, .06, .045), smoothstep(.55, .8, n2.b) * .6); carAO = .7; }
    else if (part < 12.5) { alb = mix(vec3(.42, .43, .45), vec3(.09, .09, .085) * (.6 + .8 * n3.g), old); wet = mix(1.2, .15, old); emC = vec3(1.4, 1.25, 1.0) * (1. - old) * uCarLamp * uHeadK; gloss = .8 * (1. - old); metal = 1. - old; }
    else if (part < 14.5) {
      float tint = step(13.5, part); vec4 g1 = texture(uNoise, vP.xz * .45 + vP.y * .4), g2 = texture(uNoise, vP.xz * 7. + vP.y * 5.);
      float film = old * (.07 + .14 * smoothstep(.15, .85, g1.g * .8 + g2.r * .2) + .2 * smoothstep(.3, .05, hy - .95)) + (1. - old) * .02 * g1.g;
      alb = mix(vec3(.02, .028, .03), mix(vec3(.026, .027, .025), vec3(.04, .038, .033), g1.r), old); glassA = clamp(mix(.06, .30, tint) * (1. - .5 * old) + film, 0., .92); gloss = mix(1., .15, old); wet = 0.; carAO = 1.; }
    else if (part > 18.5) {
      vec4 b3 = texture(uNoise, vP.xz * 17. + vP.y * 13.);
      alb = vec3(.016, .015, .0138) * (.55 + .5 * w2.r + .4 * b3.g) * (.8 + .4 * w1.b);
      alb = mix(alb, vec3(.044, .041, .036) * (.8 + .4 * b3.r), smoothstep(.62, .8, w2.g * .65 + b3.b * .35) * .55);
      alb = mix(alb, vec3(.009, .0088, .0085), smoothstep(.55, .75, w1.r * .6 + w2.a * .4) * .6);
      alb = mix(alb, vec3(.014, .02, .012) * (.7 + .6 * b3.a), smoothstep(.6, .8, w1.g * .7 + b3.r * .3) * .5);
      moss = 0.; gloss = 0.; wet = 0.; carAO = mix(.6, 1., smoothstep(.55, 1.2, hy)); }
    else if (part > 15.5) {
      vec4 g1 = texture(uNoise, vP.xz * .45 + vP.y * .4); float wh = 0., milk = 0.;
      if (part < 16.5) { vec2 p = vec2(uv.x * .70, uv.y * .62), c1 = vec2(-.27, .29), c2 = vec2(.33, .21); float h1 = length(p - c1), h2 = length(p - c2);
        wh = max(webCrack(p, c1, 1.7, 1.), webCrack(p, c2, 9., .42)); float hz = max(1. - smoothstep(.05, .34, h1), (1. - smoothstep(.03, .15, h2)) * .8);
        float fine = 1. - smoothstep(.0005, .0017, vorE(p * 46.) / 46.); wh = max(wh, fine * hz * (.5 + .5 * smoothstep(.05, .0, h1 - .14))); milk = hz * .5 + .05; }
      else { float cs = part < 17.5 ? 30. : 60., ln = 1. - smoothstep(.0005, .0015, vorE(uv * cs) / cs); vec2 im = uv - vec2(-.78, 1.07); float dn = part < 17.5 ? 1. - smoothstep(.0, .5, length(im)) : 1.;
        float l2 = 1. - smoothstep(.0004, .0012, vorE(uv * cs * 2.3) / (cs * 2.3)); wh = max(ln, l2 * dn); milk = (part < 17.5 ? .22 * dn + .03 : .35) + (part > 17.5 ? .5 * step(.72, hash12(floor(uv * cs))) : 0.); }
      alb = mix(vec3(.02, .028, .03), vec3(.8, .82, .8) * (.75 + .5 * g1.r), clamp(wh * .85 + milk * .5, 0., 1.)); glassA = clamp(.07 + wh * .8 + milk * .55, 0., .93); gloss = mix(1., .25, clamp(wh + milk, 0., 1.)); wet = 0.; carAO = 1.; }
    else { alb = mix(vec3(.5, .54, .52), vec3(.2, .23, .2), old) * (.7 + .5 * w2.r); wet = .6; carAO = 1.; }
  } else if (m < 8.5) {
    alb = vec3(.085, .07, .056) * (.5 + .9 * texture(uNoise, vec2(uv.x * .25, uv.y * 3.)).g) * (.8 + .4 * n3.r); moss = .5;
    if (aux > 1.5) { alb = vec3(.36, .25, .13) * (.55 + .8 * texture(uNoise, vec2(uv.x * 1.3, uv.y * 9.)).g) * (.85 + .3 * n3.r); moss = 0.; }
  } else if (m < 9.5) {
    vec4 w3 = texture(uNoise, vP.xz * 1.7 + vP.y * .9);
    if (aux < .5) alb = vec3(.17, .135, .075) * (.45 + .9 * w3.g);
    else if (aux < 1.5) alb = mix(vec3(.42, .42, .38), vec3(.12, .13, .1), smoothstep(.45, .75, w3.r)) * (.7 + .4 * w3.g);
    else if (aux < 2.5) { alb = mix(vec3(.03, .07, .026), vec3(.07, .125, .04), w3.g) * (.55 + .9 * w3.r); if (aux > 2.2) alb = mix(vec3(.04, .05, .032), vec3(.062, .07, .042), w3.g) * (.6 + .7 * w3.r); }
    else if (aux < 3.5) alb = vec3(.06, .047, .036) * (.5 + .9 * w3.g);
    else alb = mix(vec3(.085, .055, .03), vec3(.05, .04, .028), w3.r) * (.5 + .9 * w3.g);
  } else if (m > 11.5) {
    alb = vec3(uv, min(aux, 1.));
    if (vRK > .5 && aux < 1.5) { float dc = length(vP - uCam), f1 = (1. - smoothstep(10., 18., dc)) * vRN.w, f2 = (1. - smoothstep(3., 6.5, dc)) * vRN.w;
      if (f1 > .01) { float L = vRK - 1.; vec3 dx = dFdx(vR), dy = dFdy(vR), w = abs(normalize(vRN.xyz)); w = max(w - .25, 0.); w /= w.x + w.y + w.z; vec3 g, g2 = vec3(0.); vec4 K = L < .5 ? vec4(2.6, 9.5, 1.15, .85) : L < 1.5 ? vec4(.9, 2.7, 1.5, .9) : L < 2.5 ? vec4(1.6, 5.2, 1., .8) : vec4(2.2, 7., .9, .8);
        float c1 = det3(L, K.x, w, dx, dy, g).r, c2 = .5; if (f2 > .01) c2 = det3(L, K.y, w, dx, dy, g2).r;
        vec3 dh = g * K.z * f1 + g2 * K.w * f2; float hx = dot(dh, dx), hy = dot(dh, dy); vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, n), r2 = cross(n, sx); float dt = dot(sx, r1);
        vec3 nn = abs(dt) * n - sign(dt) * (hx * r1 + hy * r2) * (abs(dt) / max(abs(dt), 1e-14)); float nl0 = length(nn); if (nl0 > 1e-14) { nn /= nl0; vec3 vv = normalize(uCam - vP); float nd = dot(nn, vv); if (nd < .06) nn = normalize(nn + vv * (.06 - nd)); n = nn; }
        float cav = mix(1., mix(.32, 1.68, c1), f1) * mix(1., mix(.58, 1.42, c2), f2), lo = 1. - smoothstep(.12, .42, c1);
        float grey = dot(alb, vec3(.3333)); alb *= cav; if (L < .5) { alb = mix(alb, vec3(grey) * vec3(.50, .17, .12), lo * .55 * f1); wet = f1 * (.10 + .55 * lo) * (.35 + min(grey * 6., .65)); } else if (L > 2.5) { alb = mix(alb, vec3(grey) * vec3(.34, .22, .14), lo * .6 * f1); wet = .10 * f1 * min(grey * 9., 1.); } else if (L > 1.5) wet = .05 * min(grey * 9., 1.); else wet = .04 * min(grey * 9., 1.); } }
    if (aux > 1.5) { alb = vec3(.3); emC = (vec3(.5, .56, .62) + uFlashCol * flashI(normalize(uCam - vP), vP) * 60.) * (aux - 2.); }
  } else if (m > 10.5) {
    if (aux > 3.5) {
    vec3 fn = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(fn, n) < 0.) fn = -fn; n = normalize(mix(n, fn, .8));
    float s = uv.x, y = vP.y, flatK = smoothstep(.45, .8, n.y), dn = max(-n.y, 0.); vec2 fc = vec2(s, y), gp = vP.xz;
    vec4 k1 = texture(uNoise, mix(vec2(s * .043, y * .009), gp * .043, flatK)), k2 = texture(uNoise, mix(vec2(s * .13, y * .035) + .3, gp * .13, flatK)), k3 = texture(uNoise, mix(fc * .41, gp * .41, flatK) + .11), k4 = texture(uNoise, mix(fc * 1.7, gp * 1.7, flatK));
    float bw = (y + s * .07 + .45 * (k1.b - .5)) * 1.35, bi = floor(bw), bf = fract(bw), bh = hash12(vec2(bi, 7.)); bw += step(.5, bh) * step(.5, bf) * .0;
    float cs = s * .55 + .6 * (k1.r - .5) + bh * .37, ci = floor(cs), cf = fract(cs), seg = floor(y * .16 + hash12(vec2(ci, 3.)) * 9.), jOn = step(.4, hash12(vec2(ci, seg)));
    float ds = (s * .8 + y * .6) * .22 + .3 * (k1.g - .5), di = floor(ds), df = fract(ds), sOn = step(.72, hash12(vec2(di, floor((y * .8 - s * .6) * .07))));
    float tone = mix(bh, hash12(vec2(bi, ci)), .55), parting = (1. - smoothstep(.0, .05, min(bf, 1. - bf))) * (1. - flatK) * smoothstep(.3, .55, k2.r + .3 * bh);
    float crack = jOn * (1. - smoothstep(.0, .035, min(cf, 1. - cf))), slant = sOn * (1. - smoothstep(.0, .03, min(df, 1. - df)));
    alb = mix(vec3(.05, .054, .06), vec3(.125, .124, .114), tone * .7 + k1.g * .3) * (.6 + .65 * k3.r) * (.78 + .44 * k4.g);
    alb *= mix(1., .45, parting * (.45 + .55 * k3.g)) * mix(1., .25, max(crack, slant) * (1. - flatK));
    n = normalize(n + vec3(0., 1., 0.) * (smoothstep(.8, 1., bf) - smoothstep(.2, 0., bf)) * (.15 + .4 * tone) * smoothstep(.3, .55, k2.r + .3 * bh) * (1. - flatK));
    alb = mix(alb, vec3(.15, .155, .135) * (.75 + .4 * k4.r), smoothstep(.6, .74, k2.b) * smoothstep(.42, .62, k3.b) * .5 * (1. - flatK));
    alb *= mix(1., .5, smoothstep(.52, .74, texture(uNoise, vec2(s * .1, y * .011) + .6).b) * (1. - flatK));
    alb *= 1. - .55 * smoothstep(.15, .7, dn);
    n = normalize(n + (vec3(k3.r, k3.g, k3.b) - .5) * .5 + (vec3(k4.r, k4.g, k4.b) - .5) * .3);
    float mv = smoothstep(.5, .72, k2.a * .45 + k3.g * .25 + max(crack, parting) * .3 + flatK * .65 + .25 * smoothstep(7., 0., vP.y - uGround0) - .5 * dn);
    vec3 mc = mix(vec3(.04, .056, .038), vec3(.072, .088, .056), k4.g) * (.6 + .7 * k3.b);
    alb = mix(alb, mc, mv * .9); rockAmb = .34; wet = .1 * (1. - mv);
    if (aux > 4.5) { alb = mix(mc, vec3(.05, .04, .03) * (.6 + .8 * k4.r), smoothstep(.4, .7, k3.r)); wet = 0.; }
    } else {
    float s = uv.x; vec4 k1 = texture(uNoise, vec2(s * .031, vP.y * .0045)), k2 = texture(uNoise, vec2(s * .11, vP.y * .021) + .3), k3 = texture(uNoise, vec2(s * .47, vP.y * .19)), k4 = texture(uNoise, vec2(s * 1.9, vP.y * 1.3));
    alb = vec3(.07, .074, .08) * (.3 + 1.1 * k1.g) * (.6 + .8 * k3.r) * (.8 + .4 * k4.g); rockAmb = aux > .5 && aux < 1.5 ? .34 : .42;
    float joint = min(abs(k1.r - .5), abs(k2.g - .5) * 1.6), crack = 1. - smoothstep(.0, .022, joint);
    float bed = 1. - smoothstep(.0, .05, abs(fract(vP.y * .23 + k2.r * 1.5) - .5) - .42);
    vec4 k5 = texture(uNoise, vec2(s * .33, vP.y * .028) + .15); float rib = k5.r * .6 + k5.g * .4;
    alb *= mix(1., .28, crack) * mix(1., .72, bed * k3.g) * (.45 + 1.1 * rib) * mix(1., .3, 1. - smoothstep(.0, .03, abs(k5.b - .5)));
    alb *= mix(1., .55, smoothstep(.5, .75, texture(uNoise, vec2(s * .09, vP.y * .012) + .6).b));
    n = normalize(n + (vec3(k3.r, k3.g, k3.b) - .5) * .7 + vec3(0., .5, 0.) * (k2.b - .5));
    float ledge = smoothstep(.25, .6, n.y);
    if (aux < .5) alb = mix(alb, vec3(.04, .05, .036) * (.6 + .7 * k4.r), ledge * .6 * smoothstep(.4, .6, k2.a));
    else if (aux < 1.5) { alb *= 1.5; float mv = smoothstep(.5, .72, k2.a * .5 + k3.g * .25 + crack * .35 + ledge * .5 + .22 * smoothstep(6., 0., vP.y - uGround0));
      alb = mix(alb, mix(vec3(.045, .06, .042), vec3(.075, .09, .06), k4.g) * (.6 + .7 * k3.b), mv * .85); wet = .1; }
    else if (aux < 2.5) alb = vec3(.05, .054, .06) * (.6 + .5 * k1.g) * mix(1., .5, crack);
    else { vec4 c1 = texture(uNoise, vP.xz * .31), c2 = texture(uNoise, vP.xz * 1.7); alb = mix(vec3(.04, .042, .046) * (.5 + .9 * c2.r), vec3(.036, .031, .024) * (.6 + .7 * c2.g), smoothstep(.35, .65, c1.g)); rockAmb = .1; n = normalize(n + (vec3(c2.r, c2.g, c2.b) - .5) * .8); }
    }
  } else {
    float part = floor(aux + .001), ms = (aux - part) / .9, hy = vP.y - uGround0;
    vec3 wp = vP * 1.; vec4 s1 = texture(uNoise, wp.xz * .23 + wp.y * .31), s2 = texture(uNoise, wp.xz * 1.1 + wp.y * .83 + .4), s3 = texture(uNoise, wp.xz * 4.7 + wp.y * 3.9);
    alb = vec3(.165, .165, .155) * (.6 + .5 * s2.g) * (.78 + .44 * s3.r);
    alb = mix(alb, vec3(.24, .235, .215), smoothstep(.62, .8, s3.b) * .35);
    float run = texture(uNoise, vec2(dot(wp.xz, vec2(.9, .7)) * .55, wp.y * .045)).r;
    alb *= mix(1., .42, smoothstep(.48, .72, run) * (1. - abs(n.y)));
    alb = mix(alb, vec3(.26, .265, .23) * (.8 + .3 * s3.g), smoothstep(.6, .7, s1.b) * smoothstep(.35, .6, s2.r) * .65);
    alb = mix(alb, vec3(.2, .15, .07), smoothstep(.72, .78, s1.a) * smoothstep(.5, .7, s2.b) * .4);
    float ck = min(abs(s1.r + .4 * s2.g - .68), abs(s2.a + .3 * s1.g - .72));
    alb *= mix(.3, 1., smoothstep(.0, .012, ck));
    alb *= mix(.45, 1., smoothstep(.0, .55, hy));
    if (part > .5 && part < 1.5) { alb = vec3(.25, .245, .23) * (.6 + .6 * s3.r) * (.8 + .4 * s2.g); ms *= .35; n = normalize(n + (vec3(s3.r, s3.g, s3.b) - .5) * .9); }
    else if (part > 1.5 && part < 2.5) {
      vec2 q = uv; float border = step(.08, q.x) * step(q.x, .92) * step(.06, q.y) * step(q.y, .94);
      vec2 g = vec2((q.x - .08) / .84 * 2., (q.y - .06) / .88 * 5.), id = floor(g), f = fract(g); float h1 = hash12(id + 3.), h2 = hash12(id + 7.7), h3 = hash12(id + 13.1);
      float st = max(max(step(abs(f.y - (.25 + .5 * h1)), .07) * step(.15, f.x) * step(f.x, .85), step(abs(f.x - (.3 + .4 * h2)), .06) * step(.12, f.y) * step(f.y, .88)), step(abs(f.x + f.y - (.7 + .6 * h3)), .07) * step(.5, h1) * step(.2, f.x) * step(f.x, .8));
      st *= border * smoothstep(.25, .5, s2.g + .2); alb *= mix(1., .28, st); alb *= mix(.6, 1., border); }
    else if (part > 2.5) { alb *= .78; alb = mix(alb, vec3(.07, .06, .045), smoothstep(.45, .7, s1.g) * .5); ms = ms * .8 + .2; }
    float mv = smoothstep(.56, .74, s1.r * .55 + s2.g * .3 + ms * .42 + n.y * .12 - .08 - .1 * smoothstep(0., 2.5, hy)) * step(.02, ms);
    alb = mix(alb, mix(vec3(.03, .07, .026), vec3(.075, .13, .04), s3.g) * (.6 + .7 * s2.r), mv * .92);
    n = normalize(n + (vec3(s3.r, s3.g, s3.b) - .5) * .25); moss = ms * .9 + .05; wet = .08;
  }
  if (moss > 0.) { float mu = smoothstep(.55, .85, n.y * .5 + n1.r * .5 + n2.g * .2 + moss * .45 - .22); bool onCar = m > 6.5 && m < 7.5; if (onCar) mu = smoothstep(.72, 1., mu) * smoothstep(.5, .8, textureLod(uNoise, vP.xz * .31 + .17, 0.).b) * .3;   alb = mix(alb, onCar ? vec3(.045, .06, .036) * (.6 + .7 * n3.g) : vec3(.04, .085, .035) * (.55 + .9 * n3.g), mu);
    float mk; vec3 fl = floorAlb(vP.xz, fgx, fgy, mk); if (onCar) fl = mix(vec3(.075, .05, .03), vec3(.045, .036, .027), n3.r) * (.6 + .8 * n2.b);   alb = mix(alb, fl, smoothstep(.8, .95, n.y) * smoothstep(onCar ? .5 : .45, onCar ? .85 : .7, onCar ? textureLod(uNoise, vP.xz * .9 + .4, 0.).a * .7 + n3.g * .3 + moss : n2.a + moss * .2) * (onCar ? .55 : .7)); }
  float open = max(lm.a, lm.g), T = canopyT(vP, uGround0), nl = max(dot(n, uMoonDir), 0.);
  float lightK = mix(1., exp(-max(tdep, 0.) / 4.5) * .8, tin);
  vec3 c = alb * (uSkyAmb * (.5 + .5 * n.y) * mix(uDim, 1.25, open * open) * carAO + ${moon ? 'uMnD * ' : ''}uMoonCol * nl * T * T * .75 * mix(.5, 1., carAO) * mix(1., min(1., uFieldMoon * 3.), lm.g)) * lightK * uAdapt;
${moon ? '  float tm = canopyT(vP, uMnB.x), gate = tm * tm; /* the very rule of the ground: the same map, shifted along the same ray, squared */ c *= 1. - .55 * max(gate * min(uMn.w, 1.), min(uMnF.w, 1.)); /* beside the light the dark is deeper (only the sky light, not the torch) */\n' : ''}  c += alb * uFogCol * rockAmb * (.55 + .45 * n.y) * (m > 10.5 ? .5 + n3.r : 1.) * uAdapt;
  vec3 vd = normalize(vP - uCam), rf = reflect(vd, n); float fi = flashI(n, vP);
  c += alb * (uFlashCol * fi + carLight(n, vP)) * uAdapt;
${en(`  if (uHell.z > 0.) c += hellAt(min(alb, vec3(.22)), n, vP) * .8;
`)}${lt(`  if (uLt.w > 0.) c += (ltAt(alb, n, vP, .8, 1.7) * carAO * (m > 11.5 ? .35 : 1.)   + alb * uLtFog * rockAmb * .25 + wet * uLtCol * .05 * pow(max(dot(rf, uLt.xyz), 0.), 30.)) * lightK;
`)}${en(`  if (uMz.w > 0.) { float cr = step(11.5, m), I = mzI(n, vP, .04, mix(.3, 1., cr)); if (I > 0.) { vec3 mz = alb * uMzC * I * mix(1., mix(.75, 1.35, smoothstep(.03, .3, dot(alb, vec3(.3333)))), cr) + (wet * .35 + .012 * cr) * uMzC * I * pow(max(dot(rf, normalize(uMz.xyz - vP)), 0.), 22.); mz *= mix(1., .35, cr * step(1.5, aux)); mz *= mix(1., pow(gMzN, .8), cr) / (1. + cr * (I / gMzN) * (.16 + 2. * dot(alb, vec3(.3333)))); c += mz * lightK; } }
`)}  c += wet * (uMoonCol * .5 * pow(max(dot(rf, uMoonDir), 0.), 50.) * T + uFogCol * (.02 + .5 * pow(1. - max(dot(-vd, n), 0.), 5.)) * mix(.3, 1., T)) * lightK * uAdapt;
  c += wet * uFlashCol * fi * .5 * pow(max(dot(rf, normalize(uFlash.xyz - vP)), 0.), 24.) * uAdapt;
  if (gloss > 0.) {
    float ndv = max(dot(-vd, n), 0.), fr = mix(.06, .55, metal) + (1. - mix(.06, .55, metal)) * pow(1. - ndv, 4.);
    vec3 env = carEnv(rf, open, T); vec3 tl = normalize(uFlash.xyz - vP);
    float sp = textureLod(uNoise, vP.xz * 23. + vP.y * 19., 0.).r;
    vec3 spec = env * fr * mix(1., .92 + .16 * sp, flake) * mix(1., carAO, .6) + uMoonCol * T * (.9 * (1. - .6 * swirl) * pow(max(dot(rf, uMoonDir), 0.), mix(260., 90., swirl)) + .05 * pow(max(dot(rf, uMoonDir), 0.), 18.) * (1. + flake * .4 * (sp - .3)));
    spec += uFlashCol * fi * (2.5 * (1. - .55 * swirl) * pow(max(dot(rf, tl), 0.), mix(140., 60., swirl)) + swirl * .5 * pow(max(dot(rf, tl), 0.), 30.) * smoothstep(.6, .9, textureLod(uNoise, vec2(dot(vP, vec3(31., 17., 23.)), dot(vP, vec3(-13., 29., 7.)) * .08), 0.).g) + .12 * pow(max(dot(rf, tl), 0.), 12.) * (1. + flake * .5 * (sp - .3)) + .2 * fr);
    c = c * (1. - .5 * fr * gloss) + gloss * spec * lightK * uAdapt; }
  { vec3 d = uPL0.xyz - vP; float d2 = dot(d, d); vec3 l = d * inversesqrt(d2); float pk = (max(dot(n, l), 0.) * .85 + .15) / (d2 * .5 + 1.); c += (alb + wet * .3 * pow(max(dot(rf, l), 0.), 20.)) * uPC0 * pk * uAdapt; gFlashK = max(gFlashK, clamp(pk * uPC0.g * .6, 0., 1.)); }
  { vec3 d = uPL1.xyz - vP; float d2 = dot(d, d); vec3 l = d * inversesqrt(d2); float pk = (max(dot(n, l), 0.) * .85 + .15) / (d2 * 1.1 + 1.); c += (alb + wet * .3 * pow(max(dot(rf, l), 0.), 20.)) * uPC1 * pk * uAdapt; gFlashK = max(gFlashK, clamp(pk * uPC1.g * .6, 0., 1.)); }
  if (m > 11.5 && uSc.w > 0.) {
    float sq = smoothstep(.3, .8, uSc.w), ey = step(1.5, aux), so = ${moon ? '0.' : 'max(ey, clamp((m - 12.) / .9, 0., 1.))'}, sl = dot(n, uSc.xyz), sk = smoothstep(0., .2, sl) * (.2 + .8 * max(sl, 0.)) + .09 * max(dot(n, -vd), 0.);
    vec3 al = alb * mix(.3, 1.3, smoothstep(.05, .42, dot(alb, vec3(.3333)))); ${moon ? 'al /= 1. + max(dot(alb, vec3(.3333)) - .10, 0.) * uMnR.w * .55; ' : ''}c *= 1. - .95 * sq * so; emC *= 1. - .985 * sq * ey;
    c += uScC.rgb * uSc.w * (1. - so) * sk * (al + .01 * pow(max(dot(rf, uSc.xyz), 0.), 18.) + (vRK > .5 ? wet * .30 * pow(max(dot(rf, uSc.xyz), 0.), 26.) : 0.)) + uScC.rgb * sq * (.3 * ey + .05 * step(.93, so) * (1. - ey)) * pow(max(dot(rf, uSc.xyz), 0.), 240.);
    gFlashK = max(gFlashK, .55 * min(uSc.w, 1.)); gFogK = mix(1., uScC.w, min(uSc.w, 1.)); }
  c += emis * (uPC0 * .35 + vec3(.0015)) + emC * uAdapt;
${moon ? `  {
    float hd = 1. - smoothstep(uMnH.w * .92, uMnH.w * 1.2, length(vP - uMnH.xyz)), rel = vP.y - uMnB.y;
    float top = max(hd, smoothstep(-.7, .2, rel) * mix(.1, .72, smoothstep(-.2, .8, n.y)));
    vec3 oc = uMnH.xyz - vP; float tl = dot(oc, uMn.xyz); top *= 1. - .85 * (1. - hd) * step(0., tl) * (1. - smoothstep(uMnH.w * .5, uMnH.w * .85, length(oc - uMn.xyz * tl)));
    float ey = clamp(m - 12., 0., 1.), cav = 1.;
    if (hd > .01 && uMnB.w > 0. && ey < .5) {
      vec3 q = vec3(dot(uMnQ[0].xyz, vP) + uMnQ[0].w, dot(uMnQ[1].xyz, vP) + uMnQ[1].w, dot(uMnQ[2].xyz, vP) + uMnQ[2].w), ln = vec3(dot(uMnQ[0].xyz, n), dot(uMnQ[1].xyz, n), dot(uMnQ[2].xyz, n)); float sd = smoothstep(.35, .75, abs(ln.x)), lo = log2(max(length(vP - uCam) * 100. / uRes.y, .01));
      vec4 a = mix(textureLod(uNoise, q.xy * .42, max(lo, 0.)), textureLod(uNoise, q.zy * .42 + .37, max(lo, 0.)), sd), b = mix(textureLod(uNoise, q.xy * 1.7 + .21, max(lo + 2., 0.)), textureLod(uNoise, q.zy * 1.7 + .63, max(lo + 2., 0.)), sd);
      vec3 g = (a.rgb - .5) * 1.1 + (b.rgb - .5) * .9; g -= ln * dot(g, ln); n = normalize(n + hd * uMnB.w * (uMnQ[0].xyz * g.x + uMnQ[1].xyz * g.y + uMnQ[2].xyz * g.z));
      cav = mix(1., smoothstep(.25, .6, a.a * .5 + b.a * .5) * .65 + .45, hd); rf = reflect(vd, n); }
    float ml = dot(n, uMn.xyz), lit = smoothstep(.0, .95, ml), ndv = max(dot(n, -vd), 0.), av = dot(alb, vec3(.3333));
    vec3 ma = alb / (1. + max(av - .10, 0.) * uMnR.w) + vec3(.0035, .004, .0048); ma = mix(ma, vec3(.052, .043, .038), .38 * hd * (1. - ey)) * cav;
    float rim = pow(1. - ndv, 3.2);
    vec3 c0 = c;
    c += uAdapt * uMn.w * gate * uMnC.rgb * (top * (ma * lit + .035 * uMnR.y * pow(max(dot(rf, uMn.xyz), 0.), 22.) * (.4 + 2. * min(av, .3))) + rim * smoothstep(-.55, .55, ml) * (.55 + .45 * n.y) * uMnR.x * mix(.35, 1., top));
    float fl = uMnF.w * mix(.12, 1., hd); c += uAdapt * uMnC.rgb * (ma * smoothstep(.12, 1., dot(n, uMnF.xyz)) * fl + rim * uMnB.z * (.5 + .5 * n.y));
    if (uMnK > 0.) { vec3 mc = c - c0; c = c0 + mc / (1. + dot(mc, vec3(.2126, .7152, .0722)) / (uMnK * uAdapt)); }
    c += uAdapt * ey * (alb * uMnR.z * (.25 + .75 * ndv * ndv) + uMnC.rgb * (uMn.w * gate * .25 + fl * .15 + .03) * pow(max(dot(rf, normalize(uMn.xyz + vec3(0., .2, 0.))), 0.), 60.)); gFlashK = max(gFlashK, .75 * clamp(uMn.w * gate * top + fl, 0., 1.)); gFogK *= uMnC.w; }
` : ''}  if (glassA > 0.) { float ga = clamp(glassA + dot(c, vec3(.6, 1.2, .3)) * 1.2, glassA, .97); o = outColor(finish(c / ga, vP, lm, uGround0), ga); o.a = ga; return; }
#ifdef CREST
  if (m > 10.5 && m < 11.5 && aux > 2.01 && aux < 2.5) {
    float dTop = (aux - 2.02) * 263.158, fw = 2.5 + 3.5 * textureLod(uNoise, vec2(vUV.x * .004, .37), 0.).r, fe = 1. - smoothstep(0., fw, dTop);
    if (fe > .003) {
      vec3 p6 = uCam + vd * 60.; vec3 fc6 = fogColAt(vd, p6, land(p6.xz).b) * mix(1., uMeadowDim * 1.3, (1. - uFieldK) * land(uCam.xz + normalize(vd.xz + 1e-5) * min(30. / max(vd.y, .05), 42.)).g);
      float tau6 = uFogD * min(2400., 26. / max(vd.y, .014)) * .7; vec3 sky6 = mix(uHorizon, uZenith, pow(max(vd.y, 0.), .55)) * 1.01 * uAdapt;
${lt(`      if (uLt.w > 0.) { sky6 += ltSky(vd, .5); fc6 += ltFog(vd, 60.) * ltShape(fc6); }
`)}      gCrestTo = mix(enc(sky6), enc(fc6), max(1. - exp(-tau6), (1. - uFieldK) * .9)); gCrest = fe; } }
#endif
  vec3 fin = finish(c, vP, lm, uGround0);   if (m > 10.5 && gFull > .995) discard;
  o = outColor(fin, 1.);
}`;
  const SPARK_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform mat4 uVP; uniform float uH; out vec4 vC;
void main(){ gl_Position = uVP * vec4(aP.xyz, 1.); gl_PointSize = clamp(aP.w * uH / max(gl_Position.w, .05), 1., 200.); vC = aC; }`;
  const SPARK_FS = `#version 300 es
precision highp float; in vec4 vC; out vec4 o;
void main(){ vec2 d = gl_PointCoord - .5; float r = dot(d, d) * 4.; if (r > 1.) discard; o = vec4(vC.rgb * (exp(-r * 22.) + .22 * exp(-r * 4.) * (1. - r)) * vC.a, 1.); }`;
  const SMOKE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform mat4 uVP; uniform float uH; out vec4 vC;
void main(){ gl_Position = uVP * vec4(aP.xyz, 1.); gl_PointSize = clamp(aP.w * uH / max(gl_Position.w, .05), 1., 480.); vC = aC; }`;
  const SMOKE_FS = `#version 300 es
precision highp float; in vec4 vC; out vec4 o;
void main(){ vec2 d = gl_PointCoord - .5; float r = dot(d, d) * 4.; if (r > 1.) discard; float a = exp(-r * 3.2) * (1. - r * r) * vC.a; o = vec4(vC.rgb, a); }`;
  const SKY_VS = `#version 300 es
precision highp float;
out vec2 vNdc;
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.; vNdc = p; gl_Position = vec4(p, 1., 1.); }`;
  const SKY_FS = `#version 300 es
${COMMON}
in vec2 vNdc; uniform mat4 uIVP; out vec4 o;
void main(){
  vec4 w = uIVP * vec4(vNdc, 1., 1.); vec3 vd = normalize(w.xyz / w.w - uCam);
  float up = max(vd.y, 0.);
  vec2 cq = vd.xz / (vd.y + .12);
  float cl = texture(uNoise, cq * .06 + .3).r * .6 + texture(uNoise, cq * .17).g * .4;
  vec3 sky = mix(uHorizon, uZenith, pow(up, .55)) * (.86 + .3 * cl) * uAdapt;
  float tau = uFogD * min(2400., 26. / max(vd.y, .014)) * .7;
  vec3 p = uCam + vd * 60.;
  vec3 fc = fogColAt(vd, p, land(p.xz).b);
${lt(`  if (uLt.w > 0.) { sky += ltSky(vd, cl); fc += ltFog(vd, 60.) * ltShape(fc); }
`)}  vec3 c = addLin(mix(enc(sky), enc(fc * mix(1., uMeadowDim * 1.3, (1. - uFieldK) * land(uCam.xz + normalize(vd.xz + 1e-5) * min(30. / max(vd.y, .05), 42.)).g)), max(1. - exp(-tau), (1. - uFieldK) * .9)), scatter(vd, 60., uGround0));
${en(`  if (uHell.x > 0.) c = mix(c, enc(hellSky(vd)), uHell.x);
  if (uHell.w > 0.) c = mix(c, enc(dawnSky(vd)), uHell.w);
`)}  o = outColor(c, 1.);
}`;
  const LT_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aQ; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=3) in float aC;
uniform float uInv; uniform vec4 uEnc; out vec3 vQ; out vec2 vH;
void main(){
  float t = aQ.x, sd = aQ.y * 2. - 1.;
  vec2 ax = aA.zw - aA.xy; float L = max(length(ax), 1e-4); vec2 u = ax / L;
  float w = mix(aB.x, aB.y, t), pen = uEnc.z + uEnc.w * L * t;
  vec2 p = mix(aA.xy, aA.zw, t) + vec2(-u.y, u.x) * sd * (w + pen);
  vQ = vec3(sd * (w + pen), w, pen); vH = vec2((mix(aB.z, aB.w, t) + uEnc.y) * uEnc.x, aC);
  gl_Position = vec4(p * uInv, 0., 1.);
}`;
  const LT_FS = `#version 300 es
precision highp float; in vec3 vQ; in vec2 vH; out vec4 o;
void main(){ float v = abs(vQ.x), lin = clamp((min(v + vQ.z, vQ.y) - max(v - vQ.z, -vQ.y)) / (2. * vQ.z), 0., 1.), cov = lin * lin * (3. - 2. * lin) * vH.y;   o = vec4(vH.x * cov, cov, 0., 1.); }`;
  const PUFF_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aQ; layout(location=1) in vec4 aP; layout(location=2) in vec4 aC; layout(location=3) in float aS;
uniform mat4 uVP; uniform vec3 uR; uniform vec3 uU; out vec4 vC; out vec2 vQ;
void main(){ vQ = aQ * 2. - 1.; vC = aC;
  gl_Position = uVP * vec4(aP.xyz + (uR * vQ.x + uU * (vQ.y / aS)) * aP.w * .5, 1.); }`;
  const PUFF_FS = `#version 300 es
precision highp float; in vec4 vC; in vec2 vQ; out vec4 o;
void main(){ float r = dot(vQ, vQ); if (r > 1.) discard; o = vec4(vC.rgb, exp(-r * 3.2) * (1. - r * r) * vC.a); }`;
  const EDGE = { in: .64  , max: 1  , ky: .7  , blur: .0045   };
  const EDGE_VS = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; uniform vec2 uR; out vec2 vP;
void main(){ vP = uR.y > 0. ? aP.xy * mix(uR.x, 1.3, aP.z) / vec2(1., uR.y) : aP.xy; gl_Position = vec4(vP, 0., 1.); }`;
  const EDGE_DOWN_FS = `#version 300 es
precision highp float; uniform sampler2D uS; uniform vec2 uT; in vec2 vP; out vec4 o;
void main(){ vec2 q = vP * .5 + .5; o = vec4(.25 * (texture(uS, q + uT * vec2(-1., -1.)).rgb + texture(uS, q + uT * vec2(1., -1.)).rgb + texture(uS, q + uT * vec2(-1., 1.)).rgb + texture(uS, q + uT).rgb), 1.); }`;
  const EDGE_BLUR_FS = `#version 300 es
precision highp float; uniform sampler2D uS; uniform vec2 uT; in vec2 vP; out vec4 o;
void main(){ vec2 q = vP * .5 + .5; vec3 c = texture(uS, q).rgb * .16;
  c += (texture(uS, q + uT * vec2(1., 0.)).rgb + texture(uS, q + uT * vec2(-1., 0.)).rgb + texture(uS, q + uT * vec2(0., 1.)).rgb + texture(uS, q + uT * vec2(0., -1.)).rgb) * .12;
  c += (texture(uS, q + uT * vec2(.9, .9)).rgb + texture(uS, q + uT * vec2(-.9, .9)).rgb + texture(uS, q + uT * vec2(.9, -.9)).rgb + texture(uS, q + uT * vec2(-.9, -.9)).rgb) * .09; o = vec4(c, 1.); }`;
  const EDGE_FS = `#version 300 es
precision highp float; uniform sampler2D uHalf; uniform sampler2D uQuart; uniform vec4 uE; uniform vec2 uQ; in vec2 vP; out vec4 o;
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){ float b = smoothstep(uE.x, uE.y, length(vec2(vP.x, vP.y * uE.z))) * uE.w; vec2 q = vP * .5 + .5;
  vec3 c = mix(texture(uHalf, q).rgb, texture(uQuart, q).rgb, smoothstep(.12, .8, b) * uQ.y);
  o = vec4(c + (hash12(gl_FragCoord.xy * 1.37 + uQ.x * 7.) - .5) * (2.2 / 255.), smoothstep(0., .4, b)); }`;
  function compile(gl, vs, fs) {
    const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) + '\n' + s.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n').slice(0, 4000)); return sh; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, U };
  }
  const M = {
    persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
    look(e, fw, roll) {
      const z = [-fw[0], -fw[1], -fw[2]], up = [0, 1, 0];
      let x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]]; const lx = Math.hypot(...x); x = x.map(v => v / lx);
      let y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      if (roll) { const c = Math.cos(roll), s = Math.sin(roll), x2 = x.map((v, i) => v * c + y[i] * s), y2 = y.map((v, i) => v * c - x[i] * s); x = x2; y = y2; }
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]);
    },
    mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
    inv(m) { const a = m, o = new Float32Array(16);
      const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
      const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
      const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
      o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
      o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
      o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
      o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
      return o; }
  };
  F.M = M;
  const lin = (r, g, b) => [Math.pow(r / 255, 2.2), Math.pow(g / 255, 2.2), Math.pow(b / 255, 2.2)];
  F.MOODS = {
    night: { fogForest: lin(108, 160, 204), fogField: lin(46, 56, 66), dForest: 1 / 30, dField: 1 / 260, amb: [.034, .052, .07], ambField: [.07, .08, .09], moon: [4.2, 5.0, 6.0], shaft: [.17, .26, .36], pool: 2.4, dim: .4, gamb: 1.5, wrap: .1, meadowDim: .13, smoke: .36, tunTorch: 1.75, tunFog: [.35, .25], fogBridge: lin(66, 80, 92), grassK: .72, fieldMoon: .11,
      zen: lin(14, 18, 24), hor: lin(42, 52, 62), sat: .28, tint: [.8, 1, 1.15], flashCol: [34, 30.6, 26] },
    day: { fogForest: lin(216, 250, 252), fogField: lin(150, 158, 156), dForest: 1 / 17, dField: 1 / 520, amb: [.4, .48, .5], ambField: [.62, .62, .58], moon: [.28, .3, .3], shaft: [.1, .13, .13], pool: 4.6, dim: .7, gamb: 1.5, wrap: .85, meadowDim: .3, smoke: 0, tunTorch: 1.75, tunFog: [.35, .25], fogBridge: lin(150, 168, 172), grassK: .8, fieldMoon: 1,
      zen: lin(132, 142, 144), hor: lin(176, 182, 180), sat: .5, tint: [.8, 1, 1.05], flashCol: [34, 34, 34] }
  };
  let moonK = 1, moonMood = null;
  F.nightMood = () => { const N = F.MOODS.night, k = window.FOREST_MOON; if (!(typeof k === 'number' && k >= 0) || k === 1) return N; if (!moonMood || moonK !== k) { moonK = k; moonMood = Object.assign({}, N, { moon: N.moon.map(v => v * k) }); } return moonMood; };
  F.makeRenderer = function (canvas, land, meshes) {
    const info0 = {};
    const gl = canvas.getContext('webgl2', { antialias: !/[?&]aa=0/.test(location.search), alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not available');
    const samples = gl.getParameter(gl.SAMPLES);
    const progW = compile(gl, TREE_VS, WOOD_FS), progC = compile(gl, TREE_VS, CARD_FS), progG0 = compile(gl, GROUND_VS, GROUND_FS(false)), progGH = compile(gl, GROUND_VS, GROUND_FS(true)), progGE = compile(gl, GROUND_VS, GROUND_FS(false, true)), progS = compile(gl, SKY_VS, SKY_FS), progB = compile(gl, STRUCT_VS, STRUCT_FS(false)), progBC = compile(gl, STRUCT_VS, STRUCT_FS(true)), progP = compile(gl, SPARK_VS, SPARK_FS), progK = compile(gl, SMOKE_VS, SMOKE_FS);
    let progM = null; const moonProg = F.moonProg = () => progM || (progM = compile(gl, STRUCT_VS, STRUCT_FS(false, true)));
    const tex = (unit, w, h, ifmt, fmt, type, data, filt, wrap, mip) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t;
    };
    { const t = gl.createTexture(), A = gl.TEXTURE_2D_ARRAY, one = new Uint8Array(16); for (let i = 0; i < 4; i++) one.set([128, 128, 158, 255], i * 4); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(A, t); gl.texImage3D(A, 0, gl.RGBA8, 1, 1, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, one); gl.texParameteri(A, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.vertexAttrib4f(4, 0, 0, 0, 0); gl.vertexAttrib4f(5, 0, 0, 1, 0);
      const im = new Image(); im.onload = () => { try { const N = im.width, c = document.createElement('canvas'); c.width = N; c.height = N * 4; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = new Uint8Array(x.getImageData(0, 0, N, N * 4).data.buffer), t2 = gl.createTexture(), e9 = gl.getExtension('EXT_texture_filter_anisotropic'); c.width = c.height = 0; gl.activeTexture(gl.TEXTURE14); gl.bindTexture(A, t2); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage3D(A, 0, gl.RGBA8, N, N, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.texParameteri(A, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(A, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(A, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(A, gl.TEXTURE_WRAP_T, gl.REPEAT); if (e9) gl.texParameterf(A, e9.TEXTURE_MAX_ANISOTROPY_EXT, 4); gl.generateMipmap(A); gl.deleteTexture(t); gl.activeTexture(gl.TEXTURE0); F.detReady = true; } catch (e) { console.warn('detail maps: ' + e.message); } };
      im.src = (document.baseURI.replace(/[?#].*$/, '').replace(/(proto\/)?[^/]*$/, '')) + 'people/c_detail.jpg'; }
    const W0 = land.win, tHgt = tex(1, land.N1, land.N1, gl.R32F, gl.RED, gl.FLOAT, W0.hgt, gl.NEAREST, gl.CLAMP_TO_EDGE, false);
    const tMap = tex(2, land.WIN, land.WIN, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, W0.map, gl.LINEAR, gl.CLAMP_TO_EDGE, false);
    const tMap2 = tex(5, land.WIN, land.WIN, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, W0.map2, gl.LINEAR, gl.CLAMP_TO_EDGE, false);
    let winVer = land.version;
    const syncWindow = () => { if (winVer === land.version) return; const w = land.win; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tHgt); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, land.N1, land.N1, gl.RED, gl.FLOAT, w.hgt);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tMap); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, land.WIN, land.WIN, gl.RGBA, gl.UNSIGNED_BYTE, w.map);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tMap2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, land.WIN, land.WIN, gl.RGBA, gl.UNSIGNED_BYTE, w.map2); winVer = land.version; };
    {
      const N = 256, d = new Uint8Array(N * N * 4), { hash2 } = F.noise;
      const tn = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const h = (a, b) => hash2(((a % p) + p) % p, ((b % p) + p) % p + p * 31); const A = h(xi, yi), B = h(xi + 1, yi), C = h(xi, yi + 1), D = h(xi + 1, yi + 1); return A + (B - A) * u + (C - A) * v + (A - B - C + D) * u * v; };
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4; const f = [8, 16, 32, 64];
        for (let c = 0; c < 4; c++) { const p = f[c], s = tn(x / N * p, y / N * p, p) * .65 + tn(x / N * p * 2, y / N * p * 2, p * 2) * .35; d[k + c] = s * 255; } }
      tex(3, N, N, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, d, gl.LINEAR, gl.REPEAT, true);
    }
    { const cv = F.paintAtlas(); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    {
      const ext = gl.getExtension('EXT_texture_filter_anisotropic'), anQ = /[?&]an=(\d+)/.exec(location.search), an = ext ? Math.min(anQ ? +anQ[1] : 8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;
      const bk = F.bakeBark(); tex(6, bk.n, bk.n, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bk.d, gl.LINEAR, gl.REPEAT, true); if (an) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, an);
      const fl = F.paintFloor(); tex(7, fl.n, fl.n, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, fl.d, gl.LINEAR, gl.REPEAT, true); if (an) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, an);
      gl.activeTexture(gl.TEXTURE3); if (an) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(an, 4)); }
    const NEAR = land.NEAR, nearD = new Uint8Array(NEAR * NEAR * 4), tNear = tex(8, NEAR, NEAR, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, nearD, gl.LINEAR, gl.CLAMP_TO_EDGE, false);
    const nearC = [1e9, 1e9]; info0.nearMs = 0;
    const syncNear = (x, z) => { if (Math.abs(x - nearC[0]) < 14 && Math.abs(z - nearC[1]) < 14) return; const t = performance.now();
      nearC[0] = Math.round(x / 8) * 8; nearC[1] = Math.round(z / 8) * 8; land.nearMap(nearC[0], nearC[1], nearD);
      gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, tNear); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NEAR, NEAR, gl.RGBA, gl.UNSIGNED_BYTE, nearD); info0.nearMs = performance.now() - t; };
    function meshVAO(b) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.v), gl.STATIC_DRAW);
      const st = 40; [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 2, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, o); });
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      const idx = new Uint32Array(b.io.length + b.ic.length); idx.set(b.io); idx.set(b.ic, b.io.length); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      const inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      [[4, 0], [5, 16], [6, 32]].forEach(([l, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, o); gl.vertexAttribDivisor(l, 1); });
      gl.bindVertexArray(null);
      return { vao, inst, no: b.io.length, nc: b.ic.length, data: new Float32Array(32 * 12), cnt: 0, cap: 0 };
    }
    const SM = meshes.struct, bvao = gl.createVertexArray();
    { const v = SM.v, ix = SM.i; for (const c of SM.chunks) { if (c.name !== 'far cliff') continue; const top = new Map(), e = c.start + c.count;
        for (let k = c.start; k < e; k++) { const o = ix[k] * 10; if (v[o + 8] !== 11 || v[o + 9] !== 2) continue; const t = top.get(v[o + 6]); if (t === undefined || v[o + 1] > t) top.set(v[o + 6], v[o + 1]); }
        if (top.size) for (let k = c.start; k < e; k++) { const o = ix[k] * 10; if (v[o + 8] === 11 && v[o + 9] === 2) v[o + 9] = 2.02 + .0038 * Math.min(120, top.get(v[o + 6]) - v[o + 1]); } c.crest = c.crest || top.size > 0; } }
    { gl.bindVertexArray(bvao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, SM.v, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 2, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, SM.i, gl.STATIC_DRAW); gl.bindVertexArray(null); }
    const pvao = gl.createVertexArray(), pbuf = gl.createBuffer();
    { gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, 64 * 32, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.bindVertexArray(null); }
    const kvao = gl.createVertexArray(), kbuf = gl.createBuffer(), KB = new Float32Array(32 * 8);
    { gl.bindVertexArray(kvao); gl.bindBuffer(gl.ARRAY_BUFFER, kbuf); gl.bufferData(gl.ARRAY_BUFFER, 32 * 32, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.bindVertexArray(null); }
    const RDS = F.roads;
    const TB = meshes.trees.map(l => l.map(meshVAO));
    const CB = meshes.clutter.map(meshVAO);
    const meshTris = meshes.trees.map(l => l.map(b => (b.io.length + b.ic.length) / 3));
    const ZM9 = new Float32Array(9), ZM3 = new Float32Array(3); const GN = 144, gv = new Float32Array(GN * GN * 2), gi = new Uint32Array((GN - 1) * (GN - 1) * 6);
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { gv[(j * GN + i) * 2] = i / (GN - 1) * 2 - 1; gv[(j * GN + i) * 2 + 1] = j / (GN - 1) * 2 - 1; }
    { let k = 0; for (let j = 0; j < GN - 1; j++) for (let i = 0; i < GN - 1; i++) { const a = j * GN + i; gi[k++] = a; gi[k++] = a + GN; gi[k++] = a + 1; gi[k++] = a + 1; gi[k++] = a + GN; gi[k++] = a + GN + 1; } }
    const gvao = gl.createVertexArray(); gl.bindVertexArray(gvao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, gv, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gi, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const svao = gl.createVertexArray();
    const push = (B, a, b, c, d, e, f, g, h, lx, lz, th) => {
      if (B.cnt * 12 + 12 > B.data.length) { const n = new Float32Array(B.data.length * 2); n.set(B.data); B.data = n; }
      const o = B.cnt * 12, D = B.data; D[o] = a; D[o + 1] = b; D[o + 2] = c; D[o + 3] = d; D[o + 4] = e; D[o + 5] = f; D[o + 6] = g; D[o + 7] = h; D[o + 8] = lx || 0; D[o + 9] = lz || 0; D[o + 10] = th || 1; D[o + 11] = 0; B.cnt++;
    };
    const TT = F.TREE_TYPES;
    const CL_S = [[.6, .9], [.7, .7], [.6, .9], [1, .2], [.7, .6], [.4, 1.1], [.6, .5], [.75, .45], [.6, 1.0], [.5, 1.25], [.5, 1.25], [.25, 3.2], [.25, 3.2]];
    const CL_R = [42, 36, 34, 60, 60, 80, 46, 90, 50, 17, 17, 75, 75], CL_K = [5, 5, 0, 0, 0, 4, 2, 0, 3, 5, 2, 6, 6], NCL = 13;
    const info = { nearMs: 0, calls: 0, tris: 0, trees: 0, clutter: 0, ms: 0, lod: [0, 0, 0], samples, renderer: '' };
    { const e = gl.getExtension('WEBGL_debug_renderer_info'); info.renderer = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); }
    const LTN = 1024, LTM = 104, LT_MAX = 8192, progL = LTG ? compile(gl, LT_VS, LT_FS) : null, progA = LTG ? compile(gl, PUFF_VS, PUFF_FS) : null;
    const fbLt = LTG ? gl.createFramebuffer() : null, ltHalf = LTG && !/[?&]ltbytes=1/.test(location.search)   && !!(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'));
    const mkLt = fmt => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 6, fmt, LTN, LTN);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbLt); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, ok }; };
    let ltT = !LTG ? { t: null, ok: false } : ltHalf ? mkLt(gl.RG16F) : null, ltBytes = LTG && (!ltT || !ltT.ok); if (ltBytes) { if (ltT) gl.deleteTexture(ltT.t); ltT = mkLt(gl.RG8); }
    const tLt = ltT.t, ltOK = ltT.ok, LT_ENC = ltBytes ? [1 / 96, 26, .12, .022] : [1, 26, .12, .022],   LT_DEC = ltBytes ? [96, 26] : [1, 26]; info.ltFmt = !LTG ? 'off' : ltBytes ? 'RG8' : 'RG16F';
    const qbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qbuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const instVAO = (vao, buf, bytes) => { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, qbuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW);
      [[1, 4, 0], [2, 4, 16], [3, 1, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, o); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); };
    const lvao = gl.createVertexArray(), lbuf = gl.createBuffer(), LB = new Float32Array(LT_MAX * 9); instVAO(lvao, lbuf, LB.byteLength);
    const avao = gl.createVertexArray(), abuf = gl.createBuffer(), AB = new Float32Array(64 * 9); instVAO(avao, abuf, AB.byteLength);
    const PD = new Float32Array(64), PIX = new Uint8Array(64), PAMB = [0, 0, 0], PFC = [0, 0, 0], PTK = [1, .93, .8], PALN = [.5, .4, .27], PALW = [1, 1, 1], PT0 = [2.2, 8], ZW = [0, 0, 0];
    let ltBuilt = -1, ltRef = [0, 0, 0]; info.ltMs = 0; info.ltN = 0;
    function buildLt(lt, eye, gy) {
      const t0 = performance.now(), d = lt.d, ux = -d[0] / d[1], uz = -d[2] / d[1];
      const cx = eye[0], cz = eye[2], half = LTM / 2 + 4, { CELL, NC } = land, enc = h => Math.max(-24, Math.min(62, h)), crown = lt.crown || 0; let n = 0;
      const put = (x0, z0, x1, z1, w0, w1, h0, h1, c) => { if (n >= LT_MAX || Math.max(x0, x1) < -half || Math.min(x0, x1) > half || Math.max(z0, z1) < -half || Math.min(z0, z1) > half) return;
        const o = n * 9; LB[o] = x0; LB[o + 1] = z0; LB[o + 2] = x1; LB[o + 3] = z1; LB[o + 4] = w0; LB[o + 5] = w1; LB[o + 6] = enc(h0); LB[o + 7] = enc(h1); LB[o + 8] = c; n++; };
      const seg = (x, z, b, lx, lz, h0, h1, w0, w1, c) => put(x + ux * b + (ux + lx) * h0, z + uz * b + (uz + lz) * h0, x + ux * b + (ux + lx) * h1, z + uz * b + (uz + lz) * h1, w0, w1, b + h0, b + h1, c);
      const tree = (t, fy) => { const tt = TT[t[5]], s = t[4], H = tt.H * s, x = t[0] - cx, z = t[2] - cz, b = fy - gy, lx = t[6] || 0, lz = t[7] || 0, rad = (tt.H * .0075 + .05) * s * (t[8] || 1);
        if (tt.k === 'young') { seg(x, z, b, lx, lz, 0, H, .3 * H, .03, .92); return; }
        if (tt.cb) { seg(x, z, b, lx, lz, 0, H, tt.crownR * s, .06, .9); return; }
        seg(x, z, b, lx, lz, 0, H * (tt.k === 'snag' ? .92 : .97), rad * 1.1, rad * .28, 1);
        if (tt.crownR > 0 && crown > 0) { const cb = H * (tt.k === 'pine' ? (tt.cyl ? .42 : .72) : .64), cr = tt.crownR * s * .9, c = tt.crownOp * crown;
          seg(x, z, b, lx, lz, cb - .05 * H, cb + .12 * H, rad, cr, c); seg(x, z, b, lx, lz, cb + .12 * H, H, cr, .12, c); } };
      const c0x = Math.max(0, Math.floor((cx - 84) / CELL)), c1x = Math.min(NC - 1, Math.floor((cx + 84) / CELL)), c0z = Math.max(0, Math.floor((cz - 84) / CELL)), c1z = Math.min(NC - 1, Math.floor((cz + 84) / CELL));
      for (let j = c0z; j <= c1z; j++) for (let i = c0x; i <= c1x; i++) { const c = land.cell(i, j); for (const t of c.trees) tree(t, land.Hw(t[0], t[2]) - .15); if (c.lt) for (const t of c.lt) tree(t, t[1]); }
      if (lt.cast) { const q = lt.cast; seg(q[0] - cx, q[2] - cz, q[1] - gy, 0, 0, 0, q[3], q[4], q[4] * .8, 1); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbLt); gl.viewport(0, 0, LTN, LTN); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (n) { gl.useProgram(progL.p); gl.uniform1f(progL.U.uInv, 2 / LTM); gl.uniform4fv(progL.U.uEnc, LT_ENC); gl.bindVertexArray(lvao); gl.bindBuffer(gl.ARRAY_BUFFER, lbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, LB.subarray(0, n * 9));
        gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.bindVertexArray(null); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D, tLt); gl.generateMipmap(gl.TEXTURE_2D);
      ltRef = [cx, cz, gy]; info.ltN = n; info.ltMs = performance.now() - t0;
    }
    const EG = { ok: true, inv: [gl.COLOR_ATTACHMENT0], w: 0, h: 0, tF: null, tH: null, tQ: null, tQ2: null, fb: null, down: null, blur: null, comp: null, vRing: null, nRing: 0, vQuad: null };
    info.edge = 0; info.edgeErr = '';
    function edgeMake(W, Hh) {
      if (!EG.fb) { EG.down = compile(gl, EDGE_VS, EDGE_DOWN_FS); EG.blur = compile(gl, EDGE_VS, EDGE_BLUR_FS); EG.comp = compile(gl, EDGE_VS, EDGE_FS); EG.fb = gl.createFramebuffer();
        const vao = d => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return v; };
        EG.vQuad = vao([-1, -1, 0, 3, -1, 0, -1, 3, 0]); const d = [], N = 64; for (let i = 0; i <= N; i++) { const a = i / N * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a); d.push(x, y, 0, x, y, 1); } EG.vRing = vao(d); EG.nRing = d.length / 3; }
      for (const k of ['tF', 'tH', 'tQ', 'tQ2']) if (EG[k]) gl.deleteTexture(EG[k]);
      const mk = (fmt, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); return t; };
      gl.activeTexture(gl.TEXTURE11); EG.w = W; EG.h = Hh; EG.hw = Math.max(1, W + 1 >> 1); EG.hh = Math.max(1, Hh + 1 >> 1); EG.qw = Math.max(1, W + 3 >> 2); EG.qh = Math.max(1, Hh + 3 >> 2);
      EG.tH = mk(gl.RGBA8, EG.hw, EG.hh); EG.tQ = mk(gl.RGBA8, EG.qw, EG.qh); EG.tQ2 = mk(gl.RGBA8, EG.qw, EG.qh);
      for (let i = 0; i < 8 && gl.getError(); i++);
      let e = 0; for (const f of [gl.RGB8, gl.RGBA8]) { EG.tF = mk(f, W, Hh); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, Hh); e = gl.getError(); if (!e) break; gl.deleteTexture(EG.tF); EG.tF = null; }
      if (e) { EG.ok = false; info.edgeErr = 'copy refused: ' + e; } }
    function edgeDraw(k, W, Hh, st) {
      if (!EG.ok || gl.isContextLost()) return 0; const unit = gl.getParameter(gl.ACTIVE_TEXTURE);
      if (EG.w !== W || EG.h !== Hh) { try { edgeMake(W, Hh); } catch (err) { EG.ok = false; info.edgeErr = String(err && err.message || err).slice(0, 200); } if (!EG.ok) { gl.bindVertexArray(null); gl.activeTexture(unit); return 0; } }
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, EG.tF); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, Hh);
      const r0 = Math.max(.05, Math.min(.98, st.edgeIn === undefined ? EDGE.in : st.edgeIn)), r1 = Math.max(r0 + .08, r0 + .92 * (1 - r0)), mx = Math.max(0, Math.min(2, st.edgeMax === undefined ? EDGE.max : st.edgeMax)), by = EDGE.blur * mx, bx = by * Hh / W;
      const pass = (P, src, dst, w, h, tx, ty, rim) => { gl.bindTexture(gl.TEXTURE_2D, src); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dst, 0); gl.invalidateFramebuffer(gl.FRAMEBUFFER, EG.inv); gl.viewport(0, 0, w, h); gl.useProgram(P.p); gl.uniform1i(P.U.uS, 11); gl.uniform2f(P.U.uT, tx, ty); if (rim) { gl.uniform2f(P.U.uR, rim, EDGE.ky); gl.drawArrays(gl.TRIANGLE_STRIP, 0, EG.nRing); } else { gl.uniform2f(P.U.uR, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
      gl.bindFramebuffer(gl.FRAMEBUFFER, EG.fb); gl.bindVertexArray(EG.vRing); pass(EG.down, EG.tF, EG.tH, EG.hw, EG.hh, .8 / W, .8 / Hh, Math.max(.02, r0 - .06 - .05 * mx));
      gl.bindVertexArray(EG.vQuad); pass(EG.down, EG.tH, EG.tQ, EG.qw, EG.qh, 1 / EG.hw, 1 / EG.hh); if (mx > 0) { pass(EG.blur, EG.tQ, EG.tQ2, EG.qw, EG.qh, bx, by); pass(EG.blur, EG.tQ2, EG.tQ, EG.qw, EG.qh, bx, by); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh);
      gl.bindTexture(gl.TEXTURE_2D, EG.tH); gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, EG.tQ); const U = EG.comp.U; gl.useProgram(EG.comp.p); gl.uniform1i(U.uHalf, 11); gl.uniform1i(U.uQuart, 12); gl.uniform2f(U.uR, r0, EDGE.ky); gl.uniform4f(U.uE, r0, r1, EDGE.ky, k); gl.uniform2f(U.uQ, st.seed || 0, Math.min(1, mx * 2));
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.bindVertexArray(EG.vRing); gl.drawArrays(gl.TRIANGLE_STRIP, 0, EG.nRing);
      gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.activeTexture(unit); return mx > 0 ? 5 : 3; }
    const openAt = (x, z) => { const w = land.win, ix = Math.max(0, Math.min(land.WIN - 1, x - w.x0 | 0)), iz = Math.max(0, Math.min(land.WIN - 1, z - w.z0 | 0)); return w.map[(iz * land.WIN + ix) * 4 + 3] / 255; };
    const HZ = [-1, 0, 0];
    function frame(st) {
      const t0 = performance.now();
      const W = canvas.width, Hh = canvas.height, md = st.day ? F.MOODS.day : F.nightMood();
      const oldLook = !!(F.dbg && F.dbg.oldLook);
      const fk = st.fieldK;
      const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
      const camTun = RDS.tunDepth(st.eye[0], st.eye[1], st.eye[2]), tcq = camTun > 0 ? RDS.frameOf(st.eye[0], st.eye[2]).slice() : null;
      const lmk = RDS.lmk(st.eye[0], st.eye[2]) ? 1 : 0;
      const brK = RDS.bridgeK(st.eye[0], st.eye[2]), fogD = (st.fogK || 1) * (md.dForest + (md.dField - md.dForest) * fk) * (1 + .9 * brK) * (1 + .4 * F.noise.smooth(130, 30, fk > .5 || F.edge.inner(st.eye[0], st.eye[2], 270) ? 1e9 : F.edge.cliffD(st.eye[0], st.eye[2])));
      const fw = [Math.cos(st.pitch) * Math.sin(st.yaw), Math.sin(st.pitch), Math.cos(st.pitch) * Math.cos(st.yaw)];
      const eye = st.eye;
      const P = M.persp(st.fov * Math.PI / 180, W / Hh, .1, 900), V = M.look(eye, fw, st.roll), VP = M.mul(P, V);
      const HE = st.hell || null, cullR = Math.min(360, 3.3 / (HE ? fogD / (st.fogK || 1) : fogD))  , edgeK = fk > .5 || F.edge.inner(eye[0], eye[2], 270) ? 0 : 1, edgeU = edgeK ? 1 : fk > .5 || F.edge.inner(eye[0], eye[2], 520) ? 0 : .25;
      const pl = []; for (let i = 0; i < 4; i++) { const s = i & 1 ? -1 : 1, r = i >> 1; const p = [VP[3] + s * VP[r], VP[7] + s * VP[4 + r], VP[11] + s * VP[8 + r], VP[15] + s * VP[12 + r]]; const l = Math.hypot(p[0], p[1], p[2]); pl.push(p.map(v => v / l)); }
      const vis = (x, y, z, r) => { for (const p of pl) if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r) return false; return true; };
      for (const l of TB) for (const b of l) b.cnt = 0; for (const b of CB) b.cnt = 0;
      syncWindow(); syncNear(st.nearAt ? st.nearAt[0] : eye[0], st.nearAt ? st.nearAt[1] : eye[2]);
      if (st.lt && ltOK && st.lt.id !== ltBuilt) { buildLt(st.lt, eye, st.ground0); ltBuilt = st.lt.id; }
      const { CELL, NC } = land;
      const cullE = edgeK && fk < .5 && Math.min(eye[0], eye[2]) < 200 ? Math.max(cullR, 160) : cullR;
      const c0x = Math.max(0, Math.floor((eye[0] - cullE) / CELL)), c1x = Math.min(NC - 1, Math.floor((eye[0] + cullE) / CELL));
      const c0z = Math.max(0, Math.floor((eye[2] - cullE) / CELL)), c1z = Math.min(NC - 1, Math.floor((eye[2] + cullE) / CELL));
      const order = [];
      for (let cz = c0z; cz <= c1z; cz++) for (let cx = c0x; cx <= c1x; cx++) {
        const mx = (cx + .5) * CELL, mz = (cz + .5) * CELL, d = Math.hypot(mx - eye[0], mz - eye[2]);
        const lim = cullE > cullR && Math.min(mx, mz) < 112 ? cullE : cullR; if (d > lim + CELL * .71) continue;
        if (!vis(mx, eye[1], mz, CELL * .71 + 45)) continue;
        order.push([d, cz * NC + cx, lim]);
      }
      order.sort((a, b) => a[0] - b[0]);
      const lodK = Math.min(1, .6009 / Math.tan(st.fov * Math.PI / 360));
      const L0 = st.lod0 || 9.5 * lodK, L1 = st.lod1 || 30 * lodK;
      const skipDeep = fk > .9 && land.edgeDist(eye[0], eye[2]) < -25 && !(F.dbg && F.dbg.noCull);
      info.lod = [0, 0, 0]; let nT = 0, nC = 0;
      for (const [cd, ci, lim] of order) {
        const cell = land.cell(ci % NC, ci / NC | 0); let ti = ci * 97;
        for (const t of cell.trees) {
          ti++; const tt = TT[t[5]], h = tt.H * t[4];
          const d = Math.hypot(t[0] - eye[0], t[2] - eye[2]); if (d > lim) continue; const FE = st.fell ? st.fell.at(t) : null, K = HE ? HE.sink(t[0], t[2], h) : FE || HZ; if (K[0] >= h) continue;
          if (camTun > 3 && !RDS.tunSees(tcq[0], tcq[1], t[0], t[2])) continue;
          if (skipDeep && t[9] > 20 && (t[1] + h - eye[1]) * (d - t[9]) < (t[1] + 19 - eye[1]) * d) continue;
          if (!vis(t[0], t[1] + h * .5, t[2], FE ? h * 1.3 : h * .55 + 3)) continue;
          const lod = d < L0 * (tt.k === 'young' ? 1.25 : 1) ? 0 : d < L1 ? 1 : 2;
          push(TB[t[5]][lod], t[0], land.Hw(t[0], t[2]) - .15 - Math.max(0, K[0]), t[2], t[3], t[4], (ti * .618 + t[0] * .013) % 1, tt.k === 'pine' ? 1 : 0, 0, t[6] + K[1], t[7] + K[2], t[8]); info.lod[lod]++; nT++;
        }
        if (cell.lt) for (const t of cell.lt) { const tt = TT[t[5]], h = tt.H * t[4], d = Math.hypot(t[0] - eye[0], t[2] - eye[2]); if (d > lim || !vis(t[0], t[1] + h * .5, t[2], h * .55 + 3)) continue;
          const lod = d < L0 && Math.abs(t[1] - eye[1]) < 10 ? 0 : d < L1 ? 1 : 2; push(TB[t[5]][lod], t[0], t[1], t[2], t[3], t[4], (t[0] * .013 + t[2] * .029) % 1, tt.k === 'pine' ? 1 : 0, 0, t[6], t[7], t[8]); info.lod[lod]++; nT++; }
        if (cd < 115 && camTun < 8) for (let ty = 0; ty < NCL; ty++) {
          const a = cell.cl[ty], R = CL_R[ty] * (ty === 6 ? (fk > .5 ? 2 : .78) : 1); if (cd > R + 23) continue;
          const B = CB[ty], s0 = CL_S[ty];
          let mul = cell.mul && cell.mul[ty];
          if (!mul) { cell.mul = cell.mul || []; mul = cell.mul[ty] = new Float32Array(a.length / 5).fill(1); if (ty < 2 || ty === 6) for (let i = 0; i < a.length; i += 5) { const e = cell.ed < 60 ? land.edgeDist(a[i], a[i + 2]) : 99; if (ty < 2 && e > -3.5 && e < 2) mul[i / 5] = 1.9; else if (ty === 6 && e < 0) mul[i / 5] = 1.3;
            else if (e > 2) { const rd = land.roadDist(a[i], a[i + 2]), cv = land.cover(a[i], a[i + 2], rd); mul[i / 5] = ((ty === 6 ? (rd < 2.8 ? .5 : .3) : .42) + (ty === 6 ? .65 : .85) * cv) * (ty === 6 ? .45 + 1.05 * a[i + 4] * a[i + 4] : 1); } } }
          for (let i = 0; i < a.length; i += 5) {
            const dx = a[i] - eye[0], dz = a[i + 2] - eye[2], d2 = dx * dx + dz * dz; if (d2 > R * R) continue;
            if (!vis(a[i], a[i + 1], a[i + 2], ty === 7 ? 21 : ty === 3 ? 8 : ty > 10 ? 5 : 2.5)) continue;
            const s = (s0[0] + s0[1] * a[i + 4]) * mul[i / 5];
            if (HE) { const q = HE.low(a[i], a[i + 2]); if (q >= 1) continue; if (q > 0) { if (ty === 3 || ty === 7) push(B, a[i], land.Hw(a[i], a[i + 2]), a[i + 2], a[i + 3], s, a[i + 4], 0, 1 + q * .9); else push(B, a[i], land.Hw(a[i], a[i + 2]) - q * s * 1.5, a[i + 2], a[i + 3], s * (1 - .4 * q), a[i + 4], CL_K[ty], 0); nC++; continue; } }
            if (ty === 3 || ty === 7) push(B, a[i], land.Hw(a[i], a[i + 2]), a[i + 2], a[i + 3], s, a[i + 4], 0, 1);
            else push(B, a[i], land.Hw(a[i], a[i + 2]), a[i + 2], a[i + 3], s, a[i + 4], CL_K[ty], 0); nC++;
          }
        }
      }
      info.trees = nT; info.clutter = nC;
      gl.viewport(0, 0, W, Hh); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      let calls = 0, tris = 0;
      const flashOn = st.flash ? 1 : 0;
      const adapt = st.adapt;
      const fr = [Math.cos(st.yaw), 0, -Math.sin(st.yaw)];
      const fpos = [eye[0] - fr[0] * .22, eye[1] - .28, eye[2] - fr[2] * .22];
      const fd = st.flashDir || fw;
      let camOpen = 0; { const w = land.win, ix = Math.max(0, Math.min(land.WIN - 1, eye[0] - w.x0 | 0)), iz = Math.max(0, Math.min(land.WIN - 1, eye[2] - w.z0 | 0)); camOpen = w.map[(iz * land.WIN + ix) * 4 + 3] / 255; }
      let fogC = mix(mix(md.fogForest, md.fogBridge, brK), md.fogField, fk);
      if (camTun > 0 && !oldLook) { const k = F.noise.smooth(0, 6, camTun), l = .2126 * fogC[0] + .7152 * fogC[1] + .0722 * fogC[2]; fogC = fogC.map(v => (v + (l - v) * md.tunFog[0] * k) * (1 - md.tunFog[1] * k)); }
      const setCommon = U => {
        const u3 = (n, v) => U[n] && gl.uniform3fv(U[n], v), u1 = (n, v) => U[n] && gl.uniform1f(U[n], v);
        u3('uCam', eye); u1('uTime', st.t); u3('uFogCol', fogC); u1('uBrK', brK); u1('uGrassK', md.grassK); u1('uFieldMoon', md.fieldMoon); { const cl = st.carL; U.uCarL && gl.uniform4f(U.uCarL, cl ? cl.p[0] : 0, cl ? cl.p[1] : 0, cl ? cl.p[2] : 0, cl ? cl.i : 0); cl && u3('uCarD', cl.d); { const b = cl && cl.low; U.uCarB && gl.uniform4f(U.uCarB, b ? b[0] : 0, b ? b[1] : 0, b ? b[2] : 1, b ? b[3] : 0); } } U['uCarP[0]'] && gl.uniform4fv(U['uCarP[0]'], RDS.carP); U['uCarQ[0]'] && gl.uniform4fv(U['uCarQ[0]'], RDS.carQ); u1('uCarLamp', st.carLampK === undefined ? 1 : st.carLampK); u1('uHeadK', st.headK === undefined ? 1 : st.headK); u1('uFogD', fogD);
        u3('uSkyAmb', mix(md.amb, md.ambField, fk)); u3('uMoonDir', st.moonDir); u3('uMoonCol', md.moon); u3('uShaftCol', md.shaft.map(v => v * (1 - fk) * (1 - brK)));
        U.uFlash && gl.uniform4f(U.uFlash, fpos[0], fpos[1], fpos[2], flashOn * (st.flashI || 1) * (camTun > 0 ? (oldLook ? 2.2 : md.tunTorch) : 1));   u3('uFlashDir', fd); u3('uFlashCol', md.flashCol);
        U.uTun && gl.uniform4fv(U.uTun, RDS.uniforms.tun); U.uTun2 && gl.uniform4fv(U.uTun2, RDS.uniforms.tun2); U.uBr && gl.uniform4fv(U.uBr, RDS.uniforms.br); U.uBr2 && gl.uniform4fv(U.uBr2, RDS.uniforms.br2);
        u1('uLmk', lmk); u1('uCamTun', camTun > 0 ? 1 : 0); u1('uWrap', md.wrap); u1('uMeadowDim', md.meadowDim);
        u1('uAdapt', adapt); u1('uCamOpen', camOpen); u1('uPool', md.pool); u1('uDim', md.dim); u1('uGAmb', md.gamb); U.uNear && gl.uniform1i(U.uNear, 8); U.uNearC && gl.uniform2f(U.uNearC, nearC[0], nearC[1]); U.uBark && gl.uniform1i(U.uBark, 6); U.uFloor && gl.uniform1i(U.uFloor, 7); U.uDet && gl.uniform1i(U.uDet, 14);
        U.uLand && gl.uniform1i(U.uLand, 2); U.uLand2 && gl.uniform1i(U.uLand2, 5); U.uHgtF && gl.uniform1i(U.uHgtF, 1); U.uWin && gl.uniform2f(U.uWin, land.win.x0, land.win.z0); U.uNoise && gl.uniform1i(U.uNoise, 3); U.uRes && gl.uniform2f(U.uRes, W, Hh); U.uSteps && gl.uniform1i(U.uSteps, fk > .995 ? 0 : st.steps === undefined ? 6 : st.steps);
        u1('uSat', md.sat + (fk * .25)); u3('uTint', md.tint.map((v, i) => v + (1 - v) * fk)); u1('uGround0', st.ground0); u1('uSeed', st.seed || 0); u1('uVig', st.vig === undefined ? .55 : st.vig);
        u3('uZenith', md.zen); u3('uHorizon', md.hor); u1('uFieldK', fk); u1('uBeamFog', camTun > 0 ? .005 : .012); u1('uEdge', edgeU);
        { const L = st.lt, k = L ? L.k : 0; U.uLt && gl.uniform4f(U.uLt, L ? L.d[0] : 0, L ? L.d[1] : 1, L ? L.d[2] : 0, k); u1('uSee', k > 0 ? L.see : 1); U.uLtSh && gl.uniform1i(U.uLtSh, 10);
          if (k > 0) { u3('uLtCol', L.col); u3('uLtFog', L.fog); U.uLtP && gl.uniform4f(U.uLtP, ltRef[0], ltRef[1], 1 / LTM, ltRef[2]); U.uLtQ && gl.uniform2f(U.uLtQ, L.d[0] / L.d[1], L.d[2] / L.d[1]); U.uLtE && gl.uniform2f(U.uLtE, LT_DEC[0], LT_DEC[1]); } }
        if (U.uMz) { const z = st.mz; gl.uniform4f(U.uMz, z ? z.p[0] : 0, z ? z.p[1] : 0, z ? z.p[2] : 0, z ? z.k : 0); z && u3('uMzC', z.c); U.uMzS && gl.uniform1i(U.uMzS, 22); }
        if (ENDG) { U.uHell && gl.uniform4f(U.uHell, HE ? HE.k : 0, HE ? HE.open : 0, HE ? HE.glow : 0, st.dawn || 0); if (st.dawn && U.uHellO) gl.uniform4f(U.uHellO, st.sun[0], st.sun[1], st.sun[2], 0); if (HE) { U.uHellO && gl.uniform4f(U.uHellO, HE.o[0], HE.o[1], HE.o[2], 0); U.uHellU && gl.uniform2f(U.uHellU, HE.u[0], HE.u[1]); } U.uHellT && gl.uniform1i(U.uHellT, 23); }
      };
      gl.disable(gl.CULL_FACE);
      const glassQ = [], crestQ = [];
      if (!(F.dbg && F.dbg.noStruct)) { let first = true; const farS = camTun > 0 ? 260 : cullR; let run0 = -1, run1 = -1;
        const flush = () => { if (run0 < 0) return; gl.drawElements(gl.TRIANGLES, run1 - run0, gl.UNSIGNED_INT, run0 * 4); calls++; tris += (run1 - run0) / 3; run0 = -1; };
        for (const c of SM.chunks) { if (c.mv) continue; const d = Math.hypot(c.c[0] - eye[0], c.c[2] - eye[2]) - c.r; if (c.edge ? (fk > .9 || d > (edgeK ? Math.max(farS, c.far) : farS)) : d > farS) continue;   if (!vis(c.c[0], c.c[1], c.c[2], c.r)) continue;
          if (first) { first = false; gl.useProgram(progB.p); setCommon(progB.U); gl.uniformMatrix4fv(progB.U.uVP, false, VP); const pls = st.pl || [];
            for (let i = 0; i < 2; i++) { const L = pls[i]; gl.uniform4f(progB.U['uPL' + i], L ? L.p[0] : 0, L ? L.p[1] : -999, L ? L.p[2] : 0, 0); gl.uniform3f(progB.U['uPC' + i], L ? L.c[0] : 0, L ? L.c[1] : 0, L ? L.c[2] : 0); }
            gl.bindVertexArray(bvao); }
          if (c.glass) { glassQ.push(c); continue; }
          if (c.crest && !oldLook) { crestQ.push(c); continue; }
          if (run1 === c.start) run1 = c.start + c.count; else { flush(); run0 = c.start; run1 = c.start + c.count; } }
        flush();
        if (crestQ.length) { gl.useProgram(progBC.p); setCommon(progBC.U); gl.uniformMatrix4fv(progBC.U.uVP, false, VP); const pls = st.pl || [];
          for (let i = 0; i < 2; i++) { const L = pls[i]; gl.uniform4f(progBC.U['uPL' + i], L ? L.p[0] : 0, L ? L.p[1] : -999, L ? L.p[2] : 0, 0); gl.uniform3f(progBC.U['uPC' + i], L ? L.c[0] : 0, L ? L.c[1] : 0, L ? L.c[2] : 0); }
          for (const c of crestQ) { gl.drawElements(gl.TRIANGLES, c.count, gl.UNSIGNED_INT, c.start * 4); calls++; tris += c.count / 3; } } }
      if (F.dynDraw) { const dl = F.dynDraw(st);
        if (dl && dl.length) { gl.useProgram(progB.p); setCommon(progB.U); gl.uniformMatrix4fv(progB.U.uVP, false, VP); const pls = st.pl || [];
          for (let i = 0; i < 2; i++) { const L = pls[i]; gl.uniform4f(progB.U['uPL' + i], L ? L.p[0] : 0, L ? L.p[1] : -999, L ? L.p[2] : 0, 0); gl.uniform3f(progB.U['uPC' + i], L ? L.c[0] : 0, L ? L.c[1] : 0, L ? L.c[2] : 0); }
          { const q = st.sc; progB.U.uSc && gl.uniform4f(progB.U.uSc, q ? q.d[0] : 0, q ? q.d[1] : 1, q ? q.d[2] : 0, q ? q.k : 0); if (q && progB.U.uScC) gl.uniform4f(progB.U.uScC, q.c[0], q.c[1], q.c[2], q.fog); }
          for (const d of dl) { if (d.moon) continue; gl.bindVertexArray(d.vao); gl.drawElements(gl.TRIANGLES, d.count, d.type, 0); calls++; tris += d.count / 3; }
          for (const d of dl) if (d.moon) { const w = d.moon, B = moonProg(), q = st.sc, h = w.h || [0, -999, 0, 1], b = w.b || [st.ground0, -999, 0, 0], f = w.f || [0, 1, 0, 0]; gl.useProgram(B.p); setCommon(B.U); gl.uniformMatrix4fv(B.U.uVP, false, VP);
            for (let i = 0; i < 2; i++) { const L = pls[i]; gl.uniform4f(B.U['uPL' + i], L ? L.p[0] : 0, L ? L.p[1] : -999, L ? L.p[2] : 0, 0); gl.uniform3f(B.U['uPC' + i], L ? L.c[0] : 0, L ? L.c[1] : 0, L ? L.c[2] : 0); }
            gl.uniform4f(B.U.uSc, q ? q.d[0] : 0, q ? q.d[1] : 1, q ? q.d[2] : 0, q ? q.k : 0); if (q) gl.uniform4f(B.U.uScC, q.c[0], q.c[1], q.c[2], q.fog); gl.uniform4f(B.U.uMn, w.d[0], w.d[1], w.d[2], w.k); gl.uniform4f(B.U.uMnC, w.c[0], w.c[1], w.c[2], w.fog || 1); gl.uniform4f(B.U.uMnR, w.rim, w.wet, w.eye, w.dull);
            gl.uniform4f(B.U.uMnH, h[0], h[1], h[2], h[3]); gl.uniform4f(B.U.uMnB, b[0], b[1], b[2], b[3] || 0); gl.uniform4f(B.U.uMnF, f[0], f[1], f[2], f[3]); gl.uniform1f(B.U.uMnD, w.day || 0); gl.uniform1f(B.U.uMnK, w.cap || 0); if (w.q) gl.uniform4fv(B.U['uMnQ[0]'], w.q);
            gl.bindVertexArray(d.vao); gl.drawElements(gl.TRIANGLES, d.count, d.type, 0); calls++; tris += d.count / 3; } } }
      const setM = (U, M) => { gl.uniformMatrix3fv(U.uMd, false, M ? M.d : ZM9); gl.uniform3fv(U.uMt, M ? M.t : ZM3); };
      if (F.movers) { let first = true; for (const m of F.movers) { if (!m.on || Math.hypot(m.c[0] - eye[0], m.c[2] - eye[2]) - m.r > cullR || (!m.always && !vis(m.c[0], m.c[1], m.c[2], m.r))) continue;
          if (first) { first = false; gl.useProgram(progB.p); setCommon(progB.U); gl.uniformMatrix4fv(progB.U.uVP, false, VP); progB.U.uSc && gl.uniform4f(progB.U.uSc, 0, 1, 0, 0); const pls = st.pl || []; for (let i = 0; i < 2; i++) { const L = pls[i]; gl.uniform4f(progB.U['uPL' + i], L ? L.p[0] : 0, L ? L.p[1] : -999, L ? L.p[2] : 0, 0); gl.uniform3f(progB.U['uPC' + i], L ? L.c[0] : 0, L ? L.c[1] : 0, L ? L.c[2] : 0); } }
          setM(progB.U, m.M); gl.uniform1f(progB.U.uFade, m.fade || 0); if (m.headK !== undefined) gl.uniform1f(progB.U.uHeadK, m.headK);
          if (m.vao) { gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0); calls++; tris += m.count / 3; }
          else { gl.bindVertexArray(bvao); for (const c of m.chunks) { if (c.glass) { glassQ.push({ start: c.start, count: c.count, M: m.M }); continue; } gl.drawElements(gl.TRIANGLES, c.count, gl.UNSIGNED_INT, c.start * 4); calls++; tris += c.count / 3; } }
          if (m.headK !== undefined) gl.uniform1f(progB.U.uHeadK, st.headK === undefined ? 1 : st.headK); }
        if (!first) { setM(progB.U, null); gl.uniform1f(progB.U.uFade, 0); } }
      gl.useProgram(progW.p); setCommon(progW.U);
      gl.uniformMatrix4fv(progW.U.uVP, false, VP); gl.uniform1i(progW.U.uHgtT, 1); gl.uniform2f(progW.U.uWinT, land.win.x0, land.win.z0);
      const wnd = st.wind || ZW; progW.U.uWind && gl.uniform4f(progW.U.uWind, wnd[0], wnd[1], wnd[2], 0);
      const all = [];
      for (let li = 0; li < 3; li++) TB.forEach(l => all.push(l[li])); CB.forEach(b => all.push(b));
      for (const b of all) if (b.cnt) { gl.bindBuffer(gl.ARRAY_BUFFER, b.inst); gl.bufferData(gl.ARRAY_BUFFER, b.data.subarray(0, b.cnt * 12), gl.STREAM_DRAW); }
      gl.disable(gl.CULL_FACE);
      const dbg = F.dbg || {};
      if (!dbg.noTrees) for (const b of all) if (b.cnt && b.no) { gl.bindVertexArray(b.vao); gl.drawElementsInstanced(gl.TRIANGLES, b.no, gl.UNSIGNED_INT, 0, b.cnt); calls++; tris += b.no / 3 * b.cnt; }
      const progG = Math.hypot(eye[0] - RDS.uniforms.tun[0], eye[2] - RDS.uniforms.tun[1]) < 450 ? progGH : edgeK || (edgeU > 0 && ((eye[0] > 5600 && eye[2] > 3400) || (eye[2] > 5600 && eye[0] > 3100))) ? progGE : progG0;
      gl.useProgram(progG.p); setCommon(progG.U);
      gl.uniformMatrix4fv(progG.U.uVP, false, VP); gl.uniform1i(progG.U.uHgt, 1); gl.uniform2f(progG.U.uWin, land.win.x0, land.win.z0);
      const snap = 4; gl.uniform2f(progG.U.uCenter, Math.round(eye[0] / snap) * snap, Math.round(eye[2] / snap) * snap); gl.uniform1f(progG.U.uGR, Math.max(120, cullR * 1.1, cullE > cullR ? 185 : 0, HE ? 165 : 0));
      if (!dbg.noGround) { gl.bindVertexArray(gvao); gl.drawElements(gl.TRIANGLES, gi.length, gl.UNSIGNED_INT, 0); calls++; tris += gi.length / 3; }
      gl.useProgram(progC.p); setCommon(progC.U); gl.uniformMatrix4fv(progC.U.uVP, false, VP); gl.uniform1i(progC.U.uAtlas, 4); progC.U.uWind && gl.uniform4f(progC.U.uWind, wnd[0], wnd[1], wnd[2], 0); progC.U.uHgtT && gl.uniform1i(progC.U.uHgtT, 1); progC.U.uWinT && gl.uniform2f(progC.U.uWinT, land.win.x0, land.win.z0);
      const a2c = samples > 1 && st.a2c !== false; gl.uniform1i(progC.U.uA2C, a2c ? 1 : 0); if (a2c) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      if (!dbg.noCards) for (const b of all) if (b.cnt && b.nc) { gl.bindVertexArray(b.vao); gl.drawElementsInstanced(gl.TRIANGLES, b.nc, gl.UNSIGNED_INT, b.no * 4, b.cnt); calls++; tris += b.nc / 3 * b.cnt; }
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.useProgram(progS.p); setCommon(progS.U); gl.uniformMatrix4fv(progS.U.uIVP, false, M.inv(VP)); gl.depthMask(false);
      if (!dbg.noSky) { gl.bindVertexArray(svao); gl.drawArrays(gl.TRIANGLES, 0, 3); calls++; tris++; }
      if (glassQ.length) {
        gl.useProgram(progB.p); gl.bindVertexArray(bvao); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        for (const c of glassQ) { setM(progB.U, c.M); gl.drawElements(gl.TRIANGLES, c.count, gl.UNSIGNED_INT, c.start * 4); calls++; tris += c.count / 3; } setM(progB.U, null);
        gl.disable(gl.BLEND); }
      if (st.nsp) {
        gl.useProgram(progP.p); gl.uniformMatrix4fv(progP.U.uVP, false, VP); gl.uniform1f(progP.U.uH, Hh / (2 * Math.tan(st.fov * Math.PI / 360)));
        gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, st.sparks.subarray(0, st.nsp * 8));
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, st.nsp); gl.disable(gl.BLEND); calls++; tris += st.nsp; }
      if (st.nsm) {
        const sm = st.smk, n = st.nsm, amb = mix(md.amb, md.ambField, fk), fc = mix(mix(md.fogForest, md.fogBridge, brK), md.fogField, fk).map(v => Math.pow(v, 1 / 2.2)), ord = [], cl = st.carL, hk = st.headK === undefined ? 1 : st.headK, fe = flashOn ? 1 : 0;
        for (let i = 0; i < n; i++) { const o = i * 5, dx = sm[o] - eye[0], dy = sm[o + 1] - eye[1], dz = sm[o + 2] - eye[2]; ord.push([dx * dx + dy * dy + dz * dz, i]); } ord.sort((a, b) => b[0] - a[0]);
        for (let j = 0; j < n; j++) { const i = ord[j][1], o = i * 5, D = Math.sqrt(ord[j][0]), q = j * 8, fa = 1 - Math.exp(-Math.pow(D * fogD, 1.6)); let lamp = 0, tor = 0;
          if (cl) { const lx = sm[o] - cl.p[0], ly = sm[o + 1] - cl.p[1], lz = sm[o + 2] - cl.p[2]; lamp = hk * 1.6 / (1 + (lx * lx + ly * ly + lz * lz) * .9); }
          if (fe) { const tx = sm[o] - fpos[0], ty = sm[o + 1] - fpos[1], tz = sm[o + 2] - fpos[2], td = Math.hypot(tx, ty, tz) || 1, ca = (tx * fd[0] + ty * fd[1] + tz * fd[2]) / td, t = Math.max(0, Math.min(1, (ca - .8) / .16)); tor = t * t * (3 - 2 * t) * .9 / (Math.pow(td, 1.6) * .3 + 1.5); }
          const wk = [1, .88, .66], tk = [1, .93, .8], A = .78, mg = oldLook ? 0 : (md.smoke || 0) * md.fieldMoon * adapt;
          for (let k = 0; k < 3; k++) { const lin = A * (amb[k] * (.8 + .2 * (sm[o + 1] - st.ground0 > 1 ? 1 : 0)) + md.moon[k] * mg + lamp * wk[k] + tor * tk[k]); KB[q + 4 + k] = Math.pow(Math.max(lin, 0), 1 / 2.2) * (1 - fa) + fc[k] * fa; }
          KB[q] = sm[o]; KB[q + 1] = sm[o + 1]; KB[q + 2] = sm[o + 2]; KB[q + 3] = sm[o + 3]; KB[q + 7] = sm[o + 4] * (1 - fa); if (st.smkC) { KB[q + 4] = st.smkC[i * 3]; KB[q + 5] = st.smkC[i * 3 + 1]; KB[q + 6] = st.smkC[i * 3 + 2]; KB[q + 7] = sm[o + 4]; }   }
        gl.useProgram(progK.p); gl.uniformMatrix4fv(progK.U.uVP, false, VP); gl.uniform1f(progK.U.uH, Hh / (2 * Math.tan(st.fov * Math.PI / 360)));
        gl.bindVertexArray(kvao); gl.bindBuffer(gl.ARRAY_BUFFER, kbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, KB.subarray(0, n * 8)); gl.depthMask(false);
        gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND); calls++; tris += n; }
      if (st.npf && progA) {
        const pf = st.puf, n = Math.min(st.npf, 64), L = st.lt && st.lt.k > 0 ? st.lt : null, mg = (md.smoke || 0) * md.fieldMoon, tw = flashOn * (st.flashI || 1) * (camTun > 0 ? md.tunTorch : 1), pt = st.pufT || PT0;
        for (let k = 0; k < 3; k++) { PAMB[k] = md.amb[k] + (md.ambField[k] - md.amb[k]) * fk; PFC[k] = Math.pow(fogC[k] * adapt + (L ? L.fog[k] * .45 : 0), 1 / 2.2); }
        for (let i = 0; i < n; i++) { const o = i * 6, dx = pf[o] - eye[0], dy = pf[o + 1] - eye[1], dz = pf[o + 2] - eye[2], d2 = dx * dx + dy * dy + dz * dz; let j = i; while (j > 0 && PD[j - 1] < d2) { PD[j] = PD[j - 1]; PIX[j] = PIX[j - 1]; j--; } PD[j] = d2; PIX[j] = i; }
        for (let j = 0; j < n; j++) { const o = PIX[j] * 6, D = Math.sqrt(PD[j]), q = j * 9, fa = 1 - Math.exp(-Math.pow(D * fogD, 1.6)), kind = pf[o + 5], T = openAt(pf[o], pf[o + 2]), al = kind === 2 ? PALN : PALW; let tor = 0;
          if (tw > 0) { const tx = pf[o] - fpos[0], ty = pf[o + 1] - fpos[1], tz = pf[o + 2] - fpos[2], td = Math.hypot(tx, ty, tz) || 1, ca = (tx * fd[0] + ty * fd[1] + tz * fd[2]) / td, a = Math.max(0, Math.min(1, (ca - .8) / .16)), b = Math.max(0, Math.min(1, (ca - .955) / .04));
            tor = (.35 * a * a * (3 - 2 * a) + .65 * b * b * (3 - 2 * b)) * (kind === 1 ? pt[1] : pt[0]) * tw / (Math.pow(td, 1.6) * .3 + 1.5); }
          for (let k = 0; k < 3; k++) { const lin = al[k] * (adapt * (PAMB[k] * .8 + md.moon[k] * mg * T * T + tor * PTK[k]) + (L ? L.fog[k] * .18 : 0)), own = Math.pow(Math.max(lin, 0), 1 / 2.2); AB[q + 4 + k] = (kind === 1 ? Math.max(own, PFC[k] * .92) : own) * (1 - fa) + PFC[k] * fa; }
          AB[q] = pf[o]; AB[q + 1] = pf[o + 1]; AB[q + 2] = pf[o + 2]; AB[q + 3] = pf[o + 3]; AB[q + 7] = pf[o + 4] * (1 - fa); AB[q + 8] = kind === 1 ? 2.4 : 1; }
        gl.useProgram(progA.p); gl.uniformMatrix4fv(progA.U.uVP, false, VP); gl.uniform3f(progA.U.uR, V[0], V[4], V[8]); gl.uniform3f(progA.U.uU, V[1], V[5], V[9]);
        gl.bindVertexArray(avao); gl.bindBuffer(gl.ARRAY_BUFFER, abuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, AB.subarray(0, n * 9)); gl.depthMask(false);
        gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND); calls++; tris += n * 2; }
      { const k = oldLook ? 0 : Math.min(1, st.edge || 0), n = k > .01 ? edgeDraw(k, W, Hh, st) : 0; info.edge = n ? k : 0; calls += n; tris += n ? 2 + 2 * (EG.nRing - 2) : 0; }
      gl.depthMask(true); gl.bindVertexArray(null);
      info.nearMs = info0.nearMs; info.calls = calls; info.tris = Math.round(tris); info.ms = performance.now() - t0;
      return info;
    }
    const ltRead = () => { if (!LTG) return null; const px = ltBytes ? new Uint8Array(LTN * LTN * 4) : new Float32Array(LTN * LTN * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, fbLt); gl.readPixels(0, 0, LTN, LTN, gl.RGBA, ltBytes ? gl.UNSIGNED_BYTE : gl.FLOAT, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const cov = new Float32Array(LTN * LTN), hgt = new Float32Array(LTN * LTN), k = ltBytes ? 1 / 255 : 1; for (let i = 0; i < LTN * LTN; i++) { const g = px[i * 4 + 1] * k; cov[i] = g; hgt[i] = g > 0 ? px[i * 4] * k / g * LT_DEC[0] - LT_DEC[1] : -99; }
      return { cov, hgt, n: LTN, m: LTM, ref: ltRef.slice(), ok: ltOK, fmt: info.ltFmt }; };
    return { gl, frame, info, meshTris, ltRead, EDGE   };
  };
})();
