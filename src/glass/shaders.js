// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What the graphics card runs, once for every pixel. The language is GLSL. `v` is where the pixel is,
// from 0 to 1 each way, and the color it should have goes into gl_FragColor.

/** One triangle, large enough to cover the whole screen. */
export const COVER = `
attribute vec2 corner;
varying vec2 v;

void main() {
  v = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

/** Phosphor: whatever is lit now, or what is left of what was. Blue goes out first, and red last. */
export const PHOSPHOR = `
precision highp float;
varying vec2 v;
uniform sampler2D picture;
uniform sampler2D previous;
uniform float keep;

void main() {
  vec3 now = texture2D(picture, vec2(v.x, 1.0 - v.y)).rgb;
  vec3 before = texture2D(previous, v).rgb * keep * vec3(1.0, 0.93, 0.82) - 0.004;
  gl_FragColor = vec4(max(now, before), 1.0);
}`;

/**
 * A blur in one direction. Run across and then down, it costs ten samples instead of eighty-one. The
 * uneven distances fall between pixels, so the card averages two of them for the price of one.
 */
export const BLUR = `
precision highp float;
varying vec2 v;
uniform sampler2D picture;
uniform vec2 direction;

vec3 pair(float distance) {
  vec2 offset = direction * distance;
  return texture2D(picture, v + offset).rgb + texture2D(picture, v - offset).rgb;
}

void main() {
  vec3 color = texture2D(picture, v).rgb * 0.227 + pair(1.385) * 0.316 + pair(3.231) * 0.07;
  gl_FragColor = vec4(color, 1.0);
}`;

/** The tube itself. `effects` is 1, or 0 for a flat screen. `power` goes from 0 to 1 as it warms up. */
export const TUBE = `
precision highp float;
varying vec2 v;
uniform sampler2D picture;
uniform sampler2D glow;
uniform vec2 size;
uniform float time;
uniform float power;
uniform float effects;
uniform float lines;
uniform float still;

float random(vec2 seed) {
  return fract(sin(dot(seed, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 center = v * 2.0 - 1.0;

  // The glass bulges, and its corners are round.
  vec2 bent = center * (1.0 + effects * vec2(0.052, 0.07) * center.yx * center.yx);
  bent *= 1.0 + effects * 0.012;
  float radius = 0.09 * effects;
  vec2 fromEdge = abs(bent);
  float edge = length(max(fromEdge - (1.0 - radius), 0.0)) - radius;
  float flatEdge = max(fromEdge.x, fromEdge.y) - 1.0;
  float inside = 1.0 - smoothstep(-0.006, 0.004, mix(flatEdge, edge, step(0.001, effects)));

  // While it warms up, the picture is a dot, and then a line, and then opens.
  float across = mix(0.02 + power * 4.0, 1.0, step(0.25, power));
  float down = smoothstep(0.0, 1.0, max(power, 0.004));
  vec2 at = vec2(bent.x / across, bent.y / down) * 0.5 + 0.5;
  float onPicture = step(0.0, at.x) * step(at.x, 1.0) * step(0.0, at.y) * step(at.y, 1.0);

  // The three colors don't quite meet, least of all at the edges.
  vec2 apart = vec2(effects * 0.0005 * (1.0 + 2.0 * dot(center, center)), 0.0);
  vec3 color = vec3(
    texture2D(picture, at + apart).r,
    texture2D(picture, at).g,
    texture2D(picture, at - apart).b
  );

  // Scanlines, unless they would be so thin that they only shimmered.
  float pixelsPerLine = size.y / lines;
  float line = 0.5 + 0.5 * cos(at.y * lines * 6.28318);
  float depth = mix(0.62, 0.3, dot(color, vec3(0.33)));
  color *= 1.0 - effects * smoothstep(1.6, 2.6, pixelsPerLine) * depth * (1.0 - line);

  // The mask: every pixel belongs mostly to red, to green or to blue.
  float stripe = mod(gl_FragCoord.x, 3.0);
  vec3 mask = vec3(0.72);
  if (stripe < 1.0) mask.r = 1.0;
  else if (stripe < 2.0) mask.g = 1.0;
  else mask.b = 1.0;
  color *= mix(vec3(1.0), mask * 1.2, effects * 0.55);

  // Light, and what it does to the glass around it. Black, on a tube, is a dark gray.
  color = color * (1.0 + effects * 0.55) + texture2D(glow, at).rgb * effects * 0.62;
  color += effects * vec3(0.02, 0.012, 0.016);

  // A faint band drifts by, the brightness hums, and there is noise.
  float moving = 1.0 - still;
  float band = fract(at.y * 0.7 + time * 0.07);
  float drift = 0.022 * smoothstep(0.0, 0.25, band) * smoothstep(0.5, 0.25, band);
  color *= 1.0 + effects * moving * (drift - 0.006 * sin(time * 9.0));
  color += effects * (random(gl_FragCoord.xy + fract(time) * moving * 91.0) - 0.5) * 0.022;

  // Darker toward the corners, and white while it warms up.
  color *= 1.0 - effects * 0.42 * pow(dot(center * 0.72, center * 0.72), 1.5);
  vec3 warming = vec3(1.0, 0.93, 0.85) * (0.35 + 0.65 * power);
  color = mix(color, warming, (1.0 - smoothstep(0.35, 0.95, power)) * 0.8);
  color *= onPicture;

  // The room, reflected: a lamp behind you, a window, and the light on the rim.
  float lamp = smoothstep(0.62, 0.0, length((center - vec2(-0.55, 0.72)) * vec2(0.75, 1.7)));
  float pane = smoothstep(0.0, 0.05, 0.32 - abs(center.x * 0.9 + center.y * 0.55 - 0.95));
  float rim = smoothstep(0.07, 0.0, -edge);
  color += effects * vec3(1.0, 0.88, 0.8) * lamp * 0.055;
  color += effects * vec3(0.7, 0.8, 1.0) * pane * 0.014 * (1.0 + center.y);
  color += effects * vec3(0.10, 0.07, 0.065) * rim * (0.55 + 0.45 * center.y);

  gl_FragColor = vec4(mix(vec3(0.012, 0.009, 0.01), color, inside), 1.0);
}`;
