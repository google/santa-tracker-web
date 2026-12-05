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

goog.provide('app.encoding');


/**
 * Run length encoding of beard point states, using only letters and digits so the result stays
 * short in a URL. Each run is written as its length followed by the state. The state is written
 * in base 26, as lowercase letters with the last one in uppercase, which is how the end of a
 * state is told from the next one: one letter for a state below 26, and as many as it takes
 * for any other.
 */
app.encoding = {

  /** @const {string} */
  LETTERS: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',

  /**
   * @param {!Array<number>} states one state per beard point
   * @return {string}
   */
  encode: function(states) {
    var encoded = '';
    var counter = 1;

    for (var i = 0; i < states.length; i++) {
      if (states[i] === states[i + 1]) {
        counter++;
      } else {
        encoded += counter + app.encoding.stateToLetters_(states[i]);
        counter = 1;
      }
    }

    return encoded;
  },

  /**
   * @param {string} encoded
   * @param {number} maxStates stop after this many states, however long the runs claim to be
   * @return {!Array<number>}
   */
  decode: function(encoded, maxStates) {
    var letters = app.encoding.LETTERS;
    // No beard needs more than a few letters per state. More could not be read as a number.
    var runMatcher = /([0-9]+)([a-z]{0,5}[A-Z])/g;
    var states = [];
    var run;

    while (states.length < maxStates && (run = runMatcher.exec(encoded))) {
      var state = run[2].toUpperCase().split('').reduce(function(value, letter) {
        return value * 26 + letters.indexOf(letter);
      }, 0);

      for (var counter = Number(run[1]); counter > 0 && states.length < maxStates; counter--) {
        states.push(state);
      }
    }

    return states;
  },

  /**
   * @param {number} state
   * @return {string}
   * @private
   */
  stateToLetters_: function(state) {
    var letters = app.encoding.LETTERS;
    var written = letters[state % 26];

    for (var rest = Math.floor(state / 26); rest > 0; rest = Math.floor(rest / 26)) {
      written = letters[rest % 26].toLowerCase() + written;
    }
    return written;
  }
};
