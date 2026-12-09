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

goog.provide('app.Tools');
goog.require('app.shared.utils');
goog.require('app.utils');

const inherits = function(c, p) {
  c.prototype = Object.create(p.prototype);
  c.prototype.constructor = c;
  Object.setPrototypeOf(c, p);
};

/**
 * Base tool item
 * @constructor
 * @param {!jQuery} $elem toolbox elem
 * @param {string} name The name of the tool.
 * Element should have class Tool-name.
 * @param {{x: number, y: number}} mouseOffset Tool offset relative to the mouse
 */
app.Tool = function($elem, name, mouseOffset) {
  this.elem = $elem;
  this.el = this.elem.find('.Tool-' + name);
  this.container = this.el.closest('.Tool-container');
  this.isSelected = false;
  this.mouseOffset = mouseOffset || {x: 0, y: 0};
  this.animationEl = null;
  this.animateInfinitely = false;
  this.animationPlayer = null;
  this.isAnimating = false;

  this.initAnimation_();
};


/**
 * Select this tool from the toolbox
 * @param {!app.Mouse.CoordsType} mouseCoords at selection time
 */
app.Tool.prototype.select = function(mouseCoords) {
  this.isSelected = true;

  // Attach to the main board so the floating tool remains visible across any active tab
  this.elem.append(this.el);
  this.el.addClass('Tool--selected');
  this.width = this.el.width();

  if (app.shared.utils.touchEnabled) {
    this.elem.css({ 'background-size': 0 }); // Hide tool on touch devices
  } else {
    this.elem.css({ cursor: 'none' });
  }

  this.move(mouseCoords);
  window.santaApp.fire('sound-trigger', 'selfie_click');
};


/**
 * Deselect this tool
 */
app.Tool.prototype.deselect = function() {
  this.isSelected = false;

  this.el.removeClass('Tool--selected Tool--left Tool--right Tool-hairdryer--center');
  this.el.css({
    top: '',
    left: ''
  });
  // Restore element into its original wardrobe container slot
  this.container.append(this.el);
  this.elem.css({
    cursor: ''
  });
};


/**
 * @private
 * @return {boolean} whether this tool orients both left and right
 */
app.Tool.prototype.isLeftRightTool_ = function() {
  return false;
};


/**
 * Move the tool to the specified mouse position
 * @param {!app.Mouse.CoordsType} mouseCoords transformed coords
 */
app.Tool.prototype.move = function(mouseCoords) {
  var offsetX = this.mouseOffset.x;

  if (mouseCoords.relX > 0 && this.isLeftRightTool_()) {
    offsetX = this.width - this.mouseOffset.x;
  }

  this.el.css({
    left: mouseCoords.x - (offsetX * mouseCoords.scale),
    top: mouseCoords.y - (this.mouseOffset.y * mouseCoords.scale) + window.santaApp.headerSize,
  });

  var shouldAnimate = this.shouldAnimate_(mouseCoords);
  if (shouldAnimate === this.isAnimating) {
    return;
  }
  this.isAnimating = shouldAnimate;
  if (this.isAnimating) {
    this.animationEl.show();

    this.animationPlayer.currentTime = 0;
    this.animationPlayer.play();
  } else {
    if (this.animateInfinitely) {
      this.animationEl.hide();
      this.animationPlayer.pause();
    }
  }
};


/**
 * Initializes the optional animation for when the tool is used.
 * @private
 */
app.Tool.prototype.initAnimation_ = function() {
  if (this.el.find('.Tool-animation').length) {
    this.animationEl = this.el.find('.Tool-animation');
  }

  var animation = this.createAnimation_();
  if (!animation) {
    return;
  }

  this.animateInfinitely = animation.timing.iterations === Infinity;
  this.animationPlayer = document.timeline.play(animation);
  this.animationPlayer.pause();
};


/**
 * Should be subclassed to create a web Animation instance for the tool effect.
 * @return {AnimationEffectReadOnly}
 * @private
 */
