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

const POSTCARD_FALLBACK_NOTES = [
  {
    stickerKind: 'cookie',
    stickerUrl: _static`img/postcards/sticker_cookie.svg`,
    getMessage: () => _msg`postcard_fallback_note_1`,
  },
  {
    stickerKind: 'santa',
    stickerUrl: _static`img/postcards/sticker_santa.svg`,
    getMessage: () => _msg`postcard_fallback_note_2`,
  },
  {
    stickerKind: 'rudolph',
    stickerUrl: _static`img/postcards/sticker_rudolph.svg`,
    getMessage: () => _msg`postcard_fallback_note_3`,
  },
  {
    stickerKind: 'sleigh',
    stickerUrl: _static`img/postcards/sticker_sleigh.svg`,
    getMessage: () => _msg`postcard_fallback_note_4`,
  },
  {
    stickerKind: 'presents',
    stickerUrl: _static`img/postcards/sticker_presents.svg`,
    getMessage: () => _msg`postcard_fallback_note_5`,
  },
];

const NON_CITY_STOP_IDS = new Set(['takeoff', 'landing']);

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
  auckland: {
    id: 'auckland',
    frontUrl: _static`img/postcards/auckland.webp`,
    frontSmallUrl: _static`img/postcards/auckland_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_auckland`,
  },
  vladivostok: {
    id: 'vladivostok',
    frontUrl: _static`img/postcards/vladivostok.webp`,
    frontSmallUrl: _static`img/postcards/vladivostok_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_vladivostok`,
  },
  'chichi-jima_island': {
    id: 'chichi-jima_island',
    frontUrl: _static`img/postcards/chichi-jima_island.webp`,
    frontSmallUrl: _static`img/postcards/chichi-jima_island_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_chichi-jima_island`,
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
  melbourne: {
    id: 'melbourne',
    frontUrl: _static`img/postcards/melbourne.webp`,
    frontSmallUrl: _static`img/postcards/melbourne_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_melbourne`,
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
  ambon: {
    id: 'ambon',
    frontUrl: _static`img/postcards/ambon.webp`,
    frontSmallUrl: _static`img/postcards/ambon_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_ambon`,
  },
  fuji: {
    id: 'fuji',
    frontUrl: _static`img/postcards/fuji.webp`,
    frontSmallUrl: _static`img/postcards/fuji_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_fuji`,
  },
  yokohama: {
    id: 'yokohama',
    frontUrl: _static`img/postcards/yokohama.webp`,
    frontSmallUrl: _static`img/postcards/yokohama_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_yokohama`,
  },
  pyongyang: {
    id: 'pyongyang',
    frontUrl: _static`img/postcards/pyongyang.webp`,
    frontSmallUrl: _static`img/postcards/pyongyang_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_pyongyang`,
  },
  yakutsk: {
    id: 'yakutsk',
    frontUrl: _static`img/postcards/yakutsk.webp`,
    frontSmallUrl: _static`img/postcards/yakutsk_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_yakutsk`,
  },
  irkutsk: {
    id: 'irkutsk',
    frontUrl: _static`img/postcards/irkutsk.webp`,
    frontSmallUrl: _static`img/postcards/irkutsk_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_irkutsk`,
  },
  chongqing: {
    id: 'chongqing',
    frontUrl: _static`img/postcards/chongqing.webp`,
    frontSmallUrl: _static`img/postcards/chongqing_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_chongqing`,
  },
  shanghai: {
    id: 'shanghai',
    frontUrl: _static`img/postcards/shanghai.webp`,
    frontSmallUrl: _static`img/postcards/shanghai_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_shanghai`,
  },
  changsha: {
    id: 'changsha',
    frontUrl: _static`img/postcards/changsha.webp`,
    frontSmallUrl: _static`img/postcards/changsha_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_changsha`,
  },
  kowloon: {
    id: 'kowloon',
    frontUrl: _static`img/postcards/kowloon.webp`,
    frontSmallUrl: _static`img/postcards/kowloon_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_kowloon`,
  },
  taipei: {
    id: 'taipei',
    frontUrl: _static`img/postcards/taipei.webp`,
    frontSmallUrl: _static`img/postcards/taipei_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_taipei`,
  },
  denpasar: {
    id: 'denpasar',
    frontUrl: _static`img/postcards/denpasar.webp`,
    frontSmallUrl: _static`img/postcards/denpasar_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_denpasar`,
  },
  broome: {
    id: 'broome',
    frontUrl: _static`img/postcards/broome.webp`,
    frontSmallUrl: _static`img/postcards/broome_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_broome`,
  },
  the_settlement: {
    id: 'the_settlement',
    frontUrl: _static`img/postcards/the_settlement.webp`,
    frontSmallUrl: _static`img/postcards/the_settlement_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_the_settlement`,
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
  ho_chi_minh_city: {
    id: 'ho_chi_minh_city',
    frontUrl: _static`img/postcards/ho_chi_minh_city.webp`,
    frontSmallUrl: _static`img/postcards/ho_chi_minh_city_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_ho_chi_minh_city`,
  },
  lhasa: {
    id: 'lhasa',
    frontUrl: _static`img/postcards/lhasa.webp`,
    frontSmallUrl: _static`img/postcards/lhasa_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_lhasa`,
  },
  astana: {
    id: 'astana',
    frontUrl: _static`img/postcards/astana.webp`,
    frontSmallUrl: _static`img/postcards/astana_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_astana`,
  },
  bishkek: {
    id: 'bishkek',
    frontUrl: _static`img/postcards/bishkek.webp`,
    frontSmallUrl: _static`img/postcards/bishkek_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_bishkek`,
  },
  dushanbe: {
    id: 'dushanbe',
    frontUrl: _static`img/postcards/dushanbe.webp`,
    frontSmallUrl: _static`img/postcards/dushanbe_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_dushanbe`,
  },
  mount_everest: {
    id: 'mount_everest',
    frontUrl: _static`img/postcards/mount_everest.webp`,
    frontSmallUrl: _static`img/postcards/mount_everest_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_mount_everest`,
  },
  chiang_mai: {
    id: 'chiang_mai',
    frontUrl: _static`img/postcards/chiang_mai.webp`,
    frontSmallUrl: _static`img/postcards/chiang_mai_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_chiang_mai`,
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
  karachi: {
    id: 'karachi',
    frontUrl: _static`img/postcards/karachi.webp`,
    frontSmallUrl: _static`img/postcards/karachi_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_karachi`,
  },
  islamabad: {
    id: 'islamabad',
    frontUrl: _static`img/postcards/islamabad.webp`,
    frontSmallUrl: _static`img/postcards/islamabad_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_islamabad`,
  },
  zarafshan: {
    id: 'zarafshan',
    frontUrl: _static`img/postcards/zarafshan.webp`,
    frontSmallUrl: _static`img/postcards/zarafshan_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_zarafshan`,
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
  abu_dhabi: {
    id: 'abu_dhabi',
    frontUrl: _static`img/postcards/abu_dhabi.webp`,
    frontSmallUrl: _static`img/postcards/abu_dhabi_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_abu_dhabi`,
  },
  'saint-denis': {
    id: 'saint-denis',
    frontUrl: _static`img/postcards/saint-denis.webp`,
    frontSmallUrl: _static`img/postcards/saint-denis_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_saint-denis`,
  },
  prince_edward_islands: {
    id: 'prince_edward_islands',
    frontUrl: _static`img/postcards/prince_edward_islands.webp`,
    frontSmallUrl: _static`img/postcards/prince_edward_islands_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_prince_edward_islands`,
  },
  taolagnaro: {
    id: 'taolagnaro',
    frontUrl: _static`img/postcards/taolagnaro.webp`,
    frontSmallUrl: _static`img/postcards/taolagnaro_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_taolagnaro`,
  },
  antananarivo: {
    id: 'antananarivo',
    frontUrl: _static`img/postcards/antananarivo.webp`,
    frontSmallUrl: _static`img/postcards/antananarivo_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_antananarivo`,
  },
  nairobi: {
    id: 'nairobi',
    frontUrl: _static`img/postcards/nairobi.webp`,
    frontSmallUrl: _static`img/postcards/nairobi_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_nairobi`,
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
  rovaniemi: {
    id: 'rovaniemi',
    frontUrl: _static`img/postcards/rovaniemi.webp`,
    frontSmallUrl: _static`img/postcards/rovaniemi_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_rovaniemi`,
  },
  helsinki: {
    id: 'helsinki',
    frontUrl: _static`img/postcards/helsinki.webp`,
    frontSmallUrl: _static`img/postcards/helsinki_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_helsinki`,
  },
  tartu: {
    id: 'tartu',
    frontUrl: _static`img/postcards/tartu.webp`,
    frontSmallUrl: _static`img/postcards/tartu_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_tartu`,
  },
  riga: {
    id: 'riga',
    frontUrl: _static`img/postcards/riga.webp`,
    frontSmallUrl: _static`img/postcards/riga_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_riga`,
  },
  kaunas: {
    id: 'kaunas',
    frontUrl: _static`img/postcards/kaunas.webp`,
    frontSmallUrl: _static`img/postcards/kaunas_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_kaunas`,
  },
  gomel: {
    id: 'gomel',
    frontUrl: _static`img/postcards/gomel.webp`,
    frontSmallUrl: _static`img/postcards/gomel_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_gomel`,
  },
  odessa: {
    id: 'odessa',
    frontUrl: _static`img/postcards/odessa.webp`,
    frontSmallUrl: _static`img/postcards/odessa_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_odessa`,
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
  beirut: {
    id: 'beirut',
    frontUrl: _static`img/postcards/beirut.webp`,
    frontSmallUrl: _static`img/postcards/beirut_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_beirut`,
  },
  damascus: {
    id: 'damascus',
    frontUrl: _static`img/postcards/damascus.webp`,
    frontSmallUrl: _static`img/postcards/damascus_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_damascus`,
  },
  jerusalem: {
    id: 'jerusalem',
    frontUrl: _static`img/postcards/jerusalem.webp`,
    frontSmallUrl: _static`img/postcards/jerusalem_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_jerusalem`,
  },
  alexandria: {
    id: 'alexandria',
    frontUrl: _static`img/postcards/alexandria.webp`,
    frontSmallUrl: _static`img/postcards/alexandria_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_alexandria`,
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
  lagos: {
    id: 'lagos',
    frontUrl: _static`img/postcards/lagos.webp`,
    frontSmallUrl: _static`img/postcards/lagos_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_lagos`,
  },
  abuja: {
    id: 'abuja',
    frontUrl: _static`img/postcards/abuja.webp`,
    frontSmallUrl: _static`img/postcards/abuja_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_abuja`,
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
  tirana: {
    id: 'tirana',
    frontUrl: _static`img/postcards/tirana.webp`,
    frontSmallUrl: _static`img/postcards/tirana_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_tirana`,
  },
  belgrade: {
    id: 'belgrade',
    frontUrl: _static`img/postcards/belgrade.webp`,
    frontSmallUrl: _static`img/postcards/belgrade_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_belgrade`,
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
  salzburg: {
    id: 'salzburg',
    frontUrl: _static`img/postcards/salzburg.webp`,
    frontSmallUrl: _static`img/postcards/salzburg_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_salzburg`,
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
  stockholm: {
    id: 'stockholm',
    frontUrl: _static`img/postcards/stockholm.webp`,
    frontSmallUrl: _static`img/postcards/stockholm_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_stockholm`,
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
  luxembourg: {
    id: 'luxembourg',
    frontUrl: _static`img/postcards/luxembourg.webp`,
    frontSmallUrl: _static`img/postcards/luxembourg_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_luxembourg`,
  },
  monte_carlo: {
    id: 'monte_carlo',
    frontUrl: _static`img/postcards/monte_carlo.webp`,
    frontSmallUrl: _static`img/postcards/monte_carlo_1200.webp`,
    postmarkDay: 24,
    getMessage: () => _msg`postcard_note_monte_carlo`,
  },
  essaouira: {
    id: 'essaouira',
    frontUrl: _static`img/postcards/essaouira.webp`,
    frontSmallUrl: _static`img/postcards/essaouira_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_essaouira`,
  },
  koudougou: {
    id: 'koudougou',
    frontUrl: _static`img/postcards/koudougou.webp`,
    frontSmallUrl: _static`img/postcards/koudougou_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_koudougou`,
  },
  accra: {
    id: 'accra',
    frontUrl: _static`img/postcards/accra.webp`,
    frontSmallUrl: _static`img/postcards/accra_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_accra`,
  },
  dakar: {
    id: 'dakar',
    frontUrl: _static`img/postcards/dakar.webp`,
    frontSmallUrl: _static`img/postcards/dakar_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_dakar`,
  },
  lisbon: {
    id: 'lisbon',
    frontUrl: _static`img/postcards/lisbon.webp`,
    frontSmallUrl: _static`img/postcards/lisbon_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_lisbon`,
  },
  bilbao: {
    id: 'bilbao',
    frontUrl: _static`img/postcards/bilbao.webp`,
    frontSmallUrl: _static`img/postcards/bilbao_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_bilbao`,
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
  swansea: {
    id: 'swansea',
    frontUrl: _static`img/postcards/swansea.webp`,
    frontSmallUrl: _static`img/postcards/swansea_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_swansea`,
  },
  liverpool: {
    id: 'liverpool',
    frontUrl: _static`img/postcards/liverpool.webp`,
    frontSmallUrl: _static`img/postcards/liverpool_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_liverpool`,
  },
  edinburgh: {
    id: 'edinburgh',
    frontUrl: _static`img/postcards/edinburgh.webp`,
    frontSmallUrl: _static`img/postcards/edinburgh_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_edinburgh`,
  },
  dublin: {
    id: 'dublin',
    frontUrl: _static`img/postcards/dublin.webp`,
    frontSmallUrl: _static`img/postcards/dublin_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_dublin`,
  },
  belfast: {
    id: 'belfast',
    frontUrl: _static`img/postcards/belfast.webp`,
    frontSmallUrl: _static`img/postcards/belfast_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_belfast`,
  },
  grytviken: {
    id: 'grytviken',
    frontUrl: _static`img/postcards/grytviken.webp`,
    frontSmallUrl: _static`img/postcards/grytviken_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_grytviken`,
  },
  punta_arenas: {
    id: 'punta_arenas',
    frontUrl: _static`img/postcards/punta_arenas.webp`,
    frontSmallUrl: _static`img/postcards/punta_arenas_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_punta_arenas`,
  },
  buenos_aires: {
    id: 'buenos_aires',
    frontUrl: _static`img/postcards/buenos_aires.webp`,
    frontSmallUrl: _static`img/postcards/buenos_aires_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_buenos_aires`,
  },
  cordoba: {
    id: 'cordoba',
    frontUrl: _static`img/postcards/cordoba.webp`,
    frontSmallUrl: _static`img/postcards/cordoba_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_cordoba`,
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
  bogota: {
    id: 'bogota',
    frontUrl: _static`img/postcards/bogota.webp`,
    frontSmallUrl: _static`img/postcards/bogota_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_bogota`,
  },
  coco_solo: {
    id: 'coco_solo',
    frontUrl: _static`img/postcards/coco_solo.webp`,
    frontSmallUrl: _static`img/postcards/coco_solo_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_coco_solo`,
  },
  charleston: {
    id: 'charleston',
    frontUrl: _static`img/postcards/charleston.webp`,
    frontSmallUrl: _static`img/postcards/charleston_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_charleston`,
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
  ottawa: {
    id: 'ottawa',
    frontUrl: _static`img/postcards/ottawa.webp`,
    frontSmallUrl: _static`img/postcards/ottawa_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_ottawa`,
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
  toronto: {
    id: 'toronto',
    frontUrl: _static`img/postcards/toronto.webp`,
    frontSmallUrl: _static`img/postcards/toronto_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_toronto`,
  },
  sault_ste_marie: {
    id: 'sault_ste_marie',
    frontUrl: _static`img/postcards/sault_ste_marie.webp`,
    frontSmallUrl: _static`img/postcards/sault_ste_marie_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_sault_ste_marie`,
  },
  nashville: {
    id: 'nashville',
    frontUrl: _static`img/postcards/nashville.webp`,
    frontSmallUrl: _static`img/postcards/nashville_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_nashville`,
  },
  new_orleans: {
    id: 'new_orleans',
    frontUrl: _static`img/postcards/new_orleans.webp`,
    frontSmallUrl: _static`img/postcards/new_orleans_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_new_orleans`,
  },
  chicago: {
    id: 'chicago',
    frontUrl: _static`img/postcards/chicago.webp`,
    frontSmallUrl: _static`img/postcards/chicago_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_chicago`,
  },
  monterrey: {
    id: 'monterrey',
    frontUrl: _static`img/postcards/monterrey.webp`,
    frontSmallUrl: _static`img/postcards/monterrey_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_monterrey`,
  },
  guadalajara: {
    id: 'guadalajara',
    frontUrl: _static`img/postcards/guadalajara.webp`,
    frontSmallUrl: _static`img/postcards/guadalajara_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_guadalajara`,
  },
  mexico_city: {
    id: 'mexico_city',
    frontUrl: _static`img/postcards/mexico_city.webp`,
    frontSmallUrl: _static`img/postcards/mexico_city_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_mexico_city`,
  },
  cabo_san_lucas: {
    id: 'cabo_san_lucas',
    frontUrl: _static`img/postcards/cabo_san_lucas.webp`,
    frontSmallUrl: _static`img/postcards/cabo_san_lucas_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_cabo_san_lucas`,
  },
  el_paso: {
    id: 'el_paso',
    frontUrl: _static`img/postcards/el_paso.webp`,
    frontSmallUrl: _static`img/postcards/el_paso_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_el_paso`,
  },
  roswell: {
    id: 'roswell',
    frontUrl: _static`img/postcards/roswell.webp`,
    frontSmallUrl: _static`img/postcards/roswell_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_roswell`,
  },
  colorado_springs: {
    id: 'colorado_springs',
    frontUrl: _static`img/postcards/colorado_springs.webp`,
    frontSmallUrl: _static`img/postcards/colorado_springs_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_colorado_springs`,
  },
  boulder: {
    id: 'boulder',
    frontUrl: _static`img/postcards/boulder.webp`,
    frontSmallUrl: _static`img/postcards/boulder_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_boulder`,
  },
  phoenix: {
    id: 'phoenix',
    frontUrl: _static`img/postcards/phoenix.webp`,
    frontSmallUrl: _static`img/postcards/phoenix_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_phoenix`,
  },
  tucson: {
    id: 'tucson',
    frontUrl: _static`img/postcards/tucson.webp`,
    frontSmallUrl: _static`img/postcards/tucson_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_tucson`,
  },
  los_angeles: {
    id: 'los_angeles',
    frontUrl: _static`img/postcards/los_angeles.webp`,
    frontSmallUrl: _static`img/postcards/los_angeles_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_los_angeles`,
  },
  las_vegas: {
    id: 'las_vegas',
    frontUrl: _static`img/postcards/las_vegas.webp`,
    frontSmallUrl: _static`img/postcards/las_vegas_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_las_vegas`,
  },
  yosemite: {
    id: 'yosemite',
    frontUrl: _static`img/postcards/yosemite.webp`,
    frontSmallUrl: _static`img/postcards/yosemite_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_yosemite`,
  },
  san_francisco: {
    id: 'san_francisco',
    frontUrl: _static`img/postcards/san_francisco.webp`,
    frontSmallUrl: _static`img/postcards/san_francisco_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_san_francisco`,
  },
  redding: {
    id: 'redding',
    frontUrl: _static`img/postcards/redding.webp`,
    frontSmallUrl: _static`img/postcards/redding_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_redding`,
  },
  portland: {
    id: 'portland',
    frontUrl: _static`img/postcards/portland.webp`,
    frontSmallUrl: _static`img/postcards/portland_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_portland`,
  },
  seattle: {
    id: 'seattle',
    frontUrl: _static`img/postcards/seattle.webp`,
    frontSmallUrl: _static`img/postcards/seattle_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_seattle`,
  },
  lihue: {
    id: 'lihue',
    frontUrl: _static`img/postcards/lihue.webp`,
    frontSmallUrl: _static`img/postcards/lihue_1200.webp`,
    postmarkDay: 25,
    getMessage: () => _msg`postcard_note_lihue`,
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

/**
 * Computes a stable unsigned hash for a stop ID so each unsupported city consistently picks the
 * same fallback note across clicks and sessions.
 * @param {string} id
 * @return {number}
 */
function hashStopId(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Derives Santa's flight date (Dec 24 or Dec 25) from a destination's arrival timestamp.
 * @param {!Object} destination
 * @return {number}
 */
function postmarkDayForDestination(destination) {
  if (typeof destination.arrival === 'number' && Number.isFinite(destination.arrival) && destination.arrival > 0) {
    const tzOffsetSec = (destination.details && typeof destination.details.timezone === 'number')
      ? destination.details.timezone
      : 0;
    const day = new Date(destination.arrival + tzOffsetSec * 1000).getUTCDate();
    if (day === 24 || day === 25) {
      return day;
    }
  }
  return 24;
}

/**
 * Returns a note-only cardstock object for a visited route stop that does not have a dedicated
 * postcard this year, or null for non-city endpoints (North Pole takeoff/landing).
 * @param {?Object} destination Route destination object from `santa_<lang>.json`
 * @param {?Object=} nextDestination The following stop on the route, used for Santa's
 *     "Off to <city> next!" line. Omitted when there is none or it's the North Pole landing.
 * @return {?Object}
 */
export function getFallbackNoteForDestination(destination, nextDestination = null) {
  if (!destination || !destination.id || NON_CITY_STOP_IDS.has(destination.id)) {
    return null;
  }
  const city = destination.city || '';
  const variant = POSTCARD_FALLBACK_NOTES[hashStopId(destination.id) % POSTCARD_FALLBACK_NOTES.length];
  return {
    id: destination.id,
    city,
    region: destination.region || '',
    postmarkDay: postmarkDayForDestination(destination),
    nextCity: nextDestination && nextDestination.id !== 'landing' ? nextDestination.city || '' : '',
    message: variant.getMessage().replace('{city}', city),
    stickerKind: variant.stickerKind,
    stickerUrl: variant.stickerUrl,
    noteOnly: true,
  };
}
