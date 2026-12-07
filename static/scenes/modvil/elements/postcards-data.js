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
    frontUrl: _static`img/postcards/provideniya.webp`,
    frontSmallUrl: _static`img/postcards/provideniya_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_provideniya`,
  },
  anadyr: {
    id: 'anadyr',
    frontUrl: _static`img/postcards/anadyr.webp`,
    frontSmallUrl: _static`img/postcards/anadyr_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_anadyr`,
  },
  'petropavlovsk-kamchatsky': {
    id: 'petropavlovsk-kamchatsky',
    frontUrl: _static`img/postcards/petropavlovsk-kamchatsky.webp`,
    frontSmallUrl: _static`img/postcards/petropavlovsk-kamchatsky_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_petropavlovsk-kamchatsky`,
  },
  bikini: {
    id: 'bikini',
    frontUrl: _static`img/postcards/bikini.webp`,
    frontSmallUrl: _static`img/postcards/bikini_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_bikini`,
  },
  majuro: {
    id: 'majuro',
    frontUrl: _static`img/postcards/majuro.webp`,
    frontSmallUrl: _static`img/postcards/majuro_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_majuro`,
  },
  tarawa: {
    id: 'tarawa',
    frontUrl: _static`img/postcards/tarawa.webp`,
    frontSmallUrl: _static`img/postcards/tarawa_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_tarawa`,
  },
  funafuti: {
    id: 'funafuti',
    frontUrl: _static`img/postcards/funafuti.webp`,
    frontSmallUrl: _static`img/postcards/funafuti_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_funafuti`,
  },
  atafu: {
    id: 'atafu',
    frontUrl: _static`img/postcards/atafu.webp`,
    frontSmallUrl: _static`img/postcards/atafu_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_atafu`,
  },
  apia: {
    id: 'apia',
    frontUrl: _static`img/postcards/apia.webp`,
    frontSmallUrl: _static`img/postcards/apia_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_apia`,
  },
  suva: {
    id: 'suva',
    frontUrl: _static`img/postcards/suva.webp`,
    frontSmallUrl: _static`img/postcards/suva_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_suva`,
  },
  brisbane: {
    id: 'brisbane',
    frontUrl: _static`img/postcards/brisbane.webp`,
    frontSmallUrl: _static`img/postcards/brisbane_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_brisbane`,
  },
  sydney: {
    id: 'sydney',
    frontUrl: _static`img/postcards/sydney.webp`,
    frontSmallUrl: _static`img/postcards/sydney_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_sydney`,
  },
  wollongong: {
    id: 'wollongong',
    frontUrl: _static`img/postcards/wollongong.webp`,
    frontSmallUrl: _static`img/postcards/wollongong_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_wollongong`,
  },
  hobart: {
    id: 'hobart',
    frontUrl: _static`img/postcards/hobart.webp`,
    frontSmallUrl: _static`img/postcards/hobart_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_hobart`,
  },
  darwin: {
    id: 'darwin',
    frontUrl: _static`img/postcards/darwin.webp`,
    frontSmallUrl: _static`img/postcards/darwin_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_darwin`,
  },
  singapore: {
    id: 'singapore',
    frontUrl: _static`img/postcards/singapore.webp`,
    frontSmallUrl: _static`img/postcards/singapore_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_singapore`,
  },
  kuala_lumpur: {
    id: 'kuala_lumpur',
    frontUrl: _static`img/postcards/kuala_lumpur.webp`,
    frontSmallUrl: _static`img/postcards/kuala_lumpur_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_kuala_lumpur`,
  },
  astana: {
    id: 'astana',
    frontUrl: _static`img/postcards/astana.webp`,
    frontSmallUrl: _static`img/postcards/astana_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_astana`,
  },
  mumbai: {
    id: 'mumbai',
    frontUrl: _static`img/postcards/mumbai.webp`,
    frontSmallUrl: _static`img/postcards/mumbai_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_mumbai`,
  },
  taj_mahal: {
    id: 'taj_mahal',
    frontUrl: _static`img/postcards/taj_mahal.webp`,
    frontSmallUrl: _static`img/postcards/taj_mahal_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_taj_mahal`,
  },
  tbilisi: {
    id: 'tbilisi',
    frontUrl: _static`img/postcards/tbilisi.webp`,
    frontSmallUrl: _static`img/postcards/tbilisi_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_tbilisi`,
  },
  tehran: {
    id: 'tehran',
    frontUrl: _static`img/postcards/tehran.webp`,
    frontSmallUrl: _static`img/postcards/tehran_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_tehran`,
  },
  moscow: {
    id: 'moscow',
    frontUrl: _static`img/postcards/moscow.webp`,
    frontSmallUrl: _static`img/postcards/moscow_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_moscow`,
  },
  st_petersburg: {
    id: 'st_petersburg',
    frontUrl: _static`img/postcards/st_petersburg.webp`,
    frontSmallUrl: _static`img/postcards/st_petersburg_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_st_petersburg`,
  },
  thessaloniki: {
    id: 'thessaloniki',
    frontUrl: _static`img/postcards/thessaloniki.webp`,
    frontSmallUrl: _static`img/postcards/thessaloniki_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_thessaloniki`,
  },
  istanbul: {
    id: 'istanbul',
    frontUrl: _static`img/postcards/istanbul.webp`,
    frontSmallUrl: _static`img/postcards/istanbul_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_istanbul`,
  },
  johannesburg: {
    id: 'johannesburg',
    frontUrl: _static`img/postcards/johannesburg.webp`,
    frontSmallUrl: _static`img/postcards/johannesburg_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_johannesburg`,
  },
  cape_town: {
    id: 'cape_town',
    frontUrl: _static`img/postcards/cape_town.webp`,
    frontSmallUrl: _static`img/postcards/cape_town_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_cape_town`,
  },
  palermo: {
    id: 'palermo',
    frontUrl: _static`img/postcards/palermo.webp`,
    frontSmallUrl: _static`img/postcards/palermo_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_palermo`,
  },
  venice: {
    id: 'venice',
    frontUrl: _static`img/postcards/venice.webp`,
    frontSmallUrl: _static`img/postcards/venice_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_venice`,
  },
  split: {
    id: 'split',
    frontUrl: _static`img/postcards/split.webp`,
    frontSmallUrl: _static`img/postcards/split_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_split`,
  },
  szekesfehervar: {
    id: 'szekesfehervar',
    frontUrl: _static`img/postcards/szekesfehervar.webp`,
    frontSmallUrl: _static`img/postcards/szekesfehervar_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_szekesfehervar`,
  },
  bratislava: {
    id: 'bratislava',
    frontUrl: _static`img/postcards/bratislava.webp`,
    frontSmallUrl: _static`img/postcards/bratislava_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_bratislava`,
  },
  prague: {
    id: 'prague',
    frontUrl: _static`img/postcards/prague.webp`,
    frontSmallUrl: _static`img/postcards/prague_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_prague`,
  },
  katowice: {
    id: 'katowice',
    frontUrl: _static`img/postcards/katowice.webp`,
    frontSmallUrl: _static`img/postcards/katowice_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_katowice`,
  },
  berlin: {
    id: 'berlin',
    frontUrl: _static`img/postcards/berlin.webp`,
    frontSmallUrl: _static`img/postcards/berlin_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_berlin`,
  },
  hamburg: {
    id: 'hamburg',
    frontUrl: _static`img/postcards/hamburg.webp`,
    frontSmallUrl: _static`img/postcards/hamburg_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_hamburg`,
  },
  copenhagen: {
    id: 'copenhagen',
    frontUrl: _static`img/postcards/copenhagen.webp`,
    frontSmallUrl: _static`img/postcards/copenhagen_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_copenhagen`,
  },
  netherlands: {
    id: 'netherlands',
    frontUrl: _static`img/postcards/netherlands.webp`,
    frontSmallUrl: _static`img/postcards/netherlands_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_netherlands`,
  },
  paris: {
    id: 'paris',
    frontUrl: _static`img/postcards/paris.webp`,
    frontSmallUrl: _static`img/postcards/paris_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_paris`,
  },
  mont_saint_michel: {
    id: 'mont_saint_michel',
    frontUrl: _static`img/postcards/mont_saint_michel.webp`,
    frontSmallUrl: _static`img/postcards/mont_saint_michel_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_mont_saint_michel`,
  },
  london: {
    id: 'london',
    frontUrl: _static`img/postcards/london.webp`,
    frontSmallUrl: _static`img/postcards/london_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_london`,
  },
  belfast: {
    id: 'belfast',
    frontUrl: _static`img/postcards/belfast.webp`,
    frontSmallUrl: _static`img/postcards/belfast_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_belfast`,
  },
  sao_paulo: {
    id: 'sao_paulo',
    frontUrl: _static`img/postcards/sao_paulo.webp`,
    frontSmallUrl: _static`img/postcards/sao_paulo_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_sao_paulo`,
  },
  rio_de_janeiro: {
    id: 'rio_de_janeiro',
    frontUrl: _static`img/postcards/rio_de_janeiro.webp`,
    frontSmallUrl: _static`img/postcards/rio_de_janeiro_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_rio_de_janeiro`,
  },
  manaus: {
    id: 'manaus',
    frontUrl: _static`img/postcards/manaus.webp`,
    frontSmallUrl: _static`img/postcards/manaus_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_manaus`,
  },
  machu_picchu: {
    id: 'machu_picchu',
    frontUrl: _static`img/postcards/machu_picchu.webp`,
    frontSmallUrl: _static`img/postcards/machu_picchu_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_machu_picchu`,
  },
  washington: {
    id: 'washington',
    frontUrl: _static`img/postcards/washington.webp`,
    frontSmallUrl: _static`img/postcards/washington_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_washington`,
  },
  asbury_park: {
    id: 'asbury_park',
    frontUrl: _static`img/postcards/asbury_park.webp`,
    frontSmallUrl: _static`img/postcards/asbury_park_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_asbury_park`,
  },
  new_york: {
    id: 'new_york',
    frontUrl: _static`img/postcards/new_york.webp`,
    frontSmallUrl: _static`img/postcards/new_york_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_new_york`,
  },
  newport: {
    id: 'newport',
    frontUrl: _static`img/postcards/newport.webp`,
    frontSmallUrl: _static`img/postcards/newport_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_newport`,
  },
  boston: {
    id: 'boston',
    frontUrl: _static`img/postcards/boston.webp`,
    frontSmallUrl: _static`img/postcards/boston_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_boston`,
  },
  burlington: {
    id: 'burlington',
    frontUrl: _static`img/postcards/burlington.webp`,
    frontSmallUrl: _static`img/postcards/burlington_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_burlington`,
  },
  maine: {
    id: 'maine',
    frontUrl: _static`img/postcards/maine.webp`,
    frontSmallUrl: _static`img/postcards/maine_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_maine`,
  },
  quebec_city: {
    id: 'quebec_city',
    frontUrl: _static`img/postcards/quebec_city.webp`,
    frontSmallUrl: _static`img/postcards/quebec_city_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_quebec_city`,
  },
  montreal: {
    id: 'montreal',
    frontUrl: _static`img/postcards/montreal.webp`,
    frontSmallUrl: _static`img/postcards/montreal_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_montreal`,
  },
  iqaluit: {
    id: 'iqaluit',
    frontUrl: _static`img/postcards/iqaluit.webp`,
    frontSmallUrl: _static`img/postcards/iqaluit_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_iqaluit`,
  },
  kingston: {
    id: 'kingston',
    frontUrl: _static`img/postcards/kingston.webp`,
    frontSmallUrl: _static`img/postcards/kingston_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_kingston`,
  },
  roswell: {
    id: 'roswell',
    frontUrl: _static`img/postcards/roswell.webp`,
    frontSmallUrl: _static`img/postcards/roswell_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_roswell`,
  },
  seattle: {
    id: 'seattle',
    frontUrl: _static`img/postcards/seattle.webp`,
    frontSmallUrl: _static`img/postcards/seattle_1200.webp`,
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
    frontSmallUrl: entry.frontSmallUrl,
    postmarkDay: entry.postmarkDay,
    nextCity: nextDestination && nextDestination.id !== 'landing' ? nextDestination.city || '' : '',
    message: entry.getMessage(),
  };
}