app.Tool.prototype.createAnimation_ = function() {
  return null;
};


/**
 * Evaluate if the tool should play its animation. Should be overwritten if
 * relevant.
 * @param {!app.Mouse.CoordsType} mouseCoords transformed coords
 * @return {boolean}
 * @private
 */
app.Tool.prototype.shouldAnimate_ = function(mouseCoords) {
  if (this.animationPlayer) {
    return mouseCoords.down && mouseCoords.x > app.Constants.NEAR_SANTA_DIM;
  }
  return false;
};



/**
 * Clipper tool.
 * @param {!jQuery} $elem toolbox elem
 * @param {!app.Cloth} cloth of Santa's hair
 * @constructor
 * @extends {app.Tool}
 */
app.Clipper = function($elem, cloth) {
  app.Tool.call(this, $elem, 'clipper', {x: 40, y: 0});
  this.cloth_ = cloth;
};
inherits(app.Clipper, app.Tool);


/**
 * Creates a web animation for using the clippers.
 * @return {AnimationEffectReadOnly}
 * @private
 */
app.Clipper.prototype.createAnimation_ = function() {
  return new KeyframeEffect(this.animationEl[0], [
    {backgroundPosition: '0 0px'},
    {backgroundPosition: '0 -2100px'}
  ], {duration: 460, easing: 'steps(14, end)', iterations: Infinity});
};


/**
 * Evaluate whether the Clipper should play its animation.
 * @param {!app.Mouse.CoordsType} mouseCoords transformed coords
 * @return {boolean}
 * @private
 */
app.Clipper.prototype.shouldAnimate_ = function(mouseCoords) {
  return mouseCoords.down && mouseCoords.x > app.Constants.NEAR_SANTA_DIM && this.cloth_.nearBeard;
};

/**
 */
app.Clipper.prototype.select = function(mouseCoords) {
  app.Tool.prototype.select.call(this, mouseCoords);
  window.santaApp.fire('sound-trigger', 'selfie_concerned');
};

/**
 */
app.Clipper.prototype.deselect = function() {
  app.Tool.prototype.deselect.call(this);
  window.santaApp.fire('sound-trigger', 'selfie_happy');
};

/**
 * Hairgrow tool.
 * @param {!jQuery} $elem toolbox elem
 * @constructor
 * @extends {app.Tool}
 */
app.Hairgrow = function($elem) {
  app.Tool.call(this, $elem, 'hairgrow', {x: 110, y: 25});
};
inherits(app.Hairgrow, app.Tool);


/**
 * Creates a web animation for using the hairgrower.
 * @return {AnimationEffectReadOnly}
 * @private
 */
app.Hairgrow.prototype.createAnimation_ = function() {
  return new KeyframeEffect(this.animationEl[0], [
    {backgroundPosition: '0 350px'},
    {backgroundPosition: '0 -2450px'}
  ], {duration: 230, easing: 'steps(8, end)'});
};

/**
 */
app.Hairgrow.prototype.isLeftRightTool_ = function() {
  return true;
};

/**
 * Hairclean tool.
 * @param {!jQuery} $elem toolbox elem
 * @constructor
 * @extends {app.Tool}
 */
app.Hairclean = function($elem) {
  app.Tool.call(this, $elem, 'hairclean', {x: 120, y: 10});
};
inherits(app.Hairclean, app.Tool);


/**
 * Creates a web animation for using the haircleaner.
 * @return {AnimationEffectReadOnly}
 * @private
 */
app.Hairclean.prototype.createAnimation_ = function() {
  return new KeyframeEffect(this.animationEl[0], [
    {backgroundPosition: '0 0px'},
    {backgroundPosition: '0 -2100px'}
  ], {duration: 460, easing: 'steps(14, end)', iterations: Infinity});
};

/**
 */
app.Hairclean.prototype.isLeftRightTool_ = function() {
  return true;
};


