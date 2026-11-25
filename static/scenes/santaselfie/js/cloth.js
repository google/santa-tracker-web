/*
 * Copyright 2015 Google Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License"); you may not
 * use this file except in compliance with the License. You may obtain a copy of
 * the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
 * WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
 * License for the specific language governing permissions and limitations under
 * the License.
 */

goog.provide('app.Cloth');

goog.require('app.Constants');
goog.require('app.Point');
goog.require('app.utils');
goog.require('app.encoding');


/**
 * Cloth simulation
 * @param {!app.Game} game
 * @param {!HTMLCanvasElement} canvas A canvas to render the cloth to.
 * @constructor
 */
app.Cloth = function(game, canvas) {
  this.canvas = canvas;
  this.ctx = this.canvas.getContext('2d');
  this.hairCanvas = /** @type {!HTMLCanvasElement} */ (document.createElement('canvas'));
  this.game_ = game;
  this.mouse = {
    down: false,
    x: 0,
    y: 0,
    px: 0,
    py: 0
  };
  this.canPlaceDecoration = true;
  // The last point sprayed with a pattern during the current stroke, if any.
  this.lastPatternPoint = null;
  // Indexes of the points that wave strokes started at. A wave line is drawn from that end, so
  // that it keeps its shape while the stroke grows at the other end.
  this.waveStarts = new Set();
  // The number of the latest wave stroke. Each press of the mouse is a stroke of its own.
  this.waveStroke = 0;
  this.nearBeard = false;
  this.isPlacingDecor = false;
};


/**
 * Starts this cloth.
 */
app.Cloth.prototype.start = function() {
  this.hairShape = this.drawHairShape_();
  this.points = this.drawInitialCloth();

  $(this.canvas).on('click.santaselfie touchend.santaselfie', this.addHair_.bind(this));

  $(window).on('resize.santaselfie', function() {
    this.hairShape = this.drawHairShape_();
  }.bind(this));
};


/**
 * Resets the cloth to original state.
 */
app.Cloth.prototype.resetCloth = function() {
  this.points = this.drawInitialCloth();
  this.waveStarts.clear();
  this.game_.tools.updateCustomSpraySoldOut(false);
  this.game_.interactionDone();
};


/**
 * @param {!app.Mouse} mouse
 * @param {app.Mouse.CoordsType} mouseCoords transformed coords
 */
