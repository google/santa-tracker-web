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

/**
 * @fileoverview Registry of pre-generated Santa postcards keyed by route stop ID.
 * Every `_static` and `_msg` call MUST be a static tagged template literal so
 * `build/source-magic.js` compiles all 45 language bundles during `./release.js`.
 */

import {_msg, _static} from '../../../src/magic.js';

export const POSTCARD_SHARED_ASSETS = {
  mailboxUrl: _static`img/postcards/mailbox.png`,
  stampUrl: _static`img/postcards/postcard_stamp.svg`,
  geminiSparkUrl: _static`img/postcards/gemini_spark.png`,  // official spark from the Gemini logo toolkit
  postmarkUrl: _static`img/postcards/postcard_postmark.png`,
};

export const POSTCARD_UI_STRINGS = {
  mailboxLabel: () => _msg`postcard_mailbox_label`,
  flip: () => _msg`postcard_flip`,
  flipToBack: () => _msg`postcard_flip_to_back`,
  flipToFront: () => _msg`postcard_flip_to_front`,
  download: () => _msg`postcard_download`,
  share: () => _msg`postcard_share`,
  journalTitle: () => _msg`postcard_journal_title`,
  recipientName: () => _msg`postcard_recipient_name`,
  recipientStreet: () => _msg`postcard_recipient_street`,
  recipientCity: () => _msg`postcard_recipient_city`,
  madeWithGemini: () => _msg`postcard_made_with_gemini`,
  nextStop: (city) => _msg`postcard_next_stop`.replace('{city}', city),
  santaSignature: () => _msg`postcard_santa_signature`,
  emptyMailbox: () => _msg`postcard_mailbox_empty`,
  previous: () => _msg`postcard_previous`,
  next: () => _msg`postcard_next`,
  viewAll: () => _msg`postcard_view_all`,
  back: () => _msg`postcard_back_to_carousel`,
  close: () => _msg`postcard_close_mailbox`,
};