/**
 * Coloured spray tool
 * @constructor
 * @extends {app.Tool}
 * @param {!jQuery} $elem toolbox elem
 * @param {string} name The name of the color.
 */
app.Spray = function($elem, name) {
  app.Tool.call(this, $elem, 'spray--' + name, {x: 47, y: 0});

  // This is a hidden image on the page that's used by the canvas
  this.spray = this.elem.find('#spray--' + name)[0];
};
app.Spray.prototype = Object.create(app.Tool.prototype);



/**
 * Decorations that stick on the beard
 * @constructor
 * @extends {app.Tool}
 * @param {!jQuery} $elem toolbox elem
 * @param {string} name The name of the decoration
 * @param {{x: number, y: number}} offset Tool offset relative to the mouse
 * @param {!Image} decoration image.
 */
app.Decoration = function($elem, name, offset, decoration) {
  app.Tool.call(this, $elem, 'decoration--' + name, offset);

  this.decoration = decoration;
};
app.Decoration.prototype = Object.create(app.Tool.prototype);


/**
 * @param {!app.Mouse.CoordsType} mouseCoords at selection time
 * @override
 */
app.Decoration.prototype.select = function(mouseCoords) {
  app.Tool.prototype.select.call(this, mouseCoords);
  // The cursor shows the decoration at the size it will have on the beard. It is centred on the
  // pointer, so scaling about its centre keeps it in place.
  this.el.css('transform', 'scale(' + app.Constants.DECORATION_SCALE + ')');
};


/**
 * @override
 */
app.Decoration.prototype.deselect = function() {
  app.Tool.prototype.deselect.call(this);
  this.el.css('transform', '');
};



/**
 * The toolbox
 * @param {!app.Game} game
 * @param {!jQuery} $elem
 * @constructor
 */