app.Cloth.prototype.mouseChanged = function(mouse, mouseCoords) {
  if (mouse !== this.game_.mouse) {
    throw new Error('unexpected mouse callback');
  }
  var hasChanged = false;

  var tools = this.game_.tools;

  var rect = this.canvas.getBoundingClientRect();
  var canvasCoords = mouse.transformCoordinates(mouse.x, mouse.y, rect);

  const wasDown = this.mouse.down;

  this.mouse.px = this.mouse.x;
  this.mouse.py = this.mouse.y;

  this.mouse.x = canvasCoords.x;
  this.mouse.y = canvasCoords.y;
  this.mouse.down = canvasCoords.down;

  if (!this.canPlaceDecoration) {
    // wait for mouse up before placing another decoration
    this.canPlaceDecoration = !mouseCoords.down;
  }

  if (!mouseCoords.down) {
    // releasing the mouse ends the pattern stroke
    this.lastPatternPoint = null;
  }

  if (this.mouse.down && tools.selectedTool &&
      (tools.selectedTool.spray || tools.hairclean.isSelected ||
       tools.selectedTool.decoration || tools.clipper.isSelected)) {
    var scale = mouse.scaleFactor;
    var anyNearBeard = false;
    var closestDecorPoint = null;
    var closestDecorDist = Infinity;

    var i = this.points.length;
    while (i--) {
      if (!this.points[i].draw) {
        continue;
      }

      var currentDist = app.utils.distance(
          this.points[i].x * scale - this.mouse.x, this.points[i].y * scale - this.mouse.y);

      var differenceX = this.points[i].options.x * scale - this.mouse.x;
      var differenceY = this.points[i].options.y * scale - this.mouse.y;
      var dist = app.utils.distance(differenceX, differenceY);

      if (dist < app.Constants.SPACING * scale) {
        if (tools.clipper.isSelected) {
          this.nearBeard = true;
          anyNearBeard = true;
        }

        if (tools.selectedTool.spray && !tools.selectedTool.isPattern) {
          this.points[i].spray = tools.selectedTool.spray;
          hasChanged = true;
        }

        if (tools.hairclean.isSelected) {
          this.points[i].spray = null;
          this.points[i].pattern = null;
          this.points[i].decoration = null;
          this.points[i].decorOffsetX = 0;
          this.points[i].decorOffsetY = 0;
          hasChanged = true;
        }
      }

      if (tools.selectedTool.decoration) {
        if (currentDist < 70 * scale) {
          this.isPlacingDecor = true;
          if (this.canPlaceDecoration && currentDist < closestDecorDist) {
            closestDecorDist = currentDist;
            closestDecorPoint = this.points[i];
          }
        }
      }
    }

    if (closestDecorPoint && this.canPlaceDecoration) {
      closestDecorPoint.decoration = tools.selectedTool.decoration;
      closestDecorPoint.decorOffsetX = (this.mouse.x / scale) - closestDecorPoint.x;
      closestDecorPoint.decorOffsetY = (this.mouse.y / scale) - closestDecorPoint.y;
      window.santaApp.fire('sound-trigger', 'selfie_item');
      this.canPlaceDecoration = false;
      hasChanged = true;
    }

    // A stroke that only just started has no path yet, so it sprays where the mouse is now.
    if (tools.selectedTool.isPattern &&
        this.sprayPatternStroke_(tools.selectedTool, wasDown ? this.mouse.px : this.mouse.x,
                                 wasDown ? this.mouse.py : this.mouse.y, scale)) {
      hasChanged = true;
    }

    if (!anyNearBeard) {
      this.nearBeard = false;
    }
  }

  if (!mouseCoords.down) {
    this.isPlacingDecor = false;
  }

  if (tools.selectedTool && tools.selectedTool.spray && mouseCoords.down && mouseCoords.x > app.Constants.NEAR_SANTA_DIM) {
    app.utils.triggerStart('selfie_color');
  } else if (!mouseCoords.down) {
    app.utils.triggerStop('selfie_color');
  }

  if (this.nearBeard && tools.clipper.isSelected && mouseCoords.down) {
    app.utils.triggerStart('selfie_shave_cutting');
  } else if (!this.nearBeard || !mouseCoords.down) {
    app.utils.triggerStop('selfie_shave_cutting');
  }

  if (hasChanged) {
    this.game_.interactionDone();
  }
};

/**
 * Sprays a pattern along the path the mouse took since the last frame, so that holding the
 * mouse down and dragging leaves a trail: evenly spaced dots or triangles, or one wavy line.
 * @param {!app.Spray} tool the selected pattern spray
 * @param {number} fromX canvas x coordinate the path starts at
 * @param {number} fromY canvas y coordinate the path starts at
 * @param {number} scale current scale factor
 * @return {boolean} whether any pattern was sprayed
 * @private
 */
