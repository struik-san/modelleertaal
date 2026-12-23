var assert = require('chai').assert;

var assen = require("../assen.js");

describe('assen.js - tweede verticale as bij meerdere grafieken', function() {

    it('vergelijkbaar bereik: één as', function() {
        assert.deepEqual(assen.split(['x', 'y'], {x: [0, 800], y: [0, 100]}), {left: ['x', 'y'], right: []});
    });

    it('meer dan een factor 20 verschil: kleine grootheid rechts', function() {
        assert.deepEqual(assen.split(['x', 'v', 'a'], {x: [0, 800], v: [0, 12], a: [-9.81, 0]}),
                         {left: ['x'], right: ['v', 'a']});
    });

    it('negatieve waarden tellen ook', function() {
        assert.deepEqual(assen.split(['F', 'v'], {F: [-5000, 0], v: [0, 30]}), {left: ['F'], right: ['v']});
    });

    it('een grootheid die overal 0 is blijft links', function() {
        assert.deepEqual(assen.split(['x', 'z'], {x: [0, 800], z: [0, 0]}), {left: ['x', 'z'], right: []});
    });

    it('bereik van de gegevens', function() {
        assert.deepEqual(assen.data_range([[0, 3], null, [1, -2], [2, 5]]), [-2, 5]);
        assert.isNull(assen.data_range([null]));
    });

    it('gelijke schaal: x en y van een baan', function() {
        assert.isTrue(assen.gelijke_schaal('x', ['y'], {}));
        assert.isTrue(assen.gelijke_schaal('x_maan', ['y_maan'], {}));
        assert.isTrue(assen.gelijke_schaal('rx', ['ry'], {}));
        assert.isTrue(assen.gelijke_schaal('vx', ['vy'], {}));
        assert.isFalse(assen.gelijke_schaal('t', ['y'], {}));
        assert.isFalse(assen.gelijke_schaal('x', ['v'], {}));
        assert.isFalse(assen.gelijke_schaal('x', ['x'], {}));
        assert.isFalse(assen.gelijke_schaal('x', ['y', 'vy'], {}));
    });

    it('gelijke schaal: dezelfde lengte-eenheid', function() {
        assert.isTrue(assen.gelijke_schaal('s', ['h'], {s: 'm', h: 'm'}));
        assert.isTrue(assen.gelijke_schaal('xa', ['ya', 'yb'], {xa: 'km', yb: 'km'}));
        assert.isFalse(assen.gelijke_schaal('s', ['h'], {s: 'm', h: 'km'}));
        assert.isFalse(assen.gelijke_schaal('Ek', ['Ez'], {Ek: 'J', Ez: 'J'}));
    });

    it('gelijke schaal: bereik en hokjes', function() {
        // 400 x 200 pixels, x en y van -1 tot 1: y blijft, x wordt breder (-2 .. 2); 60 pixels: hokje 1
        var r = assen.equal_ranges({min: -1, max: 1}, {min: -1, max: 1}, 400, 200, 60);
        assert.deepEqual(r.y, {min: -1, max: 1});
        assert.deepEqual(r.x, {min: -2, max: 2});
        assert.equal(r.tickSize, 1);
        // een as vanaf 0 houdt de 0 aan de rand
        r = assen.equal_ranges({min: 0, max: 10}, {min: 0, max: 1}, 200, 200, 60);
        assert.deepEqual(r.y, {min: 0, max: 10});
        assert.isNull(assen.equal_ranges({min: 0, max: 1}, {min: 0, max: 1}, 0, 200));
    });
});