app.Tools = function(game, $elem) {
  this.game_ = game;

  this.elem = $elem.find('.Tools');
  this.clipper = new app.Clipper($elem, game.cloth);
  this.hairdryer = new app.Tool($elem, 'hairdryer', {x: 100, y: 0});
  this.hairgrow = new app.Hairgrow($elem);
  this.hairclean = new app.Hairclean($elem);

  this.sprayRed = new app.Spray($elem, 'red');
  this.sprayOrange = new app.Spray($elem, 'orange');
  this.sprayYellow = new app.Spray($elem, 'yellow');
  this.sprayGreen = new app.Spray($elem, 'green');
  this.sprayCyan = new app.Spray($elem, 'cyan');
  this.sprayPurple = new app.Spray($elem, 'purple');
  this.sprayPink = new app.Spray($elem, 'pink');
  this.sprayBlue = new app.Spray($elem, 'blue');
  this.sprayWhiteDots = new app.Spray($elem, 'whitedots');
  this.sprayWhiteDots.isPattern = true;
  this.sprayWhiteDots.patternType = 'dots';
  // The colour of the pattern on white hair: the primary blue, red and green of the Santa
  // Tracker palette. On coloured hair patterns are white, see app.Cloth.
  this.sprayWhiteDots.patternColor = '#3399ff';
  // Distance between the patterns sprayed in one stroke. It's a multiple of
  // app.Constants.SPACING, as patterns sit on the hair grid. The wave has none: it's one line.
  this.sprayWhiteDots.patternSpacing = 40;

  this.sprayWave = new app.Spray($elem, 'wave');
  this.sprayWave.isPattern = true;
  this.sprayWave.patternType = 'wave';
  this.sprayWave.patternColor = '#ff3333';

  this.sprayTriangle = new app.Spray($elem, 'triangle');
  this.sprayTriangle.isPattern = true;
  this.sprayTriangle.patternType = 'triangle';
  this.sprayTriangle.patternColor = '#32a658';
  this.sprayTriangle.patternSpacing = 80;

  this.decorationCandycane = new app.Decoration($elem, 'candycane', {x: 34, y: 69}, $elem.find('#candycane')[0]);
  this.decorationGingerbread = new app.Decoration($elem, 'gingerbread', {x: 50, y: 50}, $elem.find('#gingerbread')[0]);
  this.decorationStar = new app.Decoration($elem, 'star', {x: 55, y: 55}, $elem.find('#star')[0]);
  this.decorationTeddybear = new app.Decoration($elem, 'teddybear', {x: 48, y: 57}, $elem.find('#teddybear')[0]);
  this.decorationSnowman = new app.Decoration($elem, 'snowman', {x: 42, y: 69}, $elem.find('#snowman')[0]);
  this.decorationBauble = new app.Decoration($elem, 'bauble', {x: 38, y: 50}, $elem.find('#bauble')[0]);
  this.decorationBow = new app.Decoration($elem, 'bow', {x: 64, y: 47}, $elem.find('#bow')[0]);
  this.decorationHolly = new app.Decoration($elem, 'holly', {x: 60, y: 69}, $elem.find('#holly')[0]);
  this.decorationLightbulb = new app.Decoration($elem, 'lightbulb', {x: 36, y: 57}, $elem.find('#lightbulb')[0]);
  this.decorationSnowflake = new app.Decoration($elem, 'snowflake', {x: 50, y: 55}, $elem.find('#snowflake')[0]);
  this.decorationGift = new app.Decoration($elem, 'gift', {x: 45, y: 55}, $elem.find('#gift')[0]);
  this.decorationBell = new app.Decoration($elem, 'bell', {x: 50, y: 55}, $elem.find('#bell')[0]);
  this.decorationTree = new app.Decoration($elem, 'tree', {x: 47, y: 58}, $elem.find('#tree')[0]);
  this.decorationWreath = new app.Decoration($elem, 'wreath', {x: 52, y: 62}, $elem.find('#wreath')[0]);

  this.tools = [
    this.clipper,
    this.hairdryer,
    this.hairgrow,
    this.hairclean,

    this.sprayRed,
    this.sprayOrange,
    this.sprayYellow,
    this.sprayGreen,
    this.sprayCyan,
    this.sprayPurple,
    this.sprayPink,
    this.sprayBlue,
    this.sprayWhiteDots,
    this.sprayWave,
    this.sprayTriangle,

    this.decorationCandycane,
    this.decorationGingerbread,
    this.decorationStar,
    this.decorationTeddybear,
    this.decorationSnowman,
    this.decorationBauble,
    this.decorationBow,
    this.decorationHolly,
    this.decorationLightbulb,
    this.decorationSnowflake,
    this.decorationGift,
    this.decorationBell,
    this.decorationTree,
    this.decorationWreath
  ];

  this.sprays = [
    this.sprayRed.spray,
    this.sprayOrange.spray,
    this.sprayYellow.spray,
    this.sprayGreen.spray,
    this.sprayCyan.spray,
    this.sprayPurple.spray,
    this.sprayPink.spray,
    this.sprayBlue.spray
  ];

  this.patterns = [
    this.sprayWhiteDots.spray,
    this.sprayWave.spray,
    this.sprayTriangle.spray
  ];

  this.decorations = [
    this.decorationCandycane.decoration,
    this.decorationGingerbread.decoration,
    this.decorationStar.decoration,
    this.decorationTeddybear.decoration,
    this.decorationSnowman.decoration,
    this.decorationBauble.decoration,
    this.decorationBow.decoration,
    this.decorationHolly.decoration,
    this.decorationLightbulb.decoration,
    this.decorationSnowflake.decoration,
    this.decorationGift.decoration,
    this.decorationBell.decoration,
    this.decorationTree.decoration,
    this.decorationWreath.decoration
  ];

  $elem.find('.Tools-tabs').on('click touchend', '.Tools-tab', (e) => {
    this.switchTab(String($(e.currentTarget).data('tab')));
  });
};


/**
 * Switch active wardrobe tab and page.
 * @param {string} tabName
 */