app.Cloth.prototype.sprayPatternStroke_ = function(tool, fromX, fromY, scale) {
  const deltaX = this.mouse.x - fromX;
  const deltaY = this.mouse.y - fromY;
  // Sample the path at half the hair spacing so that a fast drag doesn't skip any hair.
  const steps = Math.max(1, Math.ceil(
      app.utils.distance(deltaX, deltaY) / (app.Constants.SPACING * scale / 2)));
  const isWave = tool.patternType === 'wave';
  let hasSprayed = false;

  for (let step = 1; step <= steps; step++) {
    const sampleX = fromX + deltaX * step / steps;
    const sampleY = fromY + deltaY * step / steps;
    const point = this.closestPoint_(sampleX, sampleY, 70 * scale, scale);
    const last = this.lastPatternPoint;

    if (!point || point === last) {
      continue;
    }

    if (isWave) {
      // A wave goes on every hair the stroke passes, as waves on neighbouring hair are drawn as
      // one line. It only moves on once the mouse is clearly nearer the next hair, so that a
      // wobbly stroke stays one hair wide.
      if (last && app.utils.distance(sampleX - last.options.x * scale,
                                     sampleY - last.options.y * scale) <
          0.75 * app.Constants.SPACING * scale) {
        continue;
      }
      if (!last) {
        this.waveStarts.add(this.points.indexOf(point));
        this.waveStroke++;
      }
      // a point where strokes cross is part of each of them
      point.waveStrokes = point.pattern === tool.spray ?
          point.waveStrokes.concat(this.waveStroke) : [this.waveStroke];
    } else if (last && app.utils.distance(point.options.x - last.options.x,
                                          point.options.y - last.options.y) <
        tool.patternSpacing) {
      // Dots and triangles of one stroke are kept apart, so they form a line rather than a blob.
      continue;
    }
    point.pattern = tool.spray;
    if (tool.patternType === 'triangle') {
      point.triangleRotation = Math.random() * 2 * Math.PI;
    }
    this.lastPatternPoint = point;
    hasSprayed = true;
  }

  return hasSprayed;
};

/**
 * Finds the drawn point closest to a position on the canvas.
 * @param {number} x canvas x coordinate
 * @param {number} y canvas y coordinate
 * @param {number} maxDist how far away, in canvas pixels, the point may be
 * @param {number} scale current scale factor
 * @return {app.Point} the closest point, or null if none is within maxDist
 * @private
 */
app.Cloth.prototype.closestPoint_ = function(x, y, maxDist, scale) {
  let closest = null;
  let closestDist = maxDist;

  for (const point of this.points) {
    if (!point.draw) {
      continue;
    }

    const dist = app.utils.distance(point.options.x * scale - x, point.options.y * scale - y);
    if (dist < closestDist) {
      closestDist = dist;
      closest = point;
    }
  }

  return closest;
};

/**
 * Returns the initial cloth points (aka, where Santa has hair). This method
 * is idempotent and does not have effect on this object.
 *
 * @return {!Array.<!app.Point>}
 */
app.Cloth.prototype.drawInitialCloth = function() {
  var CANVAS_WIDTH = app.Constants.CANVAS_WIDTH;
  var CLOTH_WIDTH = app.Constants.CLOTH_WIDTH;
  var CLOTH_HEIGHT = app.Constants.CLOTH_HEIGHT;
  var SPACING = app.Constants.SPACING;
  var START_Y = app.Constants.START_Y;

  var points = [];
  var startX = CANVAS_WIDTH / 2 - CLOTH_WIDTH * SPACING / 2;
  var pointFactory = function(options) {
    return new app.Point(this.game_, options);
  }.bind(this);

  for (var y = 0; y <= CLOTH_HEIGHT; y++) {
    for (var x = 0; x <= CLOTH_WIDTH; x++) {
      var constraints = [];

      if (x > 0) {
        constraints.push(points.length - 1);
      }

      if (y > 0) {
        constraints.push(x + (y - 1) * (CLOTH_WIDTH + 1));
      }

      var pointX = startX + x * SPACING;
      var pointY = START_Y + y * SPACING;
      var pinned = pointY < 5 ||
          app.utils.distance(pointX - CANVAS_WIDTH / 2, pointY - START_Y - 30) <
          (CLOTH_WIDTH + 2) * SPACING / 2;
      var radius = CLOTH_WIDTH / 2;
      var draw = y > CLOTH_HEIGHT - radius ?
          ((x - radius) * (x - radius) + (y - (CLOTH_HEIGHT - radius)) *
              (y - (CLOTH_HEIGHT - radius))) <
              radius * radius :
          true;

      var point = pointFactory({
        x: pointX,
        y: pointY,
        pinned: pinned,
        constraints: constraints,
        draw: draw
      });

      points.push(point);
    }
  }

  function drawSideburn(x, y) {
    var point = pointFactory({
      x: startX + x * SPACING,
      y: START_Y - y * SPACING,
      pinned: true
    });

    points.push(point);
  }

  // sideburns
  for (var y = 1; y < 5; y++) {
    for (var x = 0; x < 2; x++) {
      drawSideburn(x, y);
      drawSideburn(x + CLOTH_WIDTH - 1, y);
    }
  }

  function drawHair(x, y) {
    var point = pointFactory({
      x: startX + 60 + x * SPACING,
      y: START_Y - 165 - y * SPACING,
      pinned: true
    });

    points.push(point);
  }

  // hair
  for (var x = 3; x < 11; x++) {
    drawHair(x, 3);
  }

  for (var x = 3; x < 12; x++) {
    drawHair(x, 2);
  }

  for (var x = 4; x < 12; x++) {
    drawHair(x, 1);
  }

  for (var x = 5; x < 11; x++) {
    drawHair(x, 0);
  }

  return points;
};

