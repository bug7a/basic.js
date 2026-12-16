/* Bismillah */

/*

Scroll Bar - v26.12

UI COMPONENT TEMPLATE
- You can customize, this template code as you need:
- ScrollBar.whenNeeded(box, { contentBox, params, onCreate }): the bar is made only when the box first scrolls.
  For a box that rarely scrolls (the body of a dialog, a list of suggestions): nothing is made before.
- Easy to grab with a mouse (both off by default): bar_wideHitArea: 1 gives the bar the area of bar_mouseOverWidth
  under the mouse, also while it is thin (or hidden); showGrip: 1 draws three small lines on the wide bar (bar_gripColor):
  it can be dragged.


Webpage: https://bug7a.github.io/js-components/

Copyright 2020-2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0



*/

"use strict";

const ScrollBar = function (params = {}) {

    let box = startBox();

    const defaults = {
        scrollableBox: null,
        bar_border: 0,
        bar_round: 3,
        bar_borderColor: "rgba(0, 0, 0, 1)",
        bar_width: 4,
        bar_mouseOverWidth: 4,
        bar_mouseOverColor: "#373836",
        bar_opacity: 0.4,
        bar_mouseOverOpacity: 0.9,
        bar_padding: 2,
        bar_color: "#373836",
        bar_minLength: 16,
        neverHide: 1,
        showDots: 1,
        bar_wideHitArea: 0, // 1: the mouse finds the bar in its wide area (bar_mouseOverWidth), also while it is thin
        showGrip: 0,        // 1: three lines on the bar while it is wide (the mouse on it, a drag)
        bar_gripColor: "rgba(255, 255, 255, 0.9)",
    };

    box.props(defaults, params);

    // --- Private state ---
    const DRAG_LAYER_Z_INDEX = 2147483000; // Sürükleme katmanı: her şeyin üstünde.
    let _fullscreenBox = null;
    let _autoHideTimer = null;
    let _observer = null;
    let _destroyed = false;
    let _eventRemovers = []; // scrollableBox üzerine bağlanan olayların silicileri.

    // Mouse drag state
    // WHY: The scroll position is computed from the mousedown point (start + distance x ratio). Adding the
    //      small step of every mousemove lost the parts under 1 px (scrollTop is rounded) and the first move.
    let _startX = 0;
    let _startY = 0;
    let _startScrollLeft = 0;
    let _startScrollTop = 0;
    let _mouseMoving = false;
    let _dragScrollBar = null; // "top" | "left" | null
    const _isWide = { top: false, left: false }; // the mouse on the bar, or a drag
    let _stopWaitingForMove = null; // the remover of the first mousemove after a drag

    // --- Helpers ---

    const _cancelAutoHide = function () {
        if (_autoHideTimer) {
            clearTimeout(_autoHideTimer);
            _autoHideTimer = null;
        }
    };

    const _scheduleAutoHide = function () {

        _cancelAutoHide();

        // Gizlenmeyecek ise, boşuna zamanlayıcı kurma.
        // WHY: neverHide = 1 iken her scroll olayında 2 sn lik bir timer kuruluyordu.
        if (_destroyed || box.neverHide) return;

        _autoHideTimer = setTimeout(function () {

            _autoHideTimer = null;
            if (_destroyed) return;

            // WHY the wide bar too: a scroll under the mouse (the wheel on the bar) hid the bar the mouse was on.
            if (_mouseMoving || _isWide.top || _isWide.left) {
                _mouseMoving = false;
                _scheduleAutoHide();
                return;
            }

            box.boxScrollBarTop.opacity = 0;
            box.boxScrollBarLeft.opacity = 0;
            box.topRightDot.visible = 0;
            box.bottomLeftDot.visible = 0;
            box.bottomRightDot.visible = 0;

        }, 2000);

    };

    // --- Bar highlight / lowlight ---

    // The opacity a shown bar has: brighter while the mouse is on it or it is dragged.
    const _barOpacity = function (isTop) {
        return _isWide[isTop ? "top" : "left"] ? box.bar_mouseOverOpacity : box.bar_opacity;
    };

    // WHY not bar_opacity: every scroll showed the bars with it, so a bar under the mouse (a drag, the wheel) went dim
    //      and bright again: it flickered.
    const _showBars = function () {
        box.boxScrollBarTop.opacity = _barOpacity(true);
        box.boxScrollBarLeft.opacity = _barOpacity(false);
    };

    const _setBarState = function (isTop, highlight) {

        if (_destroyed) return;

        const bar = isTop ? box.boxScrollBarTop : box.boxScrollBarLeft;
        const prop = isTop ? "width" : "height"; // Barın kalınlığı (uzunluğu değil).

        bar[prop] = highlight ? box.bar_mouseOverWidth : box.bar_width;
        bar.color = highlight ? box.bar_mouseOverColor : box.bar_color;

        _isWide[isTop ? "top" : "left"] = highlight;
        bar.opacity = _barOpacity(isTop);
        _refreshGrip(isTop);

    };

    // --- Grip (showGrip) ---

    const GRIP_LINE_COUNT = 3;
    const GRIP_LINE_GAP = 2;
    const GRIP_MIN_BAR_WIDTH = 6;  // A thinner wide bar has no room for the lines.
    const GRIP_END_ROOM = 6;       // The room the lines leave at the two ends of the bar.

    const _gripLineThickness = function () {
        return (box.bar_mouseOverWidth >= 12) ? 2 : 1;
    };

    // The length of the lines, across the bar: half of its wide thickness.
    const _gripLineLength = function () {
        return Math.max(3, Math.round(box.bar_mouseOverWidth * 0.5));
    };

    // The size of the three lines together, along the bar.
    const _gripSpan = function () {
        return GRIP_LINE_COUNT * _gripLineThickness() + (GRIP_LINE_COUNT - 1) * GRIP_LINE_GAP;
    };

    // The lines show only on a wide bar that is long enough for them.
    const _refreshGrip = function (isVertical) {

        const grip = isVertical ? box.gripTop : box.gripLeft;
        if (!grip) return;

        const bar = isVertical ? box.boxScrollBarTop : box.boxScrollBarLeft;
        const barLength = isVertical ? bar.height : bar.width;
        const hasRoom = (barLength >= _gripSpan() + GRIP_END_ROOM * 2) && (box.bar_mouseOverWidth >= GRIP_MIN_BAR_WIDTH);
        const isShown = _isWide[isVertical ? "top" : "left"] && hasRoom;

        grip.opacity = isShown ? 1 : 0;
        if (isShown) _placeGrip(grip, bar, isVertical);

    };

    // A place in CSS px on the nearest pixel of the screen.
    const _snapToScreen = function (value, ratio) {
        return Math.round(value * ratio) / ratio;
    };

    // The lines in the pixels of the screen, drawn again when they changed (a zoom), in the middle of the wide bar.
    const _placeGrip = function (grip, bar, isVertical) {

        const ratio = window.devicePixelRatio || 1;
        const thickness = Math.max(1, Math.round(_gripLineThickness() * ratio));
        const gap = Math.max(1, Math.round(GRIP_LINE_GAP * ratio));
        const length = Math.max(1, Math.round(_gripLineLength() * ratio));
        const span = GRIP_LINE_COUNT * thickness + (GRIP_LINE_COUNT - 1) * gap;

        if (grip.drawnRatio !== ratio) {
            grip.drawnRatio = ratio;
            grip.elem.innerHTML = _gripSvg(isVertical, thickness, gap, length, span);
        }

        const border = box.bar_border;
        const along = span / ratio;
        const across = length / ratio;
        const barLength = (isVertical ? bar.height : bar.width) - border * 2;
        const barThickness = box.bar_mouseOverWidth - border * 2;
        const alongStart = _snapToScreen((barLength - along) / 2, ratio);
        const acrossStart = _snapToScreen((barThickness - across) / 2, ratio);

        grip.props(isVertical
            ? { width: across, height: along, left: acrossStart, top: alongStart }
            : { width: along, height: across, left: alongStart, top: acrossStart });

    };

    // The SVG of the three lines: one unit is one pixel of the screen, crispEdges puts each edge on a pixel.
    const _gripSvg = function (isVertical, thickness, gap, length, span) {

        const width = isVertical ? length : span;
        const height = isVertical ? span : length;
        let lines = "";

        for (let i = 0; i < GRIP_LINE_COUNT; i++) {
            const at = i * (thickness + gap);
            lines += isVertical
                ? '<rect x="0" y="' + at + '" width="' + length + '" height="' + thickness + '"/>'
                : '<rect x="' + at + '" y="0" width="' + thickness + '" height="' + length + '"/>';
        }

        return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ' + width + " " + height
            + '" preserveAspectRatio="none" shape-rendering="crispEdges" fill="' + box.bar_gripColor
            + '" style="display:block">' + lines + "</svg>";

    };

    // BOX: Three lines in the middle of a bar, across it (≡ on the vertical bar, ||| on the horizontal one): one SVG.
    // WHY one SVG drawn in the pixels of the screen: three boxes of 1 px on a zoomed window (a text size of 125 %: 1 px
    //     is 1.25 pixels of the screen) began at three different parts of a pixel, so one line was thick, one thin.
    const _createGrip = function (bar) {

        let grip = null;

        createIn(bar, function () {
            grip = Box({ left: 0, top: 0, width: 1, height: 1, color: "transparent", opacity: 0 });
        });

        grip.setMotion("opacity 0.2s");
        grip.drawnRatio = 0;
        return grip;

    };

    // --- Wide hit area (bar_wideHitArea) ---

    // BOX: A clear box as wide as the wide bar, over the bar: the mouse finds the bar in it while the bar is thin.
    const _createHitArea = function (isVertical) {

        const thickness = Math.max(box.bar_width, box.bar_mouseOverWidth);

        const hitArea = Box({
            color: "transparent",
            visible: 0,
        });

        if (isVertical) {
            hitArea.props({ right: box.bar_padding, width: thickness });
        } else {
            hitArea.props({ bottom: box.bar_padding, height: thickness });
        }

        return hitArea;

    };

    // The hit area follows the place and the length of its bar.
    const _syncHitArea = function (isVertical) {

        const hitArea = isVertical ? box.hitAreaTop : box.hitAreaLeft;
        if (!hitArea) return;

        const bar = isVertical ? box.boxScrollBarTop : box.boxScrollBarLeft;
        hitArea.visible = bar.visible;
        if (!bar.visible) return;

        if (isVertical) {
            hitArea.top = bar.top;
            hitArea.height = bar.height;
        } else {
            hitArea.left = bar.left;
            hitArea.width = bar.width;
        }

    };

    // The wheel over the hit area scrolls the box under it.
    // WHY: the hit area is not in the box that scrolls, so the wheel stopped there, at the edge of the content.
    const WHEEL_LINE_PX = 16;
    const _scrollByWheel = function (self, event) {

        const elem = box.scrollableBox.elem;
        let unit = 1;
        if (event.deltaMode == 1) unit = WHEEL_LINE_PX;
        if (event.deltaMode == 2) unit = elem.clientHeight;

        elem.scrollLeft += event.deltaX * unit;
        elem.scrollTop += event.deltaY * unit;
        event.preventDefault();

    };

    // --- Placement ---

    const _syncPlacement = function () {

        const parent = box.scrollableBox.containerBox;

        // Sadece üst nesne gerçekten değişmiş ise yeniden ekle.
        // WHY: add() her çağrıldığında appendChild yapıyor. Bu her scroll olayında
        //      DOM düğümünü taşıyor, motion (transition) ları sıfırlıyor ve
        //      kutuyu kardeşlerinin en sonuna atarak z-order u bozuyordu.
        if (parent && box.containerBox != parent) {
            parent.add(box);
        }

        const elem = box.scrollableBox.elem;

        // Overlay, kutunun dış ölçüsüne değil, içerik alanına oturtulur.
        // WHY: basic.js kutuları border-box. Dış ölçü (offsetHeight) kenarlığı da
        //      kapsıyor, ama içerik kenarlık kadar içeride başlıyor. Yol ise
        //      clientHeight ile hesaplanıyordu; aradaki (2 x kenarlık) farkın
        //      tamamı alt boşluğa biniyor, bar yukarıdan 8 px, aşağıdan 10 px
        //      boşluk bırakıyordu. Ayrıca clientWidth/clientHeight, tarayıcının
        //      kendi kaydırma çubuğu payını da dışarıda bırakır.
        box.width = elem.clientWidth;
        box.height = elem.clientHeight;

        box.aline(box.scrollableBox);

        // aline dış kenara hizalar, kenarlık kadar içeri al.
        // NOT: basic.js kenarlığı dört kenara aynı kalınlıkta verir.
        const _borderLeft = elem.clientLeft;
        const _borderTop = elem.clientTop;

        if (!isNaN(box.left)) {
            box.left = box.left + _borderLeft;
        } else if (!isNaN(box.right)) {
            box.right = box.right + _borderLeft;
        }

        if (!isNaN(box.top)) {
            box.top = box.top + _borderTop;
        } else if (!isNaN(box.bottom)) {
            box.bottom = box.bottom + _borderTop;
        }

    };

    // --- Bar geometry ---

    // WHY: on a zoomed page (a text size of 125 %) a box of 419.5 px gives clientHeight 419 and scrollHeight 420 with
    //      nothing under its content (WebKit rounds the two in different ways): 1 px more is not a scroll
    const ROUNDING_PX = 1;

    // Bir barın uzunluğunu ve konumunu hesapla. Görünür olduysa 1 döner.
    const _layoutBar = function (isVertical) {

        const elem = box.scrollableBox.elem;
        const bar = isVertical ? box.boxScrollBarTop : box.boxScrollBarLeft;

        const clientLen = isVertical ? elem.clientHeight : elem.clientWidth;
        const scrollLen = isVertical ? elem.scrollHeight : elem.scrollWidth;
        const scrollPos = isVertical ? elem.scrollTop : elem.scrollLeft;
        const canScroll = isVertical ? (box.scrollableBox.scrollY == 1) : (box.scrollableBox.scrollX == 1);

        const inset = box.bar_width * 2;             // Yolun iki uçtaki boşluğu.
        const trackLen = clientLen - inset * 2;      // Barın hareket edebileceği yolun uzunluğu.
        const maxScroll = scrollLen - clientLen;

        // Kaydırma yok ise gizle.
        // WHY: clientLen / scrollLen 0 olabiliyor (görünmeyen kutu). Bölme NaN üretip
        //      style e "NaNpx" yazıyordu.
        if (!canScroll || clientLen <= 0 || scrollLen <= 0 || maxScroll <= ROUNDING_PX || trackLen < box.bar_minLength) {
            bar.visible = 0;
            return 0;
        }

        let thumbLen = trackLen * (clientLen / scrollLen);

        // En küçük bar uzunluğu.
        // WHY: Çok uzun içeriklerde hesap eksiye düşüyor ve geçersiz bir boyut yazılıyordu.
        if (thumbLen < box.bar_minLength) thumbLen = box.bar_minLength;
        if (thumbLen > trackLen) thumbLen = trackLen;

        // Bar, yolun sonuna tam olarak ulaşmalı.
        const pos = inset + (trackLen - thumbLen) * (scrollPos / maxScroll);

        if (isVertical) {
            bar.height = Math.round(thumbLen);
            bar.top = Math.round(pos);
        } else {
            bar.width = Math.round(thumbLen);
            bar.left = Math.round(pos);
        }

        bar.visible = 1;
        return 1;

    };

    // Barın 1 piksel hareketi, içeriği kaç piksel kaydırır?
    const _dragRatio = function (isVertical) {

        const elem = box.scrollableBox.elem;

        const clientLen = isVertical ? elem.clientHeight : elem.clientWidth;
        const scrollLen = isVertical ? elem.scrollHeight : elem.scrollWidth;
        const thumbLen = isVertical ? box.boxScrollBarTop.height : box.boxScrollBarLeft.width;

        const trackLen = clientLen - box.bar_width * 4;
        const maxScroll = scrollLen - clientLen;
        const travel = trackLen - thumbLen; // Barın gidebileceği toplam yol.

        if (travel <= 0 || maxScroll <= 0) return 0;

        return maxScroll / travel;

    };

    // --- Scroll refresh ---

    box.refreshScroll = function () {

        if (_destroyed || !box.scrollableBox) return;

        _syncPlacement();

        if (!box.neverHide) {
            _showBars();
        }

        _layoutBar(true);  // Dikey
        _layoutBar(false); // Yatay

        _syncHitArea(true);
        _syncHitArea(false);
        _refreshGrip(true);
        _refreshGrip(false);

        box.refreshDotButtons();
        _scheduleAutoHide();

    };

    box.refreshDotButtons = function () {

        if (_destroyed) return;

        // boxScrollBarTop  = dikey (vertical) scrollbar
        // boxScrollBarLeft = yatay (horizontal) scrollbar
        // WHY: showDots kapalı iken eskiden return ediliyordu, açıkken gösterilen
        //      noktalar ekranda kalıyordu. Artık kapalı ise hepsi gizleniyor.
        const vVisible = (box.showDots == 1) && (box.boxScrollBarTop.visible == 1);
        const hVisible = (box.showDots == 1) && (box.boxScrollBarLeft.visible == 1);

        box.topRightDot.visible = vVisible ? 1 : 0;                  // dikey barın üst ucu
        box.bottomLeftDot.visible = hVisible ? 1 : 0;                // yatay barın sol ucu
        box.bottomRightDot.visible = (vVisible || hVisible) ? 1 : 0; // dikey barın alt / yatay barın sağ ucu

    };

    // --- Drag scrolling ---

    const _onDragMove = function (self, event) {

        if (_destroyed || !_dragScrollBar) return;

        _mouseMoving = true;

        const elem = box.scrollableBox.elem;

        if (_dragScrollBar == "left") {
            elem.scrollLeft = _startScrollLeft + (event.clientX - _startX) * _dragRatio(false);
        }

        if (_dragScrollBar == "top") {
            elem.scrollTop = _startScrollTop + (event.clientY - _startY) * _dragRatio(true);
        }

        _scheduleAutoHide();

    };

    // Is the mouse on this bar, or on its wide area? (The layer of the drag must be gone: it covers them.)
    const _isMouseOnBar = function (isTop, event) {

        const elem = (event) ? document.elementFromPoint(event.clientX, event.clientY) : null;
        if (!elem) return false;

        const bar = isTop ? box.boxScrollBarTop : box.boxScrollBarLeft;
        const hitArea = isTop ? box.hitAreaTop : box.hitAreaLeft;
        return bar.elem.contains(elem) || Boolean(hitArea && hitArea.elem.contains(elem));

    };

    // The bar under the mouse is wide, the other one thin.
    const _setBarStatesByMouse = function (event) {
        _setBarState(true, _isMouseOnBar(true, event));
        _setBarState(false, _isMouseOnBar(false, event));
        _scheduleAutoHide();
    };

    // WHY: a drag that ends on the bar leaves it wide, but the mouse was on the layer of the drag: when its next move is
    //      already out of the bar, the browser gives the bar no "mouseout", and it would stay wide.
    const _waitForMoveAfterDrag = function () {

        if (_stopWaitingForMove) _stopWaitingForMove();

        _stopWaitingForMove = box.listenTo(document, "mousemove", function (self, event) {
            _stopWaitingForMove();
            _stopWaitingForMove = null;
            if (!_dragScrollBar) _setBarStatesByMouse(event);
        }, true);

    };

    const _exitDragging = function (self, event) {

        _mouseMoving = false;
        _dragScrollBar = null;

        if (_fullscreenBox) {
            _fullscreenBox.remove();
            _fullscreenBox = null;
        }

        if (_destroyed) return;

        // WHY by the place of the mouse: every bar went thin here, and a mouse that was still on it made it wide again
        //      with its next move (seen in WebKit).
        _setBarStatesByMouse(event);
        if (_isWide.top || _isWide.left) _waitForMoveAfterDrag();

    };

    const _enterDragging = function (event) {

        // Önceki sürükleme katmanı kaldıysa temizle.
        // WHY: Arka arkaya mousedown gelirse, eski tam ekran kutusu sayfanın üstünde
        //      kalıp bütün tıklamaları engelliyordu.
        if (_fullscreenBox) {
            _fullscreenBox.remove();
            _fullscreenBox = null;
        }

        _startX = (event) ? event.clientX : 0;
        _startY = (event) ? event.clientY : 0;
        _startScrollLeft = box.scrollableBox.elem.scrollLeft;
        _startScrollTop = box.scrollableBox.elem.scrollTop;

        _fullscreenBox = Box(0, 0, "100%", "100%", {
            color: "transparent",
            clickable: 1,
        });

        page.add(_fullscreenBox);
        _fullscreenBox.position = "absolute"; // WHY: flex bir kutu içinde oluşturulmuş ise relative kalıyor.
        _fullscreenBox.left = 0;
        _fullscreenBox.top = 0;

        // Sürükleme katmanı her şeyin üstünde olmalı.
        // WHY: ScrollBar, z-index verilmiş bir kutunun (dialog, menü, açılır liste) içinde ise
        //      katman onun altında kalıyor, mousemove kutuya gidiyor ve bar sürüklenemiyordu.
        //      Katman yalnızca sürükleme boyunca yaşıyor, saydam ve mouseup ta siliniyor.
        _fullscreenBox.elem.style.zIndex = String(DRAG_LAYER_Z_INDEX);

        _fullscreenBox.on("mousemove", _onDragMove);
        _fullscreenBox.on("mouseup", _exitDragging);
        _fullscreenBox.on("mouseleave", _exitDragging);

    };

    // --- DOM construction ---

    box.color = "transparent";
    box.setMotion("opacity 0.2s");

    box.boxScrollBarTop = Box({
        right: box.bar_padding,
        border: box.bar_border,
        borderColor: box.bar_borderColor,
        round: box.bar_round,
        width: box.bar_width,
        color: box.bar_color,
        opacity: box.bar_opacity,
        visible: 0,
    });
    box.boxScrollBarTop.setMotion("width 0.2s, opacity 0.2s");

    box.boxScrollBarLeft = Box({
        bottom: box.bar_padding,
        border: box.bar_border,
        borderColor: box.bar_borderColor,
        round: box.bar_round,
        height: box.bar_width,
        color: box.bar_color,
        opacity: box.bar_opacity,
        visible: 0,
    });
    box.boxScrollBarLeft.setMotion("height 0.2s, opacity 0.2s");

    const _dotDefaults = {
        width: box.bar_width,
        height: box.bar_width,
        color: box.bar_color,
        opacity: box.bar_opacity,
        round: box.bar_width,
        visible: 0,
    };

    box.topRightDot = Box({ ..._dotDefaults, right: box.bar_padding, top: 2 });
    box.bottomRightDot = Box({ ..._dotDefaults, right: box.bar_padding, bottom: 2 });
    box.bottomLeftDot = Box({ ..._dotDefaults, left: 2, bottom: box.bar_padding });

    // WHY only with their params: a page that does not ask for them gets the same objects as before.
    if (box.showGrip) {
        box.gripTop = _createGrip(box.boxScrollBarTop);
        box.gripLeft = _createGrip(box.boxScrollBarLeft);
    }

    // (made last: over the bars and the dots)
    if (box.bar_wideHitArea) {
        box.hitAreaTop = _createHitArea(true);
        box.hitAreaLeft = _createHitArea(false);
    }

    endBox();

    // --- Init ---

    box.position = "absolute";

    // Kaydırılacak kutu verilmemiş ise, hiçbir şey bağlama.
    // WHY: Eskiden "Cannot read properties of null" hatası veriyordu.
    if (!box.scrollableBox) {
        println("ScrollBar: scrollableBox is required. ScrollBar({ scrollableBox: myBox })", "error");
        box.refreshScroll = function () {};
        box.refreshDotButtons = function () {};
        box.destroy = function () { box.remove(); };
        makeBasicObject(box);
        return box;
    }

    box.refreshScroll();

    box.scrollableBox.onResize(box.refreshScroll);
    page.onResize(box.refreshScroll);

    // Olay silicilerini sakla. WHY: box.remove() sırasında geri alınmaları gerekiyor.
    _eventRemovers.push(box.scrollableBox.on("scroll", box.refreshScroll));
    _eventRemovers.push(box.scrollableBox.on("wheel", box.refreshScroll));

    // Bar interactivity
    box.boxScrollBarTop.clickable = 1;
    box.boxScrollBarLeft.clickable = 1;

    box.boxScrollBarTop.on("mouseover", function () {
        _setBarState(true, true);
        _cancelAutoHide();
    });

    box.boxScrollBarTop.on("mouseout", function () {
        if (_dragScrollBar != "top") _setBarState(true, false);
        _scheduleAutoHide();
    });

    box.boxScrollBarTop.on("mousedown", function (self, event) {
        if (event && event.preventDefault) event.preventDefault(); // WHY: sürüklerken metin seçilmesin.
        _dragScrollBar = "top";
        _setBarState(true, true);
        _enterDragging(event);
    });

    box.boxScrollBarLeft.on("mouseover", function () {
        _setBarState(false, true);
        _cancelAutoHide();
    });

    box.boxScrollBarLeft.on("mouseout", function () {
        if (_dragScrollBar != "left") _setBarState(false, false);
        _scheduleAutoHide();
    });

    box.boxScrollBarLeft.on("mousedown", function (self, event) {
        if (event && event.preventDefault) event.preventDefault();
        _dragScrollBar = "left";
        _setBarState(false, true);
        _enterDragging(event);
    });

    // The hit areas do what their bars do (the bars are under them).
    const _listenToHitArea = function (hitArea, isTop) {

        if (!hitArea) return;

        const dragName = isTop ? "top" : "left";
        hitArea.clickable = 1;

        hitArea.on("mouseover", function () {
            _setBarState(isTop, true);
            _cancelAutoHide();
        });

        hitArea.on("mouseout", function () {
            if (_dragScrollBar != dragName) _setBarState(isTop, false);
            _scheduleAutoHide();
        });

        hitArea.on("mousedown", function (self, event) {
            if (event && event.preventDefault) event.preventDefault();
            _dragScrollBar = dragName;
            _setBarState(isTop, true);
            _enterDragging(event);
        });

        hitArea.on("wheel", _scrollByWheel);

    };

    _listenToHitArea(box.hitAreaTop, true);
    _listenToHitArea(box.hitAreaLeft, false);

    // Scroll alanı hover
    _eventRemovers.push(box.scrollableBox.on("mouseover", function () {
        _showBars();
        box.refreshDotButtons();
        _scheduleAutoHide();
    }));

    _eventRemovers.push(box.scrollableBox.on("mouseleave", function () {
        // Sürükleme sürüyor ise iptal etme.
        // WHY: mousedown da açılan tam ekran katman, scrollableBox a mouseleave
        //      attırıyor ve sürükleme daha ilk harekette kesiliyordu.
        if (!_fullscreenBox) _dragScrollBar = null;
        _scheduleAutoHide();
    }));

    // --- MutationObserver ---

    const _contentElem = box.scrollableBox.elem;
    let _lastScrollHeight = _contentElem.scrollHeight;
    let _lastScrollWidth = _contentElem.scrollWidth;

    // The bar follows the content when its size changed.
    const _refreshIfContentResized = function () {

        if (_destroyed) return;

        // Yatay değişim de izlenmeli.
        // WHY: Sadece scrollHeight kontrol ediliyordu, içerik yana büyüyünce
        //      yatay bar güncellenmiyordu.
        if (_contentElem.scrollHeight == _lastScrollHeight && _contentElem.scrollWidth == _lastScrollWidth) return;

        _lastScrollHeight = _contentElem.scrollHeight;
        _lastScrollWidth = _contentElem.scrollWidth;
        box.refreshScroll();

    };

    _observer = new MutationObserver(_refreshIfContentResized);

    _observer.observe(_contentElem, {
        childList: true,
        subtree: true,
        characterData: true,
        // WHY: basic.js changes the size of an object in its style (content.height = 800): without it the bar
        //      kept the old length until the next scroll.
        attributes: true,
        attributeFilter: ["style", "class"],
    });

    // --- Late loads ---

    // A font or a picture that comes later makes the content taller or wider without a change of the DOM.
    // WHY: the observer did not see it: at a phone width the texts of a sample wrapped again when their font came (the
    //      content 937 -> 996 px), and the bar kept the length of its first measure until the first scroll.
    if (document.fonts) box.listenTo(document.fonts, "loadingdone", _refreshIfContentResized);
    box.listenTo(_contentElem, "load", _refreshIfContentResized, true); // WHY capture: the load of a picture does not bubble

    // --- Cleanup ---

    const _superRemove = box.remove.bind(box);

    box.remove = function () {

        if (_destroyed) return; // WHY: iki kez silinince hata veriyordu.
        _destroyed = true;

        _cancelAutoHide();
        _exitDragging();

        if (_observer) {
            _observer.disconnect();
            _observer = null;
        }

        // scrollableBox a bağlanan olayları geri al.
        // WHY: Bunlar kalınca, ScrollBar silindikten sonraki her scroll / wheel / hover
        //      olayı silinmiş nesneye dokunup hata veriyordu.
        for (let i = 0; i < _eventRemovers.length; i++) {
            _eventRemovers[i]();
        }
        _eventRemovers = [];

        box.scrollableBox.remove_onResize(box.refreshScroll);
        page.remove_onResize(box.refreshScroll);

        _superRemove();

        // NOT: box = null yapılmıyor. WHY: Bütün closure lar box a bakıyor,
        //      null yapılınca kalan olaylar hata veriyordu. _destroyed yeterli.

    };

    box.destroy = function () {
        box.remove();
    };

    makeBasicObject(box);
    return box;
};

