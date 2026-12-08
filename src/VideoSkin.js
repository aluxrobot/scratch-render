import * as twgl from 'twgl.js';

import Skin from './Skin';

/**
 * Uploads the current frame of a video element straight to the GPU. It keeps no silhouette, so touching
 * queries never read the video on the CPU.
 */
class VideoSkin extends Skin {
    /**
     * Create a new Video Skin.
     * @extends Skin
     * @param {!int} id - The ID for this Skin.
     * @param {!RenderWebGL} renderer - The renderer which will use this skin.
     */
    constructor (id, renderer) {
        super(id);

        /** @type {!RenderWebGL} */
        this._renderer = renderer;

        /** @type {Array<int>} */
        this._textureSize = [0, 0];
    }

    /**
     * Dispose of this object. Do not use it after calling this method.
     */
    dispose () {
        this._deleteTexture();
        super.dispose();
    }

    /**
     * @return {Array<number>} the "native" size, in texels, of this skin.
     */
    get size () {
        return this._textureSize;
    }

    /**
     * @param {?Array<Number>} scale - The screen-space scaling factors.
     * @param {Drawable} drawable - The drawable that this skin's texture will be applied to.
     * @return {boolean} Always false: camera frames are scaled to the stage and look blocky with nearest.
     */
    // eslint-disable-next-line no-unused-vars
    useNearest (scale, drawable) {
        return false;
    }

    /**
     * @param {Array<number>} scale - The scaling factors to be used.
     * @return {WebGLTexture} The GL texture representation of this skin when drawing at the given scale.
     */
    // eslint-disable-next-line no-unused-vars
    getTexture (scale) {
        return this._texture;
    }

    /**
     * Upload the current frame of the video, or clear the skin when no frame is available.
     * @param {?HTMLVideoElement} video - the video to show.
     * @fires Skin.event:WasAltered
     */
    setVideo (video) {
        const width = video ? video.videoWidth : 0;
        const height = video ? video.videoHeight : 0;
        if (!width || !height) {
            this._deleteTexture();
            this._setSize(0, 0);
            return;
        }
        // Keep the last frame until the video has one to upload.
        if (video.readyState < video.HAVE_CURRENT_DATA) return;

        const gl = this._renderer.gl;
        if (this._texture === null) {
            this._texture = twgl.createTexture(gl, {auto: false, wrap: gl.CLAMP_TO_EDGE});
        }
        gl.bindTexture(gl.TEXTURE_2D, this._texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);

        this._setSize(width, height);
    }

    /**
     * @param {int} width - the frame width, in pixels.
     * @param {int} height - the frame height, in pixels.
     * @private
     */
    _setSize (width, height) {
        if (this._textureSize[0] === width && this._textureSize[1] === height) return;
        this._textureSize = [width, height];
        this._rotationCenter[0] = width / 2;
        this._rotationCenter[1] = height / 2;
        this.emit(Skin.Events.WasAltered);
    }

    /**
     * @private
     */
    _deleteTexture () {
        if (this._texture) {
            this._renderer.gl.deleteTexture(this._texture);
            this._texture = null;
        }
    }
}

export default VideoSkin;