/**
 * Draws a single unit of Santa's hair based on the current scaleFactor.
 * @return {!HTMLCanvasElement} containing Santa's hair
 * @private
 */
app.Cloth.prototype.drawHairShape_ = function() {
  var ctx = this.hairCanvas.getContext('2d');
  var scale = this.game_.mouse.scaleFactor;

  this.hairCanvas.width = 53 * scale;
  this.hairCanvas.height = 52 * scale;

  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(47, 30);
  ctx.bezierCurveTo(46, 28, 49, 25, 49, 23);
  ctx.bezierCurveTo(48, 20, 47, 18, 46, 15);
  ctx.bezierCurveTo(44, 15, 46, 18, 40, 19);
  ctx.bezierCurveTo(41, 12, 34, 7, 34, 0);
  ctx.bezierCurveTo(31, 5, 30, 11, 31, 17);
  ctx.bezierCurveTo(28, 13, 23, 10, 22, 4);
  ctx.bezierCurveTo(19, 9, 19, 13, 18, 18);
  ctx.bezierCurveTo(13, 14, 6, 14, 0, 17);
  ctx.bezierCurveTo(4, 18, 9, 19, 11, 23);
  ctx.bezierCurveTo(9, 21, 2, 21, 0, 22);
  ctx.bezierCurveTo(9, 26, 10, 38, 17, 43);
  ctx.bezierCurveTo(17, 44, 12, 48, 11, 46);
  ctx.bezierCurveTo(13, 49, 19, 48, 22, 48);
  ctx.bezierCurveTo(23, 49, 26, 50, 27, 50);
  ctx.bezierCurveTo(32, 52, 28, 44, 33, 52);
  ctx.bezierCurveTo(33, 46, 37, 47, 39, 50);
  ctx.bezierCurveTo(39, 48, 38, 46, 37, 44);
  ctx.bezierCurveTo(42, 44, 46, 41, 49, 38);
  ctx.bezierCurveTo(47, 39, 44, 39, 43, 37);
  ctx.bezierCurveTo(44, 39, 53, 31, 53, 29);
  ctx.bezierCurveTo(51, 31, 49, 31, 47, 30);
  ctx.bezierCurveTo(47, 29, 48, 31, 47, 30);
  ctx.closePath();
  ctx.fill();

  return this.hairCanvas;
};

/**
 * Updates all points of Santa's hair vis-á-vis their physical model.
 */
app.Cloth.prototype.update = function() {
  var i = app.Constants.PHYSICS_ACCURACY;

  while (i--) {
    var p = this.points.length;
    while (p--) {
      this.points[p].resolveConstraints(this.points);
    }
  }

  i = this.points.length;
  while (i--) {
    this.points[i].update(this.mouse);
  }
};