app.Tools.prototype.switchTab = function(tabName) {
  this.elem.find('.Tools-tab').removeClass('is-active');
  this.elem.find('.Tools-tab--' + tabName).addClass('is-active');

  this.elem.find('.Tools-page').removeClass('is-active');
  this.elem.find('.Tools-page--' + tabName).addClass('is-active');
};


/**
 */
app.Tools.prototype.start = function() {
  this.selectTool_ = this.selectTool_.bind(this);
  this.elem.on('click touchend', this.selectTool_);

  var hairdryerFaceInward = function(mouse, mouseCoords) {
    if (!this.isSelected) {
      return;
    }

    if (Math.abs(mouseCoords.relX) <= 0.3) {
      this.el.addClass('Tool-hairdryer--center');
    } else {
      this.el.removeClass('Tool-hairdryer--center');
    }

    if(mouseCoords.relX < -0.3) {
      this.el.addClass('Tool--left');
    } else {
      this.el.removeClass('Tool--left');
    }

    if (mouseCoords.relX > 0.3) {
      this.el.addClass('Tool--right');
    } else {
      this.el.removeClass('Tool--right');
    }
  };

  var faceInward = function(mouse, mouseCoords) {
    if (!this.isSelected) {
      return;
    }

    if (mouseCoords.relX > 0) {
      this.el.addClass('Tool--right');
      this.el.removeClass('Tool--left');
    } else {
      this.el.addClass('Tool--left');
      this.el.removeClass('Tool--right');
    }
  };

  var mouse = this.game_.mouse;
  mouse.subscribe(hairdryerFaceInward, this.hairdryer);
  mouse.subscribe(faceInward, this.hairclean);
  mouse.subscribe(faceInward, this.hairgrow);
};


/**
 * @param {!app.Mouse} mouse
 * @param {app.Mouse.CoordsType} mouseCoords transformed coords
 */
app.Tools.prototype.mouseChanged = function(mouse, mouseCoords) {
  if (this.selectedTool) {
    this.selectedTool.move(mouseCoords);
  }

  if (this.hairdryer.isSelected && mouseCoords.down && mouseCoords.x > app.Constants.NEAR_SANTA_DIM) {
    app.utils.triggerStart('selfie_dryer');
  } else if (!mouseCoords.down) {
    app.utils.triggerStop('selfie_dryer');
  }

  if (this.clipper.isSelected && mouseCoords.down && mouseCoords.x > app.Constants.NEAR_SANTA_DIM) {
    app.utils.triggerStart('selfie_shave');
  } else if (!mouseCoords.down) {
    app.utils.triggerStop('selfie_shave');
  }

  if (this.hairgrow.isSelected && mouseCoords.down && mouseCoords.x > app.Constants.NEAR_SANTA_DIM) {
    app.utils.triggerOnce('selfie_spray_small');
  } else if (!mouseCoords.down) {
    app.utils.triggerReset('selfie_spray_small');
  }

  if (this.hairclean.isSelected && mouseCoords.down && mouseCoords.x > app.Constants.NEAR_SANTA_DIM) {
    app.utils.triggerOnce('selfie_spray_big');
  } else if (!mouseCoords.down) {
    app.utils.triggerReset('selfie_spray_big');
  }
};


/**
 * Deselect all tools.
 */
app.Tools.prototype.deselect = function() {
  if (this.selectedTool) {
    this.selectedTool.deselect();
  }
  this.selectedTool = null;
};


/**
 * Handle clicks on the toolbox to select a tool
 * @param {!Event} e DOM click event
 * @private
 */
app.Tools.prototype.selectTool_ = function(e) {
  var previousTool = this.selectedTool;

  this.selectedTool = this.tools.filter(function(tool) {
    if ($(e.target).closest(tool.container).length && !tool.isSelected) {
      return tool;
    }
  })[0];

  if (this.selectedTool) {
    var coords = this.game_.mouse.coordinates();
    this.selectedTool.select(coords);
  }

  if (previousTool) {
    previousTool.deselect();
  }
};
