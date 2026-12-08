/* Bismillah */

/*

StartSection - v26.12 (basic.js Website)

- Starting a project: one command first (npm create basicjs: the page, the components, the examples,
  the handbook and the rules for AI tools in one folder), then the same by hand in three steps:
  get the basic folder, create the page, write start().
  On a wide screen the text of each row is on the left, its code on the right.

Webpage: https://bug7a.github.io/basic.js/

Copyright 2020-2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0

*/

"use strict";

const StartSection = function () {

    const L = SITE.L;
    const T = SITE.T;
    const stacked = (L.mobile || L.tablet) ? 1 : 0;
    const textWidth = stacked ? L.content : Math.round(L.content * 0.36);
    const codeWidth = stacked ? L.content : L.content - textWidth - 48;

    SITE.startSection({ key: "start", gap: stacked ? 36 : 44 });

        SITE.sectionIntro(T.startEyebrow, T.startTitle);

        // GROUP: One command
        StartSection.startRow(stacked, textWidth);

            StartSection.badge(SITE.svg("terminal", SITE.DARK, 18, 2.4));
            SITE.h3(T.quickTitle);
            SITE.text(T.quickText, "100%", 0, 15);

        endGroup();

            SITE.codePanel({ title: "Terminal", code: SAMPLES.createCommand, language: "text", width: codeWidth });

        endGroup();

        // GROUP: By hand (a line over its title: the three steps are the other way)
        VGroup({ width: "100%", height: "auto", align: "left top", gap: stacked ? 22 : 28 });

            Box({ width: "100%", height: 1, color: SITE.LINE });
            SITE.h3(T.byHandTitle);

        endGroup();

        T.steps.forEach(function (step, index) {

            StartSection.startRow(stacked, textWidth);

                StartSection.badge(String(index + 1));
                SITE.h3(step.title);
                SITE.text(step.text, "100%", 0, 15);

            endGroup();

                // The code or the buttons of the step
                if (index == 0) {

                    HGroup({ width: codeWidth, height: "auto", align: stacked ? "left top" : "left center", gap: 12, wrap: 1 });
                    that.elem.style.alignSelf = "center";

                        SITE.button({ text: T.downloadGithub, icon: "github", kind: "dark", onClick: function () { window.open(CONFIG.githubURL, "_blank", "noopener"); } });
                        SITE.button({ text: T.viewSource, icon: "code", kind: "ghost", onClick: function () { window.open(CONFIG.sourceURL, "_blank", "noopener"); } });

                    endGroup();

                } else if (index == 1) {
                    SITE.codePanel({ title: "index.htm", code: SAMPLES.pageTemplate, language: "html", width: codeWidth });
                } else {
                    SITE.codePanel({ title: "app.js", code: SAMPLES.startFunction, language: "js", width: codeWidth });
                }

            endGroup();

        });

    SITE.endSection();

};

// GROUP: A row: its text on the left, its code on the right (or under it on a narrow screen).
// Opens two groups: the row and its text column. Close the column, add the code, then close the row.
StartSection.startRow = function (stacked, textWidth) {

    // GROUP: Row
    HGroup({ width: "100%", height: "auto", align: "left top", gap: stacked ? 18 : 48, wrap: stacked ? 1 : 0 });
    that.clipContent = 0;

        // GROUP: Text
        VGroup({ width: textWidth, height: "auto", align: "left top", gap: 12 });

};

// LABEL: The round mark of a row: its number, or an icon (SVG text)
StartSection.badge = function (content) {

    Label({ text: content, width: 38, height: 38, fontSize: 17, textColor: SITE.DARK, color: SITE.ACCENT, round: 19 });
    that.elem.style.fontFamily = SITE.BOLD;
    that.elem.style.display = "flex";
    that.elem.style.alignItems = "center";
    that.elem.style.justifyContent = "center";

    return that;

};