app.Cloth.prototype.draw = function() {
  var scale = this.game_.mouse.scaleFactor;

  this.canvas.width = app.Constants.CANVAS_WIDTH * scale;
  this.canvas.height = app.Constants.CANVAS_HEIGHT * scale;

  var i = this.points.length;
  while (i--) {
    this.points[i].drawHair(this.hairShape, this.ctx, scale);
  }

  this.ctx.globalCompositeOperation = 'source-atop';

  i = this.points.length;
  while (i--) {
    this.points[i].drawSpray(this.ctx, scale);
  }

  const colors = this.patternColors_();
  i = this.points.length;
  while (i--) {
    this.points[i].drawPattern(this.ctx, scale, colors[i]);
  }

  this.drawWaves_(scale, colors);

  this.ctx.globalCompositeOperation = 'source-over';

  i = this.points.length;
  while (i--) {
    this.points[i].drawDecoration(this.ctx, scale);
  }
};

/**
 * Groups the points sprayed with the wave pattern into lines. Points of the same stroke that
 * are next to each other on the hair grid belong to one line. Strokes aren't saved, so a
 * restored beard counts as a single stroke.
 * @return {!Array<{path: !Array<number>, taper: boolean}>} the indexes of the points along each
 *     line, and whether the line ends where it meets other lines of its stroke
 * @private
 */
