// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { BLUR, COVER, PHOSPHOR, TUBE } from './shaders.js';

// The part that talks to WebGL. A `surface` is a picture on the graphics card that can be drawn on,
// and drawing is always the same thing: run one shader over every pixel of a surface.

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'A shader did not compile.');
  }
  return shader;
}

function link(gl, source) {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, COVER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, source));
  gl.bindAttribLocation(program, 0, 'corner');
  gl.linkProgram(program);
  return program;
}

function createTexture(gl) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

export class GlassCanvas {
  constructor(gl) {
    this.gl = gl;
    this.phosphor = link(gl, PHOSPHOR);
    this.blur = link(gl, BLUR);
    this.tube = link(gl, TUBE);
    this.source = createTexture(gl);

    // For each of these, one is read while the other is drawn on. Then they change places.
    this.lit = [this.#createSurface(), this.#createSurface()];
    this.glow = [this.#createSurface(), this.#createSurface()];

    const corners = new Float32Array([-1, -1, 3, -1, -1, 3]);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  /** `keep` is how much of the last frame still glows. `settings` go to the tube's shader as they are. */
  draw(picture, keep, settings) {
    const { gl } = this;
    const { width, height } = picture;
    const glowWidth = Math.max(1, Math.floor(width / 4));
    const glowHeight = Math.max(1, Math.floor(height / 4));
    for (const surface of this.lit) this.#resize(surface, width, height);
    for (const surface of this.glow) this.#resize(surface, glowWidth, glowHeight);

    gl.bindTexture(gl.TEXTURE_2D, this.source);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);

    this.lit.reverse();
    const [now, before] = this.lit;
    this.#run(this.phosphor, now, { picture: this.source, previous: before.texture }, { keep });

    const [first, second] = this.glow;
    let from = now;
    for (const spread of [1, 2.4]) {
      this.#run(
        this.blur,
        first,
        { picture: from.texture },
        { direction: [spread / glowWidth, 0] },
      );
      this.#run(
        this.blur,
        second,
        { picture: first.texture },
        { direction: [0, spread / glowHeight] },
      );
      from = second;
    }

    this.#run(this.tube, null, { picture: now.texture, glow: second.texture }, settings);
  }

  #createSurface() {
    return {
      texture: createTexture(this.gl),
      framebuffer: this.gl.createFramebuffer(),
      width: 0,
      height: 0,
    };
  }

  #resize(surface, width, height) {
    if (surface.width === width && surface.height === height) return;
    const { gl } = this;
    Object.assign(surface, { width, height });
    gl.bindTexture(gl.TEXTURE_2D, surface.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, surface.framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      surface.texture,
      0,
    );
  }

  /** Without a surface, it draws on the screen. */
  #run(program, surface, textures, numbers) {
    const { gl } = this;
    const { width, height } = surface ?? gl.canvas;
    gl.bindFramebuffer(gl.FRAMEBUFFER, surface?.framebuffer ?? null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(program);

    for (const [unit, [name, texture]] of Object.entries(textures).entries()) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
    }
    gl.activeTexture(gl.TEXTURE0);
    for (const [name, value] of Object.entries(numbers)) {
      const location = gl.getUniformLocation(program, name);
      if (Array.isArray(value)) gl.uniform2f(location, ...value);
      else gl.uniform1f(location, value);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
