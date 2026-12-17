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

goog.provide('SB.Object.Reindeer');

goog.require('SB.Object.Renderable');

/**
 * Represents Reindeer in the game.
 * @param {Constants.PosType} position The global position of the object.
 * @constructor
 * @struct
 * @extends SB.Object.Renderable
 */
SB.Object.Reindeer = function(position) {
  SB.Object.Renderable.call(this);
  this.position = position;

  /**
   * Reindeer's maximum velocity.
   * @type {number}
   * @const
   */
  this.MAX_VELOCITY = 15;

  /**
   * Reindeer's maximum deviation from true north, in radians.
   * @type {number}
   * @const
   */
  this.MAX_ANGLE = 0.35;

  /**
   * The sprite for rendering Reindeer
   * @type {!HTMLImageElement}
   * @const
   */
  this.IMAGE = SB.Assets.get("reindeer");

  /**
   * Reindeer's velocity.
   * @type {number}
   */
  this.velocity = 0;

};

SB.Object.Reindeer.prototype = Object.create(SB.Object.Renderable.prototype);

/**
 * Lower speed on hit.
 */
SB.Object.Reindeer.prototype.hit = function() {
  this.velocity = this.MAX_VELOCITY / 3;
};

/**
 * Clamps a value internally, e.g. rotation / velocity
 * @param {number} value The starting value.
 * @param {number} max The maximum value.
 * @param {number} min The minimum value.
 * @return {number} The value clamped to max and min.
 * @private
 */
SB.Object.Reindeer.prototype.limit_ = function(value, max, min) {
  return Math.min(max, Math.max(min, value));
};

/**
 * Updates Reindeer's target rotation.
 * @param {number} value The rotation delta, in radians.
 */
SB.Object.Reindeer.prototype.turn = function(value) {
  var amount = value -
      (value * 0.3 * (this.targetVelocity / this.MAX_VELOCITY));

  this.targetRotation += amount;
};

/**
 * Causes Reindeer to accelerate.
 * @param {number} value The velocity delta.
 */
SB.Object.Reindeer.prototype.accelerate = function(value) {
  this.targetVelocity += value;
};

/**
 * Causes Reindeer to decelerate.
 * @param {number} value The velocity delta.
 */
SB.Object.Reindeer.prototype.decelerate = function(value) {
  this.targetVelocity -= value;
};

/**
 * Updates Reindeer's velocity, rotation and position.
 */
SB.Object.Reindeer.prototype.update = function() {
  this.targetVelocity = this.limit_(this.targetVelocity,
      this.MAX_VELOCITY, 0);
  this.targetRotation = this.limit_(this.targetRotation,
      this.MAX_ANGLE, -this.MAX_ANGLE);

  var velocityMultiplier = this.velocity > this.targetVelocity ||
      this.velocity < this.MAX_VELOCITY / 3 ? 0.2 : 0.01;
  this.velocity += (this.targetVelocity - this.velocity) * velocityMultiplier;
  this.rotation += (this.targetRotation - this.rotation) * 0.2;

  this.position.x += Math.sin(this.rotation) * (this.velocity);
  this.position.y -= Math.cos(this.rotation) * (this.velocity);

  var newX = this.limit_(this.position.x, window.worldWidth - 20, 20);
  if (newX != this.position.x) {
    this.targetRotation = 0;
  }

  this.position.x = newX;

  window.santaApp.fire('sound-trigger', {
    name: 'rc_sled_speed',
    args: [(this.targetVelocity / this.MAX_VELOCITY)]
  });
};

/**
 * Draws Reindeer to the canvas context.
 * @param {!CanvasRenderingContext2D} ctx
 */
SB.Object.Reindeer.prototype.render = function(ctx) {
  ctx.fillStyle = "#FF0000";
  ctx.save();
  ctx.translate(-15, -20);
  ctx.drawImage(this.IMAGE, 0, 0);
  ctx.restore();
};