app.Cloth.prototype.waveChains_ = function() {
  const SPACING = app.Constants.SPACING;
  const points = this.points;
  const wave = this.game_.tools.sprayWave.spray;
  const strokes = new Map();
  const cellOf = (point) => [Math.round(point.options.x / SPACING),
                             Math.round(point.options.y / SPACING)];

  points.forEach((point, index) => {
    if (point.draw && point.pattern === wave) {
      for (const stroke of point.waveStrokes) {
        if (!strokes.has(stroke)) {
          strokes.set(stroke, new Map());
        }
        strokes.get(stroke).set(cellOf(point).join(), index);
      }
    }
  });

  // Lines start at the point their stroke started at, and never at the point that the stroke
  // in progress has reached, or the line would change shape whenever the stroke grows.
  const active = points.indexOf(this.lastPatternPoint);
  const rank = (index) => this.waveStarts.has(index) ? 0 : index === active ? 2 : 1;
  const chains = [];

  // Each stroke is its own set of lines: strokes that touch or cross don't join.
  for (const cells of strokes.values()) {
    const links = new Map();
    for (const index of cells.values()) {
      const [cellX, cellY] = cellOf(points[index]);
      const neighbours = [];

      for (const [stepX, stepY] of [[1, 0], [-1, 0], [0, 1], [0, -1],
                                    [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const other = cells.get([cellX + stepX, cellY + stepY].join());
        // A corner is already joined around its two sides, and hair that was cut off and is
        // falling away is no longer next to its old neighbours.
        if (other === undefined ||
            (stepX && stepY && (cells.has([cellX + stepX, cellY].join()) ||
                                cells.has([cellX, cellY + stepY].join()))) ||
            app.utils.distance(points[index].x - points[other].x,
                               points[index].y - points[other].y) > 3 * SPACING) {
          continue;
        }
        neighbours.push(other);
      }
      links.set(index, neighbours);
    }

    const walked = new Set();
    const walk = (from, to) => {
      const path = [from];
      let previous = from;
      let current = to;

      for (;;) {
        walked.add(previous + '-' + current).add(current + '-' + previous);
        path.push(current);
        if (current === from || links.get(current).length !== 2) {
          break;
        }
        const next = links.get(current).find((index) => index !== previous);
        previous = current;
        current = next;
      }
      chains.push({path: path, taper: current === from || links.get(current).length > 2});
    };

    const ends = Array.from(links.keys()).filter((index) => links.get(index).length !== 2);
    ends.sort((a, b) => rank(a) - rank(b));

    for (const index of ends) {
      if (!links.get(index).length) {
        chains.push({path: [index], taper: false});
      }
      for (const neighbour of links.get(index)) {
        if (!walked.has(index + '-' + neighbour)) {
          walk(index, neighbour);
        }
      }
    }

    // What's left are closed loops.
    for (const [index, neighbours] of links) {
      if (neighbours.length === 2 && !walked.has(index + '-' + neighbours[0])) {
        walk(index, neighbours[0]);
      }
    }
  }

  return chains;
};

/**
 * Picks the colour of the pattern on each point: white on coloured hair, as the colours are
 * too strong for anything else to show on them, and the pattern's own colour on white hair.
 * @return {!Array<string|undefined>} the CSS colour for each point that has a pattern
 * @private
 */
app.Cloth.prototype.patternColors_ = function() {
  const tools = this.game_.tools;
  const patternTools = [tools.sprayWhiteDots, tools.sprayWave, tools.sprayTriangle];
  const coloured = this.points.filter((point) => point.draw && point.spray);

  return this.points.map((point) => {
    if (!point.draw || !point.pattern) {
      return undefined;
    }
    // Hair right next to coloured hair looks coloured too, as the colour spreads out.
    const onColour = coloured.some((other) =>
        app.utils.distance(other.options.x - point.options.x,
                           other.options.y - point.options.y) <= app.Constants.SPACING);
    return onColour ? '#ffffff' :
        patternTools.find((tool) => tool.spray === point.pattern).patternColor;
  });
};

/**
 * Draws the wave pattern: one continuous wavy line along each line of sprayed points.
 * @param {number} scale current scale factor
 * @param {!Array<string|undefined>} pointColors the colour of the pattern on each point
 * @private
 */
app.Cloth.prototype.drawWaves_ = function(scale, pointColors) {
  const WAVELENGTH = 30;
  const AMPLITUDE = 7;
  const TAPER = 10;
  const STEP = 2;
  const ctx = this.ctx;

  ctx.lineWidth = 5 * scale;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const chain of this.waveChains_()) {
    let line = chain.path.map((index) => ({x: this.points[index].x, y: this.points[index].y}));
    let colors = chain.path.map((index) => pointColors[index]);

    if (line.length === 1) {
      // a single point, from a click without a drag, gets one short wave
      line = [{x: line[0].x - WAVELENGTH, y: line[0].y},
              {x: line[0].x + WAVELENGTH, y: line[0].y}];
      colors = [colors[0], colors[0]];
    }

    // The hair is on a grid, so round off the steps of a diagonal line.
    for (let pass = 0; pass < 2; pass++) {
      line = line.map((vertex, i) => (i === 0 || i === line.length - 1) ? vertex : {
        x: (line[i - 1].x + 2 * vertex.x + line[i + 1].x) / 4,
        y: (line[i - 1].y + 2 * vertex.y + line[i + 1].y) / 4
      });
    }

    const lengths = line.slice(1).map(
        (vertex, i) => app.utils.distance(vertex.x - line[i].x, vertex.y - line[i].y));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let segment = 0;
    let segmentStart = 0;
    let color = null;

    for (let travelled = 0; ; travelled = Math.min(travelled + STEP, total)) {
      while (segment < lengths.length - 1 && travelled > segmentStart + lengths[segment]) {
        segmentStart += lengths[segment++];
      }

      const from = line[segment];
      const to = line[segment + 1];
      const length = Math.max(lengths[segment], 1e-6);
      const along = (travelled - segmentStart) / length;
      // The wave swings sideways from the line. It flattens out where the line meets other
      // lines of its stroke, so that they all join up in one place.
      const swing = AMPLITUDE * Math.sin(2 * Math.PI * travelled / WAVELENGTH) *
          (chain.taper ? Math.min(1, (total - travelled) / TAPER) : 1);
      const x = from.x + (to.x - from.x) * along - (to.y - from.y) / length * swing;
      const y = from.y + (to.y - from.y) * along + (to.x - from.x) / length * swing;

      // each stretch of the line has the colour of the point it's nearest to
      const nextColor = colors[along < 0.5 ? segment : segment + 1];

      if (color) {
        ctx.lineTo(x * scale, y * scale);
      }
      if (nextColor !== color) {
        if (color) {
          ctx.stroke();
        }
        color = nextColor;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x * scale, y * scale);
      }
      if (travelled >= total) {
        break;
      }
    }
    ctx.stroke();
  }
};

