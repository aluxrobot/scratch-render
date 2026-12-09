import _i from "events";
import Pi from "hull.js";
import * as h from "twgl.js";
import { loadSvgString as vi, serializeSvgToString as wi } from "scratch-svg-renderer";
const P = {
  /**
   * The ID value to use for "no item" or when an object has been disposed.
   * @const {int}
   */
  ID_NONE: -1,
  /**
   * Optimize for fewer than this number of Drawables sharing the same Skin.
   * Going above this may cause middleware warnings or a performance penalty but should otherwise behave correctly.
   * @const {int}
   */
  SKIN_SHARE_SOFT_LIMIT: 301,
  /**
   * @enum {string}
   */
  Events: {
    /**
     * NativeSizeChanged event
     *
     * @event RenderWebGL#event:NativeSizeChanged
     * @type {object}
     * @property {Array<int>} newSize - the new size of the renderer
     */
    NativeSizeChanged: "NativeSizeChanged"
  }
};
let At;
const lt = (x, t) => t ^ (x ^ t) & x - t >> 31, Rt = (x, t) => x ^ (x ^ t) & x - t >> 31, q = ({ _width: x, _height: t, _colorData: e }, r, f) => r >= x || f >= t || r < 0 || f < 0 ? 0 : e[(f * x + r) * 4 + 3], et = [
  new Uint8ClampedArray(4),
  new Uint8ClampedArray(4),
  new Uint8ClampedArray(4),
  new Uint8ClampedArray(4)
], qt = ({ _width: x, _height: t, _colorData: e }, r, f, E) => {
  if (r = Rt(0, lt(r, x - 1)), f = Rt(0, lt(f, t - 1)), r >= x || f >= t || r < 0 || f < 0)
    return E.fill(0);
  const a = (f * x + r) * 4, u = e[a + 3] / 255;
  return E[0] = e[a] * u, E[1] = e[a + 1] * u, E[2] = e[a + 2] * u, E[3] = e[a + 3], E;
}, Xi = ({ _width: x, _height: t, _colorData: e }, r, f, E) => {
  r = Rt(0, lt(r, x - 1)), f = Rt(0, lt(f, t - 1));
  const a = (f * x + r) * 4;
  return E[0] = e[a], E[1] = e[a + 1], E[2] = e[a + 2], E[3] = e[a + 3], E;
};
class Xt {
  constructor() {
    this._width = 0, this._height = 0, this._colorData = null, this._getColor = qt, this.colorAtNearest = this.colorAtLinear = (t, e) => e.fill(0);
  }
  /**
   * Update this silhouette with the bitmapData for a skin.
   * @param {ImageData|HTMLCanvasElement|HTMLImageElement} bitmapData An image, canvas or other element that the skin
   * @param {boolean} isPremultiplied True if the source bitmap data comes premultiplied (e.g. from readPixels).
   * rendering can be queried from.
   */
  update(t, e = !1) {
    let r;
    if (t instanceof ImageData)
      r = t, this._width = t.width, this._height = t.height;
    else {
      const f = Xt._updateCanvas(), E = this._width = f.width = t.width, a = this._height = f.height = t.height, u = f.getContext("2d");
      if (!(E && a))
        return;
      u.clearRect(0, 0, E, a), u.drawImage(t, 0, 0, E, a), r = u.getImageData(0, 0, E, a);
    }
    e ? this._getColor = Xi : this._getColor = qt, this._colorData = r.data, delete this.colorAtNearest, delete this.colorAtLinear;
  }
  /**
   * Sample a color from the silhouette at a given local position using
   * "nearest neighbor"
   * @param {twgl.v3} vec [x,y] texture space (0-1)
   * @param {Uint8ClampedArray} dst The memory buffer to store the value in. (4 bytes)
   * @returns {Uint8ClampedArray} dst
   */
  colorAtNearest(t, e) {
    return this._getColor(
      this,
      Math.floor(t[0] * (this._width - 1)),
      Math.floor(t[1] * (this._height - 1)),
      e
    );
  }
  /**
   * Sample a color from the silhouette at a given local position using
   * "linear interpolation"
   * @param {twgl.v3} vec [x,y] texture space (0-1)
   * @param {Uint8ClampedArray} dst The memory buffer to store the value in. (4 bytes)
   * @returns {Uint8ClampedArray} dst
   */
  colorAtLinear(t, e) {
    const r = t[0] * (this._width - 1), f = t[1] * (this._height - 1), E = r % 1, a = f % 1, u = 1 - E, R = 1 - a, T = Math.floor(r), _ = Math.floor(f), L = this._getColor(this, T, _, et[0]), b = this._getColor(this, T + 1, _, et[1]), S = this._getColor(this, T, _ + 1, et[2]), A = this._getColor(this, T + 1, _ + 1, et[3]);
    return e[0] = L[0] * u * R + S[0] * u * a + b[0] * E * R + A[0] * E * a, e[1] = L[1] * u * R + S[1] * u * a + b[1] * E * R + A[1] * E * a, e[2] = L[2] * u * R + S[2] * u * a + b[2] * E * R + A[2] * E * a, e[3] = L[3] * u * R + S[3] * u * a + b[3] * E * R + A[3] * E * a, e;
  }
  /**
   * Test if texture coordinate touches the silhouette using nearest neighbor.
   * @param {twgl.v3} vec A texture coordinate.
   * @return {boolean} If the nearest pixel has an alpha value.
   */
  isTouchingNearest(t) {
    if (this._colorData)
      return q(
        this,
        Math.floor(t[0] * (this._width - 1)),
        Math.floor(t[1] * (this._height - 1))
      ) > 0;
  }
  /**
   * Test to see if any of the 4 pixels used in the linear interpolate touch
   * the silhouette.
   * @param {twgl.v3} vec A texture coordinate.
   * @return {boolean} Any of the pixels have some alpha.
   */
  isTouchingLinear(t) {
    if (!this._colorData) return;
    const e = Math.floor(t[0] * (this._width - 1)), r = Math.floor(t[1] * (this._height - 1));
    return q(this, e, r) > 0 || q(this, e + 1, r) > 0 || q(this, e, r + 1) > 0 || q(this, e + 1, r + 1) > 0;
  }
  /**
   * Get the canvas element reused by Silhouettes to update their data with.
   * @private
   * @return {CanvasElement} A canvas to draw bitmap data to.
   */
  static _updateCanvas() {
    return typeof At == "undefined" && (At = document.createElement("canvas")), At;
  }
}
class m extends _i {
  /**
   * Create a Skin, which stores and/or generates textures for use in rendering.
   * @param {int} id - The unique ID for this Skin.
   * @constructor
   */
  constructor(t) {
    super(), this._id = t, this._rotationCenter = h.v3.create(0, 0), this._texture = null, this._uniforms = {
      /**
       * The nominal (not necessarily current) size of the current skin.
       * @type {Array<number>}
       */
      u_skinSize: [0, 0],
      /**
       * The actual WebGL texture object for the skin.
       * @type {WebGLTexture}
       */
      u_skin: null
    }, this._silhouette = new Xt(), this.setMaxListeners(P.SKIN_SHARE_SOFT_LIMIT);
  }
  /**
   * Dispose of this object. Do not use it after calling this method.
   */
  dispose() {
    this._id = P.ID_NONE;
  }
  /**
   * @return {int} the unique ID for this Skin.
   */
  get id() {
    return this._id;
  }
  /**
   * @returns {Vec3} the origin, in object space, about which this Skin should rotate.
   */
  get rotationCenter() {
    return this._rotationCenter;
  }
  /**
   * @abstract
   * @return {Array<number>} the "native" size, in texels, of this skin.
   */
  get size() {
    return [0, 0];
  }
  /**
   * Should this skin's texture be filtered with nearest-neighbor or linear interpolation at the given scale?
   * @param {?Array<Number>} scale The screen-space X and Y scaling factors at which this skin's texture will be
   * displayed, as percentages (100 means 1 "native size" unit is 1 screen pixel; 200 means 2 screen pixels, etc).
   * @param {Drawable} drawable The drawable that this skin's texture will be applied to.
   * @return {boolean} True if this skin's texture, as returned by {@link getTexture}, should be filtered with
   * nearest-neighbor interpolation.
   */
  // eslint-disable-next-line no-unused-vars
  useNearest(t, e) {
    return !0;
  }
  /**
   * Get the center of the current bounding box
   * @return {Array<number>} the center of the current bounding box
   */
  calculateRotationCenter() {
    return [this.size[0] / 2, this.size[1] / 2];
  }
  /**
   * @abstract
   * @param {Array<number>} scale - The scaling factors to be used.
   * @return {WebGLTexture} The GL texture representation of this skin when drawing at the given size.
   */
  // eslint-disable-next-line no-unused-vars
  getTexture(t) {
    return this._emptyImageTexture;
  }
  /**
   * Get the bounds of the drawable for determining its fenced position.
   * @param {Array<number>} drawable - The Drawable instance this skin is using.
   * @param {?Rectangle} result - Optional destination for bounds calculation.
   * @return {!Rectangle} The drawable's bounds. For compatibility with Scratch 2, we always use getAABB.
   */
  getFenceBounds(t, e) {
    return t.getAABB(e);
  }
  /**
   * Update and returns the uniforms for this skin.
   * @param {Array<number>} scale - The scaling factors to be used.
   * @returns {object.<string, *>} the shader uniforms to be used when rendering with this Skin.
   */
  getUniforms(t) {
    return this._uniforms.u_skin = this.getTexture(t), this._uniforms.u_skinSize = this.size, this._uniforms;
  }
  /**
   * If the skin defers silhouette operations until the last possible minute,
   * this will be called before isTouching uses the silhouette.
   * @abstract
   */
  updateSilhouette() {
  }
  /**
   * Set this skin's texture to the given image.
   * @param {ImageData|HTMLCanvasElement} textureData - The canvas or image data to set the texture to.
   */
  _setTexture(t) {
    const e = this._renderer.gl;
    e.bindTexture(e.TEXTURE_2D, this._texture), e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), e.texImage2D(e.TEXTURE_2D, 0, e.RGBA, e.RGBA, e.UNSIGNED_BYTE, t), e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), this._silhouette.update(t);
  }
  /**
   * Set the contents of this skin to an empty skin.
   * @fires Skin.event:WasAltered
   */
  setEmptyImageData() {
    if (this._texture = null, !this._emptyImageData) {
      this._emptyImageData = new ImageData(1, 1);
      const t = this._renderer.gl, e = {
        auto: !0,
        wrap: t.CLAMP_TO_EDGE,
        src: this._emptyImageData
      };
      this._emptyImageTexture = h.createTexture(t, e);
    }
    this._rotationCenter[0] = 0, this._rotationCenter[1] = 0, this._silhouette.update(this._emptyImageData), this.emit(m.Events.WasAltered);
  }
  /**
   * Does this point touch an opaque or translucent point on this skin?
   * Nearest Neighbor version
   * The caller is responsible for ensuring this skin's silhouette is up-to-date.
   * @see updateSilhouette
   * @see Drawable.updateCPURenderAttributes
   * @param {twgl.v3} vec A texture coordinate.
   * @return {boolean} Did it touch?
   */
  isTouchingNearest(t) {
    return this._silhouette.isTouchingNearest(t);
  }
  /**
   * Does this point touch an opaque or translucent point on this skin?
   * Linear Interpolation version
   * The caller is responsible for ensuring this skin's silhouette is up-to-date.
   * @see updateSilhouette
   * @see Drawable.updateCPURenderAttributes
   * @param {twgl.v3} vec A texture coordinate.
   * @return {boolean} Did it touch?
   */
  isTouchingLinear(t) {
    return this._silhouette.isTouchingLinear(t);
  }
}
m.Events = {
  /**
   * Emitted when anything about the Skin has been altered, such as the appearance or rotation center.
   * @event Skin.event:WasAltered
   */
  WasAltered: "WasAltered"
};
class c extends m {
  /**
   * Create a new Bitmap Skin.
   * @extends Skin
   * @param {!int} id - The ID for this Skin.
   * @param {!RenderWebGL} renderer - The renderer which will use this skin.
   */
  constructor(t, e) {
    super(t), this._costumeResolution = 1, this._renderer = e, this._textureSize = [0, 0];
  }
  /**
   * Dispose of this object. Do not use it after calling this method.
   */
  dispose() {
    this._texture && (this._renderer.gl.deleteTexture(this._texture), this._texture = null), super.dispose();
  }
  /**
   * @return {Array<number>} the "native" size, in texels, of this skin.
   */
  get size() {
    return [this._textureSize[0] / this._costumeResolution, this._textureSize[1] / this._costumeResolution];
  }
  /**
   * @param {Array<number>} scale - The scaling factors to be used.
   * @return {WebGLTexture} The GL texture representation of this skin when drawing at the given scale.
   */
  // eslint-disable-next-line no-unused-vars
  getTexture(t) {
    return this._texture || super.getTexture();
  }
  /**
   * Set the contents of this skin to a snapshot of the provided bitmap data.
   * @param {ImageData|HTMLImageElement|HTMLCanvasElement|HTMLVideoElement} bitmapData - new contents for this skin.
   * @param {int} [costumeResolution=1] - The resolution to use for this bitmap.
   * @param {Array<number>} [rotationCenter] - Optional rotation center for the bitmap. If not supplied, it will be
   * calculated from the bounding box
   * @fires Skin.event:WasAltered
   */
  setBitmap(t, e, r) {
    if (!t.width || !t.height) {
      super.setEmptyImageData();
      return;
    }
    const f = this._renderer.gl;
    let E = t;
    if (t instanceof HTMLCanvasElement && (E = t.getContext("2d").getImageData(0, 0, t.width, t.height)), this._texture === null) {
      const a = {
        auto: !1,
        wrap: f.CLAMP_TO_EDGE
      };
      this._texture = h.createTexture(f, a);
    }
    this._setTexture(E), this._costumeResolution = e || 2, this._textureSize = c._getBitmapSize(t), typeof r == "undefined" && (r = this.calculateRotationCenter()), this._rotationCenter[0] = r[0], this._rotationCenter[1] = r[1], this.emit(m.Events.WasAltered);
  }
  /**
   * @param {ImageData|HTMLImageElement|HTMLCanvasElement|HTMLVideoElement} bitmapData - bitmap data to inspect.
   * @returns {Array<int>} the width and height of the bitmap data, in pixels.
   * @private
   */
  static _getBitmapSize(t) {
    return t instanceof HTMLImageElement ? [t.naturalWidth || t.width, t.naturalHeight || t.height] : t instanceof HTMLVideoElement ? [t.videoWidth || t.width, t.videoHeight || t.height] : [t.width, t.height];
  }
}
const Mi = `precision mediump float;

#ifdef DRAW_MODE_line
uniform vec2 u_stageSize;
uniform float u_lineThickness;
uniform float u_lineLength;
// The X and Y components of u_penPoints hold the first pen point. The Z and W components hold the difference between
// the second pen point and the first. This is done because calculating the difference in the shader leads to floating-
// point error when both points have large-ish coordinates.
uniform vec4 u_penPoints;

// Add this to divisors to prevent division by 0, which results in NaNs propagating through calculations.
// Smaller values can cause problems on some mobile devices.
const float epsilon = 1e-3;
#endif

#if !(defined(DRAW_MODE_line) || defined(DRAW_MODE_background))
uniform mat4 u_projectionMatrix;
uniform mat4 u_modelMatrix;
attribute vec2 a_texCoord;
#endif

attribute vec2 a_position;

varying vec2 v_texCoord;

void main() {
	#ifdef DRAW_MODE_line
	// Calculate a rotated ("tight") bounding box around the two pen points.
	// Yes, we're doing this 6 times (once per vertex), but on actual GPU hardware,
	// it's still faster than doing it in JS combined with the cost of uniformMatrix4fv.

	// Expand line bounds by sqrt(2) / 2 each side-- this ensures that all antialiased pixels
	// fall within the quad, even at a 45-degree diagonal
	vec2 position = a_position;
	float expandedRadius = (u_lineThickness * 0.5) + 1.4142135623730951;

	// The X coordinate increases along the length of the line. It's 0 at the center of the origin point
	// and is in pixel-space (so at n pixels along the line, its value is n).
	v_texCoord.x = mix(0.0, u_lineLength + (expandedRadius * 2.0), a_position.x) - expandedRadius;
	// The Y coordinate is perpendicular to the line. It's also in pixel-space.
	v_texCoord.y = ((a_position.y - 0.5) * expandedRadius) + 0.5;

	position.x *= u_lineLength + (2.0 * expandedRadius);
	position.y *= 2.0 * expandedRadius;

	// 1. Center around first pen point
	position -= expandedRadius;

	// 2. Rotate quad to line angle
	vec2 pointDiff = u_penPoints.zw;
	// Ensure line has a nonzero length so it's rendered properly
	// As long as either component is nonzero, the line length will be nonzero
	// If the line is zero-length, give it a bit of horizontal length
	pointDiff.x = (abs(pointDiff.x) < epsilon && abs(pointDiff.y) < epsilon) ? epsilon : pointDiff.x;
	// The \`normalized\` vector holds rotational values equivalent to sine/cosine
	// We're applying the standard rotation matrix formula to the position to rotate the quad to the line angle
	// pointDiff can hold large values so we must divide by u_lineLength instead of calling GLSL's normalize function:
	// https://asawicki.info/news_1596_watch_out_for_reduced_precision_normalizelength_in_opengl_es
	vec2 normalized = pointDiff / max(u_lineLength, epsilon);
	position = mat2(normalized.x, normalized.y, -normalized.y, normalized.x) * position;

	// 3. Translate quad
	position += u_penPoints.xy;

	// 4. Apply view transform
	position *= 2.0 / u_stageSize;
	gl_Position = vec4(position, 0, 1);
	#elif defined(DRAW_MODE_background)
	gl_Position = vec4(a_position * 2.0, 0, 1);
	#else
	gl_Position = u_projectionMatrix * u_modelMatrix * vec4(a_position, 0, 1);
	v_texCoord = a_texCoord;
	#endif
}
`, yi = `precision mediump float;

#ifdef DRAW_MODE_silhouette
uniform vec4 u_silhouetteColor;
#else // DRAW_MODE_silhouette
# ifdef ENABLE_color
uniform float u_color;
# endif // ENABLE_color
# ifdef ENABLE_brightness
uniform float u_brightness;
# endif // ENABLE_brightness
#endif // DRAW_MODE_silhouette

#ifdef DRAW_MODE_colorMask
uniform vec3 u_colorMask;
uniform float u_colorMaskTolerance;
#endif // DRAW_MODE_colorMask

#ifdef ENABLE_fisheye
uniform float u_fisheye;
#endif // ENABLE_fisheye
#ifdef ENABLE_whirl
uniform float u_whirl;
#endif // ENABLE_whirl
#ifdef ENABLE_pixelate
uniform float u_pixelate;
uniform vec2 u_skinSize;
#endif // ENABLE_pixelate
#ifdef ENABLE_mosaic
uniform float u_mosaic;
#endif // ENABLE_mosaic
#ifdef ENABLE_ghost
uniform float u_ghost;
#endif // ENABLE_ghost

#ifdef DRAW_MODE_line
uniform vec4 u_lineColor;
uniform float u_lineThickness;
uniform float u_lineLength;
#endif // DRAW_MODE_line

#ifdef DRAW_MODE_background
uniform vec4 u_backgroundColor;
#endif // DRAW_MODE_background

uniform sampler2D u_skin;

#ifndef DRAW_MODE_background
varying vec2 v_texCoord;
#endif

// Add this to divisors to prevent division by 0, which results in NaNs propagating through calculations.
// Smaller values can cause problems on some mobile devices.
const float epsilon = 1e-3;

#if !defined(DRAW_MODE_silhouette) && (defined(ENABLE_color))
// Branchless color conversions based on code from:
// http://www.chilliant.com/rgb2hsv.html by Ian Taylor
// Based in part on work by Sam Hocevar and Emil Persson
// See also: https://en.wikipedia.org/wiki/HSL_and_HSV#Formal_derivation


// Convert an RGB color to Hue, Saturation, and Value.
// All components of input and output are expected to be in the [0,1] range.
vec3 convertRGB2HSV(vec3 rgb)
{
	// Hue calculation has 3 cases, depending on which RGB component is largest, and one of those cases involves a "mod"
	// operation. In order to avoid that "mod" we split the M==R case in two: one for G<B and one for B>G. The B>G case
	// will be calculated in the negative and fed through abs() in the hue calculation at the end.
	// See also: https://en.wikipedia.org/wiki/HSL_and_HSV#Hue_and_chroma
	const vec4 hueOffsets = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);

	// temp1.xy = sort B & G (largest first)
	// temp1.z = the hue offset we'll use if it turns out that R is the largest component (M==R)
	// temp1.w = the hue offset we'll use if it turns out that R is not the largest component (M==G or M==B)
	vec4 temp1 = rgb.b > rgb.g ? vec4(rgb.bg, hueOffsets.wz) : vec4(rgb.gb, hueOffsets.xy);

	// temp2.x = the largest component of RGB ("M" / "Max")
	// temp2.yw = the smaller components of RGB, ordered for the hue calculation (not necessarily sorted by magnitude!)
	// temp2.z = the hue offset we'll use in the hue calculation
	vec4 temp2 = rgb.r > temp1.x ? vec4(rgb.r, temp1.yzx) : vec4(temp1.xyw, rgb.r);

	// m = the smallest component of RGB ("min")
	float m = min(temp2.y, temp2.w);

	// Chroma = M - m
	float C = temp2.x - m;

	// Value = M
	float V = temp2.x;

	return vec3(
		abs(temp2.z + (temp2.w - temp2.y) / (6.0 * C + epsilon)), // Hue
		C / (temp2.x + epsilon), // Saturation
		V); // Value
}

vec3 convertHue2RGB(float hue)
{
	float r = abs(hue * 6.0 - 3.0) - 1.0;
	float g = 2.0 - abs(hue * 6.0 - 2.0);
	float b = 2.0 - abs(hue * 6.0 - 4.0);
	return clamp(vec3(r, g, b), 0.0, 1.0);
}

vec3 convertHSV2RGB(vec3 hsv)
{
	vec3 rgb = convertHue2RGB(hsv.x);
	float c = hsv.z * hsv.y;
	return rgb * c + hsv.z - c;
}
#endif // !defined(DRAW_MODE_silhouette) && (defined(ENABLE_color))

const vec2 kCenter = vec2(0.5, 0.5);

void main()
{
	#if !(defined(DRAW_MODE_line) || defined(DRAW_MODE_background))
	vec2 texcoord0 = v_texCoord;

	#ifdef ENABLE_mosaic
	texcoord0 = fract(u_mosaic * texcoord0);
	#endif // ENABLE_mosaic

	#ifdef ENABLE_pixelate
	{
		// TODO: clean up "pixel" edges
		vec2 pixelTexelSize = u_skinSize / u_pixelate;
		texcoord0 = (floor(texcoord0 * pixelTexelSize) + kCenter) / pixelTexelSize;
	}
	#endif // ENABLE_pixelate

	#ifdef ENABLE_whirl
	{
		const float kRadius = 0.5;
		vec2 offset = texcoord0 - kCenter;
		float offsetMagnitude = length(offset);
		float whirlFactor = max(1.0 - (offsetMagnitude / kRadius), 0.0);
		float whirlActual = u_whirl * whirlFactor * whirlFactor;
		float sinWhirl = sin(whirlActual);
		float cosWhirl = cos(whirlActual);
		mat2 rotationMatrix = mat2(
			cosWhirl, -sinWhirl,
			sinWhirl, cosWhirl
		);

		texcoord0 = rotationMatrix * offset + kCenter;
	}
	#endif // ENABLE_whirl

	#ifdef ENABLE_fisheye
	{
		vec2 vec = (texcoord0 - kCenter) / kCenter;
		float vecLength = length(vec);
		float r = pow(min(vecLength, 1.0), u_fisheye) * max(1.0, vecLength);
		vec2 unit = vec / vecLength;

		texcoord0 = kCenter + r * unit * kCenter;
	}
	#endif // ENABLE_fisheye

	gl_FragColor = texture2D(u_skin, texcoord0);

	#if defined(ENABLE_color) || defined(ENABLE_brightness)
	// Divide premultiplied alpha values for proper color processing
	// Add epsilon to avoid dividing by 0 for fully transparent pixels
	gl_FragColor.rgb = clamp(gl_FragColor.rgb / (gl_FragColor.a + epsilon), 0.0, 1.0);

	#ifdef ENABLE_color
	{
		vec3 hsv = convertRGB2HSV(gl_FragColor.xyz);

		// this code forces grayscale values to be slightly saturated
		// so that some slight change of hue will be visible
		const float minLightness = 0.11 / 2.0;
		const float minSaturation = 0.09;
		if (hsv.z < minLightness) hsv = vec3(0.0, 1.0, minLightness);
		else if (hsv.y < minSaturation) hsv = vec3(0.0, minSaturation, hsv.z);

		hsv.x = mod(hsv.x + u_color, 1.0);
		if (hsv.x < 0.0) hsv.x += 1.0;

		gl_FragColor.rgb = convertHSV2RGB(hsv);
	}
	#endif // ENABLE_color

	#ifdef ENABLE_brightness
	gl_FragColor.rgb = clamp(gl_FragColor.rgb + vec3(u_brightness), vec3(0), vec3(1));
	#endif // ENABLE_brightness

	// Re-multiply color values
	gl_FragColor.rgb *= gl_FragColor.a + epsilon;

	#endif // defined(ENABLE_color) || defined(ENABLE_brightness)

	#ifdef ENABLE_ghost
	gl_FragColor *= u_ghost;
	#endif // ENABLE_ghost

	#ifdef DRAW_MODE_silhouette
	// Discard fully transparent pixels for stencil test
	if (gl_FragColor.a == 0.0) {
		discard;
	}
	// switch to u_silhouetteColor only AFTER the alpha test
	gl_FragColor = u_silhouetteColor;
	#else // DRAW_MODE_silhouette

	#ifdef DRAW_MODE_colorMask
	vec3 maskDistance = abs(gl_FragColor.rgb - u_colorMask);
	vec3 colorMaskTolerance = vec3(u_colorMaskTolerance, u_colorMaskTolerance, u_colorMaskTolerance);
	if (any(greaterThan(maskDistance, colorMaskTolerance)))
	{
		discard;
	}
	#endif // DRAW_MODE_colorMask
	#endif // DRAW_MODE_silhouette

	#ifdef DRAW_MODE_straightAlpha
	// Un-premultiply alpha.
	gl_FragColor.rgb /= gl_FragColor.a + epsilon;
	#endif

	#endif // !(defined(DRAW_MODE_line) || defined(DRAW_MODE_background))

	#ifdef DRAW_MODE_line
	// Maaaaagic antialiased-line-with-round-caps shader.

	// "along-the-lineness". This increases parallel to the line.
	// It goes from negative before the start point, to 0.5 through the start to the end, then ramps up again
	// past the end point.
	float d = ((v_texCoord.x - clamp(v_texCoord.x, 0.0, u_lineLength)) * 0.5) + 0.5;

	// Distance from (0.5, 0.5) to (d, the perpendicular coordinate). When we're in the middle of the line,
	// d will be 0.5, so the distance will be 0 at points close to the line and will grow at points further from it.
	// For the "caps", d will ramp down/up, giving us rounding.
	// See https://www.youtube.com/watch?v=PMltMdi1Wzg for a rough outline of the technique used to round the lines.
	float line = distance(vec2(0.5), vec2(d, v_texCoord.y)) * 2.0;
	// Expand out the line by its thickness.
	line -= ((u_lineThickness - 1.0) * 0.5);
	// Because "distance to the center of the line" decreases the closer we get to the line, but we want more opacity
	// the closer we are to the line, invert it.
	gl_FragColor = u_lineColor * clamp(1.0 - line, 0.0, 1.0);
	#endif // DRAW_MODE_line

	#ifdef DRAW_MODE_background
	gl_FragColor = u_backgroundColor;
	#endif
}
`;
class B {
  /**
   * @param {WebGLRenderingContext} gl WebGL rendering context to create shaders for
   * @constructor
   */
  constructor(t) {
    this._gl = t, this._shaderCache = {};
    for (const e in B.DRAW_MODE)
      Object.prototype.hasOwnProperty.call(B.DRAW_MODE, e) && (this._shaderCache[e] = []);
  }
  /**
   * Fetch the shader for a particular set of active effects.
   * Build the shader if necessary.
   * @param {ShaderManager.DRAW_MODE} drawMode Draw normally, silhouette, etc.
   * @param {int} effectBits Bitmask representing the enabled effects.
   * @returns {ProgramInfo} The shader's program info.
   */
  getShader(t, e) {
    const r = this._shaderCache[t];
    t === B.DRAW_MODE.silhouette && (e &= ~(B.EFFECT_INFO.color.mask | B.EFFECT_INFO.brightness.mask));
    let f = r[e];
    return f || (f = r[e] = this._buildShader(t, e)), f;
  }
  /**
   * Build the shader for a particular set of active effects.
   * @param {ShaderManager.DRAW_MODE} drawMode Draw normally, silhouette, etc.
   * @param {int} effectBits Bitmask representing the enabled effects.
   * @returns {ProgramInfo} The new shader's program info.
   * @private
   */
  _buildShader(t, e) {
    const r = B.EFFECTS.length, f = [
      `#define DRAW_MODE_${t}`
    ];
    for (let R = 0; R < r; ++R)
      e & 1 << R && f.push(`#define ENABLE_${B.EFFECTS[R]}`);
    const E = `${f.join(`
`)}
`, a = E + Mi, u = E + yi;
    return h.createProgramInfo(this._gl, [a, u]);
  }
}
B.EFFECT_INFO = {
  /** Color effect */
  color: {
    uniformName: "u_color",
    mask: 1,
    converter: (x) => x / 200 % 1,
    shapeChanges: !1
  },
  /** Fisheye effect */
  fisheye: {
    uniformName: "u_fisheye",
    mask: 2,
    converter: (x) => Math.max(0, (x + 100) / 100),
    shapeChanges: !0
  },
  /** Whirl effect */
  whirl: {
    uniformName: "u_whirl",
    mask: 4,
    converter: (x) => -x * Math.PI / 180,
    shapeChanges: !0
  },
  /** Pixelate effect */
  pixelate: {
    uniformName: "u_pixelate",
    mask: 8,
    converter: (x) => Math.abs(x) / 10,
    shapeChanges: !0
  },
  /** Mosaic effect */
  mosaic: {
    uniformName: "u_mosaic",
    mask: 16,
    converter: (x) => (x = Math.round((Math.abs(x) + 10) / 10), Math.max(1, Math.min(x, 512))),
    shapeChanges: !0
  },
  /** Brightness effect */
  brightness: {
    uniformName: "u_brightness",
    mask: 32,
    converter: (x) => Math.max(-100, Math.min(x, 100)) / 100,
    shapeChanges: !1
  },
  /** Ghost effect */
  ghost: {
    uniformName: "u_ghost",
    mask: 64,
    converter: (x) => 1 - Math.max(0, Math.min(x, 100)) / 100,
    shapeChanges: !1
  }
};
B.EFFECTS = Object.keys(B.EFFECT_INFO);
B.DRAW_MODE = {
  /**
   * Draw normally. Its output will use premultiplied alpha.
   */
  default: "default",
  /**
   * Draw with non-premultiplied alpha. Useful for reading pixels from GL into an ImageData object.
   */
  straightAlpha: "straightAlpha",
  /**
   * Draw a silhouette using a solid color.
   */
  silhouette: "silhouette",
  /**
   * Draw only the parts of the drawable which match a particular color.
   */
  colorMask: "colorMask",
  /**
   * Draw a line with caps.
   */
  line: "line",
  /**
   * Draw the background in a certain color. Must sometimes be used instead of gl.clear.
   */
  background: "background"
};
const ht = {
  color4f: [0, 0, 1, 1],
  diameter: 1
}, Z = [0, 0, 0, 0];
class Oi extends m {
  /**
   * Create a Skin which implements a Scratch pen layer.
   * @param {int} id - The unique ID for this Skin.
   * @param {RenderWebGL} renderer - The renderer which will use this Skin.
   * @extends Skin
   * @listens RenderWebGL#event:NativeSizeChanged
   */
  constructor(t, e) {
    super(t), this._renderer = e, this._size = null, this._framebuffer = null, this._silhouetteDirty = !1, this._silhouettePixels = null, this._silhouetteImageData = null, this._lineOnBufferDrawRegionId = {
      enter: () => this._enterDrawLineOnBuffer(),
      exit: () => this._exitDrawLineOnBuffer()
    }, this._usePenBufferDrawRegionId = {
      enter: () => this._enterUsePenBuffer(),
      exit: () => this._exitUsePenBuffer()
    }, this._lineBufferInfo = h.createBufferInfoFromArrays(this._renderer.gl, {
      a_position: {
        numComponents: 2,
        data: [
          1,
          0,
          0,
          0,
          1,
          1,
          1,
          1,
          0,
          0,
          0,
          1
        ]
      }
    });
    const r = 0;
    this._lineShader = this._renderer._shaderManager.getShader(B.DRAW_MODE.line, r), this.onNativeSizeChanged = this.onNativeSizeChanged.bind(this), this._renderer.on(P.Events.NativeSizeChanged, this.onNativeSizeChanged), this._setCanvasSize(e.getNativeSize());
  }
  /**
   * Dispose of this object. Do not use it after calling this method.
   */
  dispose() {
    this._renderer.removeListener(P.Events.NativeSizeChanged, this.onNativeSizeChanged), this._renderer.gl.deleteTexture(this._texture), this._texture = null, super.dispose();
  }
  /**
   * @return {Array<number>} the "native" size, in texels, of this skin. [width, height]
   */
  get size() {
    return this._size;
  }
  useNearest(t) {
    return Math.max(t[0], t[1]) >= 100;
  }
  /**
   * @param {Array<number>} scale The X and Y scaling factors to be used, as percentages of this skin's "native" size.
   * @return {WebGLTexture} The GL texture representation of this skin when drawing at the given size.
   */
  // eslint-disable-next-line no-unused-vars
  getTexture(t) {
    return this._texture;
  }
  /**
   * Clear the pen layer.
   */
  clear() {
    this._renderer.enterDrawRegion(this._usePenBufferDrawRegionId);
    const t = this._renderer.gl;
    t.clearColor(0, 0, 0, 0), t.clear(t.COLOR_BUFFER_BIT), this._silhouetteDirty = !0;
  }
  /**
   * Draw a point on the pen layer.
   * @param {PenAttributes} penAttributes - how the point should be drawn.
   * @param {number} x - the X coordinate of the point to draw.
   * @param {number} y - the Y coordinate of the point to draw.
   */
  drawPoint(t, e, r) {
    this.drawLine(t, e, r, e, r);
  }
  /**
   * Draw a line on the pen layer.
   * @param {PenAttributes} penAttributes - how the line should be drawn.
   * @param {number} x0 - the X coordinate of the beginning of the line.
   * @param {number} y0 - the Y coordinate of the beginning of the line.
   * @param {number} x1 - the X coordinate of the end of the line.
   * @param {number} y1 - the Y coordinate of the end of the line.
   */
  drawLine(t, e, r, f, E) {
    const a = t.diameter || ht.diameter, u = a === 1 || a === 3 ? 0.5 : 0;
    this._drawLineOnBuffer(
      t,
      e + u,
      r + u,
      f + u,
      E + u
    ), this._silhouetteDirty = !0;
  }
  /**
   * Prepare to draw lines in the _lineOnBufferDrawRegionId region.
   */
  _enterDrawLineOnBuffer() {
    const t = this._renderer.gl;
    h.bindFramebufferInfo(t, this._framebuffer), t.viewport(0, 0, this._size[0], this._size[1]);
    const e = this._lineShader;
    t.useProgram(e.program), h.setBuffersAndAttributes(t, e, this._lineBufferInfo);
    const r = {
      u_skin: this._texture,
      u_stageSize: this._size
    };
    h.setUniforms(e, r);
  }
  /**
   * Return to a base state from _lineOnBufferDrawRegionId.
   */
  _exitDrawLineOnBuffer() {
    const t = this._renderer.gl;
    h.bindFramebufferInfo(t, null);
  }
  /**
   * Prepare to do things with this PenSkin's framebuffer
   */
  _enterUsePenBuffer() {
    h.bindFramebufferInfo(this._renderer.gl, this._framebuffer);
  }
  /**
   * Return to a base state
   */
  _exitUsePenBuffer() {
    h.bindFramebufferInfo(this._renderer.gl, null);
  }
  /**
   * Draw a line on the framebuffer.
   * Note that the point coordinates are in the following coordinate space:
   * +y is down, (0, 0) is the center, and the coords range from (-width / 2, -height / 2) to (height / 2, width / 2).
   * @param {PenAttributes} penAttributes - how the line should be drawn.
   * @param {number} x0 - the X coordinate of the beginning of the line.
   * @param {number} y0 - the Y coordinate of the beginning of the line.
   * @param {number} x1 - the X coordinate of the end of the line.
   * @param {number} y1 - the Y coordinate of the end of the line.
   */
  _drawLineOnBuffer(t, e, r, f, E) {
    const a = this._renderer.gl, u = this._lineShader;
    this._renderer.enterDrawRegion(this._lineOnBufferDrawRegionId);
    const R = t.color4f || ht.color4f;
    Z[0] = R[0] * R[3], Z[1] = R[1] * R[3], Z[2] = R[2] * R[3], Z[3] = R[3];
    const T = f - e, _ = E - r, L = Math.sqrt(T * T + _ * _), b = {
      u_lineColor: Z,
      u_lineThickness: t.diameter || ht.diameter,
      u_lineLength: L,
      u_penPoints: [e, -r, T, -_]
    };
    h.setUniforms(u, b), h.drawBufferInfo(a, this._lineBufferInfo, a.TRIANGLES), this._silhouetteDirty = !0;
  }
  /**
   * React to a change in the renderer's native size.
   * @param {object} event - The change event.
   */
  onNativeSizeChanged(t) {
    this._setCanvasSize(t.newSize);
  }
  /**
   * Set the size of the pen canvas.
   * @param {Array<int>} canvasSize - the new width and height for the canvas.
   * @private
   */
  _setCanvasSize(t) {
    const [e, r] = t;
    this._size = t, this._rotationCenter[0] = e / 2, this._rotationCenter[1] = r / 2;
    const f = this._renderer.gl;
    this._texture = h.createTexture(
      f,
      {
        mag: f.NEAREST,
        min: f.NEAREST,
        wrap: f.CLAMP_TO_EDGE,
        width: e,
        height: r
      }
    );
    const E = [
      {
        format: f.RGBA,
        attachment: this._texture
      }
    ];
    this._framebuffer ? h.resizeFramebufferInfo(f, this._framebuffer, E, e, r) : this._framebuffer = h.createFramebufferInfo(f, E, e, r), f.clearColor(0, 0, 0, 0), f.clear(f.COLOR_BUFFER_BIT), this._silhouettePixels = new Uint8Array(Math.floor(e * r * 4)), this._silhouetteImageData = new ImageData(e, r), this._silhouetteDirty = !0;
  }
  /**
   * If there have been pen operations that have dirtied the canvas, update
   * now before someone wants to use our silhouette.
   */
  updateSilhouette() {
    if (this._silhouetteDirty) {
      this._renderer.enterDrawRegion(this._usePenBufferDrawRegionId);
      const t = this._renderer.gl;
      t.readPixels(
        0,
        0,
        this._size[0],
        this._size[1],
        t.RGBA,
        t.UNSIGNED_BYTE,
        this._silhouettePixels
      ), this._silhouetteImageData.data.set(this._silhouettePixels), this._silhouette.update(
        this._silhouetteImageData,
        !0
        /* isPremultiplied */
      ), this._silhouetteDirty = !1;
    }
  }
}
const Gi = 2048, Zt = 8;
class Ct extends m {
  /**
   * Create a new SVG skin.
   * @param {!int} id - The ID for this Skin.
   * @param {!RenderWebGL} renderer - The renderer which will use this skin.
   * @constructor
   * @extends Skin
   */
  constructor(t, e) {
    super(t), this._renderer = e, this._svgImage = document.createElement("img"), this._svgImageLoaded = !1, this._size = [0, 0], this._canvas = document.createElement("canvas"), this._context = this._canvas.getContext("2d"), this._scaledMIPs = [], this._largestMIPScale = 0, this._maxTextureScale = 1;
  }
  /**
   * Dispose of this object. Do not use it after calling this method.
   */
  dispose() {
    this.resetMIPs(), super.dispose();
  }
  /**
   * @return {Array<number>} the natural size, in Scratch units, of this skin.
   */
  get size() {
    return [this._size[0], this._size[1]];
  }
  useNearest(t, e) {
    return e.enabledEffects & (B.EFFECT_INFO.fisheye.mask | B.EFFECT_INFO.whirl.mask | B.EFFECT_INFO.pixelate.mask | B.EFFECT_INFO.mosaic.mask) || e._direction % 90 !== 0 ? !1 : Math.abs(t[0]) > 99 && Math.abs(t[0]) < 101 && Math.abs(t[1]) > 99 && Math.abs(t[1]) < 101;
  }
  /**
   * Create a MIP for a given scale.
   * @param {number} scale - The relative size of the MIP
   * @return {SVGMIP} An object that handles creating and updating SVG textures.
   */
  createMIP(t) {
    const [e, r] = this._size;
    if (this._canvas.width = e * t, this._canvas.height = r * t, this._canvas.width <= 0 || this._canvas.height <= 0 || // Even if the canvas at the current scale has a nonzero size, the image's dimensions are floored
    // pre-scaling; e.g. if an image has a width of 0.4 and is being rendered at 3x scale, the canvas will have
    // a width of 1, but the image's width will be rounded down to 0 on some browsers (Firefox) prior to being
    // drawn at that scale, resulting in an IndexSizeError if we attempt to draw it.
    this._svgImage.naturalWidth <= 0 || this._svgImage.naturalHeight <= 0) return super.getTexture();
    this._context.clearRect(0, 0, this._canvas.width, this._canvas.height), this._context.setTransform(t, 0, 0, t, 0, 0), this._context.drawImage(this._svgImage, 0, 0);
    const f = this._context.getImageData(0, 0, this._canvas.width, this._canvas.height), E = {
      auto: !1,
      wrap: this._renderer.gl.CLAMP_TO_EDGE,
      src: f,
      premultiplyAlpha: !0
    }, a = h.createTexture(this._renderer.gl, E);
    return this._largestMIPScale < t && (this._silhouette.update(f), this._largestMIPScale = t), a;
  }
  updateSilhouette(t = [100, 100]) {
    this.getTexture(t);
  }
  /**
   * @param {Array<number>} scale - The scaling factors to be used, each in the [0,100] range.
   * @return {WebGLTexture} The GL texture representation of this skin when drawing at the given scale.
   */
  getTexture(t) {
    const e = t ? Math.max(Math.abs(t[0]), Math.abs(t[1])) : 100, r = Math.min(e / 100, this._maxTextureScale), f = Math.max(Math.ceil(Math.log2(r)) + Zt, 0), E = Math.pow(2, f - Zt);
    return this._svgImageLoaded && !this._scaledMIPs[f] && (this._scaledMIPs[f] = this.createMIP(E)), this._scaledMIPs[f] || super.getTexture();
  }
  /**
   * Do a hard reset of the existing MIPs by deleting them.
   */
  resetMIPs() {
    this._scaledMIPs.forEach((t) => this._renderer.gl.deleteTexture(t)), this._scaledMIPs.length = 0, this._largestMIPScale = 0;
  }
  /**
   * Set the contents of this skin to a snapshot of the provided SVG data.
   * @param {string} svgData - new SVG to use.
   * @param {Array<number>} [rotationCenter] - Optional rotation center for the SVG. If not supplied, it will be
   * calculated from the bounding box
   * @fires Skin.event:WasAltered
   */
  setSVG(t, e) {
    const r = vi(t), f = wi(
      r,
      !0
      /* shouldInjectFonts */
    );
    this._svgImageLoaded = !1;
    const { x: E, y: a, width: u, height: R } = r.viewBox.baseVal;
    this._size[0] = u, this._size[1] = R, this._svgImage.onload = () => {
      if (u === 0 || R === 0) {
        super.setEmptyImageData();
        return;
      }
      const T = Math.ceil(Math.max(u, R));
      let _ = 2;
      for (_; T * _ <= Gi; _ *= 2)
        this._maxTextureScale = _;
      this.resetMIPs(), typeof e == "undefined" && (e = this.calculateRotationCenter()), this._rotationCenter[0] = e[0] - E, this._rotationCenter[1] = e[1] - a, this._svgImageLoaded = !0, this.emit(m.Events.WasAltered);
    }, this._svgImage.src = `data:image/svg+xml;utf8,${encodeURIComponent(f)}`;
  }
}
var ut = typeof globalThis != "undefined" ? globalThis : typeof window != "undefined" ? window : typeof global != "undefined" ? global : typeof self != "undefined" ? self : {};
function Mt(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x.default : x;
}
var yt = 0, Li = -3;
function d() {
  this.table = new Uint16Array(16), this.trans = new Uint16Array(288);
}
function ki(x, t) {
  this.source = x, this.sourceIndex = 0, this.tag = 0, this.bitcount = 0, this.dest = t, this.destLen = 0, this.ltree = new d(), this.dtree = new d();
}
var Ai = new d(), hi = new d(), Ot = new Uint8Array(30), Gt = new Uint16Array(30), Ci = new Uint8Array(30), bi = new Uint16Array(30), Fi = new Uint8Array([
  16,
  17,
  18,
  0,
  8,
  7,
  9,
  6,
  10,
  5,
  11,
  4,
  12,
  3,
  13,
  2,
  14,
  1,
  15
]), Jt = new d(), X = new Uint8Array(320);
function Si(x, t, e, r) {
  var f, E;
  for (f = 0; f < e; ++f) x[f] = 0;
  for (f = 0; f < 30 - e; ++f) x[f + e] = f / e | 0;
  for (E = r, f = 0; f < 30; ++f)
    t[f] = E, E += 1 << x[f];
}
function Hi(x, t) {
  var e;
  for (e = 0; e < 7; ++e) x.table[e] = 0;
  for (x.table[7] = 24, x.table[8] = 152, x.table[9] = 112, e = 0; e < 24; ++e) x.trans[e] = 256 + e;
  for (e = 0; e < 144; ++e) x.trans[24 + e] = e;
  for (e = 0; e < 8; ++e) x.trans[168 + e] = 280 + e;
  for (e = 0; e < 112; ++e) x.trans[176 + e] = 144 + e;
  for (e = 0; e < 5; ++e) t.table[e] = 0;
  for (t.table[5] = 32, e = 0; e < 32; ++e) t.trans[e] = e;
}
var Yt = new Uint16Array(16);
function bt(x, t, e, r) {
  var f, E;
  for (f = 0; f < 16; ++f) x.table[f] = 0;
  for (f = 0; f < r; ++f) x.table[t[e + f]]++;
  for (x.table[0] = 0, E = 0, f = 0; f < 16; ++f)
    Yt[f] = E, E += x.table[f];
  for (f = 0; f < r; ++f)
    t[e + f] && (x.trans[Yt[t[e + f]]++] = f);
}
function zi(x) {
  x.bitcount-- || (x.tag = x.source[x.sourceIndex++], x.bitcount = 7);
  var t = x.tag & 1;
  return x.tag >>>= 1, t;
}
function M(x, t, e) {
  if (!t)
    return e;
  for (; x.bitcount < 24; )
    x.tag |= x.source[x.sourceIndex++] << x.bitcount, x.bitcount += 8;
  var r = x.tag & 65535 >>> 16 - t;
  return x.tag >>>= t, x.bitcount -= t, r + e;
}
function It(x, t) {
  for (; x.bitcount < 24; )
    x.tag |= x.source[x.sourceIndex++] << x.bitcount, x.bitcount += 8;
  var e = 0, r = 0, f = 0, E = x.tag;
  do
    r = 2 * r + (E & 1), E >>>= 1, ++f, e += t.table[f], r -= t.table[f];
  while (r >= 0);
  return x.tag = E, x.bitcount -= f, t.trans[e + r];
}
function Wi(x, t, e) {
  var r, f, E, a, u, R;
  for (r = M(x, 5, 257), f = M(x, 5, 1), E = M(x, 4, 4), a = 0; a < 19; ++a) X[a] = 0;
  for (a = 0; a < E; ++a) {
    var T = M(x, 3, 0);
    X[Fi[a]] = T;
  }
  for (bt(Jt, X, 0, 19), u = 0; u < r + f; ) {
    var _ = It(x, Jt);
    switch (_) {
      case 16:
        var L = X[u - 1];
        for (R = M(x, 2, 3); R; --R)
          X[u++] = L;
        break;
      case 17:
        for (R = M(x, 3, 3); R; --R)
          X[u++] = 0;
        break;
      case 18:
        for (R = M(x, 7, 11); R; --R)
          X[u++] = 0;
        break;
      default:
        X[u++] = _;
        break;
    }
  }
  bt(t, X, 0, r), bt(e, X, r, f);
}
function Qt(x, t, e) {
  for (; ; ) {
    var r = It(x, t);
    if (r === 256)
      return yt;
    if (r < 256)
      x.dest[x.destLen++] = r;
    else {
      var f, E, a, u;
      for (r -= 257, f = M(x, Ot[r], Gt[r]), E = It(x, e), a = x.destLen - M(x, Ci[E], bi[E]), u = a; u < a + f; ++u)
        x.dest[x.destLen++] = x.dest[u];
    }
  }
}
function ji(x) {
  for (var t, e, r; x.bitcount > 8; )
    x.sourceIndex--, x.bitcount -= 8;
  if (t = x.source[x.sourceIndex + 1], t = 256 * t + x.source[x.sourceIndex], e = x.source[x.sourceIndex + 3], e = 256 * e + x.source[x.sourceIndex + 2], t !== (~e & 65535))
    return Li;
  for (x.sourceIndex += 4, r = t; r; --r)
    x.dest[x.destLen++] = x.source[x.sourceIndex++];
  return x.bitcount = 0, yt;
}
function $i(x, t) {
  var e = new ki(x, t), r, f, E;
  do {
    switch (r = zi(e), f = M(e, 2, 0), f) {
      case 0:
        E = ji(e);
        break;
      case 1:
        E = Qt(e, Ai, hi);
        break;
      case 2:
        Wi(e, e.ltree, e.dtree), E = Qt(e, e.ltree, e.dtree);
        break;
      default:
        E = Li;
    }
    if (E !== yt)
      throw new Error("Data error");
  } while (!r);
  return e.destLen < e.dest.length ? typeof e.dest.slice == "function" ? e.dest.slice(0, e.destLen) : e.dest.subarray(0, e.destLen) : e.dest;
}
Hi(Ai, hi);
Si(Ot, Gt, 4, 3);
Si(Ci, bi, 2, 1);
Ot[28] = 0;
Gt[28] = 258;
var qi = $i;
const Zi = new Uint8Array(new Uint32Array([305419896]).buffer)[0] === 18, ct = (x, t, e) => {
  let r = x[t];
  x[t] = x[e], x[e] = r;
}, Ji = (x) => {
  const t = x.length;
  for (let e = 0; e < t; e += 4)
    ct(x, e, e + 3), ct(x, e + 1, e + 2);
}, Yi = (x) => {
  Zi && Ji(x);
};
var Qi = {
  swap32LE: Yi
};
const ot = qi, { swap32LE: ci } = Qi, kt = 11, W = 5, oi = kt - W, di = 65536 >> kt, te = 1 << oi, ie = te - 1, xt = 2, ee = 1 << W, St = ee - 1, Bi = 65536 >> W, re = 1024 >> W, ne = Bi + re, fe = ne, se = 32, Ee = fe + se, xe = 1 << xt;
class ae {
  constructor(t) {
    const e = typeof t.readUInt32BE == "function" && typeof t.slice == "function";
    if (e || t instanceof Uint8Array) {
      let r;
      if (e)
        this.highStart = t.readUInt32LE(0), this.errorValue = t.readUInt32LE(4), r = t.readUInt32LE(8), t = t.slice(12);
      else {
        const f = new DataView(t.buffer);
        this.highStart = f.getUint32(0, !0), this.errorValue = f.getUint32(4, !0), r = f.getUint32(8, !0), t = t.subarray(12);
      }
      t = ot(t, new Uint8Array(r)), t = ot(t, new Uint8Array(r)), ci(t), this.data = new Uint32Array(t.buffer);
    } else
      ({ data: this.data, highStart: this.highStart, errorValue: this.errorValue } = t);
  }
  get(t) {
    let e;
    return t < 0 || t > 1114111 ? this.errorValue : t < 55296 || t > 56319 && t <= 65535 ? (e = (this.data[t >> W] << xt) + (t & St), this.data[e]) : t <= 65535 ? (e = (this.data[Bi + (t - 55296 >> W)] << xt) + (t & St), this.data[e]) : t < this.highStart ? (e = this.data[Ee - di + (t >> kt)], e = this.data[e + (t >> W & ie)], e = (e << xt) + (t & St), this.data[e]) : this.data[this.data.length - xe];
  }
}
var le = ae;
const Re = /* @__PURE__ */ Mt(le);
var Ki = {};
(function(x) {
  var t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  (function(e) {
    var r = typeof Uint8Array != "undefined" ? Uint8Array : Array, f = 43, E = 47, a = 48, u = 97, R = 65, T = 45, _ = 95;
    function L(A) {
      var C = A.charCodeAt(0);
      if (C === f || C === T)
        return 62;
      if (C === E || C === _)
        return 63;
      if (C < a)
        return -1;
      if (C < a + 10)
        return C - a + 26 + 26;
      if (C < R + 26)
        return C - R;
      if (C < u + 26)
        return C - u + 26;
    }
    function b(A) {
      var C, p, N, D, w, V;
      if (A.length % 4 > 0)
        throw new Error("Invalid string. Length must be a multiple of 4");
      var it = A.length;
      w = A.charAt(it - 2) === "=" ? 2 : A.charAt(it - 1) === "=" ? 1 : 0, V = new r(A.length * 3 / 4 - w), N = w > 0 ? A.length - 4 : A.length;
      var k = 0;
      function $(Ii) {
        V[k++] = Ii;
      }
      for (C = 0, p = 0; C < N; C += 4, p += 3)
        D = L(A.charAt(C)) << 18 | L(A.charAt(C + 1)) << 12 | L(A.charAt(C + 2)) << 6 | L(A.charAt(C + 3)), $((D & 16711680) >> 16), $((D & 65280) >> 8), $(D & 255);
      return w === 2 ? (D = L(A.charAt(C)) << 2 | L(A.charAt(C + 1)) >> 4, $(D & 255)) : w === 1 && (D = L(A.charAt(C)) << 10 | L(A.charAt(C + 1)) << 4 | L(A.charAt(C + 2)) >> 2, $(D >> 8 & 255), $(D & 255)), V;
    }
    function S(A) {
      var C, p = A.length % 3, N = "", D, w;
      function V(k) {
        return t.charAt(k);
      }
      function it(k) {
        return V(k >> 18 & 63) + V(k >> 12 & 63) + V(k >> 6 & 63) + V(k & 63);
      }
      for (C = 0, w = A.length - p; C < w; C += 3)
        D = (A[C] << 16) + (A[C + 1] << 8) + A[C + 2], N += it(D);
      switch (p) {
        case 1:
          D = A[A.length - 1], N += V(D >> 2), N += V(D << 4 & 63), N += "==";
          break;
        case 2:
          D = (A[A.length - 2] << 8) + A[A.length - 1], N += V(D >> 10), N += V(D >> 4 & 63), N += V(D << 2 & 63), N += "=";
          break;
      }
      return N;
    }
    e.toByteArray = b, e.fromByteArray = S;
  })(x);
})(Ki);
const ue = /* @__PURE__ */ Mt(Ki);
var Ui = {};
const Te = 5, dt = 12, _e = 13, Le = 16, Ae = 17, he = 22, ti = 28, ii = 31, Ce = 33, at = 34, be = 35, Bt = 36, Pt = 37, gi = 38, Se = 39, Be = 40, Y = 41, Ke = 42, n = 0, s = 1, U = 2, Ni = 3, l = 4, Ue = [
  //OP   , CL    , CP    , QU    , GL    , NS    , EX    , SY    , IS    , PR    , PO    , NU    , AL    , HL    , ID    , IN    , HY    , BA    , BB    , B2    , ZW    , CM    , WJ    , H2    , H3    , JL    , JV    , JT    , RI    , EB    , EM    , ZWJ   , CB
  [
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    Ni,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l,
    l
  ],
  [
    n,
    l,
    l,
    s,
    s,
    l,
    l,
    l,
    l,
    s,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    l,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    l,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    l,
    U,
    l,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    l,
    U,
    l,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    s,
    n,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    s,
    s,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    n,
    s,
    l,
    l,
    l,
    n,
    n,
    s,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    n,
    s,
    l,
    l,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    l,
    U,
    l,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    l,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    l,
    U,
    l,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s,
    s
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    s,
    s,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    s,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    s,
    s,
    s,
    s,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    s,
    s,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    s,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    s,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    n,
    s,
    n,
    n,
    n,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    s,
    l,
    l,
    s,
    s,
    s,
    l,
    l,
    l,
    s,
    s,
    s,
    s,
    s,
    n,
    s,
    s,
    s,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ],
  [
    n,
    l,
    l,
    s,
    s,
    n,
    l,
    l,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    l,
    U,
    l,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    n,
    s,
    n
  ]
  // CB
], ge = ue.toByteArray("AAgOAAAAAAAQ4QAAAQ0P8vDtnQuMXUUZx+eyu7d7797d9m5bHoWltKVUlsjLWE0VJNigQoMVqkStEoNQQUl5GIo1KKmogEgqkKbBRki72lYabZMGKoGAjQRtJJDaCCIRiiigREBQS3z+xzOTnZ3O+3HOhd5NfpkzZx7fN9988zivu2M9hGwB28F94DnwEngd/Asc1EtIs9c/bIPDwCxwLDgezHcodyo4w5C+CCwBS8FnwSXgCnA1uFbI93XwbXAbWAfWgx+CzWAb+An4KfgFeAzsYWWfYuFz4CXwGvgb+Dfo6yNkEEwGh4CZYB44FpwI3g1OY+kfBItZOo2fB84Hy8DF4HJwNbiWpV8PVoO1LH4n2NRXyN+KcAd4kNVP9XsY4aPgcfAbsBfs6SniL4K/sPjfEf6HlanXCRkCw2BGvUh/keWfXS/CY+pFXs7x9XHmM94LTmWIeU2cgbxnS/k/B3kf86jDhU8L9V2E40vAFWAlWFUfb++NOL4F3C7JX4/4GiE+hvgWsF0oS7mXldspnN+F493gyXrh9xTav0cg3EvzgVfBG6wsmVSEkxBOBgdPGpd7JI6PnqRvJ68/xlbHof53gPeA94OzwLngk+ACsAwsByvASrAK3MB0Ws3CtQjvBJvAVrADPMDSHkb4CNijaccTwvnf4fiPEs8Lxy+D18A/QU8/xjgYBjPAbDAKTgYLwOngTHAO+EQ/8wuEF4EvsPiVCFf2+9tsFStzA8LVHuXXBsi6QyqzUYiPMR/7Mc7dAx7oL8bzw/3u/Bw8Bp4Az4AXwCtgHzsmDXP5fiF9iiVvly5d0sHngar16NKlS5cuXbp06fLmYlqHXrcd3ph4P0THUY3iXh49novju4S0tzfs5d+JPKewfAsRntZb3K9ZhOMlrO6lCC8An28U9+OuovcPcPxlVu5rCL/VmHh/iHIrzn3fIPu7SN8Axmg+8AOwEWwCm7tp3bRuWjetm5Y8bSu4B9zbKO6ZVsnORrVU3f4uXTqZ2H3sLoyx3eDXjfDndE9qyj6L838CfwVvgFpzYnof4oNgOhgBc8Fos9DrZIQLmtXPP1MmF6wGj4H+KXoWguvADkXaPil+YpuQy8Am8Ey7ODdtmJDF4HowBp4De6HDTNjhfHAHeBr0DBBy0kDxfPbcgSIusgrcWhtnJ8vL+TPix7UIOQtcBq4C28Cr4KRBnANbwSuDE+s50JgyNNFuXbp06XIgsXjIvPafjvXozKY+fVFz/z0LT1uCtKVSWbrOLWPnztG8e0Xfy7ol8XtZJi7WtG+5od2UFXQ/A12vUeS7jp27yVKHjdsU9lXB869TyNvAzt0lpP2oWbwLdjiO78bx/Sz+EMJHwK9Y/LcIfw+eZ3F67/Hl5vh9xX80J+rwX8SvRDhpgL17iPAQMHNArfPrqHPewLheI+AERV6efwV418B4nOZ/H+IfYHV8GOF5LJ3eAz0fx8sM9S0fUNud39O9CulfGZhY5huI3wzWgNvBelbHZoTbNPVpfYjKQpkHwUNgl0LWblbnk0LbbDxr0OMFpL3iqWdu9nWYPlVAWkXY39LnGdCkDbeqv1YNbfcMQ3t9oe8lzm6NH9N1ZB6Ln4BwfkJZJk7RyFnYKt6b/JDQXx9p5X+eFdqOjzM9P9MB/lUlFzr20aXIdzlY4dmn9F3YqtvoO76/2hp/D/xA5Zue88nNyL8GbFbs075X0tyUig3Qd2MCnf//HjnzpbsR3g9+1kHzzVjdnE71/qVBX9rGPUh/ysNWe1neFzvIDi5zAufV1sT0N0poR22wkFUfTOPfA4N2mbZ5fSrqOHSw+IbkSBbOGSzSRgf91/GTUWYBOB2cIZQ/G8cfBZ8CFwrnL8XxF8FKcA24jqXdiPA7Qr61OF7H4mMItwzuv2/YLth1ISt3Hzu3k4W7EH5JqPdRHD/O4k+z8A8IX5Lq3y7Z4nXE9xn6kX6vQ4bKfy+ok+hH+xf3hq9dnTTHhjKd2GmDuWA242iHMq4cC7A8kJ7i8o1+skSa7Jieo38HCWnoNjKFhdSFBxzpZ7QE6lI8N4S14aASZcryaV/WWHw66f6NHuCoxuQxmvM56GX9QMd8Q4D65ywGP+ZzRJuM+zQvx/MOS2VFeqQ4IXnH26zM9Xe6/E6D+4foAzzuajPZp8Qyw5ayZVDWuH0z0BtYRkeIDqH9KO9VbH1btd/lhNqCzvl8zeLnG0S/hnU6baHfpiuO6yy0rd+DHURo/zYF5H26j03rQsip2ndzz82u1z9N4VjWKWeb68Tedpt95HRVXp7H1R6p+/Wt4FPy/PpWwscOLRJ+PVWF/+W0iVyGzs18TIvXkOJ1Wxm66vSXz+vylenrZcj1ub439W+K8RNCGTJi2p/TJ1K23VaXr35tRpnzmjxequgfcfyk6B/TGBVlyedsNgpdd/h+W1U3P99QyFPNo1X3TwpM/WLTIWYfoBqXrv6iskHZ/RFr79R6hIyHBrH3f1nrUVnjP8SnZZ+rYtzr9Exld5MNbPNErusAPg+77u/eDOPftU9yj39TH7rezxd1LvsZQJlzkWlOirG/79zjMj/mtHUKu7vKy+3/LnXr9okyKedjX5/0He9iP/j63LwOQdarEVlfy8OO/Lqw023j6xcqmwxLiOd6heM2i9cV9LJy8jMJ23yQ+rpbfu7EQ/pXE8KYvUSqvVnb4XzZa6LrHMXHR+zcLvqWbm/Bn0/HzIs6fWPHoat8XfnDKmZGxRxeMbn2UqZ5Q94nmcZRbqqUXbZ8+lcjE+cPX11t814orvvAXNcG8vqj2vvk1MGn3anlj0bIT72v47bvE+Lc98T9b6r7AKn6j+8Duf7D0nnZx/j7Zjn0j9nbpSTndaLr9WNLivP+iN23xF7L+fqv6ZouFyb78jxVXvv5jJ9YUs9/sddO8h7KNg5jrhfaJGztT6G7KF+1d6yCmD5Kdb2fan60rSc552fZr3zeQ9DpnPp+Si5cx5Ktv2QfSzF/mMbWdOm46rFI4XstnU9xeqX4NKb7TKEdcr6pZOK3ID1k/LvFHkVczEuZLEDr499YqvqBym1aEHWgcvoYOtv0M91qQl5TfpO/in6rWx8OVpT1Wedkv3f5xom3T/xeR/6Gx6V86PWAOB4bBpqWdN+yTcVxjIyGRz/FrDGu6w/3d7kPm8StX8RyPu+uuvpNju/vTLJV37GpvoM0oZPnW87VLnL/5pDno1NoW1R6yedU6TyUv3u19a3KFnIbTLYz+ZCLP4T0tU1uivFgso0pnsJ/UtXvarNY28Xq5cvkBDrQP/E5ZaiuQwwfmTlsOiQRU1fMuqrDd/3ISSuwjOwXOfTyGUMpZIXq4GpLn3pUcdfzch2x7XO1u2uZHOPb1G6b3Xg9PH1IIWeEpJlPQtqos2EKW8b0u8rnuP1UeVLoXJb9be0uG9nnbchjU+XTszT5VeNBThPHnc5OKj1U9aj0GTHIVaGy1YhEWT4ixns00DT+XEzWn/7VAsIc63Cov3OdyhwjrnaqQqZvWKXdypRdlq+k8msZ031U+Rm4fA+3TtyeR9hwfW9G9yxDN0fZMN33F+9TE6md4hwoxumfaUzI9fN3PFT3xVV2msrQ3UsnChm6Nulk8TndpS28D3zX9tTIPsF/z7Am5OkTjm1tI1JZW74+4VgsZ0N3L1yXV3WeP5uR7TGHHdvC3JQlxybfpd22tDlk/2eofRK8TzrN/qnar/K/OUTth6I/+jAnEptNbPvFHP2gs40N3+dfMWtwqvVct7/wfd8gtQ7imifial9ZJ9/3IHLYU6eDj3+4PhsNhX+vwvcWLnu6kGfEMe8DuciPfUfGZB8X/7HJy/Gefe5n+VRGFd/wyP2ta7/LO4yh/sbLV/k9lev6kfO9Dt/5U67b1/6u/epqB1U9Me23jfHY9sscAg4tkbLl+e4/U36rJ9ddxfd6sg5vq5ice42Wpk/pb9FOJ36/W9tpv4kbC79nUbZceX8Zu6/qJ+P3WvhvA8v3reh7Jbn2d6rrNC7XNZTLma4Ba0JI9efX2uLzF5scG/w9UNU1ZxW+ymUfzELeTllXlQ1rUuhzjS5fp9c964iFBOqeSz63bU065nZKdU+mDEz3qHIjjifquw0pnb/raRtvrnsYcb46ihT3taoYz6brdNW9l6rWRnE/navdPn1XlR1km7hcz1WlH/elKuSOSvLLuE8U6m8uzwRdfcGl73VyTHuyMvzJ1Sa2cWDTP/Z63Kc94n2B1PYr24dz1JlyHLlcP+S4B6vD1c9EW4q2LWstCvUjeVy63k/LMYdUNd5D1xQfvVTzX1VjkMsUv88N8VH5fReVn/Fjn++/h6X6Q8a6b1/q3g/i/ewi0/Scs8zxXeV6mWIOUPlPzBgdFerW+bZrm2P18dnjuK6HunEp+rHvPMXbr+sHVb/lnL+pTP57jPw9Cvk3PW178JD9qChfzuvTf7Htl38L1QUf/VKu9SFjwWbTWPvFEvu7Uq76y7+31g6QlYPc669pbsm9Xur2LWI9Pu8ypfDXqm3A2z8s1FWGn4ntL9NfQu2oSlftX9uetvTtv7J8Ql4zxfXGZ3zk8PeQ9w59x2uMfqI8/q5eKh/l9cb2rwsu9rSNl06ZP2Pmxtz+rNMx93yno0n2/82rVH7rQ+y9P15H6FyRun9ViH81ATmffI7nJ5r8uXXW6enbP6b/B8/l5OifVHYLnb9S39s2zcc+Ph+rh8+eQgVPS72elzGWY/tUtbbabBpDiI7yN1q6/4th2y+ErAc5+9BVvu/7KamJbWNZeuqI/R4tRf+YyD1HmOZM1bMV3/14Sn10c0Xu+Sj1nOXb5jL73ncdy02uvlXZNde65dOHYl7Vs4KYuS6FzWLn2zJlpZqPXPVPOa5yzKOyn1VhT9lmMfdbfH7D11Wf2PXN5h9y+dD287+qxgSnaYmnIrRtIb8pJe6/Uv9OVer6Whn0zfGO/BEloZI9ojmfAlUflClDd178bTmVHVTpZXOkAlk/lb42UujmI89HH5V+cl7XtowY6vTxLVWok6UrGzoGTHN+bB+6ri05687VNpvfuvRfaP2uMlNQth1D5JjGelm/8yn+9p3p/7qk9gnfeddXZmq/Sm333PJT659Kv1zjNbZ9uv2Oi//67CV8/N1nj1DmviyXDNVeJkaeaX8UsyesYg8cu2+NvdaPfb+lLDu5tvt/"), Ne = new Re(ge), ei = function(x) {
  switch (x) {
    case Ce:
      return dt;
    case Se:
    case Be:
    case Ke:
      return dt;
    case be:
      return Te;
    default:
      return x;
  }
}, ri = function(x) {
  switch (x) {
    case Pt:
    case gi:
      return at;
    case Y:
      return he;
    default:
      return x;
  }
};
class Kt {
  constructor(t, e = !1) {
    this.position = t, this.required = e;
  }
}
class De {
  nextCodePoint() {
    const t = this.string.charCodeAt(this.pos++), e = this.string.charCodeAt(this.pos);
    return 55296 <= t && t <= 56319 && 56320 <= e && e <= 57343 ? (this.pos++, (t - 55296) * 1024 + (e - 56320) + 65536) : t;
  }
  nextCharClass() {
    return ei(Ne.get(this.nextCodePoint()));
  }
  getSimpleBreak() {
    switch (this.nextClass) {
      case Y:
        return !1;
      case at:
      case Pt:
      case gi:
        return this.curClass = at, !1;
      case Bt:
        return this.curClass = Bt, !1;
    }
    return null;
  }
  getPairTableBreak(t) {
    let e = !1;
    switch (Ue[this.curClass][this.nextClass]) {
      case n:
        e = !0;
        break;
      case s:
        e = t === Y;
        break;
      case U:
        if (e = t === Y, !e)
          return e = !1, e;
        break;
      case Ni:
        if (t !== Y) return e;
        break;
    }
    return this.LB8a && (e = !1), this.LB21a && (this.curClass === Le || this.curClass === Ae) ? (e = !1, this.LB21a = !1) : this.LB21a = this.curClass === _e, this.curClass === ti ? (this.LB30a++, this.LB30a == 2 && this.nextClass === ti && (e = !0, this.LB30a = 0)) : this.LB30a = 0, this.curClass = this.nextClass, e;
  }
  nextBreak() {
    if (this.curClass == null) {
      let t = this.nextCharClass();
      this.curClass = ri(t), this.nextClass = t, this.LB8a = t === ii, this.LB30a = 0;
    }
    for (; this.pos < this.string.length; ) {
      this.lastPos = this.pos;
      const t = this.nextClass;
      if (this.nextClass = this.nextCharClass(), this.curClass === at || this.curClass === Bt && this.nextClass !== Pt)
        return this.curClass = ri(ei(this.nextClass)), new Kt(this.lastPos, !0);
      let e = this.getSimpleBreak();
      if (e === null && (e = this.getPairTableBreak(t)), this.LB8a = this.nextClass === ii, e) return new Kt(this.lastPos);
    }
    return this.lastPos < this.string.length ? (this.lastPos = this.string.length, new Kt(this.string.length)) : null;
  }
  constructor(t) {
    this.string = t, this.pos = 0, this.lastPos = 0, this.curClass = null, this.nextClass = null, this.LB8a = !1, this.LB21a = !1, this.LB30a = 0;
  }
}
Ui = De;
var Di = {}, Ft = {}, Ht = {};
(function(x) {
  Object.defineProperty(x, "__esModule", { value: !0 }), x.EXTENDED_PICTOGRAPHIC = x.CLUSTER_BREAK = void 0, function(t) {
    t[t.CR = 0] = "CR", t[t.LF = 1] = "LF", t[t.CONTROL = 2] = "CONTROL", t[t.EXTEND = 3] = "EXTEND", t[t.REGIONAL_INDICATOR = 4] = "REGIONAL_INDICATOR", t[t.SPACINGMARK = 5] = "SPACINGMARK", t[t.L = 6] = "L", t[t.V = 7] = "V", t[t.T = 8] = "T", t[t.LV = 9] = "LV", t[t.LVT = 10] = "LVT", t[t.OTHER = 11] = "OTHER", t[t.PREPEND = 12] = "PREPEND", t[t.E_BASE = 13] = "E_BASE", t[t.E_MODIFIER = 14] = "E_MODIFIER", t[t.ZWJ = 15] = "ZWJ", t[t.GLUE_AFTER_ZWJ = 16] = "GLUE_AFTER_ZWJ", t[t.E_BASE_GAZ = 17] = "E_BASE_GAZ";
  }(x.CLUSTER_BREAK || (x.CLUSTER_BREAK = {})), x.EXTENDED_PICTOGRAPHIC = 101;
})(Ht);
var zt = {};
Object.defineProperty(zt, "__esModule", { value: !0 });
const K = Ht, y = 0, Ut = 1, Ve = 2, pe = 3, me = 4;
class Ie {
  /**
   * Check if the the character at the position {pos} of the string is surrogate
   * @param str {string}
   * @param pos {number}
   * @returns {boolean}
   */
  static isSurrogate(t, e) {
    return 55296 <= t.charCodeAt(e) && t.charCodeAt(e) <= 56319 && 56320 <= t.charCodeAt(e + 1) && t.charCodeAt(e + 1) <= 57343;
  }
  /**
   * The String.prototype.codePointAt polyfill
   * Private function, gets a Unicode code point from a JavaScript UTF-16 string
   * handling surrogate pairs appropriately
   * @param str {string}
   * @param idx {number}
   * @returns {number}
   */
  static codePointAt(t, e) {
    e === void 0 && (e = 0);
    const r = t.charCodeAt(e);
    if (55296 <= r && r <= 56319 && e < t.length - 1) {
      const f = r, E = t.charCodeAt(e + 1);
      return 56320 <= E && E <= 57343 ? (f - 55296) * 1024 + (E - 56320) + 65536 : f;
    }
    if (56320 <= r && r <= 57343 && e >= 1) {
      const f = t.charCodeAt(e - 1), E = r;
      return 55296 <= f && f <= 56319 ? (f - 55296) * 1024 + (E - 56320) + 65536 : E;
    }
    return r;
  }
  //
  /**
   * Private function, returns whether a break is allowed between the two given grapheme breaking classes
   * Implemented the UAX #29 3.1.1 Grapheme Cluster Boundary Rules on extended grapheme clusters
   * @param start {number}
   * @param mid {Array<number>}
   * @param end {number}
   * @param startEmoji {number}
   * @param midEmoji {Array<number>}
   * @param endEmoji {number}
   * @returns {number}
   */
  static shouldBreak(t, e, r, f, E, a) {
    const u = [t].concat(e).concat([r]), R = [f].concat(E).concat([a]), T = u[u.length - 2], _ = r, L = a, b = u.lastIndexOf(K.CLUSTER_BREAK.REGIONAL_INDICATOR);
    if (b > 0 && u.slice(1, b).every(function(A) {
      return A === K.CLUSTER_BREAK.REGIONAL_INDICATOR;
    }) && [K.CLUSTER_BREAK.PREPEND, K.CLUSTER_BREAK.REGIONAL_INDICATOR].indexOf(T) === -1)
      return u.filter(function(A) {
        return A === K.CLUSTER_BREAK.REGIONAL_INDICATOR;
      }).length % 2 === 1 ? pe : me;
    if (T === K.CLUSTER_BREAK.CR && _ === K.CLUSTER_BREAK.LF)
      return y;
    if (T === K.CLUSTER_BREAK.CONTROL || T === K.CLUSTER_BREAK.CR || T === K.CLUSTER_BREAK.LF)
      return Ut;
    if (_ === K.CLUSTER_BREAK.CONTROL || _ === K.CLUSTER_BREAK.CR || _ === K.CLUSTER_BREAK.LF)
      return Ut;
    if (T === K.CLUSTER_BREAK.L && (_ === K.CLUSTER_BREAK.L || _ === K.CLUSTER_BREAK.V || _ === K.CLUSTER_BREAK.LV || _ === K.CLUSTER_BREAK.LVT))
      return y;
    if ((T === K.CLUSTER_BREAK.LV || T === K.CLUSTER_BREAK.V) && (_ === K.CLUSTER_BREAK.V || _ === K.CLUSTER_BREAK.T))
      return y;
    if ((T === K.CLUSTER_BREAK.LVT || T === K.CLUSTER_BREAK.T) && _ === K.CLUSTER_BREAK.T)
      return y;
    if (_ === K.CLUSTER_BREAK.EXTEND || _ === K.CLUSTER_BREAK.ZWJ)
      return y;
    if (_ === K.CLUSTER_BREAK.SPACINGMARK)
      return y;
    if (T === K.CLUSTER_BREAK.PREPEND)
      return y;
    const S = R.slice(0, -1).lastIndexOf(K.EXTENDED_PICTOGRAPHIC);
    return S !== -1 && R[S] === K.EXTENDED_PICTOGRAPHIC && u.slice(S + 1, -2).every(function(A) {
      return A === K.CLUSTER_BREAK.EXTEND;
    }) && T === K.CLUSTER_BREAK.ZWJ && L === K.EXTENDED_PICTOGRAPHIC ? y : e.indexOf(K.CLUSTER_BREAK.REGIONAL_INDICATOR) !== -1 ? Ve : T === K.CLUSTER_BREAK.REGIONAL_INDICATOR && _ === K.CLUSTER_BREAK.REGIONAL_INDICATOR ? y : Ut;
  }
}
zt.default = Ie;
var Wt = {};
Object.defineProperty(Wt, "__esModule", { value: !0 });
class Pe {
  constructor(t, e) {
    this._index = 0, this._str = t, this._nextBreak = e;
  }
  [Symbol.iterator]() {
    return this;
  }
  next() {
    let t;
    if ((t = this._nextBreak(this._str, this._index)) < this._str.length) {
      const e = this._str.slice(this._index, t);
      return this._index = t, { value: e, done: !1 };
    }
    if (this._index < this._str.length) {
      const e = this._str.slice(this._index);
      return this._index = this._str.length, { value: e, done: !1 };
    }
    return { value: void 0, done: !0 };
  }
}
Wt.default = Pe;
var Vi = ut && ut.__importDefault || function(x) {
  return x && x.__esModule ? x : { default: x };
};
Object.defineProperty(Ft, "__esModule", { value: !0 });
const i = Ht, rt = Vi(zt), ve = Vi(Wt);
class O {
  /**
   * Returns the next grapheme break in the string after the given index
   * @param string {string}
   * @param index {number}
   * @returns {number}
   */
  static nextBreak(t, e) {
    if (e === void 0 && (e = 0), e < 0)
      return 0;
    if (e >= t.length - 1)
      return t.length;
    const r = rt.default.codePointAt(t, e), f = O.getGraphemeBreakProperty(r), E = O.getEmojiProperty(r), a = [], u = [];
    for (let R = e + 1; R < t.length; R++) {
      if (rt.default.isSurrogate(t, R - 1))
        continue;
      const T = rt.default.codePointAt(t, R), _ = O.getGraphemeBreakProperty(T), L = O.getEmojiProperty(T);
      if (rt.default.shouldBreak(f, a, _, E, u, L))
        return R;
      a.push(_), u.push(L);
    }
    return t.length;
  }
  /**
   * Breaks the given string into an array of grapheme clusters
   * @param str {string}
   * @returns {string[]}
   */
  splitGraphemes(t) {
    const e = [];
    let r = 0, f;
    for (; (f = O.nextBreak(t, r)) < t.length; )
      e.push(t.slice(r, f)), r = f;
    return r < t.length && e.push(t.slice(r)), e;
  }
  /**
   * Returns an iterator of grapheme clusters in the given string
   * @param str {string}
   * @returns {GraphemerIterator}
   */
  iterateGraphemes(t) {
    return new ve.default(t, O.nextBreak);
  }
  /**
   * Returns the number of grapheme clusters in the given string
   * @param str {string}
   * @returns {number}
   */
  countGraphemes(t) {
    let e = 0, r = 0, f;
    for (; (f = O.nextBreak(t, r)) < t.length; )
      r = f, e++;
    return r < t.length && e++, e;
  }
  /**
   * Given a Unicode code point, determines this symbol's grapheme break property
   * @param code {number} Unicode code point
   * @returns {number}
   */
  static getGraphemeBreakProperty(t) {
    if (t < 48905) {
      if (t < 44116) {
        if (t < 4141) {
          if (t < 2818) {
            if (t < 2363)
              if (t < 1759) {
                if (t < 1471) {
                  if (t < 127) {
                    if (t < 11) {
                      if (t < 10) {
                        if (0 <= t && t <= 9)
                          return i.CLUSTER_BREAK.CONTROL;
                      } else if (t === 10)
                        return i.CLUSTER_BREAK.LF;
                    } else if (t < 13) {
                      if (11 <= t && t <= 12)
                        return i.CLUSTER_BREAK.CONTROL;
                    } else if (t < 14) {
                      if (t === 13)
                        return i.CLUSTER_BREAK.CR;
                    } else if (14 <= t && t <= 31)
                      return i.CLUSTER_BREAK.CONTROL;
                  } else if (t < 768) {
                    if (t < 173) {
                      if (127 <= t && t <= 159)
                        return i.CLUSTER_BREAK.CONTROL;
                    } else if (t === 173)
                      return i.CLUSTER_BREAK.CONTROL;
                  } else if (t < 1155) {
                    if (768 <= t && t <= 879)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 1425) {
                    if (1155 <= t && t <= 1161)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (1425 <= t && t <= 1469)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 1552) {
                  if (t < 1476) {
                    if (t < 1473) {
                      if (t === 1471)
                        return i.CLUSTER_BREAK.EXTEND;
                    } else if (1473 <= t && t <= 1474)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 1479) {
                    if (1476 <= t && t <= 1477)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 1536) {
                    if (t === 1479)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (1536 <= t && t <= 1541)
                    return i.CLUSTER_BREAK.PREPEND;
                } else if (t < 1648) {
                  if (t < 1564) {
                    if (1552 <= t && t <= 1562)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 1611) {
                    if (t === 1564)
                      return i.CLUSTER_BREAK.CONTROL;
                  } else if (1611 <= t && t <= 1631)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 1750) {
                  if (t === 1648)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 1757) {
                  if (1750 <= t && t <= 1756)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 1757)
                  return i.CLUSTER_BREAK.PREPEND;
              } else if (t < 2075) {
                if (t < 1840)
                  if (t < 1770) {
                    if (t < 1767) {
                      if (1759 <= t && t <= 1764)
                        return i.CLUSTER_BREAK.EXTEND;
                    } else if (1767 <= t && t <= 1768)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 1807) {
                    if (1770 <= t && t <= 1773)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else {
                    if (t === 1807)
                      return i.CLUSTER_BREAK.PREPEND;
                    if (t === 1809)
                      return i.CLUSTER_BREAK.EXTEND;
                  }
                else if (t < 2027) {
                  if (t < 1958) {
                    if (1840 <= t && t <= 1866)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (1958 <= t && t <= 1968)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2045) {
                  if (2027 <= t && t <= 2035)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2070) {
                  if (t === 2045)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (2070 <= t && t <= 2073)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2200) {
                if (t < 2089) {
                  if (t < 2085) {
                    if (2075 <= t && t <= 2083)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (2085 <= t && t <= 2087)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2137) {
                  if (2089 <= t && t <= 2093)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2192) {
                  if (2137 <= t && t <= 2139)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (2192 <= t && t <= 2193)
                  return i.CLUSTER_BREAK.PREPEND;
              } else if (t < 2275) {
                if (t < 2250) {
                  if (2200 <= t && t <= 2207)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2274) {
                  if (2250 <= t && t <= 2273)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 2274)
                  return i.CLUSTER_BREAK.PREPEND;
              } else if (t < 2307) {
                if (2275 <= t && t <= 2306)
                  return i.CLUSTER_BREAK.EXTEND;
              } else {
                if (t === 2307)
                  return i.CLUSTER_BREAK.SPACINGMARK;
                if (t === 2362)
                  return i.CLUSTER_BREAK.EXTEND;
              }
            else if (t < 2561) {
              if (t < 2434) {
                if (t < 2381) {
                  if (t < 2366) {
                    if (t === 2363)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                    if (t === 2364)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 2369) {
                    if (2366 <= t && t <= 2368)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                  } else if (t < 2377) {
                    if (2369 <= t && t <= 2376)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (2377 <= t && t <= 2380)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 2385) {
                  if (t < 2382) {
                    if (t === 2381)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (2382 <= t && t <= 2383)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 2402) {
                  if (2385 <= t && t <= 2391)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2433) {
                  if (2402 <= t && t <= 2403)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 2433)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2503) {
                if (t < 2494) {
                  if (t < 2492) {
                    if (2434 <= t && t <= 2435)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                  } else if (t === 2492)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2495) {
                  if (t === 2494)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2497) {
                  if (2495 <= t && t <= 2496)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (2497 <= t && t <= 2500)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2519) {
                if (t < 2507) {
                  if (2503 <= t && t <= 2504)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 2509) {
                  if (2507 <= t && t <= 2508)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t === 2509)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2530) {
                if (t === 2519)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2558) {
                if (2530 <= t && t <= 2531)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t === 2558)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 2691) {
              if (t < 2631) {
                if (t < 2620) {
                  if (t < 2563) {
                    if (2561 <= t && t <= 2562)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t === 2563)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 2622) {
                  if (t === 2620)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2625) {
                  if (2622 <= t && t <= 2624)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (2625 <= t && t <= 2626)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2672) {
                if (t < 2635) {
                  if (2631 <= t && t <= 2632)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2641) {
                  if (2635 <= t && t <= 2637)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 2641)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2677) {
                if (2672 <= t && t <= 2673)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2689) {
                if (t === 2677)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (2689 <= t && t <= 2690)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 2761) {
              if (t < 2750) {
                if (t === 2691)
                  return i.CLUSTER_BREAK.SPACINGMARK;
                if (t === 2748)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 2753) {
                if (2750 <= t && t <= 2752)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 2759) {
                if (2753 <= t && t <= 2757)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (2759 <= t && t <= 2760)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 2786) {
              if (t < 2763) {
                if (t === 2761)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 2765) {
                if (2763 <= t && t <= 2764)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t === 2765)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 2810) {
              if (2786 <= t && t <= 2787)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 2817) {
              if (2810 <= t && t <= 2815)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t === 2817)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 3315) {
            if (t < 3076) {
              if (t < 2946) {
                if (t < 2887) {
                  if (t < 2878) {
                    if (t < 2876) {
                      if (2818 <= t && t <= 2819)
                        return i.CLUSTER_BREAK.SPACINGMARK;
                    } else if (t === 2876)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 2880) {
                    if (2878 <= t && t <= 2879)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 2881) {
                    if (t === 2880)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                  } else if (2881 <= t && t <= 2884)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2893) {
                  if (t < 2891) {
                    if (2887 <= t && t <= 2888)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                  } else if (2891 <= t && t <= 2892)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 2901) {
                  if (t === 2893)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 2914) {
                  if (2901 <= t && t <= 2903)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (2914 <= t && t <= 2915)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3014) {
                if (t < 3007) {
                  if (t === 2946 || t === 3006)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 3008) {
                  if (t === 3007)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 3009) {
                  if (t === 3008)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (3009 <= t && t <= 3010)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 3031) {
                if (t < 3018) {
                  if (3014 <= t && t <= 3016)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 3021) {
                  if (3018 <= t && t <= 3020)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t === 3021)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3072) {
                if (t === 3031)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3073) {
                if (t === 3072)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (3073 <= t && t <= 3075)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 3262) {
              if (t < 3146) {
                if (t < 3134) {
                  if (t === 3076 || t === 3132)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 3137) {
                  if (3134 <= t && t <= 3136)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 3142) {
                  if (3137 <= t && t <= 3140)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (3142 <= t && t <= 3144)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3201) {
                if (t < 3157) {
                  if (3146 <= t && t <= 3149)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 3170) {
                  if (3157 <= t && t <= 3158)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (3170 <= t && t <= 3171)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3202) {
                if (t === 3201)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3260) {
                if (3202 <= t && t <= 3203)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t === 3260)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 3270) {
              if (t < 3264) {
                if (t === 3262)
                  return i.CLUSTER_BREAK.SPACINGMARK;
                if (t === 3263)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3266) {
                if (3264 <= t && t <= 3265)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 3267) {
                if (t === 3266)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (3267 <= t && t <= 3268)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 3276) {
              if (t < 3271) {
                if (t === 3270)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3274) {
                if (3271 <= t && t <= 3272)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (3274 <= t && t <= 3275)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 3285) {
              if (3276 <= t && t <= 3277)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 3298) {
              if (3285 <= t && t <= 3286)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (3298 <= t && t <= 3299)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 3551) {
            if (t < 3406) {
              if (t < 3391) {
                if (t < 3330) {
                  if (t < 3328) {
                    if (t === 3315)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                  } else if (3328 <= t && t <= 3329)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 3387) {
                  if (3330 <= t && t <= 3331)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 3390) {
                  if (3387 <= t && t <= 3388)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 3390)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3398) {
                if (t < 3393) {
                  if (3391 <= t && t <= 3392)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (3393 <= t && t <= 3396)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3402) {
                if (3398 <= t && t <= 3400)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 3405) {
                if (3402 <= t && t <= 3404)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t === 3405)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 3530) {
              if (t < 3426) {
                if (t === 3406)
                  return i.CLUSTER_BREAK.PREPEND;
                if (t === 3415)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3457) {
                if (3426 <= t && t <= 3427)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3458) {
                if (t === 3457)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (3458 <= t && t <= 3459)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 3538) {
              if (t < 3535) {
                if (t === 3530)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3536) {
                if (t === 3535)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (3536 <= t && t <= 3537)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 3542) {
              if (3538 <= t && t <= 3540)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 3544) {
              if (t === 3542)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (3544 <= t && t <= 3550)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 3893) {
            if (t < 3655) {
              if (t < 3633) {
                if (t < 3570) {
                  if (t === 3551)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (3570 <= t && t <= 3571)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 3635) {
                if (t === 3633)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 3636) {
                if (t === 3635)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (3636 <= t && t <= 3642)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 3764)
              if (t < 3761) {
                if (3655 <= t && t <= 3662)
                  return i.CLUSTER_BREAK.EXTEND;
              } else {
                if (t === 3761)
                  return i.CLUSTER_BREAK.EXTEND;
                if (t === 3763)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              }
            else if (t < 3784) {
              if (3764 <= t && t <= 3772)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 3864) {
              if (3784 <= t && t <= 3790)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (3864 <= t && t <= 3865)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 3967) {
            if (t < 3897) {
              if (t === 3893 || t === 3895)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 3902) {
              if (t === 3897)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 3953) {
              if (3902 <= t && t <= 3903)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (3953 <= t && t <= 3966)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 3981) {
            if (t < 3968) {
              if (t === 3967)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 3974) {
              if (3968 <= t && t <= 3972)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (3974 <= t && t <= 3975)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 3993) {
            if (3981 <= t && t <= 3991)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 4038) {
            if (3993 <= t && t <= 4028)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t === 4038)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 7204) {
          if (t < 6448) {
            if (t < 5938) {
              if (t < 4226) {
                if (t < 4157) {
                  if (t < 4146) {
                    if (t < 4145) {
                      if (4141 <= t && t <= 4144)
                        return i.CLUSTER_BREAK.EXTEND;
                    } else if (t === 4145)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                  } else if (t < 4153) {
                    if (4146 <= t && t <= 4151)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t < 4155) {
                    if (4153 <= t && t <= 4154)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (4155 <= t && t <= 4156)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 4184) {
                  if (t < 4182) {
                    if (4157 <= t && t <= 4158)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (4182 <= t && t <= 4183)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 4190) {
                  if (4184 <= t && t <= 4185)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 4209) {
                  if (4190 <= t && t <= 4192)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (4209 <= t && t <= 4212)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 4352) {
                if (t < 4229) {
                  if (t === 4226)
                    return i.CLUSTER_BREAK.EXTEND;
                  if (t === 4228)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 4237) {
                  if (4229 <= t && t <= 4230)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 4237 || t === 4253)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 4957) {
                if (t < 4448) {
                  if (4352 <= t && t <= 4447)
                    return i.CLUSTER_BREAK.L;
                } else if (t < 4520) {
                  if (4448 <= t && t <= 4519)
                    return i.CLUSTER_BREAK.V;
                } else if (4520 <= t && t <= 4607)
                  return i.CLUSTER_BREAK.T;
              } else if (t < 5906) {
                if (4957 <= t && t <= 4959)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 5909) {
                if (5906 <= t && t <= 5908)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t === 5909)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 6089) {
              if (t < 6070) {
                if (t < 5970) {
                  if (t < 5940) {
                    if (5938 <= t && t <= 5939)
                      return i.CLUSTER_BREAK.EXTEND;
                  } else if (t === 5940)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 6002) {
                  if (5970 <= t && t <= 5971)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 6068) {
                  if (6002 <= t && t <= 6003)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (6068 <= t && t <= 6069)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6078) {
                if (t < 6071) {
                  if (t === 6070)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (6071 <= t && t <= 6077)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6086) {
                if (6078 <= t && t <= 6085)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 6087) {
                if (t === 6086)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (6087 <= t && t <= 6088)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 6277)
              if (t < 6155) {
                if (t < 6109) {
                  if (6089 <= t && t <= 6099)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 6109)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6158) {
                if (6155 <= t && t <= 6157)
                  return i.CLUSTER_BREAK.EXTEND;
              } else {
                if (t === 6158)
                  return i.CLUSTER_BREAK.CONTROL;
                if (t === 6159)
                  return i.CLUSTER_BREAK.EXTEND;
              }
            else if (t < 6435) {
              if (t < 6313) {
                if (6277 <= t && t <= 6278)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6432) {
                if (t === 6313)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (6432 <= t && t <= 6434)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 6439) {
              if (6435 <= t && t <= 6438)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 6441) {
              if (6439 <= t && t <= 6440)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (6441 <= t && t <= 6443)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 6971) {
            if (t < 6744)
              if (t < 6681) {
                if (t < 6451) {
                  if (t < 6450) {
                    if (6448 <= t && t <= 6449)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                  } else if (t === 6450)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 6457) {
                  if (6451 <= t && t <= 6456)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 6679) {
                  if (6457 <= t && t <= 6459)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (6679 <= t && t <= 6680)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6741) {
                if (t < 6683) {
                  if (6681 <= t && t <= 6682)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t === 6683)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6742) {
                if (t === 6741)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else {
                if (t === 6742)
                  return i.CLUSTER_BREAK.EXTEND;
                if (t === 6743)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              }
            else if (t < 6771) {
              if (t < 6754) {
                if (t < 6752) {
                  if (6744 <= t && t <= 6750)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 6752)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6757) {
                if (t === 6754)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6765) {
                if (6757 <= t && t <= 6764)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (6765 <= t && t <= 6770)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 6912) {
              if (t < 6783) {
                if (6771 <= t && t <= 6780)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6832) {
                if (t === 6783)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (6832 <= t && t <= 6862)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 6916) {
              if (6912 <= t && t <= 6915)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 6964) {
              if (t === 6916)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (6964 <= t && t <= 6970)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 7080) {
            if (t < 7019) {
              if (t < 6973) {
                if (t === 6971)
                  return i.CLUSTER_BREAK.SPACINGMARK;
                if (t === 6972)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 6978) {
                if (6973 <= t && t <= 6977)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 6979) {
                if (t === 6978)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (6979 <= t && t <= 6980)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 7073) {
              if (t < 7040) {
                if (7019 <= t && t <= 7027)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 7042) {
                if (7040 <= t && t <= 7041)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t === 7042)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 7074) {
              if (t === 7073)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 7078) {
              if (7074 <= t && t <= 7077)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (7078 <= t && t <= 7079)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 7144)
            if (t < 7083) {
              if (t < 7082) {
                if (7080 <= t && t <= 7081)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t === 7082)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 7142) {
              if (7083 <= t && t <= 7085)
                return i.CLUSTER_BREAK.EXTEND;
            } else {
              if (t === 7142)
                return i.CLUSTER_BREAK.EXTEND;
              if (t === 7143)
                return i.CLUSTER_BREAK.SPACINGMARK;
            }
          else if (t < 7150) {
            if (t < 7146) {
              if (7144 <= t && t <= 7145)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 7149) {
              if (7146 <= t && t <= 7148)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t === 7149)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 7151) {
            if (t === 7150)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 7154) {
            if (7151 <= t && t <= 7153)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (7154 <= t && t <= 7155)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 43346) {
          if (t < 11647) {
            if (t < 7415) {
              if (t < 7380) {
                if (t < 7220) {
                  if (t < 7212) {
                    if (7204 <= t && t <= 7211)
                      return i.CLUSTER_BREAK.SPACINGMARK;
                  } else if (7212 <= t && t <= 7219)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t < 7222) {
                  if (7220 <= t && t <= 7221)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (t < 7376) {
                  if (7222 <= t && t <= 7223)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (7376 <= t && t <= 7378)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 7394) {
                if (t < 7393) {
                  if (7380 <= t && t <= 7392)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 7393)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 7405) {
                if (7394 <= t && t <= 7400)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t === 7405 || t === 7412)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 8205)
              if (t < 7616) {
                if (t < 7416) {
                  if (t === 7415)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (7416 <= t && t <= 7417)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 8203) {
                if (7616 <= t && t <= 7679)
                  return i.CLUSTER_BREAK.EXTEND;
              } else {
                if (t === 8203)
                  return i.CLUSTER_BREAK.CONTROL;
                if (t === 8204)
                  return i.CLUSTER_BREAK.EXTEND;
              }
            else if (t < 8288) {
              if (t < 8206) {
                if (t === 8205)
                  return i.CLUSTER_BREAK.ZWJ;
              } else if (t < 8232) {
                if (8206 <= t && t <= 8207)
                  return i.CLUSTER_BREAK.CONTROL;
              } else if (8232 <= t && t <= 8238)
                return i.CLUSTER_BREAK.CONTROL;
            } else if (t < 8400) {
              if (8288 <= t && t <= 8303)
                return i.CLUSTER_BREAK.CONTROL;
            } else if (t < 11503) {
              if (8400 <= t && t <= 8432)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (11503 <= t && t <= 11505)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 43043) {
            if (t < 42612) {
              if (t < 12330) {
                if (t < 11744) {
                  if (t === 11647)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (11744 <= t && t <= 11775)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 12441) {
                if (12330 <= t && t <= 12335)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 42607) {
                if (12441 <= t && t <= 12442)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (42607 <= t && t <= 42610)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 43010) {
              if (t < 42654) {
                if (42612 <= t && t <= 42621)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 42736) {
                if (42654 <= t && t <= 42655)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (42736 <= t && t <= 42737)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 43014) {
              if (t === 43010)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t === 43014 || t === 43019)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 43188) {
            if (t < 43047) {
              if (t < 43045) {
                if (43043 <= t && t <= 43044)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (43045 <= t && t <= 43046)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 43052) {
              if (t === 43047)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 43136) {
              if (t === 43052)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (43136 <= t && t <= 43137)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 43263) {
            if (t < 43204) {
              if (43188 <= t && t <= 43203)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 43232) {
              if (43204 <= t && t <= 43205)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (43232 <= t && t <= 43249)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 43302) {
            if (t === 43263)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 43335) {
            if (43302 <= t && t <= 43309)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (43335 <= t && t <= 43345)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 43698) {
          if (t < 43493) {
            if (t < 43444)
              if (t < 43392) {
                if (t < 43360) {
                  if (43346 <= t && t <= 43347)
                    return i.CLUSTER_BREAK.SPACINGMARK;
                } else if (43360 <= t && t <= 43388)
                  return i.CLUSTER_BREAK.L;
              } else if (t < 43395) {
                if (43392 <= t && t <= 43394)
                  return i.CLUSTER_BREAK.EXTEND;
              } else {
                if (t === 43395)
                  return i.CLUSTER_BREAK.SPACINGMARK;
                if (t === 43443)
                  return i.CLUSTER_BREAK.EXTEND;
              }
            else if (t < 43450) {
              if (t < 43446) {
                if (43444 <= t && t <= 43445)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (43446 <= t && t <= 43449)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 43452) {
              if (43450 <= t && t <= 43451)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 43454) {
              if (43452 <= t && t <= 43453)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (43454 <= t && t <= 43456)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 43573) {
            if (t < 43567) {
              if (t < 43561) {
                if (t === 43493)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (43561 <= t && t <= 43566)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 43569) {
              if (43567 <= t && t <= 43568)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 43571) {
              if (43569 <= t && t <= 43570)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (43571 <= t && t <= 43572)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 43597) {
            if (t < 43587) {
              if (43573 <= t && t <= 43574)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t === 43587 || t === 43596)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 43644) {
            if (t === 43597)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t === 43644 || t === 43696)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 44006) {
          if (t < 43756)
            if (t < 43710) {
              if (t < 43703) {
                if (43698 <= t && t <= 43700)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (43703 <= t && t <= 43704)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 43713) {
              if (43710 <= t && t <= 43711)
                return i.CLUSTER_BREAK.EXTEND;
            } else {
              if (t === 43713)
                return i.CLUSTER_BREAK.EXTEND;
              if (t === 43755)
                return i.CLUSTER_BREAK.SPACINGMARK;
            }
          else if (t < 43766) {
            if (t < 43758) {
              if (43756 <= t && t <= 43757)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 43765) {
              if (43758 <= t && t <= 43759)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t === 43765)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 44003) {
            if (t === 43766)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 44005) {
            if (44003 <= t && t <= 44004)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t === 44005)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 44032)
          if (t < 44009) {
            if (t < 44008) {
              if (44006 <= t && t <= 44007)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t === 44008)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 44012) {
            if (44009 <= t && t <= 44010)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else {
            if (t === 44012)
              return i.CLUSTER_BREAK.SPACINGMARK;
            if (t === 44013)
              return i.CLUSTER_BREAK.EXTEND;
          }
        else if (t < 44061) {
          if (t < 44033) {
            if (t === 44032)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 44060) {
            if (44033 <= t && t <= 44059)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 44060)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 44088) {
          if (44061 <= t && t <= 44087)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 44089) {
          if (t === 44088)
            return i.CLUSTER_BREAK.LV;
        } else if (44089 <= t && t <= 44115)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 46497) {
        if (t < 45293) {
          if (t < 44704) {
            if (t < 44397) {
              if (t < 44256) {
                if (t < 44173) {
                  if (t < 44144) {
                    if (t < 44117) {
                      if (t === 44116)
                        return i.CLUSTER_BREAK.LV;
                    } else if (44117 <= t && t <= 44143)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t < 44145) {
                    if (t === 44144)
                      return i.CLUSTER_BREAK.LV;
                  } else if (t < 44172) {
                    if (44145 <= t && t <= 44171)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t === 44172)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 44201) {
                  if (t < 44200) {
                    if (44173 <= t && t <= 44199)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t === 44200)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 44228) {
                  if (44201 <= t && t <= 44227)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 44229) {
                  if (t === 44228)
                    return i.CLUSTER_BREAK.LV;
                } else if (44229 <= t && t <= 44255)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 44313) {
                if (t < 44284) {
                  if (t < 44257) {
                    if (t === 44256)
                      return i.CLUSTER_BREAK.LV;
                  } else if (44257 <= t && t <= 44283)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 44285) {
                  if (t === 44284)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 44312) {
                  if (44285 <= t && t <= 44311)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 44312)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 44368) {
                if (t < 44340) {
                  if (44313 <= t && t <= 44339)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 44341) {
                  if (t === 44340)
                    return i.CLUSTER_BREAK.LV;
                } else if (44341 <= t && t <= 44367)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 44369) {
                if (t === 44368)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 44396) {
                if (44369 <= t && t <= 44395)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 44396)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 44537) {
              if (t < 44480) {
                if (t < 44425) {
                  if (t < 44424) {
                    if (44397 <= t && t <= 44423)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t === 44424)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 44452) {
                  if (44425 <= t && t <= 44451)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 44453) {
                  if (t === 44452)
                    return i.CLUSTER_BREAK.LV;
                } else if (44453 <= t && t <= 44479)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 44508) {
                if (t < 44481) {
                  if (t === 44480)
                    return i.CLUSTER_BREAK.LV;
                } else if (44481 <= t && t <= 44507)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 44509) {
                if (t === 44508)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 44536) {
                if (44509 <= t && t <= 44535)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 44536)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 44620) {
              if (t < 44565) {
                if (t < 44564) {
                  if (44537 <= t && t <= 44563)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 44564)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 44592) {
                if (44565 <= t && t <= 44591)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 44593) {
                if (t === 44592)
                  return i.CLUSTER_BREAK.LV;
              } else if (44593 <= t && t <= 44619)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 44649) {
              if (t < 44621) {
                if (t === 44620)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 44648) {
                if (44621 <= t && t <= 44647)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 44648)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 44676) {
              if (44649 <= t && t <= 44675)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 44677) {
              if (t === 44676)
                return i.CLUSTER_BREAK.LV;
            } else if (44677 <= t && t <= 44703)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 44985) {
            if (t < 44844) {
              if (t < 44761) {
                if (t < 44732) {
                  if (t < 44705) {
                    if (t === 44704)
                      return i.CLUSTER_BREAK.LV;
                  } else if (44705 <= t && t <= 44731)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 44733) {
                  if (t === 44732)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 44760) {
                  if (44733 <= t && t <= 44759)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 44760)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 44789) {
                if (t < 44788) {
                  if (44761 <= t && t <= 44787)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 44788)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 44816) {
                if (44789 <= t && t <= 44815)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 44817) {
                if (t === 44816)
                  return i.CLUSTER_BREAK.LV;
              } else if (44817 <= t && t <= 44843)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 44901) {
              if (t < 44872) {
                if (t < 44845) {
                  if (t === 44844)
                    return i.CLUSTER_BREAK.LV;
                } else if (44845 <= t && t <= 44871)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 44873) {
                if (t === 44872)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 44900) {
                if (44873 <= t && t <= 44899)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 44900)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 44956) {
              if (t < 44928) {
                if (44901 <= t && t <= 44927)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 44929) {
                if (t === 44928)
                  return i.CLUSTER_BREAK.LV;
              } else if (44929 <= t && t <= 44955)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 44957) {
              if (t === 44956)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 44984) {
              if (44957 <= t && t <= 44983)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 44984)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 45152) {
            if (t < 45068) {
              if (t < 45013) {
                if (t < 45012) {
                  if (44985 <= t && t <= 45011)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 45012)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 45040) {
                if (45013 <= t && t <= 45039)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 45041) {
                if (t === 45040)
                  return i.CLUSTER_BREAK.LV;
              } else if (45041 <= t && t <= 45067)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 45097) {
              if (t < 45069) {
                if (t === 45068)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 45096) {
                if (45069 <= t && t <= 45095)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 45096)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45124) {
              if (45097 <= t && t <= 45123)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 45125) {
              if (t === 45124)
                return i.CLUSTER_BREAK.LV;
            } else if (45125 <= t && t <= 45151)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 45209) {
            if (t < 45180) {
              if (t < 45153) {
                if (t === 45152)
                  return i.CLUSTER_BREAK.LV;
              } else if (45153 <= t && t <= 45179)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 45181) {
              if (t === 45180)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45208) {
              if (45181 <= t && t <= 45207)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 45208)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 45264) {
            if (t < 45236) {
              if (45209 <= t && t <= 45235)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 45237) {
              if (t === 45236)
                return i.CLUSTER_BREAK.LV;
            } else if (45237 <= t && t <= 45263)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 45265) {
            if (t === 45264)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 45292) {
            if (45265 <= t && t <= 45291)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 45292)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 45908) {
          if (t < 45600) {
            if (t < 45433) {
              if (t < 45376) {
                if (t < 45321) {
                  if (t < 45320) {
                    if (45293 <= t && t <= 45319)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t === 45320)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 45348) {
                  if (45321 <= t && t <= 45347)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 45349) {
                  if (t === 45348)
                    return i.CLUSTER_BREAK.LV;
                } else if (45349 <= t && t <= 45375)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 45404) {
                if (t < 45377) {
                  if (t === 45376)
                    return i.CLUSTER_BREAK.LV;
                } else if (45377 <= t && t <= 45403)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 45405) {
                if (t === 45404)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 45432) {
                if (45405 <= t && t <= 45431)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 45432)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45516) {
              if (t < 45461) {
                if (t < 45460) {
                  if (45433 <= t && t <= 45459)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 45460)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 45488) {
                if (45461 <= t && t <= 45487)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 45489) {
                if (t === 45488)
                  return i.CLUSTER_BREAK.LV;
              } else if (45489 <= t && t <= 45515)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 45545) {
              if (t < 45517) {
                if (t === 45516)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 45544) {
                if (45517 <= t && t <= 45543)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 45544)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45572) {
              if (45545 <= t && t <= 45571)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 45573) {
              if (t === 45572)
                return i.CLUSTER_BREAK.LV;
            } else if (45573 <= t && t <= 45599)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 45741) {
            if (t < 45657) {
              if (t < 45628) {
                if (t < 45601) {
                  if (t === 45600)
                    return i.CLUSTER_BREAK.LV;
                } else if (45601 <= t && t <= 45627)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 45629) {
                if (t === 45628)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 45656) {
                if (45629 <= t && t <= 45655)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 45656)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45712) {
              if (t < 45684) {
                if (45657 <= t && t <= 45683)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 45685) {
                if (t === 45684)
                  return i.CLUSTER_BREAK.LV;
              } else if (45685 <= t && t <= 45711)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 45713) {
              if (t === 45712)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45740) {
              if (45713 <= t && t <= 45739)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 45740)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 45824) {
            if (t < 45769) {
              if (t < 45768) {
                if (45741 <= t && t <= 45767)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 45768)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45796) {
              if (45769 <= t && t <= 45795)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 45797) {
              if (t === 45796)
                return i.CLUSTER_BREAK.LV;
            } else if (45797 <= t && t <= 45823)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 45853) {
            if (t < 45825) {
              if (t === 45824)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45852) {
              if (45825 <= t && t <= 45851)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 45852)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 45880) {
            if (45853 <= t && t <= 45879)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 45881) {
            if (t === 45880)
              return i.CLUSTER_BREAK.LV;
          } else if (45881 <= t && t <= 45907)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 46189) {
          if (t < 46048) {
            if (t < 45965) {
              if (t < 45936) {
                if (t < 45909) {
                  if (t === 45908)
                    return i.CLUSTER_BREAK.LV;
                } else if (45909 <= t && t <= 45935)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 45937) {
                if (t === 45936)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 45964) {
                if (45937 <= t && t <= 45963)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 45964)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 45993) {
              if (t < 45992) {
                if (45965 <= t && t <= 45991)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 45992)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 46020) {
              if (45993 <= t && t <= 46019)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 46021) {
              if (t === 46020)
                return i.CLUSTER_BREAK.LV;
            } else if (46021 <= t && t <= 46047)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 46105) {
            if (t < 46076) {
              if (t < 46049) {
                if (t === 46048)
                  return i.CLUSTER_BREAK.LV;
              } else if (46049 <= t && t <= 46075)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 46077) {
              if (t === 46076)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 46104) {
              if (46077 <= t && t <= 46103)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 46104)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 46160) {
            if (t < 46132) {
              if (46105 <= t && t <= 46131)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 46133) {
              if (t === 46132)
                return i.CLUSTER_BREAK.LV;
            } else if (46133 <= t && t <= 46159)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 46161) {
            if (t === 46160)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 46188) {
            if (46161 <= t && t <= 46187)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 46188)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 46356) {
          if (t < 46272) {
            if (t < 46217) {
              if (t < 46216) {
                if (46189 <= t && t <= 46215)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 46216)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 46244) {
              if (46217 <= t && t <= 46243)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 46245) {
              if (t === 46244)
                return i.CLUSTER_BREAK.LV;
            } else if (46245 <= t && t <= 46271)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 46301) {
            if (t < 46273) {
              if (t === 46272)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 46300) {
              if (46273 <= t && t <= 46299)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 46300)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 46328) {
            if (46301 <= t && t <= 46327)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 46329) {
            if (t === 46328)
              return i.CLUSTER_BREAK.LV;
          } else if (46329 <= t && t <= 46355)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 46413) {
          if (t < 46384) {
            if (t < 46357) {
              if (t === 46356)
                return i.CLUSTER_BREAK.LV;
            } else if (46357 <= t && t <= 46383)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 46385) {
            if (t === 46384)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 46412) {
            if (46385 <= t && t <= 46411)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 46412)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 46468) {
          if (t < 46440) {
            if (46413 <= t && t <= 46439)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 46441) {
            if (t === 46440)
              return i.CLUSTER_BREAK.LV;
          } else if (46441 <= t && t <= 46467)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 46469) {
          if (t === 46468)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 46496) {
          if (46469 <= t && t <= 46495)
            return i.CLUSTER_BREAK.LVT;
        } else if (t === 46496)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 47701) {
        if (t < 47112) {
          if (t < 46804) {
            if (t < 46637) {
              if (t < 46580) {
                if (t < 46525) {
                  if (t < 46524) {
                    if (46497 <= t && t <= 46523)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t === 46524)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 46552) {
                  if (46525 <= t && t <= 46551)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 46553) {
                  if (t === 46552)
                    return i.CLUSTER_BREAK.LV;
                } else if (46553 <= t && t <= 46579)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 46608) {
                if (t < 46581) {
                  if (t === 46580)
                    return i.CLUSTER_BREAK.LV;
                } else if (46581 <= t && t <= 46607)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 46609) {
                if (t === 46608)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 46636) {
                if (46609 <= t && t <= 46635)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 46636)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 46720) {
              if (t < 46665) {
                if (t < 46664) {
                  if (46637 <= t && t <= 46663)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 46664)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 46692) {
                if (46665 <= t && t <= 46691)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 46693) {
                if (t === 46692)
                  return i.CLUSTER_BREAK.LV;
              } else if (46693 <= t && t <= 46719)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 46749) {
              if (t < 46721) {
                if (t === 46720)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 46748) {
                if (46721 <= t && t <= 46747)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 46748)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 46776) {
              if (46749 <= t && t <= 46775)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 46777) {
              if (t === 46776)
                return i.CLUSTER_BREAK.LV;
            } else if (46777 <= t && t <= 46803)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 46945) {
            if (t < 46861) {
              if (t < 46832) {
                if (t < 46805) {
                  if (t === 46804)
                    return i.CLUSTER_BREAK.LV;
                } else if (46805 <= t && t <= 46831)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 46833) {
                if (t === 46832)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 46860) {
                if (46833 <= t && t <= 46859)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 46860)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 46916) {
              if (t < 46888) {
                if (46861 <= t && t <= 46887)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 46889) {
                if (t === 46888)
                  return i.CLUSTER_BREAK.LV;
              } else if (46889 <= t && t <= 46915)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 46917) {
              if (t === 46916)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 46944) {
              if (46917 <= t && t <= 46943)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 46944)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 47028) {
            if (t < 46973) {
              if (t < 46972) {
                if (46945 <= t && t <= 46971)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 46972)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47e3) {
              if (46973 <= t && t <= 46999)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 47001) {
              if (t === 47e3)
                return i.CLUSTER_BREAK.LV;
            } else if (47001 <= t && t <= 47027)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47057) {
            if (t < 47029) {
              if (t === 47028)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47056) {
              if (47029 <= t && t <= 47055)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 47056)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 47084) {
            if (47057 <= t && t <= 47083)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47085) {
            if (t === 47084)
              return i.CLUSTER_BREAK.LV;
          } else if (47085 <= t && t <= 47111)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 47393) {
          if (t < 47252) {
            if (t < 47169) {
              if (t < 47140) {
                if (t < 47113) {
                  if (t === 47112)
                    return i.CLUSTER_BREAK.LV;
                } else if (47113 <= t && t <= 47139)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 47141) {
                if (t === 47140)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 47168) {
                if (47141 <= t && t <= 47167)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 47168)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47197) {
              if (t < 47196) {
                if (47169 <= t && t <= 47195)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 47196)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47224) {
              if (47197 <= t && t <= 47223)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 47225) {
              if (t === 47224)
                return i.CLUSTER_BREAK.LV;
            } else if (47225 <= t && t <= 47251)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47309) {
            if (t < 47280) {
              if (t < 47253) {
                if (t === 47252)
                  return i.CLUSTER_BREAK.LV;
              } else if (47253 <= t && t <= 47279)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 47281) {
              if (t === 47280)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47308) {
              if (47281 <= t && t <= 47307)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 47308)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 47364) {
            if (t < 47336) {
              if (47309 <= t && t <= 47335)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 47337) {
              if (t === 47336)
                return i.CLUSTER_BREAK.LV;
            } else if (47337 <= t && t <= 47363)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47365) {
            if (t === 47364)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 47392) {
            if (47365 <= t && t <= 47391)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 47392)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 47560) {
          if (t < 47476) {
            if (t < 47421) {
              if (t < 47420) {
                if (47393 <= t && t <= 47419)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 47420)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47448) {
              if (47421 <= t && t <= 47447)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 47449) {
              if (t === 47448)
                return i.CLUSTER_BREAK.LV;
            } else if (47449 <= t && t <= 47475)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47505) {
            if (t < 47477) {
              if (t === 47476)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47504) {
              if (47477 <= t && t <= 47503)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 47504)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 47532) {
            if (47505 <= t && t <= 47531)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47533) {
            if (t === 47532)
              return i.CLUSTER_BREAK.LV;
          } else if (47533 <= t && t <= 47559)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 47617) {
          if (t < 47588) {
            if (t < 47561) {
              if (t === 47560)
                return i.CLUSTER_BREAK.LV;
            } else if (47561 <= t && t <= 47587)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47589) {
            if (t === 47588)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 47616) {
            if (47589 <= t && t <= 47615)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 47616)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 47672) {
          if (t < 47644) {
            if (47617 <= t && t <= 47643)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47645) {
            if (t === 47644)
              return i.CLUSTER_BREAK.LV;
          } else if (47645 <= t && t <= 47671)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 47673) {
          if (t === 47672)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 47700) {
          if (47673 <= t && t <= 47699)
            return i.CLUSTER_BREAK.LVT;
        } else if (t === 47700)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 48316) {
        if (t < 48008) {
          if (t < 47841) {
            if (t < 47784) {
              if (t < 47729) {
                if (t < 47728) {
                  if (47701 <= t && t <= 47727)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 47728)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 47756) {
                if (47729 <= t && t <= 47755)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 47757) {
                if (t === 47756)
                  return i.CLUSTER_BREAK.LV;
              } else if (47757 <= t && t <= 47783)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 47812) {
              if (t < 47785) {
                if (t === 47784)
                  return i.CLUSTER_BREAK.LV;
              } else if (47785 <= t && t <= 47811)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 47813) {
              if (t === 47812)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47840) {
              if (47813 <= t && t <= 47839)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 47840)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 47924) {
            if (t < 47869) {
              if (t < 47868) {
                if (47841 <= t && t <= 47867)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 47868)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47896) {
              if (47869 <= t && t <= 47895)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 47897) {
              if (t === 47896)
                return i.CLUSTER_BREAK.LV;
            } else if (47897 <= t && t <= 47923)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47953) {
            if (t < 47925) {
              if (t === 47924)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 47952) {
              if (47925 <= t && t <= 47951)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 47952)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 47980) {
            if (47953 <= t && t <= 47979)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 47981) {
            if (t === 47980)
              return i.CLUSTER_BREAK.LV;
          } else if (47981 <= t && t <= 48007)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48149) {
          if (t < 48065) {
            if (t < 48036) {
              if (t < 48009) {
                if (t === 48008)
                  return i.CLUSTER_BREAK.LV;
              } else if (48009 <= t && t <= 48035)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 48037) {
              if (t === 48036)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 48064) {
              if (48037 <= t && t <= 48063)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 48064)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48120) {
            if (t < 48092) {
              if (48065 <= t && t <= 48091)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 48093) {
              if (t === 48092)
                return i.CLUSTER_BREAK.LV;
            } else if (48093 <= t && t <= 48119)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 48121) {
            if (t === 48120)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48148) {
            if (48121 <= t && t <= 48147)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 48148)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 48232) {
          if (t < 48177) {
            if (t < 48176) {
              if (48149 <= t && t <= 48175)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 48176)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48204) {
            if (48177 <= t && t <= 48203)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 48205) {
            if (t === 48204)
              return i.CLUSTER_BREAK.LV;
          } else if (48205 <= t && t <= 48231)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48261) {
          if (t < 48233) {
            if (t === 48232)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48260) {
            if (48233 <= t && t <= 48259)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 48260)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 48288) {
          if (48261 <= t && t <= 48287)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48289) {
          if (t === 48288)
            return i.CLUSTER_BREAK.LV;
        } else if (48289 <= t && t <= 48315)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 48597) {
        if (t < 48456) {
          if (t < 48373) {
            if (t < 48344) {
              if (t < 48317) {
                if (t === 48316)
                  return i.CLUSTER_BREAK.LV;
              } else if (48317 <= t && t <= 48343)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 48345) {
              if (t === 48344)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 48372) {
              if (48345 <= t && t <= 48371)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 48372)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48401) {
            if (t < 48400) {
              if (48373 <= t && t <= 48399)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 48400)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48428) {
            if (48401 <= t && t <= 48427)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 48429) {
            if (t === 48428)
              return i.CLUSTER_BREAK.LV;
          } else if (48429 <= t && t <= 48455)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48513) {
          if (t < 48484) {
            if (t < 48457) {
              if (t === 48456)
                return i.CLUSTER_BREAK.LV;
            } else if (48457 <= t && t <= 48483)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 48485) {
            if (t === 48484)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48512) {
            if (48485 <= t && t <= 48511)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 48512)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 48568) {
          if (t < 48540) {
            if (48513 <= t && t <= 48539)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 48541) {
            if (t === 48540)
              return i.CLUSTER_BREAK.LV;
          } else if (48541 <= t && t <= 48567)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48569) {
          if (t === 48568)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 48596) {
          if (48569 <= t && t <= 48595)
            return i.CLUSTER_BREAK.LVT;
        } else if (t === 48596)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 48764) {
        if (t < 48680) {
          if (t < 48625) {
            if (t < 48624) {
              if (48597 <= t && t <= 48623)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 48624)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48652) {
            if (48625 <= t && t <= 48651)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 48653) {
            if (t === 48652)
              return i.CLUSTER_BREAK.LV;
          } else if (48653 <= t && t <= 48679)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48709) {
          if (t < 48681) {
            if (t === 48680)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 48708) {
            if (48681 <= t && t <= 48707)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 48708)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 48736) {
          if (48709 <= t && t <= 48735)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48737) {
          if (t === 48736)
            return i.CLUSTER_BREAK.LV;
        } else if (48737 <= t && t <= 48763)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 48821) {
        if (t < 48792) {
          if (t < 48765) {
            if (t === 48764)
              return i.CLUSTER_BREAK.LV;
          } else if (48765 <= t && t <= 48791)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48793) {
          if (t === 48792)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 48820) {
          if (48793 <= t && t <= 48819)
            return i.CLUSTER_BREAK.LVT;
        } else if (t === 48820)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 48876) {
        if (t < 48848) {
          if (48821 <= t && t <= 48847)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 48849) {
          if (t === 48848)
            return i.CLUSTER_BREAK.LV;
        } else if (48849 <= t && t <= 48875)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 48877) {
        if (t === 48876)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 48904) {
        if (48877 <= t && t <= 48903)
          return i.CLUSTER_BREAK.LVT;
      } else if (t === 48904)
        return i.CLUSTER_BREAK.LV;
    } else if (t < 53720) {
      if (t < 51312) {
        if (t < 50108) {
          if (t < 49493) {
            if (t < 49212) {
              if (t < 49045) {
                if (t < 48988) {
                  if (t < 48933) {
                    if (t < 48932) {
                      if (48905 <= t && t <= 48931)
                        return i.CLUSTER_BREAK.LVT;
                    } else if (t === 48932)
                      return i.CLUSTER_BREAK.LV;
                  } else if (t < 48960) {
                    if (48933 <= t && t <= 48959)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t < 48961) {
                    if (t === 48960)
                      return i.CLUSTER_BREAK.LV;
                  } else if (48961 <= t && t <= 48987)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 49016) {
                  if (t < 48989) {
                    if (t === 48988)
                      return i.CLUSTER_BREAK.LV;
                  } else if (48989 <= t && t <= 49015)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 49017) {
                  if (t === 49016)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 49044) {
                  if (49017 <= t && t <= 49043)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 49044)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49128) {
                if (t < 49073) {
                  if (t < 49072) {
                    if (49045 <= t && t <= 49071)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t === 49072)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 49100) {
                  if (49073 <= t && t <= 49099)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 49101) {
                  if (t === 49100)
                    return i.CLUSTER_BREAK.LV;
                } else if (49101 <= t && t <= 49127)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49157) {
                if (t < 49129) {
                  if (t === 49128)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 49156) {
                  if (49129 <= t && t <= 49155)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 49156)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49184) {
                if (49157 <= t && t <= 49183)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49185) {
                if (t === 49184)
                  return i.CLUSTER_BREAK.LV;
              } else if (49185 <= t && t <= 49211)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 49352) {
              if (t < 49269) {
                if (t < 49240) {
                  if (t < 49213) {
                    if (t === 49212)
                      return i.CLUSTER_BREAK.LV;
                  } else if (49213 <= t && t <= 49239)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 49241) {
                  if (t === 49240)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 49268) {
                  if (49241 <= t && t <= 49267)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 49268)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49297) {
                if (t < 49296) {
                  if (49269 <= t && t <= 49295)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 49296)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49324) {
                if (49297 <= t && t <= 49323)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49325) {
                if (t === 49324)
                  return i.CLUSTER_BREAK.LV;
              } else if (49325 <= t && t <= 49351)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 49409) {
              if (t < 49380) {
                if (t < 49353) {
                  if (t === 49352)
                    return i.CLUSTER_BREAK.LV;
                } else if (49353 <= t && t <= 49379)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49381) {
                if (t === 49380)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49408) {
                if (49381 <= t && t <= 49407)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 49408)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 49464) {
              if (t < 49436) {
                if (49409 <= t && t <= 49435)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49437) {
                if (t === 49436)
                  return i.CLUSTER_BREAK.LV;
              } else if (49437 <= t && t <= 49463)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 49465) {
              if (t === 49464)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 49492) {
              if (49465 <= t && t <= 49491)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 49492)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 49800) {
            if (t < 49633) {
              if (t < 49576) {
                if (t < 49521) {
                  if (t < 49520) {
                    if (49493 <= t && t <= 49519)
                      return i.CLUSTER_BREAK.LVT;
                  } else if (t === 49520)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 49548) {
                  if (49521 <= t && t <= 49547)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 49549) {
                  if (t === 49548)
                    return i.CLUSTER_BREAK.LV;
                } else if (49549 <= t && t <= 49575)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49604) {
                if (t < 49577) {
                  if (t === 49576)
                    return i.CLUSTER_BREAK.LV;
                } else if (49577 <= t && t <= 49603)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49605) {
                if (t === 49604)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49632) {
                if (49605 <= t && t <= 49631)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 49632)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 49716) {
              if (t < 49661) {
                if (t < 49660) {
                  if (49633 <= t && t <= 49659)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 49660)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49688) {
                if (49661 <= t && t <= 49687)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49689) {
                if (t === 49688)
                  return i.CLUSTER_BREAK.LV;
              } else if (49689 <= t && t <= 49715)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 49745) {
              if (t < 49717) {
                if (t === 49716)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49744) {
                if (49717 <= t && t <= 49743)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 49744)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 49772) {
              if (49745 <= t && t <= 49771)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 49773) {
              if (t === 49772)
                return i.CLUSTER_BREAK.LV;
            } else if (49773 <= t && t <= 49799)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 49941) {
            if (t < 49857) {
              if (t < 49828) {
                if (t < 49801) {
                  if (t === 49800)
                    return i.CLUSTER_BREAK.LV;
                } else if (49801 <= t && t <= 49827)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49829) {
                if (t === 49828)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 49856) {
                if (49829 <= t && t <= 49855)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 49856)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 49912) {
              if (t < 49884) {
                if (49857 <= t && t <= 49883)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 49885) {
                if (t === 49884)
                  return i.CLUSTER_BREAK.LV;
              } else if (49885 <= t && t <= 49911)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 49913) {
              if (t === 49912)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 49940) {
              if (49913 <= t && t <= 49939)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 49940)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 50024) {
            if (t < 49969) {
              if (t < 49968) {
                if (49941 <= t && t <= 49967)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 49968)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 49996) {
              if (49969 <= t && t <= 49995)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 49997) {
              if (t === 49996)
                return i.CLUSTER_BREAK.LV;
            } else if (49997 <= t && t <= 50023)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 50053) {
            if (t < 50025) {
              if (t === 50024)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 50052) {
              if (50025 <= t && t <= 50051)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 50052)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 50080) {
            if (50053 <= t && t <= 50079)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 50081) {
            if (t === 50080)
              return i.CLUSTER_BREAK.LV;
          } else if (50081 <= t && t <= 50107)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 50697) {
          if (t < 50389) {
            if (t < 50248) {
              if (t < 50165) {
                if (t < 50136) {
                  if (t < 50109) {
                    if (t === 50108)
                      return i.CLUSTER_BREAK.LV;
                  } else if (50109 <= t && t <= 50135)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 50137) {
                  if (t === 50136)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 50164) {
                  if (50137 <= t && t <= 50163)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 50164)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 50193) {
                if (t < 50192) {
                  if (50165 <= t && t <= 50191)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 50192)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 50220) {
                if (50193 <= t && t <= 50219)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 50221) {
                if (t === 50220)
                  return i.CLUSTER_BREAK.LV;
              } else if (50221 <= t && t <= 50247)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50305) {
              if (t < 50276) {
                if (t < 50249) {
                  if (t === 50248)
                    return i.CLUSTER_BREAK.LV;
                } else if (50249 <= t && t <= 50275)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 50277) {
                if (t === 50276)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 50304) {
                if (50277 <= t && t <= 50303)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 50304)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 50360) {
              if (t < 50332) {
                if (50305 <= t && t <= 50331)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 50333) {
                if (t === 50332)
                  return i.CLUSTER_BREAK.LV;
              } else if (50333 <= t && t <= 50359)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50361) {
              if (t === 50360)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 50388) {
              if (50361 <= t && t <= 50387)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 50388)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 50556) {
            if (t < 50472) {
              if (t < 50417) {
                if (t < 50416) {
                  if (50389 <= t && t <= 50415)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 50416)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 50444) {
                if (50417 <= t && t <= 50443)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 50445) {
                if (t === 50444)
                  return i.CLUSTER_BREAK.LV;
              } else if (50445 <= t && t <= 50471)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50501) {
              if (t < 50473) {
                if (t === 50472)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 50500) {
                if (50473 <= t && t <= 50499)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 50500)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 50528) {
              if (50501 <= t && t <= 50527)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50529) {
              if (t === 50528)
                return i.CLUSTER_BREAK.LV;
            } else if (50529 <= t && t <= 50555)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 50613) {
            if (t < 50584) {
              if (t < 50557) {
                if (t === 50556)
                  return i.CLUSTER_BREAK.LV;
              } else if (50557 <= t && t <= 50583)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50585) {
              if (t === 50584)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 50612) {
              if (50585 <= t && t <= 50611)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 50612)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 50668) {
            if (t < 50640) {
              if (50613 <= t && t <= 50639)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50641) {
              if (t === 50640)
                return i.CLUSTER_BREAK.LV;
            } else if (50641 <= t && t <= 50667)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 50669) {
            if (t === 50668)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 50696) {
            if (50669 <= t && t <= 50695)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 50696)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 51004) {
          if (t < 50837) {
            if (t < 50780) {
              if (t < 50725) {
                if (t < 50724) {
                  if (50697 <= t && t <= 50723)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 50724)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 50752) {
                if (50725 <= t && t <= 50751)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 50753) {
                if (t === 50752)
                  return i.CLUSTER_BREAK.LV;
              } else if (50753 <= t && t <= 50779)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50808) {
              if (t < 50781) {
                if (t === 50780)
                  return i.CLUSTER_BREAK.LV;
              } else if (50781 <= t && t <= 50807)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50809) {
              if (t === 50808)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 50836) {
              if (50809 <= t && t <= 50835)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 50836)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 50920) {
            if (t < 50865) {
              if (t < 50864) {
                if (50837 <= t && t <= 50863)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 50864)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 50892) {
              if (50865 <= t && t <= 50891)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 50893) {
              if (t === 50892)
                return i.CLUSTER_BREAK.LV;
            } else if (50893 <= t && t <= 50919)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 50949) {
            if (t < 50921) {
              if (t === 50920)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 50948) {
              if (50921 <= t && t <= 50947)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 50948)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 50976) {
            if (50949 <= t && t <= 50975)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 50977) {
            if (t === 50976)
              return i.CLUSTER_BREAK.LV;
          } else if (50977 <= t && t <= 51003)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 51145) {
          if (t < 51061) {
            if (t < 51032) {
              if (t < 51005) {
                if (t === 51004)
                  return i.CLUSTER_BREAK.LV;
              } else if (51005 <= t && t <= 51031)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 51033) {
              if (t === 51032)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 51060) {
              if (51033 <= t && t <= 51059)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 51060)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 51116) {
            if (t < 51088) {
              if (51061 <= t && t <= 51087)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 51089) {
              if (t === 51088)
                return i.CLUSTER_BREAK.LV;
            } else if (51089 <= t && t <= 51115)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 51117) {
            if (t === 51116)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 51144) {
            if (51117 <= t && t <= 51143)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 51144)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 51228) {
          if (t < 51173) {
            if (t < 51172) {
              if (51145 <= t && t <= 51171)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 51172)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 51200) {
            if (51173 <= t && t <= 51199)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 51201) {
            if (t === 51200)
              return i.CLUSTER_BREAK.LV;
          } else if (51201 <= t && t <= 51227)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 51257) {
          if (t < 51229) {
            if (t === 51228)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 51256) {
            if (51229 <= t && t <= 51255)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 51256)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 51284) {
          if (51257 <= t && t <= 51283)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 51285) {
          if (t === 51284)
            return i.CLUSTER_BREAK.LV;
        } else if (51285 <= t && t <= 51311)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 52516) {
        if (t < 51901) {
          if (t < 51593) {
            if (t < 51452) {
              if (t < 51369) {
                if (t < 51340) {
                  if (t < 51313) {
                    if (t === 51312)
                      return i.CLUSTER_BREAK.LV;
                  } else if (51313 <= t && t <= 51339)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 51341) {
                  if (t === 51340)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 51368) {
                  if (51341 <= t && t <= 51367)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 51368)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 51397) {
                if (t < 51396) {
                  if (51369 <= t && t <= 51395)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 51396)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 51424) {
                if (51397 <= t && t <= 51423)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 51425) {
                if (t === 51424)
                  return i.CLUSTER_BREAK.LV;
              } else if (51425 <= t && t <= 51451)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 51509) {
              if (t < 51480) {
                if (t < 51453) {
                  if (t === 51452)
                    return i.CLUSTER_BREAK.LV;
                } else if (51453 <= t && t <= 51479)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 51481) {
                if (t === 51480)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 51508) {
                if (51481 <= t && t <= 51507)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 51508)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 51564) {
              if (t < 51536) {
                if (51509 <= t && t <= 51535)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 51537) {
                if (t === 51536)
                  return i.CLUSTER_BREAK.LV;
              } else if (51537 <= t && t <= 51563)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 51565) {
              if (t === 51564)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 51592) {
              if (51565 <= t && t <= 51591)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 51592)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 51760) {
            if (t < 51676) {
              if (t < 51621) {
                if (t < 51620) {
                  if (51593 <= t && t <= 51619)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 51620)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 51648) {
                if (51621 <= t && t <= 51647)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 51649) {
                if (t === 51648)
                  return i.CLUSTER_BREAK.LV;
              } else if (51649 <= t && t <= 51675)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 51705) {
              if (t < 51677) {
                if (t === 51676)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 51704) {
                if (51677 <= t && t <= 51703)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 51704)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 51732) {
              if (51705 <= t && t <= 51731)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 51733) {
              if (t === 51732)
                return i.CLUSTER_BREAK.LV;
            } else if (51733 <= t && t <= 51759)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 51817) {
            if (t < 51788) {
              if (t < 51761) {
                if (t === 51760)
                  return i.CLUSTER_BREAK.LV;
              } else if (51761 <= t && t <= 51787)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 51789) {
              if (t === 51788)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 51816) {
              if (51789 <= t && t <= 51815)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 51816)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 51872) {
            if (t < 51844) {
              if (51817 <= t && t <= 51843)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 51845) {
              if (t === 51844)
                return i.CLUSTER_BREAK.LV;
            } else if (51845 <= t && t <= 51871)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 51873) {
            if (t === 51872)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 51900) {
            if (51873 <= t && t <= 51899)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 51900)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 52208) {
          if (t < 52041) {
            if (t < 51984) {
              if (t < 51929) {
                if (t < 51928) {
                  if (51901 <= t && t <= 51927)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 51928)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 51956) {
                if (51929 <= t && t <= 51955)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 51957) {
                if (t === 51956)
                  return i.CLUSTER_BREAK.LV;
              } else if (51957 <= t && t <= 51983)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52012) {
              if (t < 51985) {
                if (t === 51984)
                  return i.CLUSTER_BREAK.LV;
              } else if (51985 <= t && t <= 52011)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52013) {
              if (t === 52012)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52040) {
              if (52013 <= t && t <= 52039)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 52040)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52124) {
            if (t < 52069) {
              if (t < 52068) {
                if (52041 <= t && t <= 52067)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 52068)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52096) {
              if (52069 <= t && t <= 52095)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52097) {
              if (t === 52096)
                return i.CLUSTER_BREAK.LV;
            } else if (52097 <= t && t <= 52123)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52153) {
            if (t < 52125) {
              if (t === 52124)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52152) {
              if (52125 <= t && t <= 52151)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 52152)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52180) {
            if (52153 <= t && t <= 52179)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52181) {
            if (t === 52180)
              return i.CLUSTER_BREAK.LV;
          } else if (52181 <= t && t <= 52207)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 52349) {
          if (t < 52265) {
            if (t < 52236) {
              if (t < 52209) {
                if (t === 52208)
                  return i.CLUSTER_BREAK.LV;
              } else if (52209 <= t && t <= 52235)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52237) {
              if (t === 52236)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52264) {
              if (52237 <= t && t <= 52263)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 52264)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52320) {
            if (t < 52292) {
              if (52265 <= t && t <= 52291)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52293) {
              if (t === 52292)
                return i.CLUSTER_BREAK.LV;
            } else if (52293 <= t && t <= 52319)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52321) {
            if (t === 52320)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52348) {
            if (52321 <= t && t <= 52347)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 52348)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 52432) {
          if (t < 52377) {
            if (t < 52376) {
              if (52349 <= t && t <= 52375)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 52376)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52404) {
            if (52377 <= t && t <= 52403)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52405) {
            if (t === 52404)
              return i.CLUSTER_BREAK.LV;
          } else if (52405 <= t && t <= 52431)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 52461) {
          if (t < 52433) {
            if (t === 52432)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52460) {
            if (52433 <= t && t <= 52459)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 52460)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 52488) {
          if (52461 <= t && t <= 52487)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 52489) {
          if (t === 52488)
            return i.CLUSTER_BREAK.LV;
        } else if (52489 <= t && t <= 52515)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 53105) {
        if (t < 52797) {
          if (t < 52656) {
            if (t < 52573) {
              if (t < 52544) {
                if (t < 52517) {
                  if (t === 52516)
                    return i.CLUSTER_BREAK.LV;
                } else if (52517 <= t && t <= 52543)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 52545) {
                if (t === 52544)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 52572) {
                if (52545 <= t && t <= 52571)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 52572)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52601) {
              if (t < 52600) {
                if (52573 <= t && t <= 52599)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 52600)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52628) {
              if (52601 <= t && t <= 52627)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52629) {
              if (t === 52628)
                return i.CLUSTER_BREAK.LV;
            } else if (52629 <= t && t <= 52655)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52713) {
            if (t < 52684) {
              if (t < 52657) {
                if (t === 52656)
                  return i.CLUSTER_BREAK.LV;
              } else if (52657 <= t && t <= 52683)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52685) {
              if (t === 52684)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52712) {
              if (52685 <= t && t <= 52711)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 52712)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52768) {
            if (t < 52740) {
              if (52713 <= t && t <= 52739)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52741) {
              if (t === 52740)
                return i.CLUSTER_BREAK.LV;
            } else if (52741 <= t && t <= 52767)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52769) {
            if (t === 52768)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52796) {
            if (52769 <= t && t <= 52795)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 52796)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 52964) {
          if (t < 52880) {
            if (t < 52825) {
              if (t < 52824) {
                if (52797 <= t && t <= 52823)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 52824)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52852) {
              if (52825 <= t && t <= 52851)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 52853) {
              if (t === 52852)
                return i.CLUSTER_BREAK.LV;
            } else if (52853 <= t && t <= 52879)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52909) {
            if (t < 52881) {
              if (t === 52880)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 52908) {
              if (52881 <= t && t <= 52907)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 52908)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 52936) {
            if (52909 <= t && t <= 52935)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52937) {
            if (t === 52936)
              return i.CLUSTER_BREAK.LV;
          } else if (52937 <= t && t <= 52963)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 53021) {
          if (t < 52992) {
            if (t < 52965) {
              if (t === 52964)
                return i.CLUSTER_BREAK.LV;
            } else if (52965 <= t && t <= 52991)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 52993) {
            if (t === 52992)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 53020) {
            if (52993 <= t && t <= 53019)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 53020)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 53076) {
          if (t < 53048) {
            if (53021 <= t && t <= 53047)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 53049) {
            if (t === 53048)
              return i.CLUSTER_BREAK.LV;
          } else if (53049 <= t && t <= 53075)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 53077) {
          if (t === 53076)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 53104) {
          if (53077 <= t && t <= 53103)
            return i.CLUSTER_BREAK.LVT;
        } else if (t === 53104)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 53412) {
        if (t < 53245) {
          if (t < 53188) {
            if (t < 53133) {
              if (t < 53132) {
                if (53105 <= t && t <= 53131)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 53132)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 53160) {
              if (53133 <= t && t <= 53159)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 53161) {
              if (t === 53160)
                return i.CLUSTER_BREAK.LV;
            } else if (53161 <= t && t <= 53187)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 53216) {
            if (t < 53189) {
              if (t === 53188)
                return i.CLUSTER_BREAK.LV;
            } else if (53189 <= t && t <= 53215)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 53217) {
            if (t === 53216)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 53244) {
            if (53217 <= t && t <= 53243)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 53244)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 53328) {
          if (t < 53273) {
            if (t < 53272) {
              if (53245 <= t && t <= 53271)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 53272)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 53300) {
            if (53273 <= t && t <= 53299)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 53301) {
            if (t === 53300)
              return i.CLUSTER_BREAK.LV;
          } else if (53301 <= t && t <= 53327)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 53357) {
          if (t < 53329) {
            if (t === 53328)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 53356) {
            if (53329 <= t && t <= 53355)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 53356)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 53384) {
          if (53357 <= t && t <= 53383)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 53385) {
          if (t === 53384)
            return i.CLUSTER_BREAK.LV;
        } else if (53385 <= t && t <= 53411)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 53553) {
        if (t < 53469) {
          if (t < 53440) {
            if (t < 53413) {
              if (t === 53412)
                return i.CLUSTER_BREAK.LV;
            } else if (53413 <= t && t <= 53439)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 53441) {
            if (t === 53440)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 53468) {
            if (53441 <= t && t <= 53467)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 53468)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 53524) {
          if (t < 53496) {
            if (53469 <= t && t <= 53495)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 53497) {
            if (t === 53496)
              return i.CLUSTER_BREAK.LV;
          } else if (53497 <= t && t <= 53523)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 53525) {
          if (t === 53524)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 53552) {
          if (53525 <= t && t <= 53551)
            return i.CLUSTER_BREAK.LVT;
        } else if (t === 53552)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 53636) {
        if (t < 53581) {
          if (t < 53580) {
            if (53553 <= t && t <= 53579)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 53580)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 53608) {
          if (53581 <= t && t <= 53607)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 53609) {
          if (t === 53608)
            return i.CLUSTER_BREAK.LV;
        } else if (53609 <= t && t <= 53635)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 53665) {
        if (t < 53637) {
          if (t === 53636)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 53664) {
          if (53637 <= t && t <= 53663)
            return i.CLUSTER_BREAK.LVT;
        } else if (t === 53664)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 53692) {
        if (53665 <= t && t <= 53691)
          return i.CLUSTER_BREAK.LVT;
      } else if (t < 53693) {
        if (t === 53692)
          return i.CLUSTER_BREAK.LV;
      } else if (53693 <= t && t <= 53719)
        return i.CLUSTER_BREAK.LVT;
    } else if (t < 70459) {
      if (t < 54897) {
        if (t < 54308) {
          if (t < 54001) {
            if (t < 53860) {
              if (t < 53777) {
                if (t < 53748) {
                  if (t < 53721) {
                    if (t === 53720)
                      return i.CLUSTER_BREAK.LV;
                  } else if (53721 <= t && t <= 53747)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t < 53749) {
                  if (t === 53748)
                    return i.CLUSTER_BREAK.LV;
                } else if (t < 53776) {
                  if (53749 <= t && t <= 53775)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 53776)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 53805) {
                if (t < 53804) {
                  if (53777 <= t && t <= 53803)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 53804)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 53832) {
                if (53805 <= t && t <= 53831)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 53833) {
                if (t === 53832)
                  return i.CLUSTER_BREAK.LV;
              } else if (53833 <= t && t <= 53859)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 53917) {
              if (t < 53888) {
                if (t < 53861) {
                  if (t === 53860)
                    return i.CLUSTER_BREAK.LV;
                } else if (53861 <= t && t <= 53887)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 53889) {
                if (t === 53888)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 53916) {
                if (53889 <= t && t <= 53915)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 53916)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 53972) {
              if (t < 53944) {
                if (53917 <= t && t <= 53943)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 53945) {
                if (t === 53944)
                  return i.CLUSTER_BREAK.LV;
              } else if (53945 <= t && t <= 53971)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 53973) {
              if (t === 53972)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54e3) {
              if (53973 <= t && t <= 53999)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 54e3)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 54141) {
            if (t < 54084) {
              if (t < 54029) {
                if (t < 54028) {
                  if (54001 <= t && t <= 54027)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 54028)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 54056) {
                if (54029 <= t && t <= 54055)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 54057) {
                if (t === 54056)
                  return i.CLUSTER_BREAK.LV;
              } else if (54057 <= t && t <= 54083)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 54112) {
              if (t < 54085) {
                if (t === 54084)
                  return i.CLUSTER_BREAK.LV;
              } else if (54085 <= t && t <= 54111)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 54113) {
              if (t === 54112)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54140) {
              if (54113 <= t && t <= 54139)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 54140)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 54224) {
            if (t < 54169) {
              if (t < 54168) {
                if (54141 <= t && t <= 54167)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 54168)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54196) {
              if (54169 <= t && t <= 54195)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 54197) {
              if (t === 54196)
                return i.CLUSTER_BREAK.LV;
            } else if (54197 <= t && t <= 54223)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 54253) {
            if (t < 54225) {
              if (t === 54224)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54252) {
              if (54225 <= t && t <= 54251)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 54252)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 54280) {
            if (54253 <= t && t <= 54279)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 54281) {
            if (t === 54280)
              return i.CLUSTER_BREAK.LV;
          } else if (54281 <= t && t <= 54307)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 54589) {
          if (t < 54448) {
            if (t < 54365) {
              if (t < 54336) {
                if (t < 54309) {
                  if (t === 54308)
                    return i.CLUSTER_BREAK.LV;
                } else if (54309 <= t && t <= 54335)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 54337) {
                if (t === 54336)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 54364) {
                if (54337 <= t && t <= 54363)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 54364)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54393) {
              if (t < 54392) {
                if (54365 <= t && t <= 54391)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 54392)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54420) {
              if (54393 <= t && t <= 54419)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 54421) {
              if (t === 54420)
                return i.CLUSTER_BREAK.LV;
            } else if (54421 <= t && t <= 54447)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 54505) {
            if (t < 54476) {
              if (t < 54449) {
                if (t === 54448)
                  return i.CLUSTER_BREAK.LV;
              } else if (54449 <= t && t <= 54475)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 54477) {
              if (t === 54476)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54504) {
              if (54477 <= t && t <= 54503)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 54504)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 54560) {
            if (t < 54532) {
              if (54505 <= t && t <= 54531)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 54533) {
              if (t === 54532)
                return i.CLUSTER_BREAK.LV;
            } else if (54533 <= t && t <= 54559)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 54561) {
            if (t === 54560)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 54588) {
            if (54561 <= t && t <= 54587)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 54588)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 54756) {
          if (t < 54672) {
            if (t < 54617) {
              if (t < 54616) {
                if (54589 <= t && t <= 54615)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 54616)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54644) {
              if (54617 <= t && t <= 54643)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 54645) {
              if (t === 54644)
                return i.CLUSTER_BREAK.LV;
            } else if (54645 <= t && t <= 54671)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 54701) {
            if (t < 54673) {
              if (t === 54672)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 54700) {
              if (54673 <= t && t <= 54699)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 54700)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 54728) {
            if (54701 <= t && t <= 54727)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 54729) {
            if (t === 54728)
              return i.CLUSTER_BREAK.LV;
          } else if (54729 <= t && t <= 54755)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 54813) {
          if (t < 54784) {
            if (t < 54757) {
              if (t === 54756)
                return i.CLUSTER_BREAK.LV;
            } else if (54757 <= t && t <= 54783)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 54785) {
            if (t === 54784)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 54812) {
            if (54785 <= t && t <= 54811)
              return i.CLUSTER_BREAK.LVT;
          } else if (t === 54812)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 54868) {
          if (t < 54840) {
            if (54813 <= t && t <= 54839)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 54841) {
            if (t === 54840)
              return i.CLUSTER_BREAK.LV;
          } else if (54841 <= t && t <= 54867)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 54869) {
          if (t === 54868)
            return i.CLUSTER_BREAK.LV;
        } else if (t < 54896) {
          if (54869 <= t && t <= 54895)
            return i.CLUSTER_BREAK.LVT;
        } else if (t === 54896)
          return i.CLUSTER_BREAK.LV;
      } else if (t < 69632) {
        if (t < 55216) {
          if (t < 55037) {
            if (t < 54980) {
              if (t < 54925) {
                if (t < 54924) {
                  if (54897 <= t && t <= 54923)
                    return i.CLUSTER_BREAK.LVT;
                } else if (t === 54924)
                  return i.CLUSTER_BREAK.LV;
              } else if (t < 54952) {
                if (54925 <= t && t <= 54951)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t < 54953) {
                if (t === 54952)
                  return i.CLUSTER_BREAK.LV;
              } else if (54953 <= t && t <= 54979)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 55008) {
              if (t < 54981) {
                if (t === 54980)
                  return i.CLUSTER_BREAK.LV;
              } else if (54981 <= t && t <= 55007)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 55009) {
              if (t === 55008)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 55036) {
              if (55009 <= t && t <= 55035)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 55036)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 55120) {
            if (t < 55065) {
              if (t < 55064) {
                if (55037 <= t && t <= 55063)
                  return i.CLUSTER_BREAK.LVT;
              } else if (t === 55064)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 55092) {
              if (55065 <= t && t <= 55091)
                return i.CLUSTER_BREAK.LVT;
            } else if (t < 55093) {
              if (t === 55092)
                return i.CLUSTER_BREAK.LV;
            } else if (55093 <= t && t <= 55119)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 55149) {
            if (t < 55121) {
              if (t === 55120)
                return i.CLUSTER_BREAK.LV;
            } else if (t < 55148) {
              if (55121 <= t && t <= 55147)
                return i.CLUSTER_BREAK.LVT;
            } else if (t === 55148)
              return i.CLUSTER_BREAK.LV;
          } else if (t < 55176) {
            if (55149 <= t && t <= 55175)
              return i.CLUSTER_BREAK.LVT;
          } else if (t < 55177) {
            if (t === 55176)
              return i.CLUSTER_BREAK.LV;
          } else if (55177 <= t && t <= 55203)
            return i.CLUSTER_BREAK.LVT;
        } else if (t < 68097) {
          if (t < 65279) {
            if (t < 64286) {
              if (t < 55243) {
                if (55216 <= t && t <= 55238)
                  return i.CLUSTER_BREAK.V;
              } else if (55243 <= t && t <= 55291)
                return i.CLUSTER_BREAK.T;
            } else if (t < 65024) {
              if (t === 64286)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 65056) {
              if (65024 <= t && t <= 65039)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (65056 <= t && t <= 65071)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 66045) {
            if (t < 65438) {
              if (t === 65279)
                return i.CLUSTER_BREAK.CONTROL;
            } else if (t < 65520) {
              if (65438 <= t && t <= 65439)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (65520 <= t && t <= 65531)
              return i.CLUSTER_BREAK.CONTROL;
          } else if (t < 66272) {
            if (t === 66045)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 66422) {
            if (t === 66272)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (66422 <= t && t <= 66426)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 68325) {
          if (t < 68108) {
            if (t < 68101) {
              if (68097 <= t && t <= 68099)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (68101 <= t && t <= 68102)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 68152) {
            if (68108 <= t && t <= 68111)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 68159) {
            if (68152 <= t && t <= 68154)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t === 68159)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 69373) {
          if (t < 68900) {
            if (68325 <= t && t <= 68326)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 69291) {
            if (68900 <= t && t <= 68903)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (69291 <= t && t <= 69292)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 69446) {
          if (69373 <= t && t <= 69375)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 69506) {
          if (69446 <= t && t <= 69456)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (69506 <= t && t <= 69509)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 70016) {
        if (t < 69815) {
          if (t < 69747) {
            if (t < 69634) {
              if (t === 69632)
                return i.CLUSTER_BREAK.SPACINGMARK;
              if (t === 69633)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 69688) {
              if (t === 69634)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 69744) {
              if (69688 <= t && t <= 69702)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t === 69744)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 69762) {
            if (t < 69759) {
              if (69747 <= t && t <= 69748)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (69759 <= t && t <= 69761)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 69808) {
            if (t === 69762)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 69811) {
            if (69808 <= t && t <= 69810)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (69811 <= t && t <= 69814)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 69888)
          if (t < 69821) {
            if (t < 69817) {
              if (69815 <= t && t <= 69816)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (69817 <= t && t <= 69818)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 69826) {
            if (t === 69821)
              return i.CLUSTER_BREAK.PREPEND;
          } else {
            if (t === 69826)
              return i.CLUSTER_BREAK.EXTEND;
            if (t === 69837)
              return i.CLUSTER_BREAK.PREPEND;
          }
        else if (t < 69933) {
          if (t < 69927) {
            if (69888 <= t && t <= 69890)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 69932) {
            if (69927 <= t && t <= 69931)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t === 69932)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 69957) {
          if (69933 <= t && t <= 69940)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 70003) {
          if (69957 <= t && t <= 69958)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t === 70003)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 70194) {
        if (t < 70082) {
          if (t < 70067) {
            if (t < 70018) {
              if (70016 <= t && t <= 70017)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t === 70018)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 70070) {
            if (70067 <= t && t <= 70069)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 70079) {
            if (70070 <= t && t <= 70078)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (70079 <= t && t <= 70080)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 70095) {
          if (t < 70089) {
            if (70082 <= t && t <= 70083)
              return i.CLUSTER_BREAK.PREPEND;
          } else if (t < 70094) {
            if (70089 <= t && t <= 70092)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t === 70094)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 70188) {
          if (t === 70095)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 70191) {
          if (70188 <= t && t <= 70190)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (70191 <= t && t <= 70193)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 70209) {
        if (t < 70197) {
          if (t < 70196) {
            if (70194 <= t && t <= 70195)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t === 70196)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 70198) {
          if (t === 70197)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 70206) {
          if (70198 <= t && t <= 70199)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t === 70206)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 70371) {
        if (t < 70367) {
          if (t === 70209)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 70368) {
          if (t === 70367)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (70368 <= t && t <= 70370)
          return i.CLUSTER_BREAK.SPACINGMARK;
      } else if (t < 70400) {
        if (70371 <= t && t <= 70378)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 70402) {
        if (70400 <= t && t <= 70401)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (70402 <= t && t <= 70403)
        return i.CLUSTER_BREAK.SPACINGMARK;
    } else if (t < 72343) {
      if (t < 71339) {
        if (t < 70841) {
          if (t < 70512) {
            if (t < 70471) {
              if (t < 70463) {
                if (t < 70462) {
                  if (70459 <= t && t <= 70460)
                    return i.CLUSTER_BREAK.EXTEND;
                } else if (t === 70462)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (t < 70464) {
                if (t === 70463)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (t < 70465) {
                if (t === 70464)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (70465 <= t && t <= 70468)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 70487) {
              if (t < 70475) {
                if (70471 <= t && t <= 70472)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (70475 <= t && t <= 70477)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 70498) {
              if (t === 70487)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 70502) {
              if (70498 <= t && t <= 70499)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (70502 <= t && t <= 70508)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 70725) {
            if (t < 70712) {
              if (t < 70709) {
                if (70512 <= t && t <= 70516)
                  return i.CLUSTER_BREAK.EXTEND;
              } else if (70709 <= t && t <= 70711)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 70720) {
              if (70712 <= t && t <= 70719)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 70722) {
              if (70720 <= t && t <= 70721)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (70722 <= t && t <= 70724)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 70832) {
            if (t < 70726) {
              if (t === 70725)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t === 70726 || t === 70750)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 70833) {
            if (t === 70832)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 70835) {
            if (70833 <= t && t <= 70834)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (70835 <= t && t <= 70840)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 71096) {
          if (t < 70847)
            if (t < 70843) {
              if (t === 70841)
                return i.CLUSTER_BREAK.SPACINGMARK;
              if (t === 70842)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 70845) {
              if (70843 <= t && t <= 70844)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else {
              if (t === 70845)
                return i.CLUSTER_BREAK.EXTEND;
              if (t === 70846)
                return i.CLUSTER_BREAK.SPACINGMARK;
            }
          else if (t < 71087) {
            if (t < 70849) {
              if (70847 <= t && t <= 70848)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 70850) {
              if (t === 70849)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (70850 <= t && t <= 70851)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 71088) {
            if (t === 71087)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 71090) {
            if (71088 <= t && t <= 71089)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (71090 <= t && t <= 71093)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 71216) {
          if (t < 71102) {
            if (t < 71100) {
              if (71096 <= t && t <= 71099)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (71100 <= t && t <= 71101)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 71103) {
            if (t === 71102)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 71132) {
            if (71103 <= t && t <= 71104)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (71132 <= t && t <= 71133)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 71229) {
          if (t < 71219) {
            if (71216 <= t && t <= 71218)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 71227) {
            if (71219 <= t && t <= 71226)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (71227 <= t && t <= 71228)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 71230) {
          if (t === 71229)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 71231) {
          if (t === 71230)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (71231 <= t && t <= 71232)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 71999)
        if (t < 71463) {
          if (t < 71350) {
            if (t < 71341) {
              if (t === 71339)
                return i.CLUSTER_BREAK.EXTEND;
              if (t === 71340)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 71342) {
              if (t === 71341)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 71344) {
              if (71342 <= t && t <= 71343)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (71344 <= t && t <= 71349)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 71453) {
            if (t === 71350)
              return i.CLUSTER_BREAK.SPACINGMARK;
            if (t === 71351)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 71458) {
            if (71453 <= t && t <= 71455)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 71462) {
            if (71458 <= t && t <= 71461)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t === 71462)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 71984) {
          if (t < 71727) {
            if (t < 71724) {
              if (71463 <= t && t <= 71467)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (71724 <= t && t <= 71726)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 71736) {
            if (71727 <= t && t <= 71735)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 71737) {
            if (t === 71736)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (71737 <= t && t <= 71738)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 71995) {
          if (t < 71985) {
            if (t === 71984)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 71991) {
            if (71985 <= t && t <= 71989)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (71991 <= t && t <= 71992)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 71997) {
          if (71995 <= t && t <= 71996)
            return i.CLUSTER_BREAK.EXTEND;
        } else {
          if (t === 71997)
            return i.CLUSTER_BREAK.SPACINGMARK;
          if (t === 71998)
            return i.CLUSTER_BREAK.EXTEND;
        }
      else if (t < 72193)
        if (t < 72145)
          if (t < 72001) {
            if (t === 71999)
              return i.CLUSTER_BREAK.PREPEND;
            if (t === 72e3)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 72002) {
            if (t === 72001)
              return i.CLUSTER_BREAK.PREPEND;
          } else {
            if (t === 72002)
              return i.CLUSTER_BREAK.SPACINGMARK;
            if (t === 72003)
              return i.CLUSTER_BREAK.EXTEND;
          }
        else if (t < 72156) {
          if (t < 72148) {
            if (72145 <= t && t <= 72147)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 72154) {
            if (72148 <= t && t <= 72151)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (72154 <= t && t <= 72155)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 72160) {
          if (72156 <= t && t <= 72159)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else {
          if (t === 72160)
            return i.CLUSTER_BREAK.EXTEND;
          if (t === 72164)
            return i.CLUSTER_BREAK.SPACINGMARK;
        }
      else if (t < 72263) {
        if (t < 72249) {
          if (t < 72243) {
            if (72193 <= t && t <= 72202)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (72243 <= t && t <= 72248)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 72250) {
          if (t === 72249)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 72251) {
          if (t === 72250)
            return i.CLUSTER_BREAK.PREPEND;
        } else if (72251 <= t && t <= 72254)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 72281) {
        if (t < 72273) {
          if (t === 72263)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 72279) {
          if (72273 <= t && t <= 72278)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (72279 <= t && t <= 72280)
          return i.CLUSTER_BREAK.SPACINGMARK;
      } else if (t < 72324) {
        if (72281 <= t && t <= 72283)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 72330) {
        if (72324 <= t && t <= 72329)
          return i.CLUSTER_BREAK.PREPEND;
      } else if (72330 <= t && t <= 72342)
        return i.CLUSTER_BREAK.EXTEND;
    } else if (t < 94033) {
      if (t < 73104) {
        if (t < 72881) {
          if (t < 72766) {
            if (t < 72751) {
              if (t < 72344) {
                if (t === 72343)
                  return i.CLUSTER_BREAK.SPACINGMARK;
              } else if (72344 <= t && t <= 72345)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (t < 72752) {
              if (t === 72751)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (t < 72760) {
              if (72752 <= t && t <= 72758)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (72760 <= t && t <= 72765)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 72850) {
            if (t === 72766)
              return i.CLUSTER_BREAK.SPACINGMARK;
            if (t === 72767)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 72873) {
            if (72850 <= t && t <= 72871)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 72874) {
            if (t === 72873)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (72874 <= t && t <= 72880)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 73018) {
          if (t < 72884) {
            if (t < 72882) {
              if (t === 72881)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (72882 <= t && t <= 72883)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 72885) {
            if (t === 72884)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 73009) {
            if (72885 <= t && t <= 72886)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (73009 <= t && t <= 73014)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 73030) {
          if (t < 73020) {
            if (t === 73018)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 73023) {
            if (73020 <= t && t <= 73021)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (73023 <= t && t <= 73029)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 73031) {
          if (t === 73030)
            return i.CLUSTER_BREAK.PREPEND;
        } else if (t < 73098) {
          if (t === 73031)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (73098 <= t && t <= 73102)
          return i.CLUSTER_BREAK.SPACINGMARK;
      } else if (t < 73526) {
        if (t < 73459)
          if (t < 73109) {
            if (t < 73107) {
              if (73104 <= t && t <= 73105)
                return i.CLUSTER_BREAK.EXTEND;
            } else if (73107 <= t && t <= 73108)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (t < 73110) {
            if (t === 73109)
              return i.CLUSTER_BREAK.EXTEND;
          } else {
            if (t === 73110)
              return i.CLUSTER_BREAK.SPACINGMARK;
            if (t === 73111)
              return i.CLUSTER_BREAK.EXTEND;
          }
        else if (t < 73474) {
          if (t < 73461) {
            if (73459 <= t && t <= 73460)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 73472) {
            if (73461 <= t && t <= 73462)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (73472 <= t && t <= 73473)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 73475) {
          if (t === 73474)
            return i.CLUSTER_BREAK.PREPEND;
        } else if (t < 73524) {
          if (t === 73475)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (73524 <= t && t <= 73525)
          return i.CLUSTER_BREAK.SPACINGMARK;
      } else if (t < 78896)
        if (t < 73536) {
          if (t < 73534) {
            if (73526 <= t && t <= 73530)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (73534 <= t && t <= 73535)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 73537) {
          if (t === 73536)
            return i.CLUSTER_BREAK.EXTEND;
        } else {
          if (t === 73537)
            return i.CLUSTER_BREAK.SPACINGMARK;
          if (t === 73538)
            return i.CLUSTER_BREAK.EXTEND;
        }
      else if (t < 92912) {
        if (t < 78912) {
          if (78896 <= t && t <= 78911)
            return i.CLUSTER_BREAK.CONTROL;
        } else if (t < 78919) {
          if (t === 78912)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (78919 <= t && t <= 78933)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 92976) {
        if (92912 <= t && t <= 92916)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 94031) {
        if (92976 <= t && t <= 92982)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t === 94031)
        return i.CLUSTER_BREAK.EXTEND;
    } else if (t < 121476) {
      if (t < 119143)
        if (t < 113824) {
          if (t < 94180) {
            if (t < 94095) {
              if (94033 <= t && t <= 94087)
                return i.CLUSTER_BREAK.SPACINGMARK;
            } else if (94095 <= t && t <= 94098)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 94192) {
            if (t === 94180)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t < 113821) {
            if (94192 <= t && t <= 94193)
              return i.CLUSTER_BREAK.SPACINGMARK;
          } else if (113821 <= t && t <= 113822)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 118576) {
          if (t < 118528) {
            if (113824 <= t && t <= 113827)
              return i.CLUSTER_BREAK.CONTROL;
          } else if (118528 <= t && t <= 118573)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 119141) {
          if (118576 <= t && t <= 118598)
            return i.CLUSTER_BREAK.EXTEND;
        } else {
          if (t === 119141)
            return i.CLUSTER_BREAK.EXTEND;
          if (t === 119142)
            return i.CLUSTER_BREAK.SPACINGMARK;
        }
      else if (t < 119173) {
        if (t < 119150) {
          if (t < 119149) {
            if (119143 <= t && t <= 119145)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (t === 119149)
            return i.CLUSTER_BREAK.SPACINGMARK;
        } else if (t < 119155) {
          if (119150 <= t && t <= 119154)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 119163) {
          if (119155 <= t && t <= 119162)
            return i.CLUSTER_BREAK.CONTROL;
        } else if (119163 <= t && t <= 119170)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 121344) {
        if (t < 119210) {
          if (119173 <= t && t <= 119179)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 119362) {
          if (119210 <= t && t <= 119213)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (119362 <= t && t <= 119364)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 121403) {
        if (121344 <= t && t <= 121398)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 121461) {
        if (121403 <= t && t <= 121452)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t === 121461)
        return i.CLUSTER_BREAK.EXTEND;
    } else if (t < 123628) {
      if (t < 122907) {
        if (t < 121505) {
          if (t < 121499) {
            if (t === 121476)
              return i.CLUSTER_BREAK.EXTEND;
          } else if (121499 <= t && t <= 121503)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 122880) {
          if (121505 <= t && t <= 121519)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 122888) {
          if (122880 <= t && t <= 122886)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (122888 <= t && t <= 122904)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 123023) {
        if (t < 122915) {
          if (122907 <= t && t <= 122913)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (t < 122918) {
          if (122915 <= t && t <= 122916)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (122918 <= t && t <= 122922)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 123184) {
        if (t === 123023)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 123566) {
        if (123184 <= t && t <= 123190)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t === 123566)
        return i.CLUSTER_BREAK.EXTEND;
    } else if (t < 127995) {
      if (t < 125136) {
        if (t < 124140) {
          if (123628 <= t && t <= 123631)
            return i.CLUSTER_BREAK.EXTEND;
        } else if (124140 <= t && t <= 124143)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 125252) {
        if (125136 <= t && t <= 125142)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 127462) {
        if (125252 <= t && t <= 125258)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (127462 <= t && t <= 127487)
        return i.CLUSTER_BREAK.REGIONAL_INDICATOR;
    } else if (t < 917632) {
      if (t < 917504) {
        if (127995 <= t && t <= 127999)
          return i.CLUSTER_BREAK.EXTEND;
      } else if (t < 917536) {
        if (917504 <= t && t <= 917535)
          return i.CLUSTER_BREAK.CONTROL;
      } else if (917536 <= t && t <= 917631)
        return i.CLUSTER_BREAK.EXTEND;
    } else if (t < 917760) {
      if (917632 <= t && t <= 917759)
        return i.CLUSTER_BREAK.CONTROL;
    } else if (t < 918e3) {
      if (917760 <= t && t <= 917999)
        return i.CLUSTER_BREAK.EXTEND;
    } else if (918e3 <= t && t <= 921599)
      return i.CLUSTER_BREAK.CONTROL;
    return i.CLUSTER_BREAK.OTHER;
  }
  /**
   * Given a Unicode code point, returns if symbol is an extended pictographic or some other break
   * @param code {number} Unicode code point
   * @returns {number}
   */
  static getEmojiProperty(t) {
    if (t < 10160) {
      if (t < 9728) {
        if (t < 9e3) {
          if (t < 8482) {
            if (t < 8252) {
              if (t === 169 || t === 174)
                return i.EXTENDED_PICTOGRAPHIC;
            } else if (t === 8252 || t === 8265)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t < 8596) {
            if (t === 8482 || t === 8505)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t < 8617) {
            if (8596 <= t && t <= 8601)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t < 8986) {
            if (8617 <= t && t <= 8618)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (8986 <= t && t <= 8987)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 9410) {
          if (t < 9167) {
            if (t === 9e3 || t === 9096)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t < 9193) {
            if (t === 9167)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t < 9208) {
            if (9193 <= t && t <= 9203)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (9208 <= t && t <= 9210)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 9654) {
          if (t < 9642) {
            if (t === 9410)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (9642 <= t && t <= 9643)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 9664) {
          if (t === 9654)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 9723) {
          if (t === 9664)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (9723 <= t && t <= 9726)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 10035) {
        if (t < 10004) {
          if (t < 9748) {
            if (t < 9735) {
              if (9728 <= t && t <= 9733)
                return i.EXTENDED_PICTOGRAPHIC;
            } else if (9735 <= t && t <= 9746)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t < 9872) {
            if (9748 <= t && t <= 9861)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t < 9992) {
            if (9872 <= t && t <= 9989)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (9992 <= t && t <= 10002)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 10013) {
          if (t === 10004 || t === 10006)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 10017) {
          if (t === 10013)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t === 10017 || t === 10024)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 10067) {
        if (t < 10055) {
          if (t < 10052) {
            if (10035 <= t && t <= 10036)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t === 10052)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 10060) {
          if (t === 10055)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t === 10060 || t === 10062)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 10083) {
        if (t < 10071) {
          if (10067 <= t && t <= 10069)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t === 10071)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 10133) {
        if (10083 <= t && t <= 10087)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 10145) {
        if (10133 <= t && t <= 10135)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t === 10145)
        return i.EXTENDED_PICTOGRAPHIC;
    } else if (t < 127489) {
      if (t < 12951) {
        if (t < 11035) {
          if (t < 10548) {
            if (t === 10160 || t === 10175)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t < 11013) {
            if (10548 <= t && t <= 10549)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (11013 <= t && t <= 11015)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 11093) {
          if (t < 11088) {
            if (11035 <= t && t <= 11036)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t === 11088)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 12336) {
          if (t === 11093)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t === 12336 || t === 12349)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 127340) {
        if (t < 126976) {
          if (t === 12951 || t === 12953)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 127245) {
          if (126976 <= t && t <= 127231)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 127279) {
          if (127245 <= t && t <= 127247)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t === 127279)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 127374) {
        if (t < 127358) {
          if (127340 <= t && t <= 127345)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (127358 <= t && t <= 127359)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 127377) {
        if (t === 127374)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 127405) {
        if (127377 <= t && t <= 127386)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (127405 <= t && t <= 127461)
        return i.EXTENDED_PICTOGRAPHIC;
    } else if (t < 128981) {
      if (t < 127561) {
        if (t < 127535) {
          if (t < 127514) {
            if (127489 <= t && t <= 127503)
              return i.EXTENDED_PICTOGRAPHIC;
          } else if (t === 127514)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 127538) {
          if (t === 127535)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (t < 127548) {
          if (127538 <= t && t <= 127546)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (127548 <= t && t <= 127551)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 128326) {
        if (t < 128e3) {
          if (127561 <= t && t <= 127994)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (128e3 <= t && t <= 128317)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 128640) {
        if (128326 <= t && t <= 128591)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 128884) {
        if (128640 <= t && t <= 128767)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (128884 <= t && t <= 128895)
        return i.EXTENDED_PICTOGRAPHIC;
    } else if (t < 129198) {
      if (t < 129096) {
        if (t < 129036) {
          if (128981 <= t && t <= 129023)
            return i.EXTENDED_PICTOGRAPHIC;
        } else if (129036 <= t && t <= 129039)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 129114) {
        if (129096 <= t && t <= 129103)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (t < 129160) {
        if (129114 <= t && t <= 129119)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (129160 <= t && t <= 129167)
        return i.EXTENDED_PICTOGRAPHIC;
    } else if (t < 129340) {
      if (t < 129292) {
        if (129198 <= t && t <= 129279)
          return i.EXTENDED_PICTOGRAPHIC;
      } else if (129292 <= t && t <= 129338)
        return i.EXTENDED_PICTOGRAPHIC;
    } else if (t < 129351) {
      if (129340 <= t && t <= 129349)
        return i.EXTENDED_PICTOGRAPHIC;
    } else if (t < 130048) {
      if (129351 <= t && t <= 129791)
        return i.EXTENDED_PICTOGRAPHIC;
    } else if (130048 <= t && t <= 131069)
      return i.EXTENDED_PICTOGRAPHIC;
    return i.CLUSTER_BREAK.OTHER;
  }
}
Ft.default = O;
var we = ut && ut.__importDefault || function(x) {
  return x && x.__esModule ? x : { default: x };
};
Object.defineProperty(Di, "__esModule", { value: !0 });
const Xe = we(Ft);
var Me = Di.default = Xe.default;
class ye {
  /**
   * Construct a text wrapper which will measure text using the specified measurement provider.
   * @param {MeasurementProvider} measurementProvider - a helper object to provide text measurement services.
   */
  constructor(t) {
    this._measurementProvider = t, this._cache = {}, this._graphemer = new Me();
  }
  /**
   * Wrap the provided text into lines restricted to a maximum width. See Unicode Standard Annex (UAX) #14.
   * @param {number} maxWidth - the maximum allowed width of a line.
   * @param {string} text - the text to be wrapped. Will be split on whitespace.
   * @returns {Array.<string>} an array containing the wrapped lines of text.
   */
  wrapText(t, e) {
    e = e.normalize();
    const r = `${t}-${e}`;
    if (this._cache[r])
      return this._cache[r];
    const f = this._measurementProvider.beginMeasurementSession(), E = new Ui(e);
    let a = 0, u, R = null;
    const T = [];
    try {
      for (; u = E.nextBreak(); ) {
        const _ = e.slice(a, u.position).replace(/\n+$/, "");
        let L = (R || "").concat(_), b = this._measurementProvider.measureText(L);
        if (b > t)
          if (this._measurementProvider.measureText(_) > t) {
            const A = this._graphemer.splitGraphemes(_);
            for (const C of A)
              L = (R || "").concat(C), b = this._measurementProvider.measureText(L), R === null || b <= t ? R = L : (T.push(R), R = C);
          } else
            R !== null && T.push(R), R = _;
        else
          R = L;
        u.required && (R !== null && T.push(R), R = null), a = u.position;
      }
    } catch (_) {
      return console.warn("LineBreaker failed, using simple word wrapping:", _), this._fallbackWrapText(t, e, f);
    }
    return R = R || "", (R.length > 0 || T.length === 0) && T.push(R), this._cache[r] = T, this._measurementProvider.endMeasurementSession(f), T;
  }
  /**
   * Fallback text wrapping method for when LineBreaker fails
   * @param {number} maxWidth - the maximum allowed width of a line.
   * @param {string} text - the text to be wrapped.
   * @param {*} measurementSession - the current measurement session.
   * @returns {Array.<string>} wrapped lines of text.
   */
  _fallbackWrapText(t, e, r) {
    const f = e.split(/\s+/), E = [];
    let a = "";
    for (const u of f) {
      const R = a ? `${a} ${u}` : u;
      this._measurementProvider.measureText(R) <= t || a === "" ? a = R : (E.push(a), a = u);
    }
    return a && E.push(a), this._measurementProvider.endMeasurementSession(r), E.length > 0 ? E : [""];
  }
}
class Oe {
  /**
   * @param {CanvasRenderingContext2D} ctx - provides a canvas rendering context
   * with 'font' set to the text style of the text to be wrapped.
   */
  constructor(t) {
    this._ctx = t, this._cache = {};
  }
  // We don't need to set up or tear down anything here. Should these be removed altogether?
  /**
   * Called by the TextWrapper before a batch of zero or more calls to measureText().
   */
  beginMeasurementSession() {
  }
  /**
   * Called by the TextWrapper after a batch of zero or more calls to measureText().
   */
  endMeasurementSession() {
  }
  /**
   * Measure a whole string as one unit.
   * @param {string} text - the text to measure.
   * @returns {number} - the length of the string.
   */
  measureText(t) {
    return this._cache[t] || (this._cache[t] = this._ctx.measureText(t).width), this._cache[t];
  }
}
const g = {
  MAX_LINE_WIDTH: 170,
  // Maximum width, in Scratch pixels, of a single line of text
  MIN_WIDTH: 50,
  // Minimum width, in Scratch pixels, of a text bubble
  STROKE_WIDTH: 4,
  // Thickness of the stroke around the bubble. Only half's visible because it's drawn under the fill
  PADDING: 10,
  // Padding around the text area
  CORNER_RADIUS: 16,
  // Radius of the rounded corners
  TAIL_HEIGHT: 12,
  // Height of the speech bubble's "tail". Probably should be a constant.
  FONT: "Helvetica",
  // Font to render the text with
  FONT_SIZE: 14,
  // Font size, in Scratch pixels
  FONT_HEIGHT_RATIO: 0.9,
  // Height, in Scratch pixels, of the text, as a proportion of the font's size
  LINE_HEIGHT: 16,
  // Spacing between each line of text
  COLORS: {
    BUBBLE_FILL: "white",
    BUBBLE_STROKE: "rgba(0, 0, 0, 0.15)",
    TEXT_FILL: "#575E75"
  }
};
class nt extends m {
  /**
   * Create a new text bubble skin.
   * @param {!int} id - The ID for this Skin.
   * @param {!RenderWebGL} renderer - The renderer which will use this skin.
   * @constructor
   * @extends Skin
   */
  constructor(t, e) {
    super(t), this._renderer = e, this._canvas = document.createElement("canvas"), this._size = [0, 0], this._renderedScale = 0, this._lines = [], this._textAreaSize = { width: 0, height: 0 }, this._bubbleType = "", this._pointsLeft = !1, this._textDirty = !0, this._textureDirty = !0, this.measurementProvider = new Oe(this._canvas.getContext("2d")), this.textWrapper = new ye(this.measurementProvider), this._restyleCanvas();
  }
  /**
   * Dispose of this object. Do not use it after calling this method.
   */
  dispose() {
    this._texture && (this._renderer.gl.deleteTexture(this._texture), this._texture = null), this._canvas = null, super.dispose();
  }
  /**
   * @return {Array<number>} the dimensions, in Scratch units, of this skin.
   */
  get size() {
    return this._textDirty && this._reflowLines(), this._size;
  }
  /**
   * Set parameters for this text bubble.
   * @param {!string} type - either "say" or "think".
   * @param {!string} text - the text for the bubble.
   * @param {!boolean} pointsLeft - which side the bubble is pointing.
   */
  setTextBubble(t, e, r) {
    this._text = e, this._bubbleType = t, this._pointsLeft = r, this._textDirty = !0, this._textureDirty = !0, this.emit(m.Events.WasAltered);
  }
  /**
   * Re-style the canvas after resizing it. This is necessary to ensure proper text measurement.
   */
  _restyleCanvas() {
    this._canvas.getContext("2d").font = `${g.FONT_SIZE}px ${g.FONT}, sans-serif`;
  }
  /**
   * Update the array of wrapped lines and the text dimensions.
   */
  _reflowLines() {
    this._lines = this.textWrapper.wrapText(g.MAX_LINE_WIDTH, this._text);
    let t = 0;
    for (const f of this._lines)
      t = Math.max(t, this.measurementProvider.measureText(f));
    const e = Math.max(t, g.MIN_WIDTH) + g.PADDING * 2, r = g.LINE_HEIGHT * this._lines.length + g.PADDING * 2;
    this._textAreaSize.width = e, this._textAreaSize.height = r, this._size[0] = e + g.STROKE_WIDTH, this._size[1] = r + g.STROKE_WIDTH + g.TAIL_HEIGHT, this._textDirty = !1;
  }
  /**
   * Render this text bubble at a certain scale, using the current parameters, to the canvas.
   * @param {number} scale The scale to render the bubble at
   */
  _renderTextBubble(t) {
    const e = this._canvas.getContext("2d");
    this._textDirty && this._reflowLines();
    const r = this._textAreaSize.width, f = this._textAreaSize.height;
    this._canvas.width = Math.ceil(this._size[0] * t), this._canvas.height = Math.ceil(this._size[1] * t), this._restyleCanvas(), e.setTransform(1, 0, 0, 1, 0, 0), e.clearRect(0, 0, this._canvas.width, this._canvas.height), e.scale(t, t), e.translate(g.STROKE_WIDTH * 0.5, g.STROKE_WIDTH * 0.5), e.save(), this._pointsLeft && (e.scale(-1, 1), e.translate(-r, 0)), e.beginPath(), e.moveTo(g.CORNER_RADIUS, f), e.arcTo(0, f, 0, f - g.CORNER_RADIUS, g.CORNER_RADIUS), e.arcTo(0, 0, r, 0, g.CORNER_RADIUS), e.arcTo(r, 0, r, f, g.CORNER_RADIUS), e.arcTo(
      r,
      f,
      r - g.CORNER_RADIUS,
      f,
      g.CORNER_RADIUS
    ), e.save(), e.translate(r - g.CORNER_RADIUS, f), this._bubbleType === "say" ? (e.bezierCurveTo(0, 4, 4, 8, 4, 10), e.arcTo(4, 12, 2, 12, 2), e.bezierCurveTo(-1, 12, -11, 8, -16, 0), e.closePath()) : (e.arc(-16, 0, 4, 0, Math.PI), e.closePath(), e.moveTo(-7, 7.25), e.arc(-9.25, 7.25, 2.25, 0, Math.PI * 2), e.moveTo(0, 9.5), e.arc(-1.5, 9.5, 1.5, 0, Math.PI * 2)), e.restore(), e.fillStyle = g.COLORS.BUBBLE_FILL, e.strokeStyle = g.COLORS.BUBBLE_STROKE, e.lineWidth = g.STROKE_WIDTH, e.stroke(), e.fill(), e.restore(), e.fillStyle = g.COLORS.TEXT_FILL, e.font = `${g.FONT_SIZE}px ${g.FONT}, sans-serif`;
    const E = this._lines;
    for (let a = 0; a < E.length; a++) {
      const u = E[a];
      e.fillText(
        u,
        g.PADDING,
        g.PADDING + g.LINE_HEIGHT * a + g.FONT_HEIGHT_RATIO * g.FONT_SIZE
      );
    }
    this._renderedScale = t;
  }
  updateSilhouette(t = [100, 100]) {
    this.getTexture(t);
  }
  /**
   * @param {Array<number>} scale - The scaling factors to be used, each in the [0,100] range.
   * @return {WebGLTexture} The GL texture representation of this skin when drawing at the given scale.
   */
  getTexture(t) {
    const r = (t ? Math.max(Math.abs(t[0]), Math.abs(t[1])) : 100) / 100;
    if (this._textureDirty || this._renderedScale !== r) {
      this._renderTextBubble(r), this._textureDirty = !1;
      const E = this._canvas.getContext("2d").getImageData(0, 0, this._canvas.width, this._canvas.height), a = this._renderer.gl;
      if (this._texture === null) {
        const u = {
          auto: !1,
          wrap: a.CLAMP_TO_EDGE
        };
        this._texture = h.createTexture(a, u);
      }
      this._setTexture(E);
    }
    return this._texture;
  }
}
class ft extends m {
  /**
   * Create a new Video Skin.
   * @extends Skin
   * @param {!int} id - The ID for this Skin.
   * @param {!RenderWebGL} renderer - The renderer which will use this skin.
   */
  constructor(t, e) {
    super(t), this._renderer = e, this._textureSize = [0, 0];
  }
  /**
   * Dispose of this object. Do not use it after calling this method.
   */
  dispose() {
    this._deleteTexture(), super.dispose();
  }
  /**
   * @return {Array<number>} the "native" size, in texels, of this skin.
   */
  get size() {
    return this._textureSize;
  }
  /**
   * @param {?Array<Number>} scale - The screen-space scaling factors.
   * @param {Drawable} drawable - The drawable that this skin's texture will be applied to.
   * @return {boolean} Always false: camera frames are scaled to the stage and look blocky with nearest.
   */
  // eslint-disable-next-line no-unused-vars
  useNearest(t, e) {
    return !1;
  }
  /**
   * @param {Array<number>} scale - The scaling factors to be used.
   * @return {WebGLTexture} The GL texture representation of this skin when drawing at the given scale.
   */
  // eslint-disable-next-line no-unused-vars
  getTexture(t) {
    return this._texture;
  }
  /**
   * Upload the current frame of the video, or clear the skin when no frame is available.
   * @param {?HTMLVideoElement} video - the video to show.
   * @fires Skin.event:WasAltered
   */
  setVideo(t) {
    const e = t ? t.videoWidth : 0, r = t ? t.videoHeight : 0;
    if (!e || !r) {
      this._deleteTexture(), this._setSize(0, 0);
      return;
    }
    if (t.readyState < t.HAVE_CURRENT_DATA) return;
    const f = this._renderer.gl;
    this._texture === null && (this._texture = h.createTexture(f, { auto: !1, wrap: f.CLAMP_TO_EDGE })), f.bindTexture(f.TEXTURE_2D, this._texture), f.texImage2D(f.TEXTURE_2D, 0, f.RGBA, f.RGBA, f.UNSIGNED_BYTE, t), this._setSize(e, r);
  }
  /**
   * @param {int} width - the frame width, in pixels.
   * @param {int} height - the frame height, in pixels.
   * @private
   */
  _setSize(t, e) {
    this._textureSize[0] === t && this._textureSize[1] === e || (this._textureSize = [t, e], this._rotationCenter[0] = t / 2, this._rotationCenter[1] = e / 2, this.emit(m.Events.WasAltered));
  }
  /**
   * @private
   */
  _deleteTexture() {
    this._texture && (this._renderer.gl.deleteTexture(this._texture), this._texture = null);
  }
}
class I {
  /**
   * A utility for creating and comparing axis-aligned rectangles.
   * Rectangles are always initialized to the "largest possible rectangle";
   * use one of the init* methods below to set up a particular rectangle.
   * @constructor
   */
  constructor() {
    this.left = -1 / 0, this.right = 1 / 0, this.bottom = -1 / 0, this.top = 1 / 0;
  }
  /**
   * Initialize a Rectangle from given Scratch-coordinate bounds.
   * @param {number} left Left bound of the rectangle.
   * @param {number} right Right bound of the rectangle.
   * @param {number} bottom Bottom bound of the rectangle.
   * @param {number} top Top bound of the rectangle.
   */
  initFromBounds(t, e, r, f) {
    this.left = t, this.right = e, this.bottom = r, this.top = f;
  }
  /**
   * Initialize a Rectangle to the minimum AABB around a set of points.
   * @param {Array<Array<number>>} points Array of [x, y] points.
   */
  initFromPointsAABB(t) {
    this.left = 1 / 0, this.right = -1 / 0, this.top = -1 / 0, this.bottom = 1 / 0;
    for (let e = 0; e < t.length; e++) {
      const r = t[e][0], f = t[e][1];
      r < this.left && (this.left = r), r > this.right && (this.right = r), f > this.top && (this.top = f), f < this.bottom && (this.bottom = f);
    }
  }
  /**
   * Initialize a Rectangle to a 1 unit square centered at 0 x 0 transformed
   * by a model matrix.
   * @param {Array.<number>} m A 4x4 matrix to transform the rectangle by.
   * @tutorial Rectangle-AABB-Matrix
   */
  initFromModelMatrix(t) {
    const e = t[12], r = t[3 * 4 + 1], f = Math.abs(0.5 * t[0 * 4 + 0]) + Math.abs(0.5 * t[1 * 4 + 0]), E = Math.abs(0.5 * t[0 * 4 + 1]) + Math.abs(0.5 * t[1 * 4 + 1]);
    this.left = -f + e, this.right = f + e, this.top = E + r, this.bottom = -E + r;
  }
  /**
   * Determine if this Rectangle intersects some other.
   * Note that this is a comparison assuming the Rectangle was
   * initialized with Scratch-space bounds or points.
   * @param {!Rectangle} other Rectangle to check if intersecting.
   * @return {boolean} True if this Rectangle intersects other.
   */
  intersects(t) {
    return this.left <= t.right && t.left <= this.right && this.top >= t.bottom && t.top >= this.bottom;
  }
  /**
   * Determine if this Rectangle fully contains some other.
   * Note that this is a comparison assuming the Rectangle was
   * initialized with Scratch-space bounds or points.
   * @param {!Rectangle} other Rectangle to check if fully contained.
   * @return {boolean} True if this Rectangle fully contains other.
   */
  contains(t) {
    return t.left > this.left && t.right < this.right && t.top < this.top && t.bottom > this.bottom;
  }
  /**
   * Clamp a Rectangle to bounds.
   * @param {number} left Left clamp.
   * @param {number} right Right clamp.
   * @param {number} bottom Bottom clamp.
   * @param {number} top Top clamp.
   */
  clamp(t, e, r, f) {
    this.left = Math.max(this.left, t), this.right = Math.min(this.right, e), this.bottom = Math.max(this.bottom, r), this.top = Math.min(this.top, f), this.left = Math.min(this.left, e), this.right = Math.max(this.right, t), this.bottom = Math.min(this.bottom, f), this.top = Math.max(this.top, r);
  }
  /**
   * Push out the Rectangle to integer bounds.
   */
  snapToInt() {
    this.left = Math.floor(this.left), this.right = Math.ceil(this.right), this.bottom = Math.floor(this.bottom), this.top = Math.ceil(this.top);
  }
  /**
   * Compute the intersection of two bounding Rectangles.
   * Could be an impossible box if they don't intersect.
   * @param {Rectangle} a One rectangle
   * @param {Rectangle} b Other rectangle
   * @param {?Rectangle} result A resulting storage rectangle  (safe to pass
   *                            a or b if you want to overwrite one)
   * @returns {Rectangle} resulting rectangle
   */
  static intersect(t, e, r = new I()) {
    return r.left = Math.max(t.left, e.left), r.right = Math.min(t.right, e.right), r.top = Math.min(t.top, e.top), r.bottom = Math.max(t.bottom, e.bottom), r;
  }
  /**
   * Compute the union of two bounding Rectangles.
   * @param {Rectangle} a One rectangle
   * @param {Rectangle} b Other rectangle
   * @param {?Rectangle} result A resulting storage rectangle  (safe to pass
   *                            a or b if you want to overwrite one)
   * @returns {Rectangle} resulting rectangle
   */
  static union(t, e, r = new I()) {
    return r.left = Math.min(t.left, e.left), r.right = Math.max(t.right, e.right), r.top = Math.max(t.top, e.top), r.bottom = Math.min(t.bottom, e.bottom), r;
  }
  /**
   * Width of the Rectangle.
   * @return {number} Width of rectangle.
   */
  get width() {
    return Math.abs(this.left - this.right);
  }
  /**
   * Height of the Rectangle.
   * @return {number} Height of rectangle.
   */
  get height() {
    return Math.abs(this.top - this.bottom);
  }
}
const Ge = ([x, t, e], r) => {
  let f = 0;
  x /= 255, t /= 255, e /= 255;
  let E = 0;
  t < e && (E = t, t = e, e = E, f = -1), x < t && (E = x, x = t, t = E, f = -2 / 6 - f);
  const a = x - Math.min(t, e), u = Math.abs(f + (t - e) / (6 * a + Number.EPSILON)), R = a / (x + Number.EPSILON), T = x;
  return r[0] = u, r[1] = R, r[2] = T, r;
}, ke = ([x, t, e], r) => {
  if (t === 0)
    return r[0] = r[1] = r[2] = e * 255 + 0.5, r;
  x %= 1;
  const f = x * 6 | 0, E = x * 6 - f, a = e * (1 - t), u = e * (1 - t * E), R = e * (1 - t * (1 - E));
  let T = 0, _ = 0, L = 0;
  switch (f) {
    case 0:
      T = e, _ = R, L = a;
      break;
    case 1:
      T = u, _ = e, L = a;
      break;
    case 2:
      T = a, _ = e, L = R;
      break;
    case 3:
      T = a, _ = u, L = e;
      break;
    case 4:
      T = R, _ = a, L = e;
      break;
    case 5:
      T = e, _ = a, L = u;
      break;
  }
  return r[0] = T * 255 + 0.5, r[1] = _ * 255 + 0.5, r[2] = L * 255 + 0.5, r;
}, H = 0.5, z = 0.5, Fe = [0, 0, 0];
class Tt {
  /**
   * Transform a color in-place given the drawable's effect uniforms.  Will apply
   * Ghost and Color and Brightness effects.
   * @param {Drawable} drawable The drawable to get uniforms from.
   * @param {Uint8ClampedArray} inOutColor The color to transform.
   * @param {number} [effectMask] A bitmask for which effects to use. Optional.
   * @returns {Uint8ClampedArray} dst filled with the transformed color
   */
  static transformColor(t, e, r) {
    if (e[3] === 0)
      return e;
    let f = t.enabledEffects;
    typeof r == "number" && (f &= r);
    const E = t.getUniforms(), a = (f & B.EFFECT_INFO.color.mask) !== 0, u = (f & B.EFFECT_INFO.brightness.mask) !== 0;
    if (a || u) {
      const R = e[3] / 255;
      if (e[0] /= R, e[1] /= R, e[2] /= R, a) {
        const T = Ge(e, Fe), _ = 0.11 / 2, L = 0.09;
        T[2] < _ ? (T[0] = 0, T[1] = 1, T[2] = _) : T[1] < L && (T[0] = 0, T[1] = L), T[0] = E.u_color + T[0] + 1, ke(T, e);
      }
      if (u) {
        const T = E.u_brightness * 255;
        e[0] += T, e[1] += T, e[2] += T;
      }
      e[0] *= R, e[1] *= R, e[2] *= R;
    }
    return f & B.EFFECT_INFO.ghost.mask && (e[0] *= E.u_ghost, e[1] *= E.u_ghost, e[2] *= E.u_ghost, e[3] *= E.u_ghost), e;
  }
  /**
   * Transform a texture coordinate to one that would be select after applying shader effects.
   * @param {Drawable} drawable The drawable whose effects to emulate.
   * @param {twgl.v3} vec The texture coordinate to transform.
   * @param {twgl.v3} dst A place to store the output coordinate.
   * @return {twgl.v3} dst - The coordinate after being transform by effects.
   */
  static transformPoint(t, e, r) {
    h.v3.copy(e, r);
    const f = t.enabledEffects, E = t.getUniforms();
    if (f & B.EFFECT_INFO.mosaic.mask && (r[0] = E.u_mosaic * r[0] % 1, r[1] = E.u_mosaic * r[1] % 1), f & B.EFFECT_INFO.pixelate.mask) {
      const a = t.skin.getUniforms(), u = a.u_skinSize[0] / E.u_pixelate, R = a.u_skinSize[1] / E.u_pixelate;
      r[0] = (Math.floor(r[0] * u) + H) / u, r[1] = (Math.floor(r[1] * R) + z) / R;
    }
    if (f & B.EFFECT_INFO.whirl.mask) {
      const u = r[0] - H, R = r[1] - z, T = Math.sqrt(Math.pow(u, 2) + Math.pow(R, 2)), _ = Math.max(1 - T / 0.5, 0), L = E.u_whirl * _ * _, b = Math.sin(L), S = Math.cos(L), A = S, C = -b, p = b, N = S;
      r[0] = A * u + p * R + H, r[1] = C * u + N * R + z;
    }
    if (f & B.EFFECT_INFO.fisheye.mask) {
      const a = (r[0] - H) / H, u = (r[1] - z) / z, R = Math.sqrt(a * a + u * u), T = Math.pow(Math.min(R, 1), E.u_fisheye) * Math.max(1, R), _ = a / R, L = u / R;
      r[0] = H + T * _ * H, r[1] = z + T * L * z;
    }
    return r;
  }
}
var vt = { exports: {} }, wt = { exports: {} };
function _t() {
  this._events = {};
}
_t.prototype = {
  on: function(x, t) {
    this._events || (this._events = {});
    var e = this._events;
    return (e[x] || (e[x] = [])).push(t), this;
  },
  removeListener: function(x, t) {
    var e = this._events[x] || [], r;
    for (r = e.length - 1; r >= 0 && e[r]; r--)
      (e[r] === t || e[r].cb === t) && e.splice(r, 1);
  },
  removeAllListeners: function(x) {
    x ? this._events[x] && (this._events[x] = []) : this._events = {};
  },
  listeners: function(x) {
    return this._events ? this._events[x] || [] : [];
  },
  emit: function(x) {
    this._events || (this._events = {});
    var t = Array.prototype.slice.call(arguments, 1), e, r = this._events[x] || [];
    for (e = r.length - 1; e >= 0 && r[e]; e--)
      r[e].apply(this, t);
    return this;
  },
  when: function(x, t) {
    return this.once(x, t, !0);
  },
  once: function(x, t, e) {
    if (!t) return this;
    function r() {
      e || this.removeListener(x, r), t.apply(this, arguments) && e && this.removeListener(x, r);
    }
    return r.cb = t, this.on(x, r), this;
  }
};
_t.mixin = function(x) {
  var t = _t.prototype, e;
  for (e in t)
    t.hasOwnProperty(e) && (x.prototype[e] = t[e]);
};
var He = _t, ze = He;
function G() {
}
ze.mixin(G);
G.prototype.write = function(x, t, e) {
  this.emit("item", x, t, e);
};
G.prototype.end = function() {
  this.emit("end"), this.removeAllListeners();
};
G.prototype.pipe = function(x) {
  var t = this;
  t.emit("unpipe", x), x.emit("pipe", t);
  function e() {
    x.write.apply(x, Array.prototype.slice.call(arguments));
  }
  function r() {
    !x._isStdio && x.end();
  }
  return t.on("item", e), t.on("end", r), t.when("unpipe", function(f) {
    var E = f === x || typeof f == "undefined";
    return E && (t.removeListener("item", e), t.removeListener("end", r), x.emit("unpipe")), E;
  }), x;
};
G.prototype.unpipe = function(x) {
  return this.emit("unpipe", x), this;
};
G.prototype.format = function(x) {
  throw new Error([
    "Warning: .format() is deprecated in Minilog v2! Use .pipe() instead. For example:",
    "var Minilog = require('minilog');",
    "Minilog",
    "  .pipe(Minilog.backends.console.formatClean)",
    "  .pipe(Minilog.backends.console);"
  ].join(`
`));
};
G.mixin = function(x) {
  var t = G.prototype, e;
  for (e in t)
    t.hasOwnProperty(e) && (x.prototype[e] = t[e]);
};
var F = G, We = F, Lt = { debug: 1, info: 2, warn: 3, error: 4 };
function j() {
  this.enabled = !0, this.defaultResult = !0, this.clear();
}
We.mixin(j);
j.prototype.allow = function(x, t) {
  return this._white.push({ n: x, l: Lt[t] }), this;
};
j.prototype.deny = function(x, t) {
  return this._black.push({ n: x, l: Lt[t] }), this;
};
j.prototype.clear = function() {
  return this._white = [], this._black = [], this;
};
function ni(x, t) {
  return x.n.test ? x.n.test(t) : x.n == t;
}
j.prototype.test = function(x, t) {
  var e, r = Math.max(this._white.length, this._black.length);
  for (e = 0; e < r; e++) {
    if (this._white[e] && ni(this._white[e], x) && Lt[t] >= this._white[e].l)
      return !0;
    if (this._black[e] && ni(this._black[e], x) && Lt[t] <= this._black[e].l)
      return !1;
  }
  return this.defaultResult;
};
j.prototype.write = function(x, t, e) {
  if (!this.enabled || this.test(x, t))
    return this.emit("item", x, t, e);
};
var je = j;
(function(x, t) {
  var e = F, r = je, f = new e(), E = Array.prototype.slice;
  t = x.exports = function(u) {
    var R = function() {
      return f.write(u, void 0, E.call(arguments)), R;
    };
    return R.debug = function() {
      return f.write(u, "debug", E.call(arguments)), R;
    }, R.info = function() {
      return f.write(u, "info", E.call(arguments)), R;
    }, R.warn = function() {
      return f.write(u, "warn", E.call(arguments)), R;
    }, R.error = function() {
      return f.write(u, "error", E.call(arguments)), R;
    }, R.log = R.debug, R.suggest = t.suggest, R.format = f.format, R;
  }, t.defaultBackend = t.defaultFormatter = null, t.pipe = function(a) {
    return f.pipe(a);
  }, t.end = t.unpipe = t.disable = function(a) {
    return f.unpipe(a);
  }, t.Transform = e, t.Filter = r, t.suggest = new r(), t.enable = function() {
    return t.defaultFormatter ? f.pipe(t.suggest).pipe(t.defaultFormatter).pipe(t.defaultBackend) : f.pipe(t.suggest).pipe(t.defaultBackend);
  };
})(wt, wt.exports);
var $e = wt.exports, fi = {
  black: "#000",
  red: "#c23621",
  green: "#25bc26",
  yellow: "#bbbb00",
  blue: "#492ee1",
  magenta: "#d338d3",
  cyan: "#33bbc8",
  gray: "#808080",
  purple: "#708"
};
function qe(x, t) {
  return t ? "color: #fff; background: " + fi[x] + ";" : "color: " + fi[x] + ";";
}
var pi = qe, Ze = F, gt = pi, Je = { debug: ["cyan"], info: ["purple"], warn: ["yellow", !0], error: ["red", !0] }, jt = new Ze();
jt.write = function(x, t, e) {
  var r = console.log;
  console[t] && console[t].apply && (r = console[t], r.apply(console, ["%c" + x + " %c" + t, gt("gray"), gt.apply(gt, Je[t])].concat(e)));
};
jt.pipe = function() {
};
var Ye = jt, Qe = F, st = pi, si = { debug: ["gray"], info: ["purple"], warn: ["yellow", !0], error: ["red", !0] }, $t = new Qe();
$t.write = function(x, t, e) {
  var r = console.log;
  t != "debug" && console[t] && (r = console[t]);
  var f = 0;
  if (t != "info") {
    for (; f < e.length && typeof e[f] == "string"; f++)
      ;
    r.apply(console, ["%c" + x + " " + e.slice(0, f).join(" "), st.apply(st, si[t])].concat(e.slice(f)));
  } else
    r.apply(console, ["%c" + x, st.apply(st, si[t])].concat(e));
};
$t.pipe = function() {
};
var ce = $t, oe = F, de = /\n+$/, tt = new oe();
tt.write = function(x, t, e) {
  var r = e.length - 1;
  if (!(typeof console == "undefined" || !console.log)) {
    if (console.log.apply)
      return console.log.apply(console, [x, t].concat(e));
    if (JSON && JSON.stringify) {
      e[r] && typeof e[r] == "string" && (e[r] = e[r].replace(de, ""));
      try {
        for (r = 0; r < e.length; r++)
          e[r] = JSON.stringify(e[r]);
      } catch (f) {
      }
      console.log(e.join(" "));
    }
  }
};
tt.formatters = ["color", "minilog"];
tt.color = Ye;
tt.minilog = ce;
var tr = tt, Nt, Ei;
function ir() {
  if (Ei) return Nt;
  Ei = 1;
  var x = F, t = [], e = new x();
  return e.write = function(r, f, E) {
    t.push([r, f, E]);
  }, e.get = function() {
    return t;
  }, e.empty = function() {
    t = [];
  }, Nt = e, Nt;
}
var Dt, xi;
function er() {
  if (xi) return Dt;
  xi = 1;
  var x = F, t = !1, e = new x();
  return e.write = function(r, f, E) {
    if (!(typeof window == "undefined" || typeof JSON == "undefined" || !JSON.stringify || !JSON.parse))
      try {
        t || (t = window.localStorage.minilog ? JSON.parse(window.localStorage.minilog) : []), t.push([(/* @__PURE__ */ new Date()).toString(), r, f, E]), window.localStorage.minilog = JSON.stringify(t);
      } catch (a) {
      }
  }, Dt = e, Dt;
}
var Vt, ai;
function rr() {
  if (ai) return Vt;
  ai = 1;
  var x = F, t = (/* @__PURE__ */ new Date()).valueOf().toString(36);
  function e(r) {
    this.url = r.url || "", this.cache = [], this.timer = null, this.interval = r.interval || 30 * 1e3, this.enabled = !0, this.jQuery = window.jQuery, this.extras = {};
  }
  return x.mixin(e), e.prototype.write = function(r, f, E) {
    this.timer || this.init(), this.cache.push([r, f].concat(E));
  }, e.prototype.init = function() {
    if (!(!this.enabled || !this.jQuery)) {
      var r = this;
      this.timer = setTimeout(function() {
        var f, E = [], a, u = r.url;
        if (r.cache.length == 0) return r.init();
        for (f = 0; f < r.cache.length; f++)
          try {
            JSON.stringify(r.cache[f]), E.push(r.cache[f]);
          } catch (R) {
          }
        r.jQuery.isEmptyObject(r.extras) ? (a = JSON.stringify({ logs: E }), u = r.url + "?client_id=" + t) : a = JSON.stringify(r.jQuery.extend({ logs: E }, r.extras)), r.jQuery.ajax(u, {
          type: "POST",
          cache: !1,
          processData: !1,
          data: a,
          contentType: "application/json",
          timeout: 1e4
        }).success(function(R, T, _) {
          R.interval && (r.interval = Math.max(1e3, R.interval));
        }).error(function() {
          r.interval = 3e4;
        }).always(function() {
          r.init();
        }), r.cache = [];
      }, this.interval);
    }
  }, e.prototype.end = function() {
  }, e.jQueryWait = function(r) {
    if (typeof window != "undefined" && (window.jQuery || window.$))
      return r(window.jQuery || window.$);
    typeof window != "undefined" && setTimeout(function() {
      e.jQueryWait(r);
    }, 200);
  }, Vt = e, Vt;
}
(function(x, t) {
  var e = $e, r = e.enable, f = e.disable, E = typeof navigator != "undefined" && /chrome/i.test(navigator.userAgent), a = tr;
  if (e.defaultBackend = E ? a.minilog : a, typeof window != "undefined") {
    try {
      e.enable(JSON.parse(window.localStorage.minilogSettings));
    } catch (R) {
    }
    if (window.location && window.location.search) {
      var u = RegExp("[?&]minilog=([^&]*)").exec(window.location.search);
      u && e.enable(decodeURIComponent(u[1]));
    }
  }
  e.enable = function() {
    r.call(e, !0);
    try {
      window.localStorage.minilogSettings = JSON.stringify(!0);
    } catch (R) {
    }
    return this;
  }, e.disable = function() {
    f.call(e);
    try {
      delete window.localStorage.minilogSettings;
    } catch (R) {
    }
    return this;
  }, t = x.exports = e, t.backends = {
    array: ir(),
    browser: e.defaultBackend,
    localStorage: er(),
    jQuery: rr()
  };
})(vt, vt.exports);
var nr = vt.exports;
const mi = /* @__PURE__ */ Mt(nr);
mi.enable();
const Q = mi("scratch-render"), fr = h.v3.create(), li = 1e-6, pt = (x, t) => {
  const e = fr, r = t[0], f = t[1], E = x._inverseMatrix, a = r * E[3] + f * E[7] + E[15];
  return e[0] = 0.5 - (r * E[0] + f * E[4] + E[12]) / a, e[1] = (r * E[1] + f * E[5] + E[13]) / a + 0.5, Math.abs(e[0]) < li && (e[0] = 0), Math.abs(e[1]) < li && (e[1] = 0), x.enabledEffects !== 0 && e[0] >= 0 && e[0] < 1 && e[1] >= 0 && e[1] < 1 && Tt.transformPoint(x, e, e), e;
};
class o {
  /**
   * An object which can be drawn by the renderer.
   * @todo double-buffer all rendering state (position, skin, effects, etc.)
   * @param {!int} id - This Drawable's unique ID.
   * @constructor
   */
  constructor(t) {
    this._id = t, this._uniforms = {
      /**
       * The model matrix, to concat with projection at draw time.
       * @type {module:twgl/m4.Mat4}
       */
      u_modelMatrix: h.m4.identity(),
      /**
       * The color to use in the silhouette draw mode.
       * @type {Array<number>}
       */
      u_silhouetteColor: o.color4fFromID(this._id)
    };
    const e = B.EFFECTS.length;
    for (let r = 0; r < e; ++r) {
      const f = B.EFFECTS[r], E = B.EFFECT_INFO[f], a = E.converter;
      this._uniforms[E.uniformName] = a(0);
    }
    this._position = h.v3.create(0, 0), this._scale = h.v3.create(100, 100), this._direction = 90, this._transformDirty = !0, this._rotationMatrix = h.m4.identity(), this._rotationTransformDirty = !0, this._rotationAdjusted = h.v3.create(), this._rotationCenterDirty = !0, this._skinScale = h.v3.create(0, 0, 0), this._skinScaleDirty = !0, this._inverseMatrix = h.m4.identity(), this._inverseTransformDirty = !0, this._visible = !0, this.enabledEffects = 0, this._convexHullPoints = null, this._convexHullDirty = !0, this._transformedHullPoints = null, this._transformedHullDirty = !0, this._skinWasAltered = this._skinWasAltered.bind(this), this.isTouching = this._isTouchingNever;
  }
  /**
   * Dispose of this Drawable. Do not use it after calling this method.
   */
  dispose() {
    this.skin = null;
  }
  /**
   * Mark this Drawable's transform as dirty.
   * It will be recalculated next time it's needed.
   */
  setTransformDirty() {
    this._transformDirty = !0, this._inverseTransformDirty = !0, this._transformedHullDirty = !0;
  }
  /**
   * @returns {number} The ID for this Drawable.
   */
  get id() {
    return this._id;
  }
  /**
   * @returns {Skin} the current skin for this Drawable.
   */
  get skin() {
    return this._skin;
  }
  /**
   * @param {Skin} newSkin - A new Skin for this Drawable.
   */
  set skin(t) {
    this._skin !== t && (this._skin && this._skin.removeListener(m.Events.WasAltered, this._skinWasAltered), this._skin = t, this._skin && this._skin.addListener(m.Events.WasAltered, this._skinWasAltered), this._skinWasAltered());
  }
  /**
   * @returns {Array<number>} the current scaling percentages applied to this Drawable. [100,100] is normal size.
   */
  get scale() {
    return [this._scale[0], this._scale[1]];
  }
  /**
   * @returns {object.<string, *>} the shader uniforms to be used when rendering this Drawable.
   */
  getUniforms() {
    return this._transformDirty && this._calculateTransform(), this._uniforms;
  }
  /**
   * @returns {boolean} whether this Drawable is visible.
   */
  getVisible() {
    return this._visible;
  }
  /**
   * Update the position if it is different. Marks the transform as dirty.
   * @param {Array.<number>} position A new position.
   */
  updatePosition(t) {
    (this._position[0] !== t[0] || this._position[1] !== t[1]) && (this._position[0] = t[0], this._position[1] = t[1], this.setTransformDirty());
  }
  /**
   * Update the direction if it is different. Marks the transform as dirty.
   * @param {number} direction A new direction.
   */
  updateDirection(t) {
    this._direction !== t && (this._direction = t, this._rotationTransformDirty = !0, this.setTransformDirty());
  }
  /**
   * Update the scale if it is different. Marks the transform as dirty.
   * @param {Array.<number>} scale A new scale.
   */
  updateScale(t) {
    (this._scale[0] !== t[0] || this._scale[1] !== t[1]) && (this._scale[0] = t[0], this._scale[1] = t[1], this._rotationCenterDirty = !0, this._skinScaleDirty = !0, this.setTransformDirty());
  }
  /**
   * Update visibility if it is different. Marks the convex hull as dirty.
   * @param {boolean} visible A new visibility state.
   */
  updateVisible(t) {
    this._visible !== t && (this._visible = t, this.setConvexHullDirty());
  }
  /**
   * Update an effect. Marks the convex hull as dirty if the effect changes shape.
   * @param {string} effectName The name of the effect.
   * @param {number} rawValue A new effect value.
   */
  updateEffect(t, e) {
    const r = B.EFFECT_INFO[t];
    e ? this.enabledEffects |= r.mask : this.enabledEffects &= ~r.mask;
    const f = r.converter;
    this._uniforms[r.uniformName] = f(e), r.shapeChanges && this.setConvexHullDirty();
  }
  /**
   * Update the position, direction, scale, or effect properties of this Drawable.
   * @deprecated Use specific update* methods instead.
   * @param {object.<string,*>} properties The new property values to set.
   */
  updateProperties(t) {
    "position" in t && this.updatePosition(t.position), "direction" in t && this.updateDirection(t.direction), "scale" in t && this.updateScale(t.scale), "visible" in t && this.updateVisible(t.visible);
    const e = B.EFFECTS.length;
    for (let r = 0; r < e; ++r) {
      const f = B.EFFECTS[r];
      f in t && this.updateEffect(f, t[f]);
    }
  }
  /**
   * Calculate the transform to use when rendering this Drawable.
   * @private
   */
  _calculateTransform() {
    if (this._rotationTransformDirty) {
      const b = (270 - this._direction) * Math.PI / 180, S = Math.cos(b), A = Math.sin(b);
      this._rotationMatrix[0] = S, this._rotationMatrix[1] = A, this._rotationMatrix[4] = -A, this._rotationMatrix[5] = S, this._rotationTransformDirty = !1;
    }
    if (this._rotationCenterDirty && this.skin !== null) {
      const b = this.skin.rotationCenter, S = this.skin.size, A = b[0], C = b[1], p = S[0], N = S[1], D = this._scale[0], w = this._scale[1], V = this._rotationAdjusted;
      V[0] = (A - p / 2) * D / 100, V[1] = (C - N / 2) * w / 100 * -1, this._rotationCenterDirty = !1;
    }
    if (this._skinScaleDirty && this.skin !== null) {
      const b = this.skin.size, S = this._skinScale;
      S[0] = b[0] * this._scale[0] / 100, S[1] = b[1] * this._scale[1] / 100, this._skinScaleDirty = !1;
    }
    const t = this._uniforms.u_modelMatrix, e = this._skinScale[0], r = this._skinScale[1], f = this._rotationMatrix[0], E = this._rotationMatrix[1], a = this._rotationMatrix[4], u = this._rotationMatrix[5], R = this._rotationAdjusted[0], T = this._rotationAdjusted[1], _ = this._position[0], L = this._position[1];
    t[0] = e * f, t[1] = e * E, t[4] = r * a, t[5] = r * u, t[12] = f * R + a * T + _, t[13] = E * R + u * T + L, this._transformDirty = !1;
  }
  /**
   * Whether the Drawable needs convex hull points provided by the renderer.
   * @return {boolean} True when no convex hull known, or it's dirty.
   */
  needsConvexHullPoints() {
    return !this._convexHullPoints || this._convexHullDirty || this._convexHullPoints.length === 0;
  }
  /**
   * Set the convex hull to be dirty.
   * Do this whenever the Drawable's shape has possibly changed.
   */
  setConvexHullDirty() {
    this._convexHullDirty = !0;
  }
  /**
   * Set the convex hull points for the Drawable.
   * @param {Array<Array<number>>} points Convex hull points, as [[x, y], ...]
   */
  setConvexHullPoints(t) {
    this._convexHullPoints = t, this._convexHullDirty = !1, this._transformedHullPoints = [];
    for (let e = 0; e < t.length; e++)
      this._transformedHullPoints.push(h.v3.create());
    this._transformedHullDirty = !0;
  }
  /**
   * @function
   * @name isTouching
   * Check if the world position touches the skin.
   * The caller is responsible for ensuring this drawable's inverse matrix & its skin's silhouette are up-to-date.
   * @see updateCPURenderAttributes
   * @param {twgl.v3} vec World coordinate vector.
   * @return {boolean} True if the world position touches the skin.
   */
  // `updateCPURenderAttributes` sets this Drawable instance's `isTouching` method
  // to one of the following three functions:
  // If this drawable has no skin, set it to `_isTouchingNever`.
  // Otherwise, if this drawable uses nearest-neighbor scaling at its current scale, set it to `_isTouchingNearest`.
  // Otherwise, set it to `_isTouchingLinear`.
  // This allows several checks to be moved from the `isTouching` function to `updateCPURenderAttributes`.
  // eslint-disable-next-line no-unused-vars
  _isTouchingNever(t) {
    return !1;
  }
  _isTouchingNearest(t) {
    return this.skin.isTouchingNearest(pt(this, t));
  }
  _isTouchingLinear(t) {
    return this.skin.isTouchingLinear(pt(this, t));
  }
  /**
   * Get the precise bounds for a Drawable.
   * This function applies the transform matrix to the known convex hull,
   * and then finds the minimum box along the axes.
   * Before calling this, ensure the renderer has updated convex hull points.
   * @param {?Rectangle} result optional destination for bounds calculation
   * @return {!Rectangle} Bounds for a tight box around the Drawable.
   */
  getBounds(t) {
    if (this.needsConvexHullPoints())
      throw new Error("Needs updated convex hull points before bounds calculation.");
    this._transformDirty && this._calculateTransform();
    const e = this._getTransformedHullPoints();
    return t = t || new I(), t.initFromPointsAABB(e), t;
  }
  /**
   * Get the precise bounds for the upper 8px slice of the Drawable.
   * Used for calculating where to position a text bubble.
   * Before calling this, ensure the renderer has updated convex hull points.
   * @param {?Rectangle} result optional destination for bounds calculation
   * @return {!Rectangle} Bounds for a tight box around a slice of the Drawable.
   */
  getBoundsForBubble(t) {
    if (this.needsConvexHullPoints())
      throw new Error("Needs updated convex hull points before bubble bounds calculation.");
    this._transformDirty && this._calculateTransform();
    const e = 8, r = this._getTransformedHullPoints(), f = Math.max.apply(null, r.map((a) => a[1])), E = r.filter((a) => a[1] > f - e);
    return t = t || new I(), t.initFromPointsAABB(E), t;
  }
  /**
   * Get the rough axis-aligned bounding box for the Drawable.
   * Calculated by transforming the skin's bounds.
   * Note that this is less precise than the box returned by `getBounds`,
   * which is tightly snapped to account for a Drawable's transparent regions.
   * `getAABB` returns a much less accurate bounding box, but will be much
   * faster to calculate so may be desired for quick checks/optimizations.
   * @param {?Rectangle} result optional destination for bounds calculation
   * @return {!Rectangle} Rough axis-aligned bounding box for Drawable.
   */
  getAABB(t) {
    this._transformDirty && this._calculateTransform();
    const e = this._uniforms.u_modelMatrix;
    return t = t || new I(), t.initFromModelMatrix(e), t;
  }
  /**
   * Return the best Drawable bounds possible without performing graphics queries.
   * I.e., returns the tight bounding box when the convex hull points are already
   * known, but otherwise return the rough AABB of the Drawable.
   * @param {?Rectangle} result optional destination for bounds calculation
   * @return {!Rectangle} Bounds for the Drawable.
   */
  getFastBounds(t) {
    return this.needsConvexHullPoints() ? this.getAABB(t) : this.getBounds(t);
  }
  /**
   * Transform all the convex hull points by the current Drawable's
   * transform. This allows us to skip recalculating the convex hull
   * for many Drawable updates, including translation, rotation, scaling.
   * @return {!Array.<!Array.number>} Array of glPoints which are Array<x, y>
   * @private
   */
  _getTransformedHullPoints() {
    if (!this._transformedHullDirty)
      return this._transformedHullPoints;
    const t = h.m4.ortho(-1, 1, -1, 1, -1, 1), e = this.skin.size, r = 1 / e[0] / 2, f = 1 / e[1] / 2, E = h.m4.multiply(this._uniforms.u_modelMatrix, t);
    for (let a = 0; a < this._convexHullPoints.length; a++) {
      const u = this._convexHullPoints[a], R = this._transformedHullPoints[a];
      R[0] = 0.5 + -u[0] / e[0] - r, R[1] = u[1] / e[1] - 0.5 + f, h.m4.transformPoint(E, R, R);
    }
    return this._transformedHullDirty = !1, this._transformedHullPoints;
  }
  /**
   * Update the transform matrix and calculate it's inverse for collision
   * and local texture position purposes.
   */
  updateMatrix() {
    if (this._transformDirty && this._calculateTransform(), this._inverseTransformDirty) {
      const t = this._inverseMatrix;
      h.m4.copy(this._uniforms.u_modelMatrix, t), t[10] = 1, h.m4.inverse(t, t), this._inverseTransformDirty = !1;
    }
  }
  /**
   * Update everything necessary to render this drawable on the CPU.
   */
  updateCPURenderAttributes() {
    this.updateMatrix(), this.skin ? (this.skin.updateSilhouette(this._scale), this.skin.useNearest(this._scale, this) ? this.isTouching = this._isTouchingNearest : this.isTouching = this._isTouchingLinear) : (Q.warn(`Could not find skin for drawable with id: ${this._id}`), this.isTouching = this._isTouchingNever);
  }
  /**
   * Respond to an internal change in the current Skin.
   * @private
   */
  _skinWasAltered() {
    this._rotationCenterDirty = !0, this._skinScaleDirty = !0, this.setConvexHullDirty(), this.setTransformDirty();
  }
  /**
   * Calculate a color to represent the given ID number. At least one component of
   * the resulting color will be non-zero if the ID is not RenderConstants.ID_NONE.
   * @param {int} id The ID to convert.
   * @returns {Array<number>} An array of [r,g,b,a], each component in the range [0,1].
   */
  static color4fFromID(t) {
    t -= P.ID_NONE;
    const e = (t >> 0 & 255) / 255, r = (t >> 8 & 255) / 255, f = (t >> 16 & 255) / 255;
    return [e, r, f, 1];
  }
  /**
   * Calculate the ID number represented by the given color. If all components of
   * the color are zero, the result will be RenderConstants.ID_NONE; otherwise the result
   * will be a valid ID.
   * @param {int} r The red value of the color, in the range [0,255].
   * @param {int} g The green value of the color, in the range [0,255].
   * @param {int} b The blue value of the color, in the range [0,255].
   * @returns {int} The ID represented by that color.
   */
  static color3bToID(t, e, r) {
    let f;
    return f = (t & 255) << 0, f |= (e & 255) << 8, f |= (r & 255) << 16, f + P.ID_NONE;
  }
  /**
   * Sample a color from a drawable's texture.
   * The caller is responsible for ensuring this drawable's inverse matrix & its skin's silhouette are up-to-date.
   * @see updateCPURenderAttributes
   * @param {twgl.v3} vec The scratch space [x,y] vector
   * @param {Drawable} drawable The drawable to sample the texture from
   * @param {Uint8ClampedArray} dst The "color4b" representation of the texture at point.
   * @param {number} [effectMask] A bitmask for which effects to use. Optional.
   * @returns {Uint8ClampedArray} The dst object filled with the color4b
   */
  static sampleColor4b(t, e, r, f) {
    const E = pt(e, t);
    if (E[0] < 0 || E[1] < 0 || E[0] > 1 || E[1] > 1)
      return r[0] = 0, r[1] = 0, r[2] = 0, r[3] = 0, r;
    const a = (
      // commenting out to only use nearest for now
      // drawable.skin.useNearest(drawable._scale, drawable) ?
      e.skin._silhouette.colorAtNearest(E, r)
    );
    return e.enabledEffects === 0 ? a : Tt.transformColor(e, a, f);
  }
}
const Ri = h.v3.create(), sr = new I(), Er = new I(), xr = new Uint8ClampedArray(4), J = new Uint8ClampedArray(4), ar = 4e4, Et = [3, 3], lr = 2, ui = 2048, Rr = (x, t) => (
  // has some non-alpha component to test against
  x[3] > 0 && (x[0] & 252) === (t[0] & 252) && (x[1] & 252) === (t[1] & 252) && (x[2] & 252) === (t[2] & 252)
), mt = (x, t, e) => (x[0] & 248) === (t[e + 0] & 248) && (x[1] & 248) === (t[e + 1] & 248) && (x[2] & 240) === (t[e + 2] & 240), Ti = 15;
class v extends _i {
  /**
   * Check if this environment appears to support this renderer before attempting to create an instance.
   * Catching an exception from the constructor is also a valid way to test for (lack of) support.
   * @param {canvas} [optCanvas] - An optional canvas to use for the test. Otherwise a temporary canvas will be used.
   * @returns {boolean} - True if this environment appears to support this renderer, false otherwise.
   */
  static isSupported(t) {
    try {
      return !!v._getContext(t || document.createElement("canvas"));
    } catch (e) {
      return !1;
    }
  }
  /**
   * Ask TWGL to create a rendering context with the attributes used by this renderer.
   * @param {canvas} canvas - attach the context to this canvas.
   * @returns {WebGLRenderingContext} - a TWGL rendering context (backed by either WebGL 1.0 or 2.0).
   * @private
   */
  static _getContext(t) {
    const e = { alpha: !1, stencil: !0, antialias: !1 };
    return h.getWebGLContext(t, e) || h.getContext(t, e);
  }
  /**
   * Create a renderer for drawing Scratch sprites to a canvas using WebGL.
   * Coordinates will default to Scratch 2.0 values if unspecified.
   * The stage's "native" size will be calculated from the these coordinates.
   * For example, the defaults result in a native size of 480x360.
   * Queries such as "touching color?" will always execute at the native size.
   * @see RenderWebGL#setStageSize
   * @see RenderWebGL#resize
   * @param {canvas} canvas The canvas to draw onto.
   * @param {int} [xLeft=-240] The x-coordinate of the left edge.
   * @param {int} [xRight=240] The x-coordinate of the right edge.
   * @param {int} [yBottom=-180] The y-coordinate of the bottom edge.
   * @param {int} [yTop=180] The y-coordinate of the top edge.
   * @constructor
   * @listens RenderWebGL#event:NativeSizeChanged
   */
  constructor(t, e, r, f, E) {
    super();
    const a = this._gl = v._getContext(t);
    if (!a)
      throw new Error("Could not get WebGL context: this browser or environment may not support WebGL.");
    this._useGpuMode = v.UseGpuModes.Automatic, this._allDrawables = [], this._allSkins = [], this._drawList = [], this._groupOrdering = [], this._layerGroups = {}, this._nextDrawableId = P.ID_NONE + 1, this._nextSkinId = P.ID_NONE + 1, this._projection = h.m4.identity(), this._shaderManager = new B(a), this._tempCanvas = document.createElement("canvas"), this._regionId = null, this._exitRegion = null, this._backgroundDrawRegionId = {
      enter: () => this._enterDrawBackground(),
      exit: () => this._exitDrawBackground()
    }, this._snapshotCallbacks = [], this._backgroundColor4f = [0, 0, 0, 1], this._backgroundColor3b = new Uint8ClampedArray(3), this._createGeometry(), this.on(P.Events.NativeSizeChanged, this.onNativeSizeChanged), this.setBackgroundColor(1, 1, 1), this.setStageSize(e || -240, r || 240, f || -180, E || 180), this.resize(this._nativeSize[0], this._nativeSize[1]), a.disable(a.DEPTH_TEST), a.enable(a.BLEND), a.blendFunc(a.ONE, a.ONE_MINUS_SRC_ALPHA);
  }
  /**
   * @returns {WebGLRenderingContext} the WebGL rendering context associated with this renderer.
   */
  get gl() {
    return this._gl;
  }
  /**
   * @returns {HTMLCanvasElement} the canvas of the WebGL rendering context associated with this renderer.
   */
  get canvas() {
    return this._gl && this._gl.canvas;
  }
  /**
   * Set the physical size of the stage in device-independent pixels.
   * This will be multiplied by the device's pixel ratio on high-DPI displays.
   * @param {int} pixelsWide The desired width in device-independent pixels.
   * @param {int} pixelsTall The desired height in device-independent pixels.
   */
  resize(t, e) {
    const { canvas: r } = this._gl, f = window.devicePixelRatio || 1, E = t * f, a = e * f;
    (r.width !== E || r.height !== a) && (r.width = E, r.height = a, this.draw());
  }
  /**
   * Set the background color for the stage. The stage will be cleared with this
   * color each frame.
   * @param {number} red The red component for the background.
   * @param {number} green The green component for the background.
   * @param {number} blue The blue component for the background.
   */
  setBackgroundColor(t, e, r) {
    this._backgroundColor4f[0] = t, this._backgroundColor4f[1] = e, this._backgroundColor4f[2] = r, this._backgroundColor3b[0] = t * 255, this._backgroundColor3b[1] = e * 255, this._backgroundColor3b[2] = r * 255;
  }
  /**
   * Tell the renderer to draw various debug information to the provided canvas
   * during certain operations.
   * @param {canvas} canvas The canvas to use for debug output.
   */
  setDebugCanvas(t) {
    this._debugCanvas = t;
  }
  /**
   * Control the use of the GPU or CPU paths in `isTouchingColor`.
   * @param {RenderWebGL.UseGpuModes} useGpuMode - automatically decide, force CPU, or force GPU.
   */
  setUseGpuMode(t) {
    this._useGpuMode = t;
  }
  /**
   * Set logical size of the stage in Scratch units.
   * @param {int} xLeft The left edge's x-coordinate. Scratch 2 uses -240.
   * @param {int} xRight The right edge's x-coordinate. Scratch 2 uses 240.
   * @param {int} yBottom The bottom edge's y-coordinate. Scratch 2 uses -180.
   * @param {int} yTop The top edge's y-coordinate. Scratch 2 uses 180.
   */
  setStageSize(t, e, r, f) {
    this._xLeft = t, this._xRight = e, this._yBottom = r, this._yTop = f, this._projection = h.m4.ortho(t, e, r, f, -1, 1), this._setNativeSize(Math.abs(e - t), Math.abs(r - f));
  }
  /**
   * @return {Array<int>} the "native" size of the stage, which is used for pen, query renders, etc.
   */
  getNativeSize() {
    return [this._nativeSize[0], this._nativeSize[1]];
  }
  /**
   * Set the "native" size of the stage, which is used for pen, query renders, etc.
   * @param {int} width - the new width to set.
   * @param {int} height - the new height to set.
   * @private
   * @fires RenderWebGL#event:NativeSizeChanged
   */
  _setNativeSize(t, e) {
    this._nativeSize = [t, e], this.emit(P.Events.NativeSizeChanged, { newSize: this._nativeSize });
  }
  /**
   * Create a new bitmap skin from a snapshot of the provided bitmap data.
   * @param {ImageData|HTMLImageElement|HTMLCanvasElement|HTMLVideoElement} bitmapData - new contents for this skin.
   * @param {!int} [costumeResolution=1] - The resolution to use for this bitmap.
   * @param {?Array<number>} [rotationCenter] Optional: rotation center of the skin. If not supplied, the center of
   * the skin will be used.
   * @returns {!int} the ID for the new skin.
   */
  createBitmapSkin(t, e, r) {
    const f = this._nextSkinId++, E = new c(f, this);
    return E.setBitmap(t, e, r), this._allSkins[f] = E, f;
  }
  /**
   * Create a new SVG skin.
   * @param {!string} svgData - new SVG to use.
   * @param {?Array<number>} rotationCenter Optional: rotation center of the skin. If not supplied, the center of the
   * skin will be used
   * @returns {!int} the ID for the new skin.
   */
  createSVGSkin(t, e) {
    const r = this._nextSkinId++, f = new Ct(r, this);
    return f.setSVG(t, e), this._allSkins[r] = f, r;
  }
  /**
   * Create a new PenSkin - a skin which implements a Scratch pen layer.
   * @returns {!int} the ID for the new skin.
   */
  createPenSkin() {
    const t = this._nextSkinId++, e = new Oi(t, this);
    return this._allSkins[t] = e, t;
  }
  /**
   * Create a new VideoSkin, which shows the current frame of a video and is never touched.
   * @returns {!int} the ID for the new skin.
   */
  createVideoSkin() {
    const t = this._nextSkinId++;
    return this._allSkins[t] = new ft(t, this), t;
  }
  /**
   * Create a new SVG skin using the text bubble svg creator. The rotation center
   * is always placed at the top left.
   * @param {!string} type - either "say" or "think".
   * @param {!string} text - the text for the bubble.
   * @param {!boolean} pointsLeft - which side the bubble is pointing.
   * @returns {!int} the ID for the new skin.
   */
  createTextSkin(t, e, r) {
    const f = this._nextSkinId++, E = new nt(f, this);
    return E.setTextBubble(t, e, r), this._allSkins[f] = E, f;
  }
  /**
   * Update an existing SVG skin, or create an SVG skin if the previous skin was not SVG.
   * @param {!int} skinId the ID for the skin to change.
   * @param {!string} svgData - new SVG to use.
   * @param {?Array<number>} rotationCenter Optional: rotation center of the skin. If not supplied, the center of the
   * skin will be used
   */
  updateSVGSkin(t, e, r) {
    if (this._allSkins[t] instanceof Ct) {
      this._allSkins[t].setSVG(e, r);
      return;
    }
    const f = new Ct(t, this);
    f.setSVG(e, r), this._reskin(t, f);
  }
  /**
   * Update an existing bitmap skin, or create a bitmap skin if the previous skin was not bitmap.
   * @param {!int} skinId the ID for the skin to change.
   * @param {!ImageData|HTMLImageElement|HTMLCanvasElement|HTMLVideoElement} imgData - new contents for this skin.
   * @param {!number} bitmapResolution - the resolution scale for a bitmap costume.
   * @param {?Array<number>} rotationCenter Optional: rotation center of the skin. If not supplied, the center of the
   * skin will be used
   */
  updateBitmapSkin(t, e, r, f) {
    if (this._allSkins[t] instanceof c) {
      this._allSkins[t].setBitmap(e, r, f);
      return;
    }
    const E = new c(t, this);
    E.setBitmap(e, r, f), this._reskin(t, E);
  }
  /**
   * Update an existing video skin, or create a video skin if the previous skin was not video.
   * @param {!int} skinId the ID for the skin to change.
   * @param {?HTMLVideoElement} video - the video to show, or null to clear the skin.
   */
  updateVideoSkin(t, e) {
    if (this._allSkins[t] instanceof ft) {
      this._allSkins[t].setVideo(e);
      return;
    }
    const r = new ft(t, this);
    r.setVideo(e), this._reskin(t, r);
  }
  _reskin(t, e) {
    const r = this._allSkins[t];
    this._allSkins[t] = e;
    for (const f of this._allDrawables)
      f && f.skin === r && (f.skin = e);
    r.dispose();
  }
  /**
   * Update a skin using the text bubble svg creator.
   * @param {!int} skinId the ID for the skin to change.
   * @param {!string} type - either "say" or "think".
   * @param {!string} text - the text for the bubble.
   * @param {!boolean} pointsLeft - which side the bubble is pointing.
   */
  updateTextSkin(t, e, r, f) {
    if (this._allSkins[t] instanceof nt) {
      this._allSkins[t].setTextBubble(e, r, f);
      return;
    }
    const E = new nt(t, this);
    E.setTextBubble(e, r, f), this._reskin(t, E);
  }
  /**
   * Destroy an existing skin. Do not use the skin or its ID after calling this.
   * @param {!int} skinId - The ID of the skin to destroy.
   */
  destroySkin(t) {
    this._allSkins[t].dispose(), delete this._allSkins[t];
  }
  /**
   * Create a new Drawable and add it to the scene.
   * @param {string} group Layer group to add the drawable to
   * @returns {int} The ID of the new Drawable.
   */
  createDrawable(t) {
    if (!t || !Object.prototype.hasOwnProperty.call(this._layerGroups, t)) {
      Q.warn("Cannot create a drawable without a known layer group");
      return;
    }
    const e = this._nextDrawableId++, r = new o(e);
    return this._allDrawables[e] = r, this._addToDrawList(e, t), r.skin = null, e;
  }
  /**
   * Set the layer group ordering for the renderer.
   * @param {Array<string>} groupOrdering The ordered array of layer group
   * names
   */
  setLayerGroupOrdering(t) {
    this._groupOrdering = t;
    for (let e = 0; e < this._groupOrdering.length; e++)
      this._layerGroups[this._groupOrdering[e]] = {
        groupIndex: e,
        drawListOffset: 0
      };
  }
  _addToDrawList(t, e) {
    const r = this._layerGroups[e], f = r.groupIndex, E = this._endIndexForKnownLayerGroup(r);
    this._drawList.splice(E, 0, t), this._updateOffsets("add", f);
  }
  _updateOffsets(t, e) {
    for (let r = e + 1; r < this._groupOrdering.length; r++) {
      const f = this._groupOrdering[r];
      t === "add" ? this._layerGroups[f].drawListOffset++ : t === "delete" && this._layerGroups[f].drawListOffset--;
    }
  }
  get _visibleDrawList() {
    return this._drawList.filter((t) => this._allDrawables[t]._visible);
  }
  // Given a layer group, return the index where it ends (non-inclusive),
  // e.g. the returned index does not have a drawable from this layer group in it)
  _endIndexForKnownLayerGroup(t) {
    const e = t.groupIndex;
    return e === this._groupOrdering.length - 1 ? this._drawList.length : this._layerGroups[this._groupOrdering[e + 1]].drawListOffset;
  }
  /**
   * Destroy a Drawable, removing it from the scene.
   * @param {int} drawableID The ID of the Drawable to remove.
   * @param {string} group Group name that the drawable belongs to
   */
  destroyDrawable(t, e) {
    if (!e || !Object.prototype.hasOwnProperty.call(this._layerGroups, e)) {
      Q.warn("Cannot destroy drawable without known layer group.");
      return;
    }
    this._allDrawables[t].dispose(), delete this._allDrawables[t];
    const f = this._layerGroups[e], E = this._endIndexForKnownLayerGroup(f);
    let a = f.drawListOffset;
    for (; a < E && this._drawList[a] !== t; )
      a++;
    if (a < E)
      this._drawList.splice(a, 1), this._updateOffsets("delete", f.groupIndex);
    else {
      Q.warn("Could not destroy drawable that could not be found in layer group.");
      return;
    }
  }
  /**
   * Returns the position of the given drawableID in the draw list. This is
   * the absolute position irrespective of layer group.
   * @param {number} drawableID The drawable ID to find.
   * @return {number} The postion of the given drawable ID.
   */
  getDrawableOrder(t) {
    return this._drawList.indexOf(t);
  }
  /**
   * Set a drawable's order in the drawable list (effectively, z/layer).
   * Can be used to move drawables to absolute positions in the list,
   * or relative to their current positions.
   * "go back N layers": setDrawableOrder(id, -N, true, 1); (assuming stage at 0).
   * "go to back": setDrawableOrder(id, 1); (assuming stage at 0).
   * "go to front": setDrawableOrder(id, Infinity);
   * @param {int} drawableID ID of Drawable to reorder.
   * @param {number} order New absolute order or relative order adjusment.
   * @param {string=} group Name of layer group drawable belongs to.
   * Reordering will not take place if drawable cannot be found within the bounds
   * of the layer group.
   * @param {boolean=} optIsRelative If set, `order` refers to a relative change.
   * @param {number=} optMin If set, order constrained to be at least `optMin`.
   * @return {?number} New order if changed, or null.
   */
  setDrawableOrder(t, e, r, f, E) {
    if (!r || !Object.prototype.hasOwnProperty.call(this._layerGroups, r)) {
      Q.warn("Cannot set the order of a drawable without a known layer group.");
      return;
    }
    const a = this._layerGroups[r], u = a.drawListOffset, R = this._endIndexForKnownLayerGroup(a);
    let T = u;
    for (; T < R && this._drawList[T] !== t; )
      T++;
    if (T < R) {
      if (e === 0)
        return T;
      this._drawList.splice(T, 1)[0];
      let _ = e;
      f && (_ += T);
      const L = (E || 0) + u, b = L >= u && L < R ? L : u;
      return _ = Math.max(_, b), _ = Math.min(_, R), this._drawList.splice(_, 0, t), _;
    }
    return null;
  }
  /**
   * Draw all current drawables and present the frame on the canvas.
   */
  draw() {
    this._doExitDrawRegion();
    const t = this._gl;
    if (h.bindFramebufferInfo(t, null), t.viewport(0, 0, t.canvas.width, t.canvas.height), t.clearColor(...this._backgroundColor4f), t.clear(t.COLOR_BUFFER_BIT), this._drawThese(this._drawList, B.DRAW_MODE.default, this._projection, {
      framebufferWidth: t.canvas.width,
      framebufferHeight: t.canvas.height
    }), this._snapshotCallbacks.length > 0) {
      const e = t.canvas.toDataURL();
      this._snapshotCallbacks.forEach((r) => r(e)), this._snapshotCallbacks = [];
    }
  }
  /**
   * Get the precise bounds for a Drawable.
   * @param {int} drawableID ID of Drawable to get bounds for.
   * @return {object} Bounds for a tight box around the Drawable.
   */
  getBounds(t) {
    const e = this._allDrawables[t];
    if (e.needsConvexHullPoints()) {
      const f = this._getConvexHullPointsForDrawable(t);
      e.setConvexHullPoints(f);
    }
    const r = e.getFastBounds();
    if (this._debugCanvas) {
      const f = this._gl;
      this._debugCanvas.width = f.canvas.width, this._debugCanvas.height = f.canvas.height;
      const E = this._debugCanvas.getContext("2d");
      E.drawImage(f.canvas, 0, 0), E.strokeStyle = "#FF0000";
      const a = window.devicePixelRatio;
      E.strokeRect(
        a * (r.left + this._nativeSize[0] / 2),
        a * (-r.top + this._nativeSize[1] / 2),
        a * (r.right - r.left),
        a * (-r.bottom + r.top)
      );
    }
    return r;
  }
  /**
   * Get the precise bounds for a Drawable around the top slice.
   * Used for positioning speech bubbles more closely to the sprite.
   * @param {int} drawableID ID of Drawable to get bubble bounds for.
   * @return {object} Bounds for a tight box around the Drawable top slice.
   */
  getBoundsForBubble(t) {
    const e = this._allDrawables[t];
    if (e.needsConvexHullPoints()) {
      const f = this._getConvexHullPointsForDrawable(t);
      e.setConvexHullPoints(f);
    }
    const r = e.getBoundsForBubble();
    if (this._debugCanvas) {
      const f = this._gl;
      this._debugCanvas.width = f.canvas.width, this._debugCanvas.height = f.canvas.height;
      const E = this._debugCanvas.getContext("2d");
      E.drawImage(f.canvas, 0, 0), E.strokeStyle = "#FF0000";
      const a = window.devicePixelRatio;
      E.strokeRect(
        a * (r.left + this._nativeSize[0] / 2),
        a * (-r.top + this._nativeSize[1] / 2),
        a * (r.right - r.left),
        a * (-r.bottom + r.top)
      );
    }
    return r;
  }
  /**
   * Get the current skin (costume) size of a Drawable.
   * @param {int} drawableID The ID of the Drawable to measure.
   * @return {Array<number>} Skin size, width and height.
   */
  getCurrentSkinSize(t) {
    const e = this._allDrawables[t];
    return this.getSkinSize(e.skin.id);
  }
  /**
   * Get the size of a skin by ID.
   * @param {int} skinID The ID of the Skin to measure.
   * @return {Array<number>} Skin size, width and height.
   */
  getSkinSize(t) {
    return this._allSkins[t].size;
  }
  /**
   * Get the rotation center of a skin by ID.
   * @param {int} skinID The ID of the Skin
   * @return {Array<number>} The rotationCenterX and rotationCenterY
   */
  getSkinRotationCenter(t) {
    return this._allSkins[t].calculateRotationCenter();
  }
  /**
   * Check if a particular Drawable is touching a particular color.
   * Unlike touching drawable, if the "tester" is invisble, we will still test.
   * @param {int} drawableID The ID of the Drawable to check.
   * @param {Array<int>} color3b Test if the Drawable is touching this color.
   * @param {Array<int>} [mask3b] Optionally mask the check to this part of Drawable.
   * @returns {boolean} True iff the Drawable is touching the color.
   */
  isTouchingColor(t, e, r) {
    const f = this._candidatesTouching(t, this._visibleDrawList);
    let E;
    if (mt(e, this._backgroundColor3b, 0)) {
      if (E = this._touchingBounds(t), E === null) return !1;
    } else {
      if (f.length === 0)
        return !1;
      E = this._candidatesBounds(f);
    }
    const a = this._getMaxPixelsForCPU(), u = this._debugCanvas && this._debugCanvas.getContext("2d");
    u && (this._debugCanvas.width = E.width, this._debugCanvas.height = E.height), E.width * E.height * (f.length + 1) >= a && this._isTouchingColorGpuStart(t, f.map(({ id: S }) => S).reverse(), E, e, r);
    const R = this._allDrawables[t], T = Ri, _ = xr, L = !!r;
    R.updateCPURenderAttributes();
    const b = ~B.EFFECT_INFO.ghost.mask;
    for (let S = E.bottom; S <= E.top; S++) {
      if (E.width * (S - E.bottom) * (f.length + 1) >= a)
        return this._isTouchingColorGpuFin(E, e, S - E.bottom);
      for (let A = E.left; A <= E.right; A++)
        if (T[1] = S, T[0] = A, (L ? Rr(o.sampleColor4b(T, R, _, b), r) : R.isTouching(T)) && (v.sampleColor3b(T, f, _), u && (u.fillStyle = `rgb(${_[0]},${_[1]},${_[2]})`, u.fillRect(A - E.left, E.bottom - S, 1, 1)), mt(_, e, 0)))
          return !0;
    }
    return !1;
  }
  _getMaxPixelsForCPU() {
    switch (this._useGpuMode) {
      case v.UseGpuModes.ForceCPU:
        return 1 / 0;
      case v.UseGpuModes.ForceGPU:
        return 0;
      case v.UseGpuModes.Automatic:
      default:
        return ar;
    }
  }
  _enterDrawBackground() {
    const t = this.gl, e = this._shaderManager.getShader(B.DRAW_MODE.background, 0);
    t.disable(t.BLEND), t.useProgram(e.program), h.setBuffersAndAttributes(t, e, this._bufferInfo);
  }
  _exitDrawBackground() {
    const t = this.gl;
    t.enable(t.BLEND);
  }
  _isTouchingColorGpuStart(t, e, r, f, E) {
    this._doExitDrawRegion();
    const a = this._gl;
    h.bindFramebufferInfo(a, this._queryBufferInfo), a.viewport(0, 0, r.width, r.height);
    const u = h.m4.ortho(r.left, r.right, r.top, r.bottom, -1, 1);
    a.clearColor(0, 0, 0, 0), a.clear(a.COLOR_BUFFER_BIT | a.STENCIL_BUFFER_BIT);
    let R;
    E && (R = {
      u_colorMask: [E[0] / 255, E[1] / 255, E[2] / 255],
      u_colorMaskTolerance: lr / 255
    });
    try {
      a.enable(a.STENCIL_TEST), a.stencilFunc(a.ALWAYS, 1, 1), a.stencilOp(a.KEEP, a.KEEP, a.REPLACE), a.colorMask(!1, !1, !1, !1), this._drawThese(
        [t],
        E ? B.DRAW_MODE.colorMask : B.DRAW_MODE.silhouette,
        u,
        {
          extraUniforms: R,
          ignoreVisibility: !0,
          // Touching color ignores sprite visibility,
          effectMask: ~B.EFFECT_INFO.ghost.mask
        }
      ), a.stencilFunc(a.EQUAL, 1, 1), a.stencilOp(a.KEEP, a.KEEP, a.KEEP), a.colorMask(!0, !0, !0, !0), this.enterDrawRegion(this._backgroundDrawRegionId);
      const T = {
        u_backgroundColor: this._backgroundColor4f
      }, _ = this._shaderManager.getShader(B.DRAW_MODE.background, 0);
      h.setUniforms(_, T), h.drawBufferInfo(a, this._bufferInfo, a.TRIANGLES), this._drawThese(
        e,
        B.DRAW_MODE.default,
        u,
        { idFilterFunc: (L) => L !== t }
      );
    } finally {
      a.colorMask(!0, !0, !0, !0), a.disable(a.STENCIL_TEST), this._doExitDrawRegion();
    }
  }
  _isTouchingColorGpuFin(t, e, r) {
    const f = this._gl, E = new Uint8Array(Math.floor(t.width * (t.height - r) * 4));
    if (f.readPixels(0, 0, t.width, t.height - r, f.RGBA, f.UNSIGNED_BYTE, E), this._debugCanvas) {
      this._debugCanvas.width = t.width, this._debugCanvas.height = t.height;
      const a = this._debugCanvas.getContext("2d"), u = a.getImageData(0, 0, t.width, t.height - r);
      u.data.set(E), a.putImageData(u, 0, 0);
    }
    for (let a = 0; a < E.length; a += 4)
      if (E[a + 3] !== 0 && mt(e, E, a))
        return !0;
    return !1;
  }
  /**
   * Check if a particular Drawable is touching any in a set of Drawables.
   * @param {int} drawableID The ID of the Drawable to check.
   * @param {?Array<int>} candidateIDs The Drawable IDs to check, otherwise all visible drawables in the renderer
   * @returns {boolean} True if the Drawable is touching one of candidateIDs.
   */
  isTouchingDrawables(t, e = this._drawList) {
    const r = this._candidatesTouching(
      t,
      // even if passed an invisible drawable, we will NEVER touch it!
      e.filter((u) => this._allDrawables[u]._visible)
    );
    if (r.length === 0 || !this._allDrawables[t]._visible)
      return !1;
    const f = this._candidatesBounds(r), E = this._allDrawables[t], a = Ri;
    E.updateCPURenderAttributes();
    for (let u = f.left; u <= f.right; u++) {
      a[0] = u;
      for (let R = f.bottom; R <= f.top; R++)
        if (a[1] = R, E.isTouching(a)) {
          for (let T = 0; T < r.length; T++)
            if (r[T].drawable.isTouching(a))
              return !0;
        }
    }
    return !1;
  }
  /**
   * Convert a client based x/y position on the canvas to a Scratch 3 world space
   * Rectangle.  This creates recangles with a radius to cover selecting multiple
   * scratch pixels with touch / small render areas.
   *
   * @param {int} centerX The client x coordinate of the picking location.
   * @param {int} centerY The client y coordinate of the picking location.
   * @param {int} [width] The client width of the touch event (optional).
   * @param {int} [height] The client width of the touch event (optional).
   * @returns {Rectangle} Scratch world space rectangle, iterate bottom <= top,
   *                      left <= right.
   */
  clientSpaceToScratchBounds(t, e, r = 1, f = 1) {
    const E = this._gl, a = this._nativeSize[0] / E.canvas.clientWidth, u = this._nativeSize[1] / E.canvas.clientHeight;
    r *= a, f *= u, r = Math.max(1, Math.min(Math.round(r), Et[0])), f = Math.max(1, Math.min(Math.round(f), Et[1]));
    const R = t * a - (r - 1) / 2, T = e * u + (f - 1) / 2, _ = r % 2 ? 0 : -0.5, L = f % 2 ? 0 : -0.5, b = new I();
    return b.initFromBounds(
      Math.floor(this._xLeft + R + _),
      Math.floor(this._xLeft + R + _ + r - 1),
      Math.ceil(this._yTop - T + L),
      Math.ceil(this._yTop - T + L + f - 1)
    ), b;
  }
  /**
   * Determine if the drawable is touching a client based x/y.  Helper method for sensing
   * touching mouse-pointer.  Ignores visibility.
   *
   * @param {int} drawableID The ID of the drawable to check.
   * @param {int} centerX The client x coordinate of the picking location.
   * @param {int} centerY The client y coordinate of the picking location.
   * @param {int} [touchWidth] The client width of the touch event (optional).
   * @param {int} [touchHeight] The client height of the touch event (optional).
   * @returns {boolean} If the drawable has any pixels that would draw in the touch area
   */
  drawableTouching(t, e, r, f, E) {
    const a = this._allDrawables[t];
    if (!a)
      return !1;
    const u = this.clientSpaceToScratchBounds(e, r, f, E), R = h.v3.create();
    for (a.updateCPURenderAttributes(), R[1] = u.bottom; R[1] <= u.top; R[1]++)
      for (R[0] = u.left; R[0] <= u.right; R[0]++)
        if (a.isTouching(R))
          return !0;
    return !1;
  }
  /**
   * Detect which sprite, if any, is at the given location.
   * This function will pick all drawables that are visible, unless specific
   * candidate drawable IDs are provided.  Used for determining what is clicked
   * or dragged.  Will not select hidden / ghosted sprites.
   *
   * @param {int} centerX The client x coordinate of the picking location.
   * @param {int} centerY The client y coordinate of the picking location.
   * @param {int} [touchWidth] The client width of the touch event (optional).
   * @param {int} [touchHeight] The client height of the touch event (optional).
   * @param {Array<int>} [candidateIDs] The Drawable IDs to pick from, otherwise all visible drawables.
   * @returns {int} The ID of the topmost Drawable under the picking location, or
   * RenderConstants.ID_NONE if there is no Drawable at that location.
   */
  pick(t, e, r, f, E) {
    const a = this.clientSpaceToScratchBounds(t, e, r, f);
    if (a.left === -1 / 0 || a.bottom === -1 / 0 || (E = (E || this._drawList).filter((_) => {
      const L = this._allDrawables[_];
      if (L.getVisible() && L.getUniforms().u_ghost !== 0) {
        const b = L.getFastBounds();
        return a.intersects(b) ? (L.updateCPURenderAttributes(), !0) : !1;
      }
      return !1;
    }), E.length === 0))
      return !1;
    const u = [], R = h.v3.create(0, 0, 0);
    for (R[1] = a.bottom; R[1] <= a.top; R[1]++)
      for (R[0] = a.left; R[0] <= a.right; R[0]++)
        for (let _ = E.length - 1; _ >= 0; _--) {
          const L = E[_];
          if (this._allDrawables[L].isTouching(R)) {
            u[L] = (u[L] || 0) + 1;
            break;
          }
        }
    u[P.ID_NONE] = 0;
    let T = P.ID_NONE;
    for (const _ in u)
      Object.prototype.hasOwnProperty.call(u, _) && u[_] > u[T] && (T = _);
    return Number(T);
  }
  /**
   * @typedef DrawableExtraction
   * @property {ImageData} data Raw pixel data for the drawable
   * @property {number} x The x coordinate of the drawable's bounding box's top-left corner, in 'CSS pixels'
   * @property {number} y The y coordinate of the drawable's bounding box's top-left corner, in 'CSS pixels'
   * @property {number} width The drawable's bounding box width, in 'CSS pixels'
   * @property {number} height The drawable's bounding box height, in 'CSS pixels'
   */
  /**
   * Return a drawable's pixel data and bounds in screen space.
   * @param {int} drawableID The ID of the drawable to get pixel data for
   * @return {DrawableExtraction} Data about the picked drawable
   */
  extractDrawableScreenSpace(t) {
    const e = this._allDrawables[t];
    if (!e) throw new Error(`Could not extract drawable with ID ${t}; it does not exist`);
    this._doExitDrawRegion();
    const r = this._nativeSize[0] * 0.5, f = this._nativeSize[1] * 0.5, E = e.getFastBounds(), a = this.canvas, u = a.width / this._nativeSize[0], R = new I();
    R.initFromBounds(
      (E.left + r) * u,
      (E.right + r) * u,
      // in "canvas space", +y is down, but Rectangle methods assume bottom < top, so swap them
      (f - E.top) * u,
      (f - E.bottom) * u
    ), R.snapToInt(), E.initFromBounds(
      R.left / u - r,
      R.right / u - r,
      f - R.top / u,
      f - R.bottom / u
    );
    const T = this._gl, _ = T.getParameter(T.MAX_TEXTURE_SIZE), L = Math.min(ui, R.width, _), b = Math.min(ui, R.height, _), S = h.createFramebufferInfo(T, [{ format: T.RGBA }], L, b);
    try {
      h.bindFramebufferInfo(T, S), T.viewport(0, 0, L, b);
      const A = h.m4.ortho(
        E.left,
        E.right,
        E.top,
        E.bottom,
        -1,
        1
      );
      T.clearColor(0, 0, 0, 0), T.clear(T.COLOR_BUFFER_BIT), this._drawThese(
        [t],
        B.DRAW_MODE.straightAlpha,
        A,
        {
          // Don't apply the ghost effect. TODO: is this an intentional design decision?
          effectMask: ~B.EFFECT_INFO.ghost.mask,
          // We're doing this in screen-space, so the framebuffer dimensions should be those of the canvas in
          // screen-space. This is used to ensure SVG skins are rendered at the proper resolution.
          framebufferWidth: a.width,
          framebufferHeight: a.height
        }
      );
      const C = new Uint8Array(Math.floor(L * b * 4));
      T.readPixels(0, 0, L, b, T.RGBA, T.UNSIGNED_BYTE, C);
      const p = new ImageData(new Uint8ClampedArray(C.buffer), L, b), N = a.getBoundingClientRect().width / a.width;
      return {
        imageData: p,
        x: R.left * N,
        y: R.bottom * N,
        width: R.width * N,
        height: R.height * N
      };
    } finally {
      T.deleteFramebuffer(S.framebuffer);
    }
  }
  /**
   * @typedef ColorExtraction
   * @property {Uint8Array} data Raw pixel data for the drawable
   * @property {int} width Drawable bounding box width
   * @property {int} height Drawable bounding box height
   * @property {object} color Color object with RGBA properties at picked location
   */
  /**
   * Return drawable pixel data and color at a given position
   * @param {int} x The client x coordinate of the picking location.
   * @param {int} y The client y coordinate of the picking location.
   * @param {int} radius The client radius to extract pixels with.
   * @return {?ColorExtraction} Data about the picked color
   */
  extractColor(t, e, r) {
    this._doExitDrawRegion();
    const f = Math.round(this._nativeSize[0] * (t / this._gl.canvas.clientWidth - 0.5)), E = Math.round(-this._nativeSize[1] * (e / this._gl.canvas.clientHeight - 0.5)), a = this._gl;
    h.bindFramebufferInfo(a, this._queryBufferInfo);
    const u = new I();
    u.initFromBounds(f - r, f + r, E - r, E + r);
    const R = f - u.left, T = u.top - E;
    a.viewport(0, 0, u.width, u.height);
    const _ = h.m4.ortho(u.left, u.right, u.top, u.bottom, -1, 1);
    a.clearColor(...this._backgroundColor4f), a.clear(a.COLOR_BUFFER_BIT), this._drawThese(this._drawList, B.DRAW_MODE.default, _);
    const L = new Uint8Array(Math.floor(u.width * u.height * 4));
    a.readPixels(0, 0, u.width, u.height, a.RGBA, a.UNSIGNED_BYTE, L);
    const b = Math.floor(4 * (T * u.width + R)), S = {
      r: L[b],
      g: L[b + 1],
      b: L[b + 2],
      a: L[b + 3]
    };
    if (this._debugCanvas) {
      this._debugCanvas.width = u.width, this._debugCanvas.height = u.height;
      const A = this._debugCanvas.getContext("2d"), C = A.createImageData(u.width, u.height);
      C.data.set(L), A.putImageData(C, 0, 0), A.strokeStyle = "black", A.fillStyle = `rgba(${S.r}, ${S.g}, ${S.b}, ${S.a})`, A.rect(R - 4, T - 4, 8, 8), A.fill(), A.stroke();
    }
    return {
      data: L,
      width: u.width,
      height: u.height,
      color: S
    };
  }
  /**
   * Get the candidate bounding box for a touching query.
   * @param {int} drawableID ID for drawable of query.
   * @return {?Rectangle} Rectangle bounds for touching query, or null.
   */
  _touchingBounds(t) {
    const e = this._allDrawables[t];
    if (!e.skin || !e.skin.getTexture([100, 100])) return null;
    const r = e.getFastBounds();
    return r.clamp(this._xLeft, this._xRight, this._yBottom, this._yTop), r.snapToInt(), r.width === 0 || r.height === 0 ? null : r;
  }
  /**
   * Filter a list of candidates for a touching query into only those that
   * could possibly intersect the given bounds.
   * @param {int} drawableID - ID for drawable of query.
   * @param {Array<int>} candidateIDs - Candidates for touching query.
   * @return {?Array< {id, drawable, intersection} >} Filtered candidates with useful data.
   */
  _candidatesTouching(t, e) {
    const r = this._touchingBounds(t), f = [];
    if (r === null)
      return f;
    for (let E = e.length - 1; E >= 0; E--) {
      const a = e[E];
      if (a !== t) {
        const u = this._allDrawables[a];
        if (u.skin instanceof nt || u.skin instanceof ft) continue;
        if (u.skin && u._visible) {
          u.updateCPURenderAttributes();
          const R = u.getFastBounds();
          R.snapToInt(), r.intersects(R) && f.push({
            id: a,
            drawable: u,
            intersection: I.intersect(r, R)
          });
        }
      }
    }
    return f;
  }
  /**
   * Helper to get the union bounds from a set of candidates returned from the above method
   * @private
   * @param {Array<object>} candidates info from _candidatesTouching
   * @return {Rectangle} the outer bounding box union
   */
  _candidatesBounds(t) {
    return t.reduce((e, { intersection: r }) => e ? I.union(e, r, sr) : r, null);
  }
  /**
   * Update a drawable's skin.
   * @param {number} drawableID The drawable's id.
   * @param {number} skinId The skin to update to.
   */
  updateDrawableSkinId(t, e) {
    const r = this._allDrawables[t];
    r && (r.skin = this._allSkins[e]);
  }
  /**
   * Update a drawable's position.
   * @param {number} drawableID The drawable's id.
   * @param {Array.<number>} position The new position.
   */
  updateDrawablePosition(t, e) {
    const r = this._allDrawables[t];
    r && r.updatePosition(e);
  }
  /**
   * Update a drawable's direction.
   * @param {number} drawableID The drawable's id.
   * @param {number} direction A new direction.
   */
  updateDrawableDirection(t, e) {
    const r = this._allDrawables[t];
    r && r.updateDirection(e);
  }
  /**
   * Update a drawable's scale.
   * @param {number} drawableID The drawable's id.
   * @param {Array.<number>} scale A new scale.
   */
  updateDrawableScale(t, e) {
    const r = this._allDrawables[t];
    r && r.updateScale(e);
  }
  /**
   * Update a drawable's direction and scale together.
   * @param {number} drawableID The drawable's id.
   * @param {number} direction A new direction.
   * @param {Array.<number>} scale A new scale.
   */
  updateDrawableDirectionScale(t, e, r) {
    const f = this._allDrawables[t];
    f && (f.updateDirection(e), f.updateScale(r));
  }
  /**
   * Update a drawable's visibility.
   * @param {number} drawableID The drawable's id.
   * @param {boolean} visible Will the drawable be visible?
   */
  updateDrawableVisible(t, e) {
    const r = this._allDrawables[t];
    r && r.updateVisible(e);
  }
  /**
   * Update a drawable's visual effect.
   * @param {number} drawableID The drawable's id.
   * @param {string} effectName The effect to change.
   * @param {number} value A new effect value.
   */
  updateDrawableEffect(t, e, r) {
    const f = this._allDrawables[t];
    f && f.updateEffect(e, r);
  }
  /**
   * Update the position, direction, scale, or effect properties of this Drawable.
   * @deprecated Use specific updateDrawable* methods instead.
   * @param {int} drawableID The ID of the Drawable to update.
   * @param {object.<string,*>} properties The new property values to set.
   */
  updateDrawableProperties(t, e) {
    const r = this._allDrawables[t];
    r && ("skinId" in e && this.updateDrawableSkinId(t, e.skinId), r.updateProperties(e));
  }
  /**
   * Update the position object's x & y members to keep the drawable fenced in view.
   * @param {int} drawableID - The ID of the Drawable to update.
   * @param {Array.<number, number>} position to be fenced - An array of type [x, y]
   * @return {Array.<number, number>} The fenced position as an array [x, y]
   */
  getFencedPositionOfDrawable(t, e) {
    let r = e[0], f = e[1];
    const E = this._allDrawables[t];
    if (!E)
      return [r, f];
    const a = r - E._position[0], u = f - E._position[1], R = E._skin.getFenceBounds(E, Er), T = Math.floor(Math.min(R.width, R.height) / 2), _ = this._xRight - Math.min(Ti, T);
    R.right + a < -_ ? r = Math.ceil(E._position[0] - (_ + R.right)) : R.left + a > _ && (r = Math.floor(E._position[0] + (_ - R.left)));
    const L = this._yTop - Math.min(Ti, T);
    return R.top + u < -L ? f = Math.ceil(E._position[1] - (L + R.top)) : R.bottom + u > L && (f = Math.floor(E._position[1] + (L - R.bottom))), [r, f];
  }
  /**
   * Clear a pen layer.
   * @param {int} penSkinID - the unique ID of a Pen Skin.
   */
  penClear(t) {
    /** @type {PenSkin} */
    this._allSkins[t].clear();
  }
  /**
   * Draw a point on a pen layer.
   * @param {int} penSkinID - the unique ID of a Pen Skin.
   * @param {PenAttributes} penAttributes - how the point should be drawn.
   * @param {number} x - the X coordinate of the point to draw.
   * @param {number} y - the Y coordinate of the point to draw.
   */
  penPoint(t, e, r, f) {
    /** @type {PenSkin} */
    this._allSkins[t].drawPoint(e, r, f);
  }
  /**
   * Draw a line on a pen layer.
   * @param {int} penSkinID - the unique ID of a Pen Skin.
   * @param {PenAttributes} penAttributes - how the line should be drawn.
   * @param {number} x0 - the X coordinate of the beginning of the line.
   * @param {number} y0 - the Y coordinate of the beginning of the line.
   * @param {number} x1 - the X coordinate of the end of the line.
   * @param {number} y1 - the Y coordinate of the end of the line.
   */
  penLine(t, e, r, f, E, a) {
    /** @type {PenSkin} */
    this._allSkins[t].drawLine(e, r, f, E, a);
  }
  /**
   * Stamp a Drawable onto a pen layer.
   * @param {int} penSkinID - the unique ID of a Pen Skin.
   * @param {int} stampID - the unique ID of the Drawable to use as the stamp.
   */
  penStamp(t, e) {
    if (!this._allDrawables[e])
      return;
    const f = this._touchingBounds(e);
    if (!f)
      return;
    this._doExitDrawRegion();
    const E = (
      /** @type {PenSkin} */
      this._allSkins[t]
    ), a = this._gl;
    h.bindFramebufferInfo(a, E._framebuffer), a.viewport(
      this._nativeSize[0] * 0.5 + f.left,
      this._nativeSize[1] * 0.5 - f.top,
      f.width,
      f.height
    );
    const u = h.m4.ortho(f.left, f.right, f.top, f.bottom, -1, 1);
    this._drawThese([e], B.DRAW_MODE.default, u, { ignoreVisibility: !0 }), E._silhouetteDirty = !0;
  }
  /* ******
   * Truly internal functions: these support the functions above.
   ********/
  /**
   * Build geometry (vertex and index) buffers.
   * @private
   */
  _createGeometry() {
    const t = {
      a_position: {
        numComponents: 2,
        data: [
          -0.5,
          -0.5,
          0.5,
          -0.5,
          -0.5,
          0.5,
          -0.5,
          0.5,
          0.5,
          -0.5,
          0.5,
          0.5
        ]
      },
      a_texCoord: {
        numComponents: 2,
        data: [
          1,
          0,
          0,
          0,
          1,
          1,
          1,
          1,
          0,
          0,
          0,
          1
        ]
      }
    };
    this._bufferInfo = h.createBufferInfoFromArrays(this._gl, t);
  }
  /**
   * Respond to a change in the "native" rendering size. The native size is used by buffers which are fixed in size
   * regardless of the size of the main render target. This includes the buffers used for queries such as picking and
   * color-touching. The fixed size allows (more) consistent behavior across devices and presentation modes.
   * @param {object} event - The change event.
   * @private
   */
  onNativeSizeChanged(t) {
    const [e, r] = t.newSize, f = this._gl, E = [
      { format: f.RGBA },
      { format: f.DEPTH_STENCIL }
    ];
    this._pickBufferInfo || (this._pickBufferInfo = h.createFramebufferInfo(f, E, Et[0], Et[1])), this._queryBufferInfo ? h.resizeFramebufferInfo(f, this._queryBufferInfo, E, e, r) : this._queryBufferInfo = h.createFramebufferInfo(f, E, e, r);
  }
  /**
   * Enter a draw region.
   *
   * A draw region is where multiple draw operations are performed with the
   * same GL state. WebGL performs poorly when it changes state like blend
   * mode. Marking a collection of state values as a "region" the renderer
   * can skip superfluous extra state calls when it is already in that
   * region. Since one region may be entered from within another a exit
   * handle can also be registered that is called when a new region is about
   * to be entered to restore a common inbetween state.
   *
   * @param {any} regionId - id of the region to enter
   * @param {function} enter - handle to call when first entering a region
   * @param {function} exit - handle to call when leaving a region
   */
  enterDrawRegion(t, e = t.enter, r = t.exit) {
    this._regionId !== t && (this._doExitDrawRegion(), this._regionId = t, e(), this._exitRegion = r);
  }
  /**
   * Forcefully exit the current region returning to a common inbetween GL
   * state.
   */
  _doExitDrawRegion() {
    this._exitRegion !== null && this._exitRegion(), this._exitRegion = null, this._regionId = null;
  }
  /**
   * Draw a set of Drawables, by drawable ID
   * @param {Array<int>} drawables The Drawable IDs to draw, possibly this._drawList.
   * @param {ShaderManager.DRAW_MODE} drawMode Draw normally, silhouette, etc.
   * @param {module:twgl/m4.Mat4} projection The projection matrix to use.
   * @param {object} [opts] Options for drawing
   * @param {idFilterFunc} opts.filter An optional filter function.
   * @param {object.<string,*>} opts.extraUniforms Extra uniforms for the shaders.
   * @param {int} opts.effectMask Bitmask for effects to allow
   * @param {boolean} opts.ignoreVisibility Draw all, despite visibility (e.g. stamping, touching color)
   * @param {int} opts.framebufferWidth The width of the framebuffer being drawn onto. Defaults to "native" width
   * @param {int} opts.framebufferHeight The height of the framebuffer being drawn onto. Defaults to "native" height
   * @private
   */
  _drawThese(t, e, r, f = {}) {
    const E = this._gl;
    let a = null;
    const u = "framebufferWidth" in f && "framebufferHeight" in f && f.framebufferWidth !== this._nativeSize[0] && f.framebufferHeight !== this._nativeSize[1], R = t.length;
    for (let T = 0; T < R; ++T) {
      const _ = t[T];
      if (f.filter && !f.filter(_)) continue;
      const L = this._allDrawables[_];
      if (!L.getVisible() && !f.ignoreVisibility) continue;
      const b = u ? [
        L.scale[0] * f.framebufferWidth / this._nativeSize[0],
        L.scale[1] * f.framebufferHeight / this._nativeSize[1]
      ] : L.scale;
      if (!L.skin || !L.skin.getTexture(b)) continue;
      const S = {};
      let A = L.enabledEffects;
      A &= Object.prototype.hasOwnProperty.call(f, "effectMask") ? f.effectMask : A;
      const C = this._shaderManager.getShader(e, A);
      this._regionId !== C && (this._doExitDrawRegion(), this._regionId = C, a = C, E.useProgram(a.program), h.setBuffersAndAttributes(E, a, this._bufferInfo), Object.assign(S, {
        u_projectionMatrix: r
      })), Object.assign(
        S,
        L.skin.getUniforms(b),
        L.getUniforms()
      ), f.extraUniforms && Object.assign(S, f.extraUniforms), S.u_skin && h.setTextureParameters(
        E,
        S.u_skin,
        {
          minMag: L.skin.useNearest(b, L) ? E.NEAREST : E.LINEAR
        }
      ), h.setUniforms(a, S), h.drawBufferInfo(E, this._bufferInfo, E.TRIANGLES);
    }
    this._regionId = null;
  }
  /**
   * Get the convex hull points for a particular Drawable.
   * To do this, calculate it based on the drawable's Silhouette.
   * @param {int} drawableID The Drawable IDs calculate convex hull for.
   * @return {Array<Array<number>>} points Convex hull points, as [[x, y], ...]
   */
  _getConvexHullPointsForDrawable(t) {
    const e = this._allDrawables[t], [r, f] = e.skin.size;
    if (!e.getVisible() || r === 0 || f === 0)
      return [];
    e.updateCPURenderAttributes();
    const E = function(A, C, p) {
      return (C[0] - A[0]) * (p[1] - A[1]) - (C[1] - A[1]) * (p[0] - A[0]);
    }, a = [], u = [];
    let R = -1, T = -1;
    const _ = h.v3.create(), L = h.v3.create();
    let b;
    for (let A = 0; A < f; A++) {
      _[1] = A / f;
      let C = 0;
      for (; C < r; C++)
        if (_[0] = C / r, Tt.transformPoint(e, _, L), e.skin.isTouchingLinear(L)) {
          b = [C, A];
          break;
        }
      if (!(C >= r)) {
        for (; R > 0 && !(E(a[R], a[R - 1], b) > 0); )
          --R;
        for (a[++R] = b, C = r - 1; C >= 0; C--)
          if (_[0] = C / r, Tt.transformPoint(e, _, L), e.skin.isTouchingLinear(L)) {
            b = [C, A];
            break;
          }
        for (; T > 0 && !(E(u[T], u[T - 1], b) < 0); )
          --T;
        u[++T] = b;
      }
    }
    const S = a;
    S.length = R + 1;
    for (let A = T; A >= 0; --A)
      S.push(u[A]);
    return Pi(S, 1 / 0);
  }
  /**
   * Sample a "final" color from an array of drawables at a given scratch space.
   * Will blend any alpha values with the drawables "below" it.
   * @param {twgl.v3} vec Scratch Vector Space to sample
   * @param {Array<Drawables>} drawables A list of drawables with the "top most"
   *              drawable at index 0
   * @param {Uint8ClampedArray} dst The color3b space to store the answer in.
   * @return {Uint8ClampedArray} The dst vector with everything blended down.
   */
  static sampleColor3b(t, e, r) {
    r = r || new Uint8ClampedArray(3), r.fill(0);
    let f = 1;
    for (let E = 0; f !== 0 && E < e.length; E++)
      o.sampleColor4b(t, e[E].drawable, J), r[0] += J[0] * f, r[1] += J[1] * f, r[2] += J[2] * f, f *= 1 - J[3] / 255;
    return r[0] += f * 255, r[1] += f * 255, r[2] += f * 255, r;
  }
  /**
   * @callback RenderWebGL#snapshotCallback
   * @param {string} dataURI Data URI of the snapshot of the renderer
   */
  /**
   * @param {snapshotCallback} callback Function called in the next frame with the snapshot data
   */
  requestSnapshot(t) {
    this._snapshotCallbacks.push(t);
  }
}
v.prototype.canHazPixels = v.prototype.extractDrawableScreenSpace;
v.UseGpuModes = {
  /**
   * Heuristically decide whether to use the GPU path, the CPU path, or a dynamic mixture of the two.
   */
  Automatic: "Automatic",
  /**
   * Always use the GPU path.
   */
  ForceGPU: "ForceGPU",
  /**
   * Always use the CPU path.
   */
  ForceCPU: "ForceCPU"
};
export {
  v as default
};
