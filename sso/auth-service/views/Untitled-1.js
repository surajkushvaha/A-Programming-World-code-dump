"use strict"; this.default_AccountsDomaincookiesCheckconnectionJs = this.default_AccountsDomaincookiesCheckconnectionJs || {}; (function (_) {
    var window = this;
    try {
        _._F_toggles_initialize = function (a) { (typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : this)._F_toggles_default_AccountsDomaincookiesCheckconnectionJs = a || [] }; (0, _._F_toggles_initialize)([0xc000,]);
        /*
        
         Copyright The Closure Library Authors.
         SPDX-License-Identifier: Apache-2.0
        */
        var p = function (a, b) { if (Error.captureStackTrace) Error.captureStackTrace(this, p); else { var c = Error().stack; c && (this.stack = c) } a && (this.message = String(a)); b !== void 0 && (this.cause = b) }, ba = function (a, b) { b = aa(a, b); var c; (c = b >= 0) && Array.prototype.splice.call(a, b, 1); return c }, ca = function (a, b) { a.__closure__error__context__984382 || (a.__closure__error__context__984382 = {}); a.__closure__error__context__984382.severity = b }, da = function (a) {
            if (a instanceof Object && !Object.isFrozen(a)) {
                var b = q(a.fileName || a.filename ||
                    a.sourceURL || r.$googDebugFname || location.href); try { a.fileName = b } catch (c) { }
            }
        }, ea = function () { var a = r.navigator; return a && (a = a.userAgent) ? a : "" }, u = function (a) { if (!fa || !t) return !1; for (var b = 0; b < t.brands.length; b++) { var c = t.brands[b].brand; if (c && c.indexOf(a) != -1) return !0 } return !1 }, w = function (a) { return ea().indexOf(a) != -1 }, x = function () { return fa ? !!t && t.brands.length > 0 : !1 }, ha = function () { return x() ? !1 : w("Opera") }, ja = function () { return x() ? u("Microsoft Edge") : w("Edg/") }, ka = function () { return w("Firefox") || w("FxiOS") },
            la = function () { return x() ? u("Chromium") : (w("Chrome") || w("CriOS")) && !(x() ? 0 : w("Edge")) || w("Silk") }, ma = function (a) { var b = {}; a.forEach(function (c) { b[c[0]] = c[1] }); return function (c) { return b[c.find(function (d) { return d in b })] || "" } }, na = function (a) {
                var b = ea(); if (a === "Internet Explorer") {
                    if (x() ? 0 : w("Trident") || w("MSIE")) if ((a = /rv: *([\d\.]*)/.exec(b)) && a[1]) b = a[1]; else {
                        a = ""; var c = /MSIE +([\d\.]+)/.exec(b); if (c && c[1]) if (b = /Trident\/(\d.\d)/.exec(b), c[1] == "7.0") if (b && b[1]) switch (b[1]) {
                            case "4.0": a = "8.0"; break;
                            case "5.0": a = "9.0"; break; case "6.0": a = "10.0"; break; case "7.0": a = "11.0"
                        } else a = "7.0"; else a = c[1]; b = a
                    } else b = ""; return b
                } var d = RegExp("([A-Z][\\w ]+)/([^\\s]+)\\s*(?:\\((.*?)\\))?", "g"); c = []; for (var e; e = d.exec(b);)c.push([e[1], e[2], e[3] || void 0]); b = ma(c); switch (a) {
                    case "Opera": if (ha()) return b(["Version", "Opera"]); if (x() ? u("Opera") : w("OPR")) return b(["OPR"]); break; case "Microsoft Edge": if (x() ? 0 : w("Edge")) return b(["Edge"]); if (ja()) return b(["Edg"]); break; case "Chromium": if (la()) return b(["Chrome", "CriOS",
                        "HeadlessChrome"])
                }return a === "Firefox" && ka() || a === "Safari" && w("Safari") && !(la() || (x() ? 0 : w("Coast")) || ha() || (x() ? 0 : w("Edge")) || ja() || (x() ? u("Opera") : w("OPR")) || ka() || w("Silk") || w("Android")) || a === "Android Browser" && w("Android") && !(la() || ka() || ha() || w("Silk")) || a === "Silk" && w("Silk") ? (b = c[2]) && b[1] || "" : ""
            }, y = function (a) {
                if (x() && a !== "Silk") { var b = t.brands.find(function (c) { return c.brand === a }); if (!b || !b.version) return NaN; b = b.version.split(".") } else { b = na(a); if (b === "") return NaN; b = b.split(".") } return b.length ===
                    0 ? NaN : Number(b[0])
            }, oa = function (a) { r.setTimeout(function () { throw a; }, 0) }, qa = function (a, b) { for (var c, d, e = 1; e < arguments.length; e++) { d = arguments[e]; for (c in d) a[c] = d[c]; for (var f = 0; f < pa.length; f++)c = pa[f], Object.prototype.hasOwnProperty.call(d, c) && (a[c] = d[c]) } }, ra = function (a, b) { if (a.length > b.length) return !1; if (a.length < b.length || a === b) return !0; for (var c = 0; c < a.length; c++) { var d = a[c], e = b[c]; if (d > e) return !1; if (d < e) return !0 } }, sa = function (a, b, c) {
                return typeof Symbol === "function" && typeof Symbol() === "symbol" ?
                    (c === void 0 ? 0 : c) && Symbol.for && a ? Symbol.for(a) : a != null ? Symbol(a) : Symbol() : b
            }, wa = function (a, b) { ta || z in a || ua(a, va); a[z] |= b }, A = function (a, b) { ta || z in a || ua(a, va); a[z] = b }, xa = function (a, b) { return b === void 0 ? a.I !== B && !!(2 & (a.o[z] | 0)) : !!(2 & b) && a.I !== B }, ya = function () { var a = Error("int32"); ca(a, "warning"); return a }, za = function (a) { return a }, Ba = function (a, b, c, d) {
                var e = d !== void 0; d = !!d; var f = [], h = a.length, g = 4294967295, k = !1, l = !!(b & 64), m = l ? b & 128 ? 0 : -1 : void 0; if (!(b & 1)) {
                    var n = h && a[h - 1]; n != null && typeof n === "object" &&
                        n.constructor === Object ? (h--, g = h) : n = void 0; if (l && !(b & 128) && !e) { k = !0; var v; g = ((v = Aa) != null ? v : za)(g - m, m, a, n) + m }
                } b = void 0; for (e = 0; e < h; e++)if (v = a[e], v != null && (v = c(v, d)) != null) if (l && e >= g) { var Zb = e - m, Ya = void 0; ((Ya = b) != null ? Ya : b = {})[Zb] = v } else f[e] = v; if (n) for (var ia in n) a = n[ia], a != null && (a = c(a, d)) != null && (h = +ia, e = void 0, l && !Number.isNaN(h) && (e = h + m) < g ? f[e] = a : (h = void 0, ((h = b) != null ? h : b = {})[ia] = a)); b && (k ? f.push(b) : f[g] = b); return f
            }, Ha = function (a) {
                switch (typeof a) {
                    case "number": return Number.isFinite(a) ? a :
                        "" + a; case "bigint": return (Ca ? a >= Da && a <= Ea : a[0] === "-" ? ra(a, Fa) : ra(a, Ga)) ? Number(a) : "" + a; case "boolean": return a ? 1 : 0; case "object": if (Array.isArray(a)) { var b = a[z] | 0; return a.length === 0 && b & 1 ? void 0 : Ba(a, b, Ha) } if (a != null && a[Ia] === Ja) return Ka(a); return
                }return a
            }, Ka = function (a) { a = a.o; return Ba(a, a[z] | 0, Ha) }, Ma = function (a, b, c) {
                var d = d === void 0 ? 0 : d; if (a == null) { var e = 32; c ? (a = [c], e |= 128) : a = []; b && (e = e & -8380417 | (b & 1023) << 13) } else {
                    if (!Array.isArray(a)) throw Error("o"); e = a[z] | 0; 2048 & e && !(2 & e) && La(); if (e & 256) throw Error("q");
                    if (e & 64) return d !== 0 || e & 2048 || A(a, e | 2048), a; if (c && (e |= 128, c !== a[0])) throw Error("r"); a: { c = a; e |= 64; var f = c.length; if (f) { var h = f - 1, g = c[h]; if (g != null && typeof g === "object" && g.constructor === Object) { b = e & 128 ? 0 : -1; h -= b; if (h >= 1024) throw Error("t"); for (var k in g) f = +k, f < h && (c[f + b] = g[k], delete g[k]); e = e & -8380417 | (h & 1023) << 13; break a } } if (b) { k = Math.max(b, f - (e & 128 ? 0 : -1)); if (k > 1024) throw Error("u"); e = e & -8380417 | (k & 1023) << 13 } }
                } e |= 64; d === 0 && (e |= 2048); A(a, e); return a
            }, La = function () {
                if (Na != null) {
                    var a; var b = (a = Oa) !=
                        null ? a : Oa = {}; a = b[Na] || 0; a >= 5 || (b[Na] = a + 1, b = Error(), ca(b, "incident"), oa(b))
                }
            }, Qa = function (a, b) { if (typeof a !== "object") return a; if (Array.isArray(a)) { var c = a[z] | 0; a.length === 0 && c & 1 ? a = void 0 : c & 2 || (!b || 4096 & c || 16 & c ? a = Pa(a, c, !1, b && !(c & 16)) : (wa(a, 34), c & 4 && Object.freeze(a))); return a } if (a != null && a[Ia] === Ja) { b = a.o; c = b[z] | 0; if (!xa(a, c)) { if (c & 2) var d = !0; else c & 32 && !(c & 4096) ? (A(b, c | 2), a.I = B, d = !0) : d = !1; d ? (a = new a.constructor(b), a.V = B) : a = Pa(b, c) } return a } }, Pa = function (a, b, c, d) {
                d != null || (d = !!(34 & b)); a = Ba(a, b, Qa,
                    d); d = 32; c && (d |= 2); b = b & 8380609 | d; A(a, b); return a
            }, Ra = function (a) { this.src = a; this.g = {}; this.h = 0 }, Sa = function (a, b, c) { c.message.indexOf("Error in protected function: ") != -1 || (c.error && c.error.stack ? b(c.error) : a || b(c)) }, Ta = function (a) { var b = 0; return function () { return b < a.length ? { done: !1, value: a[b++] } : { done: !0 } } }, C = typeof Object.defineProperties == "function" ? Object.defineProperty : function (a, b, c) { if (a == Array.prototype || a == Object.prototype) return a; a[b] = c.value; return a }, Ua = function (a) {
                a = ["object" == typeof globalThis &&
                    globalThis, a, "object" == typeof window && window, "object" == typeof self && self, "object" == typeof global && global]; for (var b = 0; b < a.length; ++b) { var c = a[b]; if (c && c.Math == Math) return c } throw Error("a");
            }, Va = Ua(this), D = function (a, b) { if (b) a: { var c = Va; a = a.split("."); for (var d = 0; d < a.length - 1; d++) { var e = a[d]; if (!(e in c)) break a; c = c[e] } a = a[a.length - 1]; d = c[a]; b = b(d); b != d && b != null && C(c, a, { configurable: !0, writable: !0, value: b }) } };
        D("Symbol", function (a) { if (a) return a; var b = function (f, h) { this.g = f; C(this, "description", { configurable: !0, writable: !0, value: h }) }; b.prototype.toString = function () { return this.g }; var c = "jscomp_symbol_" + (Math.random() * 1E9 >>> 0) + "_", d = 0, e = function (f) { if (this instanceof e) throw new TypeError("b"); return new b(c + (f || "") + "_" + d++, f) }; return e });
        D("Symbol.iterator", function (a) { if (a) return a; a = Symbol("c"); for (var b = "Array Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array Float32Array Float64Array".split(" "), c = 0; c < b.length; c++) { var d = Va[b[c]]; typeof d === "function" && typeof d.prototype[a] != "function" && C(d.prototype, a, { configurable: !0, writable: !0, value: function () { return Wa(Ta(this)) } }) } return a });
        var Wa = function (a) { a = { next: a }; a[Symbol.iterator] = function () { return this }; return a }, Xa = typeof Object.create == "function" ? Object.create : function (a) { var b = function () { }; b.prototype = a; return new b }, Za; if (typeof Object.setPrototypeOf == "function") Za = Object.setPrototypeOf; else { var $a; a: { var ab = { a: !0 }, bb = {}; try { bb.__proto__ = ab; $a = bb.a; break a } catch (a) { } $a = !1 } Za = $a ? function (a, b) { a.__proto__ = b; if (a.__proto__ !== b) throw new TypeError("d`" + a); return a } : null }
        var cb = Za, db = function (a, b) { a.prototype = Xa(b.prototype); a.prototype.constructor = a; if (cb) cb(a, b); else for (var c in b) if (c != "prototype") if (Object.defineProperties) { var d = Object.getOwnPropertyDescriptor(b, c); d && Object.defineProperty(a, c, d) } else a[c] = b[c]; a.A = b.prototype }, E = function (a) { var b = typeof Symbol != "undefined" && Symbol.iterator && a[Symbol.iterator]; if (b) return b.call(a); if (typeof a.length == "number") return { next: Ta(a) }; throw Error("e`" + String(a)); }, F = function (a, b) {
            return Object.prototype.hasOwnProperty.call(a,
                b)
        }; D("Symbol.dispose", function (a) { return a ? a : Symbol("i") });
        D("WeakMap", function (a) {
            function b() { } function c(k) { var l = typeof k; return l === "object" && k !== null || l === "function" } function d(k) { if (!F(k, f)) { var l = new b; C(k, f, { value: l }) } } function e(k) { var l = Object[k]; l && (Object[k] = function (m) { if (m instanceof b) return m; Object.isExtensible(m) && d(m); return l(m) }) } if (function () { if (!a || !Object.seal) return !1; try { var k = Object.seal({}), l = Object.seal({}), m = new a([[k, 2], [l, 3]]); if (m.get(k) != 2 || m.get(l) != 3) return !1; m.delete(k); m.set(l, 4); return !m.has(k) && m.get(l) == 4 } catch (n) { return !1 } }()) return a;
            var f = "$jscomp_hidden_" + Math.random(); e("freeze"); e("preventExtensions"); e("seal"); var h = 0, g = function (k) { this.g = (h += Math.random() + 1).toString(); if (k) { k = E(k); for (var l; !(l = k.next()).done;)l = l.value, this.set(l[0], l[1]) } }; g.prototype.set = function (k, l) { if (!c(k)) throw Error("j"); d(k); if (!F(k, f)) throw Error("k`" + k); k[f][this.g] = l; return this }; g.prototype.get = function (k) { return c(k) && F(k, f) ? k[f][this.g] : void 0 }; g.prototype.has = function (k) { return c(k) && F(k, f) && F(k[f], this.g) }; g.prototype.delete = function (k) {
                return c(k) &&
                    F(k, f) && F(k[f], this.g) ? delete k[f][this.g] : !1
            }; return g
        });
        D("Map", function (a) { if (function () { if (!a || typeof a != "function" || !a.prototype.entries || typeof Object.seal != "function") return !1; try { var g = Object.seal({ x: 4 }), k = new a(E([[g, "s"]]))