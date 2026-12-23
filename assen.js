/*
    assen.js

    Meerdere grafieken in één figuur: krijgt een grafiek een tweede as rechts?
    Verschilt het bereik van de gekozen grootheden meer dan een factor 20, dan komen de
    kleine grootheden op een tweede as rechts (anders zijn ze een vlakke lijn op de nul).

    Gelijke schaal (1:1): staan op beide assen plaatsen (x en y van een baan, of allebei een lengte
    in dezelfde eenheid), dan krijgen de assen dezelfde schaal. Een cirkelbaan is dan ook in de
    grafiek een cirkel (en geen ellips), en een hokje op de x-as is even groot als een hokje op de y-as.

    No DOM.

    usage:
      var assen = require('./assen.js');
      assen.split(['x', 'v'], {x: [0, 800], v: [0, 12]})   // {left: ['x'], right: ['v']}
      assen.gelijke_schaal('x', ['y'], {})                   // true
      assen.equal_ranges({min: 0, max: 10}, {min: -1, max: 1}, 400, 200)  // {x: .., y: .., tickSize: ..}
*/

//jshint node:true
//jshint es3:true
"use strict";

var FACTOR = 20;


function size(range) {
    // how large are the values? (the axis usually starts at 0)
    if (!range) return 0;
    var a = Math.abs(range[0]), b = Math.abs(range[1]);
    var s = Math.max(isFinite(a) ? a : 0, isFinite(b) ? b : 0);
    return s;
}


function split(names, ranges) {
    // names in the order of the checkboxes. ranges: name --> [min, max]
    var sizes = names.map(function(name) { return size(ranges[name]); });
    var largest = Math.max.apply(null, [0].concat(sizes));
    var left = [], right = [];
    names.forEach(function(name, n) {
        if (largest > 0 && sizes[n] > 0 && sizes[n] * FACTOR < largest) {
            right.push(name);
        } else {
            left.push(name);
        }
    });
    return {left: left, right: right};
}


function data_range(data) {
    // [min, max] of y in [[x, y], ...] (null: gap)
    var min = Infinity, max = -Infinity;
    (data || []).forEach(function(p) {
        if (p === null) return;
        if (p[1] < min) min = p[1];
        if (p[1] > max) max = p[1];
    });
    return (min <= max) ? [min, max] : null;
}


// lengths: on both axes the same length unit --> the same scale
var LENGTH_UNITS = ['m', 'km', 'dm', 'cm', 'mm', '\u00b5m', 'um', 'nm', 'pm', 'fm',
                    'AE', 'AU', 'au', 'lj', 'ly', 'pc', 'Mm', 'Gm'];


function is_pair(xname, yname) {
    // the same name with x instead of y: x/y, xp/yp, x_maan/y_maan, rx/ry, vx/vy
    if (xname == yname) return false;
    var i;
    for (i = 0; i < xname.length; i++) {
        var c = xname.charAt(i);
        if (c != 'x' && c != 'X') continue;
        var other = xname.slice(0, i) + ((c == 'x') ? 'y' : 'Y') + xname.slice(i + 1);
        if (other == yname) return true;
    }
    return false;
}


function gelijke_schaal(xname, ynames, units) {
    // should the axes have the same scale? xname: horizontal axis, ynames: (all) on the vertical axis
    units = units || {};
    if (!xname || !ynames || ynames.length === 0) return false;
    var xunit = units[xname];
    return ynames.every(function(yname) {
        if (is_pair(xname, yname)) return true;
        return Boolean(xunit) && units[yname] == xunit && LENGTH_UNITS.indexOf(xunit) != -1;
    });
}


function nice_step(size) {
    // 1, 2 or 5 times a power of 10, at least size
    if (size <= 0 || !isFinite(size)) return 1;
    var power = Math.pow(10, Math.floor(Math.log(size) / Math.LN10));
    var steps = [1, 2, 5, 10];
    for (var i = 0; i < steps.length; i++) {
        if (steps[i] * power >= size * (1 - 1e-9)) return steps[i] * power;
    }
    return 10 * power;
}


function widen(range, span) {
    // range {min, max} wider to span. An axis that starts (or ends) at 0 keeps the 0 at the edge.
    var min = range.min, max = range.max;
    var extra = span - (max - min);
    if (extra <= 0 || isNaN(extra)) return {min: min, max: max};
    if (min === 0 && max > 0) return {min: 0, max: span};
    if (max === 0 && min < 0) return {min: -span, max: 0};
    return {min: min - extra / 2, max: max + extra / 2};
}


function equal_ranges(xrange, yrange, width, height, pixels_per_tick) {
    // xrange, yrange: {min, max} of the axes as plotted, width x height: the plot area in pixels.
    // Returns the new ranges (one of the two wider) with the same units per pixel on both axes,
    // and a tickSize that is the same on both axes (square grid). null: not possible.
    var xspan = xrange.max - xrange.min, yspan = yrange.max - yrange.min;
    if (width <= 0 || height <= 0 || !isFinite(xspan) || !isFinite(yspan)) return null;
    if (xspan <= 0 && yspan <= 0) return null;
    var per_pixel = Math.max(xspan / width, yspan / height);
    var tick = nice_step(per_pixel * (pixels_per_tick || 60));
    return {
        x: widen(xrange, per_pixel * width),
        y: widen(yrange, per_pixel * height),
        tickSize: tick
    };
}


exports.gelijke_schaal = gelijke_schaal;
exports.is_pair = is_pair;
exports.equal_ranges = equal_ranges;
exports.nice_step = nice_step;
exports.split = split;
exports.data_range = data_range;
exports.FACTOR = FACTOR;