// The bar is made the first time the box scrolls, a frame after a change of its size or of the size of its content
// (or after check()); then the bar follows the box by itself. Before that only a watcher of the size is there.
// WHY: a component that scrolls only now and then (a dialog, a side panel, a legend) made a bar for every one of
//     them: 0.1 - 0.3 ms and 6 elements each, three times the making of a small dialog.
// WHY a frame later: a bar made in the callback of a resize made the browser warn of a ResizeObserver loop.
// options: contentBox (a box in it that grows with the content), params (of ScrollBar), onCreate(bar).
// USAGE: const watch = ScrollBar.whenNeeded(box.list, { params: { bar_color: "#CFCFCD" }, onCreate: (bar) => { box.scrollBar = bar; } });
//        watch.check(); // after a change of the content that the watchers do not see
ScrollBar.whenNeeded = function (scrollableBox, options = {}) {

    const watch = { bar: null };
    let isQueued = false;

    const scrolls = function () {
        const elem = scrollableBox.elem;
        return (elem.scrollHeight > elem.clientHeight + 1) || (elem.scrollWidth > elem.clientWidth + 1);
    };

    const look = function () {
        isQueued = false;
        if (!scrollableBox.elem.isConnected) return; // (removed, or not on the page yet)
        if (watch.bar) {
            watch.bar.refreshScroll();
            return;
        }
        if (!scrolls()) return;
        watch.bar = createIn(scrollableBox.containerBox, function () {
            return ScrollBar(Object.assign({ scrollableBox: scrollableBox }, options.params));
        });
        if (options.onCreate) options.onCreate(watch.bar);
    };

    watch.check = function () {
        if (isQueued) return;
        isQueued = true;
        requestAnimationFrame(look);
    };

    scrollableBox.onResize(watch.check);
    if (options.contentBox) options.contentBox.onResize(watch.check);
    watch.check();
    return watch;
};