export const POSTCARDS_BY_STOP_ID = {
  provideniya: {
    id: 'provideniya',
    frontUrl: _static`img/postcards/provideniya.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_provideniya`,
  },
  anadyr: {
    id: 'anadyr',
    frontUrl: _static`img/postcards/anadyr.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_anadyr`,
  },
  'petropavlovsk-kamchatsky': {
    id: 'petropavlovsk-kamchatsky',
    frontUrl: _static`img/postcards/petropavlovsk-kamchatsky.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_petropavlovsk-kamchatsky`,
  },
  bikini: {
    id: 'bikini',
    frontUrl: _static`img/postcards/bikini.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_bikini`,
  },
  majuro: {
    id: 'majuro',
    frontUrl: _static`img/postcards/majuro.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_majuro`,
  },
  tarawa: {
    id: 'tarawa',
    frontUrl: _static`img/postcards/tarawa.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_tarawa`,
  },
  funafuti: {
    id: 'funafuti',
    frontUrl: _static`img/postcards/funafuti.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_funafuti`,
  },
  atafu: {
    id: 'atafu',
    frontUrl: _static`img/postcards/atafu.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_atafu`,
  },
  apia: {
    id: 'apia',
    frontUrl: _static`img/postcards/apia.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_apia`,
  },
  suva: {
    id: 'suva',
    frontUrl: _static`img/postcards/suva.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_suva`,
  },
  brisbane: {
    id: 'brisbane',
    frontUrl: _static`img/postcards/brisbane.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_brisbane`,
  },
  sydney: {
    id: 'sydney',
    frontUrl: _static`img/postcards/sydney.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_sydney`,
  },
  wollongong: {
    id: 'wollongong',
    frontUrl: _static`img/postcards/wollongong.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_wollongong`,
  },
  hobart: {
    id: 'hobart',
    frontUrl: _static`img/postcards/hobart.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_hobart`,
  },
  darwin: {
    id: 'darwin',
    frontUrl: _static`img/postcards/darwin.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_darwin`,
  },
  singapore: {
    id: 'singapore',
    frontUrl: _static`img/postcards/singapore.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_singapore`,
  },
  kuala_lumpur: {
    id: 'kuala_lumpur',
    frontUrl: _static`img/postcards/kuala_lumpur.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_kuala_lumpur`,
  },
  astana: {
    id: 'astana',
    frontUrl: _static`img/postcards/astana.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_astana`,
  },
  mumbai: {
    id: 'mumbai',
    frontUrl: _static`img/postcards/mumbai.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_mumbai`,
  },
  taj_mahal: {
    id: 'taj_mahal',
    frontUrl: _static`img/postcards/taj_mahal.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_taj_mahal`,
  },
  tbilisi: {
    id: 'tbilisi',
    frontUrl: _static`img/postcards/tbilisi.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_tbilisi`,
  },
  tehran: {
    id: 'tehran',
    frontUrl: _static`img/postcards/tehran.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_tehran`,
  },
  moscow: {
    id: 'moscow',
    frontUrl: _static`img/postcards/moscow.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_moscow`,
  },
  st_petersburg: {
    id: 'st_petersburg',
    frontUrl: _static`img/postcards/st_petersburg.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_st_petersburg`,
  },
  thessaloniki: {
    id: 'thessaloniki',
    frontUrl: _static`img/postcards/thessaloniki.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_thessaloniki`,
  },
  istanbul: {
    id: 'istanbul',
    frontUrl: _static`img/postcards/istanbul.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_istanbul`,
  },
  johannesburg: {
    id: 'johannesburg',
    frontUrl: _static`img/postcards/johannesburg.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_johannesburg`,
  },
  cape_town: {
    id: 'cape_town',
    frontUrl: _static`img/postcards/cape_town.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_cape_town`,
  },
  palermo: {
    id: 'palermo',
    frontUrl: _static`img/postcards/palermo.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_palermo`,
  },
  venice: {
    id: 'venice',
    frontUrl: _static`img/postcards/venice.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_venice`,
  },
  split: {
    id: 'split',
    frontUrl: _static`img/postcards/split.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_split`,
  },
  szekesfehervar: {
    id: 'szekesfehervar',
    frontUrl: _static`img/postcards/szekesfehervar.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_szekesfehervar`,
  },
  bratislava: {
    id: 'bratislava',
    frontUrl: _static`img/postcards/bratislava.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_bratislava`,
  },
  prague: {
    id: 'prague',
    frontUrl: _static`img/postcards/prague.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_prague`,
  },
  katowice: {
    id: 'katowice',
    frontUrl: _static`img/postcards/katowice.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_katowice`,
  },
  berlin: {
    id: 'berlin',
    frontUrl: _static`img/postcards/berlin.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_berlin`,
  },
  hamburg: {
    id: 'hamburg',
    frontUrl: _static`img/postcards/hamburg.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_hamburg`,
  },
  copenhagen: {
    id: 'copenhagen',
    frontUrl: _static`img/postcards/copenhagen.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_copenhagen`,
  },
  netherlands: {
    id: 'netherlands',
    frontUrl: _static`img/postcards/netherlands.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_netherlands`,
  },
  paris: {
    id: 'paris',
    frontUrl: _static`img/postcards/paris.jpg`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_paris`,
  },
  mont_saint_michel: {
    id: 'mont_saint_michel',
    frontUrl: _static`img/postcards/mont_saint_michel.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_mont_saint_michel`,
  },
  london: {
    id: 'london',
    frontUrl: _static`img/postcards/london.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_london`,
  },
  belfast: {
    id: 'belfast',
    frontUrl: _static`img/postcards/belfast.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_belfast`,
  },
  sao_paulo: {
    id: 'sao_paulo',
    frontUrl: _static`img/postcards/sao_paulo.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_sao_paulo`,
  },
  rio_de_janeiro: {
    id: 'rio_de_janeiro',
    frontUrl: _static`img/postcards/rio_de_janeiro.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_rio_de_janeiro`,
  },
  manaus: {
    id: 'manaus',
    frontUrl: _static`img/postcards/manaus.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_manaus`,
  },
  machu_picchu: {
    id: 'machu_picchu',
    frontUrl: _static`img/postcards/machu_picchu.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_machu_picchu`,
  },
  washington: {
    id: 'washington',
    frontUrl: _static`img/postcards/washington.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_washington`,
  },
  asbury_park: {
    id: 'asbury_park',
    frontUrl: _static`img/postcards/asbury_park.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_asbury_park`,
  },
  new_york: {
    id: 'new_york',
    frontUrl: _static`img/postcards/new_york.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_new_york`,
  },
  newport: {
    id: 'newport',
    frontUrl: _static`img/postcards/newport.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_newport`,
  },
  boston: {
    id: 'boston',
    frontUrl: _static`img/postcards/boston.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_boston`,
  },
  burlington: {
    id: 'burlington',
    frontUrl: _static`img/postcards/burlington.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_burlington`,
  },
  maine: {
    id: 'maine',
    frontUrl: _static`img/postcards/maine.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_maine`,
  },
  quebec_city: {
    id: 'quebec_city',
    frontUrl: _static`img/postcards/quebec_city.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_quebec_city`,
  },
  montreal: {
    id: 'montreal',
    frontUrl: _static`img/postcards/montreal.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_montreal`,
  },
  iqaluit: {
    id: 'iqaluit',
    frontUrl: _static`img/postcards/iqaluit.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_iqaluit`,
  },
  kingston: {
    id: 'kingston',
    frontUrl: _static`img/postcards/kingston.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_kingston`,
  },
  roswell: {
    id: 'roswell',
    frontUrl: _static`img/postcards/roswell.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_roswell`,
  },
  seattle: {
    id: 'seattle',
    frontUrl: _static`img/postcards/seattle.jpg`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_seattle`,
  },
};

/**
 * Returns the resolved postcard object for a route destination, or null if none exists.
 * @param {?Object} destination Route destination object from `santa_<lang>.json`
 * @param {?Object=} nextDestination The following stop on the route, used for Santa's
 *     "Off to <city> next!" line. Omitted when there is none or it's the North Pole landing.
 * @return {?Object}
 */
export function getPostcardForDestination(destination, nextDestination = null) {
  if (!destination || !destination.id) {
    return null;
  }
  const entry = POSTCARDS_BY_STOP_ID[destination.id];
  if (!entry) {
    return null;
  }
  return {
    id: entry.id,
    city: destination.city || '',
    region: destination.region || '',
    frontUrl: entry.frontUrl,
    postmarkDay: entry.postmarkDay,
    nextCity: nextDestination && nextDestination.id !== 'landing' ? nextDestination.city || '' : '',
    message: entry.getMessage(),
  };
}
