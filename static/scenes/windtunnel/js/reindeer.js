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

goog.provide('app.Reindeer');

goog.require('app.Animations');
goog.require('app.Constants');

/**
 * Windtunnel Reindeer class.
 *
 * @param {!Element} context DOM element that wraps Reindeer.
 * @constructor
 */
app.Reindeer = function(context) {
  this.context_ = $(context);

  this.light_ = this.context_.find('.reindeer-light');
  this.reindeer_ = this.context_.find('.reindeer');
  this.parachuteContainer_ = this.context_.find('.parachute-wrap');
  this.parachuteElem_ = this.parachuteContainer_.find('.parachute');
  this.parachuteShadowElem_ = this.parachuteContainer_.find('.parachute-shadow');

  this.fanState_ = app.Constants.FAN_STATE_LOW;

  this.animations_ = new app.Animations();

  this.parachuteAnimation_ = new SequenceEffect([]);
  this.parachuteShadowAnimation_ = new SequenceEffect([]);
  this.animationPlayer_ = document.timeline.play(this.parachuteAnimation_);

  this.onReindeerClicked_ = this.onReindeerClicked_.bind(this);
};

/**
 * Initializes Reindeer.
 */
app.Reindeer.prototype.init = function() {
  this.addEventListeners_();
  this.updateAnimations_();
};

/**
 * Removes event listeners and other cleanup.
 */
app.Reindeer.prototype.destroy = function() {
  this.removeEventListeners_();
  this.stopAnimations_();
};

/**
 * Update reindeer based on fan speed.
 * @param  {number} state The new state.
 */
app.Reindeer.prototype.onFanStateChanged = function(state) {
  this.fanState_ = state;

  if (state == app.Constants.FAN_STATE_HIGH) {
    this.context_.removeClass(app.Constants.REINDEER_NORMAL_CLASSNAME)
        .addClass(app.Constants.REINDEER_SERIOUS_CLASSNAME);
  } else if (this.context_.hasClass(app.Constants.REINDEER_SERIOUS_CLASSNAME)) {
    this.context_.removeClass(app.Constants.REINDEER_SERIOUS_CLASSNAME)
        .addClass(app.Constants.REINDEER_NORMAL_CLASSNAME);
  }

  this.updateAnimations_();
};

/**
 * Binds event listeners to some elements.
 *
 * @private
 */
app.Reindeer.prototype.addEventListeners_ = function() {
  this.reindeer_.on('click', this.onReindeerClicked_);
};

/**
 * Un-binds event listeners.
 *
 * @private
 */
app.Reindeer.prototype.removeEventListeners_ = function() {
  this.reindeer_.off('click', this.onReindeerClicked_);
};

/**
 * Toggles Reindeer's nose.
 *
 * @private
 */
app.Reindeer.prototype.onReindeerClicked_ = function() {
  this.light_.toggleClass('litup');
};

/**
 * Update animations to reflect the current fan state.
 *
 * @private
 */
app.Reindeer.prototype.updateAnimations_ = function() {
  // Grab the state before animations are killed.
  const parachuteEffect = this.animations_.getParachuteAnimation(
      this.parachuteElem_[0], this.fanState_,
      app.Constants.PARACHUTE_ANIMATION_DURATION_MS);
  const parachuteShadowEffect = this.animations_.getParachuteAnimation(
      this.parachuteShadowElem_[0], this.fanState_,
      app.Constants.PARACHUTE_ANIMATION_DURATION_MS);

  this.stopAnimations_();

  this.animation_ = document.timeline.play(
      new GroupEffect([parachuteEffect, parachuteShadowEffect]));
};

/**
 * Stops parachute animation.
 *
 * @private
 */
app.Reindeer.prototype.stopAnimations_ = function() {
  if (this.animation_) {
    this.animation_.cancel();
  }
};
