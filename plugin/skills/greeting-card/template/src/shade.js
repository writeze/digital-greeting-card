// 影子的采样方式。three 默认让显卡直接比较深度（sampler2DShadow），个别浏览器这一步总是返回 0：整片地都算在影子里，画面上下断成两截。
// 开机先用 4×4 的小图试一次；不对就换成在着色器里自己比较，取样的位置和次数一样，样子也一样
import * as THREE from 'three';

function compareWorks(gl) {
  if (typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) return true;
  const made = [], sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\n' + s); gl.compileShader(o); made.push(() => gl.deleteShader(o)); return o; };
  let ok = true;
  try {
    const p = gl.createProgram(); made.push(() => gl.deleteProgram(p));
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'void main() { gl_Position = vec4(vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.), 0., 1.); }'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float; precision highp sampler2DShadow; uniform sampler2DShadow s; out vec4 c; void main() { c = vec4(texture(s, vec3(.5, .5, .4)), texture(s, vec3(.5, .5, .9)), 0., 1.); }'));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return true;
    const d = gl.createTexture(); made.push(() => gl.deleteTexture(d)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, d); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 4, 4);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); made.push(() => gl.deleteFramebuffer(f)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0);
    gl.disable(gl.SCISSOR_TEST); gl.depthMask(true); gl.clearDepth(0.7); gl.clear(gl.DEPTH_BUFFER_BIT);
    const t = gl.createTexture(); made.push(() => gl.deleteTexture(t)); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 4, 4);
    const g = gl.createFramebuffer(); made.push(() => gl.deleteFramebuffer(g)); gl.bindFramebuffer(gl.FRAMEBUFFER, g); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const va = gl.createVertexArray(); made.push(() => gl.deleteVertexArray(va)); gl.bindVertexArray(va); gl.viewport(0, 0, 4, 4); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.colorMask(true, true, true, true);
    gl.useProgram(p); gl.uniform1i(gl.getUniformLocation(p, 's'), 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const px = new Uint8Array(4); gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ok = px[3] === 0 || (px[0] > 200 && px[1] < 60);
  } catch { ok = true; } finally { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.useProgram(null); gl.clearDepth(1); for (const f of made) f(); }
  return ok;
}

// force：'hw' 用显卡比较，'soft' 用着色器比较，不写就自动
export function setupShadows(renderer, force) {
  renderer.shadowMap.enabled = true; const hw = force ? force === 'hw' : compareWorks(renderer.getContext()); renderer.resetState();
  renderer.shadowMap.type = hw ? THREE.PCFShadowMap : THREE.BasicShadowMap; if (hw) return true;
  const k = 'shadowmap_pars_fragment', s = THREE.ShaderChunk[k], i = s.lastIndexOf('float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;'), j = s.indexOf('return mix( 1.0, shadow, shadowIntensity );', i); if (i < 0 || j < 0) return false;
  THREE.ShaderChunk[k] = s.slice(0, i) + `float sum = 0.0, phi = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) * 6.2831853;
				for ( int i = 0; i < 5; i ++ ) {
					float r = sqrt( ( float( i ) + 0.5 ) / 5.0 ), a = float( i ) * 2.399963 + phi;
					vec2 t = shadowCoord.xy * shadowMapSize + vec2( cos( a ), sin( a ) ) * r * shadowRadius - 0.5, f = fract( t ), e = vec2( 1.0, 0.0 );
					t = floor( t ) + 0.5;
					vec4 d = vec4( textureLod( shadowMap, t / shadowMapSize, 0.0 ).r, textureLod( shadowMap, ( t + e.xy ) / shadowMapSize, 0.0 ).r, textureLod( shadowMap, ( t + e.yx ) / shadowMapSize, 0.0 ).r, textureLod( shadowMap, ( t + e.xx ) / shadowMapSize, 0.0 ).r );
					vec4 k = step( vec4( shadowCoord.z ), d );
					sum += mix( mix( k.x, k.y, f.x ), mix( k.z, k.w, f.x ), f.y );
				}
				shadow = sum * 0.2;
			}
			` + s.slice(j);
  return false;
}