/**
 * Adds hair at the current point.
 * @private
 */
app.Cloth.prototype.addHair_ = function() {
  if (!this.game_.tools.hairgrow.isSelected) {
    return;
  }

  var scale = this.game_.mouse.scaleFactor;
  var i = this.points.length;
  var hasChanged = false;

  while (i--) {
    var differenceX = this.points[i].options.x * scale - this.mouse.x;
    var differenceY = this.points[i].options.y * scale - this.mouse.y;
    var dist = app.utils.distance(differenceX, differenceY);

    if (dist < app.Constants.ADD_DISTANCE) {
      this.points[i] = this.points[i].reset();
      hasChanged = true;
    }
  }

  if (hasChanged) {
    this.game_.interactionDone();
  }
};

/**
 * Serialize the current state of the beard. Custom colours are numbered as they are in
 * app.Tools.customColors, which has to be saved along with the beard.
 * @return {string} encoded
 */
app.Cloth.prototype.save = function() {
  var tools = this.game_.tools;
  // Only the custom colours on the beard are saved, so that the states stay small.
  var sprays = tools.sprays.concat(tools.usedCustomSprays());
  var patterns = tools.patterns;
  var decorations = tools.decorations;
  var numDecor = decorations.length + 1;
  var numSpray = sprays.length + 1;

  // Colours come first so that a plain or just coloured point, by far the most common, gets a
  // small state that encodes as a single letter.
  return app.encoding.encode(this.points.map(function(point) {
    var state = 0;

    if (point.draw && point.constrain) {  // don't save currently falling hair
      state += 1;
    }

    if (point.draw && point.spray) {
      state += sprays.indexOf(point.spray) + 1;
    }

    if (point.draw && point.decoration) {
      state += (decorations.indexOf(point.decoration) + 1) * numSpray;
    }

    if (point.draw && point.pattern) {
      state += (patterns.indexOf(point.pattern) + 1) * numSpray * numDecor;
    }

    return state;
  }));
};


/**
 * Replace the current beard with a saved state.
 * @param {string} encoded string representing beard state.
 * @param {number} numCustom how many custom colours it was saved with. They must have been
 *     loaded already, see app.Tools.setCustomColors.
 */
app.Cloth.prototype.restore = function(encoded, numCustom) {
  var sprays = this.game_.tools.allSprays();
  var patterns = this.game_.tools.patterns;
  var decorations = this.game_.tools.decorations;
  var numDecor = decorations.length + 1;
  // How a state splits into colour, decoration and pattern depends on the number of colours.
  var numSpray = this.game_.tools.sprays.length + numCustom + 1;

  var beardPoints = this.drawInitialCloth();
  var data = app.encoding.decode(encoded, beardPoints.length);

  for (var i = 0; i < beardPoints.length; i++) {
    beardPoints[i].draw = beardPoints[i].constrain = data[i] > 0;

    var val = data[i] - 1;
    if (val >= 0) {
      var spray = val % numSpray;
      val = Math.floor(val / numSpray);
      var decoration = val % numDecor;
      var pattern = Math.floor(val / numDecor);

      beardPoints[i].decoration = decoration > 0 ? decorations[decoration - 1] : undefined;
      beardPoints[i].spray = spray > 0 ? sprays[spray - 1] : undefined;
      beardPoints[i].pattern = pattern > 0 ? patterns[pattern - 1] : undefined;
    }
  }

  this.points = beardPoints;
  this.waveStarts.clear();
  this.game_.tools.updateCustomSpraySoldOut(false);
};
