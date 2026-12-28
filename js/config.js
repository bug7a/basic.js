/* Bismillah */

/*

basic.js Website - Site Configuration - v26.09

- Tüm site ayarları bu dosyadadır. Metinler: js/texts.js  |  Kod örnekleri: js/samples.js
- All site settings are in this file. Texts: js/texts.js  |  Code samples: js/samples.js

Webpage: https://bug7a.github.io/basic.js/

Copyright 2020-2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0

*/

"use strict";

const CONFIG = {

    // *** BRAND:
    brandName: "basic.js",
    logoFile: "assets/basicjs-ui-library-dark.svg", // Logo (355 x 81), koyu zemin için sürümü / its version for the dark background, relative to this page

    // *** PATHS: (Bu sayfaya göre)
    // Canlı örnekler buradaki basic/basic.min.js ile çalışır. (Site kendi içinden çalışır: basic/ ve comp/ bu klasörde,
    // ana dizindeki _make-standalone.sh ile kopyalanır.)
    rootPath: "./",

    // *** LINKS:
    githubURL: "https://github.com/bug7a/js-components",
    handbookURL: "https://bug7a.github.io/basic.js-handbook/",
    componentsURL: "https://bug7a.github.io/js-components/",
    authorURL: "https://bug7a.github.io/", // the "Buğra Özden" link of the footer
    templatesURL: "https://github.com/bug7a/js-components/tree/main/04-templates",
    toolkitURL: "https://github.com/bug7a/js-components/tree/main/__developer-toolkit",
    // "basic.js'i görün" düğmesi (kaynak kod GitHub'da; bu klasörde sadece .min dosyası var)
    sourceURL: "https://github.com/bug7a/js-components/blob/main/basic/basic.js",

    // *** FACTS: (Tanıtımdaki sayılar. basic.min.js değişince güncelleyin.)
    // basic/basic.min.js: 48.3 KB, gzip: 15.4 KB (v26.12.25)
    sizeGzip: "15 KB",
    // index/catalog.js: 91 bileşen (yayındaki katalogda 90). "90+": yeni bir bileşen gelince hemen eskimez.
    componentCount: "90+",
    // El kitabı sitesinin menüsündeki bölümler (webpage-handbook/js/config.js -> chapters)
    chapterCount: 18,
    license: "Apache 2.0",

    // *** LIVE CODE:
    // Deneme alanında yazmayı bırakınca, sonucun yenilenmesi için beklenen süre (ms)
    autoRunDelay: 700,

    // *** LANGUAGE:
    defaultLanguage: "en", // "tr", "en"
    languageStorageKey: "bjs_lang",

    // *** SEO:
    // The published address of this page (ex: "https://bug7a.github.io/basic.js/"). "": not known yet.
    // With it, the page adds its canonical, hreflang (?lang=tr / ?lang=en) and og:url links.
    // Also write it into og:image in index.htm: link previews do not run JavaScript.
    siteURL: "https://bug7a.github.io/basic.js/",
    ogImage: "assets/og-image.jpg", // The link preview picture (1200 x 630), relative to this page

    // *** BEHAVIOR:
    // Pencere genişliği değişince sayfa yeniden kurulur (ms gecikme ile).
    rebuildOnResizeDelay: 180,

};
