/**
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {LitElement, html} from "lit-element";
import styles from './modvil-tracker.css';
import {_static, _msg} from '../../../src/magic.js';
import * as common from '../../../src/core/common.js';
import loadMaps from '../../../src/deps/maps.js';
import mapstyles from '../../../src/deps/mapstyles.json';
import '../../../src/elements/santa-santa.js';
import '../../../src/elements/santa-button.js';
import isAndroid from '../../../src/core/android.js';
import {localStorage} from '../../../src/storage.js';
import './modvil-tracker-feed.js';
import './modvil-tracker-stats.js';
import './modvil-tracker-photos.js';
import './modvil-tracker-mailbox.js';
import {elementMapsOverlay, StopManager, DataManager, northpoleLocation, fetchRoute} from './maputils.js';


common.preload.images(
  _static`img/tracker/marker.png`,
  _static`img/tracker/northpole.png`,
);


const focusTimeoutDelay = 20 * 1000;  // refocus on Santa after this much inactivity

const mutePaths = {
  unmute: 'M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z',
  mute: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
};


// The jitter ratio is stored for the current browser window, so if users reload, they'll see Santa
// "jittered" by the same amount. This lets us randomly skew Santa through the route via Firebase,
// in case Maps is having a bad time.
if (!localStorage['routeJitter']) {
  localStorage['routeJitter'] = (Math.random() * 2) - 1;  // between [-1,+1]
}
const routeJitterRatio = +localStorage['routeJitter'] || 0;


class ModvilTrackerElement extends LitElement {
  static get styles() { return [styles]; }

  static get properties() {
    return {
      _width: {type: Number},
      destinations: {type: Array},
      now: {type: Number},
      _ready: {type: Boolean},
      _focusOnSanta: {type: Boolean},
      _stops: {type: Array},
      _temporaryDestination: {type: Object},
      fullscreen: {type: Boolean, reflect: true},
      muted: {type: Boolean},
      trackerOffset: {type: Number, attribute: 'tracker-offset'},
      // nb. _details isn't here as it changes only based on now/destinations
    };
  }

  constructor() {
    super();

    this.trackerOffset = 0;
    this.routeJitter = 0;  // in seconds

    this._map = null;
    this._dataManager = null;
    this._stopManager = null;
    this._details = null;
    this._closestArrival = 0;

    this._focusOnSanta = true;
    this._focusTimeout = 0;
    this._duringMapChange = false;
    this._duringResize = false;
    this._width = 0;
    this.fullscreen = false;
    this._nativeFullscreen = false;
    this.muted = false;

    this._mapNode = document.createElement('div');
    this._mapNode.classList.add('map');
    this._santaNode = document.createElement('santa-santa');
    this._infoNode = document.createElement('div');  // until replaced later
    this._photosNode = document.createElement('div');  // until replaced later
    this._mailboxNode = null;

    this._preparePromise = this.prepareMaps().then(() => {
      this._ready = true;

      const tilesPromise = new Promise((resolve) => {
        const listener = this._map.addListener('tilesloaded', () => {
          google.maps.event.removeListener(listener);
          resolve();
        });
      });
      const timeoutPromise = new Promise((r) => window.setTimeout(r, 1500));

      return Promise.race([tilesPromise, timeoutPromise]);

    }).catch((err) => {
      console.error('failed to build modvil-tracker', err)
    });
    common.preload.wait(this._preparePromise);

    const updateNow = () => {
      const jitter = routeJitterRatio * this.routeJitter * 1000;  // adjust to ms
      this.now = +new Date() + this.trackerOffset + jitter;
    };
    updateNow();
    window.setInterval(updateNow, 1000);

    this._onWindowResize = this._onWindowResize.bind(this);
    this._onFullscreenChange = this._onFullscreenChange.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  _onWindowResize() {
    this._duringResize = true;

    window.requestAnimationFrame(() => {
      this._duringResize = false;
      this._width = window.innerWidth;
    });
  }

  _onFullscreenChange() {
    const activeEl = document.fullscreenElement || document.webkitFullscreenElement;
    const isNative = activeEl === this;
    this._nativeFullscreen = isNative;
    this.fullscreen = isNative;
    this._recenterAfterLayout();
  }

  _onKeyDown(ev) {
    if (ev.key === 'Escape' && this.fullscreen && !this._nativeFullscreen) {
      if (this._mailboxNode && this._mailboxNode.open) {
        return;  // let the mailbox modal close first
      }
      this.fullscreen = false;
      this._recenterAfterLayout();
    }
  }

  _recenterAfterLayout() {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (this._infoNode && this._infoOffsetNode) {
          const bounds = this._infoNode.getBoundingClientRect();
          this._infoOffsetNode.style.height = `${bounds.height}px`;
        }
        if (this._ready && this._focusOnSanta && this._santaOverlay && this._details) {
          let offset = this._details.stop ? 1 : 0;
          if (this._details.home) {
            offset = -10;
          }
          this._setLocation(this._santaOverlay.position, offset);
        }
      });
    });
  }

  async _onFullscreenClick() {
    gtag('event', 'tracker', {action: 'click', label: this.fullscreen ? 'exitFullscreen' : 'enterFullscreen'});
    if (this.fullscreen) {
      if (this._nativeFullscreen) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) {
          try {
            await exit.call(document);
            return;
          } catch (err) {
            // Fall through to CSS fallback exit.
          }
        }
      }
      this._nativeFullscreen = false;
      this.fullscreen = false;
      this._recenterAfterLayout();
      return;
    }

    const request = this.requestFullscreen || this.webkitRequestFullscreen;
    if (request) {
      try {
        await request.call(this);
        return;
      } catch (err) {
        // Browser or embed disallowed native Fullscreen API; fall back to viewport overlay.
      }
    }
    this._nativeFullscreen = false;
    this.fullscreen = true;
    this._recenterAfterLayout();
  }

  _onMuteClick() {
    gtag('event', 'nav', {action: this.muted ? 'unmute' : 'mute'});
    this.dispatchEvent(new CustomEvent('toggle-mute'));
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('resize', this._onWindowResize);
    window.addEventListener('keydown', this._onKeyDown);
    document.addEventListener('fullscreenchange', this._onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', this._onFullscreenChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('resize', this._onWindowResize);
    window.removeEventListener('keydown', this._onKeyDown);
    document.removeEventListener('fullscreenchange', this._onFullscreenChange);
    document.removeEventListener('webkitfullscreenchange', this._onFullscreenChange);
  }

  focusOnSanta() {
    this._focusOnSanta = true;
  }

  shouldUpdate(changedProperties) {
    if (!this._ready) {
      return true;
    }

    if (changedProperties.has('_ready') || changedProperties.has('_width')) {
      const mobileMode = (this._width <= 600);
      this._map.setOptions({
        gestureHandling: mobileMode ? 'none' : 'auto',
        zoomControl: !mobileMode,
      });

      // Force immediate focus on Santa, since you can't leave it in this mode.
      if (mobileMode) {
        this._focusOnSanta = true;
        window.clearTimeout(this._focusTimeout);
      }

      // Set the fake control to a height of the infoNode.
      const bounds = this._infoNode.getBoundingClientRect();
      this._infoOffsetNode.style.height = `${bounds.height}px`;
    }

    if (changedProperties.has('_focusOnSanta')) {
      window.clearTimeout(this._focusTimeout);

      if (!this._focusOnSanta) {
        this._focusTimeout = window.setTimeout(() => {
          this._focusOnSanta = true;
        }, focusTimeoutDelay);
      } else {
        this._temporaryDestination = null;
      }
    }

    if (changedProperties.has('_ready') || changedProperties.has('destinations')) {
      this._stopManager.destroy();  // clear previous stop data

      this._dataManager = new DataManager(this.destinations || []);
      this._dataManager.now = this.now;
      this._stopManager = new StopManager(this._map, this._dataManager, this._onMarkerClick.bind(this));
      this._stopManager.update();

      // Find the nearest stop to the user.
      this._closestArrival = this._dataManager.closestArrival(this._userLocation);

    } else if (changedProperties.has('_ready') || changedProperties.has('now')) {
      this._dataManager.now = this.now;
      this._stopManager.update();
    } else if (changedProperties.has('_focusOnSanta') && this._focusOnSanta) {
      // ok
    } else {
      return true;
    }

    const details = this._dataManager.details;
    this._santaOverlay.position = new google.maps.LatLng(details.location.lat, details.location.lng);
    this._santaNode.heading = details.heading;
    this._santaNode.stop = details.stop;
    this._santaNode.hidden = details.home;
    this._details = details;

    // Optionally update stops, for feed images. Check if length is unexpected and run.
    if ((this._stops || []).length !== details.visibleTo + 1) {
      this._stops = (this.destinations || []).slice(0, details.visibleTo + 1).map(({id}) => id);
    }

    if (this._focusOnSanta) {
      let offset = details.stop ? 1 : 0;
      if (details.home) {
        offset = -10;  // zoom as far out as possible here
      }
      this._setLocation(this._santaOverlay.position, offset);
    }
    return true;
  }

  /**
   * @param {google.maps.LatLng} location
   * @param {number} offset zoom offset to use
   */
  _setLocation(location, offset) {
    try {
      this._duringMapChange = true;
      let usableMap = this._infoNode.offsetTop;

      if (this._photosNode.open) {
        usableMap -= 100;  // FIXME: random value
      }
      if (this._width > 600) {
        usableMap += 40;  // heading
      }

      // TODO(samthor): this is left over from the old codebase, but works fine.
      // If focused, the zoom is roughly inverse with screen size. Smaller devices see more of the
      // Earth, because they have less context around Santa.
      const min = (Math.min(1024, window.innerWidth) + usableMap) / 2;
      let zoom = Math.round(min / 160) + offset;
      zoom = Math.max(2, Math.min(6, zoom));

      const shift = this.offsetHeight - usableMap;
      const bounds = new google.maps.LatLngBounds(location, location);

      // nb. This order is pretty specific, otherwise we lose the center.
      this._map.fitBounds(bounds);
      this._map.setZoom(zoom);
      this._map.panBy(0, shift / 2);

    } finally {
      this._duringMapChange = false;
    }
  }

  _onMarkerClick(id) {
    gtag('event', 'tracker', {action: 'click', label: 'marker'});
    if (this._mailboxNode) {
      this._mailboxNode.openForStop(id);
    }
    if (this._width <= 600) {
      return;  // ignore map refocus on mobile UI
    }

    const cand = this._dataManager.stop(id);
    if (!cand) {
      return;  // some problem with data
    } else if (this.stop === cand) {
      this._focusOnSanta = true;
      return;  // clicked on latest stop
    }

    // Temporarily focus on the place you clicked on.
    this._focusOnSanta = false;
    this._temporaryDestination = cand;
    this._setLocation(this._temporaryDestination.location, 2);
  }

  get details() {
    return this._details;
  }

  get stop() {
    if (this._details === null) {
      return null;
    }
    return this._dataManager.stop(this._details.visibleTo);
  }

  async prepareMaps() {
    const userLocation = Promise.resolve().then(async () => {
      const r = await fetch('https://santa-api.appspot.com/info?client=web');
      const data = await r.json();
      const raw = data.location.split(',');
      return {lat: +raw[0], lng: +raw[1]};
    });

    await loadMaps();

    this._map = new google.maps.Map(this._mapNode, {
      center: northpoleLocation,
      zoom: 2,
      minZoom: 2,
      maxZoom: 6,  // ROK has own tiles at 7+
      disableDefaultUI: true,
      zoomControl: true,
      zoomControlOptions: {
        position: google.maps.ControlPosition.RIGHT_CENTER,
      },
      backgroundColor: '#8ee0dd',
      styles: mapstyles,
      scrollwheel: false,
      // nb. breaks our follow logic
      // restriction: {
      //   latLngBounds: {
      //     east: +180,
      //     north: +88,  // nb. this is >85 to support easy view of Santa's village
      //     south: -85,
      //     west: -180,
      //   },
      //   strictBounds: true,
      // },
    });

    this._santaOverlay = elementMapsOverlay();
    this._santaOverlay.setMap(this._map);
    this._santaOverlay.container.append(this._santaNode);
    this._santaNode.addEventListener('click', () => this._focusOnSanta = true);

    this._santaOverlay.position = new google.maps.LatLng(northpoleLocation.lat, northpoleLocation.lng);
    this._santaNode.heading = -90;

    const reset = (reason) => {
      if (!this._duringMapChange && !this._duringResize && this._focusOnSanta) {
        this._focusOnSanta = false;
        console.warn('removing focus', reason);
        gtag('event', 'tracker', {action: 'unfocusSanta', label: 'map', reason});
      }
    };
    this._map.addListener('center_changed', () => reset('move'));
    this._map.addListener('zoom_changed', () => reset('zoom'));

    this._dataManager = new DataManager([]);
    this._stopManager = new StopManager(null, this._dataManager);

    this._userLocation = await userLocation.catch((err) => {
      console.error('failed to get user location', err);
      return null;
    });

    this._infoOffsetNode = document.createElement('span');
    this._infoOffsetNode.style.height = '100px';
    this._map.controls[google.maps.ControlPosition.RIGHT_CENTER].push(this._infoOffsetNode);
  }

  render() {
    const destination = this._temporaryDestination || this._details && this._details.raw || null;
    return html`
<div class="outer">
  <div class="top">
    <h1>${_msg`santatracker`}</h1>
  </div>
  ${this.fullscreen && !isAndroid()
    ? html`<santa-button
        class="fullscreen-mute-btn"
        aria-label=${this.muted ? _msg`unmute` : _msg`mute`}
        color=${this.muted ? 'purple' : ''}
        path=${this.muted ? mutePaths.unmute : mutePaths.mute}
        @click=${this._onMuteClick}
      ></santa-button>`
    : ''}
  ${this._mapNode}
  <div class="overflow">
    <div class="info">
      <div class="explore">
        <div class="row">
          <modvil-arrow dir="down" target="village">${_msg`explore`}</modvil-arrow>
        </div>
      </div>
      <modvil-tracker-feed .stops=${this._stops}></modvil-tracker-feed>
      <modvil-tracker-stats .details=${this._details} .arrivalTime=${this._closestArrival - this.now}></modvil-tracker-stats>
      <modvil-tracker-photos .destination=${destination}></modvil-tracker-photos>
    </div>
  </div>
  <div class="buttons">
    <modvil-tracker-mailbox .destinations=${this.destinations} .stops=${this._stops} .fullscreen=${this.fullscreen}></modvil-tracker-mailbox>
    <santa-button
      class="fullscreen-btn"
      color="green"
      aria-label=${_msg`fullscreen`}
      aria-pressed=${this.fullscreen ? 'true' : 'false'}
      title=${_msg`fullscreen`}
      @click=${this._onFullscreenClick}
    >
      ${this.fullscreen
        ? html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>`
        : html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>`}
    </santa-button>
    <santa-button color="green" class=${this._focusOnSanta ? 'gone' : ''} @click=${this._onFocusSantaClick}>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 257.22 139.5"><defs><style>.cls-1,.cls-3{fill:#fff;}.cls-1,.cls-4{stroke:#f9f9f9;stroke-miterlimit:10;}.cls-2{fill:#e53935;}.cls-4{fill:none;}</style></defs><title>hat_santa</title><g id="Layer_2" data-name="Layer 2"><g id="ART"><path class="cls-1" d="M55.9,28.21A27.7,27.7,0,1,1,28.21.5,27.69,27.69,0,0,1,55.9,28.21Z"/><path class="cls-2" d="M68.45,28.2l-1,0V139H242.87C242.87,77.8,164.78,28.2,68.45,28.2Z"/><rect class="cls-3" x="44.36" y="83.6" width="212.36" height="55.4" rx="16.37" ry="16.37"/><rect class="cls-4" x="44.36" y="83.6" width="212.36" height="55.4" rx="16.37" ry="16.37"/></g></g></svg>
    </santa-button>
  </div>
  <div id="top-divider"></div>
</div>
`;
  }

  firstUpdated() {
    this._infoNode = this.renderRoot.querySelector('.info') || this._infoOffsetNode;
    this._photosNode = this.renderRoot.querySelector('modvil-tracker-photos') || this._photosNode;
    this._mailboxNode = this.renderRoot.querySelector('modvil-tracker-mailbox');
  }

  _onFocusSantaClick() {
    this._focusOnSanta = true;
    gtag('event', 'tracker', {action: 'click', label: 'focusSanta'});
  }
}

customElements.define('modvil-tracker', ModvilTrackerElement);
