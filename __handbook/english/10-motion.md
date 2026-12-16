# basic.js — Motion (Movement and Animations)

In the basic.js library, the `Motion` mechanism is used to change the positions, sizes, or colors of any GUI object (Box, Button, Icon, etc.) with slow and aesthetic transitions (fluidly) instead of changing them instantly (harshly).

---

## Starting Motion

An animation command first defines which properties will change in "what duration" as a rule and is given to the object with `.setMotion()`.

```javascript
const start = function () {

    HGroup();

        const box = Box({ 
            width: 120, 
            height: 120, 
            color: "orangered" 
        });
        
        // Make a fluid (soft) transition in 0.3 seconds whenever any change occurs.
        box.setMotion("left 0.3s, top 0.3s, width 0.3s, height 0.3s");

        box.on("click", function() {
            
            // When width and height are changed harshly via code, .setMotion intervenes and applies an animation.
            box.width += 50;
            box.height += 50;

        });

    endGroup();

}
```

---

## Motion Methods

The main animation controls added to base-level objects are as follows:

### `.setMotion(rule_string)`
Takes the general CSS (transition) command string applied to the object.
- Example: `box.setMotion("all 0.5s")` (All properties change in half a second)
- Example: `box.setMotion("opacity 0.2s, background-color 1s")`

### `.withMotion(function)`
It is a smart function that is run once with a small timestamp to handle animations that usually consist of multiple CSS variables or are added instantly (to prevent browser bugs).

```javascript
const start = function () {

    HGroup();

        const box = Box({ 
            width: 120, 
            height: 120, 
            color: "orangered",
            opacity: 0
        });
        
        box.setMotion("opacity 0.2s");
        box.withMotion(function(self) {
            self.opacity = 1;
        });

    endGroup();

}
```

### `.dontMotion()`
It is a function that allows an animated object to temporarily remove the animation when it wants to perform an event instantly/harshly.

```javascript
// These operations will be applied slowly and smoothly (due to previous .setMotion settings)
box.width = 200;

// However, its position needs to CHANGE immediately, jumping instantly without animation
box.dontMotion();
box.left = 10;
```

---

## Examples

### Example 1: Show / Hide Pop-up Box Design
Pulling a structure that was initially created on the screen but is invisible (opacity = 0) from bottom to top and making it visible.

```javascript
let box = null;

const start = function () {

    page.color = Black(0.8);

    HGroup();
    
        box = Box({
            width: 300,
            height: 200,
            color: "white"
        });

    endGroup();
        
    // Initial values (Bottom and transparent)
    box.opacity = 0;
    box.css = { transform: "translateY(150px)" };

    // We specify which properties will change with animation
    box.setMotion("transform 0.3s, opacity 0.3s");
    
    // A small timing interval following its creation
    box.withMotion(function(self) {
        self.opacity = 1;
        self.css = { transform: "translateY(0px)" };  // Jump up
    });

};
```

### Example 2: A box that opens again
An object that is shown again and again (a dialog, a panel) starts each time from its start look. `.dontMotion()` puts it there at once, `.withMotion()` moves it to its place a moment later. A click on the box opens it again.

```javascript
let box = null;

const start = function () {

    HGroup();

        box = Box({
            width: 300,
            height: 200,
            color: "orangered"
        });

    endGroup();

    // Once: which properties change with motion
    box.setMotion("transform 0.3s, opacity 0.3s");

    box.on("click", function () {
        openBox();
    });

    openBox();

};

// It can be called again and again: each time the box comes up from the bottom.
const openBox = function () {

    // The start look, at once (without motion)
    box.dontMotion();
    box.opacity = 0;
    box.css = { transform: "translateY(150px)" };

    // A moment later, with motion
    box.withMotion(function(self) {
        self.opacity = 1;
        self.css = { transform: "translateY(0px)" };
    });

};
```

---

## Summary
- In basic.js, interface transitions are carried out via CSS `transition` and are most triggered with the `.setMotion` method.
- `.withMotion()` should be used after DOM changes to solve performance and flickering issues in the browser.
- `.dontMotion()` structures are used only on objects that need to jump instantly (e.g., tracking an element when scroll position is detected, etc.).
- `setMotionNow()` is the inside of `setMotion()`: do not call it. A motion whose time is chosen at the moment of the change (a fast open and a faster close) is not a transition: set the new value at once and show the way with `elem.animate()` of the browser.
- A motion that takes an object past the edge of its box (a jump, a lift, a scale, a slide in) is cut by that box: every Box and group cuts by default. Give the boxes around it `clipContent: 0` (see Box: "Content that moves out of its box").
