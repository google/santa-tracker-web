/**
 * Copyright 2026 Google LLC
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

import {html, LitElement} from 'lit-element';
import styles from './modvil-tracker-mailbox.css';
import {
  getFallbackNoteForDestination,
  getPostcardForDestination,
  POSTCARD_SHARED_ASSETS,
  POSTCARD_UI_STRINGS,
} from './postcards-data.js';
import './modvil-tracker-postcard.js';

// Rounded stroke chevron for the side tabs; CSS flips it for "previous".
const tabChevronSvg = html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>`;
const flipSvg = html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg>`;
const closeSvg = html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg>`;

export class ModvilTrackerMailbox extends LitElement {
  static get styles() {
    return [styles];
  }

  static get properties() {
    return {
      destinations: {type: Array},
      stops: {type: Array},
      open: {type: Boolean, reflect: true},
      fullscreen: {type: Boolean, reflect: true},
      _selectedIndex: {type: Number},
      _flyInPostcard: {type: Object},
      _unreadCount: {type: Number},
      _flipped: {type: Boolean},
      _fallbackNote: {type: Object},
      _liveAnnouncement: {type: String},
    };
  }

  constructor() {
    super();
    this.destinations = [];
    this.stops = [];
    this.open = false;
    this.fullscreen = false;
    this._selectedIndex = 0;
    this._flyInPostcard = null;
    this._unreadCount = 0;
    this._lastSeenStopId = null;
    this._flipped = false;  // whether the carousel card shows its back (mirrors the postcard)
    this._fallbackNote = null;  // note-only card shown when clicking a visited stop without a postcard
    this._fallbackDestIndex = -1;
    this._liveAnnouncement = '';
    this._touchStartX = null;
    this._touchStartY = null;
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  get collectedPostcards() {
    if (!this.destinations || !this.stops || !this.stops.length) {
      return [];
    }
    const visitedSet = new Set(this.stops);
    const collected = [];
    this.destinations.forEach((dest, i) => {
      if (visitedSet.has(dest.id)) {
        const card = getPostcardForDestination(dest, this.destinations[i + 1]);
        if (card) {
          collected.push({...card, destIndex: i});
        }
      }
    });
    return collected.reverse();
  }

  updated(changedProps) {
    if (changedProps.has('stops') && this.stops && this.stops.length) {
      const latestStopId = this.stops[this.stops.length - 1];
      if (this._lastSeenStopId && latestStopId !== this._lastSeenStopId) {
        const destObj = (this.destinations || []).find((d) => d.id === latestStopId);
        const newCard = getPostcardForDestination(destObj);
        if (newCard) {
          this._triggerFlyIn(newCard);
        }
      }
      this._lastSeenStopId = latestStopId;
    }
  }

  async _triggerFlyIn(postcard) {
    if (!this.open) {
      this._unreadCount += 1;
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    this._flyInPostcard = postcard;
    if (this._flyInAnimation) {
      this._flyInAnimation.cancel();
    }
    await this.updateComplete;

    const preview = this.renderRoot.querySelector('.fly-in-preview');
    const button = this.renderRoot.querySelector('.mailbox-button');
    if (!preview || !button) {
      this._flyInPostcard = null;
      return;
    }

    // Fly from the viewport center to wherever the mailbox button actually is.
    const target = button.getBoundingClientRect();
    // Aim at the open mailbox slot (left part of the illustration).
    const dx = target.left + target.width * 0.3 - window.innerWidth / 2;
    const dy = target.top + target.height * 0.6 - window.innerHeight / 2;
    const center = 'translate(-50%, -50%)';
    this._flyInAnimation = preview.animate(
      [
        {transform: `${center} scale(0.3) rotate(-8deg)`, opacity: 0},
        {transform: `${center} scale(1.05) rotate(2deg)`, opacity: 1, offset: 0.18},
        {transform: `${center} scale(1) rotate(0deg)`, opacity: 1, offset: 0.72},
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.1) rotate(12deg)`,
          opacity: 0,
        },
      ],
      {duration: 2100, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards'}
    );
    this._flyInAnimation.onfinish = () => {
      this._flyInPostcard = null;
      this._flyInAnimation = null;
    };
  }

  _announceCard(card, includeNote = false) {
    if (!card) {
      this._liveAnnouncement = POSTCARD_UI_STRINGS.emptyMailbox();
      return;
    }
    const loc = card.region ? `${card.city}, ${card.region}` : card.city;
    this._liveAnnouncement = includeNote && card.message ? `${loc}. ${card.message}` : loc;
  }

  _getDeepActiveElement() {
    let active = this.renderRoot.activeElement || document.activeElement;
    while (active && active.shadowRoot && active.shadowRoot.activeElement) {
      active = active.shadowRoot.activeElement;
    }
    return active;
  }

  _getDialogFocusables() {
    const scrim = this.renderRoot.querySelector('.scrim');
    if (!scrim) {
      return [];
    }
    const result = [];
    const walk = (root) => {
      for (const el of root.querySelectorAll('*')) {
        if (el.hasAttribute('hidden') || el.hasAttribute('inert') || el.disabled) {
          continue;
        }
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') {
          continue;
        }
        if (el.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')) {
          result.push(el);
        }
        if (el.shadowRoot) {
          walk(el.shadowRoot);
        }
      }
    };
    walk(scrim);
    return result;
  }

  async _focusDialog() {
    await this.updateComplete;
    const closeBtn = this.renderRoot.querySelector('.close-btn');
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  async _restoreFocus() {
    await this.updateComplete;
    const btn = this.renderRoot.querySelector('.mailbox-button');
    if (btn) {
      btn.focus();
    }
  }

  close() {
    if (this.open) {
      this._toggleOpen();
    }
  }

  _toggleOpen() {
    this.open = !this.open;
    this._fallbackNote = null;
    this._fallbackDestIndex = -1;
    if (this.open) {
      this._unreadCount = 0;
      this._selectedIndex = 0;
      this._flipped = false;
      this._announceCard(this.collectedPostcards[0] || null);
      window.addEventListener('keydown', this._onKeyDown);
      this._focusDialog();
    } else {
      window.removeEventListener('keydown', this._onKeyDown);
      this._restoreFocus();
    }
  }

  /**
   * Opens the mailbox directly to the postcard for `stopId` if collected, or to a fallback note
   * if `stopId` is a visited city stop without a postcard this year.
   * @param {string} stopId
   * @return {boolean} whether a matching postcard or fallback note was opened
   */
  openForStop(stopId) {
    if (!stopId) {
      return false;
    }
    const cards = this.collectedPostcards;
    const idx = cards.findIndex((card) => card.id === stopId);
    if (idx !== -1) {
      this._fallbackNote = null;
      this._fallbackDestIndex = -1;
      this._unreadCount = 0;
      this._selectedIndex = idx;
      this._flipped = false;
      this._announceCard(cards[idx]);
      if (!this.open) {
        this.open = true;
        window.addEventListener('keydown', this._onKeyDown);
      }
      this._focusDialog();
      return true;
    }

    if (!this.stops || !this.stops.includes(stopId) || !this.destinations) {
      return false;
    }
    const destIdx = this.destinations.findIndex((d) => d.id === stopId);
    if (destIdx === -1) {
      return false;
    }
    const fallback = getFallbackNoteForDestination(
      this.destinations[destIdx],
      this.destinations[destIdx + 1]
    );
    if (!fallback) {
      return false;
    }
    this._fallbackNote = fallback;
    this._fallbackDestIndex = destIdx;
    this._flipped = false;
    this._announceCard(fallback, true);
    if (!this.open) {
      this.open = true;
      window.addEventListener('keydown', this._onKeyDown);
    }
    this._focusDialog();
    return true;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this._onKeyDown);
  }

  _onKeyDown(ev) {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      this._toggleOpen();
    } else if (ev.key === 'Tab') {
      const focusables = this._getDialogFocusables();
      if (!focusables.length) {
        return;
      }
      const active = this._getDeepActiveElement();
      const idx = focusables.indexOf(active);
      ev.preventDefault();
      if (ev.shiftKey) {
        const prev = idx <= 0 ? focusables.length - 1 : idx - 1;
        focusables[prev].focus();
      } else {
        const next = idx === -1 || idx >= focusables.length - 1 ? 0 : idx + 1;
        focusables[next].focus();
      }
    } else if (ev.key === 'ArrowLeft') {
      this._step(-1);
    } else if (ev.key === 'ArrowRight') {
      this._step(+1);
    }
  }

  /**
   * Moves the carousel by `delta` cards, wrapping around at both ends. When viewing a fallback
   * note for an unsupported stop, steps directly onto the nearest supported postcard in that
   * direction (preserving the carousel's newest-first ordering).
   * @param {number} delta
   */
  _step(delta) {
    const cards = this.collectedPostcards;
    const count = cards.length;
    if (this._fallbackNote) {
      if (!count) {
        return;
      }
      let targetIdx;
      if (delta < 0) {
        // Newer supported stop (smallest destIndex still greater than _fallbackDestIndex).
        targetIdx = -1;
        for (let i = 0; i < count; i++) {
          if (cards[i].destIndex > this._fallbackDestIndex) {
            targetIdx = i;
          }
        }
        if (targetIdx === -1) {
          targetIdx = count - 1;
        }
      } else {
        // Older supported stop (largest destIndex still less than _fallbackDestIndex).
        targetIdx = cards.findIndex((card) => card.destIndex < this._fallbackDestIndex);
        if (targetIdx === -1) {
          targetIdx = 0;
        }
      }
      this._fallbackNote = null;
      this._fallbackDestIndex = -1;
      this._unreadCount = 0;
      this._selectedIndex = targetIdx;
      this._flipped = false;
      this._announceCard(cards[targetIdx]);
      if (count === 1) {
        this._focusDialog();
      }
      return;
    }
    if (count < 2) {
      return;
    }
    this._selectedIndex = (this._selectedIndex + delta + count) % count;
    this._flipped = false;
    this._announceCard(cards[this._selectedIndex]);
  }

  _toggleFlip() {
    if (this._fallbackNote) {
      return;
    }
    this._flipped = !this._flipped;
    const cards = this.collectedPostcards;
    const activeCard = cards[Math.min(this._selectedIndex, cards.length - 1)];
    this._announceCard(activeCard, this._flipped);
  }

  _onFlippedChanged(ev) {
    if (this._fallbackNote) {
      return;
    }
    if (this._flipped !== ev.detail.flipped) {
      this._flipped = ev.detail.flipped;
      const cards = this.collectedPostcards;
      const activeCard = cards[Math.min(this._selectedIndex, cards.length - 1)];
      this._announceCard(activeCard, this._flipped);
    }
  }

  _onScrimClick(ev) {
    // Clicking the dimmed map (not the card or controls) closes the mailbox.
    if (ev.target === ev.currentTarget) {
      this._toggleOpen();
    }
  }

  _onTouchStart(ev) {
    if (ev.touches.length !== 1) {
      this._touchStartX = null;
      this._touchStartY = null;
      return;
    }
    this._touchStartX = ev.touches[0].clientX;
    this._touchStartY = ev.touches[0].clientY;
  }

  _onTouchEnd(ev) {
    if (this._touchStartX === null || !ev.changedTouches.length) {
      return;
    }
    const dx = ev.changedTouches[0].clientX - this._touchStartX;
    const dy = ev.changedTouches[0].clientY - this._touchStartY;
    this._touchStartX = null;
    this._touchStartY = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      this._step(dx < 0 ? +1 : -1);
    }
  }

  _renderCarousel(cards) {
    const isNoteOnly = Boolean(this._fallbackNote);
    const index = Math.min(this._selectedIndex, Math.max(0, cards.length - 1));
    const activeCard = isNoteOnly ? this._fallbackNote : cards[index];
    const showNav = isNoteOnly ? cards.length > 0 : cards.length > 1;
    const flipLabel = this._flipped
      ? POSTCARD_UI_STRINGS.flipToFront()
      : POSTCARD_UI_STRINGS.flipToBack();
    return html`
      <div class="carousel">
        <button
          class="nav-tab prev"
          ?hidden=${!showNav}
          aria-label=${POSTCARD_UI_STRINGS.previous()}
          @click=${() => this._step(-1)}
        >${tabChevronSvg}</button>
        <div
          class="slot-frame"
          @touchstart=${this._onTouchStart}
          @touchend=${this._onTouchEnd}
        >
          <modvil-tracker-postcard
            .postcard=${activeCard}
            .flipped=${this._flipped}
            .fullscreen=${this.fullscreen}
            @flipped-changed=${this._onFlippedChanged}
          ></modvil-tracker-postcard>
        </div>
        <button
          class="nav-tab next"
          ?hidden=${!showNav}
          aria-label=${POSTCARD_UI_STRINGS.next()}
          @click=${() => this._step(+1)}
        >${tabChevronSvg}</button>
      </div>
      <div class="carousel-footer" ?hidden=${isNoteOnly && !showNav}>
        <button
          class="mobile-nav-btn prev"
          ?hidden=${!showNav}
          aria-label=${POSTCARD_UI_STRINGS.previous()}
          @click=${() => this._step(-1)}
        >${tabChevronSvg}</button>
        ${isNoteOnly
          ? html`<span class="footer-spacer" aria-hidden="true"></span>`
          : html`
              <button class="pill-btn primary" aria-label=${flipLabel} @click=${this._toggleFlip}>
                <span class="badge">${flipSvg}</span>
                <span class="label">${POSTCARD_UI_STRINGS.flip()}</span>
              </button>
            `}
        <button
          class="mobile-nav-btn next"
          ?hidden=${!showNav}
          aria-label=${POSTCARD_UI_STRINGS.next()}
          @click=${() => this._step(+1)}
        >${tabChevronSvg}</button>
      </div>
    `;
  }

  render() {
    const cards = this.collectedPostcards;
    const body = !cards.length && !this._fallbackNote
      ? html`<p class="empty-msg">${POSTCARD_UI_STRINGS.emptyMailbox()}</p>`
      : this._renderCarousel(cards);

    return html`
      <button
        class="mailbox-button ${this._flyInPostcard ? 'receiving' : ''}"
        aria-label=${POSTCARD_UI_STRINGS.mailboxLabel()}
        @click=${this._toggleOpen}
      >
        <img class="mailbox-icon" src=${POSTCARD_SHARED_ASSETS.mailboxUrl} alt="" width="104" height="95" />
        ${this._unreadCount > 0
          ? html`<span class="unread-dot">${this._unreadCount}</span>`
          : ''}
      </button>

      ${this._flyInPostcard
        ? html`
            <div class="fly-in-preview" @click=${this._toggleOpen}>
              <img src=${this._flyInPostcard.frontSmallUrl || this._flyInPostcard.frontUrl} alt="" />
              <span>${this._flyInPostcard.city}</span>
            </div>
          `
        : ''}

      ${this.open
        ? html`
            <div
              class="scrim"
              role="dialog"
              aria-modal="true"
              aria-label=${POSTCARD_UI_STRINGS.mailboxLabel()}
              @click=${this._onScrimClick}
            >
              <button class="close-btn" aria-label=${POSTCARD_UI_STRINGS.close()} @click=${this._toggleOpen}>${closeSvg}</button>
              <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this._liveAnnouncement}</div>
              ${body}
            </div>
          `
        : ''}
    `;
  }
}

customElements.define('modvil-tracker-mailbox', ModvilTrackerMailbox);
