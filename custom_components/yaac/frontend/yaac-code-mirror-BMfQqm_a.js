let ms = [], ul = [];
(() => {
  let s = "lc,34,7n,7,7b,19,,,,2,,2,,,20,b,1c,l,g,,2t,7,2,6,2,2,,4,z,,u,r,2j,b,1m,9,9,,o,4,,9,,3,,5,17,3,1n,9,16,o,,x,1i,3,,i,,7,a,2,t,3,1k,,,7,2,2,2,3,9,,a,2,q,,2,3,1k,,,5,4,2,2,3,3,,u,2,3,,b,3,1k,,,8,,3,,3,k,2,m,6,,3,1k,,,7,2,2,2,3,7,3,a,2,u,,1n,5,3,3,,4,9,,14,5,1j,,,7,,3,,4,7,2,b,2,t,3,1k,,,7,,3,,4,7,2,b,2,f,,c,4,1j,2,,7,,3,,4,9,,a,2,t,3,1y,,4,6,,,,8,i,2,1p,,,8,c,8,2q,,,a,b,7,21,2,r,,,,,,4,2,1d,k,,2,5,b,,10,9,,2u,b,,6,n,4,4,3,g,4,d,,,3,6,,f,,jj,3,qa,4,s,3,t,2,u,2,1s,w,9,,19,3,,,39,2,y,,3a,c,4,c,63,5,1l,a,,,,,2,o,2,,1c,1a,2,c,k,5,1b,h,12,9,c,3,u,d,1k,e,1c,k,48,3,,l,4,,6,,2,3,5i,1s,ek,,5f,x,2da,3,3x,,2o,w,fe,6,2x,2,n9w,4,,a,w,2,28,2,7k,,3,,4,,n,5,4,,2b,2,1e,i,q,i,d,,12,8,p,d,18,4,1b,e,10,,1v,e,c,,8,2,1a,,1f,,,3,2,2,5,2,,,15,5,5,2,6k,8,,2,fn4,,kh,g,g,g,a6,2,gt,,6a,,45,5,1ae,3,,2,5,4,14,3,4,,4l,2,fx,4,1t,5,8t,2,25,6,1y,b,1d,4,3e,3,1h,f,15,,2,2,a,4,19,b,7,,1p,3,10,e,g,2,18,,c,3,1c,e,8,4,,2,2k,c,6,,2,,4d,c,l,4,1j,2,,7,2,2,2,3,9,,a,2,2,7,3,5,1v,9,,,2,,,4,,5,,,e,2,2a,i,n,,29,k,6j,7,2,9,r,2,2a,h,2y,d,2t,3,2,a,74,f,6t,6,,2,2,4,,,,2,3x,7,2,7,3,,s,a,14,7,,4,8,,9,b,1a,g,5i,8,5j,8,,8,2a,m,,e,3e,6,3,,,2,,7,,,1u,5,,2,,5,9n,4,9,2,,,1c,7,3,5,n,,44l,,6,f,8ug,i,1xc,5,1n,7,t4,,,1j,7,4,29,,b,2,f57,2,3mp,1a,2,n,f2,5,3,6,8,8,2,7,u,4,44,3,1iz,1j,4,1e,8,,e,,m,5,,f,11s,7,,h,2,7,,2,,5,2s,,4g,7,af,,1p,4,e4,4,72,2,6r,,2,,7,2,5,,d6,7,31,7,240,5".split(",").map((e) => e ? parseInt(e, 36) : 1);
  for (let e = 0, t = 0; e < s.length; e++)
    (e % 2 ? ul : ms).push(t = t + s[e]);
})();
function Lh(s) {
  if (s < 768) return !1;
  for (let e = 0, t = ms.length; ; ) {
    let i = e + t >> 1;
    if (s < ms[i]) t = i;
    else if (s >= ul[i]) e = i + 1;
    else return !0;
    if (e == t) return !1;
  }
}
function qr(s) {
  return s >= 127462 && s <= 127487;
}
const zr = 8205;
function Vh(s, e, t = !0, i = !0) {
  return (t ? dl : Ih)(s, e, i);
}
function dl(s, e, t) {
  if (e == s.length) return e;
  e && pl(s.charCodeAt(e)) && gl(s.charCodeAt(e - 1)) && e--;
  let i = Nn(s, e);
  for (e += Lr(i); e < s.length; ) {
    let n = Nn(s, e);
    if (i == zr || n == zr || t && Lh(n))
      e += Lr(n), i = n;
    else if (qr(n)) {
      let r = 0, o = e - 2;
      for (; o >= 0 && qr(Nn(s, o)); )
        r++, o -= 2;
      if (r % 2 == 0) break;
      e += 2;
    } else
      break;
  }
  return e;
}
function Ih(s, e, t) {
  for (; e > 1; ) {
    let i = dl(s, e - 2, t);
    if (i < e) return i;
    e--;
  }
  return 0;
}
function Nn(s, e) {
  let t = s.charCodeAt(e);
  if (!gl(t) || e + 1 == s.length) return t;
  let i = s.charCodeAt(e + 1);
  return pl(i) ? (t - 55296 << 10) + (i - 56320) + 65536 : t;
}
function pl(s) {
  return s >= 56320 && s < 57344;
}
function gl(s) {
  return s >= 55296 && s < 56320;
}
function Lr(s) {
  return s < 65536 ? 1 : 2;
}
class q {
  /**
  Get the line description around the given position.
  */
  lineAt(e) {
    if (e < 0 || e > this.length)
      throw new RangeError(`Invalid position ${e} in document of length ${this.length}`);
    return this.lineInner(e, !1, 1, 0);
  }
  /**
  Get the description for the given (1-based) line number.
  */
  line(e) {
    if (e < 1 || e > this.lines)
      throw new RangeError(`Invalid line number ${e} in ${this.lines}-line document`);
    return this.lineInner(e, !0, 1, 0);
  }
  /**
  Replace a range of the text with the given content.
  */
  replace(e, t, i) {
    [e, t] = Nt(this, e, t);
    let n = [];
    return this.decompose(
      0,
      e,
      n,
      2
      /* Open.To */
    ), i.length && i.decompose(
      0,
      i.length,
      n,
      3
      /* Open.To */
    ), this.decompose(
      t,
      this.length,
      n,
      1
      /* Open.From */
    ), ze.from(n, this.length - (t - e) + i.length);
  }
  /**
  Append another document to this one.
  */
  append(e) {
    return this.replace(this.length, this.length, e);
  }
  /**
  Retrieve the text between the given points.
  */
  slice(e, t = this.length) {
    [e, t] = Nt(this, e, t);
    let i = [];
    return this.decompose(e, t, i, 0), ze.from(i, t - e);
  }
  /**
  Test whether this text is equal to another instance.
  */
  eq(e) {
    if (e == this)
      return !0;
    if (e.length != this.length || e.lines != this.lines)
      return !1;
    let t = this.scanIdentical(e, 1), i = this.length - this.scanIdentical(e, -1), n = new li(this), r = new li(e);
    for (let o = t, l = t; ; ) {
      if (n.next(o), r.next(o), o = 0, n.lineBreak != r.lineBreak || n.done != r.done || n.value != r.value)
        return !1;
      if (l += n.value.length, n.done || l >= i)
        return !0;
    }
  }
  /**
  Iterate over the text. When `dir` is `-1`, iteration happens
  from end to start. This will return lines and the breaks between
  them as separate strings.
  */
  iter(e = 1) {
    return new li(this, e);
  }
  /**
  Iterate over a range of the text. When `from` > `to`, the
  iterator will run in reverse.
  */
  iterRange(e, t = this.length) {
    return new ml(this, e, t);
  }
  /**
  Return a cursor that iterates over the given range of lines,
  _without_ returning the line breaks between, and yielding empty
  strings for empty lines.
  
  When `from` and `to` are given, they should be 1-based line numbers.
  */
  iterLines(e, t) {
    let i;
    if (e == null)
      i = this.iter();
    else {
      t == null && (t = this.lines + 1);
      let n = this.line(e).from;
      i = this.iterRange(n, Math.max(n, t == this.lines + 1 ? this.length : t <= 1 ? 0 : this.line(t - 1).to));
    }
    return new Ol(i);
  }
  /**
  Return the document as a string, using newline characters to
  separate lines.
  */
  toString() {
    return this.sliceString(0);
  }
  /**
  Convert the document to an array of lines (which can be
  deserialized again via [`Text.of`](https://codemirror.net/6/docs/ref/#state.Text^of)).
  */
  toJSON() {
    let e = [];
    return this.flatten(e), e;
  }
  /**
  @internal
  */
  constructor() {
  }
  /**
  Create a `Text` instance for the given array of lines.
  */
  static of(e) {
    if (e.length == 0)
      throw new RangeError("A document must have at least one line");
    return e.length == 1 && !e[0] ? q.empty : e.length <= 32 ? new H(e) : ze.from(H.split(e, []));
  }
}
class H extends q {
  constructor(e, t = Nh(e)) {
    super(), this.text = e, this.length = t;
  }
  get lines() {
    return this.text.length;
  }
  get children() {
    return null;
  }
  lineInner(e, t, i, n) {
    for (let r = 0; ; r++) {
      let o = this.text[r], l = n + o.length;
      if ((t ? i : l) >= e)
        return new Xh(n, l, i, o);
      n = l + 1, i++;
    }
  }
  decompose(e, t, i, n) {
    let r = e <= 0 && t >= this.length ? this : new H(Vr(this.text, e, t), Math.min(t, this.length) - Math.max(0, e));
    if (n & 1) {
      let o = i.pop(), l = Yi(r.text, o.text.slice(), 0, r.length);
      if (l.length <= 32)
        i.push(new H(l, o.length + r.length));
      else {
        let a = l.length >> 1;
        i.push(new H(l.slice(0, a)), new H(l.slice(a)));
      }
    } else
      i.push(r);
  }
  replace(e, t, i) {
    if (!(i instanceof H))
      return super.replace(e, t, i);
    [e, t] = Nt(this, e, t);
    let n = Yi(this.text, Yi(i.text, Vr(this.text, 0, e)), t), r = this.length + i.length - (t - e);
    return n.length <= 32 ? new H(n, r) : ze.from(H.split(n, []), r);
  }
  sliceString(e, t = this.length, i = `
`) {
    [e, t] = Nt(this, e, t);
    let n = "";
    for (let r = 0, o = 0; r <= t && o < this.text.length; o++) {
      let l = this.text[o], a = r + l.length;
      r > e && o && (n += i), e < a && t > r && (n += l.slice(Math.max(0, e - r), t - r)), r = a + 1;
    }
    return n;
  }
  flatten(e) {
    for (let t of this.text)
      e.push(t);
  }
  scanIdentical() {
    return 0;
  }
  static split(e, t) {
    let i = [], n = -1;
    for (let r of e)
      i.push(r), n += r.length + 1, i.length == 32 && (t.push(new H(i, n)), i = [], n = -1);
    return n > -1 && t.push(new H(i, n)), t;
  }
}
class ze extends q {
  constructor(e, t) {
    super(), this.children = e, this.length = t, this.lines = 0;
    for (let i of e)
      this.lines += i.lines;
  }
  lineInner(e, t, i, n) {
    for (let r = 0; ; r++) {
      let o = this.children[r], l = n + o.length, a = i + o.lines - 1;
      if ((t ? a : l) >= e)
        return o.lineInner(e, t, i, n);
      n = l + 1, i = a + 1;
    }
  }
  decompose(e, t, i, n) {
    for (let r = 0, o = 0; o <= t && r < this.children.length; r++) {
      let l = this.children[r], a = o + l.length;
      if (e <= a && t >= o) {
        let h = n & ((o <= e ? 1 : 0) | (a >= t ? 2 : 0));
        o >= e && a <= t && !h ? i.push(l) : l.decompose(e - o, t - o, i, h);
      }
      o = a + 1;
    }
  }
  replace(e, t, i) {
    if ([e, t] = Nt(this, e, t), i.lines < this.lines)
      for (let n = 0, r = 0; n < this.children.length; n++) {
        let o = this.children[n], l = r + o.length;
        if (e >= r && t <= l) {
          let a = o.replace(e - r, t - r, i), h = this.lines - o.lines + a.lines;
          if (a.lines < h >> 4 && a.lines > h >> 6) {
            let f = this.children.slice();
            return f[n] = a, new ze(f, this.length - (t - e) + i.length);
          }
          return super.replace(r, l, a);
        }
        r = l + 1;
      }
    return super.replace(e, t, i);
  }
  sliceString(e, t = this.length, i = `
`) {
    [e, t] = Nt(this, e, t);
    let n = "";
    for (let r = 0, o = 0; r < this.children.length && o <= t; r++) {
      let l = this.children[r], a = o + l.length;
      o > e && r && (n += i), e < a && t > o && (n += l.sliceString(e - o, t - o, i)), o = a + 1;
    }
    return n;
  }
  flatten(e) {
    for (let t of this.children)
      t.flatten(e);
  }
  scanIdentical(e, t) {
    if (!(e instanceof ze))
      return 0;
    let i = 0, [n, r, o, l] = t > 0 ? [0, 0, this.children.length, e.children.length] : [this.children.length - 1, e.children.length - 1, -1, -1];
    for (; ; n += t, r += t) {
      if (n == o || r == l)
        return i;
      let a = this.children[n], h = e.children[r];
      if (a != h)
        return i + a.scanIdentical(h, t);
      i += a.length + 1;
    }
  }
  static from(e, t = e.reduce((i, n) => i + n.length + 1, -1)) {
    let i = 0;
    for (let d of e)
      i += d.lines;
    if (i < 32) {
      let d = [];
      for (let p of e)
        p.flatten(d);
      return new H(d, t);
    }
    let n = Math.max(
      32,
      i >> 5
      /* Tree.BranchShift */
    ), r = n << 1, o = n >> 1, l = [], a = 0, h = -1, f = [];
    function c(d) {
      let p;
      if (d.lines > r && d instanceof ze)
        for (let g of d.children)
          c(g);
      else d.lines > o && (a > o || !a) ? (u(), l.push(d)) : d instanceof H && a && (p = f[f.length - 1]) instanceof H && d.lines + p.lines <= 32 ? (a += d.lines, h += d.length + 1, f[f.length - 1] = new H(p.text.concat(d.text), p.length + 1 + d.length)) : (a + d.lines > n && u(), a += d.lines, h += d.length + 1, f.push(d));
    }
    function u() {
      a != 0 && (l.push(f.length == 1 ? f[0] : ze.from(f, h)), h = -1, a = f.length = 0);
    }
    for (let d of e)
      c(d);
    return u(), l.length == 1 ? l[0] : new ze(l, t);
  }
}
q.empty = /* @__PURE__ */ new H([""], 0);
function Nh(s) {
  let e = -1;
  for (let t of s)
    e += t.length + 1;
  return e;
}
function Yi(s, e, t = 0, i = 1e9) {
  for (let n = 0, r = 0, o = !0; r < s.length && n <= i; r++) {
    let l = s[r], a = n + l.length;
    a >= t && (a > i && (l = l.slice(0, i - n)), n < t && (l = l.slice(t - n)), o ? (e[e.length - 1] += l, o = !1) : e.push(l)), n = a + 1;
  }
  return e;
}
function Vr(s, e, t) {
  return Yi(s, [""], e, t);
}
class li {
  constructor(e, t = 1) {
    this.dir = t, this.done = !1, this.lineBreak = !1, this.value = "", this.nodes = [e], this.offsets = [t > 0 ? 1 : (e instanceof H ? e.text.length : e.children.length) << 1];
  }
  nextInner(e, t) {
    for (this.done = this.lineBreak = !1; ; ) {
      let i = this.nodes.length - 1, n = this.nodes[i], r = this.offsets[i], o = r >> 1, l = n instanceof H ? n.text.length : n.children.length;
      if (o == (t > 0 ? l : 0)) {
        if (i == 0)
          return this.done = !0, this.value = "", this;
        t > 0 && this.offsets[i - 1]++, this.nodes.pop(), this.offsets.pop();
      } else if ((r & 1) == (t > 0 ? 0 : 1)) {
        if (this.offsets[i] += t, e == 0)
          return this.lineBreak = !0, this.value = `
`, this;
        e--;
      } else if (n instanceof H) {
        let a = n.text[o + (t < 0 ? -1 : 0)];
        if (this.offsets[i] += t, a.length > Math.max(0, e))
          return this.value = e == 0 ? a : t > 0 ? a.slice(e) : a.slice(0, a.length - e), this;
        e -= a.length;
      } else {
        let a = n.children[o + (t < 0 ? -1 : 0)];
        e > a.length ? (e -= a.length, this.offsets[i] += t) : (t < 0 && this.offsets[i]--, this.nodes.push(a), this.offsets.push(t > 0 ? 1 : (a instanceof H ? a.text.length : a.children.length) << 1));
      }
    }
  }
  next(e = 0) {
    return e < 0 && (this.nextInner(-e, -this.dir), e = this.value.length), this.nextInner(e, this.dir);
  }
}
class ml {
  constructor(e, t, i) {
    this.value = "", this.done = !1, this.cursor = new li(e, t > i ? -1 : 1), this.pos = t > i ? e.length : 0, this.from = Math.min(t, i), this.to = Math.max(t, i);
  }
  nextInner(e, t) {
    if (t < 0 ? this.pos <= this.from : this.pos >= this.to)
      return this.value = "", this.done = !0, this;
    e += Math.max(0, t < 0 ? this.pos - this.to : this.from - this.pos);
    let i = t < 0 ? this.pos - this.from : this.to - this.pos;
    e > i && (e = i), i -= e;
    let { value: n } = this.cursor.next(e);
    return this.pos += (n.length + e) * t, this.value = n.length <= i ? n : t < 0 ? n.slice(n.length - i) : n.slice(0, i), this.done = !this.value, this;
  }
  next(e = 0) {
    return e < 0 ? e = Math.max(e, this.from - this.pos) : e > 0 && (e = Math.min(e, this.to - this.pos)), this.nextInner(e, this.cursor.dir);
  }
  get lineBreak() {
    return this.cursor.lineBreak && this.value != "";
  }
}
class Ol {
  constructor(e) {
    this.inner = e, this.afterBreak = !0, this.value = "", this.done = !1;
  }
  next(e = 0) {
    let { done: t, lineBreak: i, value: n } = this.inner.next(e);
    return t && this.afterBreak ? (this.value = "", this.afterBreak = !1) : t ? (this.done = !0, this.value = "") : i ? this.afterBreak ? this.value = "" : (this.afterBreak = !0, this.next()) : (this.value = n, this.afterBreak = !1), this;
  }
  get lineBreak() {
    return !1;
  }
}
typeof Symbol < "u" && (q.prototype[Symbol.iterator] = function() {
  return this.iter();
}, li.prototype[Symbol.iterator] = ml.prototype[Symbol.iterator] = Ol.prototype[Symbol.iterator] = function() {
  return this;
});
class Xh {
  /**
  @internal
  */
  constructor(e, t, i, n) {
    this.from = e, this.to = t, this.number = i, this.text = n;
  }
  /**
  The length of the line (not including any line break after it).
  */
  get length() {
    return this.to - this.from;
  }
}
function Nt(s, e, t) {
  return e = Math.max(0, Math.min(s.length, e)), [e, Math.max(e, Math.min(s.length, t))];
}
function oe(s, e, t = !0, i = !0) {
  return Vh(s, e, t, i);
}
function _h(s) {
  return s >= 56320 && s < 57344;
}
function Fh(s) {
  return s >= 55296 && s < 56320;
}
function Uh(s, e) {
  let t = s.charCodeAt(e);
  if (!Fh(t) || e + 1 == s.length)
    return t;
  let i = s.charCodeAt(e + 1);
  return _h(i) ? (t - 55296 << 10) + (i - 56320) + 65536 : t;
}
function Gh(s) {
  return s < 65536 ? 1 : 2;
}
const Os = /\r\n?|\n/;
var ce = /* @__PURE__ */ (function(s) {
  return s[s.Simple = 0] = "Simple", s[s.TrackDel = 1] = "TrackDel", s[s.TrackBefore = 2] = "TrackBefore", s[s.TrackAfter = 3] = "TrackAfter", s;
})(ce || (ce = {}));
class Fe {
  // Sections are encoded as pairs of integers. The first is the
  // length in the current document, and the second is -1 for
  // unaffected sections, and the length of the replacement content
  // otherwise. So an insertion would be (0, n>0), a deletion (n>0,
  // 0), and a replacement two positive numbers.
  /**
  @internal
  */
  constructor(e) {
    this.sections = e;
  }
  /**
  The length of the document before the change.
  */
  get length() {
    let e = 0;
    for (let t = 0; t < this.sections.length; t += 2)
      e += this.sections[t];
    return e;
  }
  /**
  The length of the document after the change.
  */
  get newLength() {
    let e = 0;
    for (let t = 0; t < this.sections.length; t += 2) {
      let i = this.sections[t + 1];
      e += i < 0 ? this.sections[t] : i;
    }
    return e;
  }
  /**
  False when there are actual changes in this set.
  */
  get empty() {
    return this.sections.length == 0 || this.sections.length == 2 && this.sections[1] < 0;
  }
  /**
  Iterate over the unchanged parts left by these changes. `posA`
  provides the position of the range in the old document, `posB`
  the new position in the changed document.
  */
  iterGaps(e) {
    for (let t = 0, i = 0, n = 0; t < this.sections.length; ) {
      let r = this.sections[t++], o = this.sections[t++];
      o < 0 ? (e(i, n, r), n += r) : n += o, i += r;
    }
  }
  /**
  Iterate over the ranges changed by these changes. (See
  [`ChangeSet.iterChanges`](https://codemirror.net/6/docs/ref/#state.ChangeSet.iterChanges) for a
  variant that also provides you with the inserted text.)
  `fromA`/`toA` provides the extent of the change in the starting
  document, `fromB`/`toB` the extent of the replacement in the
  changed document.
  
  When `individual` is true, adjacent changes (which are kept
  separate for [position mapping](https://codemirror.net/6/docs/ref/#state.ChangeDesc.mapPos)) are
  reported separately.
  */
  iterChangedRanges(e, t = !1) {
    ys(this, e, t);
  }
  /**
  Get a description of the inverted form of these changes.
  */
  get invertedDesc() {
    let e = [];
    for (let t = 0; t < this.sections.length; ) {
      let i = this.sections[t++], n = this.sections[t++];
      n < 0 ? e.push(i, n) : e.push(n, i);
    }
    return new Fe(e);
  }
  /**
  Compute the combined effect of applying another set of changes
  after this one. The length of the document after this set should
  match the length before `other`.
  */
  composeDesc(e) {
    return this.empty ? e : e.empty ? this : yl(this, e);
  }
  /**
  Map this description, which should start with the same document
  as `other`, over another set of changes, so that it can be
  applied after it. When `before` is true, map as if the changes
  in `this` happened before the ones in `other`.
  */
  mapDesc(e, t = !1) {
    return e.empty ? this : Ss(this, e, t);
  }
  mapPos(e, t = -1, i = ce.Simple) {
    let n = 0, r = 0;
    for (let o = 0; o < this.sections.length; ) {
      let l = this.sections[o++], a = this.sections[o++], h = n + l;
      if (a < 0) {
        if (h > e)
          return r + (e - n);
        r += l;
      } else {
        if (i != ce.Simple && h >= e && (i == ce.TrackDel && n < e && h > e || i == ce.TrackBefore && n < e || i == ce.TrackAfter && h > e))
          return null;
        if (h > e || h == e && t < 0 && !l)
          return e == n || t < 0 ? r : r + a;
        r += a;
      }
      n = h;
    }
    if (e > n)
      throw new RangeError(`Position ${e} is out of range for changeset of length ${n}`);
    return r;
  }
  /**
  Check whether these changes touch a given range. When one of the
  changes entirely covers the range, the string `"cover"` is
  returned.
  */
  touchesRange(e, t = e) {
    for (let i = 0, n = 0; i < this.sections.length && n <= t; ) {
      let r = this.sections[i++], o = this.sections[i++], l = n + r;
      if (o >= 0 && n <= t && l >= e)
        return n < e && l > t ? "cover" : !0;
      n = l;
    }
    return !1;
  }
  /**
  @internal
  */
  toString() {
    let e = "";
    for (let t = 0; t < this.sections.length; ) {
      let i = this.sections[t++], n = this.sections[t++];
      e += (e ? " " : "") + i + (n >= 0 ? ":" + n : "");
    }
    return e;
  }
  /**
  Serialize this change desc to a JSON-representable value.
  */
  toJSON() {
    return this.sections;
  }
  /**
  Create a change desc from its JSON representation (as produced
  by [`toJSON`](https://codemirror.net/6/docs/ref/#state.ChangeDesc.toJSON).
  */
  static fromJSON(e) {
    if (!Array.isArray(e) || e.length % 2 || e.some((t) => typeof t != "number"))
      throw new RangeError("Invalid JSON representation of ChangeDesc");
    return new Fe(e);
  }
  /**
  @internal
  */
  static create(e) {
    return new Fe(e);
  }
}
class K extends Fe {
  constructor(e, t) {
    super(e), this.inserted = t;
  }
  /**
  Apply the changes to a document, returning the modified
  document.
  */
  apply(e) {
    if (this.length != e.length)
      throw new RangeError("Applying change set to a document with the wrong length");
    return ys(this, (t, i, n, r, o) => e = e.replace(n, n + (i - t), o), !1), e;
  }
  mapDesc(e, t = !1) {
    return Ss(this, e, t, !0);
  }
  /**
  Given the document as it existed _before_ the changes, return a
  change set that represents the inverse of this set, which could
  be used to go from the document created by the changes back to
  the document as it existed before the changes.
  */
  invert(e) {
    let t = this.sections.slice(), i = [];
    for (let n = 0, r = 0; n < t.length; n += 2) {
      let o = t[n], l = t[n + 1];
      if (l >= 0) {
        t[n] = l, t[n + 1] = o;
        let a = n >> 1;
        for (; i.length < a; )
          i.push(q.empty);
        i.push(o ? e.slice(r, r + o) : q.empty);
      }
      r += o;
    }
    return new K(t, i);
  }
  /**
  Combine two subsequent change sets into a single set. `other`
  must start in the document produced by `this`. If `this` goes
  `docA` → `docB` and `other` represents `docB` → `docC`, the
  returned value will represent the change `docA` → `docC`.
  */
  compose(e) {
    return this.empty ? e : e.empty ? this : yl(this, e, !0);
  }
  /**
  Given another change set starting in the same document, maps this
  change set over the other, producing a new change set that can be
  applied to the document produced by applying `other`. When
  `before` is `true`, order changes as if `this` comes before
  `other`, otherwise (the default) treat `other` as coming first.
  
  Given two changes `A` and `B`, `A.compose(B.map(A))` and
  `B.compose(A.map(B, true))` will produce the same document. This
  provides a basic form of [operational
  transformation](https://en.wikipedia.org/wiki/Operational_transformation),
  and can be used for collaborative editing.
  */
  map(e, t = !1) {
    return e.empty ? this : Ss(this, e, t, !0);
  }
  /**
  Iterate over the changed ranges in the document, calling `f` for
  each, with the range in the original document (`fromA`-`toA`)
  and the range that replaces it in the new document
  (`fromB`-`toB`).
  
  When `individual` is true, adjacent changes are reported
  separately.
  */
  iterChanges(e, t = !1) {
    ys(this, e, t);
  }
  /**
  Get a [change description](https://codemirror.net/6/docs/ref/#state.ChangeDesc) for this change
  set.
  */
  get desc() {
    return Fe.create(this.sections);
  }
  /**
  @internal
  */
  filter(e) {
    let t = [], i = [], n = [], r = new di(this);
    e: for (let o = 0, l = 0; ; ) {
      let a = o == e.length ? 1e9 : e[o++];
      for (; l < a || l == a && r.len == 0; ) {
        if (r.done)
          break e;
        let f = Math.min(r.len, a - l);
        re(n, f, -1);
        let c = r.ins == -1 ? -1 : r.off == 0 ? r.ins : 0;
        re(t, f, c), c > 0 && ct(i, t, r.text), r.forward(f), l += f;
      }
      let h = e[o++];
      for (; l < h; ) {
        if (r.done)
          break e;
        let f = Math.min(r.len, h - l);
        re(t, f, -1), re(n, f, r.ins == -1 ? -1 : r.off == 0 ? r.ins : 0), r.forward(f), l += f;
      }
    }
    return {
      changes: new K(t, i),
      filtered: Fe.create(n)
    };
  }
  /**
  Serialize this change set to a JSON-representable value.
  */
  toJSON() {
    let e = [];
    for (let t = 0; t < this.sections.length; t += 2) {
      let i = this.sections[t], n = this.sections[t + 1];
      n < 0 ? e.push(i) : n == 0 ? e.push([i]) : e.push([i].concat(this.inserted[t >> 1].toJSON()));
    }
    return e;
  }
  /**
  Create a change set for the given changes, for a document of the
  given length, using `lineSep` as line separator.
  */
  static of(e, t, i) {
    let n = [], r = [], o = 0, l = null;
    function a(f = !1) {
      if (!f && !n.length)
        return;
      o < t && re(n, t - o, -1);
      let c = new K(n, r);
      l = l ? l.compose(c.map(l)) : c, n = [], r = [], o = 0;
    }
    function h(f) {
      if (Array.isArray(f))
        for (let c of f)
          h(c);
      else if (f instanceof K) {
        if (f.length != t)
          throw new RangeError(`Mismatched change set length (got ${f.length}, expected ${t})`);
        a(), l = l ? l.compose(f.map(l)) : f;
      } else {
        let { from: c, to: u = c, insert: d } = f;
        if (c > u || c < 0 || u > t)
          throw new RangeError(`Invalid change range ${c} to ${u} (in doc of length ${t})`);
        let p = d ? typeof d == "string" ? q.of(d.split(i || Os)) : d : q.empty, g = p.length;
        if (c == u && g == 0)
          return;
        c < o && a(), c > o && re(n, c - o, -1), re(n, u - c, g), ct(r, n, p), o = u;
      }
    }
    return h(e), a(!l), l;
  }
  /**
  Create an empty changeset of the given length.
  */
  static empty(e) {
    return new K(e ? [e, -1] : [], []);
  }
  /**
  Create a changeset from its JSON representation (as produced by
  [`toJSON`](https://codemirror.net/6/docs/ref/#state.ChangeSet.toJSON).
  */
  static fromJSON(e) {
    if (!Array.isArray(e))
      throw new RangeError("Invalid JSON representation of ChangeSet");
    let t = [], i = [];
    for (let n = 0; n < e.length; n++) {
      let r = e[n];
      if (typeof r == "number")
        t.push(r, -1);
      else {
        if (!Array.isArray(r) || typeof r[0] != "number" || r.some((o, l) => l && typeof o != "string"))
          throw new RangeError("Invalid JSON representation of ChangeSet");
        if (r.length == 1)
          t.push(r[0], 0);
        else {
          for (; i.length < n; )
            i.push(q.empty);
          i[n] = q.of(r.slice(1)), t.push(r[0], i[n].length);
        }
      }
    }
    return new K(t, i);
  }
  /**
  @internal
  */
  static createSet(e, t) {
    return new K(e, t);
  }
}
function re(s, e, t, i = !1) {
  if (e == 0 && t <= 0)
    return;
  let n = s.length - 2;
  n >= 0 && t <= 0 && t == s[n + 1] ? s[n] += e : n >= 0 && e == 0 && s[n] == 0 ? s[n + 1] += t : i ? (s[n] += e, s[n + 1] += t) : s.push(e, t);
}
function ct(s, e, t) {
  if (t.length == 0)
    return;
  let i = e.length - 2 >> 1;
  if (i < s.length)
    s[s.length - 1] = s[s.length - 1].append(t);
  else {
    for (; s.length < i; )
      s.push(q.empty);
    s.push(t);
  }
}
function ys(s, e, t) {
  let i = s.inserted;
  for (let n = 0, r = 0, o = 0; o < s.sections.length; ) {
    let l = s.sections[o++], a = s.sections[o++];
    if (a < 0)
      n += l, r += l;
    else {
      let h = n, f = r, c = q.empty;
      for (; h += l, f += a, a && i && (c = c.append(i[o - 2 >> 1])), !(t || o == s.sections.length || s.sections[o + 1] < 0); )
        l = s.sections[o++], a = s.sections[o++];
      e(n, h, r, f, c), n = h, r = f;
    }
  }
}
function Ss(s, e, t, i = !1) {
  let n = [], r = i ? [] : null, o = new di(s), l = new di(e);
  for (let a = -1; ; ) {
    if (o.done && l.len || l.done && o.len)
      throw new Error("Mismatched change set lengths");
    if (o.ins == -1 && l.ins == -1) {
      let h = Math.min(o.len, l.len);
      re(n, h, -1), o.forward(h), l.forward(h);
    } else if (l.ins >= 0 && (o.ins < 0 || a == o.i || o.off == 0 && (l.len < o.len || l.len == o.len && !t))) {
      let h = l.len;
      for (re(n, l.ins, -1); h; ) {
        let f = Math.min(o.len, h);
        o.ins >= 0 && a < o.i && o.len <= f && (re(n, 0, o.ins), r && ct(r, n, o.text), a = o.i), o.forward(f), h -= f;
      }
      l.next();
    } else if (o.ins >= 0) {
      let h = 0, f = o.len;
      for (; f; )
        if (l.ins == -1) {
          let c = Math.min(f, l.len);
          h += c, f -= c, l.forward(c);
        } else if (l.ins == 0 && l.len < f)
          f -= l.len, l.next();
        else
          break;
      re(n, h, a < o.i ? o.ins : 0), r && a < o.i && ct(r, n, o.text), a = o.i, o.forward(o.len - f);
    } else {
      if (o.done && l.done)
        return r ? K.createSet(n, r) : Fe.create(n);
      throw new Error("Mismatched change set lengths");
    }
  }
}
function yl(s, e, t = !1) {
  let i = [], n = t ? [] : null, r = new di(s), o = new di(e);
  for (let l = !1; ; ) {
    if (r.done && o.done)
      return n ? K.createSet(i, n) : Fe.create(i);
    if (r.ins == 0)
      re(i, r.len, 0, l), r.next();
    else if (o.len == 0 && !o.done)
      re(i, 0, o.ins, l), n && ct(n, i, o.text), o.next();
    else {
      if (r.done || o.done)
        throw new Error("Mismatched change set lengths");
      {
        let a = Math.min(r.len2, o.len), h = i.length;
        if (r.ins == -1) {
          let f = o.ins == -1 ? -1 : o.off ? 0 : o.ins;
          re(i, a, f, l), n && f && ct(n, i, o.text);
        } else o.ins == -1 ? (re(i, r.off ? 0 : r.len, a, l), n && ct(n, i, r.textBit(a))) : (re(i, r.off ? 0 : r.len, o.off ? 0 : o.ins, l), n && !o.off && ct(n, i, o.text));
        l = (r.ins > a || o.ins >= 0 && o.len > a) && (l || i.length > h), r.forward2(a), o.forward(a);
      }
    }
  }
}
class di {
  constructor(e) {
    this.set = e, this.i = 0, this.next();
  }
  next() {
    let { sections: e } = this.set;
    this.i < e.length ? (this.len = e[this.i++], this.ins = e[this.i++]) : (this.len = 0, this.ins = -2), this.off = 0;
  }
  get done() {
    return this.ins == -2;
  }
  get len2() {
    return this.ins < 0 ? this.len : this.ins;
  }
  get text() {
    let { inserted: e } = this.set, t = this.i - 2 >> 1;
    return t >= e.length ? q.empty : e[t];
  }
  textBit(e) {
    let { inserted: t } = this.set, i = this.i - 2 >> 1;
    return i >= t.length && !e ? q.empty : t[i].slice(this.off, e == null ? void 0 : this.off + e);
  }
  forward(e) {
    e == this.len ? this.next() : (this.len -= e, this.off += e);
  }
  forward2(e) {
    this.ins == -1 ? this.forward(e) : e == this.ins ? this.next() : (this.ins -= e, this.off += e);
  }
}
class ht {
  constructor(e, t, i, n) {
    this.from = e, this.to = t, this.flags = i, this.goalColumn = n;
  }
  /**
  The anchor of the range—the side that doesn't move when you
  extend it.
  */
  get anchor() {
    return this.flags & 32 ? this.to : this.from;
  }
  /**
  The head of the range, which is moved when the range is
  [extended](https://codemirror.net/6/docs/ref/#state.SelectionRange.extend).
  */
  get head() {
    return this.flags & 32 ? this.from : this.to;
  }
  /**
  True when `anchor` and `head` are at the same position.
  */
  get empty() {
    return this.from == this.to;
  }
  /**
  If this is a cursor that is explicitly associated with the
  character on one of its sides, this returns the side. -1 means
  the character before its position, 1 the character after, and 0
  means no association.
  */
  get assoc() {
    return this.flags & 8 ? -1 : this.flags & 16 ? 1 : 0;
  }
  /**
  A flag that, when set, makes some selection-extending commands
  treat the range's head and anchor as exchangeable, so that for
  example Shift-ArrowUp will make the lower side of the selection
  the anchor, even if that was the head before. Used to implement
  MacOS-style undirectional selections.
  */
  get undirectional() {
    return (this.flags & 64) > 0;
  }
  /**
  The bidirectional text level associated with this cursor, if
  any.
  */
  get bidiLevel() {
    let e = this.flags & 7;
    return e == 7 ? null : e;
  }
  /**
  Map this range through a change, producing a valid range in the
  updated document.
  */
  map(e, t = -1) {
    let i, n;
    return this.empty ? i = n = e.mapPos(this.from, t) : (i = e.mapPos(this.from, 1), n = e.mapPos(this.to, -1)), i == this.from && n == this.to ? this : new ht(i, n, this.flags, this.goalColumn);
  }
  /**
  Extend this range to cover at least `from` to `to`.
  */
  extend(e, t = e, i = 0) {
    if (e <= this.anchor && t >= this.anchor)
      return y.range(e, t, void 0, void 0, i);
    let n = Math.abs(e - this.anchor) > Math.abs(t - this.anchor) ? e : t;
    return y.range(this.anchor, n, void 0, void 0, i);
  }
  /**
  Compare this range to another range.
  */
  eq(e, t = !1) {
    return this.anchor == e.anchor && this.head == e.head && this.goalColumn == e.goalColumn && (!t || !this.empty || this.assoc == e.assoc);
  }
  /**
  Return a JSON-serializable object representing the range.
  */
  toJSON() {
    return { anchor: this.anchor, head: this.head };
  }
  /**
  Convert a JSON representation of a range to a `SelectionRange`
  instance.
  */
  static fromJSON(e) {
    if (!e || typeof e.anchor != "number" || typeof e.head != "number")
      throw new RangeError("Invalid JSON representation for SelectionRange");
    return y.range(e.anchor, e.head);
  }
  /**
  @internal
  */
  static create(e, t, i, n) {
    return new ht(e, t, i, n);
  }
}
class y {
  constructor(e, t) {
    this.ranges = e, this.mainIndex = t;
  }
  /**
  Map a selection through a change. Used to adjust the selection
  position for changes.
  */
  map(e, t = -1) {
    return e.empty ? this : y.create(this.ranges.map((i) => i.map(e, t)), this.mainIndex);
  }
  /**
  Compare this selection to another selection. By default, ranges
  are compared only by position. When `includeAssoc` is true,
  cursor ranges must also have the same
  [`assoc`](https://codemirror.net/6/docs/ref/#state.SelectionRange.assoc) value.
  */
  eq(e, t = !1) {
    if (this.ranges.length != e.ranges.length || this.mainIndex != e.mainIndex)
      return !1;
    for (let i = 0; i < this.ranges.length; i++)
      if (!this.ranges[i].eq(e.ranges[i], t))
        return !1;
    return !0;
  }
  /**
  Get the primary selection range. Usually, you should make sure
  your code applies to _all_ ranges, by using methods like
  [`changeByRange`](https://codemirror.net/6/docs/ref/#state.EditorState.changeByRange).
  */
  get main() {
    return this.ranges[this.mainIndex];
  }
  /**
  Make sure the selection only has one range. Returns a selection
  holding only the main range from this selection.
  */
  asSingle() {
    return this.ranges.length == 1 ? this : new y([this.main], 0);
  }
  /**
  Extend this selection with an extra range.
  */
  addRange(e, t = !0) {
    return y.create([e].concat(this.ranges), t ? 0 : this.mainIndex + 1);
  }
  /**
  Replace a given range with another range, and then normalize the
  selection to merge and sort ranges if necessary.
  */
  replaceRange(e, t = this.mainIndex) {
    let i = this.ranges.slice();
    return i[t] = e, y.create(i, this.mainIndex);
  }
  /**
  Convert this selection to an object that can be serialized to
  JSON.
  */
  toJSON() {
    return { ranges: this.ranges.map((e) => e.toJSON()), main: this.mainIndex };
  }
  /**
  Create a selection from a JSON representation.
  */
  static fromJSON(e) {
    if (!e || !Array.isArray(e.ranges) || typeof e.main != "number" || e.main >= e.ranges.length)
      throw new RangeError("Invalid JSON representation for EditorSelection");
    return new y(e.ranges.map((t) => ht.fromJSON(t)), e.main);
  }
  /**
  Create a selection holding a single range.
  */
  static single(e, t = e) {
    return new y([y.range(e, t)], 0);
  }
  /**
  Sort and merge the given set of ranges, creating a valid
  selection.
  */
  static create(e, t = 0) {
    if (e.length == 0)
      throw new RangeError("A selection needs at least one range");
    for (let i = 0, n = 0; n < e.length; n++) {
      let r = e[n];
      if (r.empty ? r.from <= i : r.from < i)
        return y.normalized(e.slice(), t);
      i = r.to;
    }
    return new y(e, t);
  }
  /**
  Create a cursor selection range at the given position. You can
  safely ignore the optional arguments in most situations.
  */
  static cursor(e, t = 0, i, n) {
    return ht.create(e, e, (t == 0 ? 0 : t < 0 ? 8 : 16) | (i == null ? 7 : Math.min(6, i)), n);
  }
  /**
  Create a selection range.
  */
  static range(e, t, i, n, r) {
    let o = n == null ? 7 : Math.min(6, n);
    return !r && e != t && (r = t < e ? 1 : -1), r && (o |= r < 0 ? 8 : 16), t < e ? ht.create(t, e, o | 32, i) : ht.create(e, t, o, i);
  }
  /**
  Create an [undirectional](https://codemirror.net/6/docs/ref/#state.SelectionRange.undirectional)
  selection range.
  */
  static undirectionalRange(e, t) {
    return ht.create(e, t, 64, void 0);
  }
  /**
  @internal
  */
  static normalized(e, t = 0) {
    let i = e[t];
    e.sort((n, r) => n.from - r.from), t = e.indexOf(i);
    for (let n = 1; n < e.length; n++) {
      let r = e[n], o = e[n - 1];
      if (r.empty ? r.from <= o.to : r.from < o.to) {
        let l = o.from, a = Math.max(r.to, o.to);
        n <= t && t--, e.splice(--n, 2, r.anchor > r.head ? y.range(a, l) : y.range(l, a));
      }
    }
    return new y(e, t);
  }
}
function Sl(s, e) {
  for (let t of s.ranges)
    if (t.to > e)
      throw new RangeError("Selection points outside of document");
}
let ar = 0;
class Q {
  constructor(e, t, i, n, r) {
    this.combine = e, this.compareInput = t, this.compare = i, this.isStatic = n, this.id = ar++, this.default = e([]), this.extensions = typeof r == "function" ? r(this) : r;
  }
  /**
  Returns a facet reader for this facet, which can be used to
  [read](https://codemirror.net/6/docs/ref/#state.EditorState.facet) it but not to define values for it.
  */
  get reader() {
    return this;
  }
  /**
  Define a new facet.
  */
  static define(e = {}) {
    return new Q(e.combine || ((t) => t), e.compareInput || ((t, i) => t === i), e.compare || (e.combine ? (t, i) => t === i : hr), !!e.static, e.enables);
  }
  /**
  Returns an extension that adds the given value to this facet.
  */
  of(e) {
    return new Zi([], this, 0, e);
  }
  /**
  Create an extension that computes a value for the facet from a
  state. You must take care to declare the parts of the state that
  this value depends on, since your function is only called again
  for a new state when one of those parts changed.
  
  In cases where your value depends only on a single field, you'll
  want to use the [`from`](https://codemirror.net/6/docs/ref/#state.Facet.from) method instead.
  */
  compute(e, t) {
    if (this.isStatic)
      throw new Error("Can't compute a static facet");
    return new Zi(e, this, 1, t);
  }
  /**
  Create an extension that computes zero or more values for this
  facet from a state.
  */
  computeN(e, t) {
    if (this.isStatic)
      throw new Error("Can't compute a static facet");
    return new Zi(e, this, 2, t);
  }
  from(e, t) {
    return t || (t = (i) => i), this.compute([e], (i) => t(i.field(e)));
  }
}
function hr(s, e) {
  return s == e || s.length == e.length && s.every((t, i) => t === e[i]);
}
class Zi {
  constructor(e, t, i, n) {
    this.dependencies = e, this.facet = t, this.type = i, this.value = n, this.id = ar++;
  }
  dynamicSlot(e) {
    var t;
    let i = this.value, n = this.facet.compareInput, r = this.id, o = e[r] >> 1, l = this.type == 2, a = !1, h = !1, f = [];
    for (let c of this.dependencies)
      c == "doc" ? a = !0 : c == "selection" ? h = !0 : (((t = e[c.id]) !== null && t !== void 0 ? t : 1) & 1) == 0 && f.push(e[c.id]);
    return {
      create(c) {
        return c.values[o] = i(c), 1;
      },
      update(c, u) {
        if (a && u.docChanged || h && (u.docChanged || u.selection) || xs(c, f)) {
          let d = i(c);
          if (l ? !Ir(d, c.values[o], n) : !n(d, c.values[o]))
            return c.values[o] = d, 1;
        }
        return 0;
      },
      reconfigure: (c, u) => {
        let d, p = u.config.address[r];
        if (p != null) {
          let g = hn(u, p);
          if (this.dependencies.every((m) => m instanceof Q ? u.facet(m) === c.facet(m) : m instanceof Ue ? u.field(m, !1) == c.field(m, !1) : !0) || (l ? Ir(d = i(c), g, n) : n(d = i(c), g)))
            return c.values[o] = g, 0;
        } else
          d = i(c);
        return c.values[o] = d, 1;
      }
    };
  }
  get extension() {
    return this;
  }
}
function Ir(s, e, t) {
  if (s.length != e.length)
    return !1;
  for (let i = 0; i < s.length; i++)
    if (!t(s[i], e[i]))
      return !1;
  return !0;
}
function xs(s, e) {
  let t = !1;
  for (let i of e)
    ai(s, i) & 1 && (t = !0);
  return t;
}
function Hh(s, e, t) {
  let i = t.map((a) => s[a.id]), n = t.map((a) => a.type), r = i.filter((a) => !(a & 1)), o = s[e.id] >> 1;
  function l(a) {
    let h = [];
    for (let f = 0; f < i.length; f++) {
      let c = hn(a, i[f]);
      if (n[f] == 2)
        for (let u of c)
          h.push(u);
      else
        h.push(c);
    }
    return e.combine(h);
  }
  return {
    create(a) {
      for (let h of i)
        ai(a, h);
      return a.values[o] = l(a), 1;
    },
    update(a, h) {
      if (!xs(a, r))
        return 0;
      let f = l(a);
      return e.compare(f, a.values[o]) ? 0 : (a.values[o] = f, 1);
    },
    reconfigure(a, h) {
      let f = xs(a, i), c = h.config.facets[e.id], u = h.facet(e);
      if (c && !f && hr(t, c))
        return a.values[o] = u, 0;
      let d = l(a);
      return e.compare(d, u) ? (a.values[o] = u, 0) : (a.values[o] = d, 1);
    }
  };
}
const Ei = /* @__PURE__ */ Q.define({ static: !0 });
class Ue {
  constructor(e, t, i, n, r) {
    this.id = e, this.createF = t, this.updateF = i, this.compareF = n, this.spec = r, this.provides = void 0;
  }
  /**
  Define a state field.
  */
  static define(e) {
    let t = new Ue(ar++, e.create, e.update, e.compare || ((i, n) => i === n), e);
    return e.provide && (t.provides = e.provide(t)), t;
  }
  create(e) {
    let t = e.facet(Ei).find((i) => i.field == this);
    return ((t == null ? void 0 : t.create) || this.createF)(e);
  }
  /**
  @internal
  */
  slot(e) {
    let t = e[this.id] >> 1;
    return {
      create: (i) => (i.values[t] = this.create(i), 1),
      update: (i, n) => {
        let r = i.values[t], o = this.updateF(r, n);
        return this.compareF(r, o) ? 0 : (i.values[t] = o, 1);
      },
      reconfigure: (i, n) => {
        let r = i.facet(Ei), o = n.facet(Ei), l;
        return (l = r.find((a) => a.field == this)) && l != o.find((a) => a.field == this) ? (i.values[t] = l.create(i), 1) : n.config.address[this.id] != null ? (i.values[t] = n.field(this), 0) : (i.values[t] = this.create(i), 1);
      }
    };
  }
  /**
  Returns an extension that enables this field and overrides the
  way it is initialized. Can be useful when you need to provide a
  non-default starting value for the field.
  */
  init(e) {
    return [this, Ei.of({ field: this, create: e })];
  }
  /**
  State field instances can be used as
  [`Extension`](https://codemirror.net/6/docs/ref/#state.Extension) values to enable the field in a
  given state.
  */
  get extension() {
    return this;
  }
}
const bt = { lowest: 4, low: 3, default: 2, high: 1, highest: 0 };
function ei(s) {
  return (e) => new xl(e, s);
}
const vi = {
  /**
  The highest precedence level, for extensions that should end up
  near the start of the precedence ordering.
  */
  highest: /* @__PURE__ */ ei(bt.highest),
  /**
  A higher-than-default precedence, for extensions that should
  come before those with default precedence.
  */
  high: /* @__PURE__ */ ei(bt.high),
  /**
  The default precedence, which is also used for extensions
  without an explicit precedence.
  */
  default: /* @__PURE__ */ ei(bt.default),
  /**
  A lower-than-default precedence.
  */
  low: /* @__PURE__ */ ei(bt.low),
  /**
  The lowest precedence level. Meant for things that should end up
  near the end of the extension order.
  */
  lowest: /* @__PURE__ */ ei(bt.lowest)
};
class xl {
  constructor(e, t) {
    this.inner = e, this.prec = t;
  }
  get extension() {
    return this;
  }
}
class Qn {
  /**
  Create an instance of this compartment to add to your [state
  configuration](https://codemirror.net/6/docs/ref/#state.EditorStateConfig.extensions).
  */
  of(e) {
    return new bs(this, e);
  }
  /**
  Create an [effect](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) that
  reconfigures this compartment.
  */
  reconfigure(e) {
    return Qn.reconfigure.of({ compartment: this, extension: e });
  }
  /**
  Get the current content of the compartment in the state, or
  `undefined` if it isn't present.
  */
  get(e) {
    return e.config.compartments.get(this);
  }
}
class bs {
  constructor(e, t) {
    this.compartment = e, this.inner = t;
  }
  get extension() {
    return this;
  }
}
class an {
  constructor(e, t, i, n, r, o) {
    for (this.base = e, this.compartments = t, this.dynamicSlots = i, this.address = n, this.staticValues = r, this.facets = o, this.statusTemplate = []; this.statusTemplate.length < i.length; )
      this.statusTemplate.push(
        0
        /* SlotStatus.Unresolved */
      );
  }
  staticFacet(e) {
    let t = this.address[e.id];
    return t == null ? e.default : this.staticValues[t >> 1];
  }
  static resolve(e, t, i) {
    let n = [], r = /* @__PURE__ */ Object.create(null), o = /* @__PURE__ */ new Map();
    for (let u of jh(e, t, o))
      u instanceof Ue ? n.push(u) : (r[u.facet.id] || (r[u.facet.id] = [])).push(u);
    let l = /* @__PURE__ */ Object.create(null), a = [], h = [];
    for (let u of n)
      l[u.id] = h.length << 1, h.push((d) => u.slot(d));
    let f = i == null ? void 0 : i.config.facets;
    for (let u in r) {
      let d = r[u], p = d[0].facet, g = f && f[u] || [];
      if (d.every(
        (m) => m.type == 0
        /* Provider.Static */
      ))
        if (l[p.id] = a.length << 1 | 1, hr(g, d))
          a.push(i.facet(p));
        else {
          let m = p.combine(d.map((O) => O.value));
          a.push(i && p.compare(m, i.facet(p)) ? i.facet(p) : m);
        }
      else {
        for (let m of d)
          m.type == 0 ? (l[m.id] = a.length << 1 | 1, a.push(m.value)) : (l[m.id] = h.length << 1, h.push((O) => m.dynamicSlot(O)));
        l[p.id] = h.length << 1, h.push((m) => Hh(m, p, d));
      }
    }
    let c = h.map((u) => u(l));
    return new an(e, o, c, l, a, r);
  }
}
function jh(s, e, t) {
  let i = [[], [], [], [], []], n = /* @__PURE__ */ new Map();
  function r(o, l) {
    let a = n.get(o);
    if (a != null) {
      if (a <= l)
        return;
      let h = i[a].indexOf(o);
      h > -1 && i[a].splice(h, 1), o instanceof bs && t.delete(o.compartment);
    }
    if (n.set(o, l), Array.isArray(o))
      for (let h of o)
        r(h, l);
    else if (o instanceof bs) {
      if (t.has(o.compartment))
        throw new RangeError("Duplicate use of compartment in extensions");
      let h = e.get(o.compartment) || o.inner;
      t.set(o.compartment, h), r(h, l);
    } else if (o instanceof xl)
      r(o.inner, o.prec);
    else if (o instanceof Ue)
      i[l].push(o), o.provides && r(o.provides, l);
    else if (o instanceof Zi)
      i[l].push(o), o.facet.extensions && r(o.facet.extensions, bt.default);
    else {
      let h = o.extension;
      if (!h)
        throw new Error(`Unrecognized extension value in extension set (${o}).`);
      if (h == o)
        throw new Error(`Unrecognized extension value in extension set (${o}). This sometimes happens because multiple instances of @codemirror/state are loaded, breaking instanceof checks.`);
      r(h, l);
    }
  }
  return r(s, bt.default), i.reduce((o, l) => o.concat(l));
}
function ai(s, e) {
  if (e & 1)
    return 2;
  let t = e >> 1, i = s.status[t];
  if (i == 4)
    throw new Error("Cyclic dependency between fields and/or facets");
  if (i & 2)
    return i;
  s.status[t] = 4;
  let n = s.computeSlot(s, s.config.dynamicSlots[t]);
  return s.status[t] = 2 | n;
}
function hn(s, e) {
  return e & 1 ? s.config.staticValues[e >> 1] : s.values[e >> 1];
}
const bl = /* @__PURE__ */ Q.define(), ks = /* @__PURE__ */ Q.define({
  combine: (s) => s.some((e) => e),
  static: !0
}), kl = /* @__PURE__ */ Q.define({
  combine: (s) => s.length ? s[0] : void 0,
  static: !0
}), wl = /* @__PURE__ */ Q.define(), vl = /* @__PURE__ */ Q.define(), Tl = /* @__PURE__ */ Q.define(), Ql = /* @__PURE__ */ Q.define({
  combine: (s) => s.length ? s[0] : !1
});
class st {
  /**
  @internal
  */
  constructor(e, t) {
    this.type = e, this.value = t;
  }
  /**
  Define a new type of annotation.
  */
  static define() {
    return new Yh();
  }
}
class Yh {
  /**
  Create an instance of this annotation.
  */
  of(e) {
    return new st(this, e);
  }
}
class Zh {
  /**
  @internal
  */
  constructor(e) {
    this.map = e;
  }
  /**
  Create a [state effect](https://codemirror.net/6/docs/ref/#state.StateEffect) instance of this
  type.
  */
  of(e) {
    return new F(this, e);
  }
}
class F {
  /**
  @internal
  */
  constructor(e, t) {
    this.type = e, this.value = t;
  }
  /**
  Map this effect through a position mapping. Will return
  `undefined` when that ends up deleting the effect.
  */
  map(e) {
    let t = this.type.map(this.value, e);
    return t === void 0 ? void 0 : t == this.value ? this : new F(this.type, t);
  }
  /**
  Tells you whether this effect object is of a given
  [type](https://codemirror.net/6/docs/ref/#state.StateEffectType).
  */
  is(e) {
    return this.type == e;
  }
  /**
  Define a new effect type. The type parameter indicates the type
  of values that his effect holds. It should be a type that
  doesn't include `undefined`, since that is used in
  [mapping](https://codemirror.net/6/docs/ref/#state.StateEffect.map) to indicate that an effect is
  removed.
  */
  static define(e = {}) {
    return new Zh(e.map || ((t) => t));
  }
  /**
  Map an array of effects through a change set.
  */
  static mapEffects(e, t) {
    if (!e.length)
      return e;
    let i = [];
    for (let n of e) {
      let r = n.map(t);
      r && i.push(r);
    }
    return i;
  }
}
F.reconfigure = /* @__PURE__ */ F.define();
F.appendConfig = /* @__PURE__ */ F.define();
class Z {
  constructor(e, t, i, n, r, o) {
    this.startState = e, this.changes = t, this.selection = i, this.effects = n, this.annotations = r, this.scrollIntoView = o, this._doc = null, this._state = null, i && Sl(i, t.newLength), r.some((l) => l.type == Z.time) || (this.annotations = r.concat(Z.time.of(Date.now())));
  }
  /**
  @internal
  */
  static create(e, t, i, n, r, o) {
    return new Z(e, t, i, n, r, o);
  }
  /**
  The new document produced by the transaction. Contrary to
  [`.state`](https://codemirror.net/6/docs/ref/#state.Transaction.state)`.doc`, accessing this won't
  force the entire new state to be computed right away, so it is
  recommended that [transaction
  filters](https://codemirror.net/6/docs/ref/#state.EditorState^transactionFilter) use this getter
  when they need to look at the new document.
  */
  get newDoc() {
    return this._doc || (this._doc = this.changes.apply(this.startState.doc));
  }
  /**
  The new selection produced by the transaction. If
  [`this.selection`](https://codemirror.net/6/docs/ref/#state.Transaction.selection) is undefined,
  this will [map](https://codemirror.net/6/docs/ref/#state.EditorSelection.map) the start state's
  current selection through the changes made by the transaction.
  */
  get newSelection() {
    return this.selection || this.startState.selection.map(this.changes);
  }
  /**
  The new state created by the transaction. Computed on demand
  (but retained for subsequent access), so it is recommended not to
  access it in [transaction
  filters](https://codemirror.net/6/docs/ref/#state.EditorState^transactionFilter) when possible.
  */
  get state() {
    return this._state || this.startState.applyTransaction(this), this._state;
  }
  /**
  Get the value of the given annotation type, if any.
  */
  annotation(e) {
    for (let t of this.annotations)
      if (t.type == e)
        return t.value;
  }
  /**
  Indicates whether the transaction changed the document.
  */
  get docChanged() {
    return !this.changes.empty;
  }
  /**
  Indicates whether this transaction reconfigures the state
  (through a [configuration compartment](https://codemirror.net/6/docs/ref/#state.Compartment) or
  with a top-level configuration
  [effect](https://codemirror.net/6/docs/ref/#state.StateEffect^reconfigure).
  */
  get reconfigured() {
    return this.startState.config != this.state.config;
  }
  /**
  Returns true if the transaction has a [user
  event](https://codemirror.net/6/docs/ref/#state.Transaction^userEvent) annotation that is equal to
  or more specific than `event`. For example, if the transaction
  has `"select.pointer"` as user event, `"select"` and
  `"select.pointer"` will match it.
  */
  isUserEvent(e) {
    let t = this.annotation(Z.userEvent);
    return !!(t && (t == e || t.length > e.length && t.slice(0, e.length) == e && t[e.length] == "."));
  }
}
Z.time = /* @__PURE__ */ st.define();
Z.userEvent = /* @__PURE__ */ st.define();
Z.addToHistory = /* @__PURE__ */ st.define();
Z.remote = /* @__PURE__ */ st.define();
function Kh(s, e) {
  let t = [];
  for (let i = 0, n = 0; ; ) {
    let r, o;
    if (i < s.length && (n == e.length || e[n] >= s[i]))
      r = s[i++], o = s[i++];
    else if (n < e.length)
      r = e[n++], o = e[n++];
    else
      return t;
    !t.length || t[t.length - 1] < r ? t.push(r, o) : t[t.length - 1] < o && (t[t.length - 1] = o);
  }
}
function Pl(s, e, t) {
  var i;
  let n, r, o;
  return t ? (n = e.changes, r = K.empty(e.changes.length), o = s.changes.compose(e.changes)) : (n = e.changes.map(s.changes), r = s.changes.mapDesc(e.changes, !0), o = s.changes.compose(n)), {
    changes: o,
    selection: e.selection ? e.selection.map(r) : (i = s.selection) === null || i === void 0 ? void 0 : i.map(n),
    effects: F.mapEffects(s.effects, n).concat(F.mapEffects(e.effects, r)),
    annotations: s.annotations.length ? s.annotations.concat(e.annotations) : e.annotations,
    scrollIntoView: s.scrollIntoView || e.scrollIntoView
  };
}
function ws(s, e, t) {
  let i = e.selection, n = Wt(e.annotations);
  return e.userEvent && (n = n.concat(Z.userEvent.of(e.userEvent))), {
    changes: e.changes instanceof K ? e.changes : K.of(e.changes || [], t, s.facet(kl)),
    selection: i && (i instanceof y ? i : y.single(i.anchor, i.head)),
    effects: Wt(e.effects),
    annotations: n,
    scrollIntoView: !!e.scrollIntoView
  };
}
function Al(s, e, t) {
  let i = ws(s, e.length ? e[0] : {}, s.doc.length);
  e.length && e[0].filter === !1 && (t = !1);
  for (let r = 1; r < e.length; r++) {
    e[r].filter === !1 && (t = !1);
    let o = !!e[r].sequential;
    i = Pl(i, ws(s, e[r], o ? i.changes.newLength : s.doc.length), o);
  }
  let n = Z.create(s, i.changes, i.selection, i.effects, i.annotations, i.scrollIntoView);
  return ef(t ? Jh(n) : n);
}
function Jh(s) {
  let e = s.startState, t = !0;
  for (let n of e.facet(wl)) {
    let r = n(s);
    if (r === !1) {
      t = !1;
      break;
    }
    Array.isArray(r) && (t = t === !0 ? r : Kh(t, r));
  }
  if (t !== !0) {
    let n, r;
    if (t === !1)
      r = s.changes.invertedDesc, n = K.empty(e.doc.length);
    else {
      let o = s.changes.filter(t);
      n = o.changes, r = o.filtered.mapDesc(o.changes).invertedDesc;
    }
    s = Z.create(e, n, s.selection && s.selection.map(r), F.mapEffects(s.effects, r), s.annotations, s.scrollIntoView);
  }
  let i = e.facet(vl);
  for (let n = i.length - 1; n >= 0; n--) {
    let r = i[n](s);
    r instanceof Z ? s = r : Array.isArray(r) && r.length == 1 && r[0] instanceof Z ? s = r[0] : s = Al(e, Wt(r), !1);
  }
  return s;
}
function ef(s) {
  let e = s.startState, t = e.facet(Tl), i = s;
  for (let n = t.length - 1; n >= 0; n--) {
    let r = t[n](s);
    r && Object.keys(r).length && (i = Pl(i, ws(e, r, s.changes.newLength), !0));
  }
  return i == s ? s : Z.create(e, s.changes, s.selection, i.effects, i.annotations, i.scrollIntoView);
}
const tf = [];
function Wt(s) {
  return s == null ? tf : Array.isArray(s) ? s : [s];
}
var tt = /* @__PURE__ */ (function(s) {
  return s[s.Word = 0] = "Word", s[s.Space = 1] = "Space", s[s.Other = 2] = "Other", s;
})(tt || (tt = {}));
const nf = /[\u00df\u0587\u0590-\u05f4\u0600-\u06ff\u3040-\u309f\u30a0-\u30ff\u3400-\u4db5\u4e00-\u9fcc\uac00-\ud7af]/;
let vs;
try {
  vs = /* @__PURE__ */ new RegExp("[\\p{Alphabetic}\\p{Number}_]", "u");
} catch {
}
function sf(s) {
  if (vs)
    return vs.test(s);
  for (let e = 0; e < s.length; e++) {
    let t = s[e];
    if (/\w/.test(t) || t > "" && (t.toUpperCase() != t.toLowerCase() || nf.test(t)))
      return !0;
  }
  return !1;
}
function rf(s) {
  return (e) => {
    if (!/\S/.test(e))
      return tt.Space;
    if (sf(e))
      return tt.Word;
    for (let t = 0; t < s.length; t++)
      if (e.indexOf(s[t]) > -1)
        return tt.Word;
    return tt.Other;
  };
}
class z {
  constructor(e, t, i, n, r, o) {
    this.config = e, this.doc = t, this.selection = i, this.values = n, this.status = e.statusTemplate.slice(), this.computeSlot = r, o && (o._state = this);
    for (let l = 0; l < this.config.dynamicSlots.length; l++)
      ai(this, l << 1);
    this.computeSlot = null;
  }
  field(e, t = !0) {
    let i = this.config.address[e.id];
    if (i == null) {
      if (t)
        throw new RangeError("Field is not present in this state");
      return;
    }
    return ai(this, i), hn(this, i);
  }
  /**
  Create a [transaction](https://codemirror.net/6/docs/ref/#state.Transaction) that updates this
  state. Any number of [transaction specs](https://codemirror.net/6/docs/ref/#state.TransactionSpec)
  can be passed. Unless
  [`sequential`](https://codemirror.net/6/docs/ref/#state.TransactionSpec.sequential) is set, the
  [changes](https://codemirror.net/6/docs/ref/#state.TransactionSpec.changes) (if any) of each spec
  are assumed to start in the _current_ document (not the document
  produced by previous specs), and its
  [selection](https://codemirror.net/6/docs/ref/#state.TransactionSpec.selection) and
  [effects](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) are assumed to refer
  to the document created by its _own_ changes. The resulting
  transaction contains the combined effect of all the different
  specs. For [selection](https://codemirror.net/6/docs/ref/#state.TransactionSpec.selection), later
  specs take precedence over earlier ones.
  */
  update(...e) {
    return Al(this, e, !0);
  }
  /**
  @internal
  */
  applyTransaction(e) {
    let t = this.config, { base: i, compartments: n } = t;
    for (let l of e.effects)
      l.is(Qn.reconfigure) ? (t && (n = /* @__PURE__ */ new Map(), t.compartments.forEach((a, h) => n.set(h, a)), t = null), n.set(l.value.compartment, l.value.extension)) : l.is(F.reconfigure) ? (t = null, i = l.value) : l.is(F.appendConfig) && (t = null, i = Wt(i).concat(l.value));
    let r;
    t ? r = e.startState.values.slice() : (t = an.resolve(i, n, this), r = new z(t, this.doc, this.selection, t.dynamicSlots.map(() => null), (a, h) => h.reconfigure(a, this), null).values);
    let o = e.startState.facet(ks) ? e.newSelection : e.newSelection.asSingle();
    new z(t, e.newDoc, o, r, (l, a) => a.update(l, e), e);
  }
  /**
  Create a [transaction spec](https://codemirror.net/6/docs/ref/#state.TransactionSpec) that
  replaces every selection range with the given content.
  */
  replaceSelection(e) {
    return typeof e == "string" && (e = this.toText(e)), this.changeByRange((t) => ({
      changes: { from: t.from, to: t.to, insert: e },
      range: y.cursor(t.from + e.length, -1)
    }));
  }
  /**
  Create a set of changes and a new selection by running the given
  function for each range in the active selection. The function
  can return an optional set of changes (in the coordinate space
  of the start document), plus an updated range (in the coordinate
  space of the document produced by the call's own changes). This
  method will merge all the changes and ranges into a single
  changeset and selection, and return it as a [transaction
  spec](https://codemirror.net/6/docs/ref/#state.TransactionSpec), which can be passed to
  [`update`](https://codemirror.net/6/docs/ref/#state.EditorState.update).
  */
  changeByRange(e) {
    let t = this.selection, i = e(t.ranges[0]), n = this.changes(i.changes), r = [i.range], o = Wt(i.effects);
    for (let l = 1; l < t.ranges.length; l++) {
      let a = e(t.ranges[l]), h = this.changes(a.changes), f = h.map(n);
      for (let u = 0; u < l; u++)
        r[u] = r[u].map(f);
      let c = n.mapDesc(h, !0);
      r.push(a.range.map(c)), n = n.compose(f), o = F.mapEffects(o, f).concat(F.mapEffects(Wt(a.effects), c));
    }
    return {
      changes: n,
      selection: y.create(r, t.mainIndex),
      effects: o
    };
  }
  /**
  Create a [change set](https://codemirror.net/6/docs/ref/#state.ChangeSet) from the given change
  description, taking the state's document length and line
  separator into account.
  */
  changes(e = []) {
    return e instanceof K ? e : K.of(e, this.doc.length, this.facet(z.lineSeparator));
  }
  /**
  Using the state's [line
  separator](https://codemirror.net/6/docs/ref/#state.EditorState^lineSeparator), create a
  [`Text`](https://codemirror.net/6/docs/ref/#state.Text) instance from the given string.
  */
  toText(e) {
    return q.of(e.split(this.facet(z.lineSeparator) || Os));
  }
  /**
  Return the given range of the document as a string.
  */
  sliceDoc(e = 0, t = this.doc.length) {
    return this.doc.sliceString(e, t, this.lineBreak);
  }
  /**
  Get the value of a state [facet](https://codemirror.net/6/docs/ref/#state.Facet).
  */
  facet(e) {
    let t = this.config.address[e.id];
    return t == null ? e.default : (ai(this, t), hn(this, t));
  }
  /**
  Convert this state to a JSON-serializable object. When custom
  fields should be serialized, you can pass them in as an object
  mapping property names (in the resulting object, which should
  not use `doc` or `selection`) to fields.
  */
  toJSON(e) {
    let t = {
      doc: this.sliceDoc(),
      selection: this.selection.toJSON()
    };
    if (e)
      for (let i in e) {
        let n = e[i];
        n instanceof Ue && this.config.address[n.id] != null && (t[i] = n.spec.toJSON(this.field(e[i]), this));
      }
    return t;
  }
  /**
  Deserialize a state from its JSON representation. When custom
  fields should be deserialized, pass the same object you passed
  to [`toJSON`](https://codemirror.net/6/docs/ref/#state.EditorState.toJSON) when serializing as
  third argument.
  */
  static fromJSON(e, t = {}, i) {
    if (!e || typeof e.doc != "string")
      throw new RangeError("Invalid JSON representation for EditorState");
    let n = [];
    if (i) {
      for (let r in i)
        if (Object.prototype.hasOwnProperty.call(e, r)) {
          let o = i[r], l = e[r];
          n.push(o.init((a) => o.spec.fromJSON(l, a)));
        }
    }
    return z.create({
      doc: e.doc,
      selection: y.fromJSON(e.selection),
      extensions: t.extensions ? n.concat([t.extensions]) : n
    });
  }
  /**
  Create a new state. You'll usually only need this when
  initializing an editor—updated states are created by applying
  transactions.
  */
  static create(e = {}) {
    let t = an.resolve(e.extensions || [], /* @__PURE__ */ new Map()), i = e.doc instanceof q ? e.doc : q.of((e.doc || "").split(t.staticFacet(z.lineSeparator) || Os)), n = e.selection ? e.selection instanceof y ? e.selection : y.single(e.selection.anchor, e.selection.head) : y.single(0);
    return Sl(n, i.length), t.staticFacet(ks) || (n = n.asSingle()), new z(t, i, n, t.dynamicSlots.map(() => null), (r, o) => o.create(r), null);
  }
  /**
  The size (in columns) of a tab in the document, determined by
  the [`tabSize`](https://codemirror.net/6/docs/ref/#state.EditorState^tabSize) facet.
  */
  get tabSize() {
    return this.facet(z.tabSize);
  }
  /**
  Get the proper [line-break](https://codemirror.net/6/docs/ref/#state.EditorState^lineSeparator)
  string for this state.
  */
  get lineBreak() {
    return this.facet(z.lineSeparator) || `
`;
  }
  /**
  Returns true when the editor is
  [configured](https://codemirror.net/6/docs/ref/#state.EditorState^readOnly) to be read-only.
  */
  get readOnly() {
    return this.facet(Ql);
  }
  /**
  Look up a translation for the given phrase (via the
  [`phrases`](https://codemirror.net/6/docs/ref/#state.EditorState^phrases) facet), or return the
  original string if no translation is found.
  
  If additional arguments are passed, they will be inserted in
  place of markers like `$1` (for the first value) and `$2`, etc.
  A single `$` is equivalent to `$1`, and `$$` will produce a
  literal dollar sign.
  */
  phrase(e, ...t) {
    for (let i of this.facet(z.phrases))
      if (Object.prototype.hasOwnProperty.call(i, e)) {
        e = i[e];
        break;
      }
    return t.length && (e = e.replace(/\$(\$|\d*)/g, (i, n) => {
      if (n == "$")
        return "$";
      let r = +(n || 1);
      return !r || r > t.length ? i : t[r - 1];
    })), e;
  }
  /**
  Find the values for a given language data field, provided by the
  the [`languageData`](https://codemirror.net/6/docs/ref/#state.EditorState^languageData) facet.
  
  Examples of language data fields are...
  
  - [`"commentTokens"`](https://codemirror.net/6/docs/ref/#commands.CommentTokens) for specifying
    comment syntax.
  - [`"autocomplete"`](https://codemirror.net/6/docs/ref/#autocomplete.autocompletion^config.override)
    for providing language-specific completion sources.
  - [`"wordChars"`](https://codemirror.net/6/docs/ref/#state.EditorState.charCategorizer) for adding
    characters that should be considered part of words in this
    language.
  - [`"closeBrackets"`](https://codemirror.net/6/docs/ref/#autocomplete.CloseBracketConfig) controls
    bracket closing behavior.
  */
  languageDataAt(e, t, i = -1) {
    let n = [];
    for (let r of this.facet(bl))
      for (let o of r(this, t, i))
        Object.prototype.hasOwnProperty.call(o, e) && n.push(o[e]);
    return n;
  }
  /**
  Return a function that can categorize strings (expected to
  represent a single [grapheme cluster](https://codemirror.net/6/docs/ref/#state.findClusterBreak))
  into one of:
  
   - Word (contains an alphanumeric character or a character
     explicitly listed in the local language's `"wordChars"`
     language data, which should be a string)
   - Space (contains only whitespace)
   - Other (anything else)
  */
  charCategorizer(e) {
    let t = this.languageDataAt("wordChars", e);
    return rf(t.length ? t[0] : "");
  }
  /**
  Find the word at the given position, meaning the range
  containing all [word](https://codemirror.net/6/docs/ref/#state.CharCategory.Word) characters
  around it. If no word characters are adjacent to the position,
  this returns null.
  */
  wordAt(e) {
    let { text: t, from: i, length: n } = this.doc.lineAt(e), r = this.charCategorizer(e), o = e - i, l = e - i;
    for (; o > 0; ) {
      let a = oe(t, o, !1);
      if (r(t.slice(a, o)) != tt.Word)
        break;
      o = a;
    }
    for (; l < n; ) {
      let a = oe(t, l);
      if (r(t.slice(l, a)) != tt.Word)
        break;
      l = a;
    }
    return o == l ? null : y.range(o + i, l + i);
  }
}
z.allowMultipleSelections = ks;
z.tabSize = /* @__PURE__ */ Q.define({
  combine: (s) => s.length ? s[0] : 4
});
z.lineSeparator = kl;
z.readOnly = Ql;
z.phrases = /* @__PURE__ */ Q.define({
  compare(s, e) {
    let t = Object.keys(s), i = Object.keys(e);
    return t.length == i.length && t.every((n) => s[n] == e[n]);
  }
});
z.languageData = bl;
z.changeFilter = wl;
z.transactionFilter = vl;
z.transactionExtender = Tl;
Qn.reconfigure = /* @__PURE__ */ F.define();
function Pn(s, e, t = {}) {
  let i = {};
  for (let n of s)
    for (let r of Object.keys(n)) {
      let o = n[r], l = i[r];
      if (l === void 0)
        i[r] = o;
      else if (!(l === o || o === void 0)) if (Object.hasOwnProperty.call(t, r))
        i[r] = t[r](l, o);
      else
        throw new Error("Config merge conflict for field " + r);
    }
  for (let n in e)
    i[n] === void 0 && (i[n] = e[n]);
  return i;
}
class ut {
  /**
  Compare this value with another value. Used when comparing
  rangesets. The default implementation compares by identity.
  Unless you are only creating a fixed number of unique instances
  of your value type, it is a good idea to implement this
  properly.
  */
  eq(e) {
    return this == e;
  }
  /**
  Create a [range](https://codemirror.net/6/docs/ref/#state.Range) with this value.
  */
  range(e, t = e) {
    return Ts.create(e, t, this);
  }
}
ut.prototype.startSide = ut.prototype.endSide = 0;
ut.prototype.point = !1;
ut.prototype.mapMode = ce.TrackDel;
function fr(s, e) {
  return s == e || s.constructor == e.constructor && s.eq(e);
}
let Ts = class Cl {
  constructor(e, t, i) {
    this.from = e, this.to = t, this.value = i;
  }
  /**
  @internal
  */
  static create(e, t, i) {
    return new Cl(e, t, i);
  }
};
function Qs(s, e) {
  return s.from - e.from || s.value.startSide - e.value.startSide;
}
class cr {
  constructor(e, t, i, n) {
    this.from = e, this.to = t, this.value = i, this.maxPoint = n;
  }
  get length() {
    return Mt(this.to);
  }
  // Find the index of the given position and side. Use the ranges'
  // `from` pos when `end == false`, `to` when `end == true`.
  findIndex(e, t, i, n = 0) {
    let r = i ? this.to : this.from;
    for (let o = n, l = r.length; ; ) {
      if (o == l)
        return o;
      let a = o + l >> 1, h = r[a] - e || (i ? this.value[a].endSide : this.value[a].startSide) - t;
      if (a == o)
        return h >= 0 ? o : l;
      h >= 0 ? l = a : o = a + 1;
    }
  }
  between(e, t, i, n) {
    for (let r = this.findIndex(t, -1e9, !0), o = this.findIndex(i, 1e9, !1, r); r < o; r++)
      if (n(this.from[r] + e, this.to[r] + e, this.value[r]) === !1)
        return !1;
  }
  map(e, t, i, n, r) {
    let o = [], l = [], a = [], h = -1, f = -1;
    e: for (let c = 0; c < this.value.length; c++) {
      let u = this.value[c], d = this.from[c] + e, p = this.to[c] + e, g, m;
      if (d == p) {
        let O = t.mapPos(d, u.startSide, u.mapMode);
        if (O == null || (g = m = O, u.startSide != u.endSide && (m = t.mapPos(d, u.endSide), m < g)))
          continue;
      } else if (g = t.mapPos(d, u.startSide), m = t.mapPos(p, u.endSide), g > m || g == m && u.startSide > 0 && u.endSide <= 0)
        continue;
      if (!((m - g || u.endSide - u.startSide) < 0))
        if (h < 0 && (h = g), u.point && (f = Math.max(f, m - g)), (g - i || u.startSide - n) >= 0)
          o.push(u), l.push(g - h), a.push(m - h), i = m, n = u.endSide;
        else {
          if (g == m)
            for (let O = o.length; O > 0; O--) {
              if ((g - (a[O - 1] + h) || u.startSide - o[O - 1].endSide) >= 0) {
                o.splice(O, 0, u), l.splice(O, 0, g - h), a.splice(O, 0, m - h);
                continue e;
              }
              if ((g - (l[O - 1] + h) || u.endSide - o[O - 1].startSide) > 0)
                break;
            }
          r(g, m, u);
        }
    }
    return { mapped: o.length ? new cr(l, a, o, f) : null, pos: h };
  }
}
class W {
  constructor(e, t, i, n) {
    this.chunkPos = e, this.chunk = t, this.nextLayer = i, this.maxPoint = n;
  }
  /**
  @internal
  */
  static create(e, t, i, n) {
    return new W(e, t, i, n);
  }
  /**
  @internal
  */
  get length() {
    let e = this.chunk.length - 1;
    return e < 0 ? 0 : Math.max(this.chunkEnd(e), this.nextLayer.length);
  }
  /**
  The number of ranges in the set.
  */
  get size() {
    if (this.isEmpty)
      return 0;
    let e = this.nextLayer.size;
    for (let t of this.chunk)
      e += t.value.length;
    return e;
  }
  /**
  @internal
  */
  chunkEnd(e) {
    return this.chunkPos[e] + this.chunk[e].length;
  }
  /**
  Update the range set, optionally adding new ranges or filtering
  out existing ones.
  
  (Note: The type parameter is just there as a kludge to work
  around TypeScript variance issues that prevented `RangeSet<X>`
  from being a subtype of `RangeSet<Y>` when `X` is a subtype of
  `Y`.)
  */
  update(e) {
    let { add: t = [], sort: i = !1, filterFrom: n = 0, filterTo: r = this.length } = e, o = e.filter;
    if (t.length == 0 && !o)
      return this;
    if (i && (t = t.slice().sort(Qs)), this.isEmpty)
      return t.length ? W.of(t) : this;
    let l = new Rl(this, null, -1).goto(0), a = 0, h = [], f = new wt();
    for (; l.value || a < t.length; )
      if (a < t.length && (l.from - t[a].from || l.startSide - t[a].value.startSide) >= 0) {
        let c = t[a++];
        f.addInner(c.from, c.to, c.value, !1) || h.push(c);
      } else l.rangeIndex == 1 && l.chunkIndex < this.chunk.length && (a == t.length || this.chunkEnd(l.chunkIndex) < t[a].from) && (!o || n > this.chunkEnd(l.chunkIndex) || r < this.chunkPos[l.chunkIndex]) && f.addChunk(this.chunkPos[l.chunkIndex], this.chunk[l.chunkIndex]) ? l.nextChunk() : ((!o || n > l.to || r < l.from || o(l.from, l.to, l.value)) && (f.addInner(l.from, l.to, l.value, !1) || h.push(Ts.create(l.from, l.to, l.value))), l.next());
    return f.finishInner(this.nextLayer.isEmpty && !h.length ? W.empty : this.nextLayer.update({ add: h, filter: o, filterFrom: n, filterTo: r }));
  }
  /**
  Map this range set through a set of changes, return the new set.
  */
  map(e) {
    if (e.empty || this.isEmpty)
      return this;
    let t = [], i = [], n = -1, r, o = (a, h, f) => {
      r || (r = new wt()), r.addRange(a, h, f, !1);
    };
    for (let a = 0; a < this.chunk.length; a++) {
      let h = this.chunkPos[a], f = this.chunk[a], c = e.touchesRange(h, h + f.length);
      if (c === !1)
        n = Math.max(n, f.maxPoint), t.push(f), i.push(e.mapPos(h));
      else if (c === !0) {
        let [u, d] = t.length ? [Mt(i) + Mt(t).length, Mt(Mt(t).value).endSide] : [-1, -1], { mapped: p, pos: g } = f.map(h, e, u, d, o);
        p && (n = Math.max(n, p.maxPoint), t.push(p), i.push(g));
      }
    }
    let l = this.nextLayer.map(e);
    return r && (l = r.finishInner(l)), t.length == 0 ? l : new W(i, t, l || W.empty, n);
  }
  /**
  Iterate over the ranges that touch the region `from` to `to`,
  calling `f` for each. There is no guarantee that the ranges will
  be reported in any specific order. When the callback returns
  `false`, iteration stops.
  */
  between(e, t, i) {
    if (!this.isEmpty) {
      for (let n = 0; n < this.chunk.length; n++) {
        let r = this.chunkPos[n], o = this.chunk[n];
        if (t >= r && e <= r + o.length && o.between(r, e - r, t - r, i) === !1)
          return;
      }
      this.nextLayer.between(e, t, i);
    }
  }
  /**
  Iterate over the ranges in this set, in order, including all
  ranges that end at or after `from`.
  */
  iter(e = 0) {
    return pi.from([this]).goto(e);
  }
  /**
  @internal
  */
  get isEmpty() {
    return this.nextLayer == this;
  }
  /**
  Iterate over the ranges in a collection of sets, in order,
  starting from `from`.
  */
  static iter(e, t = 0) {
    return pi.from(e).goto(t);
  }
  /**
  Iterate over two groups of sets, calling methods on `comparator`
  to notify it of possible differences.
  */
  static compare(e, t, i, n, r = -1) {
    let o = e.filter((c) => c.maxPoint > 0 || !c.isEmpty && c.maxPoint >= r), l = t.filter((c) => c.maxPoint > 0 || !c.isEmpty && c.maxPoint >= r), a = Nr(o, l, i), h = new ti(o, a, r), f = new ti(l, a, r);
    i.iterGaps((c, u, d) => Xr(h, c, f, u, d, n)), i.empty && i.length == 0 && Xr(h, 0, f, 0, 0, n);
  }
  /**
  Compare the contents of two groups of range sets, returning true
  if they are equivalent in the given range.
  */
  static eq(e, t, i = 0, n) {
    n == null && (n = 999999999);
    let r = e.filter((f) => !f.isEmpty && t.indexOf(f) < 0), o = t.filter((f) => !f.isEmpty && e.indexOf(f) < 0);
    if (r.length != o.length)
      return !1;
    if (!r.length)
      return !0;
    let l = Nr(r, o), a = new ti(r, l, 0).goto(i), h = new ti(o, l, 0).goto(i);
    for (; ; ) {
      if (a.to != h.to || !Ps(a.active, h.active) || a.point && (!h.point || !fr(a.point, h.point)))
        return !1;
      if (a.to > n)
        return !0;
      a.next(), h.next();
    }
  }
  /**
  Iterate over a group of range sets at the same time, notifying
  the iterator about the ranges covering every given piece of
  content. Returns the open count (see
  [`SpanIterator.span`](https://codemirror.net/6/docs/ref/#state.SpanIterator.span)) at the end
  of the iteration.
  */
  static spans(e, t, i, n, r = -1) {
    let o = new ti(e, null, r).goto(t), l = t, a = o.openStart;
    for (; ; ) {
      let h = Math.min(o.to, i);
      if (o.point) {
        let f = o.activeForPoint(o.to), c = o.pointFrom < t ? f.length + 1 : o.point.startSide < 0 ? f.length : Math.min(f.length, a);
        n.point(l, h, o.point, f, c, o.pointRank), a = Math.min(o.openEnd(h), f.length);
      } else h > l && (n.span(l, h, o.active, a), a = o.openEnd(h));
      if (o.to > i)
        return a + (o.point && o.to > i ? 1 : 0);
      l = o.to, o.next();
    }
  }
  /**
  Create a range set for the given range or array of ranges. By
  default, this expects the ranges to be _sorted_ (by start
  position and, if two start at the same position,
  `value.startSide`). You can pass `true` as second argument to
  cause the method to sort them.
  */
  static of(e, t = !1) {
    let i = new wt();
    for (let n of e instanceof Ts ? [e] : t ? of(e) : e)
      i.add(n.from, n.to, n.value);
    return i.finish();
  }
  /**
  Join an array of range sets into a single set.
  */
  static join(e) {
    if (!e.length)
      return W.empty;
    let t = Mt(e);
    for (let i = e.length - 2; i >= 0; i--)
      for (let n = e[i]; n != W.empty; n = n.nextLayer)
        t = new W(n.chunkPos, n.chunk, t, Math.max(n.maxPoint, t.maxPoint));
    return t;
  }
}
W.empty = /* @__PURE__ */ new W([], [], null, -1);
function Mt(s) {
  return s[s.length - 1];
}
function of(s) {
  if (s.length > 1)
    for (let e = s[0], t = 1; t < s.length; t++) {
      let i = s[t];
      if (Qs(e, i) > 0)
        return s.slice().sort(Qs);
      e = i;
    }
  return s;
}
W.empty.nextLayer = W.empty;
class wt {
  finishChunk(e) {
    this.chunks.push(new cr(this.from, this.to, this.value, this.maxPoint)), this.chunkPos.push(this.chunkStart), this.chunkStart = -1, this.setMaxPoint = Math.max(this.setMaxPoint, this.maxPoint), this.maxPoint = -1, e && (this.from = [], this.to = [], this.value = []);
  }
  /**
  Create an empty builder.
  */
  constructor() {
    this.chunks = [], this.chunkPos = [], this.chunkStart = -1, this.last = null, this.lastFrom = -1e9, this.lastTo = -1e9, this.from = [], this.to = [], this.value = [], this.maxPoint = -1, this.setMaxPoint = -1, this.nextLayer = null;
  }
  /**
  Add a range. Ranges should be added in sorted (by `from` and
  `value.startSide`) order.
  */
  add(e, t, i) {
    this.addRange(e, t, i, !0);
  }
  /**
  @internal
  */
  addRange(e, t, i, n) {
    this.addInner(e, t, i, n) || (this.nextLayer || (this.nextLayer = new wt())).addRange(e, t, i, n);
  }
  /**
  @internal
  */
  addInner(e, t, i, n) {
    let r = e - this.lastTo || i.startSide - this.last.endSide;
    if (n && r <= 0 && (e - this.lastFrom || i.startSide - this.last.startSide) < 0)
      throw new Error("Ranges must be added sorted by `from` position and `startSide`");
    return r < 0 ? !1 : (this.from.length == 250 && this.finishChunk(!0), this.chunkStart < 0 && (this.chunkStart = e), this.from.push(e - this.chunkStart), this.to.push(t - this.chunkStart), this.last = i, this.lastFrom = e, this.lastTo = t, this.value.push(i), i.point && (this.maxPoint = Math.max(this.maxPoint, t - e)), !0);
  }
  /**
  @internal
  */
  addChunk(e, t) {
    if ((e - this.lastTo || t.value[0].startSide - this.last.endSide) < 0)
      return !1;
    this.from.length && this.finishChunk(!0), this.setMaxPoint = Math.max(this.setMaxPoint, t.maxPoint), this.chunks.push(t), this.chunkPos.push(e);
    let i = t.value.length - 1;
    return this.last = t.value[i], this.lastFrom = t.from[i] + e, this.lastTo = t.to[i] + e, !0;
  }
  /**
  Finish the range set. Returns the new set. The builder can't be
  used anymore after this has been called.
  */
  finish() {
    return this.finishInner(W.empty);
  }
  /**
  @internal
  */
  finishInner(e) {
    if (this.from.length && this.finishChunk(!1), this.chunks.length == 0)
      return e;
    let t = W.create(this.chunkPos, this.chunks, this.nextLayer ? this.nextLayer.finishInner(e) : e, this.setMaxPoint);
    return this.from = null, t;
  }
}
function Nr(s, e, t) {
  let i = /* @__PURE__ */ new Map();
  for (let r of s)
    for (let o = 0; o < r.chunk.length; o++)
      r.chunk[o].maxPoint <= 0 && i.set(r.chunk[o], r.chunkPos[o]);
  let n = /* @__PURE__ */ new Set();
  for (let r of e)
    for (let o = 0; o < r.chunk.length; o++) {
      let l = i.get(r.chunk[o]);
      l != null && (t ? t.mapPos(l) : l) == r.chunkPos[o] && !(t != null && t.touchesRange(l, l + r.chunk[o].length)) && n.add(r.chunk[o]);
    }
  return n;
}
class Rl {
  constructor(e, t, i, n = 0) {
    this.layer = e, this.skip = t, this.minPoint = i, this.rank = n;
  }
  get startSide() {
    return this.value ? this.value.startSide : 0;
  }
  get endSide() {
    return this.value ? this.value.endSide : 0;
  }
  goto(e, t = -1e9) {
    return this.chunkIndex = this.rangeIndex = 0, this.gotoInner(e, t, !1), this;
  }
  gotoInner(e, t, i) {
    for (; this.chunkIndex < this.layer.chunk.length; ) {
      let n = this.layer.chunk[this.chunkIndex];
      if (!(this.skip && this.skip.has(n) || this.layer.chunkEnd(this.chunkIndex) < e || n.maxPoint < this.minPoint))
        break;
      this.chunkIndex++, i = !1;
    }
    if (this.chunkIndex < this.layer.chunk.length) {
      let n = this.layer.chunk[this.chunkIndex].findIndex(e - this.layer.chunkPos[this.chunkIndex], t, !0);
      (!i || this.rangeIndex < n) && this.setRangeIndex(n);
    }
    this.next();
  }
  forward(e, t) {
    (this.to - e || this.endSide - t) < 0 && this.gotoInner(e, t, !0);
  }
  next() {
    for (; ; )
      if (this.chunkIndex == this.layer.chunk.length) {
        this.from = this.to = 1e9, this.value = null;
        break;
      } else {
        let e = this.layer.chunkPos[this.chunkIndex], t = this.layer.chunk[this.chunkIndex], i = e + t.from[this.rangeIndex];
        if (this.from = i, this.to = e + t.to[this.rangeIndex], this.value = t.value[this.rangeIndex], this.setRangeIndex(this.rangeIndex + 1), this.minPoint < 0 || this.value.point && this.to - this.from >= this.minPoint)
          break;
      }
  }
  setRangeIndex(e) {
    if (e == this.layer.chunk[this.chunkIndex].value.length) {
      if (this.chunkIndex++, this.skip)
        for (; this.chunkIndex < this.layer.chunk.length && this.skip.has(this.layer.chunk[this.chunkIndex]); )
          this.chunkIndex++;
      this.rangeIndex = 0;
    } else
      this.rangeIndex = e;
  }
  nextChunk() {
    this.chunkIndex++, this.rangeIndex = 0, this.next();
  }
  compare(e) {
    return this.from - e.from || this.startSide - e.startSide || this.rank - e.rank || this.to - e.to || this.endSide - e.endSide;
  }
}
class pi {
  constructor(e) {
    this.heap = e;
  }
  static from(e, t = null, i = -1) {
    let n = [];
    for (let r = 0; r < e.length; r++)
      for (let o = e[r]; !o.isEmpty; o = o.nextLayer)
        o.maxPoint >= i && n.push(new Rl(o, t, i, r));
    return n.length == 1 ? n[0] : new pi(n);
  }
  get startSide() {
    return this.value ? this.value.startSide : 0;
  }
  goto(e, t = -1e9) {
    for (let i of this.heap)
      i.goto(e, t);
    for (let i = this.heap.length >> 1; i >= 0; i--)
      Xn(this.heap, i);
    return this.next(), this;
  }
  forward(e, t) {
    for (let i of this.heap)
      i.forward(e, t);
    for (let i = this.heap.length >> 1; i >= 0; i--)
      Xn(this.heap, i);
    (this.to - e || this.value.endSide - t) < 0 && this.next();
  }
  next() {
    if (this.heap.length == 0)
      this.from = this.to = 1e9, this.value = null, this.rank = -1;
    else {
      let e = this.heap[0];
      this.from = e.from, this.to = e.to, this.value = e.value, this.rank = e.rank, e.value && e.next(), Xn(this.heap, 0);
    }
  }
}
function Xn(s, e) {
  for (let t = s[e]; ; ) {
    let i = (e << 1) + 1;
    if (i >= s.length)
      break;
    let n = s[i];
    if (i + 1 < s.length && n.compare(s[i + 1]) >= 0 && (n = s[i + 1], i++), t.compare(n) < 0)
      break;
    s[i] = t, s[e] = n, e = i;
  }
}
class ti {
  constructor(e, t, i) {
    this.minPoint = i, this.active = [], this.activeTo = [], this.activeRank = [], this.minActive = -1, this.point = null, this.pointFrom = 0, this.pointRank = 0, this.to = -1e9, this.endSide = 0, this.openStart = -1, this.cursor = pi.from(e, t, i);
  }
  goto(e, t = -1e9) {
    return this.cursor.goto(e, t), this.active.length = this.activeTo.length = this.activeRank.length = 0, this.minActive = -1, this.to = e, this.endSide = t, this.openStart = -1, this.next(), this;
  }
  forward(e, t) {
    for (; this.minActive > -1 && (this.activeTo[this.minActive] - e || this.active[this.minActive].endSide - t) < 0; )
      this.removeActive(this.minActive);
    this.cursor.forward(e, t);
  }
  removeActive(e) {
    Di(this.active, e), Di(this.activeTo, e), Di(this.activeRank, e), this.minActive = _r(this.active, this.activeTo);
  }
  addActive(e) {
    let t = 0, { value: i, to: n, rank: r } = this.cursor;
    for (; t < this.activeRank.length && (r - this.activeRank[t] || n - this.activeTo[t]) > 0; )
      t++;
    $i(this.active, t, i), $i(this.activeTo, t, n), $i(this.activeRank, t, r), e && $i(e, t, this.cursor.from), this.minActive = _r(this.active, this.activeTo);
  }
  // After calling this, if `this.point` != null, the next range is a
  // point. Otherwise, it's a regular range, covered by `this.active`.
  next() {
    let e = this.to, t = this.point;
    this.point = null;
    let i = this.openStart < 0 ? [] : null;
    for (; ; ) {
      let n = this.minActive;
      if (n > -1 && (this.activeTo[n] - this.cursor.from || this.active[n].endSide - this.cursor.startSide) < 0) {
        if (this.activeTo[n] > e) {
          this.to = this.activeTo[n], this.endSide = this.active[n].endSide;
          break;
        }
        this.removeActive(n), i && Di(i, n);
      } else if (this.cursor.value)
        if (this.cursor.from > e) {
          this.to = this.cursor.from, this.endSide = this.cursor.startSide;
          break;
        } else {
          let r = this.cursor.value;
          if (!r.point)
            this.addActive(i), this.cursor.next();
          else if (t && this.cursor.to == this.to && this.cursor.from < this.cursor.to)
            this.cursor.next();
          else {
            this.point = r, this.pointFrom = this.cursor.from, this.pointRank = this.cursor.rank, this.to = this.cursor.to, this.endSide = r.endSide, this.cursor.next(), this.forward(this.to, this.endSide);
            break;
          }
        }
      else {
        this.to = this.endSide = 1e9;
        break;
      }
    }
    if (i) {
      this.openStart = 0;
      for (let n = i.length - 1; n >= 0 && i[n] < e; n--)
        this.openStart++;
    }
  }
  activeForPoint(e) {
    if (!this.active.length)
      return this.active;
    let t = [];
    for (let i = this.active.length - 1; i >= 0 && !(this.activeRank[i] < this.pointRank); i--)
      (this.activeTo[i] > e || this.activeTo[i] == e && this.active[i].endSide >= this.point.endSide) && t.push(this.active[i]);
    return t.reverse();
  }
  openEnd(e) {
    let t = 0;
    for (let i = this.activeTo.length - 1; i >= 0 && this.activeTo[i] > e; i--)
      t++;
    return t;
  }
}
function Xr(s, e, t, i, n, r) {
  s.goto(e), t.goto(i);
  let o = i + n, l = i, a = i - e, h = !!r.boundChange;
  for (let f = !1; ; ) {
    let c = s.to + a - t.to, u = c || s.endSide - t.endSide, d = u < 0 ? s.to + a : t.to, p = Math.min(d, o);
    if (s.point || t.point ? (s.point && t.point && fr(s.point, t.point) && Ps(s.activeForPoint(s.to), t.activeForPoint(t.to)) || r.comparePoint(l, p, s.point, t.point), f = !1) : (f && (r.boundChange(l), f = !1), p > l && !Ps(s.active, t.active) && r.compareRange(l, p, s.active, t.active), h && p < o && (c || s.openEnd(d) != t.openEnd(d)) && (f = !0)), d > o)
      break;
    l = d, u <= 0 && s.next(), u >= 0 && t.next();
  }
}
function Ps(s, e) {
  if (s.length != e.length)
    return !1;
  for (let t = 0; t < s.length; t++)
    if (s[t] != e[t] && !fr(s[t], e[t]))
      return !1;
  return !0;
}
function Di(s, e) {
  for (let t = e, i = s.length - 1; t < i; t++)
    s[t] = s[t + 1];
  s.pop();
}
function $i(s, e, t) {
  for (let i = s.length - 1; i >= e; i--)
    s[i + 1] = s[i];
  s[e] = t;
}
function _r(s, e) {
  let t = -1, i = 1e9;
  for (let n = 0; n < e.length; n++)
    (e[n] - i || s[n].endSide - s[t].endSide) < 0 && (t = n, i = e[n]);
  return t;
}
function An(s, e, t = s.length) {
  let i = 0;
  for (let n = 0; n < t && n < s.length; )
    s.charCodeAt(n) == 9 ? (i += e - i % e, n++) : (i++, n = oe(s, n));
  return i;
}
function lf(s, e, t, i) {
  for (let n = 0, r = 0; ; ) {
    if (r >= e)
      return n;
    if (n == s.length)
      break;
    r += s.charCodeAt(n) == 9 ? t - r % t : 1, n = oe(s, n);
  }
  return s.length;
}
const As = "ͼ", Fr = typeof Symbol > "u" ? "__" + As : Symbol.for(As), Cs = typeof Symbol > "u" ? "__styleSet" + Math.floor(Math.random() * 1e8) : Symbol("styleSet"), Ur = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : {};
class dt {
  // :: (Object<Style>, ?{finish: ?(string) → string})
  // Create a style module from the given spec.
  //
  // When `finish` is given, it is called on regular (non-`@`)
  // selectors (after `&` expansion) to compute the final selector.
  constructor(e, t) {
    this.rules = [];
    let { finish: i } = t || {};
    function n(r, o, l, a) {
      let h = [], f = /^@(\w+)\b/.exec(r[0]), c = f && f[1] == "keyframes";
      if (f && o == null) return l.push(r[0] + ";");
      for (let u in o) {
        let d = o[u];
        if (/&/.test(u))
          n(
            u.split(/,\s*/).map((p) => r.map((g) => p.replace(/&/, g))).reduce((p, g) => p.concat(g)),
            d,
            l
          );
        else if (d && typeof d == "object") {
          if (!f) throw new RangeError("The value of a property (" + u + ") should be a primitive value.");
          n(Gr(u), d, h, c);
        } else d != null && (/^--/.test(u) || (u = u.replace(/_.*/, "").replace(/[A-Z]/g, (p) => "-" + p.toLowerCase())), h.push(u + ": " + d + ";"));
      }
      (h.length || c) && l.push((i && !f && !a ? r.map(i) : r).join(", ") + " {" + h.join(" ") + "}");
    }
    for (let r in e) n(Gr(r), e[r], this.rules);
  }
  // :: () → string
  // Returns a string containing the module's CSS rules.
  getRules() {
    return this.rules.join(`
`);
  }
  // :: () → string
  // Generate a new unique CSS class name.
  static newName() {
    let e = Ur[Fr] || 1;
    return Ur[Fr] = e + 1, As + e.toString(36);
  }
  // :: (union<Document, ShadowRoot>, union<[StyleModule], StyleModule>, ?{nonce: ?string})
  //
  // Mount the given set of modules in the given DOM root, which ensures
  // that the CSS rules defined by the module are available in that
  // context.
  //
  // Rules are only added to the document once per root.
  //
  // Rule order will follow the order of the modules, so that rules from
  // modules later in the array take precedence of those from earlier
  // modules. If you call this function multiple times for the same root
  // in a way that changes the order of already mounted modules, the old
  // order will be changed.
  //
  // If a Content Security Policy nonce is provided, it is added to
  // the `<style>` tag generated by the library.
  static mount(e, t, i) {
    let n = e[Cs], r = i && i.nonce;
    n ? r && n.setNonce(r) : n = new af(e, r), n.mount(Array.isArray(t) ? t : [t], e);
  }
}
function Gr(s) {
  if (/^@/.test(s)) return [s];
  let e = [], t = 0, i = null, n = 0, r = 0;
  for (let o = 0; o < s.length; o++) {
    let l = s[o];
    l == "\\" ? o++ : l == '"' || l == "'" ? l == i ? i = !1 : i || (i = l) : (l == "[" || l == "(") && !i ? t++ : (l == "]" || l == ")") && !i ? t-- : l == "," && !t && !i && (e.push(s.slice(r, n)), r = o + 1), /\S/.test(l) ? n = o + 1 : o == r && r++;
  }
  return e.push(s.slice(r, n)), e;
}
let Hr = /* @__PURE__ */ new Map();
class af {
  constructor(e, t) {
    let i = e.ownerDocument || e, n = i.defaultView;
    if (!e.head && e.adoptedStyleSheets && n.CSSStyleSheet) {
      let r = Hr.get(i);
      if (r) return e[Cs] = r;
      this.sheet = new n.CSSStyleSheet(), Hr.set(i, this);
    } else
      this.styleTag = i.createElement("style"), t && this.styleTag.setAttribute("nonce", t);
    this.modules = [], e[Cs] = this;
  }
  mount(e, t) {
    let i = this.sheet, n = 0, r = 0, o = !1;
    for (let l = 0; l < e.length; l++) {
      let a = e[l], h = this.modules.indexOf(a);
      if (h < r && h > -1 && (this.modules.splice(h, 1), o = !0, r--, h = -1), h == -1) {
        if (this.modules.splice(r++, 0, a), o = !0, i) for (let f = 0; f < a.rules.length; f++)
          i.insertRule(a.rules[f], n++);
      } else {
        for (; r < h; ) n += this.modules[r++].rules.length;
        n += a.rules.length, r++;
      }
    }
    if (i)
      t.adoptedStyleSheets.indexOf(this.sheet) < 0 && (t.adoptedStyleSheets = [this.sheet, ...t.adoptedStyleSheets]);
    else {
      if (o) {
        let a = "";
        for (let h = 0; h < this.modules.length; h++)
          a += this.modules[h].getRules() + `
`;
        this.styleTag.textContent = a;
      }
      let l = t.head || t;
      this.styleTag.parentNode != l && l.insertBefore(this.styleTag, l.firstChild);
    }
  }
  setNonce(e) {
    this.styleTag && this.styleTag.getAttribute("nonce") != e && this.styleTag.setAttribute("nonce", e);
  }
}
var pt = {
  8: "Backspace",
  9: "Tab",
  10: "Enter",
  12: "NumLock",
  13: "Enter",
  16: "Shift",
  17: "Control",
  18: "Alt",
  20: "CapsLock",
  27: "Escape",
  32: " ",
  33: "PageUp",
  34: "PageDown",
  35: "End",
  36: "Home",
  37: "ArrowLeft",
  38: "ArrowUp",
  39: "ArrowRight",
  40: "ArrowDown",
  44: "PrintScreen",
  45: "Insert",
  46: "Delete",
  59: ";",
  61: "=",
  91: "Meta",
  92: "Meta",
  106: "*",
  107: "+",
  108: ",",
  109: "-",
  110: ".",
  111: "/",
  144: "NumLock",
  145: "ScrollLock",
  160: "Shift",
  161: "Shift",
  162: "Control",
  163: "Control",
  164: "Alt",
  165: "Alt",
  173: "-",
  186: ";",
  187: "=",
  188: ",",
  189: "-",
  190: ".",
  191: "/",
  192: "`",
  219: "[",
  220: "\\",
  221: "]",
  222: "'"
}, gi = {
  48: ")",
  49: "!",
  50: "@",
  51: "#",
  52: "$",
  53: "%",
  54: "^",
  55: "&",
  56: "*",
  57: "(",
  59: ":",
  61: "+",
  173: "_",
  186: ":",
  187: "+",
  188: "<",
  189: "_",
  190: ">",
  191: "?",
  192: "~",
  219: "{",
  220: "|",
  221: "}",
  222: '"'
}, hf = typeof navigator < "u" && /Mac/.test(navigator.platform), ff = typeof navigator < "u" && /MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent);
for (var ne = 0; ne < 10; ne++) pt[48 + ne] = pt[96 + ne] = String(ne);
for (var ne = 1; ne <= 24; ne++) pt[ne + 111] = "F" + ne;
for (var ne = 65; ne <= 90; ne++)
  pt[ne] = String.fromCharCode(ne + 32), gi[ne] = String.fromCharCode(ne);
for (var _n in pt) gi.hasOwnProperty(_n) || (gi[_n] = pt[_n]);
function cf(s) {
  var e = hf && s.metaKey && s.shiftKey && !s.ctrlKey && !s.altKey || ff && s.shiftKey && s.key && s.key.length == 1 || s.key == "Unidentified", t = !e && s.key || (s.shiftKey ? gi : pt)[s.keyCode] || s.key || "Unidentified";
  return t == "Esc" && (t = "Escape"), t == "Del" && (t = "Delete"), t == "Left" && (t = "ArrowLeft"), t == "Up" && (t = "ArrowUp"), t == "Right" && (t = "ArrowRight"), t == "Down" && (t = "ArrowDown"), t;
}
let fe = typeof navigator < "u" ? navigator : { userAgent: "", vendor: "", platform: "" }, Rs = typeof document < "u" ? document : { documentElement: { style: {} } };
const Ms = /* @__PURE__ */ /Edge\/(\d+)/.exec(fe.userAgent), Ml = /* @__PURE__ */ /MSIE \d/.test(fe.userAgent), Es = /* @__PURE__ */ /Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(fe.userAgent), Cn = !!(Ml || Es || Ms), jr = !Cn && /* @__PURE__ */ /gecko\/(\d+)/i.test(fe.userAgent), Fn = !Cn && /* @__PURE__ */ /Chrome\/(\d+)/.exec(fe.userAgent), Yr = "webkitFontSmoothing" in Rs.documentElement.style, Ds = !Cn && /* @__PURE__ */ /Apple Computer/.test(fe.vendor), Zr = Ds && (/* @__PURE__ */ /Mobile\/\w+/.test(fe.userAgent) || fe.maxTouchPoints > 2);
var T = {
  mac: Zr || /* @__PURE__ */ /Mac/.test(fe.platform),
  windows: /* @__PURE__ */ /Win/.test(fe.platform),
  linux: /* @__PURE__ */ /Linux|X11/.test(fe.platform),
  ie: Cn,
  ie_version: Ml ? Rs.documentMode || 6 : Es ? +Es[1] : Ms ? +Ms[1] : 0,
  gecko: jr,
  gecko_version: jr ? +(/* @__PURE__ */ /Firefox\/(\d+)/.exec(fe.userAgent) || [0, 0])[1] : 0,
  chrome: !!Fn,
  chrome_version: Fn ? +Fn[1] : 0,
  ios: Zr,
  android: /* @__PURE__ */ /Android\b/.test(fe.userAgent),
  webkit: Yr,
  webkit_version: Yr ? +(/* @__PURE__ */ /\bAppleWebKit\/(\d+)/.exec(fe.userAgent) || [0, 0])[1] : 0,
  safari: Ds,
  safari_version: Ds ? +(/* @__PURE__ */ /\bVersion\/(\d+(\.\d+)?)/.exec(fe.userAgent) || [0, 0])[1] : 0,
  tabSize: Rs.documentElement.style.tabSize != null ? "tab-size" : "-moz-tab-size"
};
function ur(s, e) {
  for (let t in s)
    t == "class" && e.class ? e.class += " " + s.class : t == "style" && e.style ? e.style += ";" + s.style : e[t] = s[t];
  return e;
}
const fn = /* @__PURE__ */ Object.create(null);
function dr(s, e, t) {
  if (s == e)
    return !0;
  s || (s = fn), e || (e = fn);
  let i = Object.keys(s), n = Object.keys(e);
  if (i.length - 0 != n.length - 0)
    return !1;
  for (let r of i)
    if (r != t && (n.indexOf(r) == -1 || s[r] !== e[r]))
      return !1;
  return !0;
}
function uf(s, e) {
  for (let t = s.attributes.length - 1; t >= 0; t--) {
    let i = s.attributes[t].name;
    e[i] == null && s.removeAttribute(i);
  }
  for (let t in e) {
    let i = e[t];
    t == "style" ? s.style.cssText = i : s.getAttribute(t) != i && s.setAttribute(t, i);
  }
}
function Kr(s, e, t) {
  let i = !1;
  if (e)
    for (let n in e)
      t && n in t || (i = !0, n == "style" ? s.style.cssText = "" : s.removeAttribute(n));
  if (t)
    for (let n in t)
      e && e[n] == t[n] || (i = !0, n == "style" ? s.style.cssText = t[n] : s.setAttribute(n, t[n]));
  return i;
}
function df(s) {
  let e = /* @__PURE__ */ Object.create(null);
  for (let t = 0; t < s.attributes.length; t++) {
    let i = s.attributes[t];
    e[i.name] = i.value;
  }
  return e;
}
class Ti {
  /**
  Compare this instance to another instance of the same type.
  (TypeScript can't express this, but only instances of the same
  specific class will be passed to this method.) This is used to
  avoid redrawing widgets when they are replaced by a new
  decoration of the same type. The default implementation just
  returns `false`, which will cause new instances of the widget to
  always be redrawn.
  */
  eq(e) {
    return !1;
  }
  /**
  Update a DOM element created by a widget of the same type (but
  different, non-`eq` content) to reflect this widget. May return
  true to indicate that it could update, false to indicate it
  couldn't (in which case the widget will be redrawn). The default
  implementation just returns false.
  */
  updateDOM(e, t, i) {
    return !1;
  }
  /**
  @internal
  */
  compare(e) {
    return this == e || this.constructor == e.constructor && this.eq(e);
  }
  /**
  The estimated height this widget will have, to be used when
  estimating the height of content that hasn't been drawn. May
  return -1 to indicate you don't know. The default implementation
  returns -1.
  */
  get estimatedHeight() {
    return -1;
  }
  /**
  For inline widgets that are displayed inline (as opposed to
  `inline-block`) and introduce line breaks (through `<br>` tags
  or textual newlines), this must indicate the amount of line
  breaks they introduce. Defaults to 0.
  */
  get lineBreaks() {
    return 0;
  }
  /**
  Can be used to configure which kinds of events inside the widget
  should be ignored by the editor. The default is to ignore all
  events.
  */
  ignoreEvent(e) {
    return !0;
  }
  /**
  Override the way screen coordinates for positions at/in the
  widget are found. `pos` will be the offset into the widget, and
  `side` the side of the position that is being queried—less than
  zero for before, greater than zero for after, and zero for
  directly at that position.
  */
  coordsAt(e, t, i) {
    return null;
  }
  /**
  @internal
  */
  get isHidden() {
    return !1;
  }
  /**
  @internal
  */
  get editable() {
    return !1;
  }
  /**
  This is called when the an instance of the widget is removed
  from the editor view.
  */
  destroy(e) {
  }
}
var se = /* @__PURE__ */ (function(s) {
  return s[s.Text = 0] = "Text", s[s.WidgetBefore = 1] = "WidgetBefore", s[s.WidgetAfter = 2] = "WidgetAfter", s[s.WidgetRange = 3] = "WidgetRange", s;
})(se || (se = {}));
class I extends ut {
  constructor(e, t, i, n) {
    super(), this.startSide = e, this.endSide = t, this.widget = i, this.spec = n;
  }
  /**
  @internal
  */
  get heightRelevant() {
    return !1;
  }
  /**
  Create a mark decoration, which influences the styling of the
  content in its range. Nested mark decorations will cause nested
  DOM elements to be created. Nesting order is determined by
  precedence of the [facet](https://codemirror.net/6/docs/ref/#view.EditorView^decorations), with
  the higher-precedence decorations creating the inner DOM nodes.
  Such elements are split on line boundaries and on the boundaries
  of lower-precedence decorations.
  */
  static mark(e) {
    return new Qi(e);
  }
  /**
  Create a widget decoration, which displays a DOM element at the
  given position.
  */
  static widget(e) {
    let t = Math.max(-1e4, Math.min(1e4, e.side || 0)), i = !!e.block;
    return t += i && !e.inlineOrder ? t > 0 ? 3e8 : -4e8 : t > 0 ? 1e8 : -1e8, new Qt(e, t, t, i, e.widget || null, !1);
  }
  /**
  Create a replace decoration which replaces the given range with
  a widget, or simply hides it.
  */
  static replace(e) {
    let t = !!e.block, i, n;
    if (e.isBlockGap)
      i = -5e8, n = 4e8;
    else {
      let { start: r, end: o } = El(e, t);
      i = (r ? t ? -3e8 : -1 : 5e8) - 1, n = (o ? t ? 2e8 : 1 : -6e8) + 1;
    }
    return new Qt(e, i, n, t, e.widget || null, !0);
  }
  /**
  Create a line decoration, which can add DOM attributes to the
  line starting at the given position.
  */
  static line(e) {
    return new Pi(e);
  }
  /**
  Build a [`DecorationSet`](https://codemirror.net/6/docs/ref/#view.DecorationSet) from the given
  decorated range or ranges. If the ranges aren't already sorted,
  pass `true` for `sort` to make the library sort them for you.
  */
  static set(e, t = !1) {
    return W.of(e, t);
  }
  /**
  @internal
  */
  hasHeight() {
    return this.widget ? this.widget.estimatedHeight > -1 : !1;
  }
}
I.none = W.empty;
class Qi extends I {
  constructor(e) {
    let { start: t, end: i } = El(e);
    super(t ? -1 : 5e8, i ? 1 : -6e8, null, e), this.tagName = e.tagName || "span", this.attrs = e.class && e.attributes ? ur(e.attributes, { class: e.class }) : e.class ? { class: e.class } : e.attributes || fn;
  }
  eq(e) {
    return this == e || e instanceof Qi && this.tagName == e.tagName && dr(this.attrs, e.attrs);
  }
  range(e, t = e) {
    if (e >= t)
      throw new RangeError("Mark decorations may not be empty");
    return super.range(e, t);
  }
}
Qi.prototype.point = !1;
class Pi extends I {
  constructor(e) {
    super(-2e8, -2e8, null, e);
  }
  eq(e) {
    return e instanceof Pi && this.spec.class == e.spec.class && dr(this.spec.attributes, e.spec.attributes);
  }
  range(e, t = e) {
    if (t != e)
      throw new RangeError("Line decoration ranges must be zero-length");
    return super.range(e, t);
  }
}
Pi.prototype.mapMode = ce.TrackBefore;
Pi.prototype.point = !0;
class Qt extends I {
  constructor(e, t, i, n, r, o) {
    super(t, i, r, e), this.block = n, this.isReplace = o, this.mapMode = n ? t <= 0 ? ce.TrackBefore : ce.TrackAfter : ce.TrackDel;
  }
  // Only relevant when this.block == true
  get type() {
    return this.startSide != this.endSide ? se.WidgetRange : this.startSide <= 0 ? se.WidgetBefore : se.WidgetAfter;
  }
  get heightRelevant() {
    return this.block || !!this.widget && (this.widget.estimatedHeight >= 5 || this.widget.lineBreaks > 0);
  }
  eq(e) {
    return e instanceof Qt && pf(this.widget, e.widget) && this.block == e.block && this.startSide == e.startSide && this.endSide == e.endSide;
  }
  range(e, t = e) {
    if (this.isReplace && (e > t || e == t && this.startSide > 0 && this.endSide <= 0))
      throw new RangeError("Invalid range for replacement decoration");
    if (!this.isReplace && t != e)
      throw new RangeError("Widget decorations can only have zero-length ranges");
    return super.range(e, t);
  }
}
Qt.prototype.point = !0;
function El(s, e = !1) {
  let { inclusiveStart: t, inclusiveEnd: i } = s;
  return t == null && (t = s.inclusive), i == null && (i = s.inclusive), { start: t ?? e, end: i ?? e };
}
function pf(s, e) {
  return s == e || !!(s && e && s.compare(e));
}
function qt(s, e, t, i = 0) {
  let n = t.length - 1;
  n >= 0 && t[n] + i >= s ? t[n] = Math.max(t[n], e) : t.push(s, e);
}
class mi extends ut {
  constructor(e, t, i) {
    super(), this.tagName = e, this.attributes = t, this.rank = i;
  }
  eq(e) {
    return e == this || e instanceof mi && this.tagName == e.tagName && dr(this.attributes, e.attributes);
  }
  /**
  Create a block wrapper object with the given tag name and
  attributes.
  */
  static create(e) {
    return new mi(e.tagName, e.attributes || fn, e.rank == null ? 50 : Math.max(0, Math.min(e.rank, 100)));
  }
  /**
  Create a range set from the given block wrapper ranges.
  */
  static set(e, t = !1) {
    return W.of(e, t);
  }
}
mi.prototype.startSide = mi.prototype.endSide = -1;
const ee = (s) => s.nodeType == 1, Xt = (s) => s.nodeType == 3;
function Oi(s) {
  let e;
  return s.nodeType == 11 ? e = s.getSelection ? s : s.ownerDocument : e = s, e.getSelection();
}
function $s(s, e) {
  return e ? s == e || s.contains(e.nodeType != 1 ? e.parentNode : e) : !1;
}
function hi(s, e) {
  if (!e.anchorNode)
    return !1;
  try {
    return $s(s, e.anchorNode);
  } catch {
    return !1;
  }
}
function Ki(s) {
  return Xt(s) ? yi(s, 0, s.nodeValue.length).getClientRects() : ee(s) ? s.getClientRects() : [];
}
function fi(s, e, t, i) {
  return t ? Jr(s, e, t, i, -1) || Jr(s, e, t, i, 1) : !1;
}
function gt(s) {
  for (var e = 0; ; e++)
    if (s = s.previousSibling, !s)
      return e;
}
function zt(s) {
  return ee(s) && /^(DIV|P|LI|UL|OL|BLOCKQUOTE|DD|DT|H\d|SECTION|PRE)$/.test(s.nodeName);
}
function Jr(s, e, t, i, n) {
  for (; ; ) {
    if (s == t && e == i)
      return !0;
    if (e == (n < 0 ? 0 : nt(s))) {
      if (s.nodeName == "DIV")
        return !1;
      let r = s.parentNode;
      if (!r || !ee(r))
        return !1;
      e = gt(s) + (n < 0 ? 0 : 1), s = r;
    } else if (ee(s)) {
      if (s = s.childNodes[e + (n < 0 ? -1 : 0)], ee(s) && (s.nodeName == "IMG" || s.nodeName == "BR" || s.contentEditable == "false"))
        return !1;
      e = n < 0 ? nt(s) : 0;
    } else
      return !1;
  }
}
function nt(s) {
  return Xt(s) ? s.nodeValue.length : s.childNodes.length;
}
function cn(s, e) {
  let { left: t, right: i } = s;
  if (t == i)
    return s;
  let n = e ? t : i;
  return { left: n, right: n, top: s.top, bottom: s.bottom };
}
function Dl(s, e) {
  let { left: t, right: i, top: n, bottom: r } = s;
  for (let o of e)
    o.left != null && (t = Math.max(t, o.left)), o.right != null && (i = Math.min(i, o.right)), o.top != null && (n = Math.max(n, o.top)), o.bottom != null && (r = Math.min(r, o.bottom));
  return { left: t, right: i, top: n, bottom: r };
}
function gf(s) {
  let e = s.visualViewport;
  return e ? {
    left: 0,
    right: e.width,
    top: 0,
    bottom: e.height
  } : {
    left: 0,
    right: s.innerWidth,
    top: 0,
    bottom: s.innerHeight
  };
}
function $l(s, e) {
  let t = e.width / s.offsetWidth, i = e.height / s.offsetHeight;
  return (t > 0.995 && t < 1.005 || !isFinite(t) || Math.abs(e.width - s.offsetWidth) < 1) && (t = 1), (i > 0.995 && i < 1.005 || !isFinite(i) || Math.abs(e.height - s.offsetHeight) < 1) && (i = 1), { scaleX: t, scaleY: i };
}
function mf(s, e, t, i, n, r, o, l, a) {
  let h = s.ownerDocument, f = h.defaultView || window;
  for (let c = s, u = !1; c && !u; )
    if (ee(c)) {
      let d, p = c == h.body, g = 1, m = 1, O = !0, P = !0;
      if (p)
        d = gf(f);
      else {
        let k = getComputedStyle(c);
        if (/^(fixed|sticky)$/.test(k.position) && (u = !0), (c.scrollHeight <= c.clientHeight || !/auto|scroll/.test(k.overflowY)) && (P = !1), (c.scrollWidth <= c.clientWidth || !/auto|scroll/.test(k.overflowX)) && (O = !1), !O && !P) {
          c = c.assignedSlot || c.parentNode;
          continue;
        }
        let x = c.getBoundingClientRect();
        ({ scaleX: g, scaleY: m } = $l(c, x)), d = {
          left: x.left,
          right: x.left + c.clientWidth * g,
          top: x.top,
          bottom: x.top + c.clientHeight * m
        };
      }
      let b = Dl(d, t), R = 0, w = 0;
      if (P) if (r == "nearest")
        e.top < b.top + l ? (w = e.top - (b.top + l), i > 0 && e.bottom > b.bottom + w && (w = e.bottom - b.bottom + l)) : e.bottom > b.bottom - l && (w = e.bottom - b.bottom + l, i < 0 && e.top - w < b.top && (w = e.top - (b.top + l)));
      else {
        let k = e.bottom - e.top, x = b.bottom - b.top;
        w = (r == "center" && k <= x ? e.top + k / 2 - x / 2 : r == "start" || r == "center" && i < 0 ? e.top - l : e.bottom - x + l) - b.top;
      }
      if (O && (n == "nearest" ? e.left < b.left + o ? (R = e.left - (b.left + o), i > 0 && e.right > b.right + R && (R = e.right - b.right + o)) : e.right > b.right - o && (R = e.right - b.right + o, i < 0 && e.left < b.left + R && (R = e.left - (b.left + o))) : R = (n == "center" ? e.left + (e.right - e.left) / 2 - (b.right - b.left) / 2 : n == "start" == a ? e.left - o : e.right - (b.right - b.left) + o) - b.left), R || w)
        if (p)
          f.scrollBy(R, w);
        else {
          let k = 0, x = 0;
          if (w) {
            let M = c.scrollTop;
            c.scrollTop += w / m, x = (c.scrollTop - M) * m;
          }
          if (R) {
            let M = c.scrollLeft;
            c.scrollLeft += R / g, k = (c.scrollLeft - M) * g;
          }
          e = {
            left: e.left - k,
            top: e.top - x,
            right: e.right - k,
            bottom: e.bottom - x
          }, k && Math.abs(k - R) < 1 && (n = "nearest"), x && Math.abs(x - w) < 1 && (r = "nearest");
        }
      if (p)
        break;
      (e.top < d.top || e.bottom > d.bottom || e.left < d.left || e.right > d.right) && (e = {
        left: Math.max(e.left, d.left),
        right: Math.min(e.right, d.right),
        top: Math.max(e.top, d.top),
        bottom: Math.min(e.bottom, d.bottom)
      }), t = t.filter((k) => !c.contains(k.elt)), c = c.assignedSlot || c.parentNode;
    } else if (c.nodeType == 11)
      c = c.host;
    else
      break;
}
function Bl(s, e = !0) {
  let t = s.ownerDocument, i = null, n = null;
  for (let r = s.parentNode; r && !(r == t.body || (!e || i) && n); )
    if (ee(r))
      !n && r.scrollHeight > r.clientHeight && /scroll|auto/.test(getComputedStyle(r).overflowY) && (n = r), e && !i && r.scrollWidth > r.clientWidth && /scroll|auto/.test(getComputedStyle(r).overflowX) && (i = r), r = r.assignedSlot || r.parentNode;
    else if (r.nodeType == 11)
      r = r.host;
    else
      break;
  return { x: i, y: n };
}
class Of {
  constructor() {
    this.anchorNode = null, this.anchorOffset = 0, this.focusNode = null, this.focusOffset = 0;
  }
  eq(e) {
    return this.anchorNode == e.anchorNode && this.anchorOffset == e.anchorOffset && this.focusNode == e.focusNode && this.focusOffset == e.focusOffset;
  }
  setRange(e) {
    let { anchorNode: t, focusNode: i } = e;
    this.set(t, Math.min(e.anchorOffset, t ? nt(t) : 0), i, Math.min(e.focusOffset, i ? nt(i) : 0));
  }
  set(e, t, i, n) {
    this.anchorNode = e, this.anchorOffset = t, this.focusNode = i, this.focusOffset = n;
  }
}
function Wl(s) {
  let e = [];
  for (let t = s; t; t = t.nodeType == 11 ? t.host : t.parentNode)
    ee(t) && e.push({ node: t, left: t.scrollLeft, top: t.scrollTop });
  return e;
}
function ql(s, e = !0) {
  for (let { node: t, left: i, top: n } of s)
    e && t.scrollTop != n && (t.scrollTop = n), t.scrollLeft != i && (t.scrollLeft = i);
}
let xt = null;
T.safari && T.safari_version >= 26 && (xt = !1);
function zl(s) {
  if (s.setActive)
    return s.setActive();
  if (xt)
    return s.focus(xt);
  let e = Wl(s);
  s.focus(xt == null ? {
    get preventScroll() {
      return xt = { preventScroll: !0 }, !0;
    }
  } : void 0), xt || (xt = !1, ql(e));
}
let eo;
function yi(s, e, t = e) {
  let i = eo || (eo = document.createRange());
  return i.setEnd(s, t), i.setStart(s, e), i;
}
function Lt(s, e, t, i) {
  let n = { key: e, code: e, keyCode: t, which: t, cancelable: !0 };
  i && ({ altKey: n.altKey, ctrlKey: n.ctrlKey, shiftKey: n.shiftKey, metaKey: n.metaKey } = i);
  let r = new KeyboardEvent("keydown", n);
  r.synthetic = !0, s.dispatchEvent(r);
  let o = new KeyboardEvent("keyup", n);
  return o.synthetic = !0, s.dispatchEvent(o), r.defaultPrevented || o.defaultPrevented;
}
function yf(s) {
  for (; s; ) {
    if (s && (s.nodeType == 9 || s.nodeType == 11 && s.host))
      return s;
    s = s.assignedSlot || s.parentNode;
  }
  return null;
}
function Sf(s, e) {
  let t = e.focusNode, i = e.focusOffset;
  if (!t || e.anchorNode != t || e.anchorOffset != i)
    return !1;
  for (i = Math.min(i, nt(t)); ; )
    if (i) {
      if (!ee(t))
        return !1;
      let n = t.childNodes[i - 1];
      n.contentEditable == "false" ? i-- : (t = n, i = nt(t));
    } else {
      if (t == s)
        return !0;
      i = gt(t), t = t.parentNode;
    }
}
function Ll(s) {
  return s instanceof Window ? s.pageYOffset > Math.max(0, s.document.documentElement.scrollHeight - s.innerHeight - 4) : s.scrollTop > Math.max(1, s.scrollHeight - s.clientHeight - 4);
}
function Vl(s, e) {
  for (let t = s, i = e; ; ) {
    if (Xt(t) && i > 0)
      return { node: t, offset: i };
    if (ee(t) && i > 0) {
      if (t.contentEditable == "false")
        return null;
      t = t.childNodes[i - 1], i = nt(t);
    } else if (t.parentNode && !zt(t))
      i = gt(t), t = t.parentNode;
    else
      return null;
  }
}
function Il(s, e) {
  for (let t = s, i = e; ; ) {
    if (Xt(t) && i < t.nodeValue.length)
      return { node: t, offset: i };
    if (ee(t) && i < t.childNodes.length) {
      if (t.contentEditable == "false")
        return null;
      t = t.childNodes[i], i = 0;
    } else if (t.parentNode && !zt(t))
      i = gt(t) + 1, t = t.parentNode;
    else
      return null;
  }
}
class Pe {
  constructor(e, t, i = !0) {
    this.node = e, this.offset = t, this.precise = i;
  }
  static before(e, t) {
    return new Pe(e.parentNode, gt(e), t);
  }
  static after(e, t) {
    return new Pe(e.parentNode, gt(e) + 1, t);
  }
}
var U = /* @__PURE__ */ (function(s) {
  return s[s.LTR = 0] = "LTR", s[s.RTL = 1] = "RTL", s;
})(U || (U = {}));
const _t = U.LTR, pr = U.RTL;
function Nl(s) {
  let e = [];
  for (let t = 0; t < s.length; t++)
    e.push(1 << +s[t]);
  return e;
}
const xf = /* @__PURE__ */ Nl("88888888888888888888888888888888888666888888787833333333337888888000000000000000000000000008888880000000000000000000000000088888888888888888888888888888888888887866668888088888663380888308888800000000000000000000000800000000000000000000000000000008"), bf = /* @__PURE__ */ Nl("4444448826627288999999999992222222222222222222222222222222222222222222222229999999999999999999994444444444644222822222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222999999949999999229989999223333333333"), Bs = /* @__PURE__ */ Object.create(null), $e = [];
for (let s of ["()", "[]", "{}"]) {
  let e = /* @__PURE__ */ s.charCodeAt(0), t = /* @__PURE__ */ s.charCodeAt(1);
  Bs[e] = t, Bs[t] = -e;
}
function Xl(s) {
  return s <= 247 ? xf[s] : 1424 <= s && s <= 1524 ? 2 : 1536 <= s && s <= 1785 ? bf[s - 1536] : 1774 <= s && s <= 2220 ? 4 : 8192 <= s && s <= 8204 ? 256 : 64336 <= s && s <= 65023 ? 4 : 1;
}
const kf = /[\u0590-\u05f4\u0600-\u06ff\u0700-\u08ac\ufb50-\ufdff]/;
class Ve {
  /**
  The direction of this span.
  */
  get dir() {
    return this.level % 2 ? pr : _t;
  }
  /**
  @internal
  */
  constructor(e, t, i) {
    this.from = e, this.to = t, this.level = i;
  }
  /**
  @internal
  */
  side(e, t) {
    return this.dir == t == e ? this.to : this.from;
  }
  /**
  @internal
  */
  forward(e, t) {
    return e == (this.dir == t);
  }
  /**
  @internal
  */
  static find(e, t, i, n) {
    let r = -1;
    for (let o = 0; o < e.length; o++) {
      let l = e[o];
      if (l.from <= t && l.to >= t) {
        if (l.level == i)
          return o;
        (r < 0 || (n != 0 ? n < 0 ? l.from < t : l.to > t : e[r].level > l.level)) && (r = o);
      }
    }
    if (r < 0)
      throw new RangeError("Index out of range");
    return r;
  }
}
function _l(s, e) {
  if (s.length != e.length)
    return !1;
  for (let t = 0; t < s.length; t++) {
    let i = s[t], n = e[t];
    if (i.from != n.from || i.to != n.to || i.direction != n.direction || !_l(i.inner, n.inner))
      return !1;
  }
  return !0;
}
const X = [];
function wf(s, e, t, i, n) {
  for (let r = 0; r <= i.length; r++) {
    let o = r ? i[r - 1].to : e, l = r < i.length ? i[r].from : t, a = r ? 256 : n;
    for (let h = o, f = a, c = a; h < l; h++) {
      let u = Xl(s.charCodeAt(h));
      u == 512 ? u = f : u == 8 && c == 4 && (u = 16), X[h] = u == 4 ? 2 : u, u & 7 && (c = u), f = u;
    }
    for (let h = o, f = a, c = a; h < l; h++) {
      let u = X[h];
      if (u == 128)
        h < l - 1 && f == X[h + 1] && f & 24 ? u = X[h] = f : X[h] = 256;
      else if (u == 64) {
        let d = h + 1;
        for (; d < l && X[d] == 64; )
          d++;
        let p = h && f == 8 || d < t && X[d] == 8 ? c == 1 ? 1 : 8 : 256;
        for (let g = h; g < d; g++)
          X[g] = p;
        h = d - 1;
      } else u == 8 && c == 1 && (X[h] = 1);
      f = u, u & 7 && (c = u);
    }
  }
}
function vf(s, e, t, i, n) {
  let r = n == 1 ? 2 : 1;
  for (let o = 0, l = 0, a = 0; o <= i.length; o++) {
    let h = o ? i[o - 1].to : e, f = o < i.length ? i[o].from : t;
    for (let c = h, u, d, p; c < f; c++)
      if (d = Bs[u = s.charCodeAt(c)])
        if (d < 0) {
          for (let g = l - 3; g >= 0; g -= 3)
            if ($e[g + 1] == -d) {
              let m = $e[g + 2], O = m & 2 ? n : m & 4 ? m & 1 ? r : n : 0;
              O && (X[c] = X[$e[g]] = O), l = g;
              break;
            }
        } else {
          if ($e.length == 189)
            break;
          $e[l++] = c, $e[l++] = u, $e[l++] = a;
        }
      else if ((p = X[c]) == 2 || p == 1) {
        let g = p == n;
        a = g ? 0 : 1;
        for (let m = l - 3; m >= 0; m -= 3) {
          let O = $e[m + 2];
          if (O & 2)
            break;
          if (g)
            $e[m + 2] |= 2;
          else {
            if (O & 4)
              break;
            $e[m + 2] |= 4;
          }
        }
      }
  }
}
function Tf(s, e, t, i) {
  for (let n = 0, r = i; n <= t.length; n++) {
    let o = n ? t[n - 1].to : s, l = n < t.length ? t[n].from : e;
    for (let a = o; a < l; ) {
      let h = X[a];
      if (h == 256) {
        let f = a + 1;
        for (; ; )
          if (f == l) {
            if (n == t.length)
              break;
            f = t[n++].to, l = n < t.length ? t[n].from : e;
          } else if (X[f] == 256)
            f++;
          else
            break;
        let c = r == 1, u = (f < e ? X[f] : i) == 1, d = c == u ? c ? 1 : 2 : i;
        for (let p = f, g = n, m = g ? t[g - 1].to : s; p > a; )
          p == m && (p = t[--g].from, m = g ? t[g - 1].to : s), X[--p] = d;
        a = f;
      } else
        r = h, a++;
    }
  }
}
function Ws(s, e, t, i, n, r, o) {
  let l = i % 2 ? 2 : 1;
  if (i % 2 == n % 2)
    for (let a = e, h = 0; a < t; ) {
      let f = !0, c = !1;
      if (h == r.length || a < r[h].from) {
        let g = X[a];
        g != l && (f = !1, c = g == 16);
      }
      let u = !f && l == 1 ? [] : null, d = f ? i : i + 1, p = a;
      e: for (; ; )
        if (h < r.length && p == r[h].from) {
          if (c)
            break e;
          let g = r[h];
          if (!f)
            for (let m = g.to, O = h + 1; ; ) {
              if (m == t)
                break e;
              if (O < r.length && r[O].from == m)
                m = r[O++].to;
              else {
                if (X[m] == l)
                  break e;
                break;
              }
            }
          if (h++, u)
            u.push(g);
          else {
            g.from > a && o.push(new Ve(a, g.from, d));
            let m = g.direction == _t != !(d % 2);
            qs(s, m ? i + 1 : i, n, g.inner, g.from, g.to, o), a = g.to;
          }
          p = g.to;
        } else {
          if (p == t || (f ? X[p] != l : X[p] == l))
            break;
          p++;
        }
      u ? Ws(s, a, p, i + 1, n, u, o) : a < p && o.push(new Ve(a, p, d)), a = p;
    }
  else
    for (let a = t, h = r.length; a > e; ) {
      let f = !0, c = !1;
      if (!h || a > r[h - 1].to) {
        let g = X[a - 1];
        g != l && (f = !1, c = g == 16);
      }
      let u = !f && l == 1 ? [] : null, d = f ? i : i + 1, p = a;
      e: for (; ; )
        if (h && p == r[h - 1].to) {
          if (c)
            break e;
          let g = r[--h];
          if (!f)
            for (let m = g.from, O = h; ; ) {
              if (m == e)
                break e;
              if (O && r[O - 1].to == m)
                m = r[--O].from;
              else {
                if (X[m - 1] == l)
                  break e;
                break;
              }
            }
          if (u)
            u.push(g);
          else {
            g.to < a && o.push(new Ve(g.to, a, d));
            let m = g.direction == _t != !(d % 2);
            qs(s, m ? i + 1 : i, n, g.inner, g.from, g.to, o), a = g.from;
          }
          p = g.from;
        } else {
          if (p == e || (f ? X[p - 1] != l : X[p - 1] == l))
            break;
          p--;
        }
      u ? Ws(s, p, a, i + 1, n, u, o) : p < a && o.push(new Ve(p, a, d)), a = p;
    }
}
function qs(s, e, t, i, n, r, o) {
  let l = e % 2 ? 2 : 1;
  wf(s, n, r, i, l), vf(s, n, r, i, l), Tf(n, r, i, l), Ws(s, n, r, e, t, i, o);
}
function Qf(s, e, t) {
  if (!s)
    return [new Ve(0, 0, e == pr ? 1 : 0)];
  if (e == _t && !t.length && !kf.test(s))
    return Fl(s.length);
  if (t.length)
    for (; s.length > X.length; )
      X[X.length] = 256;
  let i = [], n = e == _t ? 0 : 1;
  return qs(s, n, n, t, 0, s.length, i), i;
}
function Fl(s) {
  return [new Ve(0, s, 0)];
}
let Ul = "";
function Pf(s, e, t, i, n) {
  var r;
  if (!s.length)
    return null;
  let o = i.head - s.from, l;
  if (i.head == s.from && i.assoc < 0) {
    if (!n)
      return null;
    o = e[l = 0].side(!1, t);
  } else if (i.head == s.to && i.assoc > 0) {
    if (n)
      return null;
    o = e[l = e.length - 1].side(!0, t);
  } else
    l = Ve.find(e, o, (r = i.bidiLevel) !== null && r !== void 0 ? r : -1, i.assoc);
  let a = e[l], h = a.side(n, t);
  if (o == h) {
    let u = l += n ? 1 : -1;
    if (u < 0 || u >= e.length)
      return null;
    a = e[l = u], o = a.side(!n, t), h = a.side(n, t);
  }
  let f = oe(s.text, o, a.forward(n, t));
  (f < a.from || f > a.to) && (f = h), Ul = s.text.slice(Math.min(o, f), Math.max(o, f));
  let c = l == (n ? e.length - 1 : 0) ? null : e[l + (n ? 1 : -1)];
  if (f == h) {
    if (!c)
      return n ? y.cursor(s.to, 1) : y.cursor(s.from, -1);
    if (c.level + (n ? 0 : 1) < a.level)
      return y.cursor(c.side(!n, t) + s.from, c.forward(n, t) ? 1 : -1, c.level);
  }
  return y.cursor(f + s.from, a.forward(n, t) ? -1 : 1, a.level);
}
function Af(s, e, t) {
  for (let i = e; i < t; i++) {
    let n = Xl(s.charCodeAt(i));
    if (n == 1)
      return _t;
    if (n == 2 || n == 4)
      return pr;
  }
}
const Gl = /* @__PURE__ */ Q.define(), Hl = /* @__PURE__ */ Q.define(), jl = /* @__PURE__ */ Q.define(), Yl = /* @__PURE__ */ Q.define(), zs = /* @__PURE__ */ Q.define(), Zl = /* @__PURE__ */ Q.define(), Kl = /* @__PURE__ */ Q.define(), gr = /* @__PURE__ */ Q.define(), mr = /* @__PURE__ */ Q.define(), Jl = /* @__PURE__ */ Q.define({
  combine: (s) => s.some((e) => e)
}), ea = /* @__PURE__ */ Q.define({
  combine: (s) => s.some((e) => e)
}), ta = /* @__PURE__ */ Q.define();
class Vt {
  constructor(e, t, i, n, r, o = !1) {
    this.range = e, this.y = t, this.x = i, this.yMargin = n, this.xMargin = r, this.isSnapshot = o;
  }
  map(e) {
    return e.empty ? this : new Vt(this.range.map(e), this.y, this.x, this.yMargin, this.xMargin, this.isSnapshot);
  }
  clip(e) {
    return this.range.to <= e.doc.length ? this : new Vt(y.cursor(e.doc.length), this.y, this.x, this.yMargin, this.xMargin, this.isSnapshot);
  }
}
const Bi = /* @__PURE__ */ F.define({ map: (s, e) => s.map(e) }), ia = /* @__PURE__ */ F.define();
function Ie(s, e, t) {
  let i = s.facet(Yl);
  i.length ? i[0](e) : window.onerror && window.onerror(String(e), t, void 0, void 0, e) || (t ? console.error(t + ":", e) : console.error(e));
}
const et = /* @__PURE__ */ Q.define({ combine: (s) => s.length ? s[0] : !0 });
let Cf = 0;
const Dt = /* @__PURE__ */ Q.define({
  combine(s) {
    return s.filter((e, t) => {
      for (let i = 0; i < t; i++)
        if (s[i].plugin == e.plugin)
          return !1;
      return !0;
    });
  }
});
class Ce {
  constructor(e, t, i, n, r) {
    this.id = e, this.create = t, this.domEventHandlers = i, this.domEventObservers = n, this.baseExtensions = r(this), this.extension = this.baseExtensions.concat(Dt.of({ plugin: this, arg: void 0 }));
  }
  /**
  Create an extension for this plugin with the given argument.
  */
  of(e) {
    return this.baseExtensions.concat(Dt.of({ plugin: this, arg: e }));
  }
  /**
  Define a plugin from a constructor function that creates the
  plugin's value, given an editor view.
  */
  static define(e, t) {
    const { eventHandlers: i, eventObservers: n, provide: r, decorations: o } = t || {};
    return new Ce(Cf++, e, i, n, (l) => {
      let a = [];
      return o && a.push(Rn.of((h) => {
        let f = h.plugin(l);
        return f ? o(f) : I.none;
      })), r && a.push(r(l)), a;
    });
  }
  /**
  Create a plugin for a class whose constructor takes a single
  editor view as argument.
  */
  static fromClass(e, t) {
    return Ce.define((i, n) => new e(i, n), t);
  }
}
class Un {
  constructor(e) {
    this.spec = e, this.mustUpdate = null, this.value = null;
  }
  get plugin() {
    return this.spec && this.spec.plugin;
  }
  update(e) {
    if (this.value) {
      if (this.mustUpdate) {
        let t = this.mustUpdate;
        if (this.mustUpdate = null, this.value.update)
          try {
            this.value.update(t);
          } catch (i) {
            if (Ie(t.state, i, "CodeMirror plugin crashed"), this.value.destroy)
              try {
                this.value.destroy();
              } catch {
              }
            this.deactivate();
          }
      }
    } else if (this.spec)
      try {
        this.value = this.spec.plugin.create(e, this.spec.arg);
      } catch (t) {
        Ie(e.state, t, "CodeMirror plugin crashed"), this.deactivate();
      }
    return this;
  }
  destroy(e) {
    var t;
    if (!((t = this.value) === null || t === void 0) && t.destroy)
      try {
        this.value.destroy();
      } catch (i) {
        Ie(e.state, i, "CodeMirror plugin crashed");
      }
  }
  deactivate() {
    this.spec = this.value = null;
  }
}
const na = /* @__PURE__ */ Q.define(), Or = /* @__PURE__ */ Q.define(), Rn = /* @__PURE__ */ Q.define(), sa = /* @__PURE__ */ Q.define(), yr = /* @__PURE__ */ Q.define(), Ai = /* @__PURE__ */ Q.define(), ra = /* @__PURE__ */ Q.define();
function to(s, e) {
  let t = s.state.facet(ra);
  if (!t.length)
    return t;
  let i = t.map((r) => r instanceof Function ? r(s) : r), n = [];
  return W.spans(i, e.from, e.to, {
    point() {
    },
    span(r, o, l, a) {
      let h = r - e.from, f = o - e.from, c = n;
      for (let u = l.length - 1; u >= 0; u--, a--) {
        let d = l[u].spec.bidiIsolate, p;
        if (a > 0 && c.length && (p = c[c.length - 1]).to == h && p.direction == d)
          p.to = f, c = p.inner;
        else {
          let g = { from: h, to: f, direction: d, inner: [] };
          c.push(g), c = g.inner;
        }
      }
    }
  }), oa(e.text, n);
}
function oa(s, e) {
  for (let t of e) {
    if (t.direction == null) {
      for (let i = t.from, n = 0; i < t.to; n++) {
        let r = n < t.inner.length ? t.inner[n] : null, o = Af(s, i, r ? r.from : t.to);
        if (o != null) {
          t.direction = o;
          break;
        }
        if (!r)
          break;
        i = r.to;
      }
      t.direction == null && (t.direction = U.LTR);
    }
    oa(s, t.inner);
  }
  return e;
}
const la = /* @__PURE__ */ Q.define(), aa = /* @__PURE__ */ Q.define();
function ha(s) {
  let e = [];
  for (let t of s.state.facet(aa)) {
    let i = t(s);
    i && e.push(i);
  }
  for (let t of s.state.facet(la)) {
    let i = t(s);
    if (i) {
      let { win: n } = s, r = 0, o = n.innerWidth, l = 0, a = n.innerHeight;
      if (s.viewState.scrollParent) {
        let f = s.viewState.scrollParent.getBoundingClientRect();
        r = Math.max(f.left, r), o = Math.min(f.right, o), l = Math.max(f.top, l), a = Math.min(f.bottom, a);
      }
      let h = { elt: s.dom };
      i.left != null && (h.left = r + i.left), i.right != null && (h.right = o - i.right), i.top != null && (h.top = l + i.top), i.bottom != null && (h.bottom = a - i.bottom), e.push(h);
    }
  }
  return e;
}
const ri = /* @__PURE__ */ Q.define();
class ke {
  constructor(e, t, i, n) {
    this.fromA = e, this.toA = t, this.fromB = i, this.toB = n;
  }
  join(e) {
    return new ke(Math.min(this.fromA, e.fromA), Math.max(this.toA, e.toA), Math.min(this.fromB, e.fromB), Math.max(this.toB, e.toB));
  }
  addToSet(e) {
    let t = e.length, i = this;
    for (; t > 0; t--) {
      let n = e[t - 1];
      if (!(n.fromA > i.toA)) {
        if (n.toA < i.fromA)
          break;
        i = i.join(n), e.splice(t - 1, 1);
      }
    }
    return e.splice(t, 0, i), e;
  }
  // Extend a set to cover all the content in `ranges`, which is a
  // flat array with each pair of numbers representing fromB/toB
  // positions. These pairs are generated in unchanged ranges, so the
  // offset between doc A and doc B is the same for their start and
  // end points.
  static extendWithRanges(e, t) {
    if (t.length == 0)
      return e;
    let i = [];
    for (let n = 0, r = 0, o = 0; ; ) {
      let l = n < e.length ? e[n].fromB : 1e9, a = r < t.length ? t[r] : 1e9, h = Math.min(l, a);
      if (h == 1e9)
        break;
      let f = h + o, c = h, u = f;
      for (; ; )
        if (r < t.length && t[r] <= c) {
          let d = t[r + 1];
          r += 2, c = Math.max(c, d);
          for (let p = n; p < e.length && e[p].fromB <= c; p++)
            o = e[p].toA - e[p].toB;
          u = Math.max(u, d + o);
        } else if (n < e.length && e[n].fromB <= c) {
          let d = e[n++];
          c = Math.max(c, d.toB), u = Math.max(u, d.toA), o = d.toA - d.toB;
        } else
          break;
      i.push(new ke(f, u, h, c));
    }
    return i;
  }
}
class un {
  constructor(e, t, i) {
    this.view = e, this.state = t, this.transactions = i, this.flags = 0, this.startState = e.state, this.changes = K.empty(this.startState.doc.length);
    for (let r of i)
      this.changes = this.changes.compose(r.changes);
    let n = [];
    this.changes.iterChangedRanges((r, o, l, a) => n.push(new ke(r, o, l, a))), this.changedRanges = n;
  }
  /**
  @internal
  */
  static create(e, t, i) {
    return new un(e, t, i);
  }
  /**
  Tells you whether the [viewport](https://codemirror.net/6/docs/ref/#view.EditorView.viewport) or
  [visible ranges](https://codemirror.net/6/docs/ref/#view.EditorView.visibleRanges) changed in this
  update.
  */
  get viewportChanged() {
    return (this.flags & 4) > 0;
  }
  /**
  Returns true when
  [`viewportChanged`](https://codemirror.net/6/docs/ref/#view.ViewUpdate.viewportChanged) is true
  and the viewport change is not just the result of mapping it in
  response to document changes.
  */
  get viewportMoved() {
    return (this.flags & 8) > 0;
  }
  /**
  Indicates whether the height of a block element in the editor
  changed in this update.
  */
  get heightChanged() {
    return (this.flags & 2) > 0;
  }
  /**
  Returns true when the document was modified or the size of the
  editor, or elements within the editor, changed.
  */
  get geometryChanged() {
    return this.docChanged || (this.flags & 18) > 0;
  }
  /**
  True when this update indicates a focus change.
  */
  get focusChanged() {
    return (this.flags & 1) > 0;
  }
  /**
  Whether the document changed in this update.
  */
  get docChanged() {
    return !this.changes.empty;
  }
  /**
  Whether the selection was explicitly set in this update.
  */
  get selectionSet() {
    return this.transactions.some((e) => e.selection);
  }
  /**
  @internal
  */
  get empty() {
    return this.flags == 0 && this.transactions.length == 0;
  }
}
const Rf = [];
class Y {
  constructor(e, t, i = 0) {
    this.dom = e, this.length = t, this.flags = i, this.parent = null, e.cmTile = this;
  }
  get breakAfter() {
    return this.flags & 1;
  }
  get children() {
    return Rf;
  }
  isWidget() {
    return !1;
  }
  get isHidden() {
    return !1;
  }
  isComposite() {
    return !1;
  }
  isLine() {
    return !1;
  }
  isText() {
    return !1;
  }
  isBlock() {
    return !1;
  }
  get domAttrs() {
    return null;
  }
  sync(e) {
    if (this.flags |= 2, this.flags & 4) {
      this.flags &= -5;
      let t = this.domAttrs;
      t && uf(this.dom, t);
    }
  }
  toString() {
    return this.constructor.name + (this.children.length ? `(${this.children})` : "") + (this.breakAfter ? "#" : "");
  }
  destroy() {
    this.parent = null;
  }
  setDOM(e) {
    this.dom = e, e.cmTile = this;
  }
  get posAtStart() {
    return this.parent ? this.parent.posBefore(this) : 0;
  }
  get posAtEnd() {
    return this.posAtStart + this.length;
  }
  posBefore(e, t = this.posAtStart) {
    let i = t;
    for (let n of this.children) {
      if (n == e)
        return i;
      i += n.length + n.breakAfter;
    }
    throw new RangeError("Invalid child in posBefore");
  }
  posAfter(e) {
    return this.posBefore(e) + e.length;
  }
  covers(e) {
    return !0;
  }
  coordsIn(e, t, i) {
    return null;
  }
  domPosFor(e, t) {
    let i = gt(this.dom), n = this.length ? e > 0 : t > 0;
    return new Pe(this.parent.dom, i + (n ? 1 : 0), e == 0 || e == this.length);
  }
  markDirty(e) {
    this.flags &= -3, e && (this.flags |= 4), this.parent && this.parent.flags & 2 && this.parent.markDirty(!1);
  }
  get overrideDOMText() {
    return null;
  }
  get root() {
    for (let e = this; e; e = e.parent)
      if (e instanceof En)
        return e;
    return null;
  }
  static get(e) {
    return e.cmTile;
  }
}
class Mn extends Y {
  constructor(e) {
    super(e, 0), this._children = [];
  }
  isComposite() {
    return !0;
  }
  get children() {
    return this._children;
  }
  get lastChild() {
    return this.children.length ? this.children[this.children.length - 1] : null;
  }
  append(e) {
    this.children.push(e), e.parent = this;
  }
  sync(e) {
    if (this.flags & 2)
      return;
    super.sync(e);
    let t = this.dom, i = null, n, r = (e == null ? void 0 : e.node) == t ? e : null, o = 0;
    for (let l of this.children) {
      if (l.sync(e), o += l.length + l.breakAfter, n = i ? i.nextSibling : t.firstChild, r && n != l.dom && (r.written = !0), l.dom.parentNode == t)
        for (; n && n != l.dom; )
          n = io(n);
      else
        t.insertBefore(l.dom, n);
      i = l.dom;
    }
    for (n = i ? i.nextSibling : t.firstChild, r && n && (r.written = !0); n; )
      n = io(n);
    this.length = o;
  }
}
function io(s) {
  let e = s.nextSibling;
  return s.parentNode.removeChild(s), e;
}
class En extends Mn {
  constructor(e, t) {
    super(t), this.view = e;
  }
  owns(e) {
    for (; e; e = e.parent)
      if (e == this)
        return !0;
    return !1;
  }
  isBlock() {
    return !0;
  }
  nearest(e) {
    for (; ; ) {
      if (!e)
        return null;
      let t = Y.get(e);
      if (t && this.owns(t))
        return t;
      e = e.parentNode;
    }
  }
  blockTiles(e) {
    for (let t = [], i = this, n = 0, r = 0; ; )
      if (n == i.children.length) {
        if (!t.length)
          return;
        i = i.parent, i.breakAfter && r++, n = t.pop();
      } else {
        let o = i.children[n++];
        if (o instanceof it)
          t.push(n), i = o, n = 0;
        else {
          let l = r + o.length, a = e(o, r);
          if (a !== void 0)
            return a;
          r = l + o.breakAfter;
        }
      }
  }
  // Find the block at the given position. If side < -1, make sure to
  // stay before block widgets at that position, if side > 1, after
  // such widgets (used for selection drawing, which needs to be able
  // to get coordinates for positions that aren't valid cursor positions).
  resolveBlock(e, t) {
    let i, n = -1, r, o = -1;
    if (this.blockTiles((l, a) => {
      let h = a + l.length;
      if (e >= a && e <= h) {
        if (l.isWidget() && t >= -1 && t <= 1) {
          if (l.flags & 32)
            return !0;
          l.flags & 16 && (i = void 0);
        }
        (a < e || e == h && (t < -1 ? l.length : l.covers(1))) && (!i || !l.isWidget() && i.isWidget()) && (i = l, n = e - a), (h > e || e == a && (t > 1 ? l.length : l.covers(-1))) && (!r || !l.isWidget() && r.isWidget()) && (r = l, o = e - a);
      }
    }), !i && !r)
      throw new Error("No tile at position " + e);
    return i && t < 0 || !r ? { tile: i, offset: n } : { tile: r, offset: o };
  }
}
class it extends Mn {
  constructor(e, t) {
    super(e), this.wrapper = t;
  }
  isBlock() {
    return !0;
  }
  covers(e) {
    return this.children.length ? e < 0 ? this.children[0].covers(-1) : this.lastChild.covers(1) : !1;
  }
  get domAttrs() {
    return this.wrapper.attributes;
  }
  static of(e, t) {
    let i = new it(t || document.createElement(e.tagName), e);
    return t || (i.flags |= 4), i;
  }
}
class Ft extends Mn {
  constructor(e, t) {
    super(e), this.attrs = t;
  }
  isLine() {
    return !0;
  }
  static start(e, t, i) {
    let n = new Ft(t || document.createElement("div"), e);
    return (!t || !i) && (n.flags |= 4), n;
  }
  get domAttrs() {
    return this.attrs;
  }
  // Find the tile associated with a given position in this line.
  // Side -2/2 is handled specially, in that it allows the position
  // returned to be before (-2) or after (2) widgets that would always
  // be after/before a cursor position.
  resolveInline(e, t, i = !1) {
    let n = null, r = -1, o = null, l = -1;
    function a(f, c) {
      for (let u = 0, d = 0; u < f.children.length && d <= c; u++) {
        let p = f.children[u], g = d + p.length;
        g >= c && (p.isComposite() ? a(p, c - d) : (!o || i && o.isHidden && (t > 0 && !(o.flags & 32) || i && Ef(o, p))) && (g > c || p.flags & 32 && t <= 1) ? (o = p, l = c - d) : (d < c || p.flags & 16 && !(i && p.isHidden) && t >= -1) && (n = p, r = c - d)), d = g;
      }
    }
    a(this, e);
    let h = (t < 0 ? n : o) || n || o;
    return h ? { tile: h, offset: h == n ? r : l } : null;
  }
  coordsIn(e, t, i) {
    let n = this.resolveInline(e, t, !0);
    return n ? n.tile.coordsIn(Math.max(0, n.offset), t, i) : Mf(this);
  }
  domIn(e, t) {
    let i = this.resolveInline(e, t);
    if (i) {
      let { tile: n, offset: r } = i;
      if (this.dom.contains(n.dom))
        return n.isText() ? new Pe(n.dom, Math.min(n.dom.nodeValue.length, r)) : n.domPosFor(r, n.flags & 16 ? 1 : n.flags & 32 ? -1 : t);
      let o = i.tile.parent, l = !1;
      for (let a of o.children) {
        if (l)
          return new Pe(a.dom, 0);
        a == i.tile && (l = !0);
      }
    }
    return new Pe(this.dom, 0);
  }
}
function Mf(s) {
  let e = s.dom.lastChild;
  if (!e)
    return s.dom.getBoundingClientRect();
  let t = Ki(e);
  return t[t.length - 1] || null;
}
function Ef(s, e) {
  let t = s.coordsIn(0, 1), i = e.coordsIn(0, 1);
  return t && i && i.top < t.bottom;
}
class de extends Mn {
  constructor(e, t) {
    super(e), this.mark = t;
  }
  get domAttrs() {
    return this.mark.attrs;
  }
  static of(e, t) {
    let i = new de(t || document.createElement(e.tagName), e);
    return t || (i.flags |= 4), i;
  }
}
class kt extends Y {
  constructor(e, t) {
    super(e, t.length), this.text = t;
  }
  sync(e) {
    this.flags & 2 || (super.sync(e), this.dom.nodeValue != this.text && (e && e.node == this.dom && (e.written = !0), this.dom.nodeValue = this.text));
  }
  isText() {
    return !0;
  }
  toString() {
    return JSON.stringify(this.text);
  }
  coordsIn(e, t, i) {
    let n = this.dom.nodeValue.length;
    e > n && (e = n);
    let r = e, o = e, l = 0;
    e == 0 && t < 0 || e == n && t >= 0 ? T.chrome || T.gecko || (e ? (r--, l = 1) : o < n && (o++, l = -1)) : t < 0 ? r-- : o < n && o++;
    let a = yi(this.dom, r, o).getClientRects();
    if (!a.length)
      return null;
    let h = a[(l ? l < 0 : t >= 0) ? 0 : a.length - 1];
    return T.safari && !l && h.width == 0 && (h = Array.prototype.find.call(a, (f) => f.width) || h), i == null ? h : cn(h, (l ? l > 0 : t < 0) == i);
  }
  static of(e, t) {
    let i = new kt(t || document.createTextNode(e), e);
    return t || (i.flags |= 2), i;
  }
}
class Pt extends Y {
  constructor(e, t, i, n) {
    super(e, t, n), this.widget = i;
  }
  isWidget() {
    return !0;
  }
  get isHidden() {
    return this.widget.isHidden;
  }
  covers(e) {
    return this.flags & 48 ? !1 : (this.flags & (e < 0 ? 64 : 128)) > 0;
  }
  coordsIn(e, t) {
    return this.coordsInWidget(e, t, !1);
  }
  coordsInWidget(e, t, i) {
    let n = this.widget.coordsAt(this.dom, e, t);
    if (n)
      return n;
    if (i)
      return cn(this.dom.getBoundingClientRect(), this.length ? e == 0 : t <= 0);
    {
      let r = this.dom.getClientRects(), o = null;
      if (!r.length)
        return null;
      let l = this.flags & 16 ? !0 : this.flags & 32 ? !1 : e > 0;
      for (let a = l ? r.length - 1 : 0; o = r[a], !(e > 0 ? a == 0 : a == r.length - 1 || o.top < o.bottom); a += l ? -1 : 1)
        ;
      return cn(o, !l);
    }
  }
  get overrideDOMText() {
    if (!this.length)
      return q.empty;
    let { root: e } = this;
    if (!e)
      return q.empty;
    let t = this.posAtStart;
    return e.view.state.doc.slice(t, t + this.length);
  }
  destroy() {
    super.destroy(), this.widget.destroy(this.dom);
  }
  static of(e, t, i, n, r) {
    return r || (r = e.toDOM(t), e.editable || (r.contentEditable = "false")), new Pt(r, i, e, n);
  }
}
class dn extends Y {
  constructor(e) {
    let t = document.createElement("img");
    t.className = "cm-widgetBuffer", t.setAttribute("aria-hidden", "true"), super(t, 0, e);
  }
  get isHidden() {
    return !0;
  }
  get overrideDOMText() {
    return q.empty;
  }
  coordsIn(e, t, i) {
    let n = this.dom.getBoundingClientRect();
    return i == null ? n : cn(n, t > 0 == i);
  }
}
class Df {
  constructor(e) {
    this.index = 0, this.beforeBreak = !1, this.parents = [], this.tile = e;
  }
  // Advance by the given distance. If side is -1, stop leaving or
  // entering tiles, or skipping zero-length tiles, once the distance
  // has been traversed. When side is 1, leave, enter, or skip
  // everything at the end position.
  advance(e, t, i) {
    let { tile: n, index: r, beforeBreak: o, parents: l } = this;
    for (; e || t > 0; )
      if (n.isComposite())
        if (o) {
          if (!e)
            break;
          i && i.break(), e--, o = !1;
        } else if (r == n.children.length) {
          if (!e && !l.length)
            break;
          i && i.leave(n), o = !!n.breakAfter, { tile: n, index: r } = l.pop(), r++;
        } else {
          let a = n.children[r], h = a.breakAfter;
          (t > 0 ? a.length <= e : a.length < e) && (!i || i.skip(a, 0, a.length) !== !1 || !a.isComposite) ? (o = !!h, r++, e -= a.length) : (l.push({ tile: n, index: r }), n = a, r = 0, i && a.isComposite() && i.enter(a));
        }
      else {
        let a = n.length;
        if (r < a && e) {
          let h = Math.min(e, a - r);
          i && i.skip(n, r, r + h), e -= h, r += h;
        }
        if (r == a)
          o = !!n.breakAfter, { tile: n, index: r } = l.pop(), r++;
        else if (!e)
          break;
      }
    return this.tile = n, this.index = r, this.beforeBreak = o, this;
  }
  get root() {
    return this.parents.length ? this.parents[0].tile : this.tile;
  }
}
class $f {
  constructor(e, t, i, n) {
    this.from = e, this.to = t, this.wrapper = i, this.rank = n;
  }
}
class Bf {
  constructor(e, t, i) {
    this.cache = e, this.root = t, this.blockWrappers = i, this.curLine = null, this.lastBlock = null, this.afterWidget = null, this.pos = 0, this.wrappers = [], this.wrapperPos = 0;
  }
  addText(e, t, i, n) {
    var r;
    this.flushBuffer();
    let o = this.ensureMarks(t, i), l = o.lastChild;
    if (l && l.isText() && !(l.flags & 8) && l.length + e.length < 512) {
      this.cache.reused.set(
        l,
        2
        /* Reused.DOM */
      );
      let a = o.children[o.children.length - 1] = new kt(l.dom, l.text + e);
      a.parent = o;
    } else
      o.append(n || kt.of(e, (r = this.cache.find(kt)) === null || r === void 0 ? void 0 : r.dom));
    this.pos += e.length, this.afterWidget = null;
  }
  addComposition(e, t) {
    let i = this.curLine;
    i.dom != t.line.dom && (i.setDOM(this.cache.reused.has(t.line) ? Gn(t.line.dom) : t.line.dom), this.cache.reused.set(
      t.line,
      2
      /* Reused.DOM */
    ));
    let n = i;
    for (let l = t.marks.length - 1; l >= 0; l--) {
      let a = t.marks[l], h = n.lastChild;
      if (h instanceof de && h.mark.eq(a.mark))
        h.dom != a.dom && h.setDOM(Gn(a.dom)), n = h;
      else {
        let { dom: f } = a;
        this.cache.reused.get(a) && Y.get(a.dom) && (f = Gn(a.dom));
        let c = de.of(a.mark, f);
        n.append(c), n = c;
      }
      this.cache.reused.set(
        a,
        2
        /* Reused.DOM */
      );
    }
    let r = Y.get(e.text);
    r && this.cache.reused.set(
      r,
      2
      /* Reused.DOM */
    );
    let o = new kt(e.text, e.text.nodeValue);
    o.flags |= 8, this.pos = e.range.toB, n.append(o);
  }
  addInlineWidget(e, t, i) {
    let n = this.afterWidget && e.flags & 48 && (this.afterWidget.flags & 48) == (e.flags & 48);
    n || this.flushBuffer();
    let r = this.ensureMarks(t, i);
    !n && !(e.flags & 16) && r.append(this.getBuffer(1)), r.append(e), this.pos += e.length, this.afterWidget = e;
  }
  addMark(e, t, i) {
    this.flushBuffer(), this.ensureMarks(t, i).append(e), this.pos += e.length, this.afterWidget = null;
  }
  addBlockWidget(e) {
    this.getBlockPos().append(e), this.pos += e.length, this.lastBlock = e, this.endLine();
  }
  continueWidget(e) {
    let t = this.afterWidget || this.lastBlock;
    t.length += e, this.pos += e;
  }
  addLineStart(e, t) {
    var i;
    e || (e = fa);
    let n = Ft.start(e, t || ((i = this.cache.find(Ft)) === null || i === void 0 ? void 0 : i.dom), !!t);
    this.getBlockPos().append(this.lastBlock = this.curLine = n);
  }
  addLine(e) {
    this.getBlockPos().append(e), this.pos += e.length, this.lastBlock = e, this.endLine();
  }
  addBreak() {
    this.lastBlock.flags |= 1, this.endLine(), this.pos++;
  }
  addLineStartIfNotCovered(e) {
    this.blockPosCovered() || this.addLineStart(e);
  }
  ensureLine(e) {
    this.curLine || this.addLineStart(e);
  }
  ensureMarks(e, t) {
    var i;
    let n = this.curLine;
    for (let r = e.length - 1; r >= 0; r--) {
      let o = e[r], l;
      if (t > 0 && (l = n.lastChild) && l instanceof de && l.mark.eq(o))
        n = l, t--;
      else {
        let a = de.of(o, (i = this.cache.find(de, (h) => h.mark.eq(o))) === null || i === void 0 ? void 0 : i.dom);
        n.append(a), n = a, t = 0;
      }
    }
    return n;
  }
  endLine() {
    if (this.curLine) {
      this.flushBuffer();
      let e = this.curLine.lastChild;
      (!e || !no(this.curLine, !1) || e.dom.nodeName != "BR" && e.isWidget() && !(T.ios && no(this.curLine, !0))) && this.curLine.append(this.cache.findWidget(
        Hn,
        0,
        32
        /* TileFlag.After */
      ) || new Pt(
        Hn.toDOM(),
        0,
        Hn,
        32
        /* TileFlag.After */
      )), this.curLine = this.afterWidget = null;
    }
  }
  updateBlockWrappers() {
    this.wrapperPos > this.pos + 1e4 && (this.blockWrappers.goto(this.pos), this.wrappers.length = 0);
    for (let e = this.wrappers.length - 1; e >= 0; e--)
      this.wrappers[e].to < this.pos && this.wrappers.splice(e, 1);
    for (let e = this.blockWrappers; e.value && e.from <= this.pos; e.next())
      if (e.to >= this.pos) {
        let t = e.rank * 102 + e.value.rank, i = new $f(e.from, e.to, e.value, t), n = this.wrappers.length;
        for (; n > 0 && (this.wrappers[n - 1].rank - i.rank || this.wrappers[n - 1].to - i.to) < 0; )
          n--;
        this.wrappers.splice(n, 0, i);
      }
    this.wrapperPos = this.pos;
  }
  getBlockPos() {
    var e;
    this.updateBlockWrappers();
    let t = this.root;
    for (let i of this.wrappers) {
      let n = t.lastChild;
      if (i.from < this.pos && n instanceof it && n.wrapper.eq(i.wrapper))
        t = n;
      else {
        let r = it.of(i.wrapper, (e = this.cache.find(it, (o) => o.wrapper.eq(i.wrapper))) === null || e === void 0 ? void 0 : e.dom);
        t.append(r), t = r;
      }
    }
    return t;
  }
  blockPosCovered() {
    let e = this.lastBlock;
    return e != null && !e.breakAfter && (!e.isWidget() || (e.flags & 160) > 0);
  }
  getBuffer(e) {
    let t = 2 | (e < 0 ? 16 : 32), i = this.cache.find(
      dn,
      void 0,
      1
      /* Reused.Full */
    );
    return i && (i.flags = t), i || new dn(t);
  }
  flushBuffer() {
    this.afterWidget && !(this.afterWidget.flags & 32) && (this.afterWidget.parent.append(this.getBuffer(-1)), this.afterWidget = null);
  }
}
class Wf {
  constructor(e) {
    this.skipCount = 0, this.text = "", this.textOff = 0, this.cursor = e.iter();
  }
  skip(e) {
    this.textOff + e <= this.text.length ? this.textOff += e : (this.skipCount += e - (this.text.length - this.textOff), this.text = "", this.textOff = 0);
  }
  next(e) {
    if (this.textOff == this.text.length) {
      let { value: n, lineBreak: r, done: o } = this.cursor.next(this.skipCount);
      if (this.skipCount = 0, o)
        throw new Error("Ran out of text content when drawing inline views");
      this.text = n;
      let l = this.textOff = Math.min(e, n.length);
      return r ? null : n.slice(0, l);
    }
    let t = Math.min(this.text.length, this.textOff + e), i = this.text.slice(this.textOff, t);
    return this.textOff = t, i;
  }
}
const pn = [Pt, Ft, kt, de, dn, it, En];
for (let s = 0; s < pn.length; s++)
  pn[s].bucket = s;
class qf {
  constructor(e) {
    this.view = e, this.buckets = pn.map(() => []), this.index = pn.map(() => 0), this.reused = /* @__PURE__ */ new Map(), this.dir = 1;
  }
  // Put a tile in the cache.
  add(e) {
    let t = e.constructor.bucket, i = this.buckets[t];
    i.length < 6 ? i.push(e) : i[
      this.index[t] = (this.index[t] + 1) % 6
      /* C.Bucket */
    ] = e;
  }
  find(e, t, i = 2) {
    let n = e.bucket, r = this.buckets[n], o = this.index[n], [l, a, h] = this.dir > 0 ? [0, r.length, 1] : [r.length - 1, -1, -1];
    for (let f = l; f != a; f += h) {
      let c = (f + o) % r.length, u = r[c];
      if ((!t || t(u)) && !this.reused.has(u))
        return r.splice(c, 1), c < o && this.index[n]--, this.reused.set(u, i), u;
    }
    return null;
  }
  findWidget(e, t, i) {
    let n = this.buckets[0];
    if (n.length)
      for (let r = 0, o = 0; ; r++) {
        if (r == n.length) {
          if (o)
            return null;
          o = 1, r = 0;
        }
        let l = n[r];
        if (!this.reused.has(l) && (o == 0 ? l.widget.compare(e) : l.widget.constructor == e.constructor && e.updateDOM(l.dom, this.view, l.widget)))
          return n.splice(r, 1), r < this.index[0] && this.index[0]--, l.widget == e && l.length == t && (l.flags & 497) == i ? (this.reused.set(
            l,
            1
            /* Reused.Full */
          ), l) : (this.reused.set(
            l,
            2
            /* Reused.DOM */
          ), new Pt(l.dom, t, e, l.flags & -498 | i));
      }
  }
  reuse(e) {
    return this.reused.set(
      e,
      1
      /* Reused.Full */
    ), e;
  }
  maybeReuse(e, t = 2) {
    if (!this.reused.has(e))
      return this.reused.set(e, t), e.dom;
  }
  clear() {
    for (let e = 0; e < this.buckets.length; e++)
      this.buckets[e].length = this.index[e] = 0;
  }
}
class zf {
  constructor(e, t, i, n, r) {
    this.view = e, this.decorations = n, this.disallowBlockEffectsFor = r, this.openWidget = !1, this.openMarks = 0, this.cache = new qf(e), this.text = new Wf(e.state.doc), this.builder = new Bf(this.cache, new En(e, e.contentDOM), W.iter(i)), this.cache.reused.set(
      t,
      2
      /* Reused.DOM */
    ), this.old = new Df(t), this.reuseWalker = {
      skip: (o, l, a) => {
        if (this.cache.add(o), o.isComposite())
          return !1;
      },
      enter: (o) => this.cache.add(o),
      leave: () => {
      },
      break: () => {
      }
    };
  }
  run(e, t) {
    let i = t && this.getCompositionContext(t.text);
    for (let n = 0, r = 0, o = 0; ; ) {
      let l = o < e.length ? e[o++] : null, a = l ? l.fromA : this.old.root.length;
      if (a > n) {
        let h = a - n;
        this.cache.dir = -1, this.preserve(h, !o, !l), this.cache.dir = 1, n = a, r += h;
      }
      if (!l)
        break;
      t && l.fromA <= t.range.fromA && l.toA >= t.range.toA ? (this.forward(l.fromA, t.range.fromA, t.range.fromA < t.range.toA ? 1 : -1), this.emit(r, t.range.fromB), this.builder.flushBuffer(), this.cache.clear(), this.builder.addComposition(t, i), this.text.skip(t.range.toB - t.range.fromB), this.forward(t.range.fromA, l.toA), this.emit(t.range.toB, l.toB)) : (this.forward(l.fromA, l.toA), this.emit(r, l.toB)), r = l.toB, n = l.toA;
    }
    return this.builder.curLine && this.builder.endLine(), this.builder.root;
  }
  preserve(e, t, i) {
    let n = If(this.old), r = this.openMarks;
    this.old.advance(e, i ? 1 : -1, {
      skip: (o, l, a) => {
        if (o.isWidget())
          if (this.openWidget)
            this.builder.continueWidget(a - l);
          else {
            let h = a > 0 || l < o.length ? Pt.of(o.widget, this.view, a - l, o.flags & 496, this.cache.maybeReuse(o)) : this.cache.reuse(o);
            h.flags & 256 ? (h.flags &= -2, this.builder.addBlockWidget(h)) : (this.builder.ensureLine(null), this.builder.addInlineWidget(h, n, r), r = n.length);
          }
        else if (o.isText())
          this.builder.ensureLine(null), !l && a == o.length && !this.cache.reused.has(o) ? this.builder.addText(o.text, n, r, this.cache.reuse(o)) : (this.cache.add(o), this.builder.addText(o.text.slice(l, a), n, r)), r = n.length;
        else if (o.isLine())
          o.flags &= -2, this.cache.reused.set(
            o,
            1
            /* Reused.Full */
          ), this.builder.addLine(o);
        else if (o instanceof dn)
          this.cache.add(o);
        else if (o instanceof de)
          this.builder.ensureLine(null), this.builder.addMark(o, n, r), this.cache.reused.set(
            o,
            1
            /* Reused.Full */
          ), r = n.length;
        else
          return !1;
        this.openWidget = !1;
      },
      enter: (o) => {
        o.isLine() ? this.builder.addLineStart(o.attrs, this.cache.maybeReuse(o)) : (this.cache.add(o), o instanceof de && n.unshift(o.mark)), this.openWidget = !1;
      },
      leave: (o) => {
        o.isLine() ? n.length && (n.length = r = 0) : o instanceof de && (n.shift(), r = Math.min(r, n.length));
      },
      break: () => {
        this.builder.addBreak(), this.openWidget = !1;
      }
    }), this.text.skip(e);
  }
  emit(e, t) {
    let i = null, n = this.builder, r = -1, o = W.spans(this.decorations, e, t, {
      point: (l, a, h, f, c, u) => {
        if (h instanceof Qt) {
          if (this.disallowBlockEffectsFor[u]) {
            if (h.block)
              throw new RangeError("Block decorations may not be specified via plugins");
            if (a > this.view.state.doc.lineAt(l).to)
              throw new RangeError("Decorations that replace line breaks may not be specified via plugins");
          }
          if (r = f.length, c > f.length)
            n.continueWidget(a - l);
          else {
            let d = h.widget || (h.block ? Ut.block : Ut.inline), p = Lf(h), g = this.cache.findWidget(d, a - l, p) || Pt.of(d, this.view, a - l, p);
            h.block ? (h.startSide > 0 && n.addLineStartIfNotCovered(i), n.addBlockWidget(g)) : (n.ensureLine(i), n.addInlineWidget(g, f, c));
          }
          i = null;
        } else
          i = Vf(i, h);
        a > l && this.text.skip(a - l);
      },
      span: (l, a, h, f) => {
        for (let c = l; c < a; ) {
          let u = this.text.next(Math.min(512, a - c));
          u == null ? (n.addLineStartIfNotCovered(i), n.addBreak(), c++) : (n.ensureLine(i), n.addText(u, h, c == l ? f : h.length), c += u.length), i = null;
        }
        r = h.length;
      }
    });
    r > -1 && (this.openWidget = o > r), this.openWidget || n.addLineStartIfNotCovered(i), this.openMarks = o;
  }
  forward(e, t, i = 1) {
    t - e <= 10 ? this.old.advance(t - e, i, this.reuseWalker) : (this.old.advance(5, -1, this.reuseWalker), this.old.advance(t - e - 10, -1), this.old.advance(5, i, this.reuseWalker));
  }
  getCompositionContext(e) {
    let t = [], i = null;
    for (let n = e.parentNode; ; n = n.parentNode) {
      let r = Y.get(n);
      if (n == this.view.contentDOM)
        break;
      r instanceof de ? t.push(r) : r != null && r.isLine() ? i = r : r instanceof it || (n.nodeName == "DIV" && !i ? i = new Ft(n, fa) : i || t.push(de.of(new Qi({ tagName: n.nodeName.toLowerCase(), attributes: df(n) }), n)));
    }
    return i ? { line: i, marks: t } : null;
  }
}
function no(s, e) {
  let t = (i) => {
    for (let n of i.children)
      if ((e ? n.isText() : n.length) || t(n))
        return !0;
    return !1;
  };
  return t(s);
}
function Lf(s) {
  let e = s.isReplace ? (s.startSide < 0 ? 64 : 0) | (s.endSide > 0 ? 128 : 0) : s.startSide > 0 ? 32 : 16;
  return s.block && (e |= 256), e;
}
const fa = { class: "cm-line" };
function Vf(s, e) {
  let t = e.spec.attributes, i = e.spec.class;
  return !t && !i || (s || (s = { class: "cm-line" }), t && ur(t, s), i && (s.class += " " + i)), s;
}
function If(s) {
  let e = [];
  for (let t = s.parents.length; t > 1; t--) {
    let i = t == s.parents.length ? s.tile : s.parents[t].tile;
    i instanceof de && e.push(i.mark);
  }
  return e;
}
function Gn(s) {
  let e = Y.get(s);
  return e && e.setDOM(s.cloneNode()), s;
}
class Ut extends Ti {
  constructor(e) {
    super(), this.tag = e;
  }
  eq(e) {
    return e.tag == this.tag;
  }
  toDOM() {
    return document.createElement(this.tag);
  }
  updateDOM(e) {
    return e.nodeName.toLowerCase() == this.tag;
  }
  get isHidden() {
    return !0;
  }
}
Ut.inline = /* @__PURE__ */ new Ut("span");
Ut.block = /* @__PURE__ */ new Ut("div");
const Hn = /* @__PURE__ */ new class extends Ti {
  toDOM() {
    return document.createElement("br");
  }
  get isHidden() {
    return !0;
  }
  get editable() {
    return !0;
  }
}();
class so {
  constructor(e) {
    this.view = e, this.decorations = [], this.blockWrappers = [], this.dynamicDecorationMap = [!1], this.domChanged = null, this.hasComposition = null, this.editContextFormatting = I.none, this.lastCompositionAfterCursor = !1, this.minWidth = 0, this.minWidthFrom = 0, this.minWidthTo = 0, this.impreciseAnchor = null, this.impreciseHead = null, this.forceSelection = !1, this.lastUpdate = Date.now(), this.updateDeco(), this.tile = new En(e, e.contentDOM), this.updateInner([new ke(0, 0, 0, e.state.doc.length)], null);
  }
  // Update the document view to a given state.
  update(e) {
    var t;
    let i = e.changedRanges;
    this.minWidth > 0 && i.length && (i.every(({ fromA: f, toA: c }) => c < this.minWidthFrom || f > this.minWidthTo) ? (this.minWidthFrom = e.changes.mapPos(this.minWidthFrom, 1), this.minWidthTo = e.changes.mapPos(this.minWidthTo, 1)) : this.minWidth = this.minWidthFrom = this.minWidthTo = 0), this.updateEditContextFormatting(e);
    let n = -1;
    this.view.inputState.composing >= 0 && !this.view.observer.editContext && (!((t = this.domChanged) === null || t === void 0) && t.newSel ? n = this.domChanged.newSel.head : !Yf(e.changes, this.hasComposition) && !e.selectionSet && (n = e.state.selection.main.head));
    let r = n > -1 ? Xf(this.view, e.changes, n) : null;
    if (this.domChanged = null, this.hasComposition) {
      let { from: f, to: c } = this.hasComposition;
      i = new ke(f, c, e.changes.mapPos(f, -1), e.changes.mapPos(c, 1)).addToSet(i.slice());
    }
    this.hasComposition = r ? { from: r.range.fromB, to: r.range.toB } : null, (T.ie || T.chrome) && !r && e && e.state.doc.lines != e.startState.doc.lines && (this.forceSelection = !0);
    let o = this.decorations, l = this.blockWrappers;
    this.updateDeco();
    let a = Uf(o, this.decorations, e.changes);
    a.length && (i = ke.extendWithRanges(i, a));
    let h = Hf(l, this.blockWrappers, e.changes);
    return h.length && (i = ke.extendWithRanges(i, h)), r && !i.some((f) => f.fromA <= r.range.fromA && f.toA >= r.range.toA) && (i = r.range.addToSet(i.slice())), this.tile.flags & 2 && i.length == 0 ? !1 : (this.updateInner(i, r), e.transactions.length && (this.lastUpdate = Date.now()), !0);
  }
  // Used by update and the constructor do perform the actual DOM
  // update
  updateInner(e, t) {
    this.view.viewState.setMustMeasure();
    let { observer: i } = this.view;
    i.ignore(() => {
      if (t || e.length) {
        let o = this.tile, l = new zf(this.view, o, this.blockWrappers, this.decorations, this.dynamicDecorationMap);
        t && Y.get(t.text) && l.cache.reused.set(
          Y.get(t.text),
          2
          /* Reused.DOM */
        ), this.tile = l.run(e, t), Ls(o, l.cache.reused);
      }
      this.tile.dom.style.height = this.view.viewState.contentHeight / this.view.scaleY + "px", this.tile.dom.style.flexBasis = this.minWidth ? this.minWidth + "px" : "";
      let r = T.chrome || T.ios ? { node: i.selectionRange.focusNode, written: !1 } : void 0;
      this.tile.sync(r), r && (r.written || i.selectionRange.focusNode != r.node || !this.tile.dom.contains(r.node)) && (this.forceSelection = !0), this.tile.dom.style.height = "";
    });
    let n = [];
    if (this.view.viewport.from || this.view.viewport.to < this.view.state.doc.length)
      for (let r of this.tile.children)
        r.isWidget() && r.widget instanceof jn && n.push(r.dom);
    i.updateGaps(n);
  }
  updateEditContextFormatting(e) {
    this.editContextFormatting = this.editContextFormatting.map(e.changes);
    for (let t of e.transactions)
      for (let i of t.effects)
        i.is(ia) && (this.editContextFormatting = i.value);
  }
  // Sync the DOM selection to this.state.selection
  updateSelection(e = !1, t = !1) {
    let { view: i } = this;
    (e || !i.observer.selectionRange.focusNode) && i.observer.readSelectionRange();
    let { dom: n } = this.tile, r = i.root.activeElement, o = r == n, l = !o && !(i.state.facet(et) || n.tabIndex > -1) && hi(n, i.observer.selectionRange) && !(r && n.contains(r));
    if (!(o || t || l))
      return;
    if (i.inputState.androidSelection > -1) {
      i.inputState.androidSelectionNeedsFlush = !0;
      return;
    }
    let a = this.forceSelection;
    this.forceSelection = !1;
    let h = i.state.selection.main, f, c;
    if (h.empty ? c = f = this.inlineDOMNearPos(h.anchor, h.assoc || 1) : (c = this.inlineDOMNearPos(h.head, h.head == h.from ? 1 : -1), f = this.inlineDOMNearPos(h.anchor, h.anchor == h.from ? 1 : -1)), T.gecko && h.empty && !this.hasComposition && Nf(f)) {
      let d = document.createTextNode("");
      i.observer.ignore(() => f.node.insertBefore(d, f.node.childNodes[f.offset] || null)), f = c = new Pe(d, 0), a = !0;
    }
    let u = i.observer.selectionRange;
    (a || !u.focusNode || (!fi(f.node, f.offset, u.anchorNode, u.anchorOffset) || !fi(c.node, c.offset, u.focusNode, u.focusOffset)) && !this.suppressWidgetCursorChange(u, h)) && (i.observer.ignore(() => {
      T.android && T.chrome && n.contains(u.focusNode) && jf(u.focusNode, n) && (n.blur(), n.focus({ preventScroll: !0 }));
      let d = Oi(i.root);
      if (d) if (h.empty) {
        if (T.gecko) {
          let p = _f(f.node, f.offset);
          if (p && p != 3) {
            let g = (p == 1 ? Vl : Il)(f.node, f.offset);
            g && (f = new Pe(g.node, g.offset));
          }
        }
        d.collapse(f.node, f.offset), h.bidiLevel != null && d.caretBidiLevel !== void 0 && (d.caretBidiLevel = h.bidiLevel);
      } else if (d.extend) {
        d.collapse(f.node, f.offset);
        try {
          d.extend(c.node, c.offset);
        } catch {
        }
      } else {
        let p = document.createRange();
        h.anchor > h.head && ([f, c] = [c, f]), p.setEnd(c.node, c.offset), p.setStart(f.node, f.offset), d.removeAllRanges(), d.addRange(p);
      }
      l && i.root.activeElement == n && (n.blur(), r && r.focus());
    }), i.observer.setSelectionRange(f, c)), this.impreciseAnchor = f.precise ? null : new Pe(u.anchorNode, u.anchorOffset), this.impreciseHead = c.precise ? null : new Pe(u.focusNode, u.focusOffset);
  }
  // If a zero-length widget is inserted next to the cursor during
  // composition, avoid moving it across it and disrupting the
  // composition.
  suppressWidgetCursorChange(e, t) {
    return this.hasComposition && t.empty && fi(e.focusNode, e.focusOffset, e.anchorNode, e.anchorOffset) && this.posFromDOM(e.focusNode, e.focusOffset) == t.head;
  }
  enforceCursorAssoc() {
    if (this.hasComposition)
      return;
    let { view: e } = this, t = e.state.selection.main, i = Oi(e.root), { anchorNode: n, anchorOffset: r } = e.observer.selectionRange;
    if (!i || !t.empty || !t.assoc || !i.modify)
      return;
    let o = this.lineAt(t.head, t.assoc);
    if (!o)
      return;
    let l = o.posAtStart;
    if (t.head == l || t.head == l + o.length)
      return;
    let a = this.coordsAt(t.head, -1), h = this.coordsAt(t.head, 1);
    if (!a || !h || a.bottom > h.top)
      return;
    let f = this.domAtPos(t.head + t.assoc, t.assoc);
    i.collapse(f.node, f.offset), i.modify("move", t.assoc < 0 ? "forward" : "backward", "lineboundary"), e.observer.readSelectionRange();
    let c = e.observer.selectionRange;
    e.docView.posFromDOM(c.anchorNode, c.anchorOffset) != t.from && i.collapse(n, r);
  }
  posFromDOM(e, t) {
    let i = this.tile.nearest(e);
    if (!i)
      return this.tile.dom.compareDocumentPosition(e) & 2 ? 0 : this.view.state.doc.length;
    let n = i.posAtStart;
    if (i.isComposite()) {
      let r;
      if (e == i.dom)
        r = i.dom.childNodes[t];
      else {
        let o = nt(e) == 0 ? 0 : t == 0 ? -1 : 1;
        for (; ; ) {
          let l = e.parentNode;
          if (l == i.dom)
            break;
          o == 0 && l.firstChild != l.lastChild && (e == l.firstChild ? o = -1 : o = 1), e = l;
        }
        o < 0 ? r = e : r = e.nextSibling;
      }
      if (r == i.dom.firstChild)
        return n;
      for (; r && !Y.get(r); )
        r = r.nextSibling;
      if (!r)
        return n + i.length;
      for (let o = 0, l = n; ; o++) {
        let a = i.children[o];
        if (a.dom == r)
          return l;
        l += a.length + a.breakAfter;
      }
    } else return i.isText() ? e == i.dom ? n + t : n + (t ? i.length : 0) : n;
  }
  domAtPos(e, t) {
    let { tile: i, offset: n } = this.tile.resolveBlock(e, t);
    return i.isWidget() ? i.domPosFor(n, t) : i.domIn(n, t);
  }
  inlineDOMNearPos(e, t) {
    let i, n = -1, r = !1, o, l = -1, a = !1;
    return this.tile.blockTiles((h, f) => {
      if (h.isWidget()) {
        if (h.flags & 32 && f >= e)
          return !0;
        h.flags & 16 && (r = !0);
      } else {
        let c = f + h.length;
        if (f <= e && (i = h, n = e - f, r = c < e), c >= e && !o && (o = h, l = e - f, a = f > e), f > e && o)
          return !0;
      }
    }), !i && !o ? this.domAtPos(e, t) : (r && o ? i = null : a && i && (o = null), i && t < 0 || !o ? i.domIn(n, t) : o.domIn(l, t));
  }
  // Get the coord of the element at the given side of the given
  // position. If rtl is given, flatten it using that text direction.
  coordsAt(e, t, i) {
    let { tile: n, offset: r } = this.tile.resolveBlock(e, t);
    return n.isWidget() ? n.widget instanceof jn ? null : n.coordsInWidget(r, t, !0) : n.coordsIn(r, t, i);
  }
  lineAt(e, t) {
    let { tile: i } = this.tile.resolveBlock(e, t);
    return i.isLine() ? i : null;
  }
  coordsForChar(e) {
    let { tile: t, offset: i } = this.tile.resolveBlock(e, 1);
    if (!t.isLine())
      return null;
    function n(r, o) {
      if (r.isComposite())
        for (let l of r.children) {
          if (l.length >= o) {
            let a = n(l, o);
            if (a)
              return a;
          }
          if (o -= l.length, o < 0)
            break;
        }
      else if (r.isText() && o < r.length) {
        let l = oe(r.text, o);
        if (l == o)
          return null;
        let a = yi(r.dom, o, l).getClientRects();
        for (let h = 0; h < a.length; h++) {
          let f = a[h];
          if (h == a.length - 1 || f.top < f.bottom && f.left < f.right)
            return f;
        }
      }
      return null;
    }
    return n(t, i);
  }
  // Returns an array of line heights in the given range, possibly
  // prefixed by a negative number indicating the extra space above
  // the line.
  measureVisibleLineHeights(e) {
    let t = [], { from: i, to: n } = e, r = this.view.contentDOM.clientWidth, o = r > Math.max(this.view.scrollDOM.clientWidth, this.minWidth) + 1, l = -1, a = this.view.textDirection == U.LTR, h = 0, f = (c, u, d) => {
      for (let p = 0; p < c.children.length && !(u > n); p++) {
        let g = c.children[p], m = u + g.length, O = g.dom.getBoundingClientRect(), { height: P } = O;
        if (d && !p && (h += O.top - d.top), g instanceof it)
          m > i && f(g, u, O);
        else if (u >= i && (h > 0 && t.push(-h), t.push(P + h), h = 0, o)) {
          let b = g.dom.lastChild, R = b ? Ki(b) : [];
          if (R.length) {
            let w = R[R.length - 1], k = a ? w.right - O.left : O.right - w.left;
            k > l && (l = k, this.minWidth = r, this.minWidthFrom = u, this.minWidthTo = m);
          }
        }
        d && p == c.children.length - 1 && (h += d.bottom - O.bottom), u = m + g.breakAfter;
      }
    };
    return f(this.tile, 0, null), t;
  }
  textDirectionAt(e) {
    let { tile: t } = this.tile.resolveBlock(e, 1);
    return getComputedStyle(t.dom).direction == "rtl" ? U.RTL : U.LTR;
  }
  measureTextSize() {
    let e = this.tile.blockTiles((o) => {
      if (o.isLine() && o.children.length && o.length <= 20) {
        let l = 0, a;
        for (let h of o.children) {
          if (!h.isText() || /[^ -~]/.test(h.text))
            return;
          let f = Ki(h.dom);
          if (f.length != 1)
            return;
          l += f[0].width, a = f[0].height;
        }
        if (l)
          return {
            lineHeight: o.dom.getBoundingClientRect().height,
            charWidth: l / o.length,
            textHeight: a
          };
      }
    });
    if (e)
      return e;
    let t = document.createElement("div"), i, n, r;
    return t.className = "cm-line", t.style.width = "99999px", t.style.position = "absolute", t.textContent = "abc def ghi jkl mno pqr stu", this.view.observer.ignore(() => {
      this.tile.dom.appendChild(t);
      let o = Ki(t.firstChild)[0];
      i = t.getBoundingClientRect().height, n = o && o.width ? o.width / 27 : 7, r = o && o.height ? o.height : i, t.remove();
    }), { lineHeight: i, charWidth: n, textHeight: r };
  }
  computeBlockGapDeco() {
    let e = [], t = this.view.viewState;
    for (let i = 0, n = 0; ; n++) {
      let r = n == t.viewports.length ? null : t.viewports[n], o = r ? r.from - 1 : this.view.state.doc.length;
      if (o > i) {
        let l = (t.lineBlockAt(o).bottom - t.lineBlockAt(i).top) / this.view.scaleY;
        e.push(I.replace({
          widget: new jn(l),
          block: !0,
          inclusive: !0,
          isBlockGap: !0
        }).range(i, o));
      }
      if (!r)
        break;
      i = r.to + 1;
    }
    return I.set(e);
  }
  updateDeco() {
    let e = 1, t = this.view.state.facet(Rn).map((r) => (this.dynamicDecorationMap[e++] = typeof r == "function") ? r(this.view) : r), i = !1, n = this.view.state.facet(yr).map((r, o) => {
      let l = typeof r == "function";
      return l && (i = !0), l ? r(this.view) : r;
    });
    for (n.length && (this.dynamicDecorationMap[e++] = i, t.push(W.join(n))), this.decorations = [
      this.editContextFormatting,
      ...t,
      this.computeBlockGapDeco(),
      this.view.viewState.lineGapDeco
    ]; e < this.decorations.length; )
      this.dynamicDecorationMap[e++] = !1;
    this.blockWrappers = this.view.state.facet(sa).map((r) => typeof r == "function" ? r(this.view) : r);
  }
  scrollIntoView(e) {
    if (e.isSnapshot) {
      let l = this.view.viewState.lineBlockAt(e.range.head);
      this.view.scrollDOM.scrollTop = l.top - e.yMargin, this.view.scrollDOM.scrollLeft = e.xMargin;
      return;
    }
    for (let l of this.view.state.facet(ta))
      try {
        if (l(this.view, e.range, e))
          return !0;
      } catch (a) {
        Ie(this.view.state, a, "scroll handler");
      }
    let { range: t } = e, i = this.coordsAt(t.head, t.assoc || (t.head > t.anchor ? -1 : 1)), n;
    if (!i)
      return;
    !t.empty && (n = this.coordsAt(t.anchor, t.anchor > t.head ? -1 : 1)) && (i = {
      left: Math.min(i.left, n.left),
      top: Math.min(i.top, n.top),
      right: Math.max(i.right, n.right),
      bottom: Math.max(i.bottom, n.bottom)
    });
    let { offsetWidth: r, offsetHeight: o } = this.view.scrollDOM;
    if (mf(this.view.scrollDOM, i, ha(this.view), t.head < t.anchor ? -1 : 1, e.x, e.y, Math.max(Math.min(e.xMargin, r), -r), Math.max(Math.min(e.yMargin, o), -o), this.view.textDirection == U.LTR), window.visualViewport && window.innerHeight - window.visualViewport.height > 1 && (i.top > window.visualViewport.offsetTop + window.visualViewport.height || i.bottom < window.visualViewport.offsetTop)) {
      let l = this.view.docView.lineAt(t.head, 1);
      if (l) {
        let a = Wl(l.dom);
        l.dom.scrollIntoView({ block: "nearest" }), ql(a, !1);
      }
    }
  }
  lineHasWidget(e) {
    let t = (i) => i.isWidget() || i.children.some(t);
    return t(this.tile.resolveBlock(e, 1).tile);
  }
  destroy() {
    Ls(this.tile);
  }
}
function Ls(s, e) {
  let t = e == null ? void 0 : e.get(s);
  if (t != 1) {
    t == null && s.destroy();
    for (let i of s.children)
      Ls(i, e);
  }
}
function Nf(s) {
  return ee(s.node) && s.node.firstChild && (s.offset == 0 || s.node.childNodes[s.offset - 1].contentEditable == "false") && (s.offset == s.node.childNodes.length || s.node.childNodes[s.offset].contentEditable == "false");
}
function ca(s, e) {
  let t = s.observer.selectionRange;
  if (!t.focusNode)
    return null;
  let i = Vl(t.focusNode, t.focusOffset), n = Il(t.focusNode, t.focusOffset), r = i || n;
  if (n && i && n.node != i.node) {
    let l = Y.get(n.node);
    if (!l || l.isText() && l.text != n.node.nodeValue)
      r = n;
    else if (s.docView.lastCompositionAfterCursor) {
      let a = Y.get(i.node);
      !a || a.isText() && a.text != i.node.nodeValue || (r = n);
    }
  }
  if (s.docView.lastCompositionAfterCursor = r != i, !r)
    return null;
  let o = e - r.offset;
  return { from: o, to: o + r.node.nodeValue.length, node: r.node };
}
function Xf(s, e, t) {
  let i = ca(s, t);
  if (!i)
    return null;
  let { node: n, from: r, to: o } = i, l = n.nodeValue;
  if (/[\n\r]/.test(l) || s.state.doc.sliceString(i.from, i.to) != l)
    return null;
  let a = e.invertedDesc;
  return { range: new ke(a.mapPos(r), a.mapPos(o), r, o), text: n };
}
function _f(s, e) {
  return ee(s) ? (e && s.childNodes[e - 1].contentEditable == "false" ? 1 : 0) | (e < s.childNodes.length && s.childNodes[e].contentEditable == "false" ? 2 : 0) : 0;
}
let Ff = class {
  constructor() {
    this.changes = [];
  }
  compareRange(e, t) {
    qt(e, t, this.changes);
  }
  comparePoint(e, t) {
    qt(e, t, this.changes);
  }
  boundChange(e) {
    qt(e, e, this.changes);
  }
};
function Uf(s, e, t) {
  let i = new Ff();
  return W.compare(s, e, t, i), i.changes;
}
class Gf {
  constructor() {
    this.changes = [];
  }
  compareRange(e, t) {
    qt(e, t, this.changes);
  }
  comparePoint() {
  }
  boundChange(e) {
    qt(e, e, this.changes);
  }
}
function Hf(s, e, t) {
  let i = new Gf();
  return W.compare(s, e, t, i), i.changes;
}
function jf(s, e) {
  for (let t = s; t && t != e; t = t.assignedSlot || t.parentNode)
    if (ee(t) && t.contentEditable == "false")
      return !0;
  return !1;
}
function Yf(s, e) {
  let t = !1;
  return e && s.iterChangedRanges((i, n) => {
    i < e.to && n > e.from && (t = !0);
  }), t;
}
class jn extends Ti {
  constructor(e) {
    super(), this.height = e;
  }
  toDOM() {
    let e = document.createElement("div");
    return e.className = "cm-gap", this.updateDOM(e), e;
  }
  eq(e) {
    return e.height == this.height;
  }
  updateDOM(e) {
    return e.style.height = this.height + "px", !0;
  }
  get editable() {
    return !0;
  }
  get estimatedHeight() {
    return this.height;
  }
  ignoreEvent() {
    return !1;
  }
}
function Zf(s, e, t = 1) {
  let i = s.charCategorizer(e), n = s.doc.lineAt(e), r = e - n.from;
  if (n.length == 0)
    return y.cursor(e);
  r == 0 ? t = 1 : r == n.length && (t = -1);
  let o = r, l = r;
  t < 0 ? o = oe(n.text, r, !1) : l = oe(n.text, r);
  let a = i(n.text.slice(o, l));
  for (; o > 0; ) {
    let h = oe(n.text, o, !1);
    if (i(n.text.slice(h, o)) != a)
      break;
    o = h;
  }
  for (; l < n.length; ) {
    let h = oe(n.text, l);
    if (i(n.text.slice(l, h)) != a)
      break;
    l = h;
  }
  return y.undirectionalRange(o + n.from, l + n.from);
}
function Kf(s, e, t, i, n) {
  let r = Math.round((i - e.left) * s.defaultCharacterWidth);
  if (s.lineWrapping && t.height > s.defaultLineHeight * 1.5) {
    let l = s.viewState.heightOracle.textHeight, a = Math.floor((n - t.top - (s.defaultLineHeight - l) * 0.5) / l);
    r += a * s.viewState.heightOracle.lineLength;
  }
  let o = s.state.sliceDoc(t.from, t.to);
  return t.from + lf(o, r, s.state.tabSize);
}
function Vs(s, e, t) {
  let i = s.lineBlockAt(e);
  if (Array.isArray(i.type)) {
    let n;
    for (let r of i.type) {
      if (r.from > e)
        break;
      if (!(r.to < e)) {
        if (r.from < e && r.to > e)
          return r;
        (!n || r.type == se.Text && (n.type != r.type || (t < 0 ? r.from < e : r.to > e))) && (n = r);
      }
    }
    return n || i;
  }
  return i;
}
function Jf(s, e, t, i) {
  let n = Vs(s, e.head, e.assoc || -1), r = !i || n.type != se.Text || !(s.lineWrapping || n.widgetLineBreaks) ? null : s.coordsAtPos(e.assoc < 0 && e.head > n.from ? e.head - 1 : e.head);
  if (r) {
    let o = s.dom.getBoundingClientRect(), l = s.textDirectionAt(n.from), a = s.posAndSideAtCoords({
      x: t == (l == U.LTR) ? o.right - 1 : o.left + 1,
      y: (r.top + r.bottom) / 2
    });
    if (a)
      return y.cursor(a.pos, a.assoc);
  }
  return y.cursor(t ? n.to : n.from, t ? 1 : -1);
}
function ro(s, e, t, i) {
  let n = s.state.doc.lineAt(e.head), r = s.bidiSpans(n), o = s.textDirectionAt(n.from);
  for (let l = e, a = null; ; ) {
    let h = Pf(n, r, o, l, t), f = Ul;
    if (!h) {
      if (n.number == (t ? s.state.doc.lines : 1))
        return l;
      f = `
`, n = s.state.doc.line(n.number + (t ? 1 : -1)), r = s.bidiSpans(n), h = t ? y.cursor(n.from, -1) : y.cursor(n.to, 1);
    }
    if (a) {
      if (!a(f))
        return l;
    } else {
      if (!i)
        return h;
      a = i(f);
    }
    l = h;
  }
}
function ec(s, e, t) {
  let i = s.state.charCategorizer(e), n = i(t);
  return (r) => {
    let o = i(r);
    return n == tt.Space && (n = o), n == o;
  };
}
function tc(s, e, t, i) {
  let n = e.head, r = t ? 1 : -1;
  if (n == (t ? s.state.doc.length : 0))
    return y.cursor(n, e.assoc);
  let o = e.goalColumn, l, a = s.contentDOM.getBoundingClientRect(), h = s.coordsAtPos(n, e.assoc || ((e.empty ? t : e.head == e.from) ? 1 : -1)), f = s.documentTop;
  if (h)
    o == null && (o = h.left - a.left), l = r < 0 ? h.top : h.bottom;
  else {
    let p = s.viewState.lineBlockAt(n);
    o == null && (o = Math.min(a.right - a.left, s.defaultCharacterWidth * (n - p.from))), l = (r < 0 ? p.top : p.bottom) + f;
  }
  let c = a.left + o, u = s.viewState.heightOracle.textHeight >> 1, d = i ?? u;
  for (let p = 0; ; p += u) {
    let g = l + (d + p) * r, m = Is(s, { x: c, y: g }, !1, r);
    if (t ? g > a.bottom : g < a.top)
      return y.cursor(m.pos, m.assoc);
    let O = s.coordsAtPos(m.pos, m.assoc), P = O ? (O.top + O.bottom) / 2 : 0;
    if (!O || (t ? P > l : P < l))
      return y.cursor(m.pos, m.assoc, void 0, o);
  }
}
function ci(s, e, t) {
  for (; ; ) {
    let i = 0;
    for (let n of s)
      n.between(e - 1, e + 1, (r, o, l) => {
        if (e > r && e < o) {
          let a = i || t || (e - r < o - e ? -1 : 1);
          e = a < 0 ? r : o, i = a;
        }
      });
    if (!i)
      return e;
  }
}
function ua(s, e) {
  let t = null;
  for (let i = 0; i < e.ranges.length; i++) {
    let n = e.ranges[i], r = null;
    if (n.empty) {
      let o = ci(s, n.from, 0);
      o != n.from && (r = y.cursor(o, -1));
    } else {
      let o = ci(s, n.from, -1), l = ci(s, n.to, 1);
      (o != n.from || l != n.to) && (n.undirectional ? r = y.undirectionalRange(n.from, n.to) : r = y.range(n.from == n.anchor ? o : l, n.from == n.head ? o : l));
    }
    r && (t || (t = e.ranges.slice()), t[i] = r);
  }
  return t ? y.create(t, e.mainIndex) : e;
}
function Yn(s, e, t) {
  let i = ci(s.state.facet(Ai).map((n) => n(s)), t.from, e.head > t.from ? -1 : 1);
  return i == t.from ? t : y.cursor(i, i < t.from ? 1 : -1);
}
class Le {
  constructor(e, t) {
    this.pos = e, this.assoc = t;
  }
}
function Is(s, e, t, i) {
  let n = s.contentDOM.getBoundingClientRect(), r = n.top + s.viewState.paddingTop, { x: o, y: l } = e, a = l - r, h;
  for (; ; ) {
    if (a < 0)
      return new Le(0, 1);
    if (a > s.viewState.docHeight)
      return new Le(s.state.doc.length, -1);
    if (h = s.elementAtHeight(a), i == null)
      break;
    if (h.type == se.Text) {
      if (i < 0 ? h.to < s.viewport.from : h.from > s.viewport.to)
        break;
      let u = s.docView.coordsAt(i < 0 ? h.from : h.to, i > 0 ? -1 : 1);
      if (u && (i < 0 ? u.top <= a + r : u.bottom >= a + r))
        break;
    }
    let c = s.viewState.heightOracle.textHeight / 2;
    a = i > 0 ? h.bottom + c : h.top - c;
  }
  if (s.viewport.from >= h.to || s.viewport.to <= h.from) {
    if (t)
      return null;
    if (h.type == se.Text) {
      let c = Kf(s, n, h, o, l);
      return new Le(c, c == h.from ? 1 : -1);
    }
  }
  if (h.type != se.Text)
    return a < (h.top + h.bottom) / 2 ? new Le(h.from, 1) : new Le(h.to, -1);
  let f = s.docView.lineAt(h.from, 2);
  return (!f || f.length != h.length) && (f = s.docView.lineAt(h.from, -2)), new ic(s, o, l, s.textDirectionAt(h.from)).scanTile(f, h.from);
}
class ic {
  constructor(e, t, i, n) {
    this.view = e, this.x = t, this.y = i, this.baseDir = n, this.line = null, this.spans = null;
  }
  bidiSpansAt(e) {
    return (!this.line || this.line.from > e || this.line.to < e) && (this.line = this.view.state.doc.lineAt(e), this.spans = this.view.bidiSpans(this.line)), this;
  }
  baseDirAt(e, t) {
    let { line: i, spans: n } = this.bidiSpansAt(e);
    return n[Ve.find(n, e - i.from, -1, t)].level == this.baseDir;
  }
  dirAt(e, t) {
    let { line: i, spans: n } = this.bidiSpansAt(e);
    return n[Ve.find(n, e - i.from, -1, t)].dir;
  }
  // Used to short-circuit bidi tests for content with a uniform direction
  bidiIn(e, t) {
    let { spans: i, line: n } = this.bidiSpansAt(e);
    return i.length > 1 || i.length && (i[0].level != this.baseDir || i[0].to + n.from < t);
  }
  // Scan through the rectangles for the content of a tile with inline
  // content, looking for one that overlaps the queried position
  // vertically and is closest horizontally. The caller is responsible
  // for dividing its content into N pieces, and pass an array with
  // N+1 positions (including the position after the last piece). For
  // a text tile, these will be character clusters, for a composite
  // tile, these will be child tiles.
  scan(e, t, i = !1) {
    let n = 0, r = e.length - 1, o = /* @__PURE__ */ new Set(), l = this.bidiIn(e[0], e[r]), a, h, f = -1, c = 1e9, u;
    e: for (; n < r; ) {
      let p = r - n, g = n + r >> 1;
      t: if (o.has(g)) {
        for (let P = 1; P < p; P++) {
          let b = g + P;
          if (b >= r && (b -= p), !o.has(b)) {
            g = b;
            break t;
          }
        }
        break e;
      }
      o.add(g);
      let m = t(g), O = 0;
      if (m)
        for (let P = 0; P < m.length; P++) {
          let b = m[P];
          if (!(b.width == 0 && m.length > 1))
            if (b.bottom < this.y)
              (!a || a.bottom < b.bottom) && (a = b), O = 1;
            else if (b.top > this.y)
              (!h || h.top > b.top) && (h = b), O = -1;
            else {
              let R = b.left > this.x ? this.x - b.left : b.right < this.x ? this.x - b.right : 0, w = Math.abs(R);
              w < c && (f = g, c = w, u = b), R && (O = R < 0 == (this.baseDir == U.LTR) ? -1 : 1);
            }
        }
      O == -1 && (!l || this.baseDirAt(e[g], 1)) ? r = g : O == 1 && (!l || this.baseDirAt(e[g + 1], -1)) && (n = g + 1);
    }
    if (!u) {
      if (!h && !a)
        return { i: 0, after: !1 };
      let p = a && (!h || this.y - a.bottom < h.top - this.y) ? a : h;
      return this.y = (p.top + p.bottom) / 2, this.scan(e, t, !0);
    }
    if (c && !i) {
      let { top: p, bottom: g } = u;
      if (a && a.bottom > (p + p + g) / 3)
        return this.y = a.bottom - 1, this.scan(e, t, !0);
      if (h && h.top < (p + g + g) / 3)
        return this.y = h.top + 1, this.scan(e, t, !0);
    }
    let d = (l ? this.dirAt(e[f], 1) : this.baseDir) == U.LTR;
    return {
      i: f,
      // Test whether x is closes to the start or end of this element
      after: this.x > (u.left + u.right) / 2 == d
    };
  }
  scanText(e, t) {
    let i = [];
    for (let r = 0; r < e.length; r = oe(e.text, r))
      i.push(t + r);
    i.push(t + e.length);
    let n = this.scan(i, (r) => {
      let o = i[r] - t, l = i[r + 1] - t;
      return yi(e.dom, o, l).getClientRects();
    });
    return n.after ? new Le(i[n.i + 1], -1) : new Le(i[n.i], 1);
  }
  scanTile(e, t) {
    if (!e.length)
      return new Le(t, 1);
    if (e.children.length == 1) {
      let l = e.children[0];
      if (l.isText())
        return this.scanText(l, t);
      if (l.isComposite())
        return this.scanTile(l, t);
    }
    let i = [t];
    for (let l = 0, a = t; l < e.children.length; l++)
      i.push(a += e.children[l].length);
    let n = this.scan(i, (l) => {
      let a = e.children[l];
      return a.flags & 48 ? null : (ee(a.dom) ? a.dom : yi(a.dom, 0, a.length)).getClientRects();
    }), r = e.children[n.i], o = i[n.i];
    return r.isText() ? this.scanText(r, o) : r.isComposite() ? this.scanTile(r, o) : n.after ? new Le(i[n.i + 1], -1) : new Le(o, 1);
  }
}
const Et = "￿";
class nc {
  constructor(e, t) {
    this.points = e, this.text = "", this.afterBreak = !0, this.lineSeparator = t.state.facet(z.lineSeparator);
  }
  append(e) {
    this.text += e, e.length && (this.afterBreak = !1);
  }
  lineBreak() {
    this.text += Et, this.afterBreak = !0;
  }
  readRange(e, t, i) {
    for (let n = e; n; )
      if (t) {
        let r = n.nextSibling;
        if (r) {
          if (r == i)
            break;
          n = r, t = !1;
        } else {
          n = n.parentNode;
          let o = Y.get(n);
          if (o && !o.parent)
            break;
          this.findPointAtEnd(n), (o ? o.breakAfter : zt(n) && !oo(n, i)) && this.lineBreak();
        }
      } else {
        this.findPointBefore(n);
        let r = Y.get(n), o = r && r.overrideDOMText;
        if (o != null) {
          this.findPointInside(n, o.length);
          for (let l = o.iter(); !l.next().done; )
            l.lineBreak ? this.lineBreak() : this.append(l.value);
        } else if (Xt(n))
          this.readTextNode(n);
        else if (n.nodeName == "BR")
          n.nextSibling && this.lineBreak();
        else if (ee(n)) {
          (r ? r.isBlock() : zt(n)) && !this.afterBreak && this.lineBreak();
          let l = n.firstChild;
          if (l) {
            if (l == i)
              break;
            n = l;
            continue;
          } else (r ? r.breakAfter : zt(n) && !oo(n, i)) && this.lineBreak();
        }
        t = !0;
      }
    return this;
  }
  readTextNode(e) {
    let t = e.nodeValue;
    for (let i of this.points)
      i.node == e && (i.pos = this.text.length + Math.min(i.offset, t.length));
    for (let i = 0, n = this.lineSeparator ? null : /\r\n?|\n/g; ; ) {
      let r = -1, o = 1, l;
      if (this.lineSeparator ? (r = t.indexOf(this.lineSeparator, i), o = this.lineSeparator.length) : (l = n.exec(t)) && (r = l.index, o = l[0].length), this.append(t.slice(i, r < 0 ? t.length : r)), r < 0)
        break;
      if (this.lineBreak(), o > 1)
        for (let a of this.points)
          a.node == e && a.pos > this.text.length && (a.pos -= o - 1);
      i = r + o;
    }
  }
  findPointBefore(e) {
    let t = e.parentNode;
    for (let i of this.points)
      i.node == t && t.childNodes[i.offset] == e && (i.pos = this.text.length);
  }
  findPointAtEnd(e) {
    for (let t of this.points)
      t.node == e && t.offset == e.childNodes.length && (t.pos = this.text.length);
  }
  findPointInside(e, t) {
    for (let i of this.points)
      (Xt(e) ? i.node == e : e.contains(i.node)) && (i.pos = this.text.length + (sc(e, i.node, i.offset) ? t : 0));
  }
}
function sc(s, e, t) {
  for (; ; ) {
    if (!e || t < nt(e))
      return !1;
    if (e == s)
      return !0;
    t = gt(e) + 1, e = e.parentNode;
  }
}
function oo(s, e) {
  let t;
  for (let i = s.nextSibling; i && s != e; i = i.nextSibling) {
    let n = Y.get(s);
    if (!(n != null && n.isWidget()))
      return !1;
    n && (t || (t = [])).push(n);
  }
  if (t)
    for (let i of t) {
      let n = i.overrideDOMText;
      if (n != null && n.length)
        return !1;
    }
  return !0;
}
class lo {
  constructor(e, t) {
    this.node = e, this.offset = t, this.pos = -1;
  }
}
class rc {
  constructor(e, t, i, n) {
    this.typeOver = n, this.bounds = null, this.text = "", this.domChanged = t > -1;
    let { impreciseHead: r, impreciseAnchor: o } = e.docView, l = e.state.selection;
    if (e.state.readOnly && t > -1)
      this.newSel = null;
    else if (t > -1 && (this.bounds = oc(e.docView.tile, t, i))) {
      let a = r || o ? [] : ac(e), h = new nc(a, e);
      this.bounds.startDOM ? h.readRange(this.bounds.startDOM, !0, this.bounds.endDOM) : e.contentDOM.firstChild && h.readRange(e.contentDOM.firstChild, !1, this.bounds.endDOM), this.text = h.text, this.newSel = hc(a, this.bounds.from);
    } else {
      let a = e.observer.selectionRange, h = r && r.node == a.focusNode && r.offset == a.focusOffset || !$s(e.contentDOM, a.focusNode) ? l.main.head : e.docView.posFromDOM(a.focusNode, a.focusOffset), f = o && o.node == a.anchorNode && o.offset == a.anchorOffset || !$s(e.contentDOM, a.anchorNode) ? l.main.anchor : e.docView.posFromDOM(a.anchorNode, a.anchorOffset), c = e.viewport;
      if ((T.ios || T.chrome) && h != f && Math.min(h, f) <= l.main.from && Math.max(h, f) >= l.main.to && (c.from > 0 || c.to < e.state.doc.length)) {
        let u = Math.min(h, f), d = Math.max(h, f), p = c.from - u, g = c.to - d;
        (p == 0 || p == 1 || u == 0) && (g == 0 || g == -1 || d == e.state.doc.length) && (h = 0, f = e.state.doc.length);
      }
      if (e.inputState.composing > -1 && l.ranges.length > 1)
        this.newSel = l.replaceRange(y.range(f, h));
      else if (e.lineWrapping && f == h && !(l.main.empty && l.main.head == h) && e.inputState.lastTouchTime > Date.now() - 100) {
        let u = e.coordsAtPos(h, -1), d = 0;
        u && (d = e.inputState.lastTouchY <= u.bottom ? -1 : 1), this.newSel = y.create([y.cursor(h, d)]);
      } else
        this.newSel = y.single(f, h);
    }
  }
}
function oc(s, e, t) {
  let i = null, n = null, r = (o, l) => {
    for (let a = 0; a < o.children.length && !n; a++) {
      let h = o.children[a], f = l + h.length;
      h.dom.parentNode == o.dom && (f < e ? i = h : l > t ? n = h : (l < e || f > t) && r(h, l)), l = f + h.breakAfter;
    }
  };
  return r(s, 0), {
    from: i ? i.posAtEnd + i.breakAfter : 0,
    to: n ? n.posAtStart : s.length,
    startDOM: i ? i.dom : null,
    endDOM: n ? n.dom : null
  };
}
function da(s, e) {
  let t, { newSel: i } = e, { state: n } = s, r = n.selection.main, o = s.inputState.lastKeyTime > Date.now() - 100 ? s.inputState.lastKeyCode : -1;
  if (e.bounds) {
    let { from: l, to: a } = e.bounds, h = r.from, f = null;
    (o === 8 || T.android && e.text.length < a - l) && (h = r.to, f = "end");
    let c = n.doc.sliceString(l, a, Et), u, d;
    !r.empty && r.from >= l && r.to <= a && (e.typeOver || c != e.text) && c.slice(0, r.from - l) == e.text.slice(0, r.from - l) && c.slice(r.to - l) == e.text.slice(u = e.text.length - (c.length - (r.to - l))) ? t = {
      from: r.from,
      to: r.to,
      insert: q.of(e.text.slice(r.from - l, u).split(Et))
    } : (d = pa(c, e.text, h - l, f)) && (T.chrome && o == 13 && d.toB == d.from + 2 && e.text.slice(d.from, d.toB) == Et + Et && d.toB--, t = {
      from: l + d.from,
      to: l + d.toA,
      insert: q.of(e.text.slice(d.from, d.toB).split(Et))
    });
  } else i && (!s.hasFocus && n.facet(et) || Ns(i, r)) && (i = null);
  if (!t && !i)
    return !1;
  if ((T.mac || T.android) && t && t.from == t.to && t.from == r.head - 1 && /^\. ?$/.test(t.insert.toString()) && s.contentDOM.getAttribute("autocorrect") == "off" ? (i && t.insert.length == 2 && (i = y.single(i.main.anchor - 1, i.main.head - 1)), t = { from: t.from, to: t.to, insert: q.of([t.insert.toString().replace(".", " ")]) }) : n.doc.lineAt(r.from).to < r.to && s.docView.lineHasWidget(r.to) && s.inputState.insertingTextAt > Date.now() - 50 ? t = {
    from: r.from,
    to: r.to,
    insert: n.toText(s.inputState.insertingText)
  } : T.chrome && t && t.from == t.to && t.from == r.head && t.insert.toString() == `
 ` && s.lineWrapping && (i && (i = y.single(i.main.anchor - 1, i.main.head - 1)), t = { from: r.from, to: r.to, insert: q.of([" "]) }), t)
    return Sr(s, t, i, o);
  if (i && !Ns(i, r)) {
    let l = !1, a = "select";
    return s.inputState.lastSelectionTime > Date.now() - 50 && (s.inputState.lastSelectionOrigin == "select" && (l = !0), a = s.inputState.lastSelectionOrigin, a == "select.pointer" && (i = ua(n.facet(Ai).map((h) => h(s)), i))), s.dispatch({ selection: i, scrollIntoView: l, userEvent: a }), !0;
  } else
    return !1;
}
function Sr(s, e, t, i = -1) {
  if (T.ios && s.inputState.flushIOSKey(e))
    return !0;
  let n = s.state.selection.main;
  if (T.android && (e.to == n.to && // GBoard will sometimes remove a space it just inserted
  // after a completion when you press enter
  (e.from == n.from || e.from == n.from - 1 && s.state.sliceDoc(e.from, n.from) == " ") && e.insert.length == 1 && e.insert.lines == 2 && Lt(s.contentDOM, "Enter", 13) || (e.from == n.from - 1 && e.to == n.to && e.insert.length == 0 || i == 8 && e.insert.length < e.to - e.from && e.to > n.head) && Lt(s.contentDOM, "Backspace", 8) || e.from == n.from && e.to == n.to + 1 && e.insert.length == 0 && Lt(s.contentDOM, "Delete", 46)))
    return !0;
  let r = e.insert.toString();
  s.inputState.composing >= 0 && s.inputState.composing++;
  let o, l = () => o || (o = lc(s, e, t));
  return s.state.facet(Zl).some((a) => a(s, e.from, e.to, r, l)) || s.dispatch(l()), !0;
}
function lc(s, e, t) {
  let i, n = s.state, r = n.selection.main, o = -1;
  if (e.from == e.to && e.from < r.from || e.from > r.to) {
    let a = e.from < r.from ? -1 : 1, h = a < 0 ? r.from : r.to, f = ci(n.facet(Ai).map((c) => c(s)), h, a);
    e.from == f && (o = f);
  }
  if (o > -1)
    i = {
      changes: e,
      selection: y.cursor(e.from + e.insert.length, -1)
    };
  else if (e.from >= r.from && e.to <= r.to && e.to - e.from >= (r.to - r.from) / 3 && (!t || t.main.empty && t.main.from == e.from + e.insert.length) && s.inputState.composing < 0) {
    let a = r.from < e.from ? n.sliceDoc(r.from, e.from) : "", h = r.to > e.to ? n.sliceDoc(e.to, r.to) : "";
    i = n.replaceSelection(s.state.toText(a + e.insert.sliceString(0, void 0, s.state.lineBreak) + h));
  } else {
    let a = n.changes(e), h = t && t.main.to <= a.newLength ? t.main : void 0;
    if (n.selection.ranges.length > 1 && (s.inputState.composing >= 0 || s.inputState.compositionPendingChange) && e.to <= r.to + 10 && e.to >= r.to - 10) {
      let f = s.state.sliceDoc(e.from, e.to), c, u = t && ca(s, t.main.head);
      if (u) {
        let p = e.insert.length - (e.to - e.from);
        c = { from: u.from, to: u.to - p };
      } else
        c = s.state.doc.lineAt(r.head);
      let d = r.to - e.to;
      i = n.changeByRange((p) => {
        if (p.from == r.from && p.to == r.to)
          return { changes: a, range: h || p.map(a) };
        let g = p.to - d, m = g - f.length;
        if (s.state.sliceDoc(m, g) != f || // Unfortunately, there's no way to make multiple
        // changes in the same node work without aborting
        // composition, so cursors in the composition range are
        // ignored.
        g >= c.from && m <= c.to)
          return { range: p };
        let O = n.changes({ from: m, to: g, insert: e.insert }), P = p.to - r.to;
        return {
          changes: O,
          range: h ? y.range(Math.max(0, h.anchor + P), Math.max(0, h.head + P)) : p.map(O)
        };
      });
    } else
      i = {
        changes: a,
        selection: h && n.selection.replaceRange(h)
      };
  }
  let l = "input.type";
  return (s.composing || s.inputState.compositionPendingChange && s.inputState.compositionEndedAt > Date.now() - 50) && (s.inputState.compositionPendingChange = !1, l += ".compose", s.inputState.compositionFirstChange && (l += ".start", s.inputState.compositionFirstChange = !1)), n.update(i, { userEvent: l, scrollIntoView: !0 });
}
function pa(s, e, t, i) {
  let n = Math.min(s.length, e.length), r = 0;
  for (; r < n && s.charCodeAt(r) == e.charCodeAt(r); )
    r++;
  if (r == n && s.length == e.length)
    return null;
  let o = s.length, l = e.length;
  for (; o > 0 && l > 0 && s.charCodeAt(o - 1) == e.charCodeAt(l - 1); )
    o--, l--;
  if (i == "end") {
    let a = Math.max(0, r - Math.min(o, l));
    t -= o + a - r;
  }
  if (o < r && s.length < e.length) {
    let a = t <= r && t >= o ? r - t : 0;
    r -= a, l = r + (l - o), o = r;
  } else if (l < r) {
    let a = t <= r && t >= l ? r - t : 0;
    r -= a, o = r + (o - l), l = r;
  }
  return { from: r, toA: o, toB: l };
}
function ac(s) {
  let e = [];
  if (s.root.activeElement != s.contentDOM)
    return e;
  let { anchorNode: t, anchorOffset: i, focusNode: n, focusOffset: r } = s.observer.selectionRange;
  return t && (e.push(new lo(t, i)), (n != t || r != i) && e.push(new lo(n, r))), e;
}
function hc(s, e) {
  if (s.length == 0)
    return null;
  let t = s[0].pos, i = s.length == 2 ? s[1].pos : t;
  return t < 0 || i < 0 ? null : t == i ? y.create([y.cursor(i + e, -1)]) : y.single(t + e, i + e);
}
function Ns(s, e) {
  return e.head == s.main.head && e.anchor == s.main.anchor;
}
class fc {
  setSelectionOrigin(e) {
    this.lastSelectionOrigin = e, this.lastSelectionTime = Date.now();
  }
  constructor(e) {
    this.view = e, this.lastKeyCode = 0, this.lastKeyTime = 0, this.touchActive = !1, this.lastTouchTime = 0, this.lastTouchX = 0, this.lastTouchY = 0, this.lastFocusTime = 0, this.lastScrollTop = 0, this.lastScrollLeft = 0, this.lastWheelEvent = 0, this.pendingIOSKey = void 0, this.lastIOSMomentumScroll = 0, this.tabFocusMode = -1, this.lastSelectionOrigin = null, this.lastSelectionTime = 0, this.lastContextMenu = 0, this.scrollHandlers = [], this.handlers = /* @__PURE__ */ Object.create(null), this.composing = -1, this.compositionFirstChange = null, this.compositionEndedAt = 0, this.compositionPendingKey = !1, this.compositionPendingChange = !1, this.insertingText = "", this.insertingTextAt = 0, this.mouseSelection = null, this.draggedContent = null, this.androidSelection = -1, this.androidSelectionNeedsFlush = !1, this.handleEvent = this.handleEvent.bind(this), this.notifiedFocused = e.hasFocus, T.safari && e.contentDOM.addEventListener("input", () => null), T.gecko && Qc(e.contentDOM.ownerDocument);
  }
  handleEvent(e) {
    !Sc(this.view, e) || this.ignoreDuringComposition(e) || e.type == "keydown" && this.keydown(e) || (this.view.updateState != 0 ? Promise.resolve().then(() => this.runHandlers(e.type, e)) : this.runHandlers(e.type, e));
  }
  runHandlers(e, t) {
    let i = this.handlers[e];
    if (i) {
      for (let n of i.observers)
        n(this.view, t);
      for (let n of i.handlers) {
        if (t.defaultPrevented)
          break;
        if (n(this.view, t)) {
          t.preventDefault();
          break;
        }
      }
    }
  }
  ensureHandlers(e) {
    let t = uc(e), i = this.handlers, n = this.view.contentDOM;
    for (let r in t)
      if (r != "scroll") {
        let o = !t[r].handlers.length, l = i[r];
        l && o != !l.handlers.length && (n.removeEventListener(r, this.handleEvent), l = null), l || n.addEventListener(r, this.handleEvent, { passive: o });
      }
    for (let r in i)
      r != "scroll" && !t[r] && n.removeEventListener(r, this.handleEvent);
    this.handlers = t;
  }
  keydown(e) {
    if (this.lastKeyCode = e.keyCode, this.lastKeyTime = Date.now(), this.composing >= 0 && e.isComposing === !1 && wa(this.view), e.keyCode == 9 && this.tabFocusMode > -1 && (!this.tabFocusMode || Date.now() <= this.tabFocusMode))
      return !0;
    if (this.tabFocusMode > 0 && e.keyCode != 27 && ma.indexOf(e.keyCode) < 0 && (this.tabFocusMode = -1), T.android && T.chrome && !e.synthetic && (e.keyCode == 13 || e.keyCode == 8))
      return this.view.observer.delayAndroidKey(e.key, e.keyCode), !0;
    if (T.ios && !e.synthetic && !e.altKey && !e.metaKey && (ga.some((t) => t.keyCode == e.keyCode) && !e.ctrlKey || dc.indexOf(e.key) > -1 && e.ctrlKey)) {
      let t = { ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, shiftKey: e.shiftKey };
      t.shiftKey && T.ios && !/^(off|none)$/.test(this.view.contentDOM.autocapitalize) && cc(this.view.win) && (t.shiftKey = !1);
      let i = this.pendingIOSKey = { key: e.key, keyCode: e.keyCode, mods: t };
      return setTimeout(() => {
        this.pendingIOSKey == i && this.flushIOSKey();
      }, 50), !0;
    }
    return e.keyCode != 229 && this.view.observer.forceFlush(), !1;
  }
  flushIOSKey(e) {
    let t = this.pendingIOSKey;
    return !t || this.view.observer.pendingRecords().length || t.key == "Enter" && e && e.from < e.to && /^\S+$/.test(e.insert.toString()) ? !1 : (this.pendingIOSKey = void 0, Lt(this.view.contentDOM, t.key, t.keyCode, t.mods));
  }
  ignoreDuringComposition(e) {
    return !/^key/.test(e.type) || e.synthetic ? !1 : this.composing > 0 ? !0 : T.safari && !T.ios && this.compositionPendingKey && Date.now() - this.compositionEndedAt < 100 ? (this.compositionPendingKey = !1, !0) : !1;
  }
  startMouseSelection(e) {
    this.mouseSelection && this.mouseSelection.destroy(), this.mouseSelection = e;
  }
  update(e) {
    this.view.observer.update(e), this.mouseSelection && this.mouseSelection.update(e), this.draggedContent && e.docChanged && (this.draggedContent = this.draggedContent.map(e.changes)), e.transactions.length && (this.lastKeyCode = this.lastSelectionTime = 0);
  }
  destroy() {
    this.mouseSelection && this.mouseSelection.destroy();
  }
  selectionchange() {
    this.androidSelection > -1 && this.scheduleAndroidSelectionEnd();
  }
  startAndroidSelection() {
    this.scheduleAndroidSelectionEnd();
  }
  scheduleAndroidSelectionEnd() {
    this.view.win.clearTimeout(this.androidSelection), this.androidSelection = this.view.win.setTimeout(() => this.endAndroidSelection(), 1e3);
  }
  endAndroidSelection() {
    this.androidSelection > -1 && (this.view.win.clearTimeout(this.androidSelection), this.androidSelection = -1, this.androidSelectionNeedsFlush && (this.androidSelectionNeedsFlush = !1, this.view.docView.updateSelection(!0)));
  }
}
function cc(s) {
  return s.visualViewport ? s.visualViewport.height * s.visualViewport.scale / s.document.documentElement.clientHeight < 0.85 : !1;
}
function ao(s, e) {
  return (t, i) => {
    try {
      return e.call(s, i, t);
    } catch (n) {
      Ie(t.state, n);
    }
  };
}
function uc(s) {
  let e = /* @__PURE__ */ Object.create(null);
  function t(i) {
    return e[i] || (e[i] = { observers: [], handlers: [] });
  }
  for (let i of s) {
    let n = i.spec, r = n && n.plugin.domEventHandlers, o = n && n.plugin.domEventObservers;
    if (r)
      for (let l in r) {
        let a = r[l];
        a && t(l).handlers.push(ao(i.value, a));
      }
    if (o)
      for (let l in o) {
        let a = o[l];
        a && t(l).observers.push(ao(i.value, a));
      }
  }
  for (let i in Re)
    t(i).handlers.push(Re[i]);
  for (let i in le)
    t(i).observers.push(le[i]);
  return e;
}
const ga = [
  { key: "Backspace", keyCode: 8, inputType: "deleteContentBackward" },
  { key: "Enter", keyCode: 13, inputType: "insertParagraph" },
  { key: "Enter", keyCode: 13, inputType: "insertLineBreak" },
  { key: "Delete", keyCode: 46, inputType: "deleteContentForward" }
], dc = "dthko", ma = [16, 17, 18, 20, 91, 92, 224, 225], Wi = 6;
function qi(s) {
  return Math.max(0, s) * 0.7 + 8;
}
function pc(s, e) {
  return Math.max(Math.abs(s.clientX - e.clientX), Math.abs(s.clientY - e.clientY));
}
class gc {
  constructor(e, t, i, n) {
    this.view = e, this.startEvent = t, this.style = i, this.mustSelect = n, this.scrollSpeed = { x: 0, y: 0 }, this.scrolling = -1, this.lastEvent = t, this.scrollParents = Bl(e.contentDOM), this.atoms = e.state.facet(Ai).map((o) => o(e));
    let r = e.contentDOM.ownerDocument;
    r.addEventListener("mousemove", this.move = this.move.bind(this)), r.addEventListener("mouseup", this.up = this.up.bind(this)), this.extend = t.shiftKey, this.multiple = e.state.facet(z.allowMultipleSelections) && mc(e, t), this.dragging = yc(e, t) && Sa(t) == 1 ? null : !1;
  }
  start(e) {
    this.dragging === !1 && this.select(e);
  }
  move(e) {
    if (e.buttons == 0)
      return this.destroy();
    if (this.dragging || this.dragging == null && pc(this.startEvent, e) < 10)
      return;
    this.select(this.lastEvent = e);
    let t = 0, i = 0, n = 0, r = 0, o = this.view.win.innerWidth, l = this.view.win.innerHeight;
    this.scrollParents.x && ({ left: n, right: o } = this.scrollParents.x.getBoundingClientRect()), this.scrollParents.y && ({ top: r, bottom: l } = this.scrollParents.y.getBoundingClientRect());
    let a = Dl({ left: n, right: o, top: r, bottom: l }, ha(this.view));
    e.clientX <= a.left + Wi ? t = -qi(a.left - e.clientX) : e.clientX >= a.right - Wi && (t = qi(e.clientX - a.right)), e.clientY <= a.top + Wi ? i = -qi(a.top - e.clientY) : e.clientY >= a.bottom - Wi && (i = qi(e.clientY - a.bottom)), this.setScrollSpeed(t, i);
  }
  up(e) {
    this.dragging == null && this.select(this.lastEvent), this.dragging || e.preventDefault(), this.destroy();
  }
  destroy() {
    this.setScrollSpeed(0, 0);
    let e = this.view.contentDOM.ownerDocument;
    e.removeEventListener("mousemove", this.move), e.removeEventListener("mouseup", this.up), this.view.inputState.mouseSelection = this.view.inputState.draggedContent = null;
  }
  setScrollSpeed(e, t) {
    this.scrollSpeed = { x: e, y: t }, e || t ? this.scrolling < 0 && (this.scrolling = setInterval(() => this.scroll(), 50)) : this.scrolling > -1 && (clearInterval(this.scrolling), this.scrolling = -1);
  }
  scroll() {
    let { x: e, y: t } = this.scrollSpeed;
    e && this.scrollParents.x && (this.scrollParents.x.scrollLeft += e, e = 0), t && this.scrollParents.y && (this.scrollParents.y.scrollTop += t, t = 0), (e || t) && this.view.win.scrollBy(e, t), this.dragging === !1 && this.select(this.lastEvent);
  }
  select(e) {
    let { view: t } = this, i = ua(this.atoms, this.style.get(e, this.extend, this.multiple));
    (this.mustSelect || !i.eq(t.state.selection, this.dragging === !1)) && this.view.dispatch({
      selection: i,
      userEvent: "select.pointer"
    }), this.mustSelect = !1;
  }
  update(e) {
    e.transactions.some((t) => t.isUserEvent("input.type")) ? this.destroy() : this.style.update(e) && setTimeout(() => this.select(this.lastEvent), 20);
  }
}
function mc(s, e) {
  let t = s.state.facet(Gl);
  return t.length ? t[0](e) : T.mac ? e.metaKey : e.ctrlKey;
}
function Oc(s, e) {
  let t = s.state.facet(Hl);
  return t.length ? t[0](e) : T.mac ? !e.altKey : !e.ctrlKey;
}
function yc(s, e) {
  let { main: t } = s.state.selection;
  if (t.empty)
    return !1;
  let i = Oi(s.root);
  if (!i || i.rangeCount == 0)
    return !0;
  let n = i.getRangeAt(0).getClientRects();
  for (let r = 0; r < n.length; r++) {
    let o = n[r];
    if (o.left <= e.clientX && o.right >= e.clientX && o.top <= e.clientY && o.bottom >= e.clientY)
      return !0;
  }
  return !1;
}
function Sc(s, e) {
  if (!e.bubbles)
    return !0;
  if (e.defaultPrevented)
    return !1;
  for (let t = e.target, i; t != s.contentDOM; t = t.parentNode)
    if (!t || t.nodeType == 11 || (i = Y.get(t)) && i.isWidget() && !i.isHidden && i.widget.ignoreEvent(e))
      return !1;
  return !0;
}
const Re = /* @__PURE__ */ Object.create(null), le = /* @__PURE__ */ Object.create(null), Oa = T.ie && T.ie_version < 15 || T.ios && T.webkit_version < 604;
function xc(s) {
  let e = s.dom.parentNode;
  if (!e)
    return;
  let t = e.appendChild(document.createElement("textarea"));
  t.style.cssText = "position: fixed; left: -10000px; top: 10px", t.focus(), setTimeout(() => {
    s.focus(), t.remove(), ya(s, t.value);
  }, 50);
}
function Dn(s, e, t) {
  for (let i of s.facet(e))
    t = i(t, s);
  return t;
}
function ya(s, e) {
  e = Dn(s.state, gr, e);
  let { state: t } = s, i, n = 1, r = t.toText(e), o = r.lines == t.selection.ranges.length;
  if (Xs != null && t.selection.ranges.every((a) => a.empty) && Xs == r.toString()) {
    let a = -1;
    i = t.changeByRange((h) => {
      let f = t.doc.lineAt(h.from);
      if (f.from == a)
        return { range: h };
      a = f.from;
      let c = t.toText((o ? r.line(n++).text : e) + t.lineBreak);
      return {
        changes: { from: f.from, insert: c },
        range: y.cursor(h.from + c.length, -1)
      };
    });
  } else o ? i = t.changeByRange((a) => {
    let h = r.line(n++);
    return {
      changes: { from: a.from, to: a.to, insert: h.text },
      range: y.cursor(a.from + h.length, -1)
    };
  }) : i = t.replaceSelection(r);
  s.dispatch(i, {
    userEvent: "input.paste",
    scrollIntoView: !0
  });
}
le.scroll = (s) => {
  let e = s.inputState;
  e.lastScrollTop = s.scrollDOM.scrollTop, e.lastScrollLeft = s.scrollDOM.scrollLeft, T.ios && !e.touchActive && (e.lastIOSMomentumScroll = Date.now());
};
le.wheel = le.mousewheel = (s) => {
  s.inputState.lastWheelEvent = Date.now();
};
Re.keydown = (s, e) => (s.inputState.setSelectionOrigin("select"), e.keyCode == 27 && s.inputState.tabFocusMode != 0 && (s.inputState.tabFocusMode = Date.now() + 2e3), !1);
le.touchstart = (s, e) => {
  let t = s.inputState, i = e.targetTouches[0];
  t.touchActive = !0, t.lastTouchTime = Date.now(), i && (t.lastTouchX = i.clientX, t.lastTouchY = i.clientY), t.setSelectionOrigin("select.pointer");
};
le.touchmove = (s) => {
  s.inputState.setSelectionOrigin("select.pointer");
};
le.touchend = le.touchcancel = (s, e) => {
  s.inputState.touchActive = !1, T.chrome && T.android && e.type == "touchcancel" && s.inputState.startAndroidSelection();
};
Re.mousedown = (s, e) => {
  if (s.observer.flush(), s.inputState.lastTouchTime > Date.now() - 2e3)
    return !1;
  let t = null;
  for (let i of s.state.facet(jl))
    if (t = i(s, e), t)
      break;
  if (!t && e.button == 0 && (t = kc(s, e)), t) {
    let i = !s.hasFocus;
    s.inputState.startMouseSelection(new gc(s, e, t, i)), i && s.observer.ignore(() => {
      zl(s.contentDOM);
      let r = s.root.activeElement;
      r && !r.contains(s.contentDOM) && r.blur();
    });
    let n = s.inputState.mouseSelection;
    if (n)
      return n.start(e), n.dragging === !1;
  } else
    s.inputState.setSelectionOrigin("select.pointer");
  return !1;
};
function ho(s, e, t, i) {
  if (i == 1)
    return y.cursor(e, t);
  if (i == 2)
    return Zf(s.state, e, t);
  {
    let n = s.docView.lineAt(e, t), r = s.state.doc.lineAt(n ? n.posAtEnd : e), o = n ? n.posAtStart : r.from, l = n ? n.posAtEnd : r.to;
    return l < s.state.doc.length && l == r.to && l++, y.undirectionalRange(o, l);
  }
}
const bc = T.ie && T.ie_version <= 11;
let fo = null, co = 0, uo = 0;
function Sa(s) {
  if (!bc)
    return s.detail;
  let e = fo, t = uo;
  return fo = s, uo = Date.now(), co = !e || t > Date.now() - 400 && Math.abs(e.clientX - s.clientX) < 2 && Math.abs(e.clientY - s.clientY) < 2 ? (co + 1) % 3 : 1;
}
function kc(s, e) {
  let t = s.posAndSideAtCoords({ x: e.clientX, y: e.clientY }, !1), i = Sa(e), n = s.state.selection;
  return {
    update(r) {
      r.docChanged && (t.pos = r.changes.mapPos(t.pos), n = n.map(r.changes));
    },
    get(r, o, l) {
      let a = s.posAndSideAtCoords({ x: r.clientX, y: r.clientY }, !1), h, f = ho(s, a.pos, a.assoc, i);
      if (t.pos != a.pos && !o) {
        let c = ho(s, t.pos, t.assoc, i), u = Math.min(c.from, f.from), d = Math.max(c.to, f.to);
        f = u < f.from ? y.range(u, d, f.assoc) : y.range(d, u, f.assoc);
      }
      return o ? n.replaceRange(n.main.extend(f.from, f.to, f.assoc)) : l && i == 1 && n.ranges.length > 1 && (h = wc(n, a.pos)) ? h : l ? n.addRange(f) : y.create([f]);
    }
  };
}
function wc(s, e) {
  for (let t = 0; t < s.ranges.length; t++) {
    let { from: i, to: n } = s.ranges[t];
    if (i <= e && n >= e)
      return y.create(s.ranges.slice(0, t).concat(s.ranges.slice(t + 1)), s.mainIndex == t ? 0 : s.mainIndex - (s.mainIndex > t ? 1 : 0));
  }
  return null;
}
Re.dragstart = (s, e) => {
  let { selection: { main: t } } = s.state;
  if (e.target.draggable) {
    let n = s.docView.tile.nearest(e.target);
    if (n && n.isWidget()) {
      let r = n.posAtStart, o = r + n.length;
      (r >= t.to || o <= t.from) && (t = y.undirectionalRange(r, o));
    }
  }
  let { inputState: i } = s;
  return i.mouseSelection && (i.mouseSelection.dragging = !0), i.draggedContent = t, e.dataTransfer && (e.dataTransfer.setData("Text", Dn(s.state, mr, s.state.sliceDoc(t.from, t.to))), e.dataTransfer.effectAllowed = "copyMove"), !1;
};
Re.dragend = (s) => (s.inputState.draggedContent = null, !1);
function po(s, e, t, i) {
  if (t = Dn(s.state, gr, t), !t)
    return;
  let n = s.posAtCoords({ x: e.clientX, y: e.clientY }, !1), { draggedContent: r } = s.inputState, o = i && r && Oc(s, e) ? { from: r.from, to: r.to } : null, l = { from: n, insert: t }, a = s.state.changes(o ? [o, l] : l);
  s.focus(), s.dispatch({
    changes: a,
    selection: { anchor: a.mapPos(n, -1), head: a.mapPos(n, 1) },
    userEvent: o ? "move.drop" : "input.drop"
  }), s.inputState.draggedContent = null;
}
Re.drop = (s, e) => {
  if (!e.dataTransfer)
    return !1;
  if (s.state.readOnly)
    return !0;
  let t = e.dataTransfer.files;
  if (t && t.length) {
    let i = Array(t.length), n = 0, r = () => {
      ++n == t.length && po(s, e, i.filter((o) => o != null).join(s.state.lineBreak), !1);
    };
    for (let o = 0; o < t.length; o++) {
      let l = new FileReader();
      l.onerror = r, l.onload = () => {
        /[\x00-\x08\x0e-\x1f]{2}/.test(l.result) || (i[o] = l.result), r();
      }, l.readAsText(t[o]);
    }
    return !0;
  } else {
    let i = e.dataTransfer.getData("Text");
    if (i)
      return po(s, e, i, !0), !0;
  }
  return !1;
};
Re.paste = (s, e) => {
  if (s.state.readOnly)
    return !0;
  s.observer.flush();
  let t = Oa ? null : e.clipboardData;
  return t ? (ya(s, t.getData("text/plain") || t.getData("text/uri-list")), !0) : (xc(s), !1);
};
function vc(s, e) {
  let t = s.dom.parentNode;
  if (!t)
    return;
  let i = t.appendChild(document.createElement("textarea"));
  i.style.cssText = "position: fixed; left: -10000px; top: 10px", i.value = e, i.focus(), i.selectionEnd = e.length, i.selectionStart = 0, setTimeout(() => {
    i.remove(), s.focus();
  }, 50);
}
function Tc(s) {
  let e = [], t = [], i = !1;
  for (let n of s.selection.ranges)
    n.empty || (e.push(s.sliceDoc(n.from, n.to)), t.push(n));
  if (!e.length) {
    let n = -1;
    for (let { from: r } of s.selection.ranges) {
      let o = s.doc.lineAt(r);
      o.number > n && (e.push(o.text), t.push({ from: o.from, to: Math.min(s.doc.length, o.to + 1) })), n = o.number;
    }
    i = !0;
  }
  return { text: Dn(s, mr, e.join(s.lineBreak)), ranges: t, linewise: i };
}
let Xs = null;
Re.copy = Re.cut = (s, e) => {
  if (!hi(s.contentDOM, s.observer.selectionRange))
    return !1;
  let { text: t, ranges: i, linewise: n } = Tc(s.state);
  if (!t && !n)
    return !1;
  Xs = n ? t : null, e.type == "cut" && !s.state.readOnly && s.dispatch({
    changes: i,
    scrollIntoView: !0,
    userEvent: "delete.cut"
  });
  let r = Oa ? null : e.clipboardData;
  return r ? (r.clearData(), r.setData("text/plain", t), !0) : (vc(s, t), !1);
};
const xa = /* @__PURE__ */ st.define();
function ba(s, e) {
  let t = [];
  for (let i of s.facet(Kl)) {
    let n = i(s, e);
    n && t.push(n);
  }
  return t.length ? s.update({ effects: t, annotations: xa.of(!0) }) : null;
}
function ka(s) {
  setTimeout(() => {
    let e = s.hasFocus;
    if (e != s.inputState.notifiedFocused) {
      let t = ba(s.state, e);
      t ? s.dispatch(t) : s.update([]);
    }
  }, 10);
}
le.focus = (s) => {
  s.inputState.lastFocusTime = Date.now(), !s.scrollDOM.scrollTop && (s.inputState.lastScrollTop || s.inputState.lastScrollLeft) && (s.scrollDOM.scrollTop = s.inputState.lastScrollTop, s.scrollDOM.scrollLeft = s.inputState.lastScrollLeft), ka(s);
};
le.blur = (s) => {
  s.observer.clearSelectionRange(), ka(s);
};
le.compositionstart = le.compositionupdate = (s, e) => {
  if (!s.observer.editContext && (s.inputState.compositionFirstChange == null && (s.inputState.compositionFirstChange = !0), s.inputState.composing < 0)) {
    let { main: t } = s.state.selection;
    !t.empty && s.lineBlockAt(t.from).from != s.lineBlockAt(t.to).from && !s.state.readOnly && s.dispatch({
      changes: s.state.selection.ranges.filter((i) => !i.empty).map((i) => ({ from: i.from, to: i.to })),
      userEvent: "input"
    }), s.inputState.composing = 0;
  }
};
const wa = le.compositionend = (s) => {
  s.observer.editContext || (s.inputState.composing = -1, s.inputState.compositionEndedAt = Date.now(), s.inputState.compositionPendingKey = !0, s.inputState.compositionPendingChange = s.observer.pendingRecords().length > 0, s.inputState.compositionFirstChange = null, T.chrome && T.android ? s.observer.flushSoon() : s.inputState.compositionPendingChange ? Promise.resolve().then(() => s.observer.flush()) : setTimeout(() => {
    s.inputState.composing < 0 && s.docView.hasComposition && s.update([]);
  }, 50));
};
le.contextmenu = (s) => {
  s.inputState.endAndroidSelection(), s.inputState.lastContextMenu = Date.now();
};
Re.beforeinput = (s, e) => {
  var t, i;
  if (s.inputState.composing >= 0 && e.isComposing === !1 && wa(s), (e.inputType == "insertText" || e.inputType == "insertCompositionText") && (s.inputState.insertingText = e.data, s.inputState.insertingTextAt = Date.now()), e.inputType == "insertReplacementText" && s.observer.editContext) {
    let r = (t = e.dataTransfer) === null || t === void 0 ? void 0 : t.getData("text/plain"), o = e.getTargetRanges();
    if (r && o.length) {
      let l = o[0], a = s.posAtDOM(l.startContainer, l.startOffset), h = s.posAtDOM(l.endContainer, l.endOffset);
      return Sr(s, { from: a, to: h, insert: s.state.toText(r) }, null), !0;
    }
  }
  let n;
  if (T.chrome && T.android && (n = ga.find((r) => r.inputType == e.inputType)) && (s.observer.delayAndroidKey(n.key, n.keyCode), n.key == "Backspace" || n.key == "Delete")) {
    let r = ((i = window.visualViewport) === null || i === void 0 ? void 0 : i.height) || 0;
    setTimeout(() => {
      var o;
      (((o = window.visualViewport) === null || o === void 0 ? void 0 : o.height) || 0) > r + 10 && s.hasFocus && (s.contentDOM.blur(), s.focus());
    }, 100);
  }
  return T.ios && e.inputType == "deleteContentForward" && s.observer.flushSoon(), T.safari && e.inputType == "insertText" && s.inputState.composing >= 0 && setTimeout(() => le.compositionend(s, e), 20), !1;
};
const go = /* @__PURE__ */ new Set();
function Qc(s) {
  go.has(s) || (go.add(s), s.addEventListener("copy", () => {
  }), s.addEventListener("cut", () => {
  }));
}
const mo = ["pre-wrap", "normal", "pre-line", "break-spaces"];
let Gt = !1;
function Oo() {
  Gt = !1;
}
class Pc {
  constructor(e) {
    this.lineWrapping = e, this.doc = q.empty, this.heightSamples = {}, this.lineHeight = 14, this.charWidth = 7, this.textHeight = 14, this.lineLength = 30;
  }
  heightForGap(e, t) {
    let i = this.doc.lineAt(t).number - this.doc.lineAt(e).number + 1;
    return this.lineWrapping && (i += Math.max(0, Math.ceil((t - e - i * this.lineLength * 0.5) / this.lineLength))), this.lineHeight * i;
  }
  heightForLine(e) {
    return this.lineWrapping ? (1 + Math.max(0, Math.ceil((e - this.lineLength) / Math.max(1, this.lineLength - 5)))) * this.lineHeight : this.lineHeight;
  }
  setDoc(e) {
    return this.doc = e, this;
  }
  mustRefreshForWrapping(e) {
    return mo.indexOf(e) > -1 != this.lineWrapping;
  }
  mustRefreshForHeights(e) {
    let t = !1;
    for (let i = 0; i < e.length; i++) {
      let n = e[i];
      n < 0 ? i++ : this.heightSamples[Math.floor(n * 10)] || (t = !0, this.heightSamples[Math.floor(n * 10)] = !0);
    }
    return t;
  }
  refresh(e, t, i, n, r, o) {
    let l = mo.indexOf(e) > -1, a = Math.abs(t - this.lineHeight) > 0.3 || this.lineWrapping != l;
    if (this.lineWrapping = l, this.lineHeight = t, this.charWidth = i, this.textHeight = n, this.lineLength = r, a) {
      this.heightSamples = {};
      for (let h = 0; h < o.length; h++) {
        let f = o[h];
        f < 0 ? h++ : this.heightSamples[Math.floor(f * 10)] = !0;
      }
    }
    return a;
  }
}
class Ac {
  constructor(e, t, i) {
    this.from = e, this.heights = t, this.gaps = i, this.index = 0;
  }
  get more() {
    return this.index < this.heights.length;
  }
  hasGap(e, t) {
    if (this.gaps) {
      for (let i of this.gaps)
        if (i.from < t && i.to > e)
          return !0;
    }
    return !1;
  }
}
class Qe {
  /**
  @internal
  */
  constructor(e, t, i, n, r) {
    this.from = e, this.length = t, this.top = i, this.height = n, this._content = r;
  }
  /**
  The type of element this is. When querying lines, this may be
  an array of all the blocks that make up the line.
  */
  get type() {
    return typeof this._content == "number" ? se.Text : Array.isArray(this._content) ? this._content : this._content.type;
  }
  /**
  The end of the element as a document position.
  */
  get to() {
    return this.from + this.length;
  }
  /**
  The bottom position of the element.
  */
  get bottom() {
    return this.top + this.height;
  }
  /**
  If this is a widget block, this will return the widget
  associated with it.
  */
  get widget() {
    return this._content instanceof Qt ? this._content.widget : null;
  }
  /**
  If this is a textblock, this holds the number of line breaks
  that appear in widgets inside the block.
  */
  get widgetLineBreaks() {
    return typeof this._content == "number" ? this._content : 0;
  }
  /**
  @internal
  */
  join(e) {
    let t = (Array.isArray(this._content) ? this._content : [this]).concat(Array.isArray(e._content) ? e._content : [e]);
    return new Qe(this.from, this.length + e.length, this.top, this.height + e.height, t);
  }
}
var _ = /* @__PURE__ */ (function(s) {
  return s[s.ByPos = 0] = "ByPos", s[s.ByHeight = 1] = "ByHeight", s[s.ByPosNoHeight = 2] = "ByPosNoHeight", s;
})(_ || (_ = {}));
const Ji = 1e-3;
class ue {
  constructor(e, t, i = 2) {
    this.length = e, this.height = t, this.flags = i;
  }
  get outdated() {
    return (this.flags & 2) > 0;
  }
  set outdated(e) {
    this.flags = (e ? 2 : 0) | this.flags & -3;
  }
  setHeight(e) {
    this.height != e && (Math.abs(this.height - e) > Ji && (Gt = !0), this.height = e);
  }
  // Base case is to replace a leaf node, which simply builds a tree
  // from the new nodes and returns that (HeightMapBranch and
  // HeightMapGap override this to actually use from/to)
  replace(e, t, i) {
    return ue.of(i);
  }
  // Again, these are base cases, and are overridden for branch and gap nodes.
  decomposeLeft(e, t) {
    t.push(this);
  }
  decomposeRight(e, t) {
    t.push(this);
  }
  applyChanges(e, t, i, n) {
    let r = this, o = i.doc;
    for (let l = n.length - 1; l >= 0; l--) {
      let { fromA: a, toA: h, fromB: f, toB: c } = n[l], u = r.lineAt(a, _.ByPosNoHeight, i.setDoc(t), 0, 0), d = u.to >= h ? u : r.lineAt(h, _.ByPosNoHeight, i, 0, 0);
      for (c += d.to - h, h = d.to; l > 0 && u.from <= n[l - 1].toA; )
        a = n[l - 1].fromA, f = n[l - 1].fromB, l--, a < u.from && (u = r.lineAt(a, _.ByPosNoHeight, i, 0, 0));
      f += u.from - a, a = u.from;
      let p = xr.build(i.setDoc(o), e, f, c);
      r = gn(r, r.replace(a, h, p));
    }
    return r.updateHeight(i, 0);
  }
  static empty() {
    return new xe(0, 0, 0);
  }
  // nodes uses null values to indicate the position of line breaks.
  // There are never line breaks at the start or end of the array, or
  // two line breaks next to each other, and the array isn't allowed
  // to be empty (same restrictions as return value from the builder).
  static of(e) {
    if (e.length == 1)
      return e[0];
    let t = 0, i = e.length, n = 0, r = 0;
    for (; ; )
      if (t == i)
        if (n > r * 2) {
          let l = e[t - 1];
          l.break ? e.splice(--t, 1, l.left, null, l.right) : e.splice(--t, 1, l.left, l.right), i += 1 + l.break, n -= l.size;
        } else if (r > n * 2) {
          let l = e[i];
          l.break ? e.splice(i, 1, l.left, null, l.right) : e.splice(i, 1, l.left, l.right), i += 2 + l.break, r -= l.size;
        } else
          break;
      else if (n < r) {
        let l = e[t++];
        l && (n += l.size);
      } else {
        let l = e[--i];
        l && (r += l.size);
      }
    let o = !1;
    return e[t - 1] == null ? (o = !0, t--) : e[t] == null && (o = !0, i++), new Rc(ue.of(e.slice(0, t)), o, ue.of(e.slice(i)));
  }
}
function gn(s, e) {
  return s == e ? s : (s.constructor != e.constructor && (Gt = !0), e);
}
ue.prototype.size = 1;
const Cc = /* @__PURE__ */ I.replace({});
class va extends ue {
  constructor(e, t, i) {
    super(e, t), this.deco = i, this.spaceAbove = 0;
  }
  mainBlock(e, t) {
    return new Qe(t, this.length, e + this.spaceAbove, this.height - this.spaceAbove, this.deco || 0);
  }
  blockAt(e, t, i, n) {
    return this.spaceAbove && e < i + this.spaceAbove ? new Qe(n, 0, i, this.spaceAbove, Cc) : this.mainBlock(i, n);
  }
  lineAt(e, t, i, n, r) {
    let o = this.mainBlock(n, r);
    return this.spaceAbove ? this.blockAt(0, i, n, r).join(o) : o;
  }
  forEachLine(e, t, i, n, r, o) {
    e <= r + this.length && t >= r && o(this.lineAt(0, _.ByPos, i, n, r));
  }
  setMeasuredHeight(e) {
    let t = e.heights[e.index++];
    t < 0 ? (this.spaceAbove = -t, t = e.heights[e.index++]) : this.spaceAbove = 0, this.setHeight(t);
  }
  updateHeight(e, t = 0, i = !1, n) {
    return n && n.from <= t && n.more && this.setMeasuredHeight(n), this.outdated = !1, this;
  }
  toString() {
    return `block(${this.length})`;
  }
}
class xe extends va {
  constructor(e, t, i) {
    super(e, t, null), this.collapsed = 0, this.widgetHeight = 0, this.breaks = 0, this.spaceAbove = i;
  }
  mainBlock(e, t) {
    return new Qe(t, this.length, e + this.spaceAbove, this.height - this.spaceAbove, this.breaks);
  }
  replace(e, t, i) {
    let n = i[0];
    return i.length == 1 && (n instanceof xe || n instanceof ie && n.flags & 4) && Math.abs(this.length - n.length) < 10 ? (n instanceof ie ? n = new xe(n.length, this.height, this.spaceAbove) : n.height = this.height, this.outdated || (n.outdated = !1), n) : ue.of(i);
  }
  updateHeight(e, t = 0, i = !1, n) {
    let r = i || this.outdated;
    return n && n.from <= t && n.more && (this.setMeasuredHeight(n), n.hasGap(t, t + this.length) && (r = !0)), r && (this.spaceAbove = 0, this.setHeight(Math.max(this.widgetHeight, e.heightForLine(this.length - this.collapsed)) + this.breaks * e.lineHeight)), this.outdated = !1, this;
  }
  toString() {
    return `line(${this.length}${this.collapsed ? -this.collapsed : ""}${this.widgetHeight ? ":" + this.widgetHeight : ""})`;
  }
}
class ie extends ue {
  constructor(e) {
    super(e, 0);
  }
  heightMetrics(e, t) {
    let i = e.doc.lineAt(t).number, n = e.doc.lineAt(t + this.length).number, r = n - i + 1, o, l = 0;
    if (e.lineWrapping) {
      let a = Math.min(this.height, e.lineHeight * r);
      o = a / r, this.length > r + 1 && (l = (this.height - a) / (this.length - r - 1));
    } else
      o = this.height / r;
    return { firstLine: i, lastLine: n, perLine: o, perChar: l };
  }
  blockAt(e, t, i, n) {
    let { firstLine: r, lastLine: o, perLine: l, perChar: a } = this.heightMetrics(t, n);
    if (t.lineWrapping) {
      let h = n + (e < t.lineHeight ? 0 : Math.round(Math.max(0, Math.min(1, (e - i) / this.height)) * this.length)), f = t.doc.lineAt(h), c = l + f.length * a, u = Math.max(i, e - c / 2);
      return new Qe(f.from, f.length, u, c, 0);
    } else {
      let h = Math.max(0, Math.min(o - r, Math.floor((e - i) / l))), { from: f, length: c } = t.doc.line(r + h);
      return new Qe(f, c, i + l * h, l, 0);
    }
  }
  lineAt(e, t, i, n, r) {
    if (t == _.ByHeight)
      return this.blockAt(e, i, n, r);
    if (t == _.ByPosNoHeight) {
      let { from: d, to: p } = i.doc.lineAt(e);
      return new Qe(d, p - d, 0, 0, 0);
    }
    let { firstLine: o, perLine: l, perChar: a } = this.heightMetrics(i, r), h = i.doc.lineAt(e), f = l + h.length * a, c = h.number - o, u = n + l * c + a * (h.from - r - c);
    return new Qe(h.from, h.length, Math.max(n, Math.min(u, n + this.height - f)), f, 0);
  }
  forEachLine(e, t, i, n, r, o) {
    e = Math.max(e, r), t = Math.min(t, r + this.length);
    let { firstLine: l, perLine: a, perChar: h } = this.heightMetrics(i, r);
    for (let f = e, c = n; f <= t; ) {
      let u = i.doc.lineAt(f);
      if (f == e) {
        let p = u.number - l;
        c += a * p + h * (e - r - p);
      }
      let d = a + h * u.length;
      o(new Qe(u.from, u.length, c, d, 0)), c += d, f = u.to + 1;
    }
  }
  replace(e, t, i) {
    let n = this.length - t;
    if (n > 0) {
      let r = i[i.length - 1];
      r instanceof ie ? i[i.length - 1] = new ie(r.length + n) : i.push(null, new ie(n - 1));
    }
    if (e > 0) {
      let r = i[0];
      r instanceof ie ? i[0] = new ie(e + r.length) : i.unshift(new ie(e - 1), null);
    }
    return ue.of(i);
  }
  decomposeLeft(e, t) {
    t.push(new ie(e - 1), null);
  }
  decomposeRight(e, t) {
    t.push(null, new ie(this.length - e - 1));
  }
  updateHeight(e, t = 0, i = !1, n) {
    let r = t + this.length;
    if (n && n.from <= t + this.length && n.more) {
      let o = [], l = Math.max(t, n.from), a = -1;
      for (n.from > t && o.push(new ie(n.from - t - 1).updateHeight(e, t)); l <= r && n.more; ) {
        let f = e.doc.lineAt(l).length;
        o.length && o.push(null);
        let c = n.heights[n.index++], u = 0;
        c < 0 && (u = -c, c = n.heights[n.index++]), a == -1 ? a = c : Math.abs(c - a) >= Ji && (a = -2);
        let d = new xe(f, c, u);
        d.outdated = !1, o.push(d), l += f + 1;
      }
      l <= r && o.push(null, new ie(r - l).updateHeight(e, l));
      let h = ue.of(o);
      return (a < 0 || Math.abs(h.height - this.height) >= Ji || Math.abs(a - this.heightMetrics(e, t).perLine) >= Ji) && (Gt = !0), gn(this, h);
    } else (i || this.outdated) && (this.setHeight(e.heightForGap(t, t + this.length)), this.outdated = !1);
    return this;
  }
  toString() {
    return `gap(${this.length})`;
  }
}
class Rc extends ue {
  constructor(e, t, i) {
    super(e.length + (t ? 1 : 0) + i.length, e.height + i.height, (t ? 1 : 0) | (e.outdated || i.outdated ? 2 : 0)), this.left = e, this.right = i, this.size = e.size + i.size;
  }
  // Returns 1 if there is a line break between this.left and
  // this.right, 0 otherwise.
  get break() {
    return this.flags & 1;
  }
  blockAt(e, t, i, n) {
    let r = i + this.left.height;
    return e < r ? this.left.blockAt(e, t, i, n) : this.right.blockAt(e, t, r, n + this.left.length + this.break);
  }
  lineAt(e, t, i, n, r) {
    let o = n + this.left.height, l = r + this.left.length + this.break, a = t == _.ByHeight ? e < o : e < l, h = a ? this.left.lineAt(e, t, i, n, r) : this.right.lineAt(e, t, i, o, l);
    if (this.break || (a ? h.to < l : h.from > l))
      return h;
    let f = t == _.ByPosNoHeight ? _.ByPosNoHeight : _.ByPos;
    return a ? h.join(this.right.lineAt(l, f, i, o, l)) : this.left.lineAt(l, f, i, n, r).join(h);
  }
  forEachLine(e, t, i, n, r, o) {
    let l = n + this.left.height, a = r + this.left.length + this.break;
    if (this.break)
      e < a && this.left.forEachLine(e, t, i, n, r, o), t >= a && this.right.forEachLine(e, t, i, l, a, o);
    else {
      let h = this.lineAt(a, _.ByPos, i, n, r);
      e < h.from && this.left.forEachLine(e, Math.min(t, h.from - 1), i, n, r, o), h.to >= e && h.from <= t && o(h), t > h.to && this.right.forEachLine(Math.max(e, h.to + 1), t, i, l, a, o);
    }
  }
  replace(e, t, i) {
    let n = this.left.length + this.break;
    if (t < n)
      return this.balanced(this.left.replace(e, t, i), this.right);
    if (e > this.left.length)
      return this.balanced(this.left, this.right.replace(e - n, t - n, i));
    let r = [];
    e > 0 && this.decomposeLeft(e, r);
    let o = r.length;
    for (let l of i)
      r.push(l);
    if (e > 0 && yo(r, o - 1), t < this.length) {
      let l = r.length;
      this.decomposeRight(t, r), yo(r, l);
    }
    return ue.of(r);
  }
  decomposeLeft(e, t) {
    let i = this.left.length;
    if (e <= i)
      return this.left.decomposeLeft(e, t);
    t.push(this.left), this.break && (i++, e >= i && t.push(null)), e > i && this.right.decomposeLeft(e - i, t);
  }
  decomposeRight(e, t) {
    let i = this.left.length, n = i + this.break;
    if (e >= n)
      return this.right.decomposeRight(e - n, t);
    e < i && this.left.decomposeRight(e, t), this.break && e < n && t.push(null), t.push(this.right);
  }
  balanced(e, t) {
    return e.size > 2 * t.size || t.size > 2 * e.size ? ue.of(this.break ? [e, null, t] : [e, t]) : (this.left = gn(this.left, e), this.right = gn(this.right, t), this.setHeight(e.height + t.height), this.outdated = e.outdated || t.outdated, this.size = e.size + t.size, this.length = e.length + this.break + t.length, this);
  }
  updateHeight(e, t = 0, i = !1, n) {
    let { left: r, right: o } = this, l = t + r.length + this.break, a = null;
    return n && n.from <= t + r.length && n.more ? a = r = r.updateHeight(e, t, i, n) : r.updateHeight(e, t, i), n && n.from <= l + o.length && n.more ? a = o = o.updateHeight(e, l, i, n) : o.updateHeight(e, l, i), a ? this.balanced(r, o) : (this.height = this.left.height + this.right.height, this.outdated = !1, this);
  }
  toString() {
    return this.left + (this.break ? " " : "-") + this.right;
  }
}
function yo(s, e) {
  let t, i;
  s[e] == null && (t = s[e - 1]) instanceof ie && (i = s[e + 1]) instanceof ie && s.splice(e - 1, 3, new ie(t.length + 1 + i.length));
}
const Mc = 5;
class xr {
  constructor(e, t) {
    this.pos = e, this.oracle = t, this.nodes = [], this.lineStart = -1, this.lineEnd = -1, this.covering = null, this.writtenTo = e;
  }
  get isCovered() {
    return this.covering && this.nodes[this.nodes.length - 1] == this.covering;
  }
  span(e, t) {
    if (this.lineStart > -1) {
      let i = Math.min(t, this.lineEnd), n = this.nodes[this.nodes.length - 1];
      n instanceof xe ? n.length += i - this.pos : (i > this.pos || !this.isCovered) && this.nodes.push(new xe(i - this.pos, -1, 0)), this.writtenTo = i, t > i && (this.nodes.push(null), this.writtenTo++, this.lineStart = -1);
    }
    this.pos = t;
  }
  point(e, t, i) {
    if (e < t || i.heightRelevant) {
      let n = i.widget ? i.widget.estimatedHeight : 0, r = i.widget ? i.widget.lineBreaks : 0;
      n < 0 && (n = this.oracle.lineHeight);
      let o = t - e;
      i.block ? this.addBlock(new va(o, n, i)) : (o || r || n >= Mc) && this.addLineDeco(n, r, o);
    } else t > e && this.span(e, t);
    this.lineEnd > -1 && this.lineEnd < this.pos && (this.lineEnd = this.oracle.doc.lineAt(this.pos).to);
  }
  enterLine() {
    if (this.lineStart > -1)
      return;
    let { from: e, to: t } = this.oracle.doc.lineAt(this.pos);
    this.lineStart = e, this.lineEnd = t, this.writtenTo < e && ((this.writtenTo < e - 1 || this.nodes[this.nodes.length - 1] == null) && this.nodes.push(this.blankContent(this.writtenTo, e - 1)), this.nodes.push(null)), this.pos > e && this.nodes.push(new xe(this.pos - e, -1, 0)), this.writtenTo = this.pos;
  }
  blankContent(e, t) {
    let i = new ie(t - e);
    return this.oracle.doc.lineAt(e).to == t && (i.flags |= 4), i;
  }
  ensureLine() {
    this.enterLine();
    let e = this.nodes.length ? this.nodes[this.nodes.length - 1] : null;
    if (e instanceof xe)
      return e;
    let t = new xe(0, -1, 0);
    return this.nodes.push(t), t;
  }
  addBlock(e) {
    this.enterLine();
    let t = e.deco;
    t && t.startSide > 0 && !this.isCovered && this.ensureLine(), this.nodes.push(e), this.writtenTo = this.pos = this.pos + e.length, t && t.endSide > 0 && (this.covering = e);
  }
  addLineDeco(e, t, i) {
    let n = this.ensureLine();
    n.length += i, n.collapsed += i, n.widgetHeight = Math.max(n.widgetHeight, e), n.breaks += t, this.writtenTo = this.pos = this.pos + i;
  }
  finish(e) {
    let t = this.nodes.length == 0 ? null : this.nodes[this.nodes.length - 1];
    this.lineStart > -1 && !(t instanceof xe) && !this.isCovered ? this.nodes.push(new xe(0, -1, 0)) : (this.writtenTo < this.pos || t == null) && this.nodes.push(this.blankContent(this.writtenTo, this.pos));
    let i = e;
    for (let n of this.nodes)
      n instanceof xe && n.updateHeight(this.oracle, i), i += n ? n.length : 1;
    return this.nodes;
  }
  // Always called with a region that on both sides either stretches
  // to a line break or the end of the document.
  // The returned array uses null to indicate line breaks, but never
  // starts or ends in a line break, or has multiple line breaks next
  // to each other.
  static build(e, t, i, n) {
    let r = new xr(i, e);
    return W.spans(t, i, n, r, 0), r.finish(i);
  }
}
function Ec(s, e, t) {
  let i = new Dc();
  return W.compare(s, e, t, i, 0), i.changes;
}
class Dc {
  constructor() {
    this.changes = [];
  }
  compareRange() {
  }
  comparePoint(e, t, i, n) {
    (e < t || i && i.heightRelevant || n && n.heightRelevant) && qt(e, t, this.changes, 5);
  }
}
function $c(s, e) {
  let t = s.getBoundingClientRect(), i = s.ownerDocument, n = i.defaultView || window, r = Math.max(0, t.left), o = Math.min(n.innerWidth, t.right), l = Math.max(0, t.top), a = Math.min(n.innerHeight, t.bottom);
  for (let h = s.parentNode; h && h != i.body; )
    if (ee(h)) {
      let f = window.getComputedStyle(h);
      if ((h.scrollHeight > h.clientHeight || h.scrollWidth > h.clientWidth) && f.overflow != "visible") {
        let c = h.getBoundingClientRect();
        r = Math.max(r, c.left), o = Math.min(o, c.right), l = Math.max(l, c.top), a = Math.min(h == s.parentNode ? n.innerHeight : a, c.bottom);
      }
      h = f.position == "absolute" || f.position == "fixed" ? h.offsetParent : h.parentNode;
    } else if (h.nodeType == 11)
      h = h.host;
    else
      break;
  return {
    left: r - t.left,
    right: Math.max(r, o) - t.left,
    top: l - (t.top + e),
    bottom: Math.max(l, a) - (t.top + e)
  };
}
function Bc(s) {
  let e = s.getBoundingClientRect(), t = s.ownerDocument.defaultView || window;
  return e.left < t.innerWidth && e.right > 0 && e.top < t.innerHeight && e.bottom > 0;
}
function Wc(s, e) {
  let t = s.getBoundingClientRect();
  return {
    left: 0,
    right: t.right - t.left,
    top: e,
    bottom: t.bottom - (t.top + e)
  };
}
class Zn {
  constructor(e, t, i, n) {
    this.from = e, this.to = t, this.size = i, this.displaySize = n;
  }
  static same(e, t) {
    if (e.length != t.length)
      return !1;
    for (let i = 0; i < e.length; i++) {
      let n = e[i], r = t[i];
      if (n.from != r.from || n.to != r.to || n.size != r.size)
        return !1;
    }
    return !0;
  }
  draw(e, t) {
    return I.replace({
      widget: new qc(this.displaySize * (t ? e.scaleY : e.scaleX), t)
    }).range(this.from, this.to);
  }
}
class qc extends Ti {
  constructor(e, t) {
    super(), this.size = e, this.vertical = t;
  }
  eq(e) {
    return e.size == this.size && e.vertical == this.vertical;
  }
  toDOM() {
    let e = document.createElement("div");
    return this.vertical ? e.style.height = this.size + "px" : (e.style.width = this.size + "px", e.style.height = "2px", e.style.display = "inline-block"), e;
  }
  get estimatedHeight() {
    return this.vertical ? this.size : -1;
  }
}
class So {
  constructor(e, t) {
    this.view = e, this.state = t, this.pixelViewport = { left: 0, right: window.innerWidth, top: 0, bottom: 0 }, this.inView = !0, this.paddingTop = 0, this.paddingBottom = 0, this.contentDOMWidth = 0, this.contentDOMHeight = 0, this.editorHeight = 0, this.editorWidth = 0, this.scaleX = 1, this.scaleY = 1, this.scrollOffset = 0, this.scrolledToBottom = !1, this.scrollAnchorPos = 0, this.scrollAnchorHeight = -1, this.scaler = _s, this.scrollTarget = null, this.printing = !1, this.mustMeasureContent = !0, this.defaultTextDirection = U.LTR, this.visibleRanges = [], this.mustEnforceCursorAssoc = !1;
    let i = t.facet(Or).some((n) => typeof n != "function" && n.class == "cm-lineWrapping");
    this.heightOracle = new Pc(i), this.stateDeco = xo(t), this.heightMap = ue.empty().applyChanges(this.stateDeco, q.empty, this.heightOracle.setDoc(t.doc), [new ke(0, 0, 0, t.doc.length)]);
    for (let n = 0; n < 2 && (this.viewport = this.getViewport(0, null), !!this.updateForViewport()); n++)
      ;
    this.updateViewportLines(), this.lineGaps = this.ensureLineGaps([]), this.lineGapDeco = I.set(this.lineGaps.map((n) => n.draw(this, i))), this.scrollParent = e.scrollDOM, this.computeVisibleRanges();
  }
  updateForViewport() {
    let e = [this.viewport], { main: t } = this.state.selection;
    for (let i = 0; i <= 1; i++) {
      let n = i ? t.head : t.anchor;
      if (!e.some(({ from: r, to: o }) => n >= r && n <= o)) {
        let { from: r, to: o } = this.lineBlockAt(n);
        e.push(new zi(r, o));
      }
    }
    return this.viewports = e.sort((i, n) => i.from - n.from), this.updateScaler();
  }
  updateScaler() {
    let e = this.scaler;
    return this.scaler = this.heightMap.height <= 7e6 ? _s : mn.get(this.heightOracle, this.heightMap, this.viewports), e.eq(this.scaler) ? 0 : 2;
  }
  updateViewportLines() {
    this.viewportLines = [], this.heightMap.forEachLine(this.viewport.from, this.viewport.to, this.heightOracle.setDoc(this.state.doc), 0, 0, (e) => {
      this.viewportLines.push(oi(e, this.scaler));
    });
  }
  update(e, t = null) {
    this.state = e.state;
    let i = this.stateDeco;
    this.stateDeco = xo(this.state);
    let n = e.changedRanges, r = ke.extendWithRanges(n, Ec(i, this.stateDeco, e ? e.changes : K.empty(this.state.doc.length))), o = this.heightMap.height, l = this.scrolledToBottom ? null : this.scrollAnchorAt(this.scrollOffset);
    Oo(), this.heightMap = this.heightMap.applyChanges(this.stateDeco, e.startState.doc, this.heightOracle.setDoc(this.state.doc), r), (this.heightMap.height != o || Gt) && (e.flags |= 2), l ? (this.scrollAnchorPos = e.changes.mapPos(l.from, -1), this.scrollAnchorHeight = l.top) : (this.scrollAnchorPos = -1, this.scrollAnchorHeight = o);
    let a = r.length ? this.mapViewport(this.viewport, e.changes) : this.viewport;
    (t && (t.range.head < a.from || t.range.head > a.to) || !this.viewportIsAppropriate(a)) && (a = this.getViewport(0, t));
    let h = a.from != this.viewport.from || a.to != this.viewport.to;
    this.viewport = a, e.flags |= this.updateForViewport(), (h || !e.changes.empty || e.flags & 2) && this.updateViewportLines(), (this.lineGaps.length || this.viewport.to - this.viewport.from > 4e3) && this.updateLineGaps(this.ensureLineGaps(this.mapLineGaps(this.lineGaps, e.changes))), e.flags |= this.computeVisibleRanges(e.changes), t && (this.scrollTarget = t), !this.mustEnforceCursorAssoc && (e.selectionSet || e.focusChanged) && e.view.lineWrapping && e.state.selection.main.empty && e.state.selection.main.assoc && !e.state.facet(ea) && (this.mustEnforceCursorAssoc = !0);
  }
  measure() {
    let { view: e } = this, t = e.contentDOM, i = window.getComputedStyle(t), n = this.heightOracle, r = i.whiteSpace;
    this.defaultTextDirection = i.direction == "rtl" ? U.RTL : U.LTR;
    let o = this.heightOracle.mustRefreshForWrapping(r) || this.mustMeasureContent === "refresh", l = t.getBoundingClientRect(), a = o || this.mustMeasureContent || this.contentDOMHeight != l.height;
    this.contentDOMHeight = l.height, this.mustMeasureContent = !1;
    let h = 0, f = 0;
    if (l.width && l.height) {
      let { scaleX: k, scaleY: x } = $l(t, l);
      (k > 5e-3 && Math.abs(this.scaleX - k) > 5e-3 || x > 5e-3 && Math.abs(this.scaleY - x) > 5e-3) && (this.scaleX = k, this.scaleY = x, h |= 16, o = a = !0);
    }
    let c = (parseInt(i.paddingTop) || 0) * this.scaleY, u = (parseInt(i.paddingBottom) || 0) * this.scaleY;
    (this.paddingTop != c || this.paddingBottom != u) && (this.paddingTop = c, this.paddingBottom = u, h |= 18), this.editorWidth != e.scrollDOM.clientWidth && (n.lineWrapping && (a = !0), this.editorWidth = e.scrollDOM.clientWidth, h |= 16);
    let d = Bl(this.view.contentDOM, !1).y;
    d != this.scrollParent && (this.scrollParent = d, this.scrollAnchorHeight = -1, this.scrollOffset = 0);
    let p = this.getScrollOffset();
    this.scrollOffset != p && (this.scrollAnchorHeight = -1, this.scrollOffset = p), this.scrolledToBottom = Ll(this.scrollParent || e.win);
    let g = (this.printing ? Wc : $c)(t, this.paddingTop), m = g.top - this.pixelViewport.top, O = g.bottom - this.pixelViewport.bottom;
    this.pixelViewport = g;
    let P = this.pixelViewport.bottom > this.pixelViewport.top && this.pixelViewport.right > this.pixelViewport.left;
    if (P != this.inView && (this.inView = P, P && (a = !0)), !this.inView && !this.scrollTarget && !Bc(e.dom))
      return 0;
    let b = l.width, R = this.contentDOMWidth;
    if ((R != b || this.editorHeight != e.scrollDOM.clientHeight) && (this.contentDOMWidth = l.width, this.editorHeight = e.scrollDOM.clientHeight, h |= 16), a) {
      let k = e.docView.measureVisibleLineHeights(this.viewport);
      if (n.mustRefreshForHeights(k) && (o = !0), o || n.lineWrapping && Math.abs(b - R) > n.charWidth) {
        let { lineHeight: x, charWidth: M, textHeight: E } = e.docView.measureTextSize();
        o = x > 0 && n.refresh(r, x, M, E, Math.max(5, b / M), k), o && (e.docView.minWidth = 0, h |= 16);
      }
      m > 0 && O > 0 ? f = Math.max(m, O) : m < 0 && O < 0 && (f = Math.min(m, O)), Oo();
      for (let x of this.viewports) {
        let M = x.from == this.viewport.from ? k : e.docView.measureVisibleLineHeights(x), E = this.lineGaps.length && this.heightOracle.lineWrapping ? this.lineGaps : null;
        this.heightMap = (o ? ue.empty().applyChanges(this.stateDeco, q.empty, this.heightOracle, [new ke(0, 0, 0, e.state.doc.length)]) : this.heightMap).updateHeight(n, 0, o, new Ac(x.from, M, E));
      }
      Gt && (h |= 2);
    }
    let w = !this.viewportIsAppropriate(this.viewport, f) || this.scrollTarget && (this.scrollTarget.range.head < this.viewport.from || this.scrollTarget.range.head > this.viewport.to);
    return w && (h & 2 && (h |= this.updateScaler()), this.viewport = this.getViewport(f, this.scrollTarget), h |= this.updateForViewport()), (h & 2 || w) && this.updateViewportLines(), (this.lineGaps.length || this.viewport.to - this.viewport.from > 4e3) && this.updateLineGaps(this.ensureLineGaps(o ? [] : this.lineGaps, e)), h |= this.computeVisibleRanges(), this.mustEnforceCursorAssoc && (this.mustEnforceCursorAssoc = !1, e.docView.enforceCursorAssoc()), h;
  }
  setMustMeasure() {
    this.mustMeasureContent || (this.mustMeasureContent = !0);
  }
  get visibleTop() {
    return this.scaler.fromDOM(this.pixelViewport.top);
  }
  get visibleBottom() {
    return this.scaler.fromDOM(this.pixelViewport.bottom);
  }
  getViewport(e, t) {
    let i = 0.5 - Math.max(-0.5, Math.min(0.5, e / 1e3 / 2)), n = this.heightMap, r = this.heightOracle, { visibleTop: o, visibleBottom: l } = this, a = new zi(n.lineAt(o - i * 1e3, _.ByHeight, r, 0, 0).from, n.lineAt(l + (1 - i) * 1e3, _.ByHeight, r, 0, 0).to);
    if (t) {
      let { head: h } = t.range;
      if (h < a.from || h > a.to) {
        let f = Math.min(this.editorHeight, this.pixelViewport.bottom - this.pixelViewport.top), c = n.lineAt(h, _.ByPos, r, 0, 0), u;
        t.y == "center" ? u = (c.top + c.bottom) / 2 - f / 2 : t.y == "start" || t.y == "nearest" && h < a.from ? u = c.top : u = c.bottom - f, a = new zi(n.lineAt(u - 1e3 / 2, _.ByHeight, r, 0, 0).from, n.lineAt(u + f + 1e3 / 2, _.ByHeight, r, 0, 0).to);
      }
    }
    return a;
  }
  mapViewport(e, t) {
    let i = t.mapPos(e.from, -1), n = t.mapPos(e.to, 1);
    return new zi(this.heightMap.lineAt(i, _.ByPos, this.heightOracle, 0, 0).from, this.heightMap.lineAt(n, _.ByPos, this.heightOracle, 0, 0).to);
  }
  // Checks if a given viewport covers the visible part of the
  // document and not too much beyond that.
  viewportIsAppropriate({ from: e, to: t }, i = 0) {
    if (!this.inView)
      return !0;
    let { top: n } = this.heightMap.lineAt(e, _.ByPos, this.heightOracle, 0, 0), { bottom: r } = this.heightMap.lineAt(t, _.ByPos, this.heightOracle, 0, 0), { visibleTop: o, visibleBottom: l } = this;
    return (e == 0 || n <= o - Math.max(10, Math.min(
      -i,
      250
      /* VP.MaxCoverMargin */
    ))) && (t == this.state.doc.length || r >= l + Math.max(10, Math.min(
      i,
      250
      /* VP.MaxCoverMargin */
    ))) && n > o - 2 * 1e3 && r < l + 2 * 1e3;
  }
  mapLineGaps(e, t) {
    if (!e.length || t.empty)
      return e;
    let i = [];
    for (let n of e)
      t.touchesRange(n.from, n.to) || i.push(new Zn(t.mapPos(n.from), t.mapPos(n.to), n.size, n.displaySize));
    return i;
  }
  // Computes positions in the viewport where the start or end of a
  // line should be hidden, trying to reuse existing line gaps when
  // appropriate to avoid unneccesary redraws.
  // Uses crude character-counting for the positioning and sizing,
  // since actual DOM coordinates aren't always available and
  // predictable. Relies on generous margins (see LG.Margin) to hide
  // the artifacts this might produce from the user.
  ensureLineGaps(e, t) {
    let i = this.heightOracle.lineWrapping, n = i ? 1e4 : 2e3, r = n >> 1, o = n << 1;
    if (this.defaultTextDirection != U.LTR && !i)
      return [];
    let l = [], a = (f, c, u, d) => {
      if (c - f < r)
        return;
      let p = this.state.selection.main, g = [p.from];
      p.empty || g.push(p.to);
      for (let O of g)
        if (O > f && O < c) {
          a(f, O - 10, u, d), a(O + 10, c, u, d);
          return;
        }
      let m = Lc(e, (O) => O.from >= u.from && O.to <= u.to && Math.abs(O.from - f) < r && Math.abs(O.to - c) < r && !g.some((P) => O.from < P && O.to > P));
      if (!m) {
        if (c < u.to && t && i && t.visibleRanges.some((b) => b.from <= c && b.to >= c)) {
          let b = t.moveToLineBoundary(y.cursor(c), !1, !0).head;
          b > f && (c = b);
        }
        let O = this.gapSize(u, f, c, d), P = i || O < 2e6 ? O : 2e6;
        m = new Zn(f, c, O, P);
      }
      l.push(m);
    }, h = (f) => {
      if (f.length < o || f.type != se.Text)
        return;
      let c = zc(f.from, f.to, this.stateDeco);
      if (c.total < o)
        return;
      let u = this.scrollTarget ? this.scrollTarget.range.head : null, d, p;
      if (i) {
        let g = n / this.heightOracle.lineLength * this.heightOracle.lineHeight, m, O;
        if (u != null) {
          let P = Vi(c, u), b = ((this.visibleBottom - this.visibleTop) / 2 + g) / f.height;
          m = P - b, O = P + b;
        } else
          m = (this.visibleTop - f.top - g) / f.height, O = (this.visibleBottom - f.top + g) / f.height;
        d = Li(c, m), p = Li(c, O);
      } else {
        let g = c.total * this.heightOracle.charWidth, m = n * this.heightOracle.charWidth, O = 0;
        if (g > 2e6)
          for (let k of e)
            k.from >= f.from && k.from < f.to && k.size != k.displaySize && k.from * this.heightOracle.charWidth + O < this.pixelViewport.left && (O = k.size - k.displaySize);
        let P = this.pixelViewport.left + O, b = this.pixelViewport.right + O, R, w;
        if (u != null) {
          let k = Vi(c, u), x = ((b - P) / 2 + m) / g;
          R = k - x, w = k + x;
        } else
          R = (P - m) / g, w = (b + m) / g;
        d = Li(c, R), p = Li(c, w);
      }
      d > f.from && a(f.from, d, f, c), p < f.to && a(p, f.to, f, c);
    };
    for (let f of this.viewportLines)
      Array.isArray(f.type) ? f.type.forEach(h) : h(f);
    return l;
  }
  gapSize(e, t, i, n) {
    let r = Vi(n, i) - Vi(n, t);
    return this.heightOracle.lineWrapping ? e.height * r : n.total * this.heightOracle.charWidth * r;
  }
  updateLineGaps(e) {
    Zn.same(e, this.lineGaps) || (this.lineGaps = e, this.lineGapDeco = I.set(e.map((t) => t.draw(this, this.heightOracle.lineWrapping))));
  }
  computeVisibleRanges(e) {
    let t = this.stateDeco;
    this.lineGaps.length && (t = t.concat(this.lineGapDeco));
    let i = [];
    W.spans(t, this.viewport.from, this.viewport.to, {
      span(r, o) {
        i.push({ from: r, to: o });
      },
      point() {
      }
    }, 20);
    let n = 0;
    if (i.length != this.visibleRanges.length)
      n = 12;
    else
      for (let r = 0; r < i.length && !(n & 8); r++) {
        let o = this.visibleRanges[r], l = i[r];
        (o.from != l.from || o.to != l.to) && (n |= 4, e && e.mapPos(o.from, -1) == l.from && e.mapPos(o.to, 1) == l.to || (n |= 8));
      }
    return this.visibleRanges = i, n;
  }
  lineBlockAt(e) {
    return e >= this.viewport.from && e <= this.viewport.to && this.viewportLines.find((t) => t.from <= e && t.to >= e) || oi(this.heightMap.lineAt(e, _.ByPos, this.heightOracle, 0, 0), this.scaler);
  }
  lineBlockAtHeight(e) {
    return e >= this.viewportLines[0].top && e <= this.viewportLines[this.viewportLines.length - 1].bottom && this.viewportLines.find((t) => t.top <= e && t.bottom >= e) || oi(this.heightMap.lineAt(this.scaler.fromDOM(e), _.ByHeight, this.heightOracle, 0, 0), this.scaler);
  }
  getScrollOffset() {
    return this.scrollParent == this.view.scrollDOM ? this.scrollParent.scrollTop * this.scaleY : (this.scrollParent ? this.scrollParent.getBoundingClientRect().top : 0) - this.view.contentDOM.getBoundingClientRect().top;
  }
  scrollAnchorAt(e) {
    let t = this.lineBlockAtHeight(e + 12 - this.paddingTop);
    return t.from >= this.viewport.from || this.viewportLines[0].top - e > 200 ? t : this.viewportLines[0];
  }
  elementAtHeight(e) {
    return oi(this.heightMap.blockAt(this.scaler.fromDOM(e), this.heightOracle, 0, 0), this.scaler);
  }
  get docHeight() {
    return this.scaler.toDOM(this.heightMap.height);
  }
  get contentHeight() {
    return this.docHeight + this.paddingTop + this.paddingBottom;
  }
}
class zi {
  constructor(e, t) {
    this.from = e, this.to = t;
  }
}
function zc(s, e, t) {
  let i = [], n = s, r = 0;
  return W.spans(t, s, e, {
    span() {
    },
    point(o, l) {
      o > n && (i.push({ from: n, to: o }), r += o - n), n = l;
    }
  }, 20), n < e && (i.push({ from: n, to: e }), r += e - n), { total: r, ranges: i };
}
function Li({ total: s, ranges: e }, t) {
  if (t <= 0)
    return e[0].from;
  if (t >= 1)
    return e[e.length - 1].to;
  let i = Math.floor(s * t);
  for (let n = 0; ; n++) {
    let { from: r, to: o } = e[n], l = o - r;
    if (i <= l)
      return r + i;
    i -= l;
  }
}
function Vi(s, e) {
  let t = 0;
  for (let { from: i, to: n } of s.ranges) {
    if (e <= n) {
      t += e - i;
      break;
    }
    t += n - i;
  }
  return t / s.total;
}
function Lc(s, e) {
  for (let t of s)
    if (e(t))
      return t;
}
const _s = {
  toDOM(s) {
    return s;
  },
  fromDOM(s) {
    return s;
  },
  scale: 1,
  eq(s) {
    return s == this;
  }
};
function xo(s) {
  let e = s.facet(Rn).filter((i) => typeof i != "function"), t = s.facet(yr).filter((i) => typeof i != "function");
  return t.length && e.push(W.join(t)), e;
}
class mn {
  constructor(e, t) {
    this.scale = e, this.viewports = t;
  }
  static get(e, t, i) {
    let n = 0, r = 0, o = 0, l = i.map(({ from: h, to: f }) => {
      let c = t.lineAt(h, _.ByPos, e, 0, 0).top, u = t.lineAt(f, _.ByPos, e, 0, 0).bottom;
      return n += u - c, { from: h, to: f, top: c, bottom: u, domTop: 0, domBottom: 0 };
    });
    if (t.height - n < 10)
      return _s;
    let a = (7e6 - n) / (t.height - n);
    for (let h of l)
      h.domTop = o + (h.top - r) * a, o = h.domBottom = h.domTop + (h.bottom - h.top), r = h.bottom;
    return new mn(a, l);
  }
  toDOM(e) {
    for (let t = 0, i = 0, n = 0; ; t++) {
      let r = t < this.viewports.length ? this.viewports[t] : null;
      if (!r || e < r.top)
        return n + (e - i) * this.scale;
      if (e <= r.bottom)
        return r.domTop + (e - r.top);
      i = r.bottom, n = r.domBottom;
    }
  }
  fromDOM(e) {
    for (let t = 0, i = 0, n = 0; ; t++) {
      let r = t < this.viewports.length ? this.viewports[t] : null;
      if (!r || e < r.domTop)
        return i + (e - n) / this.scale;
      if (e <= r.domBottom)
        return r.top + (e - r.domTop);
      i = r.bottom, n = r.domBottom;
    }
  }
  eq(e) {
    return e instanceof mn ? this.scale == e.scale && this.viewports.length == e.viewports.length && this.viewports.every((t, i) => t.from == e.viewports[i].from && t.to == e.viewports[i].to) : !1;
  }
}
function oi(s, e) {
  if (e.scale == 1)
    return s;
  let t = e.toDOM(s.top), i = e.toDOM(s.bottom);
  return new Qe(s.from, s.length, t, i - t, Array.isArray(s._content) ? s._content.map((n) => oi(n, e)) : s._content);
}
const Ii = /* @__PURE__ */ Q.define({ combine: (s) => s.join(" ") }), Fs = /* @__PURE__ */ Q.define({ combine: (s) => s.indexOf(!0) > -1 }), Us = /* @__PURE__ */ dt.newName(), Ta = /* @__PURE__ */ dt.newName(), Qa = /* @__PURE__ */ dt.newName(), Pa = { "&light": "." + Ta, "&dark": "." + Qa };
function Gs(s, e, t) {
  return new dt(e, {
    finish(i) {
      return /&/.test(i) ? i.replace(/&\w*/, (n) => {
        if (n == "&")
          return s;
        if (!t || !t[n])
          throw new RangeError(`Unsupported selector: ${n}`);
        return t[n];
      }) : s + " " + i;
    }
  });
}
const Vc = /* @__PURE__ */ Gs("." + Us, {
  "&": {
    position: "relative !important",
    boxSizing: "border-box",
    "&.cm-focused": {
      // Provide a simple default outline to make sure a focused
      // editor is visually distinct. Can't leave the default behavior
      // because that will apply to the content element, which is
      // inside the scrollable container and doesn't include the
      // gutters. We also can't use an 'auto' outline, since those
      // are, for some reason, drawn behind the element content, which
      // will cause things like the active line background to cover
      // the outline (#297).
      outline: "1px dotted #212121"
    },
    display: "flex !important",
    flexDirection: "column"
  },
  ".cm-scroller": {
    display: "flex !important",
    alignItems: "flex-start !important",
    fontFamily: "monospace",
    lineHeight: 1.4,
    height: "100%",
    overflowX: "auto",
    position: "relative",
    zIndex: 0,
    overflowAnchor: "none"
  },
  ".cm-content": {
    margin: 0,
    flexGrow: 2,
    flexShrink: 0,
    display: "block",
    whiteSpace: "pre",
    wordWrap: "normal",
    // Issue #456
    boxSizing: "border-box",
    minHeight: "100%",
    padding: "4px 0",
    outline: "none",
    "&[contenteditable=true]": {
      WebkitUserModify: "read-write-plaintext-only"
    }
  },
  ".cm-lineWrapping": {
    whiteSpace_fallback: "pre-wrap",
    // For IE
    whiteSpace: "break-spaces",
    wordBreak: "break-word",
    // For Safari, which doesn't support overflow-wrap: anywhere
    overflowWrap: "anywhere",
    flexShrink: 1
  },
  "&light .cm-content": { caretColor: "black" },
  "&dark .cm-content": { caretColor: "white" },
  ".cm-line": {
    display: "block",
    padding: "0 2px 0 6px"
  },
  ".cm-layer": {
    userSelect: "none",
    // #1708
    position: "absolute",
    left: 0,
    top: 0,
    contain: "size style",
    "& > *": {
      position: "absolute"
    }
  },
  "&light .cm-selectionBackground": {
    background: "#d9d9d9"
  },
  "&dark .cm-selectionBackground": {
    background: "#222"
  },
  "&light.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
    background: "#d7d4f0"
  },
  "&dark.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
    background: "#233"
  },
  ".cm-cursorLayer": {
    pointerEvents: "none"
  },
  "&.cm-focused > .cm-scroller > .cm-cursorLayer": {
    animation: "steps(1) cm-blink 1.2s infinite"
  },
  // Two animations defined so that we can switch between them to
  // restart the animation without forcing another style
  // recomputation.
  "@keyframes cm-blink": { "0%": {}, "50%": { opacity: 0 }, "100%": {} },
  "@keyframes cm-blink2": { "0%": {}, "50%": { opacity: 0 }, "100%": {} },
  ".cm-cursor, .cm-dropCursor": {
    borderLeft: "1.2px solid black",
    marginLeft: "-0.6px",
    pointerEvents: "none"
  },
  ".cm-cursor": {
    display: "none"
  },
  "&dark .cm-cursor": {
    borderLeftColor: "#ddd"
  },
  ".cm-selectionHandle": {
    backgroundColor: "currentColor",
    width: "1.5px"
  },
  ".cm-selectionHandle-start::before, .cm-selectionHandle-end::before": {
    content: '""',
    backgroundColor: "inherit",
    borderRadius: "50%",
    width: "8px",
    height: "8px",
    position: "absolute",
    left: "-3.25px"
  },
  ".cm-selectionHandle-start::before": { top: "-8px" },
  ".cm-selectionHandle-end::before": { bottom: "-8px" },
  ".cm-dropCursor": {
    position: "absolute"
  },
  "&.cm-focused > .cm-scroller > .cm-cursorLayer .cm-cursor": {
    display: "block"
  },
  ".cm-iso": {
    unicodeBidi: "isolate"
  },
  ".cm-announced": {
    position: "fixed",
    top: "-10000px"
  },
  "@media print": {
    ".cm-announced": { display: "none" }
  },
  "&light .cm-activeLine": { backgroundColor: "#cceeff44" },
  "&dark .cm-activeLine": { backgroundColor: "#99eeff33" },
  "&light .cm-specialChar": { color: "red" },
  "&dark .cm-specialChar": { color: "#f78" },
  ".cm-gutters": {
    flexShrink: 0,
    display: "flex",
    height: "100%",
    boxSizing: "border-box",
    zIndex: 200
  },
  ".cm-gutters-before": { insetInlineStart: 0 },
  ".cm-gutters-after": { insetInlineEnd: 0 },
  "&light .cm-gutters": {
    backgroundColor: "#f5f5f5",
    color: "#6c6c6c",
    border: "0px solid #ddd",
    "&.cm-gutters-before": { borderRightWidth: "1px" },
    "&.cm-gutters-after": { borderLeftWidth: "1px" }
  },
  "&dark .cm-gutters": {
    backgroundColor: "#333338",
    color: "#ccc"
  },
  ".cm-gutter": {
    display: "flex !important",
    // Necessary -- prevents margin collapsing
    flexDirection: "column",
    flexShrink: 0,
    boxSizing: "border-box",
    minHeight: "100%",
    overflow: "hidden"
  },
  ".cm-gutterElement": {
    boxSizing: "border-box"
  },
  ".cm-lineNumbers .cm-gutterElement": {
    padding: "0 3px 0 5px",
    minWidth: "20px",
    textAlign: "right",
    whiteSpace: "nowrap"
  },
  "&light .cm-activeLineGutter": {
    backgroundColor: "#e2f2ff"
  },
  "&dark .cm-activeLineGutter": {
    backgroundColor: "#222227"
  },
  ".cm-panels": {
    boxSizing: "border-box",
    position: "sticky",
    left: 0,
    right: 0,
    zIndex: 300
  },
  "&light .cm-panels": {
    backgroundColor: "#f5f5f5",
    color: "black"
  },
  ".cm-panels-top": { top: "0" },
  ".cm-panels-bottom": { bottom: "0" },
  "&light .cm-panels-top": {
    borderBottom: "1px solid #ddd"
  },
  "&light .cm-panels-bottom": {
    borderTop: "1px solid #ddd"
  },
  "&dark .cm-panels": {
    backgroundColor: "#333338",
    color: "white"
  },
  ".cm-dialog": {
    padding: "2px 19px 4px 6px",
    position: "relative",
    "& label": { fontSize: "80%" }
  },
  ".cm-dialog-close": {
    position: "absolute",
    top: "3px",
    right: "4px",
    backgroundColor: "inherit",
    border: "none",
    font: "inherit",
    fontSize: "14px",
    padding: "0"
  },
  ".cm-tab": {
    display: "inline-block",
    overflow: "hidden",
    verticalAlign: "bottom"
  },
  ".cm-widgetBuffer": {
    verticalAlign: "baseline",
    height: "1em",
    width: 0,
    display: "inline"
  },
  ".cm-placeholder": {
    color: "#888",
    display: "inline-block",
    verticalAlign: "top",
    userSelect: "none"
  },
  ".cm-highlightSpace": {
    background: "radial-gradient(circle at 50% 55%, #aaa 20%, transparent 0) no-repeat",
    backgroundSize: ".4em",
    backgroundPosition: "calc(min(50%, 0px)) center"
  },
  ".cm-highlightTab": {
    backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="20"><path stroke="%23888" stroke-width="1" fill="none" d="M1 10H196L190 5M190 15L196 10M197 4L197 16"/></svg>')`,
    backgroundSize: "auto 100%",
    backgroundPosition: "right 90%",
    backgroundRepeat: "no-repeat"
  },
  ".cm-trailingSpace": {
    backgroundColor: "#ff332255"
  },
  ".cm-button": {
    verticalAlign: "middle",
    color: "inherit",
    fontSize: "70%",
    padding: ".2em 1em",
    borderRadius: "1px"
  },
  "&light .cm-button": {
    backgroundImage: "linear-gradient(#eff1f5, #d9d9df)",
    border: "1px solid #888",
    "&:active": {
      backgroundImage: "linear-gradient(#b4b4b4, #d0d3d6)"
    }
  },
  "&dark .cm-button": {
    backgroundImage: "linear-gradient(#393939, #111)",
    border: "1px solid #888",
    "&:active": {
      backgroundImage: "linear-gradient(#111, #333)"
    }
  },
  ".cm-textfield": {
    verticalAlign: "middle",
    color: "inherit",
    fontSize: "70%",
    border: "1px solid silver",
    padding: ".2em .5em"
  },
  "&light .cm-textfield": {
    backgroundColor: "white"
  },
  "&dark .cm-textfield": {
    border: "1px solid #555",
    backgroundColor: "inherit"
  }
}, Pa), Ic = {
  childList: !0,
  characterData: !0,
  subtree: !0,
  attributes: !0,
  characterDataOldValue: !0
}, Kn = T.ie && T.ie_version <= 11;
class Nc {
  constructor(e) {
    this.view = e, this.active = !1, this.editContext = null, this.selectionRange = new Of(), this.selectionChanged = !1, this.delayedFlush = -1, this.resizeTimeout = -1, this.queue = [], this.delayedAndroidKey = null, this.flushingAndroidKey = -1, this.lastChange = 0, this.scrollTargets = [], this.intersection = null, this.resizeScroll = null, this.intersecting = !1, this.gapIntersection = null, this.gaps = [], this.printQuery = null, this.parentCheck = -1, this.dom = e.contentDOM, this.observer = new MutationObserver((t) => {
      for (let i of t)
        this.queue.push(i);
      (T.ie && T.ie_version <= 11 || T.ios && e.composing) && t.some((i) => i.type == "childList" && i.removedNodes.length || i.type == "characterData" && i.oldValue.length > i.target.nodeValue.length) ? this.flushSoon() : T.ios && t.some((i) => i.type == "childList" && Array.prototype.some.call(i.addedNodes, zt)) ? this.flushSoon() : this.flush();
    }), window.EditContext && T.android && e.constructor.EDIT_CONTEXT !== !1 && // Chrome <126 doesn't support inverted selections in edit context (#1392)
    !(T.chrome && T.chrome_version < 126) && (this.editContext = new _c(e), e.state.facet(et) && (e.contentDOM.editContext = this.editContext.editContext)), Kn && (this.onCharData = (t) => {
      this.queue.push({
        target: t.target,
        type: "characterData",
        oldValue: t.prevValue
      }), this.flushSoon();
    }), this.onSelectionChange = this.onSelectionChange.bind(this), this.onResize = this.onResize.bind(this), this.onPrint = this.onPrint.bind(this), this.onScroll = this.onScroll.bind(this), window.matchMedia && (this.printQuery = window.matchMedia("print")), typeof ResizeObserver == "function" && (this.resizeScroll = new ResizeObserver(() => {
      var t;
      ((t = this.view.docView) === null || t === void 0 ? void 0 : t.lastUpdate) < Date.now() - 75 && this.onResize();
    }), this.resizeScroll.observe(e.scrollDOM)), this.addWindowListeners(this.win = e.win), this.start(), typeof IntersectionObserver == "function" && (this.intersection = new IntersectionObserver((t) => {
      this.parentCheck < 0 && (this.parentCheck = setTimeout(this.listenForScroll.bind(this), 1e3)), t.length > 0 && t[t.length - 1].intersectionRatio > 0 != this.intersecting && (this.intersecting = !this.intersecting, this.intersecting != this.view.inView && this.onScrollChanged(document.createEvent("Event")));
    }, { threshold: [0, 1e-3] }), this.intersection.observe(this.dom), this.gapIntersection = new IntersectionObserver((t) => {
      t.length > 0 && t[t.length - 1].intersectionRatio > 0 && this.onScrollChanged(document.createEvent("Event"));
    }, {})), this.listenForScroll(), this.readSelectionRange();
  }
  onScrollChanged(e) {
    this.view.inputState.runHandlers("scroll", e), this.intersecting && this.view.measure();
  }
  onScroll(e) {
    this.intersecting && this.flush(this.pendingRecords().length > 0), this.editContext && this.view.requestMeasure(this.editContext.measureReq), this.onScrollChanged(e);
  }
  onResize() {
    this.resizeTimeout < 0 && (this.resizeTimeout = setTimeout(() => {
      this.resizeTimeout = -1, this.view.requestMeasure();
    }, 50));
  }
  onPrint(e) {
    (e.type == "change" || !e.type) && !e.matches || (this.view.viewState.printing = !0, this.view.measure(), setTimeout(() => {
      this.view.viewState.printing = !1, this.view.requestMeasure();
    }, 500));
  }
  updateGaps(e) {
    if (this.gapIntersection && (e.length != this.gaps.length || this.gaps.some((t, i) => t != e[i]))) {
      this.gapIntersection.disconnect();
      for (let t of e)
        this.gapIntersection.observe(t);
      this.gaps = e;
    }
  }
  onSelectionChange(e) {
    let t = this.selectionChanged;
    if (this.view.inputState.selectionchange(), !this.readSelectionRange() || this.delayedAndroidKey)
      return;
    let { view: i } = this, n = this.selectionRange;
    if (i.state.facet(et) ? i.root.activeElement != this.dom : !hi(this.dom, n))
      return;
    let r = n.anchorNode && i.docView.tile.nearest(n.anchorNode);
    if (r && r.isWidget() && r.widget.ignoreEvent(e)) {
      t || (this.selectionChanged = !1);
      return;
    }
    (T.ie && T.ie_version <= 11 || T.android && T.chrome) && !i.state.selection.main.empty && // (Selection.isCollapsed isn't reliable on IE)
    n.focusNode && fi(n.focusNode, n.focusOffset, n.anchorNode, n.anchorOffset) ? this.flushSoon() : this.flush(!1);
  }
  readSelectionRange() {
    let { view: e } = this, t = e.dom.isConnected ? Oi(e.root) : null;
    if (!t)
      return !1;
    let i = T.safari && e.root.nodeType == 11 && e.root.activeElement == this.dom && Xc(this.view, t) || t;
    if (!i || this.selectionRange.eq(i))
      return !1;
    let n = hi(this.dom, i);
    return n && !this.selectionChanged && e.inputState.lastFocusTime > Date.now() - 200 && e.inputState.lastTouchTime < Date.now() - 300 && Sf(this.dom, i) && this.view.updateState == 0 ? (this.view.inputState.lastFocusTime = 0, e.docView.updateSelection(), !1) : (this.selectionRange.setRange(i), n && (this.selectionChanged = !0), !0);
  }
  setSelectionRange(e, t) {
    this.selectionRange.set(e.node, e.offset, t.node, t.offset), this.selectionChanged = !1;
  }
  clearSelectionRange() {
    this.selectionRange.set(null, 0, null, 0);
  }
  listenForScroll() {
    this.parentCheck = -1;
    let e = 0, t = null;
    for (let i = this.dom; i; )
      if (ee(i))
        !t && e < this.scrollTargets.length && this.scrollTargets[e] == i ? e++ : t || (t = this.scrollTargets.slice(0, e)), t && t.push(i), i = i.assignedSlot || i.parentNode;
      else if (i.nodeType == 11)
        i = i.host;
      else
        break;
    if (e < this.scrollTargets.length && !t && (t = this.scrollTargets.slice(0, e)), t) {
      for (let i of this.scrollTargets)
        i.removeEventListener("scroll", this.onScroll);
      for (let i of this.scrollTargets = t)
        i.addEventListener("scroll", this.onScroll);
    }
  }
  ignore(e) {
    if (!this.active)
      return e();
    try {
      return this.stop(), e();
    } finally {
      this.start(), this.clear();
    }
  }
  start() {
    this.active || (this.observer.observe(this.dom, Ic), Kn && this.dom.addEventListener("DOMCharacterDataModified", this.onCharData), this.active = !0);
  }
  stop() {
    this.active && (this.active = !1, this.observer.disconnect(), Kn && this.dom.removeEventListener("DOMCharacterDataModified", this.onCharData));
  }
  // Throw away any pending changes
  clear() {
    this.processRecords(), this.queue.length = 0, this.selectionChanged = !1;
  }
  // Chrome Android, especially in combination with GBoard, not only
  // doesn't reliably fire regular key events, but also often
  // surrounds the effect of enter or backspace with a bunch of
  // composition events that, when interrupted, cause text duplication
  // or other kinds of corruption. This hack makes the editor back off
  // from handling DOM changes for a moment when such a key is
  // detected (via beforeinput or keydown), and then tries to flush
  // them or, if that has no effect, dispatches the given key.
  delayAndroidKey(e, t) {
    var i;
    if (!this.delayedAndroidKey) {
      let n = () => {
        let r = this.delayedAndroidKey;
        r && (this.clearDelayedAndroidKey(), this.view.inputState.lastKeyCode = r.keyCode, this.view.inputState.lastKeyTime = Date.now(), !this.flush() && r.force && Lt(this.dom, r.key, r.keyCode));
      };
      this.flushingAndroidKey = this.view.win.requestAnimationFrame(n);
    }
    (!this.delayedAndroidKey || e == "Enter") && (this.delayedAndroidKey = {
      key: e,
      keyCode: t,
      // Only run the key handler when no changes are detected if
      // this isn't coming right after another change, in which case
      // it is probably part of a weird chain of updates, and should
      // be ignored if it returns the DOM to its previous state.
      force: this.lastChange < Date.now() - 50 || !!(!((i = this.delayedAndroidKey) === null || i === void 0) && i.force)
    });
  }
  clearDelayedAndroidKey() {
    this.win.cancelAnimationFrame(this.flushingAndroidKey), this.delayedAndroidKey = null, this.flushingAndroidKey = -1;
  }
  flushSoon() {
    this.delayedFlush < 0 && (this.delayedFlush = this.view.win.requestAnimationFrame(() => {
      this.delayedFlush = -1, this.flush();
    }));
  }
  clearDelayedFlush() {
    this.delayedFlush >= 0 && (this.view.win.cancelAnimationFrame(this.delayedFlush), this.delayedFlush = -1);
  }
  forceFlush() {
    this.clearDelayedFlush(), this.flush();
  }
  pendingRecords() {
    for (let e of this.observer.takeRecords())
      this.queue.push(e);
    return this.queue;
  }
  processRecords() {
    let e = this.pendingRecords();
    e.length && (this.queue = [], this.view.viewState.setMustMeasure());
    let t = -1, i = -1, n = !1;
    for (let r of e) {
      let o = this.readMutation(r);
      o && (o.typeOver && (n = !0), t == -1 ? { from: t, to: i } = o : (t = Math.min(o.from, t), i = Math.max(o.to, i)));
    }
    return { from: t, to: i, typeOver: n };
  }
  readChange() {
    let { from: e, to: t, typeOver: i } = this.processRecords(), n = this.selectionChanged && hi(this.dom, this.selectionRange);
    if (e < 0 && !n)
      return null;
    e > -1 && (this.lastChange = Date.now()), this.view.inputState.lastFocusTime = 0, this.selectionChanged = !1;
    let r = new rc(this.view, e, t, i);
    return this.view.docView.domChanged = { newSel: r.newSel ? r.newSel.main : null }, r;
  }
  // Apply pending changes, if any
  flush(e = !0) {
    if (this.delayedFlush >= 0 || this.delayedAndroidKey)
      return !1;
    e && this.readSelectionRange();
    let t = this.selectionChanged, i = this.readChange();
    if (!i)
      return this.view.requestMeasure(), !1;
    let n = this.view.state, r = da(this.view, i);
    return this.view.state == n && (i.domChanged || t) && this.view.update([]), r;
  }
  readMutation(e) {
    let t = this.view.docView.tile.nearest(e.target);
    if (!t || t.isWidget())
      return null;
    if (t.markDirty(e.type == "attributes"), e.type == "childList") {
      let i = bo(t, e.previousSibling || e.target.previousSibling, -1), n = bo(t, e.nextSibling || e.target.nextSibling, 1);
      return {
        from: i ? t.posAfter(i) : t.posAtStart,
        to: n ? t.posBefore(n) : t.posAtEnd,
        typeOver: !1
      };
    } else return e.type == "characterData" ? { from: t.posAtStart, to: t.posAtEnd, typeOver: e.target.nodeValue == e.oldValue } : null;
  }
  setWindow(e) {
    e != this.win && (this.removeWindowListeners(this.win), this.win = e, this.addWindowListeners(this.win));
  }
  addWindowListeners(e) {
    e.addEventListener("resize", this.onResize), this.printQuery ? this.printQuery.addEventListener ? this.printQuery.addEventListener("change", this.onPrint) : this.printQuery.addListener(this.onPrint) : e.addEventListener("beforeprint", this.onPrint), e.addEventListener("scroll", this.onScroll), e.document.addEventListener("selectionchange", this.onSelectionChange);
  }
  removeWindowListeners(e) {
    e.removeEventListener("scroll", this.onScroll), e.removeEventListener("resize", this.onResize), this.printQuery ? this.printQuery.removeEventListener ? this.printQuery.removeEventListener("change", this.onPrint) : this.printQuery.removeListener(this.onPrint) : e.removeEventListener("beforeprint", this.onPrint), e.document.removeEventListener("selectionchange", this.onSelectionChange);
  }
  update(e) {
    this.editContext && (this.editContext.update(e), e.startState.facet(et) != e.state.facet(et) && (e.view.contentDOM.editContext = e.state.facet(et) ? this.editContext.editContext : null));
  }
  destroy() {
    var e, t, i;
    this.stop(), (e = this.intersection) === null || e === void 0 || e.disconnect(), (t = this.gapIntersection) === null || t === void 0 || t.disconnect(), (i = this.resizeScroll) === null || i === void 0 || i.disconnect();
    for (let n of this.scrollTargets)
      n.removeEventListener("scroll", this.onScroll);
    this.removeWindowListeners(this.win), clearTimeout(this.parentCheck), clearTimeout(this.resizeTimeout), this.win.cancelAnimationFrame(this.delayedFlush), this.win.cancelAnimationFrame(this.flushingAndroidKey), this.editContext && (this.view.contentDOM.editContext = null, this.editContext.destroy());
  }
}
function bo(s, e, t) {
  for (; e; ) {
    let i = Y.get(e);
    if (i && i.parent == s)
      return i;
    let n = e.parentNode;
    e = n != s.dom ? n : t > 0 ? e.nextSibling : e.previousSibling;
  }
  return null;
}
function ko(s, e) {
  let t = e.startContainer, i = e.startOffset, n = e.endContainer, r = e.endOffset, o = s.docView.domAtPos(s.state.selection.main.anchor, 1);
  return fi(o.node, o.offset, n, r) && ([t, i, n, r] = [n, r, t, i]), { anchorNode: t, anchorOffset: i, focusNode: n, focusOffset: r };
}
function Xc(s, e) {
  if (e.getComposedRanges) {
    let n = e.getComposedRanges(s.root)[0];
    if (n)
      return ko(s, n);
  }
  let t = null;
  function i(n) {
    n.preventDefault(), n.stopImmediatePropagation(), t = n.getTargetRanges()[0];
  }
  return s.contentDOM.addEventListener("beforeinput", i, !0), s.dom.ownerDocument.execCommand("indent"), s.contentDOM.removeEventListener("beforeinput", i, !0), t ? ko(s, t) : null;
}
class _c {
  constructor(e) {
    this.from = 0, this.to = 0, this.pendingContextChange = null, this.handlers = /* @__PURE__ */ Object.create(null), this.composing = null, this.resetRange(e.state);
    let t = this.editContext = new window.EditContext({
      text: e.state.doc.sliceString(this.from, this.to),
      selectionStart: this.toContextPos(Math.max(this.from, Math.min(this.to, e.state.selection.main.anchor))),
      selectionEnd: this.toContextPos(e.state.selection.main.head)
    });
    this.handlers.textupdate = (i) => {
      let n = e.state.selection.main, { anchor: r, head: o } = n, l = this.toEditorPos(i.updateRangeStart), a = this.toEditorPos(i.updateRangeEnd);
      e.inputState.composing >= 0 && !this.composing && (this.composing = { contextBase: i.updateRangeStart, editorBase: l, drifted: !1 });
      let h = a - l > i.text.length;
      l == this.from && r < this.from ? l = r : a == this.to && r > this.to && (a = r);
      let f = pa(e.state.sliceDoc(l, a), i.text, (h ? n.from : n.to) - l, h ? "end" : null);
      if (!f) {
        let u = y.single(this.toEditorPos(i.selectionStart), this.toEditorPos(i.selectionEnd));
        Ns(u, n) || e.dispatch({ selection: u, userEvent: "select" });
        return;
      }
      let c = {
        from: f.from + l,
        to: f.toA + l,
        insert: q.of(i.text.slice(f.from, f.toB).split(`
`))
      };
      if ((T.mac || T.android) && c.from == o - 1 && /^\. ?$/.test(i.text) && e.contentDOM.getAttribute("autocorrect") == "off" && (c = { from: l, to: a, insert: q.of([i.text.replace(".", " ")]) }), this.pendingContextChange = c, !e.state.readOnly) {
        let u = this.to - this.from + (c.to - c.from + c.insert.length);
        Sr(e, c, y.single(this.toEditorPos(i.selectionStart, u), this.toEditorPos(i.selectionEnd, u)));
      }
      this.pendingContextChange && (this.revertPending(e.state), this.setSelection(e.state)), c.from < c.to && !c.insert.length && e.inputState.composing >= 0 && !/[\\p{Alphabetic}\\p{Number}_]/.test(t.text.slice(Math.max(0, i.updateRangeStart - 1), Math.min(t.text.length, i.updateRangeStart + 1))) && this.handlers.compositionend(i);
    }, this.handlers.characterboundsupdate = (i) => {
      let n = [], r = null;
      for (let o = this.toEditorPos(i.rangeStart), l = this.toEditorPos(i.rangeEnd); o < l; o++) {
        let a = e.coordsForChar(o);
        r = a && new DOMRect(a.left, a.top, a.right - a.left, a.bottom - a.top) || r || new DOMRect(), n.push(r);
      }
      t.updateCharacterBounds(i.rangeStart, n);
    }, this.handlers.textformatupdate = (i) => {
      let n = [];
      for (let r of i.getTextFormats()) {
        let o = r.underlineStyle, l = r.underlineThickness;
        if (!/none/i.test(o) && !/none/i.test(l)) {
          let a = this.toEditorPos(r.rangeStart), h = this.toEditorPos(r.rangeEnd);
          if (a < h) {
            let f = `text-decoration: underline ${/^[a-z]/.test(o) ? o + " " : o == "Dashed" ? "dashed " : o == "Squiggle" ? "wavy " : ""}${/thin/i.test(l) ? 1 : 2}px`;
            n.push(I.mark({ attributes: { style: f } }).range(a, h));
          }
        }
      }
      e.dispatch({ effects: ia.of(I.set(n)) });
    }, this.handlers.compositionstart = () => {
      e.inputState.composing < 0 && (e.inputState.composing = 0, e.inputState.compositionFirstChange = !0);
    }, this.handlers.compositionend = () => {
      if (e.inputState.composing = -1, e.inputState.compositionFirstChange = null, this.composing) {
        let { drifted: i } = this.composing;
        this.composing = null, i && this.reset(e.state);
      }
    };
    for (let i in this.handlers)
      t.addEventListener(i, this.handlers[i]);
    this.measureReq = { read: (i) => {
      let n = Oi(i.root);
      n && n.rangeCount && this.editContext.updateSelectionBounds(n.getRangeAt(0).getBoundingClientRect());
    } };
  }
  applyEdits(e) {
    let t = 0, i = !1, n = this.pendingContextChange;
    return e.changes.iterChanges((r, o, l, a, h) => {
      if (i)
        return;
      let f = h.length - (o - r);
      if (n && o >= n.to)
        if (n.from == r && n.to == o && n.insert.eq(h)) {
          n = this.pendingContextChange = null, t += f, this.to += f;
          return;
        } else
          n = null, this.revertPending(e.state);
      if (r += t, o += t, o <= this.from)
        this.from += f, this.to += f;
      else if (r < this.to) {
        if (r < this.from || o > this.to || this.to - this.from + h.length > 3e4) {
          i = !0;
          return;
        }
        this.editContext.updateText(this.toContextPos(r), this.toContextPos(o), h.toString()), this.to += f;
      }
      t += f;
    }), n && !i && this.revertPending(e.state), !i;
  }
  update(e) {
    let t = this.pendingContextChange, i = e.startState.selection.main;
    this.composing && (this.composing.drifted || !e.changes.touchesRange(i.from, i.to) && e.transactions.some((n) => !n.isUserEvent("input.type") && n.changes.touchesRange(this.from, this.to))) ? (this.composing.drifted = !0, this.composing.editorBase = e.changes.mapPos(this.composing.editorBase)) : !this.applyEdits(e) || !this.rangeIsValid(e.state) ? (this.pendingContextChange = null, this.reset(e.state)) : (e.docChanged || e.selectionSet || t) && this.setSelection(e.state), (e.geometryChanged || e.docChanged || e.selectionSet) && e.view.requestMeasure(this.measureReq);
  }
  resetRange(e) {
    let { head: t } = e.selection.main;
    this.from = Math.max(
      0,
      t - 1e4
      /* CxVp.Margin */
    ), this.to = Math.min(
      e.doc.length,
      t + 1e4
      /* CxVp.Margin */
    );
  }
  reset(e) {
    this.resetRange(e), this.editContext.updateText(0, this.editContext.text.length, e.doc.sliceString(this.from, this.to)), this.setSelection(e);
  }
  revertPending(e) {
    let t = this.pendingContextChange;
    this.pendingContextChange = null, this.editContext.updateText(this.toContextPos(t.from), this.toContextPos(t.from + t.insert.length), e.doc.sliceString(t.from, t.to));
  }
  setSelection(e) {
    let { main: t } = e.selection, i = this.toContextPos(Math.max(this.from, Math.min(this.to, t.anchor))), n = this.toContextPos(t.head);
    (this.editContext.selectionStart != i || this.editContext.selectionEnd != n) && this.editContext.updateSelection(i, n);
  }
  rangeIsValid(e) {
    let { head: t } = e.selection.main;
    return !(this.from > 0 && t - this.from < 500 || this.to < e.doc.length && this.to - t < 500 || this.to - this.from > 1e4 * 3);
  }
  toEditorPos(e, t = this.to - this.from) {
    e = Math.min(e, t);
    let i = this.composing;
    return i && i.drifted ? i.editorBase + (e - i.contextBase) : e + this.from;
  }
  toContextPos(e) {
    let t = this.composing;
    return t && t.drifted ? t.contextBase + (e - t.editorBase) : e - this.from;
  }
  destroy() {
    for (let e in this.handlers)
      this.editContext.removeEventListener(e, this.handlers[e]);
  }
}
class A {
  /**
  The current editor state.
  */
  get state() {
    return this.viewState.state;
  }
  /**
  To be able to display large documents without consuming too much
  memory or overloading the browser, CodeMirror only draws the
  code that is visible (plus a margin around it) to the DOM. This
  property tells you the extent of the current drawn viewport, in
  document positions.
  */
  get viewport() {
    return this.viewState.viewport;
  }
  /**
  When there are, for example, large collapsed ranges in the
  viewport, its size can be a lot bigger than the actual visible
  content. Thus, if you are doing something like styling the
  content in the viewport, it is preferable to only do so for
  these ranges, which are the subset of the viewport that is
  actually drawn.
  */
  get visibleRanges() {
    return this.viewState.visibleRanges;
  }
  /**
  Returns false when the editor is entirely scrolled out of view
  or otherwise hidden.
  */
  get inView() {
    return this.viewState.inView;
  }
  /**
  Indicates whether the user is currently composing text via
  [IME](https://en.wikipedia.org/wiki/Input_method), and at least
  one change has been made in the current composition.
  */
  get composing() {
    return !!this.inputState && this.inputState.composing > 0;
  }
  /**
  Indicates whether the user is currently in composing state. Note
  that on some platforms, like Android, this will be the case a
  lot, since just putting the cursor on a word starts a
  composition there.
  */
  get compositionStarted() {
    return !!this.inputState && this.inputState.composing >= 0;
  }
  /**
  The document or shadow root that the view lives in.
  */
  get root() {
    return this._root;
  }
  /**
  @internal
  */
  get win() {
    return this.dom.ownerDocument.defaultView || window;
  }
  /**
  Construct a new view. You'll want to either provide a `parent`
  option, or put `view.dom` into your document after creating a
  view, so that the user can see the editor.
  */
  constructor(e = {}) {
    var t;
    this.plugins = [], this.pluginMap = /* @__PURE__ */ new Map(), this.editorAttrs = {}, this.contentAttrs = {}, this.bidiCache = [], this.destroyed = !1, this.updateState = 2, this.measureScheduled = -1, this.measureRequests = [], this.clearAnnouncement = -1, this.contentDOM = document.createElement("div"), this.scrollDOM = document.createElement("div"), this.scrollDOM.tabIndex = -1, this.scrollDOM.className = "cm-scroller", this.scrollDOM.appendChild(this.contentDOM), this.announceDOM = document.createElement("div"), this.announceDOM.className = "cm-announced", this.announceDOM.setAttribute("aria-live", "polite"), this.dom = document.createElement("div"), this.dom.appendChild(this.announceDOM), this.dom.appendChild(this.scrollDOM), e.parent && e.parent.appendChild(this.dom);
    let { dispatch: i } = e;
    this.dispatchTransactions = e.dispatchTransactions || i && ((n) => n.forEach((r) => i(r, this))) || ((n) => this.update(n)), this.dispatch = this.dispatch.bind(this), this._root = e.root || yf(e.parent) || document, this.viewState = new So(this, e.state || z.create(e)), e.scrollTo && e.scrollTo.is(Bi) && (this.viewState.scrollTarget = e.scrollTo.value.clip(this.viewState.state)), this.plugins = this.state.facet(Dt).map((n) => new Un(n));
    for (let n of this.plugins)
      n.update(this);
    this.observer = new Nc(this), this.inputState = new fc(this), this.inputState.ensureHandlers(this.plugins), this.docView = new so(this), this.mountStyles(), this.updateAttrs(), this.updateState = 0, this.requestMeasure(), !((t = document.fonts) === null || t === void 0) && t.ready && document.fonts.ready.then(() => {
      this.viewState.mustMeasureContent = "refresh", this.requestMeasure();
    });
  }
  dispatch(...e) {
    let t = e.length == 1 && e[0] instanceof Z ? e : e.length == 1 && Array.isArray(e[0]) ? e[0] : [this.state.update(...e)];
    this.dispatchTransactions(t, this);
  }
  /**
  Update the view for the given array of transactions. This will
  update the visible document and selection to match the state
  produced by the transactions, and notify view plugins of the
  change. You should usually call
  [`dispatch`](https://codemirror.net/6/docs/ref/#view.EditorView.dispatch) instead, which uses this
  as a primitive.
  */
  update(e) {
    if (this.updateState != 0)
      throw new Error("Calls to EditorView.update are not allowed while an update is in progress");
    let t = !1, i = !1, n, r = this.state;
    for (let u of e) {
      if (u.startState != r)
        throw new RangeError("Trying to update state with a transaction that doesn't start from the previous state.");
      r = u.state;
    }
    if (this.destroyed) {
      this.viewState.state = r;
      return;
    }
    let o = this.hasFocus, l = 0, a = null;
    e.some((u) => u.annotation(xa)) ? (this.inputState.notifiedFocused = o, l = 1) : o != this.inputState.notifiedFocused && (this.inputState.notifiedFocused = o, a = ba(r, o), a || (l = 1));
    let h = this.observer.delayedAndroidKey, f = null;
    if (h ? (this.observer.clearDelayedAndroidKey(), f = this.observer.readChange()) : this.observer.delayedFlush > -1 ? (this.observer.clearDelayedFlush(), f = this.observer.readChange()) : this.observer.clear(), (f && !this.state.doc.eq(r.doc) || !this.state.selection.eq(r.selection)) && (f = null), r.facet(z.phrases) != this.state.facet(z.phrases))
      return this.setState(r);
    n = un.create(this, r, e), n.flags |= l;
    let c = this.viewState.scrollTarget;
    try {
      this.updateState = 2;
      for (let u of e) {
        if (c && (c = c.map(u.changes)), u.scrollIntoView) {
          let { main: d } = u.state.selection, { x: p, y: g } = this.state.facet(A.cursorScrollMargin);
          c = new Vt(d.empty ? d : y.cursor(d.head, d.head > d.anchor ? -1 : 1), "nearest", "nearest", g, p);
        }
        for (let d of u.effects)
          d.is(Bi) && (c = d.value.clip(this.state));
      }
      this.viewState.update(n, c), this.bidiCache = On.update(this.bidiCache, n.changes), n.empty || (this.updatePlugins(n), this.inputState.update(n)), t = this.docView.update(n), this.state.facet(ri) != this.styleModules && this.mountStyles(), i = this.updateAttrs(), this.showAnnouncements(e), this.docView.updateSelection(t, e.some((u) => u.isUserEvent("select.pointer")));
    } finally {
      this.updateState = 0;
    }
    if (n.startState.facet(Ii) != n.state.facet(Ii) && this.viewState.setMustMeasure(), (t || i || c || this.viewState.mustEnforceCursorAssoc || this.viewState.mustMeasureContent) && this.requestMeasure(), t && this.docViewUpdate(), !n.empty)
      for (let u of this.state.facet(zs))
        try {
          u(n);
        } catch (d) {
          Ie(this.state, d, "update listener");
        }
    (a || f) && Promise.resolve().then(() => {
      a && this.state == a.startState && this.dispatch(a), f && !da(this, f) && h.force && Lt(this.contentDOM, h.key, h.keyCode);
    });
  }
  /**
  Reset the view to the given state. (This will cause the entire
  document to be redrawn and all view plugins to be reinitialized,
  so you should probably only use it when the new state isn't
  derived from the old state. Otherwise, use
  [`dispatch`](https://codemirror.net/6/docs/ref/#view.EditorView.dispatch) instead.)
  */
  setState(e) {
    if (this.updateState != 0)
      throw new Error("Calls to EditorView.setState are not allowed while an update is in progress");
    if (this.destroyed) {
      this.viewState.state = e;
      return;
    }
    this.updateState = 2;
    let t = this.hasFocus;
    try {
      for (let i of this.plugins)
        i.destroy(this);
      this.viewState = new So(this, e), this.plugins = e.facet(Dt).map((i) => new Un(i)), this.pluginMap.clear();
      for (let i of this.plugins)
        i.update(this);
      this.docView.destroy(), this.docView = new so(this), this.inputState.ensureHandlers(this.plugins), this.mountStyles(), this.updateAttrs(), this.bidiCache = [];
    } finally {
      this.updateState = 0;
    }
    t && this.focus(), this.requestMeasure();
  }
  updatePlugins(e) {
    let t = e.startState.facet(Dt), i = e.state.facet(Dt);
    if (t != i) {
      let n = [];
      for (let r of i) {
        let o = t.indexOf(r);
        if (o < 0)
          n.push(new Un(r));
        else {
          let l = this.plugins[o];
          l.mustUpdate = e, n.push(l);
        }
      }
      for (let r of this.plugins)
        r.mustUpdate != e && r.destroy(this);
      this.plugins = n, this.pluginMap.clear();
    } else
      for (let n of this.plugins)
        n.mustUpdate = e;
    for (let n = 0; n < this.plugins.length; n++)
      this.plugins[n].update(this);
    t != i && this.inputState.ensureHandlers(this.plugins);
  }
  docViewUpdate() {
    for (let e of this.plugins) {
      let t = e.value;
      if (t && t.docViewUpdate)
        try {
          t.docViewUpdate(this);
        } catch (i) {
          Ie(this.state, i, "doc view update listener");
        }
    }
  }
  /**
  @internal
  */
  measure(e = !0) {
    if (this.destroyed)
      return;
    if (this.measureScheduled > -1 && this.win.cancelAnimationFrame(this.measureScheduled), this.observer.delayedAndroidKey) {
      this.measureScheduled = -1, this.requestMeasure();
      return;
    }
    this.measureScheduled = 0, e && this.observer.forceFlush();
    let t = null, i = this.viewState.scrollParent, n = this.viewState.getScrollOffset(), { scrollAnchorPos: r, scrollAnchorHeight: o, scaleY: l } = this.viewState;
    Math.abs(n - this.viewState.scrollOffset) > 1 && (o = -1), this.viewState.scrollAnchorHeight = -1;
    try {
      for (let a = 0; ; a++) {
        if (o < 0) {
          if (Ll(i || this.win))
            r = -1, o = this.viewState.heightMap.height / this.viewState.scaleY;
          else {
            let p = this.viewState.scrollAnchorAt(n);
            r = p.from, o = p.top;
          }
          l = this.viewState.scaleY;
        }
        this.updateState = 1;
        let h = this.viewState.measure();
        if (!h && !this.measureRequests.length && this.viewState.scrollTarget == null)
          break;
        if (a > 5) {
          console.warn(this.measureRequests.length ? "Measure loop restarted more than 5 times" : "Viewport failed to stabilize");
          break;
        }
        let f = [];
        h & 4 || ([this.measureRequests, f] = [f, this.measureRequests]);
        let c = f.map((p) => {
          try {
            return p.read(this);
          } catch (g) {
            return Ie(this.state, g), wo;
          }
        }), u = un.create(this, this.state, []), d = !1;
        u.flags |= h, t ? t.flags |= h : t = u, this.updateState = 2, u.empty || (this.updatePlugins(u), this.inputState.update(u), this.updateAttrs(), d = this.docView.update(u), d && this.docViewUpdate());
        for (let p = 0; p < f.length; p++)
          if (c[p] != wo)
            try {
              let g = f[p];
              g.write && g.write(c[p], this);
            } catch (g) {
              Ie(this.state, g);
            }
        if (d && this.docView.updateSelection(!0), !u.viewportChanged && this.measureRequests.length == 0) {
          if (this.viewState.editorHeight)
            if (this.viewState.scrollTarget) {
              this.docView.scrollIntoView(this.viewState.scrollTarget), this.viewState.scrollTarget = null, o = -1;
              continue;
            } else {
              let g = (r < 0 ? this.viewState.heightMap.height : this.viewState.lineBlockAt(r).top) / this.viewState.scaleY - o / l;
              if ((g > 1 || g < -1) && !(T.ios && this.inputState.lastIOSMomentumScroll > Date.now() - 100) && (i == this.scrollDOM || this.hasFocus || Math.max(this.inputState.lastWheelEvent, this.inputState.lastTouchTime) > Date.now() - 100)) {
                n = n + g, i ? r < 0 ? i.scrollTop = i.scrollHeight : i.scrollTop += g : this.win.scrollBy(0, g), o = -1;
                continue;
              }
            }
          break;
        }
      }
    } finally {
      this.updateState = 0, this.measureScheduled = -1;
    }
    if (t && !t.empty)
      for (let a of this.state.facet(zs))
        a(t);
  }
  /**
  Get the CSS classes for the currently active editor themes.
  */
  get themeClasses() {
    return Us + " " + (this.state.facet(Fs) ? Qa : Ta) + " " + this.state.facet(Ii);
  }
  updateAttrs() {
    let e = vo(this, na, {
      class: "cm-editor" + (this.hasFocus ? " cm-focused " : " ") + this.themeClasses
    }), t = {
      spellcheck: "false",
      autocorrect: "off",
      autocapitalize: "off",
      writingsuggestions: "false",
      translate: "no",
      contenteditable: this.state.facet(et) ? "true" : "false",
      class: "cm-content",
      style: `${T.tabSize}: ${this.state.tabSize}`,
      role: "textbox",
      "aria-multiline": "true"
    };
    this.state.readOnly && (t["aria-readonly"] = "true"), vo(this, Or, t);
    let i = this.observer.ignore(() => {
      let n = Kr(this.contentDOM, this.contentAttrs, t), r = Kr(this.dom, this.editorAttrs, e);
      return n || r;
    });
    return this.editorAttrs = e, this.contentAttrs = t, i;
  }
  showAnnouncements(e) {
    let t = !0;
    for (let i of e)
      for (let n of i.effects)
        if (n.is(A.announce)) {
          t && (this.announceDOM.textContent = "", this.win.clearTimeout(this.clearAnnouncement), this.clearAnnouncement = this.win.setTimeout(() => {
            this.announceDOM.textContent = " ";
          }, 200), t = !1);
          let r = this.announceDOM.appendChild(document.createElement("div"));
          r.textContent = n.value;
        }
  }
  mountStyles() {
    this.styleModules = this.state.facet(ri);
    let e = this.state.facet(A.cspNonce);
    dt.mount(this.root, this.styleModules.concat(Vc).reverse(), e ? { nonce: e } : void 0);
  }
  readMeasured() {
    if (this.updateState == 2)
      throw new Error("Reading the editor layout isn't allowed during an update");
    this.updateState == 0 && this.measureScheduled > -1 && this.measure(!1);
  }
  /**
  Schedule a layout measurement, optionally providing callbacks to
  do custom DOM measuring followed by a DOM write phase. Using
  this is preferable to reading DOM layout directly from, for
  example, an event handler, because it'll make sure measuring and
  drawing done by other components is synchronized, avoiding
  unnecessary DOM layout computations.
  */
  requestMeasure(e) {
    if (this.measureScheduled < 0 && (this.measureScheduled = this.win.requestAnimationFrame(() => this.measure())), e) {
      if (this.measureRequests.indexOf(e) > -1)
        return;
      if (e.key != null) {
        for (let t = 0; t < this.measureRequests.length; t++)
          if (this.measureRequests[t].key === e.key) {
            this.measureRequests[t] = e;
            return;
          }
      }
      this.measureRequests.push(e);
    }
  }
  /**
  Get the value of a specific plugin, if present. Note that
  plugins that crash can be dropped from a view, so even when you
  know you registered a given plugin, it is recommended to check
  the return value of this method.
  */
  plugin(e) {
    let t = this.pluginMap.get(e);
    return (t === void 0 || t && t.plugin != e) && this.pluginMap.set(e, t = this.plugins.find((i) => i.plugin == e) || null), t && t.update(this).value;
  }
  /**
  The top position of the document, in screen coordinates. This
  may be negative when the editor is scrolled down. Points
  directly to the top of the first line, not above the padding.
  */
  get documentTop() {
    return this.contentDOM.getBoundingClientRect().top + this.viewState.paddingTop;
  }
  /**
  Reports the padding above and below the document.
  */
  get documentPadding() {
    return { top: this.viewState.paddingTop, bottom: this.viewState.paddingBottom };
  }
  /**
  If the editor is transformed with CSS, this provides the scale
  along the X axis. Otherwise, it will just be 1. Note that
  transforms other than translation and scaling are not supported.
  */
  get scaleX() {
    return this.viewState.scaleX;
  }
  /**
  Provide the CSS transformed scale along the Y axis.
  */
  get scaleY() {
    return this.viewState.scaleY;
  }
  /**
  Find the text line or block widget at the given vertical
  position (which is interpreted as relative to the [top of the
  document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop)).
  */
  elementAtHeight(e) {
    return this.readMeasured(), this.viewState.elementAtHeight(e);
  }
  /**
  Find the line block (see
  [`lineBlockAt`](https://codemirror.net/6/docs/ref/#view.EditorView.lineBlockAt)) at the given
  height, again interpreted relative to the [top of the
  document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop).
  */
  lineBlockAtHeight(e) {
    return this.readMeasured(), this.viewState.lineBlockAtHeight(e);
  }
  /**
  Get the extent and vertical position of all [line
  blocks](https://codemirror.net/6/docs/ref/#view.EditorView.lineBlockAt) in the viewport. Positions
  are relative to the [top of the
  document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop);
  */
  get viewportLineBlocks() {
    return this.viewState.viewportLines;
  }
  /**
  Find the line block around the given document position. A line
  block is a range delimited on both sides by either a
  non-[hidden](https://codemirror.net/6/docs/ref/#view.Decoration^replace) line break, or the
  start/end of the document. It will usually just hold a line of
  text, but may be broken into multiple textblocks by block
  widgets.
  */
  lineBlockAt(e) {
    return this.viewState.lineBlockAt(e);
  }
  /**
  The editor's total content height.
  */
  get contentHeight() {
    return this.viewState.contentHeight;
  }
  /**
  Move a cursor position by [grapheme
  cluster](https://codemirror.net/6/docs/ref/#state.findClusterBreak). `forward` determines whether
  the motion is away from the line start, or towards it. In
  bidirectional text, the line is traversed in visual order, using
  the editor's [text direction](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection).
  When the start position was the last one on the line, the
  returned position will be across the line break. If there is no
  further line, the original position is returned.
  
  By default, this method moves over a single cluster. The
  optional `by` argument can be used to move across more. It will
  be called with the first cluster as argument, and should return
  a predicate that determines, for each subsequent cluster,
  whether it should also be moved over.
  */
  moveByChar(e, t, i) {
    return Yn(this, e, ro(this, e, t, i));
  }
  /**
  Move a cursor position across the next group of either
  [letters](https://codemirror.net/6/docs/ref/#state.EditorState.charCategorizer) or non-letter
  non-whitespace characters.
  */
  moveByGroup(e, t) {
    return Yn(this, e, ro(this, e, t, (i) => ec(this, e.head, i)));
  }
  /**
  **\[DEPRECATED]** Get the cursor position visually at the start
  or end of a line.
  */
  visualLineSide(e, t) {
    return t ? y.cursor(e.to, 1) : y.cursor(e.from, -1);
  }
  /**
  Move to the next line boundary in the given direction. If
  `includeWrap` is true, line wrapping is on, and there is a
  further wrap point on the current line, the wrap point will be
  returned. Otherwise this function will return the start or end
  of the line.
  */
  moveToLineBoundary(e, t, i = !0) {
    return Jf(this, e, t, i);
  }
  /**
  Move a cursor position vertically. When `distance` isn't given,
  it defaults to moving to the next line (including wrapped
  lines). Otherwise, `distance` should provide a positive distance
  in pixels.
  
  When `start` has a
  [`goalColumn`](https://codemirror.net/6/docs/ref/#state.SelectionRange.goalColumn), the vertical
  motion will use that as a target horizontal position. Otherwise,
  the cursor's own horizontal position is used. The returned
  cursor will have its goal column set to whichever column was
  used.
  */
  moveVertically(e, t, i) {
    return Yn(this, e, tc(this, e, t, i));
  }
  /**
  Find the DOM parent node and offset (child offset if `node` is
  an element, character offset when it is a text node) at the
  given document position.
  
  Note that for positions that aren't currently in
  `visibleRanges`, the resulting DOM position isn't necessarily
  meaningful (it may just point before or after a placeholder
  element).
  */
  domAtPos(e, t = 1) {
    return this.docView.domAtPos(e, t);
  }
  /**
  Find the document position at the given DOM node. Can be useful
  for associating positions with DOM events. Will raise an error
  when `node` isn't part of the editor content.
  */
  posAtDOM(e, t = 0) {
    return this.docView.posFromDOM(e, t);
  }
  posAtCoords(e, t = !0) {
    this.readMeasured();
    let i = Is(this, e, t);
    return i && i.pos;
  }
  posAndSideAtCoords(e, t = !0) {
    return this.readMeasured(), Is(this, e, t);
  }
  /**
  Get the screen coordinates at the given document position.
  `side` determines whether the coordinates are based on the
  element before (-1) or after (1) the position (if no element is
  available on the given side, the method will transparently use
  another strategy to get reasonable coordinates).
  */
  coordsAtPos(e, t = 1) {
    this.readMeasured();
    let i = this.state.doc.lineAt(e), n = this.bidiSpans(i), r = n[Ve.find(n, e - i.from, -1, t)];
    return i.length && (e == i.from && t < 0 || e == i.to && t > 0) && r.dir != this.textDirectionAt(i.from) && (e == i.to ? (e = i.from + r.from, t = 1) : (e = i.from + r.to, t = -1)), this.docView.coordsAt(e, t, r.dir == U.RTL);
  }
  /**
  Return the rectangle around a given character. If `pos` does not
  point in front of a character that is in the viewport and
  rendered (i.e. not replaced, not a line break), this will return
  null. For space characters that are a line wrap point, this will
  return the position before the line break.
  */
  coordsForChar(e) {
    return this.readMeasured(), this.docView.coordsForChar(e);
  }
  /**
  The default width of a character in the editor. May not
  accurately reflect the width of all characters (given variable
  width fonts or styling of invididual ranges).
  */
  get defaultCharacterWidth() {
    return this.viewState.heightOracle.charWidth;
  }
  /**
  The default height of a line in the editor. May not be accurate
  for all lines.
  */
  get defaultLineHeight() {
    return this.viewState.heightOracle.lineHeight;
  }
  /**
  The text direction
  ([`direction`](https://developer.mozilla.org/en-US/docs/Web/CSS/direction)
  CSS property) of the editor's content element.
  */
  get textDirection() {
    return this.viewState.defaultTextDirection;
  }
  /**
  Find the text direction of the block at the given position, as
  assigned by CSS. If
  [`perLineTextDirection`](https://codemirror.net/6/docs/ref/#view.EditorView^perLineTextDirection)
  isn't enabled, or the given position is outside of the viewport,
  this will always return the same as
  [`textDirection`](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection). Note that
  this may trigger a DOM layout.
  */
  textDirectionAt(e) {
    return !this.state.facet(Jl) || e < this.viewport.from || e > this.viewport.to ? this.textDirection : (this.readMeasured(), this.docView.textDirectionAt(e));
  }
  /**
  Whether this editor [wraps lines](https://codemirror.net/6/docs/ref/#view.EditorView.lineWrapping)
  (as determined by the
  [`white-space`](https://developer.mozilla.org/en-US/docs/Web/CSS/white-space)
  CSS property of its content element).
  */
  get lineWrapping() {
    return this.viewState.heightOracle.lineWrapping;
  }
  /**
  Returns the bidirectional text structure of the given line
  (which should be in the current document) as an array of span
  objects. The order of these spans matches the [text
  direction](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection)—if that is
  left-to-right, the leftmost spans come first, otherwise the
  rightmost spans come first.
  */
  bidiSpans(e) {
    if (e.length > Fc)
      return Fl(e.length);
    let t = this.textDirectionAt(e.from), i;
    for (let r of this.bidiCache)
      if (r.from == e.from && r.dir == t && (r.fresh || _l(r.isolates, i = to(this, e))))
        return r.order;
    i || (i = to(this, e));
    let n = Qf(e.text, t, i);
    return this.bidiCache.push(new On(e.from, e.to, t, i, !0, n)), n;
  }
  /**
  Check whether the editor has focus.
  */
  get hasFocus() {
    var e;
    return (this.dom.ownerDocument.hasFocus() || T.safari && ((e = this.inputState) === null || e === void 0 ? void 0 : e.lastContextMenu) > Date.now() - 3e4) && this.root.activeElement == this.contentDOM;
  }
  /**
  Put focus on the editor.
  */
  focus() {
    this.observer.ignore(() => {
      zl(this.contentDOM), this.docView.updateSelection();
    });
  }
  /**
  Update the [root](https://codemirror.net/6/docs/ref/##view.EditorViewConfig.root) in which the editor lives. This is only
  necessary when moving the editor's existing DOM to a new window or shadow root.
  */
  setRoot(e) {
    this._root != e && (this._root = e, this.observer.setWindow((e.nodeType == 9 ? e : e.ownerDocument).defaultView || window), this.mountStyles());
  }
  /**
  Clean up this editor view, removing its element from the
  document, unregistering event handlers, and notifying
  plugins. The view instance can no longer be used after
  calling this.
  */
  destroy() {
    this.root.activeElement == this.contentDOM && this.contentDOM.blur();
    for (let e of this.plugins)
      e.destroy(this);
    this.plugins = [], this.inputState.destroy(), this.docView.destroy(), this.dom.remove(), this.observer.destroy(), this.win.clearTimeout(this.clearAnnouncement), this.measureScheduled > -1 && this.win.cancelAnimationFrame(this.measureScheduled), this.destroyed = !0;
  }
  /**
  Returns an effect that can be
  [added](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) to a transaction to
  cause it to scroll the given position or range into view.
  */
  static scrollIntoView(e, t = {}) {
    var i, n, r, o;
    return Bi.of(new Vt(typeof e == "number" ? y.cursor(e) : e, (i = t.y) !== null && i !== void 0 ? i : "nearest", (n = t.x) !== null && n !== void 0 ? n : "nearest", (r = t.yMargin) !== null && r !== void 0 ? r : 5, (o = t.xMargin) !== null && o !== void 0 ? o : 5));
  }
  /**
  Return an effect that resets the editor to its current (at the
  time this method was called) scroll position. Note that this
  only affects the editor's own scrollable element, not parents.
  See also
  [`EditorViewConfig.scrollTo`](https://codemirror.net/6/docs/ref/#view.EditorViewConfig.scrollTo).
  
  The effect should be used with a document identical to the one
  it was created for. Failing to do so is not an error, but may
  not scroll to the expected position. You can
  [map](https://codemirror.net/6/docs/ref/#state.StateEffect.map) the effect to account for changes.
  */
  scrollSnapshot() {
    let { scrollTop: e, scrollLeft: t } = this.scrollDOM, i = this.viewState.scrollAnchorAt(e);
    return Bi.of(new Vt(y.cursor(i.from), "start", "start", i.top - e, t, !0));
  }
  /**
  Enable or disable tab-focus mode, which disables key bindings
  for Tab and Shift-Tab, letting the browser's default
  focus-changing behavior go through instead. This is useful to
  prevent trapping keyboard users in your editor.
  
  Without argument, this toggles the mode. With a boolean, it
  enables (true) or disables it (false). Given a number, it
  temporarily enables the mode until that number of milliseconds
  have passed or another non-Tab key is pressed.
  */
  setTabFocusMode(e) {
    e == null ? this.inputState.tabFocusMode = this.inputState.tabFocusMode < 0 ? 0 : -1 : typeof e == "boolean" ? this.inputState.tabFocusMode = e ? 0 : -1 : this.inputState.tabFocusMode != 0 && (this.inputState.tabFocusMode = Date.now() + e);
  }
  /**
  Returns an extension that can be used to add DOM event handlers.
  The value should be an object mapping event names to handler
  functions. For any given event, such functions are ordered by
  extension precedence, and the first handler to return true will
  be assumed to have handled that event, and no other handlers or
  built-in behavior will be activated for it. These are registered
  on the [content element](https://codemirror.net/6/docs/ref/#view.EditorView.contentDOM), except
  for `scroll` handlers, which will be called any time the
  editor's [scroll element](https://codemirror.net/6/docs/ref/#view.EditorView.scrollDOM) or one of
  its parent nodes is scrolled.
  */
  static domEventHandlers(e) {
    return Ce.define(() => ({}), { eventHandlers: e });
  }
  /**
  Create an extension that registers DOM event observers. Contrary
  to event [handlers](https://codemirror.net/6/docs/ref/#view.EditorView^domEventHandlers),
  observers can't be prevented from running by a higher-precedence
  handler returning true. They also don't prevent other handlers
  and observers from running when they return true, and should not
  call `preventDefault`.
  */
  static domEventObservers(e) {
    return Ce.define(() => ({}), { eventObservers: e });
  }
  /**
  Create a theme extension. The first argument can be a
  [`style-mod`](https://code.haverbeke.berlin/marijn/style-mod#documentation)
  style spec providing the styles for the theme. These will be
  prefixed with a generated class for the style.
  
  Because the selectors will be prefixed with a scope class, rule
  that directly match the editor's [wrapper
  element](https://codemirror.net/6/docs/ref/#view.EditorView.dom)—to which the scope class will be
  added—need to be explicitly differentiated by adding an `&` to
  the selector for that element—for example
  `&.cm-focused`.
  
  When `dark` is set to true, the theme will be marked as dark,
  which will cause the `&dark` rules from [base
  themes](https://codemirror.net/6/docs/ref/#view.EditorView^baseTheme) to be used (as opposed to
  `&light` when a light theme is active).
  */
  static theme(e, t) {
    let i = dt.newName(), n = [Ii.of(i), ri.of(Gs(`.${i}`, e))];
    return t && t.dark && n.push(Fs.of(!0)), n;
  }
  /**
  Create an extension that adds styles to the base theme. Like
  with [`theme`](https://codemirror.net/6/docs/ref/#view.EditorView^theme), use `&` to indicate the
  place of the editor wrapper element when directly targeting
  that. You can also use `&dark` or `&light` instead to only
  target editors with a dark or light theme.
  */
  static baseTheme(e) {
    return vi.lowest(ri.of(Gs("." + Us, e, Pa)));
  }
  /**
  Retrieve an editor view instance from the view's DOM
  representation.
  */
  static findFromDOM(e) {
    var t;
    let i = e.querySelector(".cm-content"), n = i && Y.get(i) || Y.get(e);
    return ((t = n == null ? void 0 : n.root) === null || t === void 0 ? void 0 : t.view) || null;
  }
}
A.styleModule = ri;
A.inputHandler = Zl;
A.clipboardInputFilter = gr;
A.clipboardOutputFilter = mr;
A.scrollHandler = ta;
A.focusChangeEffect = Kl;
A.perLineTextDirection = Jl;
A.exceptionSink = Yl;
A.updateListener = zs;
A.editable = et;
A.mouseSelectionStyle = jl;
A.dragMovesSelection = Hl;
A.clickAddsSelectionRange = Gl;
A.decorations = Rn;
A.blockWrappers = sa;
A.outerDecorations = yr;
A.atomicRanges = Ai;
A.bidiIsolatedRanges = ra;
A.cursorScrollMargin = /* @__PURE__ */ Q.define({
  combine: (s) => {
    let e = 5, t = 5;
    for (let i of s)
      typeof i == "number" ? e = t = i : { x: e, y: t } = i;
    return { x: e, y: t };
  }
});
A.coveredMargins = aa;
A.scrollMargins = la;
A.darkTheme = Fs;
A.cspNonce = /* @__PURE__ */ Q.define({ combine: (s) => s.length ? s[0] : "" });
A.contentAttributes = Or;
A.editorAttributes = na;
A.lineWrapping = /* @__PURE__ */ A.contentAttributes.of({ class: "cm-lineWrapping" });
A.announce = /* @__PURE__ */ F.define();
const Fc = 4096, wo = {};
class On {
  constructor(e, t, i, n, r, o) {
    this.from = e, this.to = t, this.dir = i, this.isolates = n, this.fresh = r, this.order = o;
  }
  static update(e, t) {
    if (t.empty && !e.some((r) => r.fresh))
      return e;
    let i = [], n = e.length ? e[e.length - 1].dir : U.LTR;
    for (let r = Math.max(0, e.length - 10); r < e.length; r++) {
      let o = e[r];
      o.dir == n && !t.touchesRange(o.from, o.to) && i.push(new On(t.mapPos(o.from, 1), t.mapPos(o.to, -1), o.dir, o.isolates, !1, o.order));
    }
    return i;
  }
}
function vo(s, e, t) {
  for (let i = s.state.facet(e), n = i.length - 1; n >= 0; n--) {
    let r = i[n], o = typeof r == "function" ? r(s) : r;
    o && ur(o, t);
  }
  return t;
}
const Uc = T.mac ? "mac" : T.windows ? "win" : T.linux ? "linux" : "key";
function Gc(s, e) {
  const t = s.split(/-(?!$)/);
  let i = t[t.length - 1];
  i == "Space" && (i = " ");
  let n, r, o, l;
  for (let a = 0; a < t.length - 1; ++a) {
    const h = t[a];
    if (/^(cmd|meta|m)$/i.test(h))
      l = !0;
    else if (/^a(lt)?$/i.test(h))
      n = !0;
    else if (/^(c|ctrl|control)$/i.test(h))
      r = !0;
    else if (/^s(hift)?$/i.test(h))
      o = !0;
    else if (/^mod$/i.test(h))
      e == "mac" ? l = !0 : r = !0;
    else
      throw new Error("Unrecognized modifier name: " + h);
  }
  return n && (i = "Alt-" + i), r && (i = "Ctrl-" + i), l && (i = "Meta-" + i), o && (i = "Shift-" + i), i;
}
function Ni(s, e, t) {
  return e.altKey && (s = "Alt-" + s), e.ctrlKey && (s = "Ctrl-" + s), e.metaKey && (s = "Meta-" + s), t !== !1 && e.shiftKey && (s = "Shift-" + s), s;
}
const Hc = /* @__PURE__ */ vi.default(/* @__PURE__ */ A.domEventHandlers({
  keydown(s, e) {
    return Kc(jc(e.state), s, e, "editor");
  }
})), br = /* @__PURE__ */ Q.define({ enables: Hc }), To = /* @__PURE__ */ new WeakMap();
function jc(s) {
  let e = s.facet(br), t = To.get(e);
  return t || To.set(e, t = Zc(e.reduce((i, n) => i.concat(n), []))), t;
}
let ft = null;
const Yc = 4e3;
function Zc(s, e = Uc) {
  let t = /* @__PURE__ */ Object.create(null), i = /* @__PURE__ */ Object.create(null), n = (o, l) => {
    let a = i[o];
    if (a == null)
      i[o] = l;
    else if (a != l)
      throw new Error("Key binding " + o + " is used both as a regular binding and as a multi-stroke prefix");
  }, r = (o, l, a, h, f) => {
    var c, u;
    let d = t[o] || (t[o] = /* @__PURE__ */ Object.create(null)), p = l.split(/ (?!$)/).map((O) => Gc(O, e));
    for (let O = 1; O < p.length; O++) {
      let P = p.slice(0, O).join(" ");
      n(P, !0), d[P] || (d[P] = {
        preventDefault: !0,
        stopPropagation: !1,
        run: [(b) => {
          let R = ft = { view: b, prefix: P, scope: o };
          return setTimeout(() => {
            ft == R && (ft = null);
          }, Yc), !0;
        }]
      });
    }
    let g = p.join(" ");
    n(g, !1);
    let m = d[g] || (d[g] = {
      preventDefault: !1,
      stopPropagation: !1,
      run: ((u = (c = d._any) === null || c === void 0 ? void 0 : c.run) === null || u === void 0 ? void 0 : u.slice()) || []
    });
    a && m.run.push(a), h && (m.preventDefault = !0), f && (m.stopPropagation = !0);
  };
  for (let o of s) {
    let l = o.scope ? o.scope.split(" ") : ["editor"];
    if (o.any)
      for (let h of l) {
        let f = t[h] || (t[h] = /* @__PURE__ */ Object.create(null));
        f._any || (f._any = { preventDefault: !1, stopPropagation: !1, run: [] });
        let { any: c } = o;
        for (let u in f)
          f[u].run.push((d) => c(d, Hs));
      }
    let a = o[e] || o.key;
    if (a)
      for (let h of l)
        r(h, a, o.run, o.preventDefault, o.stopPropagation), o.shift && r(h, "Shift-" + a, o.shift, o.preventDefault, o.stopPropagation);
  }
  return t;
}
let Hs = null;
function Kc(s, e, t, i) {
  Hs = e;
  let n = cf(e), r = Uh(n, 0), o = Gh(r) == n.length && n != " ", l = "", a = !1, h = !1, f = !1;
  ft && ft.view == t && ft.scope == i && (l = ft.prefix + " ", ma.indexOf(e.keyCode) < 0 && (h = !0, ft = null));
  let c = /* @__PURE__ */ new Set(), u = (m) => {
    if (m) {
      for (let O of m.run)
        if (!c.has(O) && (c.add(O), O(t)))
          return m.stopPropagation && (f = !0), !0;
      m.preventDefault && (m.stopPropagation && (f = !0), h = !0);
    }
    return !1;
  }, d = s[i], p, g;
  return d && (u(d[l + Ni(n, e, !o)]) ? a = !0 : o && (e.altKey || e.metaKey || e.ctrlKey) && // Ctrl-Alt may be used for AltGr on Windows
  !(T.windows && e.ctrlKey && e.altKey) && // Alt-combinations on macOS tend to be typed characters
  !(T.mac && e.altKey && !(e.ctrlKey || e.metaKey)) && (p = pt[e.keyCode]) && p != n ? (u(d[l + Ni(p, e, !0)]) || e.shiftKey && (g = gi[e.keyCode]) != n && g != p && u(d[l + Ni(g, e, !1)])) && (a = !0) : o && e.shiftKey && u(d[l + Ni(n, e, !0)]) && (a = !0), !a && u(d._any) && (a = !0)), h && (a = !0), a && f && e.stopPropagation(), Hs = null, a;
}
class vt {
  /**
  Create a marker with the given class and dimensions. If `width`
  is null, the DOM element will get no width style.
  */
  constructor(e, t, i, n, r) {
    this.className = e, this.left = t, this.top = i, this.width = n, this.height = r;
  }
  draw() {
    let e = document.createElement("div");
    return e.className = this.className, this.adjust(e), e;
  }
  update(e, t) {
    return t.className != this.className ? !1 : (this.adjust(e), !0);
  }
  adjust(e) {
    e.style.left = this.left + "px", e.style.top = this.top + "px", this.width != null && (e.style.width = this.width + "px"), e.style.height = this.height + "px";
  }
  eq(e) {
    return this.left == e.left && this.top == e.top && this.width == e.width && this.height == e.height && this.className == e.className;
  }
  /**
  Create a set of rectangles for the given selection range,
  assigning them theclass`className`. Will create a single
  rectangle for empty ranges, and a set of selection-style
  rectangles covering the range's content (in a bidi-aware
  way) for non-empty ones.
  */
  static forRange(e, t, i) {
    if (i.empty) {
      let n = e.coordsAtPos(i.head, i.assoc || 1);
      if (!n)
        return [];
      let r = Aa(e);
      return [new vt(t, n.left - r.left, n.top - r.top, null, n.bottom - n.top)];
    } else
      return Jc(e, t, i);
  }
}
function Aa(s) {
  let e = s.scrollDOM.getBoundingClientRect();
  return { left: (s.textDirection == U.LTR ? e.left : e.right - s.scrollDOM.clientWidth * s.scaleX) - s.scrollDOM.scrollLeft * s.scaleX, top: e.top - s.scrollDOM.scrollTop * s.scaleY };
}
function Qo(s, e, t, i) {
  let n = s.coordsAtPos(e, t * 2);
  if (!n)
    return i;
  let r = s.dom.getBoundingClientRect(), o = (n.top + n.bottom) / 2, l = s.posAtCoords({ x: r.left + 1, y: o }), a = s.posAtCoords({ x: r.right - 1, y: o });
  return l == null || a == null ? i : { from: Math.max(i.from, Math.min(l, a)), to: Math.min(i.to, Math.max(l, a)) };
}
function Jc(s, e, t) {
  if (t.to <= s.viewport.from || t.from >= s.viewport.to)
    return [];
  let i = Math.max(t.from, s.viewport.from), n = Math.min(t.to, s.viewport.to), r = s.textDirection == U.LTR, o = s.contentDOM, l = o.getBoundingClientRect(), a = Aa(s), h = o.querySelector(".cm-line"), f = h && window.getComputedStyle(h), c = l.left + (f ? parseInt(f.paddingLeft) + Math.min(0, parseInt(f.textIndent)) : 0), u = l.right - (f ? parseInt(f.paddingRight) : 0), d = Vs(s, i, 1), p = Vs(s, n, -1), g = d.type == se.Text ? d : null, m = p.type == se.Text ? p : null;
  if (g && (s.lineWrapping || d.widgetLineBreaks) && (g = Qo(s, i, 1, g)), m && (s.lineWrapping || p.widgetLineBreaks) && (m = Qo(s, n, -1, m)), g && m && g.from == m.from && g.to == m.to)
    return P(b(t.from, t.to, g));
  {
    let w = g ? b(t.from, null, g) : R(d, !1), k = m ? b(null, t.to, m) : R(p, !0), x = [];
    return (g || d).to < (m || p).from - (g && m ? 1 : 0) || d.widgetLineBreaks > 1 && w.bottom + s.defaultLineHeight / 2 < k.top ? x.push(O(c, w.bottom, u, k.top)) : w.bottom < k.top && s.elementAtHeight((w.bottom + k.top) / 2).type == se.Text && (w.bottom = k.top = (w.bottom + k.top) / 2), P(w).concat(x).concat(P(k));
  }
  function O(w, k, x, M) {
    return new vt(e, w - a.left, k - a.top, Math.max(0, x - w), M - k);
  }
  function P({ top: w, bottom: k, horizontal: x }) {
    let M = [];
    for (let E = 0; E < x.length; E += 2)
      M.push(O(x[E], w, x[E + 1], k));
    return M;
  }
  function b(w, k, x) {
    let M = 1e9, E = -1e9, N = [];
    function $(B, L, he, te, rt) {
      let J = s.coordsAtPos(B, B == x.to ? -2 : 2), Oe = s.coordsAtPos(he, he == x.from ? 2 : -2);
      !J || !Oe || (M = Math.min(J.top, Oe.top, M), E = Math.max(J.bottom, Oe.bottom, E), rt == U.LTR ? N.push(r && L ? c : J.left, r && te ? u : Oe.right) : N.push(!r && te ? c : Oe.left, !r && L ? u : J.right));
    }
    let C = w ?? x.from, V = k ?? x.to;
    for (let B of s.visibleRanges)
      if (B.to > C && B.from < V)
        for (let L = Math.max(B.from, C), he = Math.min(B.to, V); ; ) {
          let te = s.state.doc.lineAt(L);
          for (let rt of s.bidiSpans(te)) {
            let J = rt.from + te.from, Oe = rt.to + te.from;
            if (J >= he)
              break;
            Oe > L && $(Math.max(J, L), w == null && J <= C, Math.min(Oe, he), k == null && Oe >= V, rt.dir);
          }
          if (L = te.to + 1, L >= he)
            break;
        }
    return N.length == 0 && $(C, w == null, V, k == null, s.textDirection), { top: M, bottom: E, horizontal: N };
  }
  function R(w, k) {
    let x = l.top + (k ? w.top : w.bottom);
    return { top: x, bottom: x, horizontal: [] };
  }
}
function eu(s, e) {
  return s.constructor == e.constructor && s.eq(e);
}
class tu {
  constructor(e, t) {
    this.view = e, this.layer = t, this.drawn = [], this.scaleX = 1, this.scaleY = 1, this.measureReq = { read: this.measure.bind(this), write: this.draw.bind(this) }, this.dom = e.scrollDOM.appendChild(document.createElement("div")), this.dom.classList.add("cm-layer"), t.above && this.dom.classList.add("cm-layer-above"), t.class && this.dom.classList.add(t.class), this.scale(), this.dom.setAttribute("aria-hidden", "true"), this.setOrder(e.state), e.requestMeasure(this.measureReq), t.mount && t.mount(this.dom, e);
  }
  update(e) {
    e.startState.facet(en) != e.state.facet(en) && this.setOrder(e.state), (this.layer.update(e, this.dom) || e.geometryChanged) && (this.scale(), e.view.requestMeasure(this.measureReq));
  }
  docViewUpdate(e) {
    this.layer.updateOnDocViewUpdate !== !1 && e.requestMeasure(this.measureReq);
  }
  setOrder(e) {
    let t = 0, i = e.facet(en);
    for (; t < i.length && i[t] != this.layer; )
      t++;
    this.dom.style.zIndex = String((this.layer.above ? 150 : -1) - t);
  }
  measure() {
    return this.layer.markers(this.view);
  }
  scale() {
    let { scaleX: e, scaleY: t } = this.view;
    (e != this.scaleX || t != this.scaleY) && (this.scaleX = e, this.scaleY = t, this.dom.style.transform = `scale(${1 / e}, ${1 / t})`);
  }
  draw(e) {
    if (e.length != this.drawn.length || e.some((t, i) => !eu(t, this.drawn[i]))) {
      let t = this.dom.firstChild, i = 0;
      for (let n of e)
        n.update && t && n.constructor && this.drawn[i].constructor && n.update(t, this.drawn[i]) ? (t = t.nextSibling, i++) : this.dom.insertBefore(n.draw(), t);
      for (; t; ) {
        let n = t.nextSibling;
        t.remove(), t = n;
      }
      this.drawn = e, T.webkit && (this.dom.style.display = this.dom.firstChild ? "" : "none");
    }
  }
  destroy() {
    this.layer.destroy && this.layer.destroy(this.dom, this.view), this.dom.remove();
  }
}
const en = /* @__PURE__ */ Q.define();
function Ca(s) {
  return [
    Ce.define((e) => new tu(e, s)),
    en.of(s)
  ];
}
const js = !T.ios, Ht = /* @__PURE__ */ Q.define({
  combine(s) {
    return Pn(s, {
      cursorBlinkRate: 1200,
      drawRangeCursor: !0,
      iosSelectionHandles: !0
    }, {
      cursorBlinkRate: (e, t) => Math.min(e, t),
      drawRangeCursor: (e, t) => e || t
    });
  }
});
function iu(s = {}) {
  return [
    Ht.of(s),
    nu,
    su,
    ou,
    ea.of(!0)
  ];
}
function Ra(s) {
  return s.startState.facet(Ht) != s.state.facet(Ht);
}
const nu = /* @__PURE__ */ Ca({
  above: !0,
  markers(s) {
    let { state: e } = s, t = e.facet(Ht), i = [];
    for (let n of e.selection.ranges) {
      let r = n == e.selection.main;
      if (n.empty || t.drawRangeCursor && !(r && T.ios && t.iosSelectionHandles)) {
        let o = r ? "cm-cursor cm-cursor-primary" : "cm-cursor cm-cursor-secondary", l = n.empty ? n : y.cursor(n.head, n.assoc);
        for (let a of vt.forRange(s, o, l))
          i.push(a);
      }
    }
    return i;
  },
  update(s, e) {
    s.transactions.some((i) => i.selection) && (e.style.animationName = e.style.animationName == "cm-blink" ? "cm-blink2" : "cm-blink");
    let t = Ra(s);
    return t && Po(s.state, e), s.docChanged || s.selectionSet || t;
  },
  mount(s, e) {
    Po(e.state, s);
  },
  class: "cm-cursorLayer"
});
function Po(s, e) {
  e.style.animationDuration = s.facet(Ht).cursorBlinkRate + "ms";
}
const su = /* @__PURE__ */ Ca({
  above: !1,
  markers(s) {
    let e = [], { main: t, ranges: i } = s.state.selection;
    for (let n of i)
      if (!n.empty && (js || n != t))
        for (let r of vt.forRange(s, "cm-selectionBackground", n))
          e.push(r);
    if (T.ios && !t.empty && s.state.facet(Ht).iosSelectionHandles) {
      for (let n of vt.forRange(s, "cm-selectionHandle cm-selectionHandle-start", y.cursor(t.from, 1)))
        e.push(n);
      for (let n of vt.forRange(s, "cm-selectionHandle cm-selectionHandle-end", y.cursor(t.to, 1)))
        e.push(n);
    }
    return e;
  },
  update(s, e) {
    return s.docChanged || s.selectionSet || s.viewportChanged || Ra(s);
  },
  class: "cm-selectionLayer"
}), ru = T.gecko && T.gecko_version == 153 ? "#ffffff01" : "transparent", ou = /* @__PURE__ */ vi.highest(/* @__PURE__ */ A.theme({
  ".cm-line": {
    ...js ? {
      "& ::selection, &::selection": { backgroundColor: `${ru} !important` }
    } : {},
    caretColor: "transparent !important"
  },
  ".cm-content": {
    caretColor: "transparent !important",
    "& :focus": {
      caretColor: "initial !important",
      ...js ? {
        "&::selection, & ::selection": {
          backgroundColor: "Highlight !important"
        }
      } : {}
    }
  }
}));
function lu() {
  return hu;
}
const au = /* @__PURE__ */ I.line({ class: "cm-activeLine" }), hu = /* @__PURE__ */ Ce.fromClass(class {
  constructor(s) {
    this.decorations = this.getDeco(s);
  }
  update(s) {
    (s.docChanged || s.selectionSet) && (this.decorations = this.getDeco(s.view));
  }
  getDeco(s) {
    let e = -1, t = [];
    for (let i of s.state.selection.ranges) {
      let n = s.lineBlockAt(i.head);
      n.from > e && (t.push(au.range(n.from)), e = n.from);
    }
    return I.set(t);
  }
}, {
  decorations: (s) => s.decorations
});
class mt extends ut {
  /**
  @internal
  */
  compare(e) {
    return this == e || this.constructor == e.constructor && this.eq(e);
  }
  /**
  Compare this marker to another marker of the same type.
  */
  eq(e) {
    return !1;
  }
  /**
  Called if the marker has a `toDOM` method and its representation
  was removed from a gutter.
  */
  destroy(e) {
  }
}
mt.prototype.elementClass = "";
mt.prototype.toDOM = void 0;
mt.prototype.mapMode = ce.TrackBefore;
mt.prototype.startSide = mt.prototype.endSide = -1;
mt.prototype.point = !0;
const tn = /* @__PURE__ */ Q.define(), fu = /* @__PURE__ */ Q.define(), nn = /* @__PURE__ */ Q.define(), Ao = /* @__PURE__ */ Q.define({
  combine: (s) => s.some((e) => e)
});
function cu(s) {
  return [
    uu
  ];
}
const uu = /* @__PURE__ */ Ce.fromClass(class {
  constructor(s) {
    this.view = s, this.domAfter = null, this.prevViewport = s.viewport, this.dom = document.createElement("div"), this.dom.className = "cm-gutters cm-gutters-before", this.dom.setAttribute("aria-hidden", "true"), this.dom.style.minHeight = this.view.contentHeight / this.view.scaleY + "px", this.gutters = s.state.facet(nn).map((e) => new Ro(s, e)), this.fixed = !s.state.facet(Ao);
    for (let e of this.gutters)
      e.config.side == "after" ? this.getDOMAfter().appendChild(e.dom) : this.dom.appendChild(e.dom);
    this.fixed && (this.dom.style.position = "sticky"), this.syncGutters(!1), s.scrollDOM.insertBefore(this.dom, s.contentDOM);
  }
  getDOMAfter() {
    return this.domAfter || (this.domAfter = document.createElement("div"), this.domAfter.className = "cm-gutters cm-gutters-after", this.domAfter.setAttribute("aria-hidden", "true"), this.domAfter.style.minHeight = this.view.contentHeight / this.view.scaleY + "px", this.domAfter.style.position = this.fixed ? "sticky" : "", this.view.scrollDOM.appendChild(this.domAfter)), this.domAfter;
  }
  update(s) {
    if (this.updateGutters(s)) {
      let e = this.prevViewport, t = s.view.viewport, i = Math.min(e.to, t.to) - Math.max(e.from, t.from);
      this.syncGutters(i < (t.to - t.from) * 0.8);
    }
    if (s.geometryChanged) {
      let e = this.view.contentHeight / this.view.scaleY + "px";
      this.dom.style.minHeight = e, this.domAfter && (this.domAfter.style.minHeight = e);
    }
    this.view.state.facet(Ao) != !this.fixed && (this.fixed = !this.fixed, this.dom.style.position = this.fixed ? "sticky" : "", this.domAfter && (this.domAfter.style.position = this.fixed ? "sticky" : "")), this.prevViewport = s.view.viewport;
  }
  syncGutters(s) {
    let e = this.dom.nextSibling;
    s && (this.dom.remove(), this.domAfter && this.domAfter.remove());
    let t = W.iter(this.view.state.facet(tn), this.view.viewport.from), i = [], n = this.gutters.map((r) => new du(r, this.view.viewport, -this.view.documentPadding.top));
    for (let r of this.view.viewportLineBlocks)
      if (i.length && (i = []), Array.isArray(r.type)) {
        let o = !0;
        for (let l of r.type)
          if (l.type == se.Text && o) {
            Ys(t, i, l.from);
            for (let a of n)
              a.line(this.view, l, i);
            o = !1;
          } else if (l.widget)
            for (let a of n)
              a.widget(this.view, l);
      } else if (r.type == se.Text) {
        Ys(t, i, r.from);
        for (let o of n)
          o.line(this.view, r, i);
      } else if (r.widget)
        for (let o of n)
          o.widget(this.view, r);
    for (let r of n)
      r.finish();
    s && (this.view.scrollDOM.insertBefore(this.dom, e), this.domAfter && this.view.scrollDOM.appendChild(this.domAfter));
  }
  updateGutters(s) {
    let e = s.startState.facet(nn), t = s.state.facet(nn), i = s.docChanged || s.heightChanged || s.viewportChanged || !W.eq(s.startState.facet(tn), s.state.facet(tn), s.view.viewport.from, s.view.viewport.to);
    if (e == t)
      for (let n of this.gutters)
        n.update(s) && (i = !0);
    else {
      i = !0;
      let n = [];
      for (let r of t) {
        let o = e.indexOf(r);
        o < 0 ? n.push(new Ro(this.view, r)) : (this.gutters[o].update(s), n.push(this.gutters[o]));
      }
      for (let r of this.gutters)
        r.dom.remove(), n.indexOf(r) < 0 && r.destroy();
      for (let r of n)
        r.config.side == "after" ? this.getDOMAfter().appendChild(r.dom) : this.dom.appendChild(r.dom);
      this.gutters = n;
    }
    return i;
  }
  destroy() {
    for (let s of this.gutters)
      s.destroy();
    this.dom.remove(), this.domAfter && this.domAfter.remove();
  }
}, {
  provide: (s) => A.coveredMargins.of((e) => {
    var t;
    let i = e.plugin(s);
    if (!i || i.gutters.length == 0 || !i.fixed)
      return null;
    let n = i.dom.getBoundingClientRect(), r = (t = i.domAfter) === null || t === void 0 ? void 0 : t.getBoundingClientRect();
    return e.textDirection == U.LTR ? { left: n.right, right: r == null ? void 0 : r.left, elt: i.dom } : { right: n.left, left: r == null ? void 0 : r.right, elt: i.dom };
  })
});
function Co(s) {
  return Array.isArray(s) ? s : [s];
}
function Ys(s, e, t) {
  for (; s.value && s.from <= t; )
    s.from == t && e.push(s.value), s.next();
}
class du {
  constructor(e, t, i) {
    this.gutter = e, this.height = i, this.i = 0, this.cursor = W.iter(e.markers, t.from);
  }
  addElement(e, t, i) {
    let { gutter: n } = this, r = (t.top - this.height) / e.scaleY, o = t.height / e.scaleY;
    if (this.i == n.elements.length) {
      let l = new Ma(e, o, r, i);
      n.elements.push(l), n.dom.appendChild(l.dom);
    } else
      n.elements[this.i].update(e, o, r, i);
    this.height = t.bottom, this.i++;
  }
  line(e, t, i) {
    let n = [];
    Ys(this.cursor, n, t.from), i.length && (n = n.concat(i));
    let r = this.gutter.config.lineMarker(e, t, n);
    r && n.unshift(r);
    let o = this.gutter;
    n.length == 0 && !o.config.renderEmptyElements || this.addElement(e, t, n);
  }
  widget(e, t) {
    let i = this.gutter.config.widgetMarker(e, t.widget, t), n = i ? [i] : null;
    for (let r of e.state.facet(fu)) {
      let o = r(e, t.widget, t);
      o && (n || (n = [])).push(o);
    }
    n && this.addElement(e, t, n);
  }
  finish() {
    let e = this.gutter;
    for (; e.elements.length > this.i; ) {
      let t = e.elements.pop();
      e.dom.removeChild(t.dom), t.destroy();
    }
  }
}
class Ro {
  constructor(e, t) {
    this.view = e, this.config = t, this.elements = [], this.spacer = null, this.dom = document.createElement("div"), this.dom.className = "cm-gutter" + (this.config.class ? " " + this.config.class : "");
    for (let i in t.domEventHandlers)
      this.dom.addEventListener(i, (n) => {
        let r = n.target, o;
        if (r != this.dom && this.dom.contains(r)) {
          for (; r.parentNode != this.dom; )
            r = r.parentNode;
          let a = r.getBoundingClientRect();
          o = (a.top + a.bottom) / 2;
        } else
          o = n.clientY;
        let l = e.lineBlockAtHeight(o - e.documentTop);
        t.domEventHandlers[i](e, l, n) && n.preventDefault();
      });
    this.markers = Co(t.markers(e)), t.initialSpacer && (this.spacer = new Ma(e, 0, 0, [t.initialSpacer(e)]), this.dom.appendChild(this.spacer.dom), this.spacer.dom.style.cssText += "visibility: hidden; pointer-events: none");
  }
  update(e) {
    let t = this.markers;
    if (this.markers = Co(this.config.markers(e.view)), this.spacer && this.config.updateSpacer) {
      let n = this.config.updateSpacer(this.spacer.markers[0], e);
      n != this.spacer.markers[0] && this.spacer.update(e.view, 0, 0, [n]);
    }
    let i = e.view.viewport;
    return !W.eq(this.markers, t, i.from, i.to) || (this.config.lineMarkerChange ? this.config.lineMarkerChange(e) : !1);
  }
  destroy() {
    for (let e of this.elements)
      e.destroy();
  }
}
class Ma {
  constructor(e, t, i, n) {
    this.height = -1, this.above = 0, this.markers = [], this.dom = document.createElement("div"), this.dom.className = "cm-gutterElement", this.update(e, t, i, n);
  }
  update(e, t, i, n) {
    this.height != t && (this.height = t, this.dom.style.height = t + "px"), this.above != i && (this.dom.style.marginTop = (this.above = i) ? i + "px" : ""), pu(this.markers, n) || this.setMarkers(e, n);
  }
  setMarkers(e, t) {
    let i = "cm-gutterElement", n = this.dom.firstChild;
    for (let r = 0, o = 0; ; ) {
      let l = o, a = r < t.length ? t[r++] : null, h = !1;
      if (a) {
        let f = a.elementClass;
        f && (i += " " + f);
        for (let c = o; c < this.markers.length; c++)
          if (this.markers[c].compare(a)) {
            l = c, h = !0;
            break;
          }
      } else
        l = this.markers.length;
      for (; o < l; ) {
        let f = this.markers[o++];
        if (f.toDOM) {
          f.destroy(n);
          let c = n.nextSibling;
          n.remove(), n = c;
        }
      }
      if (!a)
        break;
      a.toDOM && (h ? n = n.nextSibling : this.dom.insertBefore(a.toDOM(e), n)), h && o++;
    }
    this.dom.className = i, this.markers = t;
  }
  destroy() {
    this.setMarkers(null, []);
  }
}
function pu(s, e) {
  if (s.length != e.length)
    return !1;
  for (let t = 0; t < s.length; t++)
    if (!s[t].compare(e[t]))
      return !1;
  return !0;
}
const gu = /* @__PURE__ */ Q.define(), mu = /* @__PURE__ */ Q.define(), $t = /* @__PURE__ */ Q.define({
  combine(s) {
    return Pn(s, { formatNumber: String, domEventHandlers: {} }, {
      domEventHandlers(e, t) {
        let i = Object.assign({}, e);
        for (let n in t) {
          let r = i[n], o = t[n];
          i[n] = r ? (l, a, h) => r(l, a, h) || o(l, a, h) : o;
        }
        return i;
      }
    });
  }
});
class Jn extends mt {
  constructor(e) {
    super(), this.number = e;
  }
  eq(e) {
    return this.number == e.number;
  }
  toDOM() {
    return document.createTextNode(this.number);
  }
}
function es(s, e) {
  return s.state.facet($t).formatNumber(e, s.state);
}
const Ou = /* @__PURE__ */ nn.compute([$t], (s) => ({
  class: "cm-lineNumbers",
  renderEmptyElements: !1,
  markers(e) {
    return e.state.facet(gu);
  },
  lineMarker(e, t, i) {
    return i.some((n) => n.toDOM) ? null : new Jn(es(e, e.state.doc.lineAt(t.from).number));
  },
  widgetMarker: (e, t, i) => {
    for (let n of e.state.facet(mu)) {
      let r = n(e, t, i);
      if (r)
        return r;
    }
    return null;
  },
  lineMarkerChange: (e) => e.startState.facet($t) != e.state.facet($t),
  initialSpacer(e) {
    return new Jn(es(e, Mo(e.state.doc.lines)));
  },
  updateSpacer(e, t) {
    let i = es(t.view, Mo(t.view.state.doc.lines));
    return i == e.number ? e : new Jn(i);
  },
  domEventHandlers: s.facet($t).domEventHandlers,
  side: "before"
}));
function yu(s = {}) {
  return [
    $t.of(s),
    cu(),
    Ou
  ];
}
function Mo(s) {
  let e = 9;
  for (; e < s; )
    e = e * 10 + 9;
  return e;
}
const Su = /* @__PURE__ */ new class extends mt {
  constructor() {
    super(...arguments), this.elementClass = "cm-activeLineGutter";
  }
}(), xu = /* @__PURE__ */ tn.compute(["selection"], (s) => {
  let e = [], t = -1;
  for (let i of s.selection.ranges) {
    let n = s.doc.lineAt(i.head).from;
    n > t && (t = n, e.push(Su.range(n)));
  }
  return W.of(e);
});
function bu() {
  return xu;
}
const Ea = 1024;
let ku = 0;
class ts {
  constructor(e, t) {
    this.from = e, this.to = t;
  }
}
class D {
  /**
  Create a new node prop type.
  */
  constructor(e = {}) {
    this.id = ku++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
      throw new Error("This node type doesn't define a deserialize function");
    }), this.combine = e.combine || null;
  }
  /**
  This is meant to be used with
  [`NodeSet.extend`](#common.NodeSet.extend) or
  [`LRParser.configure`](#lr.ParserConfig.props) to compute
  prop values for each node type in the set. Takes a [match
  object](#common.NodeType^match) or function that returns undefined
  if the node type doesn't get this prop, and the prop's value if
  it does.
  */
  add(e) {
    if (this.perNode)
      throw new RangeError("Can't add per-node props to node types");
    return typeof e != "function" && (e = me.match(e)), (t) => {
      let i = e(t);
      return i === void 0 ? null : [this, i];
    };
  }
}
D.closedBy = new D({ deserialize: (s) => s.split(" ") });
D.openedBy = new D({ deserialize: (s) => s.split(" ") });
D.group = new D({ deserialize: (s) => s.split(" ") });
D.isolate = new D({ deserialize: (s) => {
  if (s && s != "rtl" && s != "ltr" && s != "auto")
    throw new RangeError("Invalid value for isolate: " + s);
  return s || "auto";
} });
D.contextHash = new D({ perNode: !0 });
D.lookAhead = new D({ perNode: !0 });
D.mounted = new D({ perNode: !0 });
class ui {
  constructor(e, t, i, n = !1) {
    this.tree = e, this.overlay = t, this.parser = i, this.bracketed = n;
  }
  /**
  @internal
  */
  static get(e) {
    return e && e.props && e.props[D.mounted.id];
  }
}
const wu = /* @__PURE__ */ Object.create(null);
class me {
  /**
  @internal
  */
  constructor(e, t, i, n = 0) {
    this.name = e, this.props = t, this.id = i, this.flags = n;
  }
  /**
  Define a node type.
  */
  static define(e) {
    let t = e.props && e.props.length ? /* @__PURE__ */ Object.create(null) : wu, i = (e.top ? 1 : 0) | (e.skipped ? 2 : 0) | (e.error ? 4 : 0) | (e.name == null ? 8 : 0), n = new me(e.name || "", t, e.id, i);
    if (e.props) {
      for (let r of e.props)
        if (Array.isArray(r) || (r = r(n)), r) {
          if (r[0].perNode)
            throw new RangeError("Can't store a per-node prop on a node type");
          t[r[0].id] = r[1];
        }
    }
    return n;
  }
  /**
  Retrieves a node prop for this type. Will return `undefined` if
  the prop isn't present on this node.
  */
  prop(e) {
    return this.props[e.id];
  }
  /**
  True when this is the top node of a grammar.
  */
  get isTop() {
    return (this.flags & 1) > 0;
  }
  /**
  True when this node is produced by a skip rule.
  */
  get isSkipped() {
    return (this.flags & 2) > 0;
  }
  /**
  Indicates whether this is an error node.
  */
  get isError() {
    return (this.flags & 4) > 0;
  }
  /**
  When true, this node type doesn't correspond to a user-declared
  named node, for example because it is used to cache repetition.
  */
  get isAnonymous() {
    return (this.flags & 8) > 0;
  }
  /**
  Returns true when this node's name or one of its
  [groups](#common.NodeProp^group) matches the given string.
  */
  is(e) {
    if (typeof e == "string") {
      if (this.name == e)
        return !0;
      let t = this.prop(D.group);
      return t ? t.indexOf(e) > -1 : !1;
    }
    return this.id == e;
  }
  /**
  Create a function from node types to arbitrary values by
  specifying an object whose property names are node or
  [group](#common.NodeProp^group) names. Often useful with
  [`NodeProp.add`](#common.NodeProp.add). You can put multiple
  names, separated by spaces, in a single property name to map
  multiple node names to a single value.
  */
  static match(e) {
    let t = /* @__PURE__ */ Object.create(null);
    for (let i in e)
      for (let n of i.split(" "))
        t[n] = e[i];
    return (i) => {
      for (let n = i.prop(D.group), r = -1; r < (n ? n.length : 0); r++) {
        let o = t[r < 0 ? i.name : n[r]];
        if (o)
          return o;
      }
    };
  }
}
me.none = new me(
  "",
  /* @__PURE__ */ Object.create(null),
  0,
  8
  /* NodeFlag.Anonymous */
);
class kr {
  /**
  Create a set with the given types. The `id` property of each
  type should correspond to its position within the array.
  */
  constructor(e) {
    this.types = e;
    for (let t = 0; t < e.length; t++)
      if (e[t].id != t)
        throw new RangeError("Node type ids should correspond to array positions when creating a node set");
  }
  /**
  Create a copy of this set with some node properties added. The
  arguments to this method can be created with
  [`NodeProp.add`](#common.NodeProp.add).
  */
  extend(...e) {
    let t = [];
    for (let i of this.types) {
      let n = null;
      for (let r of e) {
        let o = r(i);
        if (o) {
          n || (n = Object.assign({}, i.props));
          let l = o[1], a = o[0];
          a.combine && a.id in n && (l = a.combine(n[a.id], l)), n[a.id] = l;
        }
      }
      t.push(n ? new me(i.name, n, i.id, i.flags) : i);
    }
    return new kr(t);
  }
}
const Xi = /* @__PURE__ */ new WeakMap(), Eo = /* @__PURE__ */ new WeakMap();
var G;
(function(s) {
  s[s.ExcludeBuffers = 1] = "ExcludeBuffers", s[s.IncludeAnonymous = 2] = "IncludeAnonymous", s[s.IgnoreMounts = 4] = "IgnoreMounts", s[s.IgnoreOverlays = 8] = "IgnoreOverlays", s[s.EnterBracketed = 16] = "EnterBracketed";
})(G || (G = {}));
class j {
  /**
  Construct a new tree. See also [`Tree.build`](#common.Tree^build).
  */
  constructor(e, t, i, n, r) {
    if (this.type = e, this.children = t, this.positions = i, this.length = n, this.props = null, r && r.length) {
      this.props = /* @__PURE__ */ Object.create(null);
      for (let [o, l] of r)
        this.props[typeof o == "number" ? o : o.id] = l;
    }
  }
  /**
  @internal
  */
  toString() {
    let e = ui.get(this);
    if (e && !e.overlay)
      return e.tree.toString();
    let t = "";
    for (let i of this.children) {
      let n = i.toString();
      n && (t && (t += ","), t += n);
    }
    return this.type.name ? (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (t.length ? "(" + t + ")" : "") : t;
  }
  /**
  Get a [tree cursor](#common.TreeCursor) positioned at the top of
  the tree. Mode can be used to [control](#common.IterMode) which
  nodes the cursor visits.
  */
  cursor(e = 0) {
    return new Ks(this.topNode, e);
  }
  /**
  Get a [tree cursor](#common.TreeCursor) pointing into this tree
  at the given position and side (see
  [`moveTo`](#common.TreeCursor.moveTo).
  */
  cursorAt(e, t = 0, i = 0) {
    let n = Xi.get(this) || this.topNode, r = new Ks(n);
    return r.moveTo(e, t), Xi.set(this, r._tree), r;
  }
  /**
  Get a [syntax node](#common.SyntaxNode) object for the top of the
  tree.
  */
  get topNode() {
    return new ge(this, 0, 0, null);
  }
  /**
  Get the [syntax node](#common.SyntaxNode) at the given position.
  If `side` is -1, this will move into nodes that end at the
  position. If 1, it'll move into nodes that start at the
  position. With 0, it'll only enter nodes that cover the position
  from both sides.
  
  Note that this will not enter
  [overlays](#common.MountedTree.overlay), and you often want
  [`resolveInner`](#common.Tree.resolveInner) instead.
  */
  resolve(e, t = 0) {
    let i = Si(Xi.get(this) || this.topNode, e, t, !1);
    return Xi.set(this, i), i;
  }
  /**
  Like [`resolve`](#common.Tree.resolve), but will enter
  [overlaid](#common.MountedTree.overlay) nodes, producing a syntax node
  pointing into the innermost overlaid tree at the given position
  (with parent links going through all parent structure, including
  the host trees).
  */
  resolveInner(e, t = 0) {
    let i = Si(Eo.get(this) || this.topNode, e, t, !0);
    return Eo.set(this, i), i;
  }
  /**
  In some situations, it can be useful to iterate through all
  nodes around a position, including those in overlays that don't
  directly cover the position. This method gives you an iterator
  that will produce all nodes, from small to big, around the given
  position.
  */
  resolveStack(e, t = 0) {
    return Qu(this, e, t);
  }
  /**
  Iterate over the tree and its children, calling `enter` for any
  node that touches the `from`/`to` region (if given) before
  running over such a node's children, and `leave` (if given) when
  leaving the node. When `enter` returns `false`, that node will
  not have its children iterated over (or `leave` called).
  */
  iterate(e) {
    let { enter: t, leave: i, from: n = 0, to: r = this.length } = e, o = e.mode || 0, l = (o & G.IncludeAnonymous) > 0;
    for (let a = this.cursor(o | G.IncludeAnonymous); ; ) {
      let h = !1;
      if (a.from <= r && a.to >= n && (!l && a.type.isAnonymous || t(a) !== !1)) {
        if (a.firstChild())
          continue;
        h = !0;
      }
      for (; h && i && (l || !a.type.isAnonymous) && i(a), !a.nextSibling(); ) {
        if (!a.parent())
          return;
        h = !0;
      }
    }
  }
  /**
  Get the value of the given [node prop](#common.NodeProp) for this
  node. Works with both per-node and per-type props.
  */
  prop(e) {
    return e.perNode ? this.props ? this.props[e.id] : void 0 : this.type.prop(e);
  }
  /**
  Returns the node's [per-node props](#common.NodeProp.perNode) in a
  format that can be passed to the [`Tree`](#common.Tree)
  constructor.
  */
  get propValues() {
    let e = [];
    if (this.props)
      for (let t in this.props)
        e.push([+t, this.props[t]]);
    return e;
  }
  /**
  Balance the direct children of this tree, producing a copy of
  which may have children grouped into subtrees with type
  [`NodeType.none`](#common.NodeType^none).
  */
  balance(e = {}) {
    return this.children.length <= 8 ? this : Tr(me.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, i, n) => new j(this.type, t, i, n, this.propValues), e.makeTree || ((t, i, n) => new j(me.none, t, i, n)));
  }
  /**
  Build a tree from a postfix-ordered buffer of node information,
  or a cursor over such a buffer.
  */
  static build(e) {
    return Pu(e);
  }
}
j.empty = new j(me.none, [], [], 0);
class wr {
  constructor(e, t) {
    this.buffer = e, this.index = t;
  }
  get id() {
    return this.buffer[this.index - 4];
  }
  get start() {
    return this.buffer[this.index - 3];
  }
  get end() {
    return this.buffer[this.index - 2];
  }
  get size() {
    return this.buffer[this.index - 1];
  }
  get pos() {
    return this.index;
  }
  next() {
    this.index -= 4;
  }
  fork() {
    return new wr(this.buffer, this.index);
  }
}
class Ot {
  /**
  Create a tree buffer.
  */
  constructor(e, t, i) {
    this.buffer = e, this.length = t, this.set = i;
  }
  /**
  @internal
  */
  get type() {
    return me.none;
  }
  /**
  @internal
  */
  toString() {
    let e = [];
    for (let t = 0; t < this.buffer.length; )
      e.push(this.childString(t)), t = this.buffer[t + 3];
    return e.join(",");
  }
  /**
  @internal
  */
  childString(e) {
    let t = this.buffer[e], i = this.buffer[e + 3], n = this.set.types[t], r = n.name;
    if (/\W/.test(r) && !n.isError && (r = JSON.stringify(r)), e += 4, i == e)
      return r;
    let o = [];
    for (; e < i; )
      o.push(this.childString(e)), e = this.buffer[e + 3];
    return r + "(" + o.join(",") + ")";
  }
  /**
  @internal
  */
  findChild(e, t, i, n, r) {
    let { buffer: o } = this, l = -1;
    for (let a = e; a != t && !(Da(r, n, o[a + 1], o[a + 2]) && (l = a, i > 0)); a = o[a + 3])
      ;
    return l;
  }
  /**
  @internal
  */
  slice(e, t, i) {
    let n = this.buffer, r = new Uint16Array(t - e), o = 0;
    for (let l = e, a = 0; l < t; ) {
      r[a++] = n[l++], r[a++] = n[l++] - i;
      let h = r[a++] = n[l++] - i;
      r[a++] = n[l++] - e, o = Math.max(o, h);
    }
    return new Ot(r, o, this.set);
  }
}
function Da(s, e, t, i) {
  switch (s) {
    case -2:
      return t < e;
    case -1:
      return i >= e && t < e;
    case 0:
      return t < e && i > e;
    case 1:
      return t <= e && i > e;
    case 2:
      return i > e;
    case 4:
      return !0;
  }
}
function Si(s, e, t, i) {
  for (var n; s.from == s.to || (t < 1 ? s.from >= e : s.from > e) || (t > -1 ? s.to <= e : s.to < e); ) {
    let o = !i && s instanceof ge && s.index < 0 ? null : s.parent;
    if (!o)
      return s;
    s = o;
  }
  let r = i ? 0 : G.IgnoreOverlays;
  if (i)
    for (let o = s, l = o.parent; l; o = l, l = o.parent)
      o instanceof ge && o.index < 0 && ((n = l.enter(e, t, r)) === null || n === void 0 ? void 0 : n.from) != o.from && (s = l);
  for (; ; ) {
    let o = s.enter(e, t, r);
    if (!o)
      return s;
    s = o;
  }
}
class $a {
  cursor(e = 0) {
    return new Ks(this, e);
  }
  getChild(e, t = null, i = null) {
    let n = Do(this, e, t, i);
    return n.length ? n[0] : null;
  }
  getChildren(e, t = null, i = null) {
    return Do(this, e, t, i);
  }
  resolve(e, t = 0) {
    return Si(this, e, t, !1);
  }
  resolveInner(e, t = 0) {
    return Si(this, e, t, !0);
  }
  matchContext(e) {
    return Zs(this.parent, e);
  }
  enterUnfinishedNodesBefore(e) {
    let t = this.childBefore(e), i = this;
    for (; t; ) {
      let n = t.lastChild;
      if (!n || n.to != t.to)
        break;
      n.type.isError && n.from == n.to ? (i = t, t = n.prevSibling) : t = n;
    }
    return i;
  }
  get node() {
    return this;
  }
  get next() {
    return this.parent;
  }
}
class ge extends $a {
  constructor(e, t, i, n) {
    super(), this._tree = e, this.from = t, this.index = i, this._parent = n;
  }
  get type() {
    return this._tree.type;
  }
  get name() {
    return this._tree.type.name;
  }
  get to() {
    return this.from + this._tree.length;
  }
  nextChild(e, t, i, n, r = 0) {
    for (let o = this; ; ) {
      for (let { children: l, positions: a } = o._tree, h = t > 0 ? l.length : -1; e != h; e += t) {
        let f = l[e], c = a[e] + o.from, u;
        if (!(!(r & G.EnterBracketed && f instanceof j && (u = ui.get(f)) && !u.overlay && u.bracketed && i >= c && i <= c + f.length) && !Da(n, i, c, c + f.length))) {
          if (f instanceof Ot) {
            if (r & G.ExcludeBuffers)
              continue;
            let d = f.findChild(0, f.buffer.length, t, i - c, n);
            if (d > -1)
              return new Ne(new vu(o, f, e, c), null, d);
          } else if (r & G.IncludeAnonymous || !f.type.isAnonymous || vr(f)) {
            let d;
            if (!(r & G.IgnoreMounts) && (d = ui.get(f)) && !d.overlay)
              return new ge(d.tree, c, e, o);
            let p = new ge(f, c, e, o);
            return r & G.IncludeAnonymous || !p.type.isAnonymous ? p : p.nextChild(t < 0 ? f.children.length - 1 : 0, t, i, n, r);
          }
        }
      }
      if (r & G.IncludeAnonymous || !o.type.isAnonymous || (o.index >= 0 ? e = o.index + t : e = t < 0 ? -1 : o._parent._tree.children.length, o = o._parent, !o))
        return null;
    }
  }
  get firstChild() {
    return this.nextChild(
      0,
      1,
      0,
      4
      /* Side.DontCare */
    );
  }
  get lastChild() {
    return this.nextChild(
      this._tree.children.length - 1,
      -1,
      0,
      4
      /* Side.DontCare */
    );
  }
  childAfter(e) {
    return this.nextChild(
      0,
      1,
      e,
      2
      /* Side.After */
    );
  }
  childBefore(e) {
    return this.nextChild(
      this._tree.children.length - 1,
      -1,
      e,
      -2
      /* Side.Before */
    );
  }
  prop(e) {
    return this._tree.prop(e);
  }
  enter(e, t, i = 0) {
    let n;
    if (!(i & G.IgnoreOverlays) && (n = ui.get(this._tree)) && n.overlay) {
      let r = e - this.from, o = i & G.EnterBracketed && n.bracketed;
      for (let { from: l, to: a } of n.overlay)
        if ((t > 0 || o ? l <= r : l < r) && (t < 0 || o ? a >= r : a > r))
          return new ge(n.tree, n.overlay[0].from + this.from, -1, this);
    }
    return this.nextChild(0, 1, e, t, i);
  }
  nextSignificantParent() {
    let e = this;
    for (; e.type.isAnonymous && e._parent; )
      e = e._parent;
    return e;
  }
  get parent() {
    return this._parent ? this._parent.nextSignificantParent() : null;
  }
  get nextSibling() {
    return this._parent && this.index >= 0 ? this._parent.nextChild(
      this.index + 1,
      1,
      0,
      4
      /* Side.DontCare */
    ) : null;
  }
  get prevSibling() {
    return this._parent && this.index >= 0 ? this._parent.nextChild(
      this.index - 1,
      -1,
      0,
      4
      /* Side.DontCare */
    ) : null;
  }
  get tree() {
    return this._tree;
  }
  toTree() {
    return this._tree;
  }
  /**
  @internal
  */
  toString() {
    return this._tree.toString();
  }
}
function Do(s, e, t, i) {
  let n = s.cursor(), r = [];
  if (!n.firstChild())
    return r;
  if (t != null) {
    for (let o = !1; !o; )
      if (o = n.type.is(t), !n.nextSibling())
        return r;
  }
  for (; ; ) {
    if (i != null && n.type.is(i))
      return r;
    if (n.type.is(e) && r.push(n.node), !n.nextSibling())
      return i == null ? r : [];
  }
}
function Zs(s, e, t = e.length - 1) {
  for (let i = s; t >= 0; i = i.parent) {
    if (!i)
      return !1;
    if (!i.type.isAnonymous) {
      if (e[t] && e[t] != i.name)
        return !1;
      t--;
    }
  }
  return !0;
}
class vu {
  constructor(e, t, i, n) {
    this.parent = e, this.buffer = t, this.index = i, this.start = n;
  }
}
class Ne extends $a {
  get name() {
    return this.type.name;
  }
  get from() {
    return this.context.start + this.context.buffer.buffer[this.index + 1];
  }
  get to() {
    return this.context.start + this.context.buffer.buffer[this.index + 2];
  }
  constructor(e, t, i) {
    super(), this.context = e, this._parent = t, this.index = i, this.type = e.buffer.set.types[e.buffer.buffer[i]];
  }
  child(e, t, i) {
    let { buffer: n } = this.context, r = n.findChild(this.index + 4, n.buffer[this.index + 3], e, t - this.context.start, i);
    return r < 0 ? null : new Ne(this.context, this, r);
  }
  get firstChild() {
    return this.child(
      1,
      0,
      4
      /* Side.DontCare */
    );
  }
  get lastChild() {
    return this.child(
      -1,
      0,
      4
      /* Side.DontCare */
    );
  }
  childAfter(e) {
    return this.child(
      1,
      e,
      2
      /* Side.After */
    );
  }
  childBefore(e) {
    return this.child(
      -1,
      e,
      -2
      /* Side.Before */
    );
  }
  prop(e) {
    return this.type.prop(e);
  }
  enter(e, t, i = 0) {
    if (i & G.ExcludeBuffers)
      return null;
    let { buffer: n } = this.context, r = n.findChild(this.index + 4, n.buffer[this.index + 3], t > 0 ? 1 : -1, e - this.context.start, t);
    return r < 0 ? null : new Ne(this.context, this, r);
  }
  get parent() {
    return this._parent || this.context.parent.nextSignificantParent();
  }
  externalSibling(e) {
    return this._parent ? null : this.context.parent.nextChild(
      this.context.index + e,
      e,
      0,
      4
      /* Side.DontCare */
    );
  }
  get nextSibling() {
    let { buffer: e } = this.context, t = e.buffer[this.index + 3];
    return t < (this._parent ? e.buffer[this._parent.index + 3] : e.buffer.length) ? new Ne(this.context, this._parent, t) : this.externalSibling(1);
  }
  get prevSibling() {
    let { buffer: e } = this.context, t = this._parent ? this._parent.index + 4 : 0;
    return this.index == t ? this.externalSibling(-1) : new Ne(this.context, this._parent, e.findChild(
      t,
      this.index,
      -1,
      0,
      4
      /* Side.DontCare */
    ));
  }
  get tree() {
    return null;
  }
  toTree() {
    let e = [], t = [], { buffer: i } = this.context, n = this.index + 4, r = i.buffer[this.index + 3];
    if (r > n) {
      let o = i.buffer[this.index + 1];
      e.push(i.slice(n, r, o)), t.push(0);
    }
    return new j(this.type, e, t, this.to - this.from);
  }
  /**
  @internal
  */
  toString() {
    return this.context.buffer.childString(this.index);
  }
}
function Ba(s) {
  if (!s.length)
    return null;
  let e = 0, t = s[0];
  for (let r = 1; r < s.length; r++) {
    let o = s[r];
    (o.from > t.from || o.to < t.to) && (t = o, e = r);
  }
  let i = t instanceof ge && t.index < 0 ? null : t.parent, n = s.slice();
  return i ? n[e] = i : n.splice(e, 1), new Tu(n, t);
}
class Tu {
  constructor(e, t) {
    this.heads = e, this.node = t;
  }
  get next() {
    return Ba(this.heads);
  }
}
function Qu(s, e, t) {
  let i = s.resolveInner(e, t), n = null;
  for (let r = i instanceof ge ? i : i.context.parent; r; r = r.parent)
    if (r.index < 0) {
      let o = r.parent;
      (n || (n = [i])).push(o.resolve(e, t)), r = o;
    } else {
      let o = ui.get(r.tree);
      if (o && o.overlay && o.overlay[0].from <= e && o.overlay[o.overlay.length - 1].to >= e) {
        let l = new ge(o.tree, o.overlay[0].from + r.from, -1, r);
        (n || (n = [i])).push(Si(l, e, t, !1));
      }
    }
  return n ? Ba(n) : i;
}
class Ks {
  /**
  Shorthand for `.type.name`.
  */
  get name() {
    return this.type.name;
  }
  /**
  @internal
  */
  constructor(e, t = 0) {
    if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~G.EnterBracketed, e instanceof ge)
      this.yieldNode(e);
    else {
      this._tree = e.context.parent, this.buffer = e.context;
      for (let i = e._parent; i; i = i._parent)
        this.stack.unshift(i.index);
      this.bufferNode = e, this.yieldBuf(e.index);
    }
  }
  yieldNode(e) {
    return e ? (this._tree = e, this.type = e.type, this.from = e.from, this.to = e.to, !0) : !1;
  }
  yieldBuf(e, t) {
    this.index = e;
    let { start: i, buffer: n } = this.buffer;
    return this.type = t || n.set.types[n.buffer[e]], this.from = i + n.buffer[e + 1], this.to = i + n.buffer[e + 2], !0;
  }
  /**
  @internal
  */
  yield(e) {
    return e ? e instanceof ge ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
  }
  /**
  @internal
  */
  toString() {
    return this.buffer ? this.buffer.buffer.childString(this.index) : this._tree.toString();
  }
  /**
  @internal
  */
  enterChild(e, t, i) {
    if (!this.buffer)
      return this.yield(this._tree.nextChild(e < 0 ? this._tree._tree.children.length - 1 : 0, e, t, i, this.mode));
    let { buffer: n } = this.buffer, r = n.findChild(this.index + 4, n.buffer[this.index + 3], e, t - this.buffer.start, i);
    return r < 0 ? !1 : (this.stack.push(this.index), this.yieldBuf(r));
  }
  /**
  Move the cursor to this node's first child. When this returns
  false, the node has no child, and the cursor has not been moved.
  */
  firstChild() {
    return this.enterChild(
      1,
      0,
      4
      /* Side.DontCare */
    );
  }
  /**
  Move the cursor to this node's last child.
  */
  lastChild() {
    return this.enterChild(
      -1,
      0,
      4
      /* Side.DontCare */
    );
  }
  /**
  Move the cursor to the first child that ends after `pos`.
  */
  childAfter(e) {
    return this.enterChild(
      1,
      e,
      2
      /* Side.After */
    );
  }
  /**
  Move to the last child that starts before `pos`.
  */
  childBefore(e) {
    return this.enterChild(
      -1,
      e,
      -2
      /* Side.Before */
    );
  }
  /**
  Move the cursor to the child around `pos`. If side is -1 the
  child may end at that position, when 1 it may start there. This
  will also enter [overlaid](#common.MountedTree.overlay)
  [mounted](#common.NodeProp^mounted) trees unless `overlays` is
  set to false.
  */
  enter(e, t, i = this.mode) {
    return this.buffer ? i & G.ExcludeBuffers ? !1 : this.enterChild(1, e, t) : this.yield(this._tree.enter(e, t, i));
  }
  /**
  Move to the node's parent node, if this isn't the top node.
  */
  parent() {
    if (!this.buffer)
      return this.yieldNode(this.mode & G.IncludeAnonymous ? this._tree._parent : this._tree.parent);
    if (this.stack.length)
      return this.yieldBuf(this.stack.pop());
    let e = this.mode & G.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
    return this.buffer = null, this.yieldNode(e);
  }
  /**
  @internal
  */
  sibling(e) {
    if (!this.buffer)
      return this._tree._parent ? this.yield(this._tree.index < 0 ? null : this._tree._parent.nextChild(this._tree.index + e, e, 0, 4, this.mode)) : !1;
    let { buffer: t } = this.buffer, i = this.stack.length - 1;
    if (e < 0) {
      let n = i < 0 ? 0 : this.stack[i] + 4;
      if (this.index != n)
        return this.yieldBuf(t.findChild(
          n,
          this.index,
          -1,
          0,
          4
          /* Side.DontCare */
        ));
    } else {
      let n = t.buffer[this.index + 3];
      if (n < (i < 0 ? t.buffer.length : t.buffer[this.stack[i] + 3]))
        return this.yieldBuf(n);
    }
    return i < 0 ? this.yield(this.buffer.parent.nextChild(this.buffer.index + e, e, 0, 4, this.mode)) : !1;
  }
  /**
  Move to this node's next sibling, if any.
  */
  nextSibling() {
    return this.sibling(1);
  }
  /**
  Move to this node's previous sibling, if any.
  */
  prevSibling() {
    return this.sibling(-1);
  }
  atLastNode(e) {
    let t, i, { buffer: n } = this;
    if (n) {
      if (e > 0) {
        if (this.index < n.buffer.buffer.length)
          return !1;
      } else
        for (let r = 0; r < this.index; r++)
          if (n.buffer.buffer[r + 3] < this.index)
            return !1;
      ({ index: t, parent: i } = n);
    } else
      ({ index: t, _parent: i } = this._tree);
    for (; i; { index: t, _parent: i } = i)
      if (t > -1)
        for (let r = t + e, o = e < 0 ? -1 : i._tree.children.length; r != o; r += e) {
          let l = i._tree.children[r];
          if (this.mode & G.IncludeAnonymous || l instanceof Ot || !l.type.isAnonymous || vr(l))
            return !1;
        }
    return !0;
  }
  move(e, t) {
    if (t && this.enterChild(
      e,
      0,
      4
      /* Side.DontCare */
    ))
      return !0;
    for (; ; ) {
      if (this.sibling(e))
        return !0;
      if (this.atLastNode(e) || !this.parent())
        return !1;
    }
  }
  /**
  Move to the next node in a
  [pre-order](https://en.wikipedia.org/wiki/Tree_traversal#Pre-order,_NLR)
  traversal, going from a node to its first child or, if the
  current node is empty or `enter` is false, its next sibling or
  the next sibling of the first parent node that has one.
  */
  next(e = !0) {
    return this.move(1, e);
  }
  /**
  Move to the next node in a last-to-first pre-order traversal. A
  node is followed by its last child or, if it has none, its
  previous sibling or the previous sibling of the first parent
  node that has one.
  */
  prev(e = !0) {
    return this.move(-1, e);
  }
  /**
  Move the cursor to the innermost node that covers `pos`. If
  `side` is -1, it will enter nodes that end at `pos`. If it is 1,
  it will enter nodes that start at `pos`.
  */
  moveTo(e, t = 0) {
    for (; (this.from == this.to || (t < 1 ? this.from >= e : this.from > e) || (t > -1 ? this.to <= e : this.to < e)) && this.parent(); )
      ;
    for (; this.enterChild(1, e, t); )
      ;
    return this;
  }
  /**
  Get a [syntax node](#common.SyntaxNode) at the cursor's current
  position.
  */
  get node() {
    if (!this.buffer)
      return this._tree;
    let e = this.bufferNode, t = null, i = 0;
    if (e && e.context == this.buffer)
      e: for (let n = this.index, r = this.stack.length; r >= 0; ) {
        for (let o = e; o; o = o._parent)
          if (o.index == n) {
            if (n == this.index)
              return o;
            t = o, i = r + 1;
            break e;
          }
        n = this.stack[--r];
      }
    for (let n = i; n < this.stack.length; n++)
      t = new Ne(this.buffer, t, this.stack[n]);
    return this.bufferNode = new Ne(this.buffer, t, this.index);
  }
  /**
  Get the [tree](#common.Tree) that represents the current node, if
  any. Will return null when the node is in a [tree
  buffer](#common.TreeBuffer).
  */
  get tree() {
    return this.buffer ? null : this._tree._tree;
  }
  /**
  Iterate over the current node and all its descendants, calling
  `enter` when entering a node and `leave`, if given, when leaving
  one. When `enter` returns `false`, any children of that node are
  skipped, and `leave` isn't called for it.
  */
  iterate(e, t) {
    for (let i = 0; ; ) {
      let n = !1;
      if (this.type.isAnonymous || e(this) !== !1) {
        if (this.firstChild()) {
          i++;
          continue;
        }
        this.type.isAnonymous || (n = !0);
      }
      for (; ; ) {
        if (n && t && t(this), n = this.type.isAnonymous, !i)
          return;
        if (this.nextSibling())
          break;
        this.parent(), i--, n = !0;
      }
    }
  }
  /**
  Test whether the current node matches a given context—a sequence
  of direct parent node names. Empty strings in the context array
  are treated as wildcards.
  */
  matchContext(e) {
    if (!this.buffer)
      return Zs(this.node.parent, e);
    let { buffer: t } = this.buffer, { types: i } = t.set;
    for (let n = e.length - 1, r = this.stack.length - 1; n >= 0; r--) {
      if (r < 0)
        return Zs(this._tree, e, n);
      let o = i[t.buffer[this.stack[r]]];
      if (!o.isAnonymous) {
        if (e[n] && e[n] != o.name)
          return !1;
        n--;
      }
    }
    return !0;
  }
}
function vr(s) {
  return s.children.some((e) => e instanceof Ot || !e.type.isAnonymous || vr(e));
}
function Pu(s) {
  var e;
  let { buffer: t, nodeSet: i, maxBufferLength: n = Ea, reused: r = [], minRepeatType: o = i.types.length } = s, l = Array.isArray(t) ? new wr(t, t.length) : t, a = i.types, h = 0, f = 0;
  function c(w, k, x, M, E, N) {
    let { id: $, start: C, end: V, size: B } = l;
    if (B < 0)
      if (l.next(), B == -1) {
        let J = r[$];
        x.push(J), M.push(C - w);
        return;
      } else if (B == -3) {
        h = $;
        return;
      } else if (B == -4) {
        f = $;
        return;
      } else
        throw new RangeError(`Unrecognized record size: ${B}`);
    let L = a[$], he, te, rt = C - w;
    if (V - C <= n && (te = m(l.pos - k, E))) {
      let J = new Uint16Array(te.size - te.skip), Oe = l.pos - te.size, Ct = J.length;
      for (; l.pos > Oe; )
        Ct = O(te.start, J, Ct);
      he = new Ot(J, V - te.start, i), rt = te.start - w;
    } else {
      let J = f, Oe = h, Ct = l.pos - B;
      l.next();
      let ye = [], ot = [], De = $ >= o ? $ : -1, Ge = 0, Rt = V, Jt = J;
      for (; l.pos > Ct; )
        De >= 0 && l.id == De && l.size >= 0 ? (l.end <= Rt - n && (p(ye, ot, C, Ge, l.end, Rt, De, Jt, h), Ge = ye.length, Rt = l.end, Jt = f), l.next()) : N > 2500 ? u(C, Ct, ye, ot) : (De >= 0 && l.size == -1 && r[l.id].type == i.types[De] && (Ge < ye.length && p(ye, ot, C, Ge, l.end, Rt, De, Jt, h), Ge = ye.length + 1, Rt = l.start, Jt = f), c(C, Ct, ye, ot, De, N + 1));
      if (De >= 0 && Ge > 0 && Ge < ye.length && p(ye, ot, C, Ge, C, Rt, De, Jt, h), ye.reverse(), ot.reverse(), De > -1 && Ge > 0) {
        let Wr = d(L);
        he = Tr(L, ye, ot, 0, ye.length, 0, V - C, Wr, Wr);
      } else
        he = g(L, ye, ot, V - C, J - V, Oe);
    }
    x.push(he), M.push(rt);
  }
  function u(w, k, x, M) {
    let E = [], N = 0, $ = -1;
    for (; l.pos > k; ) {
      let { id: C, start: V, end: B, size: L } = l;
      if (L > 4)
        l.next();
      else {
        if ($ > -1 && V < $)
          break;
        $ < 0 && ($ = B - n), E.push(C, V, B), N++, l.next();
      }
    }
    if (N) {
      let C = new Uint16Array(N * 4), V = E[E.length - 2];
      for (let B = E.length - 3, L = 0; B >= 0; B -= 3)
        C[L++] = E[B], C[L++] = E[B + 1] - V, C[L++] = E[B + 2] - V, C[L++] = L;
      x.push(new Ot(C, E[2] - V, i)), M.push(V - w);
    }
  }
  function d(w) {
    return (k, x, M) => {
      var E;
      let N = 0, $ = k.length - 1, C, V;
      if ($ >= 0 && (C = k[$]) instanceof j) {
        if (!$ && C.type == w && C.length == M)
          return C;
        (V = C.prop(D.lookAhead)) && (N = x[$] + C.length + V - M);
      }
      let B = 0;
      for (let L = 0; L < k.length; L++)
        if (k[L] instanceof j) {
          B = (E = k[L].prop(D.contextHash)) !== null && E !== void 0 ? E : 0;
          break;
        }
      return g(w, k, x, M, N, B);
    };
  }
  function p(w, k, x, M, E, N, $, C, V) {
    let B = [], L = [];
    for (; w.length > M; )
      B.push(w.pop()), L.push(k.pop() + x - E);
    w.push(g(i.types[$], B, L, N - E, C - N, V)), k.push(E - x);
  }
  function g(w, k, x, M, E, N, $) {
    if (N) {
      let C = [D.contextHash, N];
      $ = $ ? [C].concat($) : [C];
    }
    if (E > 25) {
      let C = [D.lookAhead, E];
      $ = $ ? [C].concat($) : [C];
    }
    return new j(w, k, x, M, $);
  }
  function m(w, k) {
    let x = l.fork(), M = 0, E = 0, N = 0, $ = x.end - n, C = { size: 0, start: 0, skip: 0 };
    e: for (let V = x.pos - w; x.pos > V; ) {
      let B = x.size;
      if (x.id == k && B >= 0) {
        C.size = M, C.start = E, C.skip = N, N += 4, M += 4, x.next();
        continue;
      }
      let L = x.pos - B;
      if (B < 0 || L < V || x.start < $)
        break;
      let he = x.id >= o ? 4 : 0, te = x.start;
      for (x.next(); x.pos > L; ) {
        if (x.size < 0)
          if (x.size == -3 || x.size == -4)
            he += 4;
          else
            break e;
        else x.id >= o && (he += 4);
        x.next();
      }
      E = te, M += B, N += he;
    }
    return (k < 0 || M == w) && (C.size = M, C.start = E, C.skip = N), C.size > 4 ? C : void 0;
  }
  function O(w, k, x) {
    let { id: M, start: E, end: N, size: $ } = l;
    if (l.next(), $ >= 0 && M < o) {
      let C = x;
      if ($ > 4) {
        let V = l.pos - ($ - 4);
        for (; l.pos > V; )
          x = O(w, k, x);
      }
      k[--x] = C, k[--x] = N - w, k[--x] = E - w, k[--x] = M;
    } else $ == -3 ? h = M : $ == -4 && (f = M);
    return x;
  }
  let P = [], b = [];
  for (; l.pos > 0; )
    c(s.start || 0, s.bufferStart || 0, P, b, -1, 0);
  let R = (e = s.length) !== null && e !== void 0 ? e : P.length ? b[0] + P[0].length : 0;
  return new j(a[s.topID], P.reverse(), b.reverse(), R);
}
const $o = /* @__PURE__ */ new WeakMap();
function sn(s, e) {
  if (!s.isAnonymous || e instanceof Ot || e.type != s)
    return 1;
  let t = $o.get(e);
  if (t == null) {
    t = 1;
    for (let i of e.children) {
      if (i.type != s || !(i instanceof j)) {
        t = 1;
        break;
      }
      t += sn(s, i);
    }
    $o.set(e, t);
  }
  return t;
}
function Tr(s, e, t, i, n, r, o, l, a) {
  let h = 0;
  for (let p = i; p < n; p++)
    h += sn(s, e[p]);
  let f = Math.ceil(
    h * 1.5 / 8
    /* Balance.BranchFactor */
  ), c = [], u = [];
  function d(p, g, m, O, P) {
    for (let b = m; b < O; ) {
      let R = b, w = g[b], k = sn(s, p[b]);
      for (b++; b < O; b++) {
        let x = sn(s, p[b]);
        if (k + x >= f)
          break;
        k += x;
      }
      if (b == R + 1) {
        if (k > f) {
          let x = p[R];
          d(x.children, x.positions, 0, x.children.length, g[R] + P);
          continue;
        }
        c.push(p[R]);
      } else {
        let x = g[b - 1] + p[b - 1].length - w;
        c.push(Tr(s, p, g, R, b, w, x, null, a));
      }
      u.push(w + P - r);
    }
  }
  return d(e, t, i, n, 0), (l || a)(c, u, o);
}
class Au {
  constructor() {
    this.map = /* @__PURE__ */ new WeakMap();
  }
  setBuffer(e, t, i) {
    let n = this.map.get(e);
    n || this.map.set(e, n = /* @__PURE__ */ new Map()), n.set(t, i);
  }
  getBuffer(e, t) {
    let i = this.map.get(e);
    return i && i.get(t);
  }
  /**
  Set the value for this syntax node.
  */
  set(e, t) {
    e instanceof Ne ? this.setBuffer(e.context.buffer, e.index, t) : e instanceof ge && this.map.set(e.tree, t);
  }
  /**
  Retrieve value for this syntax node, if it exists in the map.
  */
  get(e) {
    return e instanceof Ne ? this.getBuffer(e.context.buffer, e.index) : e instanceof ge ? this.map.get(e.tree) : void 0;
  }
  /**
  Set the value for the node that a cursor currently points to.
  */
  cursorSet(e, t) {
    e.buffer ? this.setBuffer(e.buffer.buffer, e.index, t) : this.map.set(e.tree, t);
  }
  /**
  Retrieve the value for the node that a cursor currently points
  to.
  */
  cursorGet(e) {
    return e.buffer ? this.getBuffer(e.buffer.buffer, e.index) : this.map.get(e.tree);
  }
}
class Tt {
  /**
  Construct a tree fragment. You'll usually want to use
  [`addTree`](#common.TreeFragment^addTree) and
  [`applyChanges`](#common.TreeFragment^applyChanges) instead of
  calling this directly.
  */
  constructor(e, t, i, n, r = !1, o = !1) {
    this.from = e, this.to = t, this.tree = i, this.offset = n, this.open = (r ? 1 : 0) | (o ? 2 : 0);
  }
  /**
  Whether the start of the fragment represents the start of a
  parse, or the end of a change. (In the second case, it may not
  be safe to reuse some nodes at the start, depending on the
  parsing algorithm.)
  */
  get openStart() {
    return (this.open & 1) > 0;
  }
  /**
  Whether the end of the fragment represents the end of a
  full-document parse, or the start of a change.
  */
  get openEnd() {
    return (this.open & 2) > 0;
  }
  /**
  Create a set of fragments from a freshly parsed tree, or update
  an existing set of fragments by replacing the ones that overlap
  with a tree with content from the new tree. When `partial` is
  true, the parse is treated as incomplete, and the resulting
  fragment has [`openEnd`](#common.TreeFragment.openEnd) set to
  true.
  */
  static addTree(e, t = [], i = !1) {
    let n = [new Tt(0, e.length, e, 0, !1, i)];
    for (let r of t)
      r.to > e.length && n.push(r);
    return n;
  }
  /**
  Apply a set of edits to an array of fragments, removing or
  splitting fragments as necessary to remove edited ranges, and
  adjusting offsets for fragments that moved.
  */
  static applyChanges(e, t, i = 128) {
    if (!t.length)
      return e;
    let n = [], r = 1, o = e.length ? e[0] : null;
    for (let l = 0, a = 0, h = 0; ; l++) {
      let f = l < t.length ? t[l] : null, c = f ? f.fromA : 1e9;
      if (c - a >= i)
        for (; o && o.from < c; ) {
          let u = o;
          if (a >= u.from || c <= u.to || h) {
            let d = Math.max(u.from, a) - h, p = Math.min(u.to, c) - h;
            u = d >= p ? null : new Tt(d, p, u.tree, u.offset + h, u.openStart || l > 0, u.openEnd || !!f);
          }
          if (u && n.push(u), o.to > c)
            break;
          o = r < e.length ? e[r++] : null;
        }
      if (!f)
        break;
      a = f.toA, h = f.toA - f.toB;
    }
    return n;
  }
}
class Wa {
  /**
  Start a parse, returning a [partial parse](#common.PartialParse)
  object. [`fragments`](#common.TreeFragment) can be passed in to
  make the parse incremental.
  
  By default, the entire input is parsed. You can pass `ranges`,
  which should be a sorted array of non-empty, non-overlapping
  ranges, to parse only those ranges. The tree returned in that
  case will start at `ranges[0].from`.
  */
  startParse(e, t, i) {
    return typeof e == "string" && (e = new Cu(e)), i = i ? i.length ? i.map((n) => new ts(n.from, n.to)) : [new ts(0, 0)] : [new ts(0, e.length)], this.createParse(e, t || [], i);
  }
  /**
  Run a full parse, returning the resulting tree.
  */
  parse(e, t, i) {
    let n = this.startParse(e, t, i);
    for (; ; ) {
      let r = n.advance();
      if (r)
        return r;
    }
  }
}
class Cu {
  constructor(e) {
    this.string = e;
  }
  get length() {
    return this.string.length;
  }
  chunk(e) {
    return this.string.slice(e);
  }
  get lineChunks() {
    return !1;
  }
  read(e, t) {
    return this.string.slice(e, t);
  }
}
new D({ perNode: !0 });
let Ru = 0;
class be {
  /**
  @internal
  */
  constructor(e, t, i, n) {
    this.name = e, this.set = t, this.base = i, this.modified = n, this.id = Ru++;
  }
  toString() {
    let { name: e } = this;
    for (let t of this.modified)
      t.name && (e = `${t.name}(${e})`);
    return e;
  }
  static define(e, t) {
    let i = typeof e == "string" ? e : "?";
    if (e instanceof be && (t = e), t != null && t.base)
      throw new Error("Can not derive from a modified tag");
    let n = new be(i, [], null, []);
    if (n.set.push(n), t)
      for (let r of t.set)
        n.set.push(r);
    return n;
  }
  /**
  Define a tag _modifier_, which is a function that, given a tag,
  will return a tag that is a subtag of the original. Applying the
  same modifier to a twice tag will return the same value (`m1(t1)
  == m1(t1)`) and applying multiple modifiers will, regardless or
  order, produce the same tag (`m1(m2(t1)) == m2(m1(t1))`).
  
  When multiple modifiers are applied to a given base tag, each
  smaller set of modifiers is registered as a parent, so that for
  example `m1(m2(m3(t1)))` is a subtype of `m1(m2(t1))`,
  `m1(m3(t1)`, and so on.
  */
  static defineModifier(e) {
    let t = new yn(e);
    return (i) => i.modified.indexOf(t) > -1 ? i : yn.get(i.base || i, i.modified.concat(t).sort((n, r) => n.id - r.id));
  }
}
let Mu = 0;
class yn {
  constructor(e) {
    this.name = e, this.instances = [], this.id = Mu++;
  }
  static get(e, t) {
    if (!t.length)
      return e;
    let i = t[0].instances.find((l) => l.base == e && Eu(t, l.modified));
    if (i)
      return i;
    let n = [], r = new be(e.name, n, e, t);
    for (let l of t)
      l.instances.push(r);
    let o = Du(t);
    for (let l of e.set)
      if (!l.modified.length)
        for (let a of o)
          n.push(yn.get(l, a));
    return r;
  }
}
function Eu(s, e) {
  return s.length == e.length && s.every((t, i) => t == e[i]);
}
function Du(s) {
  let e = [[]];
  for (let t = 0; t < s.length; t++)
    for (let i = 0, n = e.length; i < n; i++)
      e.push(e[i].concat(s[t]));
  return e.sort((t, i) => i.length - t.length);
}
function qa(s) {
  let e = /* @__PURE__ */ Object.create(null);
  for (let t in s) {
    let i = s[t];
    Array.isArray(i) || (i = [i]);
    for (let n of t.split(" "))
      if (n) {
        let r = [], o = 2, l = n;
        for (let c = 0; ; ) {
          if (l == "..." && c > 0 && c + 3 == n.length) {
            o = 1;
            break;
          }
          let u = /^"(?:[^"\\]|\\.)*?"|[^\/!]+/.exec(l);
          if (!u)
            throw new RangeError("Invalid path: " + n);
          if (r.push(u[0] == "*" ? "" : u[0][0] == '"' ? JSON.parse(u[0]) : u[0]), c += u[0].length, c == n.length)
            break;
          let d = n[c++];
          if (c == n.length && d == "!") {
            o = 0;
            break;
          }
          if (d != "/")
            throw new RangeError("Invalid path: " + n);
          l = n.slice(c);
        }
        let a = r.length - 1, h = r[a];
        if (!h)
          throw new RangeError("Invalid path: " + n);
        let f = new xi(i, o, a > 0 ? r.slice(0, a) : null);
        e[h] = f.sort(e[h]);
      }
  }
  return za.add(e);
}
const za = new D({
  combine(s, e) {
    let t, i, n;
    for (; s || e; ) {
      if (!s || e && s.depth <= e.depth ? (n = e, e = e.next) : (n = s, s = s.next), t && t.mode == n.mode && !n.context && !t.context)
        continue;
      let r = new xi(n.tags, n.mode, n.context);
      t ? t.next = r : i = r, t = r;
    }
    return i;
  }
});
class xi {
  constructor(e, t, i, n) {
    this.tags = e, this.mode = t, this.context = i, this.next = n;
  }
  get opaque() {
    return this.mode == 0;
  }
  get inherit() {
    return this.mode == 1;
  }
  sort(e) {
    return !e || e.depth < this.depth ? (this.next = e, this) : (e.next = this.sort(e.next), e);
  }
  get depth() {
    return this.context ? this.context.length : 0;
  }
}
xi.empty = new xi([], 2, null);
function La(s, e) {
  let t = /* @__PURE__ */ Object.create(null);
  for (let r of s)
    if (!Array.isArray(r.tag))
      t[r.tag.id] = r.class;
    else
      for (let o of r.tag)
        t[o.id] = r.class;
  let { scope: i, all: n = null } = e || {};
  return {
    style: (r) => {
      let o = n;
      for (let l of r)
        for (let a of l.set) {
          let h = t[a.id];
          if (h) {
            o = o ? o + " " + h : h;
            break;
          }
        }
      return o;
    },
    scope: i
  };
}
function $u(s, e) {
  let t = null;
  for (let i of s) {
    let n = i.style(e);
    n && (t = t ? t + " " + n : n);
  }
  return t;
}
function Bu(s, e, t, i = 0, n = s.length) {
  let r = new Wu(i, Array.isArray(e) ? e : [e], t);
  r.highlightRange(s.cursor(), i, n, "", r.highlighters), r.flush(n);
}
class Wu {
  constructor(e, t, i) {
    this.at = e, this.highlighters = t, this.span = i, this.class = "";
  }
  startSpan(e, t) {
    t != this.class && (this.flush(e), e > this.at && (this.at = e), this.class = t);
  }
  flush(e) {
    e > this.at && this.class && this.span(this.at, e, this.class);
  }
  highlightRange(e, t, i, n, r) {
    let { type: o, from: l, to: a } = e;
    if (l >= i || a <= t)
      return;
    o.isTop && (r = this.highlighters.filter((d) => !d.scope || d.scope(o)));
    let h = n, f = qu(e) || xi.empty, c = $u(r, f.tags);
    if (c && (h && (h += " "), h += c, f.mode == 1 && (n += (n ? " " : "") + c)), this.startSpan(Math.max(t, l), h), f.opaque)
      return;
    let u = e.tree && e.tree.prop(D.mounted);
    if (u && u.overlay) {
      let d = e.node.enter(u.overlay[0].from + l, 1), p = this.highlighters.filter((m) => !m.scope || m.scope(u.tree.type)), g = e.firstChild();
      for (let m = 0, O = l; ; m++) {
        let P = m < u.overlay.length ? u.overlay[m] : null, b = P ? P.from + l : a, R = Math.max(t, O), w = Math.min(i, b);
        if (R < w && g)
          for (; e.from < w && (this.highlightRange(e, R, w, n, r), this.startSpan(Math.min(w, e.to), h), !(e.to >= b || !e.nextSibling())); )
            ;
        if (!P || b > i)
          break;
        O = P.to + l, O > t && (this.highlightRange(d.cursor(), Math.max(t, P.from + l), Math.min(i, O), "", p), this.startSpan(Math.min(i, O), h));
      }
      g && e.parent();
    } else if (e.firstChild()) {
      u && (n = "");
      do
        if (!(e.to <= t)) {
          if (e.from >= i)
            break;
          this.highlightRange(e, t, i, n, r), this.startSpan(Math.min(i, e.to), h);
        }
      while (e.nextSibling());
      e.parent();
    }
  }
}
function qu(s) {
  let e = s.type.prop(za);
  for (; e && e.context && !s.matchContext(e.context); )
    e = e.next;
  return e || null;
}
const v = be.define, _i = v(), lt = v(), Bo = v(lt), Wo = v(lt), at = v(), Fi = v(at), is = v(at), qe = v(), St = v(qe), Be = v(), We = v(), Js = v(), ii = v(Js), Ui = v(), S = {
  /**
  A comment.
  */
  comment: _i,
  /**
  A line [comment](#highlight.tags.comment).
  */
  lineComment: v(_i),
  /**
  A block [comment](#highlight.tags.comment).
  */
  blockComment: v(_i),
  /**
  A documentation [comment](#highlight.tags.comment).
  */
  docComment: v(_i),
  /**
  Any kind of identifier.
  */
  name: lt,
  /**
  The [name](#highlight.tags.name) of a variable.
  */
  variableName: v(lt),
  /**
  A type [name](#highlight.tags.name).
  */
  typeName: Bo,
  /**
  A tag name (subtag of [`typeName`](#highlight.tags.typeName)).
  */
  tagName: v(Bo),
  /**
  A property or field [name](#highlight.tags.name).
  */
  propertyName: Wo,
  /**
  An attribute name (subtag of [`propertyName`](#highlight.tags.propertyName)).
  */
  attributeName: v(Wo),
  /**
  The [name](#highlight.tags.name) of a class.
  */
  className: v(lt),
  /**
  A label [name](#highlight.tags.name).
  */
  labelName: v(lt),
  /**
  A namespace [name](#highlight.tags.name).
  */
  namespace: v(lt),
  /**
  The [name](#highlight.tags.name) of a macro.
  */
  macroName: v(lt),
  /**
  A literal value.
  */
  literal: at,
  /**
  A string [literal](#highlight.tags.literal).
  */
  string: Fi,
  /**
  A documentation [string](#highlight.tags.string).
  */
  docString: v(Fi),
  /**
  A character literal (subtag of [string](#highlight.tags.string)).
  */
  character: v(Fi),
  /**
  An attribute value (subtag of [string](#highlight.tags.string)).
  */
  attributeValue: v(Fi),
  /**
  A number [literal](#highlight.tags.literal).
  */
  number: is,
  /**
  An integer [number](#highlight.tags.number) literal.
  */
  integer: v(is),
  /**
  A floating-point [number](#highlight.tags.number) literal.
  */
  float: v(is),
  /**
  A boolean [literal](#highlight.tags.literal).
  */
  bool: v(at),
  /**
  Regular expression [literal](#highlight.tags.literal).
  */
  regexp: v(at),
  /**
  An escape [literal](#highlight.tags.literal), for example a
  backslash escape in a string.
  */
  escape: v(at),
  /**
  A color [literal](#highlight.tags.literal).
  */
  color: v(at),
  /**
  A URL [literal](#highlight.tags.literal).
  */
  url: v(at),
  /**
  A language keyword.
  */
  keyword: Be,
  /**
  The [keyword](#highlight.tags.keyword) for the self or this
  object.
  */
  self: v(Be),
  /**
  The [keyword](#highlight.tags.keyword) for null.
  */
  null: v(Be),
  /**
  A [keyword](#highlight.tags.keyword) denoting some atomic value.
  */
  atom: v(Be),
  /**
  A [keyword](#highlight.tags.keyword) that represents a unit.
  */
  unit: v(Be),
  /**
  A modifier [keyword](#highlight.tags.keyword).
  */
  modifier: v(Be),
  /**
  A [keyword](#highlight.tags.keyword) that acts as an operator.
  */
  operatorKeyword: v(Be),
  /**
  A control-flow related [keyword](#highlight.tags.keyword).
  */
  controlKeyword: v(Be),
  /**
  A [keyword](#highlight.tags.keyword) that defines something.
  */
  definitionKeyword: v(Be),
  /**
  A [keyword](#highlight.tags.keyword) related to defining or
  interfacing with modules.
  */
  moduleKeyword: v(Be),
  /**
  An operator.
  */
  operator: We,
  /**
  An [operator](#highlight.tags.operator) that dereferences something.
  */
  derefOperator: v(We),
  /**
  Arithmetic-related [operator](#highlight.tags.operator).
  */
  arithmeticOperator: v(We),
  /**
  Logical [operator](#highlight.tags.operator).
  */
  logicOperator: v(We),
  /**
  Bit [operator](#highlight.tags.operator).
  */
  bitwiseOperator: v(We),
  /**
  Comparison [operator](#highlight.tags.operator).
  */
  compareOperator: v(We),
  /**
  [Operator](#highlight.tags.operator) that updates its operand.
  */
  updateOperator: v(We),
  /**
  [Operator](#highlight.tags.operator) that defines something.
  */
  definitionOperator: v(We),
  /**
  Type-related [operator](#highlight.tags.operator).
  */
  typeOperator: v(We),
  /**
  Control-flow [operator](#highlight.tags.operator).
  */
  controlOperator: v(We),
  /**
  Program or markup punctuation.
  */
  punctuation: Js,
  /**
  [Punctuation](#highlight.tags.punctuation) that separates
  things.
  */
  separator: v(Js),
  /**
  Bracket-style [punctuation](#highlight.tags.punctuation).
  */
  bracket: ii,
  /**
  Angle [brackets](#highlight.tags.bracket) (usually `<` and `>`
  tokens).
  */
  angleBracket: v(ii),
  /**
  Square [brackets](#highlight.tags.bracket) (usually `[` and `]`
  tokens).
  */
  squareBracket: v(ii),
  /**
  Parentheses (usually `(` and `)` tokens). Subtag of
  [bracket](#highlight.tags.bracket).
  */
  paren: v(ii),
  /**
  Braces (usually `{` and `}` tokens). Subtag of
  [bracket](#highlight.tags.bracket).
  */
  brace: v(ii),
  /**
  Content, for example plain text in XML or markup documents.
  */
  content: qe,
  /**
  [Content](#highlight.tags.content) that represents a heading.
  */
  heading: St,
  /**
  A level 1 [heading](#highlight.tags.heading).
  */
  heading1: v(St),
  /**
  A level 2 [heading](#highlight.tags.heading).
  */
  heading2: v(St),
  /**
  A level 3 [heading](#highlight.tags.heading).
  */
  heading3: v(St),
  /**
  A level 4 [heading](#highlight.tags.heading).
  */
  heading4: v(St),
  /**
  A level 5 [heading](#highlight.tags.heading).
  */
  heading5: v(St),
  /**
  A level 6 [heading](#highlight.tags.heading).
  */
  heading6: v(St),
  /**
  A prose [content](#highlight.tags.content) separator (such as a horizontal rule).
  */
  contentSeparator: v(qe),
  /**
  [Content](#highlight.tags.content) that represents a list.
  */
  list: v(qe),
  /**
  [Content](#highlight.tags.content) that represents a quote.
  */
  quote: v(qe),
  /**
  [Content](#highlight.tags.content) that is emphasized.
  */
  emphasis: v(qe),
  /**
  [Content](#highlight.tags.content) that is styled strong.
  */
  strong: v(qe),
  /**
  [Content](#highlight.tags.content) that is part of a link.
  */
  link: v(qe),
  /**
  [Content](#highlight.tags.content) that is styled as code or
  monospace.
  */
  monospace: v(qe),
  /**
  [Content](#highlight.tags.content) that has a strike-through
  style.
  */
  strikethrough: v(qe),
  /**
  Inserted text in a change-tracking format.
  */
  inserted: v(),
  /**
  Deleted text.
  */
  deleted: v(),
  /**
  Changed text.
  */
  changed: v(),
  /**
  An invalid or unsyntactic element.
  */
  invalid: v(),
  /**
  Metadata or meta-instruction.
  */
  meta: Ui,
  /**
  [Metadata](#highlight.tags.meta) that applies to the entire
  document.
  */
  documentMeta: v(Ui),
  /**
  [Metadata](#highlight.tags.meta) that annotates or adds
  attributes to a given syntactic element.
  */
  annotation: v(Ui),
  /**
  Processing instruction or preprocessor directive. Subtag of
  [meta](#highlight.tags.meta).
  */
  processingInstruction: v(Ui),
  /**
  [Modifier](#highlight.Tag^defineModifier) that indicates that a
  given element is being defined. Expected to be used with the
  various [name](#highlight.tags.name) tags.
  */
  definition: be.defineModifier("definition"),
  /**
  [Modifier](#highlight.Tag^defineModifier) that indicates that
  something is constant. Mostly expected to be used with
  [variable names](#highlight.tags.variableName).
  */
  constant: be.defineModifier("constant"),
  /**
  [Modifier](#highlight.Tag^defineModifier) used to indicate that
  a [variable](#highlight.tags.variableName) or [property
  name](#highlight.tags.propertyName) is being called or defined
  as a function.
  */
  function: be.defineModifier("function"),
  /**
  [Modifier](#highlight.Tag^defineModifier) that can be applied to
  [names](#highlight.tags.name) to indicate that they belong to
  the language's standard environment.
  */
  standard: be.defineModifier("standard"),
  /**
  [Modifier](#highlight.Tag^defineModifier) that indicates a given
  [names](#highlight.tags.name) is local to some scope.
  */
  local: be.defineModifier("local"),
  /**
  A generic variant [modifier](#highlight.Tag^defineModifier) that
  can be used to tag language-specific alternative variants of
  some common tag. It is recommended for themes to define special
  forms of at least the [string](#highlight.tags.string) and
  [variable name](#highlight.tags.variableName) tags, since those
  come up a lot.
  */
  special: be.defineModifier("special")
};
for (let s in S) {
  let e = S[s];
  e instanceof be && (e.name = s);
}
La([
  { tag: S.link, class: "tok-link" },
  { tag: S.heading, class: "tok-heading" },
  { tag: S.emphasis, class: "tok-emphasis" },
  { tag: S.strong, class: "tok-strong" },
  { tag: S.keyword, class: "tok-keyword" },
  { tag: S.atom, class: "tok-atom" },
  { tag: S.bool, class: "tok-bool" },
  { tag: S.url, class: "tok-url" },
  { tag: S.labelName, class: "tok-labelName" },
  { tag: S.inserted, class: "tok-inserted" },
  { tag: S.deleted, class: "tok-deleted" },
  { tag: S.literal, class: "tok-literal" },
  { tag: S.string, class: "tok-string" },
  { tag: S.number, class: "tok-number" },
  { tag: [S.regexp, S.escape, S.special(S.string)], class: "tok-string2" },
  { tag: S.variableName, class: "tok-variableName" },
  { tag: S.local(S.variableName), class: "tok-variableName tok-local" },
  { tag: S.definition(S.variableName), class: "tok-variableName tok-definition" },
  { tag: S.special(S.variableName), class: "tok-variableName2" },
  { tag: S.definition(S.propertyName), class: "tok-propertyName tok-definition" },
  { tag: S.typeName, class: "tok-typeName" },
  { tag: S.namespace, class: "tok-namespace" },
  { tag: S.className, class: "tok-className" },
  { tag: S.macroName, class: "tok-macroName" },
  { tag: S.propertyName, class: "tok-propertyName" },
  { tag: S.operator, class: "tok-operator" },
  { tag: S.comment, class: "tok-comment" },
  { tag: S.meta, class: "tok-meta" },
  { tag: S.invalid, class: "tok-invalid" },
  { tag: S.punctuation, class: "tok-punctuation" }
]);
var ns;
const Bt = /* @__PURE__ */ new D();
function zu(s) {
  return Q.define({
    combine: s ? (e) => e.concat(s) : void 0
  });
}
const Lu = /* @__PURE__ */ new D();
class Ae {
  /**
  Construct a language object. If you need to invoke this
  directly, first define a data facet with
  [`defineLanguageFacet`](https://codemirror.net/6/docs/ref/#language.defineLanguageFacet), and then
  configure your parser to [attach](https://codemirror.net/6/docs/ref/#language.languageDataProp) it
  to the language's outer syntax node.
  */
  constructor(e, t, i = [], n = "") {
    this.data = e, this.name = n, z.prototype.hasOwnProperty("tree") || Object.defineProperty(z.prototype, "tree", { get() {
      return ve(this);
    } }), this.parser = t, this.extension = [
      Yt.of(this),
      z.languageData.of((r, o, l) => {
        let a = qo(r, o, l), h = a.type.prop(Bt);
        if (!h)
          return [];
        let f = r.facet(h), c = a.type.prop(Lu);
        if (c) {
          let u = a.resolve(o - a.from, l);
          for (let d of c)
            if (d.test(u, r)) {
              let p = r.facet(d.facet);
              return d.type == "replace" ? p : p.concat(f);
            }
        }
        return f;
      })
    ].concat(i);
  }
  /**
  Query whether this language is active at the given position.
  */
  isActiveAt(e, t, i = -1) {
    return qo(e, t, i).type.prop(Bt) == this.data;
  }
  /**
  Find the document regions that were parsed using this language.
  The returned regions will _include_ any nested languages rooted
  in this language, when those exist.
  */
  findRegions(e) {
    let t = e.facet(Yt);
    if ((t == null ? void 0 : t.data) == this.data)
      return [{ from: 0, to: e.doc.length }];
    if (!t || !t.allowsNesting)
      return [];
    let i = [], n = (r, o) => {
      if (r.prop(Bt) == this.data) {
        i.push({ from: o, to: o + r.length });
        return;
      }
      let l = r.prop(D.mounted);
      if (l) {
        if (l.tree.prop(Bt) == this.data) {
          if (l.overlay)
            for (let a of l.overlay)
              i.push({ from: a.from + o, to: a.to + o });
          else
            i.push({ from: o, to: o + r.length });
          return;
        } else if (l.overlay) {
          let a = i.length;
          if (n(l.tree, l.overlay[0].from + o), i.length > a)
            return;
        }
      }
      for (let a = 0; a < r.children.length; a++) {
        let h = r.children[a];
        h instanceof j && n(h, r.positions[a] + o);
      }
    };
    return n(ve(e), 0), i;
  }
  /**
  Indicates whether this language allows nested languages. The
  default implementation returns true.
  */
  get allowsNesting() {
    return !0;
  }
}
Ae.setState = /* @__PURE__ */ F.define();
function qo(s, e, t) {
  let i = s.facet(Yt), n = ve(s).topNode;
  if (!i || i.allowsNesting)
    for (let r = n; r; r = r.enter(e, t, G.ExcludeBuffers | G.EnterBracketed))
      r.type.isTop && (n = r);
  return n;
}
class Sn extends Ae {
  constructor(e, t, i) {
    super(e, t, [], i), this.parser = t;
  }
  /**
  Define a language from a parser.
  */
  static define(e) {
    let t = zu(e.languageData);
    return new Sn(t, e.parser.configure({
      props: [Bt.add((i) => i.isTop ? t : void 0)]
    }), e.name);
  }
  /**
  Create a new instance of this language with a reconfigured
  version of its parser and optionally a new name.
  */
  configure(e, t) {
    return new Sn(this.data, this.parser.configure(e), t || this.name);
  }
  get allowsNesting() {
    return this.parser.hasWrappers();
  }
}
function ve(s) {
  let e = s.field(Ae.state, !1);
  return e ? e.tree : j.empty;
}
class Vu {
  /**
  Create an input object for the given document.
  */
  constructor(e) {
    this.doc = e, this.cursorPos = 0, this.string = "", this.cursor = e.iter();
  }
  get length() {
    return this.doc.length;
  }
  syncTo(e) {
    return this.string = this.cursor.next(e - this.cursorPos).value, this.cursorPos = e + this.string.length, this.cursorPos - this.string.length;
  }
  chunk(e) {
    return this.syncTo(e), this.string;
  }
  get lineChunks() {
    return !0;
  }
  read(e, t) {
    let i = this.cursorPos - this.string.length;
    return e < i || t >= this.cursorPos ? this.doc.sliceString(e, t) : this.string.slice(e - i, t - i);
  }
}
let ni = null;
class xn {
  constructor(e, t, i = [], n, r, o, l, a) {
    this.parser = e, this.state = t, this.fragments = i, this.tree = n, this.treeLen = r, this.viewport = o, this.skipped = l, this.scheduleOn = a, this.parse = null, this.tempSkipped = [];
  }
  /**
  @internal
  */
  static create(e, t, i) {
    return new xn(e, t, [], j.empty, 0, i, [], null);
  }
  startParse() {
    return this.parser.startParse(new Vu(this.state.doc), this.fragments);
  }
  /**
  @internal
  */
  work(e, t) {
    return t != null && t >= this.state.doc.length && (t = void 0), this.tree != j.empty && this.isDone(t ?? this.state.doc.length) ? (this.takeTree(), !0) : this.withContext(() => {
      var i;
      if (typeof e == "number") {
        let n = Date.now() + e;
        e = () => Date.now() > n;
      }
      for (this.parse || (this.parse = this.startParse()), t != null && (this.parse.stoppedAt == null || this.parse.stoppedAt > t) && t < this.state.doc.length && this.parse.stopAt(t); ; ) {
        let n = this.parse.advance();
        if (n)
          if (this.fragments = this.withoutTempSkipped(Tt.addTree(n, this.fragments, this.parse.stoppedAt != null)), this.treeLen = (i = this.parse.stoppedAt) !== null && i !== void 0 ? i : this.state.doc.length, this.tree = n, this.parse = null, this.treeLen < (t ?? this.state.doc.length))
            this.parse = this.startParse();
          else
            return !0;
        if (e())
          return !1;
      }
    });
  }
  /**
  @internal
  */
  takeTree() {
    let e, t;
    this.parse && (e = this.parse.parsedPos) >= this.treeLen && ((this.parse.stoppedAt == null || this.parse.stoppedAt > e) && this.parse.stopAt(e), this.withContext(() => {
      for (; !(t = this.parse.advance()); )
        ;
    }), this.treeLen = e, this.tree = t, this.fragments = this.withoutTempSkipped(Tt.addTree(this.tree, this.fragments, !0)), this.parse = null);
  }
  withContext(e) {
    let t = ni;
    ni = this;
    try {
      return e();
    } finally {
      ni = t;
    }
  }
  withoutTempSkipped(e) {
    for (let t; t = this.tempSkipped.pop(); )
      e = zo(e, t.from, t.to);
    return e;
  }
  /**
  @internal
  */
  changes(e, t) {
    let { fragments: i, tree: n, treeLen: r, viewport: o, skipped: l } = this;
    if (this.takeTree(), !e.empty) {
      let a = [];
      if (e.iterChangedRanges((h, f, c, u) => a.push({ fromA: h, toA: f, fromB: c, toB: u })), i = Tt.applyChanges(i, a), n = j.empty, r = 0, o = { from: e.mapPos(o.from, -1), to: e.mapPos(o.to, 1) }, this.skipped.length) {
        l = [];
        for (let h of this.skipped) {
          let f = e.mapPos(h.from, 1), c = e.mapPos(h.to, -1);
          f < c && l.push({ from: f, to: c });
        }
      }
    }
    return new xn(this.parser, t, i, n, r, o, l, this.scheduleOn);
  }
  /**
  @internal
  */
  updateViewport(e) {
    if (this.viewport.from == e.from && this.viewport.to == e.to)
      return !1;
    this.viewport = e;
    let t = this.skipped.length;
    for (let i = 0; i < this.skipped.length; i++) {
      let { from: n, to: r } = this.skipped[i];
      n < e.to && r > e.from && (this.fragments = zo(this.fragments, n, r), this.skipped.splice(i--, 1));
    }
    return this.skipped.length >= t ? !1 : (this.reset(), !0);
  }
  /**
  @internal
  */
  reset() {
    this.parse && (this.takeTree(), this.parse = null);
  }
  /**
  Notify the parse scheduler that the given region was skipped
  because it wasn't in view, and the parse should be restarted
  when it comes into view.
  */
  skipUntilInView(e, t) {
    this.skipped.push({ from: e, to: t });
  }
  /**
  Returns a parser intended to be used as placeholder when
  asynchronously loading a nested parser. It'll skip its input and
  mark it as not-really-parsed, so that the next update will parse
  it again.
  
  When `until` is given, a reparse will be scheduled when that
  promise resolves.
  */
  static getSkippingParser(e) {
    return new class extends Wa {
      createParse(t, i, n) {
        let r = n[0].from, o = n[n.length - 1].to;
        return {
          parsedPos: r,
          advance() {
            let a = ni;
            if (a) {
              for (let h of n)
                a.tempSkipped.push(h);
              e && (a.scheduleOn = a.scheduleOn ? Promise.all([a.scheduleOn, e]) : e);
            }
            return this.parsedPos = o, new j(me.none, [], [], o - r);
          },
          stoppedAt: null,
          stopAt() {
          }
        };
      }
    }();
  }
  /**
  @internal
  */
  isDone(e) {
    e = Math.min(e, this.state.doc.length);
    let t = this.fragments;
    return this.treeLen >= e && t.length && t[0].from == 0 && t[0].to >= e;
  }
  /**
  Get the context for the current parse, or `null` if no editor
  parse is in progress.
  */
  static get() {
    return ni;
  }
}
function zo(s, e, t) {
  return Tt.applyChanges(s, [{ fromA: e, toA: t, fromB: e, toB: t }]);
}
class jt {
  constructor(e) {
    this.context = e, this.tree = e.tree;
  }
  apply(e) {
    if (!e.docChanged && this.tree == this.context.tree)
      return this;
    let t = this.context.changes(e.changes, e.state), i = this.context.treeLen == e.startState.doc.length ? void 0 : Math.max(e.changes.mapPos(this.context.treeLen), t.viewport.to);
    return t.work(20, i) || t.takeTree(), new jt(t);
  }
  static init(e) {
    let t = Math.min(3e3, e.doc.length), i = xn.create(e.facet(Yt).parser, e, { from: 0, to: t });
    return i.work(20, t) || i.takeTree(), new jt(i);
  }
}
Ae.state = /* @__PURE__ */ Ue.define({
  create: jt.init,
  update(s, e) {
    for (let t of e.effects)
      if (t.is(Ae.setState))
        return t.value;
    return e.startState.facet(Yt) != e.state.facet(Yt) ? jt.init(e.state) : s.apply(e);
  }
});
let Va = (s) => {
  let e = setTimeout(
    () => s(),
    500
    /* Work.MaxPause */
  );
  return () => clearTimeout(e);
};
typeof requestIdleCallback < "u" && (Va = (s) => {
  let e = -1, t = setTimeout(
    () => {
      e = requestIdleCallback(s, {
        timeout: 400
        /* Work.MinPause */
      });
    },
    100
    /* Work.MinPause */
  );
  return () => e < 0 ? clearTimeout(t) : cancelIdleCallback(e);
});
const ss = typeof navigator < "u" && (!((ns = navigator.scheduling) === null || ns === void 0) && ns.isInputPending) ? () => navigator.scheduling.isInputPending() : null, Iu = /* @__PURE__ */ Ce.fromClass(class {
  constructor(e) {
    this.view = e, this.working = null, this.workScheduled = 0, this.chunkEnd = -1, this.chunkBudget = -1, this.work = this.work.bind(this), this.scheduleWork();
  }
  update(e) {
    let t = this.view.state.field(Ae.state).context;
    (t.updateViewport(e.view.viewport) || this.view.viewport.to > t.treeLen) && this.scheduleWork(), (e.docChanged || e.selectionSet) && (this.view.hasFocus && (this.chunkBudget += 50), this.scheduleWork()), this.checkAsyncSchedule(t);
  }
  scheduleWork() {
    if (this.working)
      return;
    let { state: e } = this.view, t = e.field(Ae.state);
    (t.tree != t.context.tree || !t.context.isDone(e.doc.length)) && (this.working = Va(this.work));
  }
  work(e) {
    this.working = null;
    let t = Date.now();
    if (this.chunkEnd < t && (this.chunkEnd < 0 || this.view.hasFocus) && (this.chunkEnd = t + 3e4, this.chunkBudget = 3e3), this.chunkBudget <= 0)
      return;
    let { state: i, viewport: { to: n } } = this.view, r = i.field(Ae.state);
    if (r.tree == r.context.tree && r.context.isDone(
      n + 1e5
      /* Work.MaxParseAhead */
    ))
      return;
    let o = Date.now() + Math.min(this.chunkBudget, 100, e && !ss ? Math.max(25, e.timeRemaining() - 5) : 1e9), l = r.context.treeLen < n && i.doc.length > n + 1e3, a = r.context.work(() => ss && ss() || Date.now() > o, n + (l ? 0 : 1e5));
    this.chunkBudget -= Date.now() - t, (a || this.chunkBudget <= 0) && (r.context.takeTree(), this.view.dispatch({ effects: Ae.setState.of(new jt(r.context)) })), this.chunkBudget > 0 && !(a && !l) && this.scheduleWork(), this.checkAsyncSchedule(r.context);
  }
  checkAsyncSchedule(e) {
    e.scheduleOn && (this.workScheduled++, e.scheduleOn.then(() => this.scheduleWork()).catch((t) => Ie(this.view.state, t)).then(() => this.workScheduled--), e.scheduleOn = null);
  }
  destroy() {
    this.working && this.working();
  }
  isWorking() {
    return !!(this.working || this.workScheduled > 0);
  }
}, {
  eventHandlers: { focus() {
    this.scheduleWork();
  } }
}), Yt = /* @__PURE__ */ Q.define({
  combine(s) {
    return s.length ? s[0] : null;
  },
  enables: (s) => [
    Ae.state,
    Iu,
    A.contentAttributes.compute([s], (e) => {
      let t = e.facet(s);
      return t && t.name ? { "data-language": t.name } : {};
    })
  ]
});
class Nu {
  /**
  Create a language support object.
  */
  constructor(e, t = []) {
    this.language = e, this.support = t, this.extension = [e, t];
  }
}
const Xu = /* @__PURE__ */ Q.define(), Ci = /* @__PURE__ */ Q.define({
  combine: (s) => {
    if (!s.length)
      return "  ";
    let e = s[0];
    if (!e || /\S/.test(e) || Array.from(e).some((t) => t != e[0]))
      throw new Error("Invalid indent unit: " + JSON.stringify(s[0]));
    return e;
  }
});
function bn(s) {
  let e = s.facet(Ci);
  return e.charCodeAt(0) == 9 ? s.tabSize * e.length : e.length;
}
function bi(s, e) {
  let t = "", i = s.tabSize, n = s.facet(Ci)[0];
  if (n == "	") {
    for (; e >= i; )
      t += "	", e -= i;
    n = " ";
  }
  for (let r = 0; r < e; r++)
    t += n;
  return t;
}
function Qr(s, e) {
  s instanceof z && (s = new $n(s));
  for (let i of s.state.facet(Xu)) {
    let n = i(s, e);
    if (n !== void 0)
      return n;
  }
  let t = ve(s.state);
  return t.length >= e ? _u(s, t, e) : null;
}
class $n {
  /**
  Create an indent context.
  */
  constructor(e, t = {}) {
    this.state = e, this.options = t, this.unit = bn(e);
  }
  /**
  Get a description of the line at the given position, taking
  [simulated line
  breaks](https://codemirror.net/6/docs/ref/#language.IndentContext.constructor^options.simulateBreak)
  into account. If there is such a break at `pos`, the `bias`
  argument determines whether the part of the line line before or
  after the break is used.
  */
  lineAt(e, t = 1) {
    let i = this.state.doc.lineAt(e), { simulateBreak: n, simulateDoubleBreak: r } = this.options;
    return n != null && n >= i.from && n <= i.to ? r && n == e ? { text: "", from: e } : (t < 0 ? n < e : n <= e) ? { text: i.text.slice(n - i.from), from: n } : { text: i.text.slice(0, n - i.from), from: i.from } : i;
  }
  /**
  Get the text directly after `pos`, either the entire line
  or the next 100 characters, whichever is shorter.
  */
  textAfterPos(e, t = 1) {
    if (this.options.simulateDoubleBreak && e == this.options.simulateBreak)
      return "";
    let { text: i, from: n } = this.lineAt(e, t);
    return i.slice(e - n, Math.min(i.length, e + 100 - n));
  }
  /**
  Find the column for the given position.
  */
  column(e, t = 1) {
    let { text: i, from: n } = this.lineAt(e, t), r = this.countColumn(i, e - n), o = this.options.overrideIndentation ? this.options.overrideIndentation(n) : -1;
    return o > -1 && (r += o - this.countColumn(i, i.search(/\S|$/))), r;
  }
  /**
  Find the column position (taking tabs into account) of the given
  position in the given string.
  */
  countColumn(e, t = e.length) {
    return An(e, this.state.tabSize, t);
  }
  /**
  Find the indentation column of the line at the given point.
  */
  lineIndent(e, t = 1) {
    let { text: i, from: n } = this.lineAt(e, t), r = this.options.overrideIndentation;
    if (r) {
      let o = r(n);
      if (o > -1)
        return o;
    }
    return this.countColumn(i, i.search(/\S|$/));
  }
  /**
  Returns the [simulated line
  break](https://codemirror.net/6/docs/ref/#language.IndentContext.constructor^options.simulateBreak)
  for this context, if any.
  */
  get simulatedBreak() {
    return this.options.simulateBreak || null;
  }
}
const Ia = /* @__PURE__ */ new D();
function _u(s, e, t) {
  let i = e.resolveStack(t), n = e.resolveInner(t, -1).resolve(t, 0).enterUnfinishedNodesBefore(t);
  if (n != i.node) {
    let r = [];
    for (let o = n; o && !(o.from < i.node.from || o.to > i.node.to || o.from == i.node.from && o.type == i.node.type); o = o.parent)
      r.push(o);
    for (let o = r.length - 1; o >= 0; o--)
      i = { node: r[o], next: i };
  }
  return Na(i, s, t);
}
function Na(s, e, t) {
  for (let i = s; i; i = i.next) {
    let n = Uu(i.node);
    if (n)
      return n(Pr.create(e, t, i));
  }
  return 0;
}
function Fu(s) {
  return s.pos == s.options.simulateBreak && s.options.simulateDoubleBreak;
}
function Uu(s) {
  let e = s.type.prop(Ia);
  if (e)
    return e;
  let t = s.firstChild, i;
  if (t && (i = t.type.prop(D.closedBy))) {
    let n = s.lastChild, r = n && i.indexOf(n.name) > -1;
    return (o) => Xa(o, !0, 1, void 0, r && !Fu(o) ? n.from : void 0);
  }
  return s.parent == null ? Gu : null;
}
function Gu() {
  return 0;
}
class Pr extends $n {
  constructor(e, t, i) {
    super(e.state, e.options), this.base = e, this.pos = t, this.context = i;
  }
  /**
  The syntax tree node to which the indentation strategy
  applies.
  */
  get node() {
    return this.context.node;
  }
  /**
  @internal
  */
  static create(e, t, i) {
    return new Pr(e, t, i);
  }
  /**
  Get the text directly after `this.pos`, either the entire line
  or the next 100 characters, whichever is shorter.
  */
  get textAfter() {
    return this.textAfterPos(this.pos);
  }
  /**
  Get the indentation at the reference line for `this.node`, which
  is the line on which it starts, unless there is a node that is
  _not_ a parent of this node covering the start of that line. If
  so, the line at the start of that node is tried, again skipping
  on if it is covered by another such node.
  */
  get baseIndent() {
    return this.baseIndentFor(this.node);
  }
  /**
  Get the indentation for the reference line of the given node
  (see [`baseIndent`](https://codemirror.net/6/docs/ref/#language.TreeIndentContext.baseIndent)).
  */
  baseIndentFor(e) {
    let t = this.state.doc.lineAt(e.from);
    for (; ; ) {
      let i = e.resolve(t.from);
      for (; i.parent && i.parent.from == i.from; )
        i = i.parent;
      if (Hu(i, e))
        break;
      t = this.state.doc.lineAt(i.from);
    }
    return this.lineIndent(t.from);
  }
  /**
  Continue looking for indentations in the node's parent nodes,
  and return the result of that.
  */
  continue() {
    return Na(this.context.next, this.base, this.pos);
  }
}
function Hu(s, e) {
  for (let t = e; t; t = t.parent)
    if (s == t)
      return !0;
  return !1;
}
function ju(s) {
  let e = s.node, t = e.childAfter(e.from), i = e.lastChild;
  if (!t)
    return null;
  let n = s.options.simulateBreak, r = s.state.doc.lineAt(t.from), o = n == null || n <= r.from ? r.to : Math.min(r.to, n);
  for (let l = t.to; ; ) {
    let a = e.childAfter(l);
    if (!a || a == i)
      return null;
    if (!a.type.isSkipped) {
      if (a.from >= o)
        return null;
      let h = /^ */.exec(r.text.slice(t.to - r.from))[0].length;
      return { from: t.from, to: t.to + h };
    }
    l = a.to;
  }
}
function rs({ closing: s, align: e = !0, units: t = 1 }) {
  return (i) => Xa(i, e, t, s);
}
function Xa(s, e, t, i, n) {
  let r = s.textAfter, o = r.match(/^\s*/)[0].length, l = i && r.slice(o, o + i.length) == i || n == s.pos + o, a = e ? ju(s) : null;
  return a ? l ? s.column(a.from) : s.column(a.to) : s.baseIndent + (l ? 0 : s.unit * t);
}
const Yu = 200;
function Zu() {
  return z.transactionFilter.of((s) => {
    if (!s.docChanged || !s.isUserEvent("input.type") && !s.isUserEvent("input.complete"))
      return s;
    let e = s.startState.languageDataAt("indentOnInput", s.startState.selection.main.head);
    if (!e.length)
      return s;
    let t = s.newDoc, { head: i } = s.newSelection.main, n = t.lineAt(i);
    if (i > n.from + Yu)
      return s;
    let r = t.sliceString(n.from, i);
    if (!e.some((h) => h.test(r)))
      return s;
    let { state: o } = s, l = -1, a = [];
    for (let { head: h } of o.selection.ranges) {
      let f = o.doc.lineAt(h);
      if (f.from == l)
        continue;
      l = f.from;
      let c = Qr(o, f.from);
      if (c == null)
        continue;
      let u = /^\s*/.exec(f.text)[0], d = bi(o, c);
      u != d && a.push({ from: f.from, to: f.from + u.length, insert: d });
    }
    return a.length ? [s, { changes: a, sequential: !0 }] : s;
  });
}
const Ku = /* @__PURE__ */ new D();
function Ju(s) {
  let e = s.firstChild, t = s.lastChild;
  return e && e.to < t.from ? { from: e.to, to: t.type.isError ? s.to : t.from } : null;
}
class Bn {
  constructor(e, t) {
    this.specs = e;
    let i;
    function n(l) {
      let a = dt.newName();
      return (i || (i = /* @__PURE__ */ Object.create(null)))["." + a] = l, a;
    }
    const r = typeof t.all == "string" ? t.all : t.all ? n(t.all) : void 0, o = t.scope;
    this.scope = o instanceof Ae ? (l) => l.prop(Bt) == o.data : o ? (l) => l == o : void 0, this.style = La(e.map((l) => ({
      tag: l.tag,
      class: l.class || n(Object.assign({}, l, { tag: null }))
    })), {
      all: r
    }).style, this.module = i ? new dt(i) : null, this.themeType = t.themeType;
  }
  /**
  Create a highlighter style that associates the given styles to
  the given tags. The specs must be objects that hold a style tag
  or array of tags in their `tag` property, and either a single
  `class` property providing a static CSS class (for highlighter
  that rely on external styling), or a
  [`style-mod`](https://code.haverbeke.berlin/marijn/style-mod#documentation)-style
  set of CSS properties (which define the styling for those tags).
  
  The CSS rules created for a highlighter will be emitted in the
  order of the spec's properties. That means that for elements that
  have multiple tags associated with them, styles defined further
  down in the list will have a higher CSS precedence than styles
  defined earlier.
  */
  static define(e, t) {
    return new Bn(e, t || {});
  }
}
const er = /* @__PURE__ */ Q.define(), ed = /* @__PURE__ */ Q.define({
  combine(s) {
    return s.length ? [s[0]] : null;
  }
});
function os(s) {
  let e = s.facet(er);
  return e.length ? e : s.facet(ed);
}
function td(s, e) {
  let t = [nd], i;
  return s instanceof Bn && (s.module && t.push(A.styleModule.of(s.module)), i = s.themeType), i ? t.push(er.computeN([A.darkTheme], (n) => n.facet(A.darkTheme) == (i == "dark") ? [s] : [])) : t.push(er.of(s)), t;
}
class id {
  constructor(e) {
    this.markCache = /* @__PURE__ */ Object.create(null), this.tree = ve(e.state), this.decorations = this.buildDeco(e, os(e.state)), this.decoratedTo = e.viewport.to;
  }
  update(e) {
    let t = ve(e.state), i = os(e.state), n = i != os(e.startState), { viewport: r } = e.view, o = e.changes.mapPos(this.decoratedTo, 1);
    t.length < r.to && !n && t.type == this.tree.type && o >= r.to ? (this.decorations = this.decorations.map(e.changes), this.decoratedTo = o) : (t != this.tree || e.viewportChanged || n) && (this.tree = t, this.decorations = this.buildDeco(e.view, i), this.decoratedTo = r.to);
  }
  buildDeco(e, t) {
    if (!t || !this.tree.length)
      return I.none;
    let i = new wt();
    for (let { from: n, to: r } of e.visibleRanges)
      Bu(this.tree, t, (o, l, a) => {
        i.add(o, l, this.markCache[a] || (this.markCache[a] = I.mark({ class: a })));
      }, n, r);
    return i.finish();
  }
}
const nd = /* @__PURE__ */ vi.high(/* @__PURE__ */ Ce.fromClass(id, {
  decorations: (s) => s.decorations
})), sd = /* @__PURE__ */ A.baseTheme({
  "&.cm-focused .cm-matchingBracket": { backgroundColor: "#328c8252" },
  "&.cm-focused .cm-nonmatchingBracket": { backgroundColor: "#bb555544" }
}), _a = 1e4, Fa = "()[]{}", Ua = /* @__PURE__ */ Q.define({
  combine(s) {
    return Pn(s, {
      afterCursor: !0,
      brackets: Fa,
      maxScanDistance: _a,
      renderMatch: ld
    });
  }
}), rd = /* @__PURE__ */ I.mark({ class: "cm-matchingBracket" }), od = /* @__PURE__ */ I.mark({ class: "cm-nonmatchingBracket" });
function ld(s) {
  let e = [], t = s.matched ? rd : od;
  return e.push(t.range(s.start.from, s.start.to)), s.end && e.push(t.range(s.end.from, s.end.to)), e;
}
function Lo(s) {
  let e = [], t = s.facet(Ua);
  for (let i of s.selection.ranges) {
    if (!i.empty)
      continue;
    let n = Xe(s, i.head, -1, t) || i.head > 0 && Xe(s, i.head - 1, 1, t) || t.afterCursor && (Xe(s, i.head, 1, t) || i.head < s.doc.length && Xe(s, i.head + 1, -1, t));
    n && (e = e.concat(t.renderMatch(n, s)));
  }
  return I.set(e, !0);
}
const ad = /* @__PURE__ */ Ce.fromClass(class {
  constructor(s) {
    this.paused = !1, this.decorations = Lo(s.state);
  }
  update(s) {
    (s.docChanged || s.selectionSet || this.paused) && (s.view.composing ? (this.decorations = this.decorations.map(s.changes), this.paused = !0) : (this.decorations = Lo(s.state), this.paused = !1));
  }
}, {
  decorations: (s) => s.decorations
}), hd = [
  ad,
  sd
];
function fd(s = {}) {
  return [Ua.of(s), hd];
}
const cd = /* @__PURE__ */ new D();
function tr(s, e, t) {
  let i = s.prop(e < 0 ? D.openedBy : D.closedBy);
  if (i)
    return i;
  if (s.name.length == 1) {
    let n = t.indexOf(s.name);
    if (n > -1 && n % 2 == (e < 0 ? 1 : 0))
      return [t[n + e]];
  }
  return null;
}
function ir(s) {
  let e = s.type.prop(cd);
  return e ? e(s.node) : s;
}
function Xe(s, e, t, i = {}) {
  let n = i.maxScanDistance || _a, r = i.brackets || Fa, o = ve(s), l = o.resolveInner(e, t);
  for (let a = l; a; a = a.parent) {
    let h = tr(a.type, t, r);
    if (h && a.from < a.to) {
      let f = ir(a);
      if (f && (t > 0 ? e >= f.from && e < f.to : e > f.from && e <= f.to))
        return ud(s, e, t, a, f, h, r);
    }
  }
  return dd(s, e, t, o, l.type, n, r);
}
function ud(s, e, t, i, n, r, o) {
  let l = i.parent, a = { from: n.from, to: n.to }, h = 0, f = l == null ? void 0 : l.cursor();
  if (f && (t < 0 ? f.childBefore(i.from) : f.childAfter(i.to)))
    do
      if (t < 0 ? f.to <= i.from : f.from >= i.to) {
        if (h == 0 && r.indexOf(f.type.name) > -1 && f.from < f.to) {
          let c = ir(f);
          return { start: a, end: c ? { from: c.from, to: c.to } : void 0, matched: !0 };
        } else if (tr(f.type, t, o))
          h++;
        else if (tr(f.type, -t, o)) {
          if (h == 0) {
            let c = ir(f);
            return {
              start: a,
              end: c && c.from < c.to ? { from: c.from, to: c.to } : void 0,
              matched: !1
            };
          }
          h--;
        }
      }
    while (t < 0 ? f.prevSibling() : f.nextSibling());
  return { start: a, matched: !1 };
}
function dd(s, e, t, i, n, r, o) {
  if (t < 0 ? !e : e == s.doc.length)
    return null;
  let l = t < 0 ? s.sliceDoc(e - 1, e) : s.sliceDoc(e, e + 1), a = o.indexOf(l);
  if (a < 0 || a % 2 == 0 != t > 0)
    return null;
  let h = { from: t < 0 ? e - 1 : e, to: t > 0 ? e + 1 : e }, f = s.doc.iterRange(e, t > 0 ? s.doc.length : 0), c = 0;
  for (let u = 0; !f.next().done && u <= r; ) {
    let d = f.value;
    t < 0 && (u += d.length);
    let p = e + u * t;
    for (let g = t > 0 ? 0 : d.length - 1, m = t > 0 ? d.length : -1; g != m; g += t) {
      let O = o.indexOf(d[g]);
      if (!(O < 0 || i.resolveInner(p + g, 1).type != n))
        if (O % 2 == 0 == t > 0)
          c++;
        else {
          if (c == 1)
            return { start: h, end: { from: p + g, to: p + g + 1 }, matched: O >> 1 == a >> 1 };
          c--;
        }
    }
    t > 0 && (u += d.length);
  }
  return f.done ? { start: h, matched: !1 } : null;
}
const pd = /* @__PURE__ */ Object.create(null), Vo = [me.none], Io = [], No = /* @__PURE__ */ Object.create(null), gd = /* @__PURE__ */ Object.create(null);
for (let [s, e] of [
  ["variable", "variableName"],
  ["variable-2", "variableName.special"],
  ["string-2", "string.special"],
  ["def", "variableName.definition"],
  ["tag", "tagName"],
  ["attribute", "attributeName"],
  ["type", "typeName"],
  ["builtin", "variableName.standard"],
  ["qualifier", "modifier"],
  ["error", "invalid"],
  ["header", "heading"],
  ["property", "propertyName"]
])
  gd[s] = /* @__PURE__ */ md(pd, e);
function ls(s, e) {
  Io.indexOf(s) > -1 || (Io.push(s), console.warn(e));
}
function md(s, e) {
  let t = [];
  for (let l of e.split(" ")) {
    let a = [];
    for (let h of l.split(".")) {
      let f = s[h] || S[h];
      f ? typeof f == "function" ? a.length ? a = a.map(f) : ls(h, `Modifier ${h} used at start of tag`) : a.length ? ls(h, `Tag ${h} used as modifier`) : a = Array.isArray(f) ? f : [f] : ls(h, `Unknown highlighting tag ${h}`);
    }
    for (let h of a)
      t.push(h);
  }
  if (!t.length)
    return 0;
  let i = e.replace(/ /g, "_"), n = i + " " + t.map((l) => l.id), r = No[n];
  if (r)
    return r.id;
  let o = No[n] = me.define({
    id: Vo.length,
    name: i,
    props: [qa({ [i]: t })]
  });
  return Vo.push(o), o.id;
}
U.RTL, U.LTR;
const Od = (s) => {
  let { state: e } = s, t = e.doc.lineAt(e.selection.main.from), i = Cr(s.state, t.from);
  return i.line ? yd(s) : i.block ? xd(s) : !1;
};
function Ar(s, e) {
  return ({ state: t, dispatch: i }) => {
    if (t.readOnly)
      return !1;
    let n = s(e, t);
    return n ? (i(t.update(n)), !0) : !1;
  };
}
const yd = /* @__PURE__ */ Ar(
  wd,
  0
  /* CommentOption.Toggle */
), Sd = /* @__PURE__ */ Ar(
  Ga,
  0
  /* CommentOption.Toggle */
), xd = /* @__PURE__ */ Ar(
  (s, e) => Ga(s, e, kd(e)),
  0
  /* CommentOption.Toggle */
);
function Cr(s, e) {
  let t = s.languageDataAt("commentTokens", e, 1);
  return t.length ? t[0] : {};
}
const si = 50;
function bd(s, { open: e, close: t }, i, n) {
  let r = s.sliceDoc(i - si, i), o = s.sliceDoc(n, n + si), l = /\s*$/.exec(r)[0].length, a = /^\s*/.exec(o)[0].length, h = r.length - l;
  if (r.slice(h - e.length, h) == e && o.slice(a, a + t.length) == t)
    return {
      open: { pos: i - l, margin: l && 1 },
      close: { pos: n + a, margin: a && 1 }
    };
  let f, c;
  n - i <= 2 * si ? f = c = s.sliceDoc(i, n) : (f = s.sliceDoc(i, i + si), c = s.sliceDoc(n - si, n));
  let u = /^\s*/.exec(f)[0].length, d = /\s*$/.exec(c)[0].length, p = c.length - d - t.length;
  return f.slice(u, u + e.length) == e && c.slice(p, p + t.length) == t ? {
    open: {
      pos: i + u + e.length,
      margin: /\s/.test(f.charAt(u + e.length)) ? 1 : 0
    },
    close: {
      pos: n - d - t.length,
      margin: /\s/.test(c.charAt(p - 1)) ? 1 : 0
    }
  } : null;
}
function kd(s) {
  let e = [];
  for (let t of s.selection.ranges) {
    let i = s.doc.lineAt(t.from), n = t.to <= i.to ? i : s.doc.lineAt(t.to);
    n.from > i.from && n.from == t.to && (n = t.to == i.to + 1 ? i : s.doc.lineAt(t.to - 1));
    let r = e.length - 1;
    r >= 0 && e[r].to > i.from ? e[r].to = n.to : e.push({ from: i.from + /^\s*/.exec(i.text)[0].length, to: n.to });
  }
  return e;
}
function Ga(s, e, t = e.selection.ranges) {
  let i = t.map((r) => Cr(e, r.from).block);
  if (!i.every((r) => r))
    return null;
  let n = t.map((r, o) => bd(e, i[o], r.from, r.to));
  if (s != 2 && !n.every((r) => r))
    return { changes: e.changes(t.map((r, o) => n[o] ? [] : [{ from: r.from, insert: i[o].open + " " }, { from: r.to, insert: " " + i[o].close }])) };
  if (s != 1 && n.some((r) => r)) {
    let r = [];
    for (let o = 0, l; o < n.length; o++)
      if (l = n[o]) {
        let a = i[o], { open: h, close: f } = l;
        r.push({ from: h.pos - a.open.length, to: h.pos + h.margin }, { from: f.pos - f.margin, to: f.pos + a.close.length });
      }
    return { changes: r };
  }
  return null;
}
function wd(s, e, t = e.selection.ranges) {
  let i = [], n = -1;
  e: for (let { from: r, to: o } of t) {
    let l = i.length, a = 1e9, h;
    for (let f = r; f <= o; ) {
      let c = e.doc.lineAt(f);
      if (h == null && (h = Cr(e, c.from).line, !h))
        continue e;
      if (c.from > n && (r == o || o > c.from)) {
        n = c.from;
        let u = /^\s*/.exec(c.text)[0].length, d = u == c.length, p = c.text.slice(u, u + h.length) == h ? u : -1;
        u < c.text.length && u < a && (a = u), i.push({ line: c, comment: p, token: h, indent: u, empty: d, single: !1 });
      }
      f = c.to + 1;
    }
    if (a < 1e9)
      for (let f = l; f < i.length; f++)
        i[f].indent < i[f].line.text.length && (i[f].indent = a);
    i.length == l + 1 && (i[l].single = !0);
  }
  if (s != 2 && i.some((r) => r.comment < 0 && (!r.empty || r.single))) {
    let r = [];
    for (let { line: l, token: a, indent: h, empty: f, single: c } of i)
      (c || !f) && r.push({ from: l.from + h, insert: a + " " });
    let o = e.changes(r);
    return { changes: o, selection: e.selection.map(o, 1) };
  } else if (s != 1 && i.some((r) => r.comment >= 0)) {
    let r = [];
    for (let { line: o, comment: l, token: a } of i)
      if (l >= 0) {
        let h = o.from + l, f = h + a.length;
        o.text[f - o.from] == " " && f++, r.push({ from: h, to: f });
      }
    return { changes: r };
  }
  return null;
}
const nr = /* @__PURE__ */ st.define(), vd = /* @__PURE__ */ st.define(), Td = /* @__PURE__ */ Q.define(), Ha = /* @__PURE__ */ Q.define({
  combine(s) {
    return Pn(s, {
      minDepth: 100,
      newGroupDelay: 500,
      joinToEvent: (e, t) => t
    }, {
      minDepth: Math.max,
      newGroupDelay: Math.min,
      joinToEvent: (e, t) => (i, n) => e(i, n) || t(i, n)
    });
  }
}), ja = /* @__PURE__ */ Ue.define({
  create() {
    return _e.empty;
  },
  update(s, e) {
    let t = e.state.facet(Ha), i = e.annotation(nr);
    if (i) {
      let a = pe.fromTransaction(e, i.selection), h = i.side, f = h == 0 ? s.undone : s.done;
      return a ? f = kn(f, f.length, t.minDepth, a) : f = Ka(f, e.startState.selection), new _e(h == 0 ? i.rest : f, h == 0 ? f : i.rest);
    }
    let n = e.annotation(vd);
    if ((n == "full" || n == "before") && (s = s.isolate()), e.annotation(Z.addToHistory) === !1)
      return e.changes.empty ? s : s.addMapping(e.changes.desc);
    let r = pe.fromTransaction(e), o = e.annotation(Z.time), l = e.annotation(Z.userEvent);
    return r ? s = s.addChanges(r, o, l, t, e) : e.selection && (s = s.addSelection(e.startState.selection, o, l, t.newGroupDelay)), (n == "full" || n == "after") && (s = s.isolate()), s;
  },
  toJSON(s) {
    return { done: s.done.map((e) => e.toJSON()), undone: s.undone.map((e) => e.toJSON()) };
  },
  fromJSON(s) {
    return new _e(s.done.map(pe.fromJSON), s.undone.map(pe.fromJSON));
  }
});
function Qd(s = {}) {
  return [
    ja,
    Ha.of(s),
    A.domEventHandlers({
      beforeinput(e, t) {
        let i = e.inputType == "historyUndo" ? Ya : e.inputType == "historyRedo" ? sr : null;
        return i ? (e.preventDefault(), i(t)) : !1;
      }
    })
  ];
}
function Wn(s, e) {
  return function({ state: t, dispatch: i }) {
    if (!e && t.readOnly)
      return !1;
    let n = t.field(ja, !1);
    if (!n)
      return !1;
    let r = n.pop(s, t, e);
    return r ? (i(r), !0) : !1;
  };
}
const Ya = /* @__PURE__ */ Wn(0, !1), sr = /* @__PURE__ */ Wn(1, !1), Pd = /* @__PURE__ */ Wn(0, !0), Ad = /* @__PURE__ */ Wn(1, !0);
class pe {
  constructor(e, t, i, n, r) {
    this.changes = e, this.effects = t, this.mapped = i, this.startSelection = n, this.selectionsAfter = r;
  }
  setSelAfter(e) {
    return new pe(this.changes, this.effects, this.mapped, this.startSelection, e);
  }
  toJSON() {
    var e, t, i;
    return {
      changes: (e = this.changes) === null || e === void 0 ? void 0 : e.toJSON(),
      mapped: (t = this.mapped) === null || t === void 0 ? void 0 : t.toJSON(),
      startSelection: (i = this.startSelection) === null || i === void 0 ? void 0 : i.toJSON(),
      selectionsAfter: this.selectionsAfter.map((n) => n.toJSON())
    };
  }
  static fromJSON(e) {
    return new pe(e.changes && K.fromJSON(e.changes), [], e.mapped && Fe.fromJSON(e.mapped), e.startSelection && y.fromJSON(e.startSelection), e.selectionsAfter.map(y.fromJSON));
  }
  // This does not check `addToHistory` and such, it assumes the
  // transaction needs to be converted to an item. Returns null when
  // there are no changes or effects in the transaction.
  static fromTransaction(e, t) {
    let i = we;
    for (let n of e.startState.facet(Td)) {
      let r = n(e);
      r.length && (i = i.concat(r));
    }
    return !i.length && e.changes.empty ? null : new pe(e.changes.invert(e.startState.doc), i, void 0, t || e.startState.selection, we);
  }
  static selection(e) {
    return new pe(void 0, we, void 0, void 0, e);
  }
}
function kn(s, e, t, i) {
  let n = e + 1 > t + 20 ? e - t - 1 : 0, r = s.slice(n, e);
  return r.push(i), r;
}
function Cd(s, e) {
  let t = [], i = !1;
  return s.iterChangedRanges((n, r) => t.push(n, r)), e.iterChangedRanges((n, r, o, l) => {
    for (let a = 0; a < t.length; ) {
      let h = t[a++], f = t[a++];
      l >= h && o <= f && (i = !0);
    }
  }), i;
}
function Rd(s, e) {
  return s.ranges.length == e.ranges.length && s.ranges.filter((t, i) => t.empty != e.ranges[i].empty).length === 0;
}
function Za(s, e) {
  return s.length ? e.length ? s.concat(e) : s : e;
}
const we = [], Md = 200;
function Ka(s, e) {
  if (s.length) {
    let t = s[s.length - 1], i = t.selectionsAfter.slice(Math.max(0, t.selectionsAfter.length - Md));
    return i.length && i[i.length - 1].eq(e) ? s : (i.push(e), kn(s, s.length - 1, 1e9, t.setSelAfter(i)));
  } else
    return [pe.selection([e])];
}
function Ed(s) {
  let e = s[s.length - 1], t = s.slice();
  return t[s.length - 1] = e.setSelAfter(e.selectionsAfter.slice(0, e.selectionsAfter.length - 1)), t;
}
function as(s, e) {
  if (!s.length)
    return s;
  let t = s.length, i = we;
  for (; t; ) {
    let n = Dd(s[t - 1], e, i);
    if (n.changes && !n.changes.empty || n.effects.length) {
      let r = s.slice(0, t);
      return r[t - 1] = n, r;
    } else
      e = n.mapped, t--, i = n.selectionsAfter;
  }
  return i.length ? [pe.selection(i)] : we;
}
function Dd(s, e, t) {
  let i = Za(s.selectionsAfter.length ? s.selectionsAfter.map((l) => l.map(e)) : we, t);
  if (!s.changes)
    return pe.selection(i);
  let n = s.changes.map(e), r = e.mapDesc(s.changes, !0), o = s.mapped ? s.mapped.composeDesc(r) : r;
  return new pe(n, F.mapEffects(s.effects, e), o, s.startSelection.map(r), i);
}
const $d = /^(input\.type|delete)($|\.)/;
class _e {
  constructor(e, t, i = 0, n = void 0) {
    this.done = e, this.undone = t, this.prevTime = i, this.prevUserEvent = n;
  }
  isolate() {
    return this.prevTime ? new _e(this.done, this.undone) : this;
  }
  addChanges(e, t, i, n, r) {
    let o = this.done, l = o[o.length - 1];
    return l && l.changes && !l.changes.empty && e.changes && (!i || $d.test(i)) && (!l.selectionsAfter.length && t - this.prevTime < n.newGroupDelay && n.joinToEvent(r, Cd(l.changes, e.changes)) || // For compose (but not compose.start) events, always join with previous event
    i == "input.type.compose") ? o = kn(o, o.length - 1, n.minDepth, new pe(e.changes.compose(l.changes), Za(F.mapEffects(e.effects, l.changes), l.effects), l.mapped, l.startSelection, we)) : o = kn(o, o.length, n.minDepth, e), new _e(o, we, t, i);
  }
  addSelection(e, t, i, n) {
    let r = this.done.length ? this.done[this.done.length - 1].selectionsAfter : we;
    return r.length > 0 && t - this.prevTime < n && i == this.prevUserEvent && i && /^select($|\.)/.test(i) && Rd(r[r.length - 1], e) ? this : new _e(Ka(this.done, e), this.undone, t, i);
  }
  addMapping(e) {
    return new _e(as(this.done, e), as(this.undone, e), this.prevTime, this.prevUserEvent);
  }
  pop(e, t, i) {
    let n = e == 0 ? this.done : this.undone;
    if (n.length == 0)
      return null;
    let r = n[n.length - 1], o = r.selectionsAfter[0] || (r.startSelection ? r.startSelection.map(r.changes.invertedDesc, 1) : t.selection);
    if (i && r.selectionsAfter.length)
      return t.update({
        selection: r.selectionsAfter[r.selectionsAfter.length - 1],
        annotations: nr.of({ side: e, rest: Ed(n), selection: o }),
        userEvent: e == 0 ? "select.undo" : "select.redo",
        scrollIntoView: !0
      });
    if (r.changes) {
      let l = n.length == 1 ? we : n.slice(0, n.length - 1);
      return r.mapped && (l = as(l, r.mapped)), t.update({
        changes: r.changes,
        selection: r.startSelection,
        effects: r.effects,
        annotations: nr.of({ side: e, rest: l, selection: o }),
        filter: !1,
        userEvent: e == 0 ? "undo" : "redo",
        scrollIntoView: !0
      });
    } else
      return null;
  }
}
_e.empty = /* @__PURE__ */ new _e(we, we);
const Bd = [
  { key: "Mod-z", run: Ya, preventDefault: !0 },
  { key: "Mod-y", mac: "Mod-Shift-z", run: sr, preventDefault: !0 },
  { linux: "Ctrl-Shift-z", run: sr, preventDefault: !0 },
  { key: "Mod-u", run: Pd, preventDefault: !0 },
  { key: "Alt-u", mac: "Mod-Shift-u", run: Ad, preventDefault: !0 }
];
function Zt(s, e) {
  return y.create(s.ranges.map(e), s.mainIndex);
}
function Me(s, e) {
  return s.update({ selection: e, scrollIntoView: !0, userEvent: "select" });
}
function Ee({ state: s, dispatch: e }, t) {
  let i = Zt(s.selection, t);
  return i.eq(s.selection, !0) ? !1 : (e(Me(s, i)), !0);
}
function qn(s, e) {
  return y.cursor(e ? s.to : s.from);
}
function Ja(s, e) {
  return Ee(s, (t) => t.empty ? s.moveByChar(t, e) : qn(t, e));
}
function ae(s) {
  return s.textDirectionAt(s.state.selection.main.head) == U.LTR;
}
const eh = (s) => Ja(s, !ae(s)), th = (s) => Ja(s, ae(s));
function ih(s, e) {
  return Ee(s, (t) => t.empty ? s.moveByGroup(t, e) : qn(t, e));
}
const Wd = (s) => ih(s, !ae(s)), qd = (s) => ih(s, ae(s));
function zd(s, e, t) {
  if (e.type.prop(t))
    return !0;
  let i = e.to - e.from;
  return i && (i > 2 || /[^\s,.;:]/.test(s.sliceDoc(e.from, e.to))) || e.firstChild;
}
function zn(s, e, t) {
  let i = ve(s).resolveInner(e.head), n = t ? D.closedBy : D.openedBy;
  for (let a = e.head; ; ) {
    let h = t ? i.childAfter(a) : i.childBefore(a);
    if (!h)
      break;
    zd(s, h, n) ? i = h : a = t ? h.to : h.from;
  }
  let r = i.type.prop(n), o, l;
  return r && (o = t ? Xe(s, i.from, 1) : Xe(s, i.to, -1)) && o.matched ? l = t ? o.end.to : o.end.from : l = t ? i.to : i.from, y.cursor(l, t ? -1 : 1);
}
const Ld = (s) => Ee(s, (e) => zn(s.state, e, !ae(s))), Vd = (s) => Ee(s, (e) => zn(s.state, e, ae(s)));
function nh(s, e) {
  return Ee(s, (t) => {
    if (!t.empty)
      return qn(t, e);
    let i = s.moveVertically(t, e);
    return i.head != t.head ? i : s.moveToLineBoundary(t, e);
  });
}
const sh = (s) => nh(s, !1), rh = (s) => nh(s, !0);
function oh(s) {
  let e = s.scrollDOM.clientHeight < s.scrollDOM.scrollHeight - 2, t = 0, i = 0, n;
  if (e) {
    for (let r of s.state.facet(A.scrollMargins)) {
      let o = r(s);
      o != null && o.top && (t = Math.max(o == null ? void 0 : o.top, t)), o != null && o.bottom && (i = Math.max(o == null ? void 0 : o.bottom, i));
    }
    n = s.scrollDOM.clientHeight - t - i;
  } else
    n = (s.dom.ownerDocument.defaultView || window).innerHeight;
  return {
    marginTop: t,
    marginBottom: i,
    selfScroll: e,
    height: Math.max(s.defaultLineHeight, n - 5)
  };
}
function lh(s, e) {
  let t = oh(s), { state: i } = s, n = Zt(i.selection, (o) => o.empty ? s.moveVertically(o, e, t.height) : qn(o, e));
  if (n.eq(i.selection))
    return !1;
  let r;
  if (t.selfScroll) {
    let o = s.coordsAtPos(i.selection.main.head), l = s.scrollDOM.getBoundingClientRect(), a = l.top + t.marginTop, h = l.bottom - t.marginBottom;
    o && o.top > a && o.bottom < h && (r = A.scrollIntoView(n.main.head, { y: "start", yMargin: o.top - a }));
  }
  return s.dispatch(Me(i, n), { effects: r }), !0;
}
const Xo = (s) => lh(s, !1), rr = (s) => lh(s, !0);
function yt(s, e, t) {
  let i = s.lineBlockAt(e.head), n = s.moveToLineBoundary(e, t);
  if (n.head == e.head && n.head != (t ? i.to : i.from) && (n = s.moveToLineBoundary(e, t, !1)), !t && n.head == i.from && i.length) {
    let r = /^\s*/.exec(s.state.sliceDoc(i.from, Math.min(i.from + 100, i.to)))[0].length;
    r && e.head != i.from + r && (n = y.cursor(i.from + r));
  }
  return n;
}
const Id = (s) => Ee(s, (e) => yt(s, e, !0)), Nd = (s) => Ee(s, (e) => yt(s, e, !1)), Xd = (s) => Ee(s, (e) => yt(s, e, !ae(s))), _d = (s) => Ee(s, (e) => yt(s, e, ae(s))), Fd = (s) => Ee(s, (e) => s.moveToLineBoundary(e, !1, !1)), Ud = (s) => Ee(s, (e) => s.moveToLineBoundary(e, !0, !1));
function Gd(s, e, t) {
  let i = !1, n = Zt(s.selection, (r) => {
    let o = Xe(s, r.head, -1) || Xe(s, r.head, 1) || r.head > 0 && Xe(s, r.head - 1, 1) || r.head < s.doc.length && Xe(s, r.head + 1, -1);
    if (!o || !o.end)
      return r;
    i = !0;
    let l = o.start.from == r.head ? o.end.to : o.end.from;
    return y.cursor(l);
  });
  return i ? (e(Me(s, n)), !0) : !1;
}
const Hd = ({ state: s, dispatch: e }) => Gd(s, e);
function Te(s, e, t) {
  let i = Zt(s.state.selection, (n) => {
    n.undirectional && n.head >= n.anchor != e && (n = y.range(n.head, n.anchor));
    let r = t(n);
    return y.range(n.anchor, r.head, r.goalColumn, r.bidiLevel || void 0, r.assoc);
  });
  return i.eq(s.state.selection) ? !1 : (s.dispatch(Me(s.state, i)), !0);
}
function ah(s, e) {
  return Te(s, e, (t) => s.moveByChar(t, e));
}
const hh = (s) => ah(s, !ae(s)), fh = (s) => ah(s, ae(s));
function ch(s, e) {
  return Te(s, e, (t) => s.moveByGroup(t, e));
}
const jd = (s) => ch(s, !ae(s)), Yd = (s) => ch(s, ae(s)), Zd = (s) => {
  let e = !ae(s);
  return Te(s, e, (t) => zn(s.state, t, e));
}, Kd = (s) => {
  let e = ae(s);
  return Te(s, e, (t) => zn(s.state, t, e));
};
function uh(s, e) {
  return Te(s, e, (t) => s.moveVertically(t, e));
}
const dh = (s) => uh(s, !1), ph = (s) => uh(s, !0);
function gh(s, e) {
  return Te(s, e, (t) => s.moveVertically(t, e, oh(s).height));
}
const _o = (s) => gh(s, !1), Fo = (s) => gh(s, !0), Jd = (s) => Te(s, !0, (e) => yt(s, e, !0)), ep = (s) => Te(s, !1, (e) => yt(s, e, !1)), tp = (s) => {
  let e = !ae(s);
  return Te(s, e, (t) => yt(s, t, e));
}, ip = (s) => {
  let e = ae(s);
  return Te(s, e, (t) => yt(s, t, e));
}, np = (s) => Te(s, !1, (e) => y.cursor(s.lineBlockAt(e.head).from)), sp = (s) => Te(s, !0, (e) => y.cursor(s.lineBlockAt(e.head).to)), Uo = ({ state: s, dispatch: e }) => (e(Me(s, { anchor: 0 })), !0), Go = ({ state: s, dispatch: e }) => (e(Me(s, { anchor: s.doc.length })), !0), Ho = ({ state: s, dispatch: e }) => (e(Me(s, { anchor: s.selection.main.anchor, head: 0 })), !0), jo = ({ state: s, dispatch: e }) => (e(Me(s, { anchor: s.selection.main.anchor, head: s.doc.length })), !0), rp = ({ state: s, dispatch: e }) => (e(s.update({ selection: { anchor: 0, head: s.doc.length }, userEvent: "select" })), !0), op = ({ state: s, dispatch: e }) => {
  let t = Ln(s).map(({ from: i, to: n }) => y.undirectionalRange(i, Math.min(n + 1, s.doc.length)));
  return e(s.update({ selection: y.create(t), userEvent: "select" })), !0;
}, lp = ({ state: s, dispatch: e }) => {
  let t = Zt(s.selection, (i) => {
    let n = ve(s), r = n.resolveStack(i.from, 1);
    if (i.empty) {
      let o = n.resolveStack(i.from, -1);
      o.node.from >= r.node.from && o.node.to <= r.node.to && (r = o);
    }
    for (let o = r; o; o = o.next) {
      let { node: l } = o;
      if ((l.from < i.from && l.to >= i.to || l.to > i.to && l.from <= i.from) && o.next)
        return y.undirectionalRange(l.from, l.to);
    }
    return i;
  });
  return t.eq(s.selection) ? !1 : (e(Me(s, t)), !0);
};
function mh(s, e) {
  let { state: t } = s, i = t.selection, n = t.selection.ranges.slice();
  for (let r of t.selection.ranges) {
    let o = t.doc.lineAt(r.head);
    if (e ? o.to < s.state.doc.length : o.from > 0)
      for (let l = r; ; ) {
        let a = s.moveVertically(l, e);
        if (a.head < o.from || a.head > o.to) {
          n.some((h) => h.head == a.head) || n.push(a);
          break;
        } else {
          if (a.head == l.head)
            break;
          l = a;
        }
      }
  }
  return n.length == i.ranges.length ? !1 : (s.dispatch(Me(t, y.create(n, n.length - 1))), !0);
}
const ap = (s) => mh(s, !1), hp = (s) => mh(s, !0), fp = ({ state: s, dispatch: e }) => {
  let t = s.selection, i = null;
  return t.ranges.length > 1 ? i = y.create([t.main]) : t.main.empty || (i = y.create([y.cursor(t.main.head)])), i ? (e(Me(s, i)), !0) : !1;
};
function Ri(s, e) {
  if (s.state.readOnly)
    return !1;
  let t = "delete.selection", { state: i } = s, n = i.changeByRange((r) => {
    let { from: o, to: l } = r;
    if (o == l) {
      let a = e(r);
      a < o ? (t = "delete.backward", a = Gi(s, a, !1)) : a > o && (t = "delete.forward", a = Gi(s, a, !0)), o = Math.min(o, a), l = Math.max(l, a);
    } else
      o = Gi(s, o, !1), l = Gi(s, l, !0);
    return o == l ? { range: r } : { changes: { from: o, to: l }, range: y.cursor(o, o < r.head ? -1 : 1) };
  });
  return n.changes.empty ? !1 : (s.dispatch(i.update(n, {
    scrollIntoView: !0,
    userEvent: t,
    effects: t == "delete.selection" ? A.announce.of(i.phrase("Selection deleted")) : void 0
  })), !0);
}
function Gi(s, e, t) {
  if (s instanceof A)
    for (let i of s.state.facet(A.atomicRanges).map((n) => n(s)))
      i.between(e, e, (n, r) => {
        n < e && r > e && (e = t ? r : n);
      });
  return e;
}
const Oh = (s, e, t) => Ri(s, (i) => {
  let n = i.from, { state: r } = s, o = r.doc.lineAt(n), l, a;
  if (t && !e && n > o.from && n < o.from + 200 && !/[^ \t]/.test(l = o.text.slice(0, n - o.from))) {
    if (l[l.length - 1] == "	")
      return n - 1;
    let h = An(l, r.tabSize), f = h % bn(r) || bn(r);
    for (let c = 0; c < f && l[l.length - 1 - c] == " "; c++)
      n--;
    a = n;
  } else
    a = oe(o.text, n - o.from, e, e) + o.from, a == n && o.number != (e ? r.doc.lines : 1) ? a += e ? 1 : -1 : !e && /[\ufe00-\ufe0f]/.test(o.text.slice(a - o.from, n - o.from)) && (a = oe(o.text, a - o.from, !1, !1) + o.from);
  return a;
}), or = (s) => Oh(s, !1, !0), yh = (s) => Oh(s, !0, !1), Sh = (s, e) => Ri(s, (t) => {
  let i = t.head, { state: n } = s, r = n.doc.lineAt(i), o = n.charCategorizer(i);
  for (let l = null; ; ) {
    if (i == (e ? r.to : r.from)) {
      i == t.head && r.number != (e ? n.doc.lines : 1) && (i += e ? 1 : -1);
      break;
    }
    let a = oe(r.text, i - r.from, e) + r.from, h = r.text.slice(Math.min(i, a) - r.from, Math.max(i, a) - r.from), f = o(h);
    if (l != null && f != l)
      break;
    (h != " " || i != t.head) && (l = f), i = a;
  }
  return i;
}), xh = (s) => Sh(s, !1), cp = (s) => Sh(s, !0), up = (s) => Ri(s, (e) => {
  let t = s.lineBlockAt(e.head).to;
  return e.head < t ? t : Math.min(s.state.doc.length, e.head + 1);
}), dp = (s) => Ri(s, (e) => {
  let t = s.moveToLineBoundary(e, !1).head;
  return e.head > t ? t : Math.max(0, e.head - 1);
}), pp = (s) => Ri(s, (e) => {
  let t = s.moveToLineBoundary(e, !0).head;
  return e.head < t ? t : Math.min(s.state.doc.length, e.head + 1);
}), gp = ({ state: s, dispatch: e }) => {
  if (s.readOnly)
    return !1;
  let t = s.changeByRange((i) => ({
    changes: { from: i.from, to: i.to, insert: q.of(["", ""]) },
    range: y.cursor(i.from)
  }));
  return e(s.update(t, { scrollIntoView: !0, userEvent: "input" })), !0;
}, mp = ({ state: s, dispatch: e }) => {
  if (s.readOnly)
    return !1;
  let t = s.changeByRange((i) => {
    if (!i.empty || i.from == 0 || i.from == s.doc.length)
      return { range: i };
    let n = i.from, r = s.doc.lineAt(n), o = n == r.from ? n - 1 : oe(r.text, n - r.from, !1) + r.from, l = n == r.to ? n + 1 : oe(r.text, n - r.from, !0) + r.from;
    return {
      changes: { from: o, to: l, insert: s.doc.slice(n, l).append(s.doc.slice(o, n)) },
      range: y.cursor(l)
    };
  });
  return t.changes.empty ? !1 : (e(s.update(t, { scrollIntoView: !0, userEvent: "move.character" })), !0);
};
function Ln(s) {
  let e = [], t = -1;
  for (let i of s.selection.ranges) {
    let n = s.doc.lineAt(i.from), r = s.doc.lineAt(i.to);
    if (!i.empty && i.to == r.from && (r = s.doc.lineAt(i.to - 1)), t >= n.number) {
      let o = e[e.length - 1];
      o.to = r.to, o.ranges.push(i);
    } else
      e.push({ from: n.from, to: r.to, ranges: [i] });
    t = r.number + 1;
  }
  return e;
}
function bh(s, e, t) {
  if (s.readOnly)
    return !1;
  let i = [], n = [];
  for (let r of Ln(s)) {
    if (t ? r.to == s.doc.length : r.from == 0)
      continue;
    let o = s.doc.lineAt(t ? r.to + 1 : r.from - 1), l = o.length + 1;
    if (t) {
      i.push({ from: r.to, to: o.to }, { from: r.from, insert: o.text + s.lineBreak });
      for (let a of r.ranges)
        n.push(y.range(Math.min(s.doc.length, a.anchor + l), Math.min(s.doc.length, a.head + l)));
    } else {
      i.push({ from: o.from, to: r.from }, { from: r.to, insert: s.lineBreak + o.text });
      for (let a of r.ranges)
        n.push(y.range(a.anchor - l, a.head - l));
    }
  }
  return i.length ? (e(s.update({
    changes: i,
    scrollIntoView: !0,
    selection: y.create(n, s.selection.mainIndex),
    userEvent: "move.line"
  })), !0) : !1;
}
const Op = ({ state: s, dispatch: e }) => bh(s, e, !1), yp = ({ state: s, dispatch: e }) => bh(s, e, !0);
function kh(s, e, t) {
  if (s.readOnly)
    return !1;
  let i = [];
  for (let r of Ln(s))
    t ? i.push({ from: r.from, insert: s.doc.slice(r.from, r.to) + s.lineBreak }) : i.push({ from: r.to, insert: s.lineBreak + s.doc.slice(r.from, r.to) });
  let n = s.changes(i);
  return e(s.update({
    changes: n,
    selection: s.selection.map(n, t ? 1 : -1),
    scrollIntoView: !0,
    userEvent: "input.copyline"
  })), !0;
}
const Sp = ({ state: s, dispatch: e }) => kh(s, e, !1), xp = ({ state: s, dispatch: e }) => kh(s, e, !0), bp = (s) => {
  if (s.state.readOnly)
    return !1;
  let { state: e } = s, t = e.changes(Ln(e).map(({ from: n, to: r }) => (n > 0 ? n-- : r < e.doc.length && r++, { from: n, to: r }))), i = Zt(e.selection, (n) => {
    let r;
    if (s.lineWrapping) {
      let o = s.lineBlockAt(n.head), l = s.coordsAtPos(n.head, n.assoc || 1);
      l && (r = o.bottom + s.documentTop - l.bottom + s.defaultLineHeight / 2);
    }
    return s.moveVertically(n, !0, r);
  }).map(t);
  return s.dispatch({ changes: t, selection: i, scrollIntoView: !0, userEvent: "delete.line" }), !0;
};
function kp(s, e) {
  if (/\(\)|\[\]|\{\}/.test(s.sliceDoc(e - 1, e + 1)))
    return { from: e, to: e };
  let t = ve(s).resolveInner(e), i = t.childBefore(e), n = t.childAfter(e), r;
  return i && n && i.to <= e && n.from >= e && (r = i.type.prop(D.closedBy)) && r.indexOf(n.name) > -1 && s.doc.lineAt(i.to).from == s.doc.lineAt(n.from).from && !/\S/.test(s.sliceDoc(i.to, n.from)) ? { from: i.to, to: n.from } : null;
}
const Yo = /* @__PURE__ */ wh(!1), wp = /* @__PURE__ */ wh(!0);
function wh(s) {
  return ({ state: e, dispatch: t }) => {
    if (e.readOnly)
      return !1;
    let i = e.changeByRange((n) => {
      let { from: r, to: o } = n, l = e.doc.lineAt(r), a = !s && r == o && kp(e, r);
      s && (r = o = (o <= l.to ? l : e.doc.lineAt(o)).to);
      let h = new $n(e, { simulateBreak: r, simulateDoubleBreak: !!a }), f = Qr(h, r);
      for (f == null && (f = An(/^\s*/.exec(e.doc.lineAt(r).text)[0], e.tabSize)); o < l.to && /\s/.test(l.text[o - l.from]); )
        o++;
      a ? { from: r, to: o } = a : r > l.from && r < l.from + 100 && !/\S/.test(l.text.slice(0, r)) && (r = l.from);
      let c = ["", bi(e, f)];
      return a && c.push(bi(e, h.lineIndent(l.from, -1))), {
        changes: { from: r, to: o, insert: q.of(c) },
        range: y.cursor(r + 1 + c[1].length)
      };
    });
    return t(e.update(i, { scrollIntoView: !0, userEvent: "input" })), !0;
  };
}
function Rr(s, e) {
  let t = -1;
  return s.changeByRange((i) => {
    let n = [];
    for (let o = i.from; o <= i.to; ) {
      let l = s.doc.lineAt(o);
      l.number > t && (i.empty || i.to > l.from) && (e(l, n, i), t = l.number), o = l.to + 1;
    }
    let r = s.changes(n);
    return {
      changes: n,
      range: y.range(r.mapPos(i.anchor, 1), r.mapPos(i.head, 1))
    };
  });
}
const vp = ({ state: s, dispatch: e }) => {
  if (s.readOnly)
    return !1;
  let t = /* @__PURE__ */ Object.create(null), i = new $n(s, { overrideIndentation: (r) => {
    let o = t[r];
    return o ?? -1;
  } }), n = Rr(s, (r, o, l) => {
    let a = Qr(i, r.from);
    if (a == null)
      return;
    /\S/.test(r.text) || (a = 0);
    let h = /^\s*/.exec(r.text)[0], f = bi(s, a);
    (h != f || l.from < r.from + h.length) && (t[r.from] = a, o.push({ from: r.from, to: r.from + h.length, insert: f }));
  });
  return n.changes.empty || e(s.update(n, { userEvent: "indent" })), !0;
}, vh = ({ state: s, dispatch: e }) => s.readOnly ? !1 : (e(s.update(Rr(s, (t, i) => {
  i.push({ from: t.from, insert: s.facet(Ci) });
}), { userEvent: "input.indent" })), !0), Th = ({ state: s, dispatch: e }) => s.readOnly ? !1 : (e(s.update(Rr(s, (t, i) => {
  let n = /^\s*/.exec(t.text)[0];
  if (!n)
    return;
  let r = An(n, s.tabSize), o = 0, l = bi(s, Math.max(0, r - bn(s)));
  for (; o < n.length && o < l.length && n.charCodeAt(o) == l.charCodeAt(o); )
    o++;
  i.push({ from: t.from + o, to: t.from + n.length, insert: l.slice(o) });
}), { userEvent: "delete.dedent" })), !0), Tp = (s) => (s.setTabFocusMode(), !0), Qp = [
  { key: "Ctrl-b", run: eh, shift: hh, preventDefault: !0 },
  { key: "Ctrl-f", run: th, shift: fh },
  { key: "Ctrl-p", run: sh, shift: dh },
  { key: "Ctrl-n", run: rh, shift: ph },
  { key: "Ctrl-a", run: Fd, shift: np },
  { key: "Ctrl-e", run: Ud, shift: sp },
  { key: "Ctrl-d", run: yh },
  { key: "Ctrl-h", run: or },
  { key: "Ctrl-k", run: up },
  { key: "Ctrl-Alt-h", run: xh },
  { key: "Ctrl-o", run: gp },
  { key: "Ctrl-t", run: mp },
  { key: "Ctrl-v", run: rr }
], Pp = /* @__PURE__ */ [
  { key: "ArrowLeft", run: eh, shift: hh, preventDefault: !0 },
  { key: "Mod-ArrowLeft", mac: "Alt-ArrowLeft", run: Wd, shift: jd, preventDefault: !0 },
  { mac: "Cmd-ArrowLeft", run: Xd, shift: tp, preventDefault: !0 },
  { key: "ArrowRight", run: th, shift: fh, preventDefault: !0 },
  { key: "Mod-ArrowRight", mac: "Alt-ArrowRight", run: qd, shift: Yd, preventDefault: !0 },
  { mac: "Cmd-ArrowRight", run: _d, shift: ip, preventDefault: !0 },
  { key: "ArrowUp", run: sh, shift: dh, preventDefault: !0 },
  { mac: "Cmd-ArrowUp", run: Uo, shift: Ho },
  { mac: "Ctrl-ArrowUp", run: Xo, shift: _o },
  { key: "ArrowDown", run: rh, shift: ph, preventDefault: !0 },
  { mac: "Cmd-ArrowDown", run: Go, shift: jo },
  { mac: "Ctrl-ArrowDown", run: rr, shift: Fo },
  { key: "PageUp", run: Xo, shift: _o },
  { key: "PageDown", run: rr, shift: Fo },
  { key: "Home", run: Nd, shift: ep, preventDefault: !0 },
  { key: "Mod-Home", run: Uo, shift: Ho },
  { key: "End", run: Id, shift: Jd, preventDefault: !0 },
  { key: "Mod-End", run: Go, shift: jo },
  { key: "Enter", run: Yo, shift: Yo },
  { key: "Mod-a", run: rp },
  { key: "Backspace", run: or, shift: or, preventDefault: !0 },
  { key: "Delete", run: yh, preventDefault: !0 },
  { key: "Mod-Backspace", mac: "Alt-Backspace", run: xh, preventDefault: !0 },
  { key: "Mod-Delete", mac: "Alt-Delete", run: cp, preventDefault: !0 },
  { mac: "Mod-Backspace", run: dp, preventDefault: !0 },
  { mac: "Mod-Delete", run: pp, preventDefault: !0 }
].concat(/* @__PURE__ */ Qp.map((s) => ({ mac: s.key, run: s.run, shift: s.shift }))), Ap = /* @__PURE__ */ [
  { key: "Alt-ArrowLeft", mac: "Ctrl-ArrowLeft", run: Ld, shift: Zd },
  { key: "Alt-ArrowRight", mac: "Ctrl-ArrowRight", run: Vd, shift: Kd },
  { key: "Alt-ArrowUp", run: Op },
  { key: "Shift-Alt-ArrowUp", run: Sp },
  { key: "Alt-ArrowDown", run: yp },
  { key: "Shift-Alt-ArrowDown", run: xp },
  { key: "Mod-Alt-ArrowUp", run: ap },
  { key: "Mod-Alt-ArrowDown", run: hp },
  { key: "Escape", run: fp },
  { key: "Mod-Enter", run: wp },
  { key: "Alt-l", mac: "Ctrl-l", run: op },
  { key: "Mod-i", run: lp, preventDefault: !0 },
  { key: "Mod-[", run: Th },
  { key: "Mod-]", run: vh },
  { key: "Mod-Alt-\\", run: vp },
  { key: "Shift-Mod-k", run: bp },
  { key: "Shift-Mod-\\", run: Hd },
  { key: "Mod-/", run: Od },
  { key: "Alt-A", mac: "Ctrl-A", run: Sd },
  { key: "Ctrl-m", mac: "Shift-Alt-m", run: Tp }
].concat(Pp), Cp = { key: "Tab", run: vh, shift: Th };
class wn {
  /**
  @internal
  */
  constructor(e, t, i, n, r, o, l, a, h, f = 0, c) {
    this.p = e, this.stack = t, this.state = i, this.reducePos = n, this.pos = r, this.score = o, this.buffer = l, this.bufferBase = a, this.curContext = h, this.lookAhead = f, this.parent = c;
  }
  /**
  @internal
  */
  toString() {
    return `[${this.stack.filter((e, t) => t % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
  }
  // Start an empty stack
  /**
  @internal
  */
  static start(e, t, i = 0) {
    let n = e.parser.context;
    return new wn(e, [], t, i, i, 0, [], 0, n ? new Zo(n, n.start) : null, 0, null);
  }
  /**
  The stack's current [context](#lr.ContextTracker) value, if
  any. Its type will depend on the context tracker's type
  parameter, or it will be `null` if there is no context
  tracker.
  */
  get context() {
    return this.curContext ? this.curContext.context : null;
  }
  // Push a state onto the stack, tracking its start position as well
  // as the buffer base at that point.
  /**
  @internal
  */
  pushState(e, t) {
    this.stack.push(this.state, t, this.bufferBase + this.buffer.length), this.state = e;
  }
  // Apply a reduce action
  /**
  @internal
  */
  reduce(e) {
    var t;
    let i = e >> 19, n = e & 65535, { parser: r } = this.p, o = this.reducePos < this.pos - 25 && this.setLookAhead(this.pos), l = r.dynamicPrecedence(n);
    if (l && (this.score += l), i == 0) {
      n < r.minRepeatTerm && this.reducePos < this.pos && (this.reducePos = this.pos), this.pushState(r.getGoto(this.state, n, !0), this.reducePos), n < r.minRepeatTerm && this.storeNode(n, this.reducePos, this.reducePos, o ? 8 : 4, !0), this.reduceContext(n, this.reducePos);
      return;
    }
    let a = this.stack.length - (i - 1) * 3 - (e & 262144 ? 6 : 0), h = a ? this.stack[a - 2] : this.p.ranges[0].from;
    n < r.minRepeatTerm && h == this.reducePos && this.reducePos < this.pos && (this.reducePos = this.pos);
    let f = this.reducePos - h;
    f >= 2e3 && !(!((t = this.p.parser.nodeSet.types[n]) === null || t === void 0) && t.isAnonymous) && (h == this.p.lastBigReductionStart ? (this.p.bigReductionCount++, this.p.lastBigReductionSize = f) : this.p.lastBigReductionSize < f && (this.p.bigReductionCount = 1, this.p.lastBigReductionStart = h, this.p.lastBigReductionSize = f));
    let c = a ? this.stack[a - 1] : 0, u = this.bufferBase + this.buffer.length - c;
    if (n < r.minRepeatTerm || e & 131072) {
      let d = r.stateFlag(
        this.state,
        1
        /* StateFlag.Skipped */
      ) ? this.pos : this.reducePos;
      this.storeNode(n, h, d, u + 4, !0);
    }
    if (e & 262144)
      this.state = this.stack[a];
    else {
      let d = this.stack[a - 3];
      this.state = r.getGoto(d, n, !0);
    }
    for (; this.stack.length > a; )
      this.stack.pop();
    this.reduceContext(n, h);
  }
  // Shift a value into the buffer
  /**
  @internal
  */
  storeNode(e, t, i, n = 4, r = !1) {
    if (e == 0 && (!this.stack.length || this.stack[this.stack.length - 1] < this.buffer.length + this.bufferBase)) {
      let o = this.buffer.length;
      if (o > 0 && this.buffer[o - 4] == 0 && this.buffer[o - 1] > -1) {
        if (t == i)
          return;
        if (this.buffer[o - 2] >= t) {
          this.buffer[o - 2] = i;
          return;
        }
      }
    }
    if (!r || this.pos == i)
      this.buffer.push(e, t, i, n);
    else {
      let o = this.buffer.length;
      if (o > 0 && (this.buffer[o - 4] != 0 || this.buffer[o - 1] < 0)) {
        let l = !1;
        for (let a = o; a > 0 && this.buffer[a - 2] > i; a -= 4)
          if (this.buffer[a - 1] >= 0) {
            l = !0;
            break;
          }
        if (l)
          for (; o > 0 && this.buffer[o - 2] > i; )
            this.buffer[o] = this.buffer[o - 4], this.buffer[o + 1] = this.buffer[o - 3], this.buffer[o + 2] = this.buffer[o - 2], this.buffer[o + 3] = this.buffer[o - 1], o -= 4, n > 4 && (n -= 4);
      }
      this.buffer[o] = e, this.buffer[o + 1] = t, this.buffer[o + 2] = i, this.buffer[o + 3] = n;
    }
  }
  // Apply a shift action
  /**
  @internal
  */
  shift(e, t, i, n) {
    if (e & 131072)
      this.pushState(e & 65535, this.pos);
    else if ((e & 262144) == 0) {
      let r = e, { parser: o } = this.p;
      this.pos = n;
      let l = o.stateFlag(
        r,
        1
        /* StateFlag.Skipped */
      );
      !l && (n > i || t <= o.maxNode) && (this.reducePos = n), this.pushState(r, l ? i : Math.min(i, this.reducePos)), this.shiftContext(t, i), t <= o.maxNode && this.buffer.push(t, i, n, 4);
    } else
      this.pos = n, this.shiftContext(t, i), t <= this.p.parser.maxNode && this.buffer.push(t, i, n, 4);
  }
  // Apply an action
  /**
  @internal
  */
  apply(e, t, i, n) {
    e & 65536 ? this.reduce(e) : this.shift(e, t, i, n);
  }
  // Add a prebuilt (reused) node into the buffer.
  /**
  @internal
  */
  useNode(e, t, i) {
    let n = this.p.reused.length - 1;
    (n < 0 || this.p.reused[n] != e) && (this.p.reused.push(e), n++);
    let r = this.reducePos = this.pos = i + e.length;
    this.pushState(t, i), this.buffer.push(
      n,
      i,
      r,
      -1
      /* size == -1 means this is a reused value */
    ), this.curContext && this.updateContext(this.curContext.tracker.reuse(this.curContext.context, e, this, this.p.stream, this.pos - e.length));
  }
  // Split the stack. Due to the buffer sharing and the fact
  // that `this.stack` tends to stay quite shallow, this isn't very
  // expensive.
  /**
  @internal
  */
  split() {
    let e = this, t = e.buffer.length;
    for (t && e.buffer[t - 4] == 0 && (t -= 4); t > 0 && e.buffer[t - 2] > e.reducePos; )
      t -= 4;
    let i = e.buffer.slice(t), n = e.bufferBase + t;
    for (; e && n == e.bufferBase; )
      e = e.parent;
    return new wn(this.p, this.stack.slice(), this.state, this.reducePos, this.pos, this.score, i, n, this.curContext, this.lookAhead, e);
  }
  // Try to recover from an error by 'deleting' (ignoring) one token.
  /**
  @internal
  */
  recoverByDelete(e, t) {
    let i = e <= this.p.parser.maxNode;
    i && this.storeNode(e, this.pos, t, 4), this.storeNode(0, this.pos, t, i ? 8 : 4), this.pos = this.reducePos = t, this.score -= 190;
  }
  /**
  Check if the given term would be able to be shifted (optionally
  after some reductions) on this stack. This can be useful for
  external tokenizers that want to make sure they only provide a
  given token when it applies.
  */
  canShift(e) {
    for (let t = new Rp(this); ; ) {
      let i = this.p.parser.stateSlot(
        t.state,
        4
        /* ParseState.DefaultReduce */
      ) || this.p.parser.hasAction(t.state, e);
      if (i == 0)
        return !1;
      if ((i & 65536) == 0)
        return !0;
      t.reduce(i);
    }
  }
  // Apply up to Recover.MaxNext recovery actions that conceptually
  // inserts some missing token or rule.
  /**
  @internal
  */
  recoverByInsert(e) {
    if (this.stack.length >= 300)
      return [];
    let t = this.p.parser.nextStates(this.state);
    if (t.length > 8 || this.stack.length >= 120) {
      let n = [];
      for (let r = 0, o; r < t.length; r += 2)
        (o = t[r + 1]) != this.state && this.p.parser.hasAction(o, e) && n.push(t[r], o);
      if (this.stack.length < 120)
        for (let r = 0; n.length < 8 && r < t.length; r += 2) {
          let o = t[r + 1];
          n.some((l, a) => a & 1 && l == o) || n.push(t[r], o);
        }
      t = n;
    }
    let i = [];
    for (let n = 0; n < t.length && i.length < 4; n += 2) {
      let r = t[n + 1];
      if (r == this.state)
        continue;
      let o = this.split();
      o.pushState(r, this.pos), o.storeNode(0, o.pos, o.pos, 4, !0), o.shiftContext(t[n], this.pos), o.reducePos = this.pos, o.score -= 200, i.push(o);
    }
    return i;
  }
  // Force a reduce, if possible. Return false if that can't
  // be done.
  /**
  @internal
  */
  forceReduce() {
    let { parser: e } = this.p, t = e.stateSlot(
      this.state,
      5
      /* ParseState.ForcedReduce */
    );
    if ((t & 65536) == 0)
      return !1;
    if (!e.validAction(this.state, t)) {
      let i = t >> 19, n = t & 65535, r = this.stack.length - i * 3;
      if (r < 0 || e.getGoto(this.stack[r], n, !1) < 0) {
        let o = this.findForcedReduction();
        if (o == null)
          return !1;
        t = o;
      }
      this.storeNode(0, this.pos, this.pos, 4, !0), this.score -= 100;
    }
    return this.reducePos = this.pos, this.reduce(t), !0;
  }
  /**
  Try to scan through the automaton to find some kind of reduction
  that can be applied. Used when the regular ForcedReduce field
  isn't a valid action. @internal
  */
  findForcedReduction() {
    let { parser: e } = this.p, t = [], i = (n, r) => {
      if (!t.includes(n))
        return t.push(n), e.allActions(n, (o) => {
          if (!(o & 393216)) if (o & 65536) {
            let l = (o >> 19) - r;
            if (l > 1) {
              let a = o & 65535, h = this.stack.length - l * 3;
              if (h >= 0 && e.getGoto(this.stack[h], a, !1) >= 0)
                return l << 19 | 65536 | a;
            }
          } else {
            let l = i(o, r + 1);
            if (l != null)
              return l;
          }
        });
    };
    return i(this.state, 0);
  }
  /**
  @internal
  */
  forceAll() {
    for (; !this.p.parser.stateFlag(
      this.state,
      2
      /* StateFlag.Accepting */
    ); )
      if (!this.forceReduce()) {
        this.storeNode(0, this.pos, this.pos, 4, !0);
        break;
      }
    return this;
  }
  /**
  Check whether this state has no further actions (assumed to be a direct descendant of the
  top state, since any other states must be able to continue
  somehow). @internal
  */
  get deadEnd() {
    if (this.stack.length != 3)
      return !1;
    let { parser: e } = this.p;
    return e.data[e.stateSlot(
      this.state,
      1
      /* ParseState.Actions */
    )] == 65535 && !e.stateSlot(
      this.state,
      4
      /* ParseState.DefaultReduce */
    );
  }
  /**
  Restart the stack (put it back in its start state). Only safe
  when this.stack.length == 3 (state is directly below the top
  state). @internal
  */
  restart() {
    this.storeNode(0, this.pos, this.pos, 4, !0), this.state = this.stack[0], this.stack.length = 0;
  }
  /**
  @internal
  */
  sameState(e) {
    if (this.state != e.state || this.stack.length != e.stack.length)
      return !1;
    for (let t = 0; t < this.stack.length; t += 3)
      if (this.stack[t] != e.stack[t])
        return !1;
    return !0;
  }
  /**
  Get the parser used by this stack.
  */
  get parser() {
    return this.p.parser;
  }
  /**
  Test whether a given dialect (by numeric ID, as exported from
  the terms file) is enabled.
  */
  dialectEnabled(e) {
    return this.p.parser.dialect.flags[e];
  }
  shiftContext(e, t) {
    this.curContext && this.updateContext(this.curContext.tracker.shift(this.curContext.context, e, this, this.p.stream, t));
  }
  reduceContext(e, t) {
    this.curContext && this.updateContext(this.curContext.tracker.reduce(this.curContext.context, e, this, this.p.stream, t));
  }
  /**
  @internal
  */
  emitContext() {
    let e = this.buffer.length - 1;
    (e < 0 || this.buffer[e] != -3) && this.storeNode(this.curContext.hash, this.reducePos, this.reducePos, -3, !0);
  }
  /**
  @internal
  */
  emitLookAhead() {
    let e = this.buffer.length - 1;
    (e < 0 || this.buffer[e] != -4) && this.buffer.push(this.lookAhead, this.pos, this.pos, -4);
  }
  updateContext(e) {
    if (e != this.curContext.context) {
      let t = new Zo(this.curContext.tracker, e);
      t.hash != this.curContext.hash && this.emitContext(), this.curContext = t;
    }
  }
  /**
  @internal
  */
  setLookAhead(e) {
    return e <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = e, !0);
  }
  /**
  @internal
  */
  close() {
    this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
  }
}
class Zo {
  constructor(e, t) {
    this.tracker = e, this.context = t, this.hash = e.strict ? e.hash(t) : 0;
  }
}
class Rp {
  constructor(e) {
    this.start = e, this.state = e.state, this.stack = e.stack, this.base = this.stack.length;
  }
  reduce(e) {
    let t = e & 65535, i = e >> 19;
    i == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (i - 1) * 3;
    let n = this.start.p.parser.getGoto(this.stack[this.base - 3], t, !0);
    this.state = n;
  }
}
class vn {
  constructor(e, t, i) {
    this.stack = e, this.pos = t, this.index = i, this.buffer = e.buffer, this.index == 0 && this.maybeNext();
  }
  static create(e, t = e.bufferBase + e.buffer.length) {
    return new vn(e, t, t - e.bufferBase);
  }
  maybeNext() {
    let e = this.stack.parent;
    e != null && (this.index = this.stack.bufferBase - e.bufferBase, this.stack = e, this.buffer = e.buffer);
  }
  get id() {
    return this.buffer[this.index - 4];
  }
  get start() {
    return this.buffer[this.index - 3];
  }
  get end() {
    return this.buffer[this.index - 2];
  }
  get size() {
    return this.buffer[this.index - 1];
  }
  next() {
    this.index -= 4, this.pos -= 4, this.index == 0 && this.maybeNext();
  }
  fork() {
    return new vn(this.stack, this.pos, this.index);
  }
}
function Hi(s, e = Uint16Array) {
  if (typeof s != "string")
    return s;
  let t = null;
  for (let i = 0, n = 0; i < s.length; ) {
    let r = 0;
    for (; ; ) {
      let o = s.charCodeAt(i++), l = !1;
      if (o == 126) {
        r = 65535;
        break;
      }
      o >= 92 && o--, o >= 34 && o--;
      let a = o - 32;
      if (a >= 46 && (a -= 46, l = !0), r += a, l)
        break;
      r *= 46;
    }
    t ? t[n++] = r : t = new e(r);
  }
  return t;
}
class rn {
  constructor() {
    this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
  }
}
const Ko = new rn();
class Mp {
  /**
  @internal
  */
  constructor(e, t) {
    this.input = e, this.ranges = t, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = Ko, this.rangeIndex = 0, this.pos = this.chunkPos = t[0].from, this.range = t[0], this.end = t[t.length - 1].to, this.readNext();
  }
  /**
  @internal
  */
  resolveOffset(e, t) {
    let i = this.range, n = this.rangeIndex, r = this.pos + e;
    for (; r < i.from; ) {
      if (!n)
        return null;
      let o = this.ranges[--n];
      r -= i.from - o.to, i = o;
    }
    for (; t < 0 ? r > i.to : r >= i.to; ) {
      if (n == this.ranges.length - 1)
        return null;
      let o = this.ranges[++n];
      r += o.from - i.to, i = o;
    }
    return r;
  }
  /**
  @internal
  */
  clipPos(e) {
    if (e >= this.range.from && e < this.range.to)
      return e;
    for (let t of this.ranges)
      if (t.to > e)
        return Math.max(e, t.from);
    return this.end;
  }
  /**
  Look at a code unit near the stream position. `.peek(0)` equals
  `.next`, `.peek(-1)` gives you the previous character, and so
  on.
  
  Note that looking around during tokenizing creates dependencies
  on potentially far-away content, which may reduce the
  effectiveness incremental parsing—when looking forward—or even
  cause invalid reparses when looking backward more than 25 code
  units, since the library does not track lookbehind.
  */
  peek(e) {
    let t = this.chunkOff + e, i, n;
    if (t >= 0 && t < this.chunk.length)
      i = this.pos + e, n = this.chunk.charCodeAt(t);
    else {
      let r = this.resolveOffset(e, 1);
      if (r == null)
        return -1;
      if (i = r, i >= this.chunk2Pos && i < this.chunk2Pos + this.chunk2.length)
        n = this.chunk2.charCodeAt(i - this.chunk2Pos);
      else {
        let o = this.rangeIndex, l = this.range;
        for (; l.to <= i; )
          l = this.ranges[++o];
        this.chunk2 = this.input.chunk(this.chunk2Pos = i), i + this.chunk2.length > l.to && (this.chunk2 = this.chunk2.slice(0, l.to - i)), n = this.chunk2.charCodeAt(0);
      }
    }
    return i >= this.token.lookAhead && (this.token.lookAhead = i + 1), n;
  }
  /**
  Accept a token. By default, the end of the token is set to the
  current stream position, but you can pass an offset (relative to
  the stream position) to change that.
  */
  acceptToken(e, t = 0) {
    let i = t ? this.resolveOffset(t, -1) : this.pos;
    if (i == null || i < this.token.start)
      throw new RangeError("Token end out of bounds");
    this.token.value = e, this.token.end = i;
  }
  /**
  Accept a token ending at a specific given position.
  */
  acceptTokenTo(e, t) {
    this.token.value = e, this.token.end = t;
  }
  getChunk() {
    if (this.pos >= this.chunk2Pos && this.pos < this.chunk2Pos + this.chunk2.length) {
      let { chunk: e, chunkPos: t } = this;
      this.chunk = this.chunk2, this.chunkPos = this.chunk2Pos, this.chunk2 = e, this.chunk2Pos = t, this.chunkOff = this.pos - this.chunkPos;
    } else {
      this.chunk2 = this.chunk, this.chunk2Pos = this.chunkPos;
      let e = this.input.chunk(this.pos), t = this.pos + e.length;
      this.chunk = t > this.range.to ? e.slice(0, this.range.to - this.pos) : e, this.chunkPos = this.pos, this.chunkOff = 0;
    }
  }
  readNext() {
    return this.chunkOff >= this.chunk.length && (this.getChunk(), this.chunkOff == this.chunk.length) ? this.next = -1 : this.next = this.chunk.charCodeAt(this.chunkOff);
  }
  /**
  Move the stream forward N (defaults to 1) code units. Returns
  the new value of [`next`](#lr.InputStream.next).
  */
  advance(e = 1) {
    for (this.chunkOff += e; this.pos + e >= this.range.to; ) {
      if (this.rangeIndex == this.ranges.length - 1)
        return this.setDone();
      e -= this.range.to - this.pos, this.range = this.ranges[++this.rangeIndex], this.pos = this.range.from;
    }
    return this.pos += e, this.pos >= this.token.lookAhead && (this.token.lookAhead = this.pos + 1), this.readNext();
  }
  setDone() {
    return this.pos = this.chunkPos = this.end, this.range = this.ranges[this.rangeIndex = this.ranges.length - 1], this.chunk = "", this.next = -1;
  }
  /**
  @internal
  */
  reset(e, t) {
    if (t ? (this.token = t, t.start = e, t.lookAhead = e + 1, t.value = t.extended = -1) : this.token = Ko, this.pos != e) {
      if (this.pos = e, e == this.end)
        return this.setDone(), this;
      for (; e < this.range.from; )
        this.range = this.ranges[--this.rangeIndex];
      for (; e >= this.range.to; )
        this.range = this.ranges[++this.rangeIndex];
      e >= this.chunkPos && e < this.chunkPos + this.chunk.length ? this.chunkOff = e - this.chunkPos : (this.chunk = "", this.chunkOff = 0), this.readNext();
    }
    return this;
  }
  /**
  @internal
  */
  read(e, t) {
    if (e >= this.chunkPos && t <= this.chunkPos + this.chunk.length)
      return this.chunk.slice(e - this.chunkPos, t - this.chunkPos);
    if (e >= this.chunk2Pos && t <= this.chunk2Pos + this.chunk2.length)
      return this.chunk2.slice(e - this.chunk2Pos, t - this.chunk2Pos);
    if (e >= this.range.from && t <= this.range.to)
      return this.input.read(e, t);
    let i = "";
    for (let n of this.ranges) {
      if (n.from >= t)
        break;
      n.to > e && (i += this.input.read(Math.max(n.from, e), Math.min(n.to, t)));
    }
    return i;
  }
}
class It {
  constructor(e, t) {
    this.data = e, this.id = t;
  }
  token(e, t) {
    let { parser: i } = t.p;
    Ep(this.data, e, t, this.id, i.data, i.tokenPrecTable);
  }
}
It.prototype.contextual = It.prototype.fallback = It.prototype.extend = !1;
It.prototype.fallback = It.prototype.extend = !1;
class Vn {
  /**
  Create a tokenizer. The first argument is the function that,
  given an input stream, scans for the types of tokens it
  recognizes at the stream's position, and calls
  [`acceptToken`](#lr.InputStream.acceptToken) when it finds
  one.
  */
  constructor(e, t = {}) {
    this.token = e, this.contextual = !!t.contextual, this.fallback = !!t.fallback, this.extend = !!t.extend;
  }
}
function Ep(s, e, t, i, n, r) {
  let o = 0, l = 1 << i, { dialect: a } = t.p.parser;
  e: for (; (l & s[o]) != 0; ) {
    let h = s[o + 1];
    for (let d = o + 3; d < h; d += 2)
      if ((s[d + 1] & l) > 0) {
        let p = s[d];
        if (a.allows(p) && (e.token.value == -1 || e.token.value == p || Dp(p, e.token.value, n, r))) {
          e.acceptToken(p);
          break;
        }
      }
    let f = e.next, c = 0, u = s[o + 2];
    if (e.next < 0 && u > c && s[h + u * 3 - 3] == 65535) {
      o = s[h + u * 3 - 1];
      continue e;
    }
    for (; c < u; ) {
      let d = c + u >> 1, p = h + d + (d << 1), g = s[p], m = s[p + 1] || 65536;
      if (f < g)
        u = d;
      else if (f >= m)
        c = d + 1;
      else {
        o = s[p + 2], e.advance();
        continue e;
      }
    }
    break;
  }
}
function Jo(s, e, t) {
  for (let i = e, n; (n = s[i]) != 65535; i++)
    if (n == t)
      return i - e;
  return -1;
}
function Dp(s, e, t, i) {
  let n = Jo(t, i, e);
  return n < 0 || Jo(t, i, s) < n;
}
const Se = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG);
let hs = null;
function el(s, e, t) {
  let i = s.cursor(G.IncludeAnonymous);
  for (i.moveTo(e); ; )
    if (!(t < 0 ? i.childBefore(e) : i.childAfter(e)))
      for (; ; ) {
        if ((t < 0 ? i.to < e : i.from > e) && !i.type.isError)
          return t < 0 ? Math.max(0, Math.min(
            i.to - 1,
            e - 25
            /* Lookahead.Margin */
          )) : Math.min(s.length, Math.max(
            i.from + 1,
            e + 25
            /* Lookahead.Margin */
          ));
        if (t < 0 ? i.prevSibling() : i.nextSibling())
          break;
        if (!i.parent())
          return t < 0 ? 0 : s.length;
      }
}
class $p {
  constructor(e, t) {
    this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
  }
  nextFragment() {
    let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
    if (e) {
      for (this.safeFrom = e.openStart ? el(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? el(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length; )
        this.trees.pop(), this.start.pop(), this.index.pop();
      this.trees.push(e.tree), this.start.push(-e.offset), this.index.push(0), this.nextStart = this.safeFrom;
    } else
      this.nextStart = 1e9;
  }
  // `pos` must be >= any previously given `pos` for this cursor
  nodeAt(e) {
    if (e < this.nextStart)
      return null;
    for (; this.fragment && this.safeTo <= e; )
      this.nextFragment();
    if (!this.fragment)
      return null;
    for (; ; ) {
      let t = this.trees.length - 1;
      if (t < 0)
        return this.nextFragment(), null;
      if (e < this.safeFrom)
        return null;
      let i = this.trees[t], n = this.index[t];
      if (n == i.children.length) {
        this.trees.pop(), this.start.pop(), this.index.pop();
        continue;
      }
      let r = i.children[n], o = this.start[t] + i.positions[n];
      if (o > e)
        return this.nextStart = o, null;
      if (r instanceof j) {
        let l = o > this.lastRepeatPos && r.type.id >= this.minRepeat;
        if (o == e || l) {
          let a = o + r.length, h;
          if (o >= this.safeFrom && a <= this.safeTo && (!(h = r.prop(D.lookAhead)) || a + h < this.fragment.to) && (l && (this.lastRepeat = r, this.lastRepeatPos = o), o == e))
            return r;
        }
        this.index[t]++, o + r.length >= Math.max(this.safeFrom, e) && (this.trees.push(r), this.start.push(o), this.index.push(0));
      } else
        this.index[t]++, this.nextStart = o + r.length;
    }
  }
}
class Bp {
  constructor(e, t) {
    this.stream = t, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = e.tokenizers.map((i) => new rn());
  }
  getActions(e) {
    let t = 0, i = null, { parser: n } = e.p, { tokenizers: r } = n, o = n.stateSlot(
      e.state,
      3
      /* ParseState.TokenizerMask */
    ), l = e.curContext ? e.curContext.hash : 0, a = 0;
    for (let h = 0; h < r.length; h++) {
      if ((1 << h & o) == 0)
        continue;
      let f = r[h], c = this.tokens[h];
      if (!(i && !f.fallback) && ((f.contextual || c.start != e.pos || c.mask != o || c.context != l) && (this.updateCachedToken(c, f, e), c.mask = o, c.context = l), c.lookAhead > c.end + 25 && (a = Math.max(c.lookAhead, a)), c.value != 0)) {
        let u = t;
        if (c.extended > -1 && (t = this.addActions(e, c.extended, c.end, t)), t = this.addActions(e, c.value, c.end, t), !f.extend && (i = c, t > u))
          break;
      }
    }
    for (; this.actions.length > t; )
      this.actions.pop();
    return a && e.setLookAhead(a), !i && e.pos == this.stream.end && (i = new rn(), i.value = e.p.parser.eofTerm, i.start = i.end = e.pos, t = this.addActions(e, i.value, i.end, t)), this.mainToken = i, this.actions;
  }
  getMainToken(e) {
    if (this.mainToken)
      return this.mainToken;
    let t = new rn(), { pos: i, p: n } = e;
    return t.start = i, t.end = Math.min(i + 1, n.stream.end), t.value = i == n.stream.end ? n.parser.eofTerm : 0, t;
  }
  updateCachedToken(e, t, i) {
    let n = this.stream.clipPos(i.pos);
    if (t.token(this.stream.reset(n, e), i), e.value > -1) {
      let { parser: r } = i.p;
      for (let o = 0; o < r.specialized.length; o++)
        if (r.specialized[o] == e.value) {
          let l = r.specializers[o](this.stream.read(e.start, e.end), i);
          if (l >= 0 && i.p.parser.dialect.allows(l >> 1)) {
            (l & 1) == 0 ? e.value = l >> 1 : e.extended = l >> 1;
            break;
          }
        }
    } else
      e.value = 0, e.end = this.stream.clipPos(n + 1);
  }
  putAction(e, t, i, n) {
    for (let r = 0; r < n; r += 3)
      if (this.actions[r] == e)
        return n;
    return this.actions[n++] = e, this.actions[n++] = t, this.actions[n++] = i, n;
  }
  addActions(e, t, i, n) {
    let { state: r } = e, { parser: o } = e.p, { data: l } = o;
    for (let a = 0; a < 2; a++)
      for (let h = o.stateSlot(
        r,
        a ? 2 : 1
        /* ParseState.Actions */
      ); ; h += 3) {
        if (l[h] == 65535)
          if (l[h + 1] == 1)
            h = Je(l, h + 2);
          else {
            n == 0 && l[h + 1] == 2 && (n = this.putAction(Je(l, h + 2), t, i, n));
            break;
          }
        l[h] == t && (n = this.putAction(Je(l, h + 1), t, i, n));
      }
    return n;
  }
}
class Wp {
  constructor(e, t, i, n) {
    this.parser = e, this.input = t, this.ranges = n, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new Mp(t, n), this.tokens = new Bp(e, this.stream), this.topTerm = e.top[1];
    let { from: r } = n[0];
    this.stacks = [wn.start(this, e.top[0], r)], this.fragments = i.length && this.stream.end - r > e.bufferLength * 4 ? new $p(i, e.minRepeatTerm) : null;
  }
  get parsedPos() {
    return this.minStackPos;
  }
  // Move the parser forward. This will process all parse stacks at
  // `this.pos` and try to advance them to a further position. If no
  // stack for such a position is found, it'll start error-recovery.
  //
  // When the parse is finished, this will return a syntax tree. When
  // not, it returns `null`.
  advance() {
    let e = this.stacks, t = this.minStackPos, i = this.stacks = [], n, r;
    if (this.bigReductionCount > 300 && e.length == 1) {
      let [o] = e;
      for (; o.forceReduce() && o.stack.length && o.stack[o.stack.length - 2] >= this.lastBigReductionStart; )
        ;
      this.bigReductionCount = this.lastBigReductionSize = 0;
    }
    for (let o = 0; o < e.length; o++) {
      let l = e[o];
      for (; ; ) {
        if (this.tokens.mainToken = null, l.pos > t)
          i.push(l);
        else {
          if (this.advanceStack(l, i, e))
            continue;
          {
            n || (n = [], r = []), n.push(l);
            let a = this.tokens.getMainToken(l);
            r.push(a.value, a.end);
          }
        }
        break;
      }
    }
    if (!i.length) {
      let o = n && Vp(n);
      if (o)
        return Se && console.log("Finish with " + this.stackID(o)), this.stackToTree(o);
      if (this.parser.strict)
        throw Se && n && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), new SyntaxError("No parse at " + t);
      this.recovering || (this.recovering = 5);
    }
    if (this.recovering && n) {
      let o = this.stoppedAt != null && n[0].pos > this.stoppedAt ? n[0] : this.runRecovery(n, r, i);
      if (o)
        return Se && console.log("Force-finish " + this.stackID(o)), this.stackToTree(o.forceAll());
    }
    if (this.recovering) {
      let o = this.recovering == 1 ? 1 : this.recovering * 3;
      if (i.length > o)
        for (i.sort((l, a) => a.score - l.score); i.length > o; )
          i.pop();
      i.some((l) => l.reducePos > t) && this.recovering--;
    } else if (i.length > 1) {
      e: for (let o = 0; o < i.length - 1; o++) {
        let l = i[o];
        for (let a = o + 1; a < i.length; a++) {
          let h = i[a];
          if (l.sameState(h) || l.buffer.length > 500 && h.buffer.length > 500)
            if ((l.score - h.score || l.buffer.length - h.buffer.length) > 0)
              i.splice(a--, 1);
            else {
              i.splice(o--, 1);
              continue e;
            }
        }
      }
      i.length > 12 && (i.sort((o, l) => l.score - o.score), i.splice(
        12,
        i.length - 12
        /* Rec.MaxStackCount */
      ));
    }
    this.minStackPos = i[0].pos;
    for (let o = 1; o < i.length; o++)
      i[o].pos < this.minStackPos && (this.minStackPos = i[o].pos);
    return null;
  }
  stopAt(e) {
    if (this.stoppedAt != null && this.stoppedAt < e)
      throw new RangeError("Can't move stoppedAt forward");
    this.stoppedAt = e;
  }
  // See if a given tree, or a descendant right at its start, can be
  // reused in the given stack.
  tryReuse(e, t, i, n) {
    if (!i)
      return null;
    let r = e.curContext && e.curContext.tracker.strict, o = r ? e.curContext.hash : 0;
    for (; i; ) {
      let l = this.parser.nodeSet.types[i.type.id] != i.type ? -1 : this.parser.getGoto(e.state, i.type.id);
      if (l > -1 && i.length && (!r || (i.prop(D.contextHash) || 0) == o))
        return e.useNode(i, l, t), i;
      if (i.children.length == 0 || i.positions[0] > 0)
        break;
      let a = i.children[0];
      if (a instanceof j && (!n || a.type.id >= this.parser.minRepeatTerm))
        i = a;
      else
        break;
    }
    return null;
  }
  // Returns an updated version of the given stack, or null if the
  // stack can't advance normally. When `split` and `stacks` are
  // given, stacks split off by ambiguous operations will be pushed to
  // `split`, or added to `stacks` if they move `pos` forward.
  advanceStack(e, t, i) {
    let n = e.pos, { parser: r } = this, o = Se ? this.stackID(e) + " -> " : "";
    if (this.stoppedAt != null && n > this.stoppedAt)
      return e.forceReduce() ? e : null;
    if (this.fragments) {
      let h = e.reducePos < n && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, n, this.fragments.nodeAt(n), !1);
      if (h)
        return Se && console.log(o + this.stackID(e) + ` (via reuse of ${r.getName(h.type.id)})`), !0;
    }
    let l = r.stateSlot(
      e.state,
      4
      /* ParseState.DefaultReduce */
    );
    if (l > 0)
      return e.reduce(l), Se && console.log(o + this.stackID(e) + ` (via always-reduce ${r.getName(
        l & 65535
        /* Action.ValueMask */
      )})`), !0;
    if (e.stack.length >= 8400)
      for (; e.stack.length > 6e3 && e.forceReduce(); )
        ;
    let a = this.tokens.getActions(e);
    for (let h = 0; h < a.length; ) {
      let f = a[h++], c = a[h++], u = a[h++], d = h == a.length || !i, p = d ? e : e.split(), g = this.tokens.mainToken;
      if (p.apply(f, c, g ? g.start : p.pos, u), Se && console.log(o + this.stackID(p) + ` (via ${(f & 65536) == 0 ? "shift" : `reduce of ${r.getName(
        f & 65535
        /* Action.ValueMask */
      )}`} for ${r.getName(c)} @ ${n}${p == e ? "" : ", split"})`), d)
        return !0;
      p.pos > n ? t.push(p) : i.push(p);
    }
    return !1;
  }
  // Advance a given stack forward as far as it will go. Returns the
  // (possibly updated) stack if it got stuck, or null if it moved
  // forward and was given to `pushStackDedup`.
  advanceFully(e, t) {
    let i = e.pos;
    for (; ; ) {
      if (!this.advanceStack(e, null, null))
        return !1;
      if (e.pos > i)
        return tl(e, t), !0;
    }
  }
  runRecovery(e, t, i) {
    let n = null, r = !1;
    for (let o = 0; o < e.length; o++) {
      let l = e[o], a = t[o << 1], h = t[(o << 1) + 1], f = Se ? this.stackID(l) + " -> " : "";
      if (l.deadEnd && (r || (r = !0, l.restart(), Se && console.log(f + this.stackID(l) + " (restarted)"), this.advanceFully(l, i))))
        continue;
      let c = l.split(), u = f;
      for (let d = 0; d < 10 && c.forceReduce() && (Se && console.log(u + this.stackID(c) + " (via force-reduce)"), !this.advanceFully(c, i)); d++)
        Se && (u = this.stackID(c) + " -> ");
      for (let d of l.recoverByInsert(a))
        Se && console.log(f + this.stackID(d) + " (via recover-insert)"), this.advanceFully(d, i);
      this.stream.end > l.pos ? (h == l.pos && (h++, a = 0), l.recoverByDelete(a, h), Se && console.log(f + this.stackID(l) + ` (via recover-delete ${this.parser.getName(a)})`), tl(l, i)) : (!n || n.score < c.score) && (n = c);
    }
    return n;
  }
  // Convert the stack's buffer to a syntax tree.
  stackToTree(e) {
    return e.close(), j.build({
      buffer: vn.create(e),
      nodeSet: this.parser.nodeSet,
      topID: this.topTerm,
      maxBufferLength: this.parser.bufferLength,
      reused: this.reused,
      start: this.ranges[0].from,
      length: e.pos - this.ranges[0].from,
      minRepeatType: this.parser.minRepeatTerm
    });
  }
  stackID(e) {
    let t = (hs || (hs = /* @__PURE__ */ new WeakMap())).get(e);
    return t || hs.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
  }
}
function tl(s, e) {
  for (let t = 0; t < e.length; t++) {
    let i = e[t];
    if (i.pos == s.pos && i.sameState(s)) {
      e[t].score < s.score && (e[t] = s);
      return;
    }
  }
  e.push(s);
}
class qp {
  constructor(e, t, i) {
    this.source = e, this.flags = t, this.disabled = i;
  }
  allows(e) {
    return !this.disabled || this.disabled[e] == 0;
  }
}
const zp = (s) => s;
function fs(s) {
  return s ? s.length < 3 ? s : (e, t, i, n, r) => s(e, t, i, n.reset(r)) : zp;
}
class Lp {
  /**
  Define a context tracker.
  */
  constructor(e) {
    this.start = e.start, this.shift = fs(e.shift), this.reduce = fs(e.reduce), this.reuse = fs(e.reuse), this.hash = e.hash || (() => 0), this.strict = e.strict !== !1;
  }
}
class Tn extends Wa {
  /**
  @internal
  */
  constructor(e) {
    if (super(), this.wrappers = [], e.version != 14)
      throw new RangeError(`Parser version (${e.version}) doesn't match runtime version (14)`);
    let t = e.nodeNames.split(" ");
    this.minRepeatTerm = t.length;
    for (let l = 0; l < e.repeatNodeCount; l++)
      t.push("");
    let i = Object.keys(e.topRules).map((l) => e.topRules[l][1]), n = [];
    for (let l = 0; l < t.length; l++)
      n.push([]);
    function r(l, a, h) {
      n[l].push([a, a.deserialize(String(h))]);
    }
    if (e.nodeProps)
      for (let l of e.nodeProps) {
        let a = l[0];
        typeof a == "string" && (a = D[a]);
        for (let h = 1; h < l.length; ) {
          let f = l[h++];
          if (f >= 0)
            r(f, a, l[h++]);
          else {
            let c = l[h + -f];
            for (let u = -f; u > 0; u--)
              r(l[h++], a, c);
            h++;
          }
        }
      }
    this.nodeSet = new kr(t.map((l, a) => me.define({
      name: a >= this.minRepeatTerm ? void 0 : l,
      id: a,
      props: n[a],
      top: i.indexOf(a) > -1,
      error: a == 0,
      skipped: e.skippedNodes && e.skippedNodes.indexOf(a) > -1
    }))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = Ea;
    let o = Hi(e.tokenData);
    this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
    for (let l = 0; l < this.specializerSpecs.length; l++)
      this.specialized[l] = this.specializerSpecs[l].term;
    this.specializers = this.specializerSpecs.map(il), this.states = Hi(e.states, Uint32Array), this.data = Hi(e.stateData), this.goto = Hi(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((l) => typeof l == "number" ? new It(o, l) : l), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
  }
  createParse(e, t, i) {
    let n = new Wp(this, e, t, i);
    for (let r of this.wrappers)
      n = r(n, e, t, i);
    return n;
  }
  /**
  Get a goto table entry @internal
  */
  getGoto(e, t, i = !1) {
    let n = this.goto;
    if (t >= n[0])
      return -1;
    for (let r = n[t + 1]; ; ) {
      let o = n[r++], l = o & 1, a = n[r++];
      if (l && i)
        return a;
      for (let h = r + (o >> 1); r < h; r++)
        if (n[r] == e)
          return a;
      if (l)
        return -1;
    }
  }
  /**
  Check if this state has an action for a given terminal @internal
  */
  hasAction(e, t) {
    let i = this.data;
    for (let n = 0; n < 2; n++)
      for (let r = this.stateSlot(
        e,
        n ? 2 : 1
        /* ParseState.Actions */
      ), o; ; r += 3) {
        if ((o = i[r]) == 65535)
          if (i[r + 1] == 1)
            o = i[r = Je(i, r + 2)];
          else {
            if (i[r + 1] == 2)
              return Je(i, r + 2);
            break;
          }
        if (o == t || o == 0)
          return Je(i, r + 1);
      }
    return 0;
  }
  /**
  @internal
  */
  stateSlot(e, t) {
    return this.states[e * 6 + t];
  }
  /**
  @internal
  */
  stateFlag(e, t) {
    return (this.stateSlot(
      e,
      0
      /* ParseState.Flags */
    ) & t) > 0;
  }
  /**
  @internal
  */
  validAction(e, t) {
    return !!this.allActions(e, (i) => i == t ? !0 : null);
  }
  /**
  @internal
  */
  allActions(e, t) {
    let i = this.stateSlot(
      e,
      4
      /* ParseState.DefaultReduce */
    ), n = i ? t(i) : void 0;
    for (let r = this.stateSlot(
      e,
      1
      /* ParseState.Actions */
    ); n == null; r += 3) {
      if (this.data[r] == 65535)
        if (this.data[r + 1] == 1)
          r = Je(this.data, r + 2);
        else
          break;
      n = t(Je(this.data, r + 1));
    }
    return n;
  }
  /**
  Get the states that can follow this one through shift actions or
  goto jumps. @internal
  */
  nextStates(e) {
    let t = [];
    for (let i = this.stateSlot(
      e,
      1
      /* ParseState.Actions */
    ); ; i += 3) {
      if (this.data[i] == 65535)
        if (this.data[i + 1] == 1)
          i = Je(this.data, i + 2);
        else
          break;
      if ((this.data[i + 2] & 1) == 0) {
        let n = this.data[i + 1];
        t.some((r, o) => o & 1 && r == n) || t.push(this.data[i], n);
      }
    }
    return t;
  }
  /**
  Configure the parser. Returns a new parser instance that has the
  given settings modified. Settings not provided in `config` are
  kept from the original parser.
  */
  configure(e) {
    let t = Object.assign(Object.create(Tn.prototype), this);
    if (e.props && (t.nodeSet = this.nodeSet.extend(...e.props)), e.top) {
      let i = this.topRules[e.top];
      if (!i)
        throw new RangeError(`Invalid top rule name ${e.top}`);
      t.top = i;
    }
    return e.tokenizers && (t.tokenizers = this.tokenizers.map((i) => {
      let n = e.tokenizers.find((r) => r.from == i);
      return n ? n.to : i;
    })), e.specializers && (t.specializers = this.specializers.slice(), t.specializerSpecs = this.specializerSpecs.map((i, n) => {
      let r = e.specializers.find((l) => l.from == i.external);
      if (!r)
        return i;
      let o = Object.assign(Object.assign({}, i), { external: r.to });
      return t.specializers[n] = il(o), o;
    })), e.contextTracker && (t.context = e.contextTracker), e.dialect && (t.dialect = this.parseDialect(e.dialect)), e.strict != null && (t.strict = e.strict), e.wrap && (t.wrappers = t.wrappers.concat(e.wrap)), e.bufferLength != null && (t.bufferLength = e.bufferLength), t;
  }
  /**
  Tells you whether any [parse wrappers](#lr.ParserConfig.wrap)
  are registered for this parser.
  */
  hasWrappers() {
    return this.wrappers.length > 0;
  }
  /**
  Returns the name associated with a given term. This will only
  work for all terms when the parser was generated with the
  `--names` option. By default, only the names of tagged terms are
  stored.
  */
  getName(e) {
    return this.termNames ? this.termNames[e] : String(e <= this.maxNode && this.nodeSet.types[e].name || e);
  }
  /**
  The eof term id is always allocated directly after the node
  types. @internal
  */
  get eofTerm() {
    return this.maxNode + 1;
  }
  /**
  The type of top node produced by the parser.
  */
  get topNode() {
    return this.nodeSet.types[this.top[1]];
  }
  /**
  @internal
  */
  dynamicPrecedence(e) {
    let t = this.dynamicPrecedences;
    return t == null ? 0 : t[e] || 0;
  }
  /**
  @internal
  */
  parseDialect(e) {
    let t = Object.keys(this.dialects), i = t.map(() => !1);
    if (e)
      for (let r of e.split(" ")) {
        let o = t.indexOf(r);
        o >= 0 && (i[o] = !0);
      }
    let n = null;
    for (let r = 0; r < t.length; r++)
      if (!i[r])
        for (let o = this.dialects[t[r]], l; (l = this.data[o++]) != 65535; )
          (n || (n = new Uint8Array(this.maxTerm + 1)))[l] = 1;
    return new qp(e, i, n);
  }
  /**
  Used by the output of the parser generator. Not available to
  user code. @hide
  */
  static deserialize(e) {
    return new Tn(e);
  }
}
function Je(s, e) {
  return s[e] | s[e + 1] << 16;
}
function Vp(s) {
  let e = null;
  for (let t of s) {
    let i = t.p.stoppedAt;
    (t.pos == t.p.stream.end || i != null && t.pos > i) && t.p.parser.stateFlag(
      t.state,
      2
      /* StateFlag.Accepting */
    ) && (!e || e.score < t.score) && (e = t);
  }
  return e;
}
function il(s) {
  if (s.external) {
    let e = s.extend ? 1 : 0;
    return (t, i) => s.external(t, i) << 1 | e;
  }
  return s.get;
}
const Ip = 1, Qh = 194, Ph = 195, Np = 196, nl = 197, Xp = 198, _p = 199, Fp = 200, Up = 2, Ah = 3, sl = 201, Gp = 24, Hp = 25, jp = 49, Yp = 50, Zp = 55, Kp = 56, Jp = 57, eg = 59, tg = 60, ig = 61, ng = 62, sg = 63, rg = 65, og = 238, lg = 71, ag = 241, hg = 242, fg = 243, cg = 244, ug = 245, dg = 246, pg = 247, gg = 248, Ch = 72, mg = 249, Og = 250, yg = 251, Sg = 252, xg = 253, bg = 254, kg = 255, wg = 256, vg = 73, Tg = 77, Qg = 263, Pg = 112, Ag = 130, Cg = 151, Rg = 152, Mg = 155, At = 10, ki = 13, Mr = 32, In = 9, Er = 35, Eg = 40, Dg = 46, lr = 123, rl = 125, Rh = 39, Mh = 34, ol = 92, $g = 111, Bg = 120, Wg = 78, qg = 117, zg = 85, Lg = /* @__PURE__ */ new Set([
  Hp,
  jp,
  Yp,
  Qg,
  rg,
  Ag,
  Kp,
  Jp,
  og,
  ng,
  sg,
  Ch,
  vg,
  Tg,
  tg,
  ig,
  Cg,
  Rg,
  Mg,
  Pg
]);
function cs(s) {
  return s == At || s == ki;
}
function us(s) {
  return s >= 48 && s <= 57 || s >= 65 && s <= 70 || s >= 97 && s <= 102;
}
const Vg = new Vn((s, e) => {
  let t;
  if (s.next < 0)
    s.acceptToken(_p);
  else if (e.context.flags & on)
    cs(s.next) && s.acceptToken(Xp, 1);
  else if (((t = s.peek(-1)) < 0 || cs(t)) && e.canShift(nl)) {
    let i = 0;
    for (; s.next == Mr || s.next == In; )
      s.advance(), i++;
    (s.next == At || s.next == ki || s.next == Er) && s.acceptToken(nl, -i);
  } else cs(s.next) && s.acceptToken(Np, 1);
}, { contextual: !0 }), Ig = new Vn((s, e) => {
  let t = e.context;
  if (t.flags) return;
  let i = s.peek(-1);
  if (i == At || i == ki) {
    let n = 0, r = 0;
    for (; ; ) {
      if (s.next == Mr) n++;
      else if (s.next == In) n += 8 - n % 8;
      else break;
      s.advance(), r++;
    }
    n != t.indent && s.next != At && s.next != ki && s.next != Er && (n < t.indent ? s.acceptToken(Ph, -r) : s.acceptToken(Qh));
  }
}), on = 1, Eh = 2, je = 4, Ye = 8, Ze = 16, Ke = 32;
function ln(s, e, t) {
  this.parent = s, this.indent = e, this.flags = t, this.hash = (s ? s.hash + s.hash << 8 : 0) + e + (e << 4) + t + (t << 6);
}
const Ng = new ln(null, 0, 0);
function Xg(s) {
  let e = 0;
  for (let t = 0; t < s.length; t++)
    e += s.charCodeAt(t) == In ? 8 - e % 8 : 1;
  return e;
}
const ll = new Map([
  [ag, 0],
  [hg, je],
  [fg, Ye],
  [cg, Ye | je],
  [ug, Ze],
  [dg, Ze | je],
  [pg, Ze | Ye],
  [gg, Ze | Ye | je],
  [mg, Ke],
  [Og, Ke | je],
  [yg, Ke | Ye],
  [Sg, Ke | Ye | je],
  [xg, Ke | Ze],
  [bg, Ke | Ze | je],
  [kg, Ke | Ze | Ye],
  [wg, Ke | Ze | Ye | je]
].map(([s, e]) => [s, e | Eh])), _g = new Lp({
  start: Ng,
  reduce(s, e, t, i) {
    return s.flags & on && Lg.has(e) || (e == lg || e == Ch) && s.flags & Eh ? s.parent : s;
  },
  shift(s, e, t, i) {
    return e == Qh ? new ln(s, Xg(i.read(i.pos, t.pos)), 0) : e == Ph ? s.parent : e == Gp || e == Zp || e == eg || e == Ah ? new ln(s, 0, on) : ll.has(e) ? new ln(s, 0, ll.get(e) | s.flags & on) : s;
  },
  hash(s) {
    return s.hash;
  }
}), Fg = new Vn((s) => {
  for (let e = 0; e < 5; e++) {
    if (s.next != "print".charCodeAt(e)) return;
    s.advance();
  }
  if (!/\w/.test(String.fromCharCode(s.next)))
    for (let e = 0; ; e++) {
      let t = s.peek(e);
      if (!(t == Mr || t == In)) {
        t != Eg && t != Dg && t != At && t != ki && t != Er && s.acceptToken(Ip);
        return;
      }
    }
}), Ug = new Vn((s, e) => {
  let { flags: t } = e.context, i = t & je ? Mh : Rh, n = (t & Ye) > 0, r = !(t & Ze), o = (t & Ke) > 0, l = s.pos;
  for (; !(s.next < 0); )
    if (o && s.next == lr)
      if (s.peek(1) == lr)
        s.advance(2);
      else {
        if (s.pos == l) {
          s.acceptToken(Ah, 1);
          return;
        }
        break;
      }
    else if (r && s.next == ol) {
      if (s.pos == l) {
        s.advance();
        let a = s.next;
        a >= 0 && (s.advance(), Gg(s, a)), s.acceptToken(Up);
        return;
      }
      break;
    } else if (s.next == ol && !r && s.peek(1) > -1)
      s.advance(2);
    else if (s.next == i && (!n || s.peek(1) == i && s.peek(2) == i)) {
      if (s.pos == l) {
        s.acceptToken(sl, n ? 3 : 1);
        return;
      }
      break;
    } else if (s.next == At) {
      if (n)
        s.advance();
      else if (s.pos == l) {
        s.acceptToken(sl);
        return;
      }
      break;
    } else
      s.advance();
  s.pos > l && s.acceptToken(Fp);
});
function Gg(s, e) {
  if (e == $g)
    for (let t = 0; t < 2 && s.next >= 48 && s.next <= 55; t++) s.advance();
  else if (e == Bg)
    for (let t = 0; t < 2 && us(s.next); t++) s.advance();
  else if (e == qg)
    for (let t = 0; t < 4 && us(s.next); t++) s.advance();
  else if (e == zg)
    for (let t = 0; t < 8 && us(s.next); t++) s.advance();
  else if (e == Wg && s.next == lr) {
    for (s.advance(); s.next >= 0 && s.next != rl && s.next != Rh && s.next != Mh && s.next != At; ) s.advance();
    s.next == rl && s.advance();
  }
}
const Hg = qa({
  'async "*" "**" FormatConversion FormatSpec': S.modifier,
  "for while if elif else try except finally return raise break continue with pass assert await yield match case": S.controlKeyword,
  "in not and or is del": S.operatorKeyword,
  "from def class global nonlocal lambda": S.definitionKeyword,
  import: S.moduleKeyword,
  "with as print": S.keyword,
  Boolean: S.bool,
  None: S.null,
  VariableName: S.variableName,
  "CallExpression/VariableName": S.function(S.variableName),
  "FunctionDefinition/VariableName": S.function(S.definition(S.variableName)),
  "ClassDefinition/VariableName": S.definition(S.className),
  PropertyName: S.propertyName,
  "CallExpression/MemberExpression/PropertyName": S.function(S.propertyName),
  Comment: S.lineComment,
  Number: S.number,
  String: S.string,
  FormatString: S.special(S.string),
  Escape: S.escape,
  UpdateOp: S.updateOperator,
  "ArithOp!": S.arithmeticOperator,
  BitOp: S.bitwiseOperator,
  CompareOp: S.compareOperator,
  AssignOp: S.definitionOperator,
  Ellipsis: S.punctuation,
  At: S.meta,
  "( )": S.paren,
  "[ ]": S.squareBracket,
  "{ }": S.brace,
  ".": S.derefOperator,
  ", ;": S.separator
}), jg = { __proto__: null, await: 44, or: 54, and: 56, in: 60, not: 62, is: 64, if: 70, else: 72, lambda: 76, yield: 94, from: 96, async: 102, for: 104, None: 162, True: 164, False: 164, del: 178, pass: 182, break: 186, continue: 190, return: 194, raise: 202, import: 206, as: 208, global: 212, nonlocal: 214, assert: 218, type: 223, elif: 236, while: 240, try: 246, except: 248, finally: 250, with: 254, def: 258, class: 268, match: 279, case: 285 }, Yg = Tn.deserialize({
  version: 14,
  states: "#$lQ`QeOOP$}OSOOO&WQtO'#HUOOQS'#Co'#CoOOQS'#Cp'#CpO'vQdO'#CnO*UQtO'#HTOOQS'#HU'#HUOOQS'#DU'#DUOOQS'#HT'#HTO*rQdO'#D_O+VQdO'#DfO+gQdO'#DjO+zOWO'#DuO,VOWO'#DvO.[QtO'#GuOOQS'#Gu'#GuO'vQdO'#GtO0ZQtO'#GtOOQS'#Eb'#EbO0rQdO'#EcOOQS'#Gs'#GsO0|QdO'#GrOOQV'#Gr'#GrO1XQdO'#FYOOQS'#G^'#G^O1^QdO'#FXOOQV'#IS'#ISOOQV'#Gq'#GqOOQV'#Fq'#FqQ`QeOOO'vQdO'#CqO1lQdO'#C}O1sQdO'#DRO2RQdO'#HYO2cQtO'#EVO'vQdO'#EWOOQS'#EY'#EYOOQS'#E['#E[OOQS'#E^'#E^O2wQdO'#E`O3_QdO'#EdO3rQdO'#EfO3zQtO'#EfO1XQdO'#EiO0rQdO'#ElO1XQdO'#EnO0rQdO'#EtO0rQdO'#EwO4VQdO'#EyO4^QdO'#FOO4iQdO'#EzO6kQdO'#FOO1XQdO'#FQO1XQdO'#FVO6rQdO'#F[P6yOdO'#GpPOOO)CBd)CBdOOQS'#Ce'#CeOOQS'#Cf'#CfOOQS'#Cg'#CgOOQS'#Ch'#ChOOQS'#Ci'#CiOOQS'#Cj'#CjOOQS'#Cl'#ClO'vQdO,59OO'vQdO,59OO'vQdO,59OO'vQdO,59OO'vQdO,59OO'vQdO,59OO7XQdO'#DoOOQS,5:Y,5:YO7iQdO'#HdOOQS,5:],5:]O7sQ!fO,5:]O7xQtO,59YO1lQdO,59bO1lQdO,59bO1lQdO,59bO:hQdO,59bO:mQdO,59bO:tQdO,59jO:{QdO'#HTO<RQdO'#HSOOQS'#HS'#HSOOQS'#D['#D[O<jQdO,59aO'vQdO,59aO<xQdO,59aOOQS,59y,59yO<}QdO,5:RO'vQdO,5:ROOQS,5:Q,5:QO=]QdO,5:QO=bQdO,5:XO'vQdO,5:XO'vQdO,5:VOOQS,5:U,5:UO=sQdO,5:UO=xQdO,5:WOOOW'#Fy'#FyO=}OWO,5:aOOQS,5:a,5:aO>YQdO'#HwOOOW'#Dw'#DwOOOW'#Fz'#FzO>gOWO,5:bOOQS,5:b,5:bOOQS'#F}'#F}O>uQtO,5:iOAgQtO,5=`OBQQ#xO,5=`OBqQtO,5=`OOQS,5:},5:}OCYQeO'#GWODlQdO,5;^OOQV,5=^,5=^ODwQtO'#IPOEfQdO,5;tOOQS-E:[-E:[OOQV,5;s,5;sO4dQdO'#FQOOQV-E9o-E9oOEnQtO,59]OGuQtO,59iOH`QdO'#HVOHkQdO'#HVO1XQdO'#HVOHvQdO'#DTOIOQdO,59mOITQdO'#HZO'vQdO'#HZO7bQdO,5=tOOQS,5=t,5=tO7bQdO'#EROOQS'#ES'#ESOIrQdO'#GPOJPQdO,58|OJPQdO,58|O>]QdO,5:oOJ_QtO'#H]OOQS,5:r,5:rOOQS,5:z,5:zOJrQdO,5;OOKTQdO'#IOO1XQdO'#H}OOQS,5;Q,5;QOOQS'#GT'#GTOKiQtO,5;QOKwQdO,5;QOK|QdO'#IQOOQS,5;T,5;TOL[QdO'#H|OOQS,5;W,5;WOLmQdO,5;YO4iQdO,5;`O4iQdO,5;cOLuQtO'#ITO'vQdO'#ITOMPQdO,5;eO4VQdO,5;eOMUQdO,5;jO1XQdO,5;lOM]QeO'#EuONiQgO,5;fO7bQdO,5;jO!$jQdO'#IUO4iQdO,5;jO!$xQdO,5;lO!%QQdO,5;qO!%]QtO,5;vO'vQdO,5;vPOOO,5=[,5=[P!%dOSO,5=[P!%lOdO,5=[O!(dQtO1G.jO!(kQtO1G.jO!+[QtO1G.jO!+fQtO1G.jO!.PQtO1G.jO!.dQtO1G.jO!.wQdO'#HcO!/VQtO'#GuO7bQdO'#HcO!/aQdO'#HbOOQS,5:Z,5:ZO!/iQdO,5:ZO!/nQdO'#HeO!/yQdO'#HeO!0ZQdO,5>OOOQS'#Ds'#DsOOQS1G/w1G/wOOQS1G.|1G.|O!1ZQtO1G.|O!1bQtO1G.|O1lQdO1G.|O!1}QdO1G/UOOQS'#DZ'#DZO7bQdO,59tOOQS1G.{1G.{O!2UQdO1G/eO!2cQdO1G/eO!2kQdO1G/fO'vQdO'#H[O!2pQdO'#H[O!2uQtO1G.{O!3VQdO,59iO!4]QdO,5=zO!4jQdO,5=zO!4rQdO1G/mO!4wQtO1G/mOOQS1G/l1G/lO!5XQdO,5=uO!5{QdO,5=uO7bQdO1G/qO!6jQdO1G/sO!6oQtO1G/sO!7PQtO1G/qOOQS1G/p1G/pOOQS1G/r1G/rOOOW-E9w-E9wOOQS1G/{1G/{O!7aQdO'#HxO7bQdO'#HxO!7rQdO,5>cOOOW-E9x-E9xOOQS1G/|1G/|OOQS-E9{-E9{O!8QQ#xO1G2zO!8qQtO1G2zO'vQdO,5<jOOQS,5<j,5<jOOQS-E9|-E9|OOQS,5<r,5<rOOQS-E:U-E:UOOQV1G0x1G0xO1XQdO'#GRO!9YQtO,5>kOOQS1G1`1G1`O!9wQdO1G1`OOQS'#DV'#DVO7bQdO,5=qOOQS,5=q,5=qO!9|QdO'#FrO!:XQdO,59oO!:aQdO1G/XO!:kQtO,5=uOOQS1G3`1G3`OOQS,5:m,5:mO!;[QdO'#GtOOQS,5<k,5<kOOQS-E9}-E9}O!;mQdO1G.hOOQS1G0Z1G0ZO!;{QdO,5=wO!<]QdO,5=wO7bQdO1G0jO7bQdO1G0jO!<nQdO,5>jO!=PQdO,5>jO1XQdO,5>jO!=bQdO,5>iOOQS-E:R-E:RO!=gQdO1G0lO!=rQdO1G0lO!=wQdO,5>lO!>VQdO,5>lO!>eQdO,5>hO!>xQdO,5>hO!?ZQdO'#EpO7bQdO1G0tO!?fQdO1G0tO!?kQgO1G0zO!CiQgO1G0}O!GdQdO,5>oO!GnQdO,5>oO!GvQtO,5>oO7bQdO1G1PO!HQQdO1G1PO7bQdO1G1UO4iQdO1G1UO!$xQdO1G1WOOQV,5;a,5;aO!HVQfO,5;aO!H[QgO1G1QO!L]QdO'#GZO4iQdO1G1QO4iQdO1G1QO!LjQdO1G1UO!LoQdO,5>pO!L|QdO,5>pO1XQdO,5>pOOQV1G1U1G1UO!MXQdO'#FSO!MjQ!fO1G1WO!MrQdO1G1WOOQV1G1]1G1]O4iQdO1G1]O!MwQdO1G1]O!NPQdO'#F^OOQV1G1b1G1bO!%]QtO1G1bPOOO1G2v1G2vP!NUOSO1G2vOOQS,5=},5=}OOQS'#Dp'#DpO7bQdO,5=}O!N^QdO,5=|O!NnQdO,5=|OOQS1G/u1G/uO!NvQdO,5>PO# TQdO,5>PO# ]QdO,5>PO# mQdO,5>PO# zQdO,5>POOQS1G3j1G3jOOQS7+$h7+$hO!:aQdO7+$pO##mQdO1G.|O##tQdO1G.|OOQS1G/`1G/`OOQS,5<`,5<`O'vQdO,5<`OOQS7+%P7+%PO##{QdO7+%POOQS-E9r-E9rOOQS7+%Q7+%QO#$YQdO,5=vO'vQdO,5=vOOQS7+$g7+$gO#$_QdO7+%PO#$gQdO7+%QO#$lQdO1G3fOOQS7+%X7+%XO#$yQdO1G3fO#%RQdO7+%XOOQS,5<_,5<_O'vQdO,5<_O#%WQdO1G3aOOQS-E9q-E9qO#%zQdO7+%]OOQS7+%_7+%_O#&YQdO1G3aO#&wQdO7+%_O#&|QdO1G3gO#'ZQdO1G3gO#'cQdO7+%]O#'hQdO,5>dO#(OQdO,5>dO#(OQdO,5>dOOQS'#Dx'#DxO#(aO&jO'#DzO#(lO`O'#HyOOOW1G3}1G3}O#(qQdO1G3}O#(yQdO1G3}O#)UQ#xO7+(fO#)uQtO1G2UP#*`QdO'#GOOOQS,5<m,5<mOOQS-E:P-E:POOQS7+&z7+&zOOQS1G3]1G3]OOQS,5<^,5<^OOQS-E9p-E9pOOQS7+$s7+$sO#*mQdO,5=`O#+TQdO,5=`O#+fQtO,5<aO#+yQdO1G3cOOQS-E9s-E9sOOQS7+&U7+&UO#,ZQdO7+&UO#,iQdO,5<nO#,}QdO1G4UOOQS-E:Q-E:QO#-`QdO1G4UOOQS1G4T1G4TOOQS7+&W7+&WO#-qQdO7+&WOOQS,5<p,5<pO#-|QdO1G4WOOQS-E:S-E:SOOQS,5<l,5<lO#.[QdO1G4SOOQS-E:O-E:OO1XQdO'#EqO#.oQdO'#EqO#.zQdO'#IRO#/SQdO,5;[OOQS7+&`7+&`O7bQdO7+&`O#/XQgO7+&fO!L`QdO'#GXO4iQdO7+&fO4iQdO7+&iO#3VQtO,5<tO'vQdO,5<tO#3aQdO1G4ZOOQS-E:W-E:WO#3kQdO1G4ZO4iQdO7+&kO7bQdO7+&kO#3sQdO7+&pOOQV7+&p7+&pO!MjQ!fO7+&rO!MrQdO7+&rO`QeO1G0{OOQV-E:X-E:XO4iQdO7+&lO4iQdO7+&lOOQV,5<u,5<uO#3xQdO,5<uO!L`QdO,5<uOOQV7+&l7+&lO#4TQgO7+&lO4iQdO7+&pO#8OQdO,5<vO#8^QdO1G4[OOQS-E:Y-E:YO#8kQdO1G4[O#8vQdO'#IWO#9UQdO'#IWO1XQdO'#IWOOQS'#IW'#IWO#9aQdO'#IVOOQS,5;n,5;nO#9iQdO,5;nO7bQdO'#FUOOQV7+&r7+&rO4iQdO7+&rOOQV7+&w7+&wO4iQdO7+&wO#9nQfO,5;xOOQV7+&|7+&|POOO7+(b7+(bO#9sQdO1G3iOOQS,5<c,5<cO#:RQdO1G3hOOQS-E9u-E9uO#:cQdO,5<dO#:nQdO,5<dO#;OQdO1G3kOOQS-E9v-E9vO#;]QdO1G3kO#;eQdO1G3kO#;rQdO1G3kO#;]QdO1G3kOOQS<<H[<<H[O#;}QtO1G1zOOQS<<Hk<<HkP#<[QdO'#FtO:tQdO1G3bO#<fQdO1G3bO#<kQdO<<HkOOQS<<Hl<<HlO#<xQdO7+)QOOQS<<Hs<<HsO#=VQtO1G1yP#=vQdO'#FsO#>QQdO7+)RO#>_QdO7+)RO#>gQdO<<HwO#>lQdO7+({OOQS<<Hy<<HyO#?`QdO,5<bO'vQdO,5<bOOQS-E9t-E9tOOQS<<Hw<<HwOOQS,5<g,5<gO7bQdO,5<gO#?eQdO1G4OOOQS-E9y-E9yO#?{QdO1G4OO>YQdO'#H{OOOO'#D{'#D{OOOO'#F|'#F|O#@^O&jO,5:fOOOW,5>e,5>eOOOW7+)i7+)iO#@iQdO7+)iO#@qQdO1G2zO#AXQdO1G2zP'vQdO'#FuO7bQdO<<IpO1XQdO1G2YP1XQdO'#GSO#AjQdO7+)pO#A{QdO7+)pOOQS<<Ir<<IrP1XQdO'#GUP7bQdO'#GQOOQS,5;],5;]O#B^QdO,5>mO#BlQdO,5>mOOQS1G0v1G0vOOQS<<Iz<<IzOOQV-E:V-E:VO4iQdO<<JQOOQV,5<s,5<sO4iQdO,5<sOOQV<<JQ<<JQOOQV<<JT<<JTO#BtQtO1G2`P#COQdO'#GYO#CVQdO7+)uO#CaQgO<<JVO4iQdO<<JVO4iQdO<<J[OOQV<<J^<<J^O4iQdO<<J^O!MjQ!fO<<J^O#G[QgO7+&gOOQV<<JW<<JWO#GfQgO<<JWOOQV1G2a1G2aO1XQdO1G2aO#KaQdO1G2aO4iQdO<<JWOOQV<<J[<<J[O1XQdO1G2bP7bQdO'#G[O#KlQdO7+)vO#KyQdO7+)vOOQS'#FT'#FTO7bQdO,5>rO#LUQdO,5>rO#LaQdO,5>rO#LlQdO,5>qO#L}QdO,5>qOOQS1G1Y1G1YOOQS,5;p,5;pOOQV<<Jc<<JcO#MVQdO1G1dOOQS7+)T7+)TP#M[QdO'#FwO#MiQdO1G2OO#MyQdO1G2OO#NWQdO1G2OP#NcQdO'#FxO#NmQdO7+)VO#NzQdO7+)VO#NzQdO7+)VO$ SQdO7+)VO$ aQdO7+(|O:tQdO7+(|OOQSAN>VAN>VO$ zQdO<<LmOOQSAN>cAN>cO7bQdO1G1|O$!XQtO1G1|P$!cQdO'#FvOOQS1G2R1G2RP$!mQdO'#F{O$!wQdO7+)jO$#_QdO,5>gOOOO-E9z-E9zOOOW<<MT<<MTO$#mQdO7+(fOOQSAN?[AN?[OOQS7+'t7+'tO$$TQdO<<M[OOQS,5<q,5<qO$$fQdO1G4XOOQS-E:T-E:TOOQVAN?lAN?lOOQV1G2_1G2_O4iQdOAN?qO$$tQgOAN?qOOQVAN?vAN?vOOQVAN?xAN?xO4iQdOAN?xOOQV<<JR<<JRO4iQdOAN?rO4iQdO7+'{OOQV7+'{7+'{O1XQdO7+'{OOQVAN?rAN?rOOQS7+'|7+'|O$(oQdO<<MbOOQS1G4^1G4^O7bQdO1G4^OOQS,5<w,5<wO$(|QdO1G4]OOQS-E:Z-E:ZOOQU'#G_'#G_O$)_QfO7+'OO$)jQdO'#F_O$*qQdO7+'jO$+OQdO7+'jOOQS7+'j7+'jO$+ZQdO<<LqO$+hQdO<<LqO$+hQdO<<LqO$+pQdO'#H^OOQS<<Lh<<LhO$+zQdO<<LhOOQS7+'h7+'hOOQS'#D|'#D|OOOO1G4R1G4RO$,eQdO1G4RO$,mQdO1G4RP!?ZQdO'#GVOOQVG25]G25]O4iQdOG25]OOQVG25dG25dOOQVG25^G25^OOQV<<Kg<<KgO4iQdO<<KgOOQS7+)x7+)xP$,xQdO'#G]OOQU-E:]-E:]OOQV<<Jj<<JjO$-lQtO'#FaOOQS'#Fc'#FcO$-|QdO'#FbO$.nQdO'#FbOOQS'#Fb'#FbO$.sQdO'#IYO$)jQdO'#FiO$)jQdO'#FiO$/[QdO'#FjO$)jQdO'#FkO$/cQdO'#IZOOQS'#IZ'#IZO$0QQdO,5;yOOQS<<KU<<KUO$0YQdO<<KUO$0gQdOANB]O$0tQdOANB]O$0|QdO'#H_OOQS'#H_'#H_O1sQdO'#DcO$1gQdO,5=xOOQSANBSANBSOOOO7+)m7+)mO$2OQdO7+)mOOQVLD*wLD*wOOQVANARANARO7sQ!fO'#GaO$2WQtO,5<SO$)jQdO'#FmOOQS,5<W,5<WOOQS'#Fd'#FdO$2xQdO,5;|O$2}QdO,5;|OOQS'#Fg'#FgO$)jQdO'#G`O$3oQdO,5<QO$4ZQdO,5>tO$4kQdO,5>tO1XQdO,5<PO$4|QdO,5<TO$5RQdO,5<TO$)jQdO'#I[O$5WQdO'#I[O$5]QdO,5<UOOQS,5<V,5<VO7bQdO'#FpOOQU1G1e1G1eO4iQdO1G1eOOQSAN@pAN@pO$5bQdOG27wO$5oQdO,59}OOQS1G3d1G3dOOOO<<MX<<MXOOQS,5<{,5<{OOQS-E:_-E:_O$5tQtO'#FaO$5{QdO'#I]O$6ZQdO'#I]O$6cQdO,5<XOOQS1G1h1G1hO$6hQdO1G1hO$6mQdO,5<zOOQS-E:^-E:^O$7XQdO,5=OO$7pQdO1G4`OOQS-E:b-E:bOOQS1G1k1G1kOOQS1G1o1G1oO$8QQdO,5>vO$)jQdO,5>vOOQS1G1p1G1pOOQS,5<[,5<[OOQU7+'P7+'PO$+pQdO1G/iO$)jQdO,5<YO$8`QdO,5>wO$8gQdO,5>wOOQS1G1s1G1sOOQS7+'S7+'SP$)jQdO'#GdO$8oQdO1G4bO$8yQdO1G4bO$9RQdO1G4bOOQS7+%T7+%TO$9aQdO1G1tO$9oQtO'#FaO$9vQdO,5<}OOQS,5<},5<}O$:UQdO1G4cOOQS-E:a-E:aO$)jQdO,5<|O$:]QdO,5<|O$:bQdO7+)|OOQS-E:`-E:`O$:lQdO7+)|O$)jQdO,5<ZP$)jQdO'#GcO$:tQdO1G2hO$)jQdO1G2hP$;SQdO'#GbO$;ZQdO<<MhO$;eQdO1G1uO$;sQdO7+(SO:tQdO'#C}O:tQdO,59bO:tQdO,59bO:tQdO,59bO$<RQtO,5=`O:tQdO1G.|O7bQdO1G/XO7bQdO7+$pP$<fQdO'#GOO'vQdO'#GtO$<pQdO,59bO$<uQdO,59bO$<|QdO,59mO$=RQdO1G/UO1sQdO'#DRO:tQdO,59j",
  stateData: "$=l~O%cOS%^OSSOS%]PQ~OPdOVaOfoOhYOopOs!POvqO!PrO!Q{O!T!SO!U!RO!XZO!][O!h`O!r`O!s`O!t`O!{tO!}uO#PvO#RwO#TxO#XyO#ZzO#^|O#_|O#a}O#c!OO#l!QO#o!TO#s!UO#u!VO#z!WO#}hO$P!XO%oRO%pRO%tSO%uWO&Z]O&[]O&]]O&^]O&_]O&`]O&a]O&b]O&c^O&d^O&e^O&f^O&g^O&h^O&i^O&j^O~O%]!YO~OV!aO_!aOa!bOh!iO!X!kO!f!mO%j![O%k!]O%l!^O%m!_O%n!_O%o!`O%p!`O%q!aO%r!aO%s!aO~Ok%xXl%xXm%xXn%xXo%xXp%xXs%xXz%xX{%xX!x%xX#g%xX%[%xX%_%xX%z%xXg%xX!T%xX!U%xX%{%xX!W%xX![%xX!Q%xX#[%xXt%xX!m%xX~P%SOfoOhYO!XZO!][O!h`O!r`O!s`O!t`O%oRO%pRO%tSO%uWO&Z]O&[]O&]]O&^]O&_]O&`]O&a]O&b]O&c^O&d^O&e^O&f^O&g^O&h^O&i^O&j^O~Oz%wX{%wX#g%wX%[%wX%_%wX%z%wX~Ok!pOl!qOm!oOn!oOo!rOp!sOs!tO!x%wX~P)pOV!zOg!|Oo0kOv0yO!PrO~P'vOV#OOo0kOv0yO!W#PO~P'vOV#SOa#TOo0kOv0yO![#UO~P'vOQ#XO%`#XO%a#ZO~OQ#^OR#[O%`#^O%a#`O~OV%iX_%iXa%iXh%iXk%iXl%iXm%iXn%iXo%iXp%iXs%iXz%iX!X%iX!f%iX%j%iX%k%iX%l%iX%m%iX%n%iX%o%iX%p%iX%q%iX%r%iX%s%iXg%iX!T%iX!U%iX~O&Z]O&[]O&]]O&^]O&_]O&`]O&a]O&b]O&c^O&d^O&e^O&f^O&g^O&h^O&i^O&j^O{%iX!x%iX#g%iX%[%iX%_%iX%z%iX%{%iX!W%iX![%iX!Q%iX#[%iXt%iX!m%iX~P,eOz#dO{%hX!x%hX#g%hX%[%hX%_%hX%z%hX~Oo0kOv0yO~P'vO#g#gO%[#iO%_#iO~O%uWO~O!T#nO#u!VO#z!WO#}hO~OopO~P'vOV#sOa#tO%uWO{wP~OV#xOo0kOv0yO!Q#yO~P'vO{#{O!x$QO%z#|O#g!yX%[!yX%_!yX~OV#xOo0kOv0yO#g#SX%[#SX%_#SX~P'vOo0kOv0yO#g#WX%[#WX%_#WX~P'vOh$WO%uWO~O!f$YO!r$YO%uWO~OV$eO~P'vO!U$gO#s$hO#u$iO~O{$jO~OfoOo0kOv0yO!XZO!][O!h`O!r`O!s`O!t`O%oRO%pRO%tSO%uWO&Z]O&[]O&]]O&^]O&_]O&`]O&a]O&b]O&c^O&d^O&e^O&f^O&g^O&h^O&i^O&j^O~Oh$lO~P4nOV$rO~P'vOS$tO%[$sO%_$sO%c$uO~OV%OOa%OOg%QOhYO~P4nOhYO{%TO~P4nO&Y%VO~Oa!bOh!iO!X!kO!f!mOVba_bakbalbambanbaobapbasbazba{ba!xba#gba%[ba%_ba%jba%kba%lba%mba%nba%oba%pba%qba%rba%sba%zbagba!Tba!Uba%{ba!Wba![ba!Qba#[batba!mba~On%[O~Oo%[O~P'vOo0kO~P'vOk0mOl0nOm0lOn0lOo0uOp0vOs0zOg%wX!T%wX!U%wX%{%wX!W%wX![%wX!Q%wX#[%wX!m%wX~P)pO%{%^Og%vXz%vX!T%vX!U%vX!W%vX{%vX~Og%`Oz%aO!T%eO!U%dO~Og%`O~Oz%hO!T%eO!U%dO!W&SX~O!W%lO~Oz%mO{%oO!T%eO!U%dO![%}X~O![%sO~O![%tO~OQ#XO%`#XO%a%vO~OV%xOhYO!PrO~P4nOQ#^OR#[O%`#^O%a%{O~OV!qa_!qaa!qah!qak!qal!qam!qan!qao!qap!qas!qaz!qa{!qa!X!qa!f!qa!x!qa#g!qa%[!qa%_!qa%j!qa%k!qa%l!qa%m!qa%n!qa%o!qa%p!qa%q!qa%r!qa%s!qa%z!qag!qa!T!qa!U!qa%{!qa!W!qa![!qa!Q!qa#[!qat!qa!m!qa~P#yOz%}O{%ha!x%ha#g%ha%[%ha%_%ha%z%ha~P%SOV&POopOvqO{%ha!x%ha#g%ha%[%ha%_%ha%z%ha~P'vOz%}O{%ha!x%ha#g%ha%[%ha%_%ha%z%ha~OPdOVaOopOvqO!PrO!Q{O!{tO!}uO#PvO#RwO#TxO#XyO#ZzO#^|O#_|O#a}O#c!OO#g$zX%[$zX%_$zX~P'vO#g#gO%[&UO%_&UO~O!f&VOh&sX%[&sXz&sX#[&sX#g&sX%_&sX#Z&sXg&sX~Oh!iO%[&XO~Okealeameaneaoeapeaseazea{ea!xea#gea%[ea%_ea%zeagea!Tea!Uea%{ea!Wea![ea!Qea#[eatea!mea~P%SOsqazqa{qa#gqa%[qa%_qa%zqa~Ok!pOl!qOm!oOn!oOo!rOp!sO!xqa~PG^O%z&ZOz%yX{%yX~O%uWOz%yX{%yX~Oz&^O{wX~O{&`O~Oz%mO#g%}X%[%}X%_%}Xg%}X{%}X![%}X!m%}X%z%}X~OV0tOhYO!PrO~P4nO%z#|O#gUa%[Ua%_Ua~Oz&iO#g&PX%[&PX%_&PXn&PX~P%SOz&lO!Q&kO#g#Wa%[#Wa%_#Wa~Oz&mO#[&oO#g&rX%[&rX%_&rXg&rX~O!f$YO!r$YO#Z&rO%uWO~O#Z&rO~Oz&tO#g&tX%[&tX%_&tX~Oz&vO#g&pX%[&pX%_&pX{&pX~O!X&xO%z&yO~Oz&}On&wX~P%SOn'QO~Oh'SO~P4nOPdOVaOopOvqO!PrO!Q{O!{tO!}uO#PvO#RwO#TxO#XyO#ZzO#^|O#_|O#a}O#c!OO%['WO~P'vOt'[O#p'YO#q'ZOP#naV#naf#nah#nao#nas#nav#na!P#na!Q#na!T#na!U#na!X#na!]#na!h#na!r#na!s#na!t#na!{#na!}#na#P#na#R#na#T#na#X#na#Z#na#^#na#_#na#a#na#c#na#l#na#o#na#s#na#u#na#z#na#}#na$P#na%X#na%o#na%p#na%t#na%u#na&Z#na&[#na&]#na&^#na&_#na&`#na&a#na&b#na&c#na&d#na&e#na&f#na&g#na&h#na&i#na&j#na%Z#na%_#na~Oz'^O#['`O{&xXg&xX~Oh'bO!X&xO~Oh!iO{$jO!X&xO~O{'hO~P%SO%['kO%_'kO~OS'lO%['kO%_'kO~OV!aO_!aOa!bOh!iO!X!kO!f!mO%l!^O%m!_O%n!_O%o!`O%p!`O%q!aO%r!aO%s!aOkWilWimWinWioWipWisWizWi{Wi!xWi#gWi%[Wi%_Wi%jWi%zWigWi!TWi!UWi%{Wi!WWi![Wi!QWi#[WitWi!mWi~O%k!]O~P!%wO%kWi~P!%wOV!aO_!aOa!bOh!iO!X!kO!f!mO%o!`O%p!`O%q!aO%r!aO%s!aOkWilWimWinWioWipWisWizWi{Wi!xWi#gWi%[Wi%_Wi%jWi%kWi%lWi%zWigWi!TWi!UWi%{Wi!WWi![Wi!QWi#[WitWi!mWi~O%m!_O%n!_O~P!(rO%mWi%nWi~P!(rOa!bOh!iO!X!kO!f!mOkWilWimWinWioWipWisWizWi{Wi!xWi#gWi%[Wi%_Wi%jWi%kWi%lWi%mWi%nWi%oWi%pWi%zWigWi!TWi!UWi%{Wi!WWi![Wi!QWi#[WitWi!mWi~OV!aO_!aO%q!aO%r!aO%s!aO~P!+pOVWi_Wi%qWi%rWi%sWi~P!+pO!T%eO!U%dOg&VXz&VX~O%z'nO%{'nO~P,eOz'pOg&UX~Og'rO~Oz'sO{'uO!W&XX~OhYOz'sO{'vO!W&XX~P4nO!W'xO~Om!oOn!oOo!rOp!sOkjisjizji{ji!xji#gji%[ji%_ji%zji~Ol!qO~P!0`Olji~P!0`Ok0mOl0nOm0lOn0lOo0uOp0vO~Ot'zO~P!1iOV(POg(QOhYO~P4nOg(QOz(RO~Og(TO~O!U(VO~Og(WOz(RO!T%eO!U%dO~P%SOk0mOl0nOm0lOn0lOo0uOp0vOgqa!Tqa!Uqa%{qa!Wqa![qa!Qqa#[qatqa!mqa~PG^OV(POhYO!W&Sa~P4nOz(ZO!W&Sa~O!W([O~Oz(ZO!T%eO!U%dO!W&Sa~P%SOV(`OhYO![%}a#g%}a%[%}a%_%}ag%}a{%}a!m%}a%z%}a~P4nOz(aO![%}a#g%}a%[%}a%_%}ag%}a{%}a!m%}a%z%}a~O![(dO~Oz(aO!T%eO!U%dO![%}a~P%SOz(gO!T%eO!U%dO![&Ta~P%SOz(jO{&lX![&lX!m&lX%z&lX~O{(nO![(pO!m(qO%z(mO~OV&POopOvqO{%hi!x%hi#g%hi%[%hi%_%hi%z%hi~P'vOz(sO{%hi!x%hi#g%hi%[%hi%_%hi%z%hi~O!f&VOh&sa%[&saz&sa#[&sa#g&sa%_&sa#Z&sag&sa~O%[(xO~OV#sOa#tO%uWO~Oz&^O{wa~OopOvqO~P'vOz(aO#g%}a%[%}a%_%}ag%}a{%}a![%}a!m%}a%z%}a~P%SOz(}O#g%hX%[%hX%_%hX%z%hX~O%z#|O#gUi%[Ui%_Ui~O#g&Pa%[&Pa%_&Pan&Pa~P'vOz)QO#g&Pa%[&Pa%_&Pan&Pa~O%uWO#g&ra%[&ra%_&rag&ra~Oz)VO#g&ra%[&ra%_&rag&ra~Og)YO~OV)ZOh$WO%uWO~O#Z)[O~O%uWO#g&ta%[&ta%_&ta~Oz)^O#g&ta%[&ta%_&ta~OhYO#g&pa%[&pa%_&pa{&pa~P4nOz)aO#g&pa%[&pa%_&pa{&pa~OV)cOa)cO%uWO~O%z)hO~Ot)kO#j)jOP#hiV#hif#hih#hio#his#hiv#hi!P#hi!Q#hi!T#hi!U#hi!X#hi!]#hi!h#hi!r#hi!s#hi!t#hi!{#hi!}#hi#P#hi#R#hi#T#hi#X#hi#Z#hi#^#hi#_#hi#a#hi#c#hi#l#hi#o#hi#s#hi#u#hi#z#hi#}#hi$P#hi%X#hi%o#hi%p#hi%t#hi%u#hi&Z#hi&[#hi&]#hi&^#hi&_#hi&`#hi&a#hi&b#hi&c#hi&d#hi&e#hi&f#hi&g#hi&h#hi&i#hi&j#hi%Z#hi%_#hi~Ot)lOP#kiV#kif#kih#kio#kis#kiv#ki!P#ki!Q#ki!T#ki!U#ki!X#ki!]#ki!h#ki!r#ki!s#ki!t#ki!{#ki!}#ki#P#ki#R#ki#T#ki#X#ki#Z#ki#^#ki#_#ki#a#ki#c#ki#l#ki#o#ki#s#ki#u#ki#z#ki#}#ki$P#ki%X#ki%o#ki%p#ki%t#ki%u#ki&Z#ki&[#ki&]#ki&^#ki&_#ki&`#ki&a#ki&b#ki&c#ki&d#ki&e#ki&f#ki&g#ki&h#ki&i#ki&j#ki%Z#ki%_#ki~OV)nOn&wa~P'vOz)oOn&wa~Oz)oOn&wa~P%SOn)sO~O%Y)xO~Ot){O#p'YO#q)zOP#niV#nif#nih#nio#nis#niv#ni!P#ni!Q#ni!T#ni!U#ni!X#ni!]#ni!h#ni!r#ni!s#ni!t#ni!{#ni!}#ni#P#ni#R#ni#T#ni#X#ni#Z#ni#^#ni#_#ni#a#ni#c#ni#l#ni#o#ni#s#ni#u#ni#z#ni#}#ni$P#ni%X#ni%o#ni%p#ni%t#ni%u#ni&Z#ni&[#ni&]#ni&^#ni&_#ni&`#ni&a#ni&b#ni&c#ni&d#ni&e#ni&f#ni&g#ni&h#ni&i#ni&j#ni%Z#ni%_#ni~OV*OOhYO{$jO~P4nOg*RO~OhYO{&xag&xa~P4nOz*TO{&xag&xa~OV*XOa*YOg*]O%q*ZO%uWO~O{$jO&{*_O~Oh'bO~Oh!iO{$jO~O%[*dO~O%[*fO%_*fO~OV%OOa%OOhYOg&Ua~P4nOz*iOg&Ua~OhYO{*lO!W&Xa~P4nOz*mO!W&Xa~OhYOz*mO{*pO!W&Xa~P4nOhYOz*mO!W&Xa~P4nOz*mO{*pO!W&Xa~Om0lOn0lOo0uOp0vOgjikjisjizji!Tji!Uji%{ji!Wji{ji![ji#gji%[ji%_ji!Qji#[jitji!mji%zji~Ol0nO~P#!VOlji~P#!VOV(POg*uOhYO~P4nOn*wO~Og*uOz*yO~Og*zO~OV(POhYO!W&Si~P4nOz*{O!W&Si~O!W*|O~OV(`OhYO![%}i#g%}i%[%}i%_%}ig%}i{%}i!m%}i%z%}i~P4nOz+PO!T%eO!U%dO![&Ti~Oz+SO![%}i#g%}i%[%}i%_%}ig%}i{%}i!m%}i%z%}i~O![+TO~Oa+VOhYO![&Ti~P4nOz+PO![&Ti~O![+XO~OV+ZOhYO{&la![&la!m&la%z&la~P4nOz+[O{&la![&la!m&la%z&la~O!]+_O&n+aO![!nX~O![+cO~O{(nO![+dO~O{(nO![+dO!m+eO~OV&POopOvqO{%hq!x%hq#g%hq%[%hq%_%hq%z%hq~P'vOz$ri{$ri!x$ri#g$ri%[$ri%_$ri%z$ri~P%SOV&POopOvqO~P'vOV&POhYO#g%ha%[%ha%_%ha%z%ha~P4nOz+fO#g%ha%[%ha%_%ha%z%ha~Oz$ia#g$ia%[$ia%_$ian$ia~P%SO#g&Pi%[&Pi%_&Pin&Pi~P'vOz+iO#g#Wq%[#Wq%_#Wq~O#[+jOz$va#g$va%[$va%_$vag$va~O%uWO#g&ri%[&ri%_&rig&ri~Oz+lO#g&ri%[&ri%_&rig&ri~OV+nOh$WO%uWO~O%uWO#g&ti%[&ti%_&ti~OhYO#g&pi%[&pi%_&pi{&pi~P4nO{#{Oz#eX!W#eX~Oz+rO!W&uX~O!W+tO~Ot+wO#j)jOP#hqV#hqf#hqh#hqo#hqs#hqv#hq!P#hq!Q#hq!T#hq!U#hq!X#hq!]#hq!h#hq!r#hq!s#hq!t#hq!{#hq!}#hq#P#hq#R#hq#T#hq#X#hq#Z#hq#^#hq#_#hq#a#hq#c#hq#l#hq#o#hq#s#hq#u#hq#z#hq#}#hq$P#hq%X#hq%o#hq%p#hq%t#hq%u#hq&Z#hq&[#hq&]#hq&^#hq&_#hq&`#hq&a#hq&b#hq&c#hq&d#hq&e#hq&f#hq&g#hq&h#hq&i#hq&j#hq%Z#hq%_#hq~On$|az$|a~P%SOV)nOn&wi~P'vOz,OOn&wi~Og,RO~Oz,ZO{$jO#[,ZO~O#q,]OP#nqV#nqf#nqh#nqo#nqs#nqv#nq!P#nq!Q#nq!T#nq!U#nq!X#nq!]#nq!h#nq!r#nq!s#nq!t#nq!{#nq!}#nq#P#nq#R#nq#T#nq#X#nq#Z#nq#^#nq#_#nq#a#nq#c#nq#l#nq#o#nq#s#nq#u#nq#z#nq#}#nq$P#nq%X#nq%o#nq%p#nq%t#nq%u#nq&Z#nq&[#nq&]#nq&^#nq&_#nq&`#nq&a#nq&b#nq&c#nq&d#nq&e#nq&f#nq&g#nq&h#nq&i#nq&j#nq%Z#nq%_#nq~O#[,_Oz%Oa{%Oag%Oa~OhYO{&xig&xi~P4nOz,aO{&xig&xi~O{#{O%z,cOg&zXz&zX~O%uWOg&zXz&zX~Oz,gOg&yX~Og,iO~O%Y,lO~O!T%eO!U%dOg&Viz&Vi~OV%OOa%OOhYOg&Ui~P4nO{,oOz$la!W$la~OhYO{,pOz$la!W$la~P4nOhYO{*lO!W&Xi~P4nOz,sO!W&Xi~OhYOz,sO!W&Xi~P4nOz,sO{,vO!W&Xi~Og$hiz$hi!W$hi~P%SOV(POhYO~P4nOn,xO~OV(POg,yOhYO~P4nOV(POhYO!W&Sq~P4nOz$gi![$gi#g$gi%[$gi%_$gig$gi{$gi!m$gi%z$gi~P%SOV(`OhYO~P4nOa+VOhYO![&Tq~P4nOz,zO![&Tq~O![,{O~OV(`OhYO![%}q#g%}q%[%}q%_%}qg%}q{%}q!m%}q%z%}q~P4nO{,|O~OV+ZOhYO{&li![&li!m&li%z&li~P4nOz-RO{&li![&li!m&li%z&li~O!]+_O&n+aO![!na~O{(nO![-UO~OV&POhYO#g%hi%[%hi%_%hi%z%hi~P4nOz-VO#g%hi%[%hi%_%hi%z%hi~O%uWO#g&rq%[&rq%_&rqg&rq~Oz-YO#g&rq%[&rq%_&rqg&rq~OV)cOa)cO%uWO!W&ua~Oz-[O!W&ua~On$|iz$|i~P%SOV)nO~P'vOV)nOn&wq~P'vOt-`OP#myV#myf#myh#myo#mys#myv#my!P#my!Q#my!T#my!U#my!X#my!]#my!h#my!r#my!s#my!t#my!{#my!}#my#P#my#R#my#T#my#X#my#Z#my#^#my#_#my#a#my#c#my#l#my#o#my#s#my#u#my#z#my#}#my$P#my%X#my%o#my%p#my%t#my%u#my&Z#my&[#my&]#my&^#my&_#my&`#my&a#my&b#my&c#my&d#my&e#my&f#my&g#my&h#my&i#my&j#my%Z#my%_#my~O%Z-eO%_-eO~P`O#q-fOP#nyV#nyf#nyh#nyo#nys#nyv#ny!P#ny!Q#ny!T#ny!U#ny!X#ny!]#ny!h#ny!r#ny!s#ny!t#ny!{#ny!}#ny#P#ny#R#ny#T#ny#X#ny#Z#ny#^#ny#_#ny#a#ny#c#ny#l#ny#o#ny#s#ny#u#ny#z#ny#}#ny$P#ny%X#ny%o#ny%p#ny%t#ny%u#ny&Z#ny&[#ny&]#ny&^#ny&_#ny&`#ny&a#ny&b#ny&c#ny&d#ny&e#ny&f#ny&g#ny&h#ny&i#ny&j#ny%Z#ny%_#ny~Oz-iO{$jO#[-iO~OhYO{&xqg&xq~P4nOz-lO{&xqg&xq~O%z,cOg&zaz&za~O{#{Og&zaz&za~OV*XOa*YO%q*ZO%uWOg&ya~Oz-pOg&ya~O$S-tO~OV%OOa%OOhYO~P4nOhYO{-uOz$li!W$li~P4nOhYOz$li!W$li~P4nO{-uOz$li!W$li~OhYO{*lO~P4nOhYO{*lO!W&Xq~P4nOz-xO!W&Xq~OhYOz-xO!W&Xq~P4nOs-{O!T%eO!U%dOg&Oq!W&Oq![&Oqz&Oq~P!1iOa+VOhYO![&Ty~P4nOz$ji![$ji~P%SOa+VOhYO~P4nOV+ZOhYO~P4nOV+ZOhYO{&lq![&lq!m&lq%z&lq~P4nO{(nO![.QO!m.RO%z.PO~OV&POhYO#g%hq%[%hq%_%hq%z%hq~P4nO%uWO#g&ry%[&ry%_&ryg&ry~OV)cOa)cO%uWO!W&ui~Ot.VOP#m!RV#m!Rf#m!Rh#m!Ro#m!Rs#m!Rv#m!R!P#m!R!Q#m!R!T#m!R!U#m!R!X#m!R!]#m!R!h#m!R!r#m!R!s#m!R!t#m!R!{#m!R!}#m!R#P#m!R#R#m!R#T#m!R#X#m!R#Z#m!R#^#m!R#_#m!R#a#m!R#c#m!R#l#m!R#o#m!R#s#m!R#u#m!R#z#m!R#}#m!R$P#m!R%X#m!R%o#m!R%p#m!R%t#m!R%u#m!R&Z#m!R&[#m!R&]#m!R&^#m!R&_#m!R&`#m!R&a#m!R&b#m!R&c#m!R&d#m!R&e#m!R&f#m!R&g#m!R&h#m!R&i#m!R&j#m!R%Z#m!R%_#m!R~OhYO{&xyg&xy~P4nOV*XOa*YO%q*ZO%uWOg&yi~O$S-tO%Z._O%_._O~OV.iOh.gO!X.fO!].hO!h.bO!s.dO!t.dO%p.aO%uWO&Z]O&[]O&]]O&^]O&_]O&`]O&a]O&b]O~OhYOz$lq!W$lq~P4nO{.nOz$lq!W$lq~OhYO{*lO!W&Xy~P4nOz.oO!W&Xy~Oo0kOv.sO~P'vOs-{O!T%eO!U%dOg&Oy!W&Oy![&Oyz&Oy~P!1iO{(nO![.vO~O{(nO![.vO!m.wO~OV*XOa*YO%q*ZO%uWO~Oh.|O!f.zOz$TX#[$TX%j$TXg$TX~Os$TX{$TX!W$TX![$TX~P$-WO%o/OO%p/OOs$UXz$UX{$UX#[$UX%j$UX!W$UXg$UX![$UX~O!h/QO~Oz/UO#[/WO%j/ROs&|X{&|X!W&|Xg&|X~Oa/ZO~P$)vOh.|Os&}Xz&}X{&}X#[&}X%j&}X!W&}Xg&}X![&}X~Os/_O{$jO~OhYOz$ly!W$ly~P4nOhYO{*lO!W&X!R~P4nOz/cO!W&X!R~Og&RXs&RX!T&RX!U&RX!W&RX![&RXz&RX~P!1iOs-{O!T%eO!U%dOg&Qa!W&Qa![&Qaz&Qa~O{(nO![/fO~O!f.zOh$[as$[az$[a{$[a#[$[a%j$[a!W$[ag$[a![$[a~O!h/mO~O%o/OO%p/OOs$Uaz$Ua{$Ua#[$Ua%j$Ua!W$Uag$Ua![$Ua~O%j/ROs$Yaz$Ya{$Ya#[$Ya!W$Yag$Ya![$Ya~Os&|a{&|a!W&|ag&|a~P$)jOz/rOs&|a{&|a!W&|ag&|a~O!W/uO~Og/uO~O{/wO~O![/xO~OhYO{*lO!W&X!Z~P4nO{/{O~O%z/|O~P$-WOz/}O#[/WO%j/ROg'PX~Oz/}Og'PX~Og0PO~O!h0QO~O#[/WOs%Saz%Sa{%Sa%j%Sa!W%Sag%Sa![%Sa~O#[/WO%j/ROs%Waz%Wa{%Wa!W%Wag%Wa~Os&|i{&|i!W&|ig&|i~P$)jOz0SO#[/WO%j/RO!['Oa~Og'Pa~P$)jOz0[Og'Pa~Oa0^O!['Oi~P$)vOz0`O!['Oi~Oz0`O#[/WO%j/RO!['Oi~O#[/WO%j/ROg$biz$bi~O%z0cO~P$-WO#[/WO%j/ROg%Vaz%Va~Og'Pi~P$)jO{0fO~Oa0^O!['Oq~P$)vOz0hO!['Oq~O#[/WO%j/ROz%Ui![%Ui~Oa0^O~P$)vOa0^O!['Oy~P$)vO#[/WO%j/ROg$ciz$ci~O#[/WO%j/ROz%Uq![%Uq~Oz+fO#g%ha%[%ha%_%ha%z%ha~P%SOV&POhYO~P4nOn0pO~Oo0pO~P'vO{0qO~Ot0rO~P!1iO&]&Z&j&h&i&g&f&d&e&c&b&`&a&_&^&[%u~",
  goto: "!>['QPPPPPP'RP'Z*u+^+v,a,{-hP.UP'Z.t.t'ZPPP'Z2`PPPPPP2`5VPP5VP7j7s=}PP>Q>r>uPP'Z'ZPP?UPP'Z'ZPP'Z'Z'Z'Z'Z?Y@R'ZP@UP@[DeHTHXPH[HfHj'ZPPPHmHy'RP'R'RP'RP'RP'RP'RP'R'R'RP'RPP'RPP'RP'RPIPI]IePIlIrPIlPIlIlPPPIlPLWPLaLkLqLWPIlLzPIlPMRMXPM]MqN`NyM]M]! P! ^M]M]M]M]! r! x! {!!Q!!T!!_!!e!!q!#T!#Z!#e!#k!$X!$_!$e!$o!$u!${!%_!%i!%o!%u!&P!&V!&]!&c!&i!&o!&y!'P!'Z!'a!'j!'p!(P!(X!(c!(jPPPPPPPPPPP!(p!(s!(y!)S!)^!)iPPPPPPPPPPPP!.]!/q!3v!7ZPP!7c!7r!7{!8t!8k!8}!9T!9W!9Z!9^!9f!:UPPPPPPPPPPPPPPPPP!:X!:]!:cP!:w!:{!;X!;b!;n!<U!<X!<[!<b!<h!<t!<wP!=P!=Y!>U!>X]eOn#g$j)x,V(R`OTYZ[adnoprtxy}!P!Q!R!U!X!c!d!e!f!g!h!i!k!o!p!q!s!t!z#O#S#T#[#d#g#x#y#{#}$Q$e$g$h$j$l$r%O%T%[%_%a%d%h%m%o%x%}&P&[&`&i&k&l&v&y&}'Q'S'Y'^'o'p's'u'v'z(P(R(V(Z(`(a(g(j(s(u(})Q)a)h)j)n)o)s)x*O*T*_*i*l*m*p*v*w*y*{+O+P+S+V+Z+[+_+f+h+i+p+},O,V,`,a,d,n,o,p,r,s,v,x,z,|-O-Q-R-V-l-n-u-x-{.n.o/_/c/{0k0l0m0n0p0q0r0s0t0v0z{!cQ#c#p$R$d$q%f%k%q%r&a'P'j(t)P)m*t*}+|,}0o}!dQ#c#p$R$d$q$v%f%k%q%r&a'P'j(t)P)m*t*}+|,}0o!P!eQ#c#p$R$d$q$v$w%f%k%q%r&a'P'j(t)P)m*t*}+|,}0o!R!fQ#c#p$R$d$q$v$w$x%f%k%q%r&a'P'j(t)P)m*t*}+|,}0o!T!gQ#c#p$R$d$q$v$w$x$y%f%k%q%r&a'P'j(t)P)m*t*}+|,}0o!V!hQ#c#p$R$d$q$v$w$x$y$z%f%k%q%r&a'P'j(t)P)m*t*}+|,}0o!Z!hQ!n#c#p$R$d$q$v$w$x$y$z${%f%k%q%r&a'P'j(t)P)m*t*}+|,}0o(RTOTYZ[adnoprtxy}!P!Q!R!U!X!c!d!e!f!g!h!i!k!o!p!q!s!t!z#O#S#T#[#d#g#x#y#{#}$Q$e$g$h$j$l$r%O%T%[%_%a%d%h%m%o%x%}&P&[&`&i&k&l&v&y&}'Q'S'Y'^'o'p's'u'v'z(P(R(V(Z(`(a(g(j(s(u(})Q)a)h)j)n)o)s)x*O*T*_*i*l*m*p*v*w*y*{+O+P+S+V+Z+[+_+f+h+i+p+},O,V,`,a,d,n,o,p,r,s,v,x,z,|-O-Q-R-V-l-n-u-x-{.n.o/_/c/{0k0l0m0n0p0q0r0s0t0v0z&iVOYZ[dnprxy}!P!Q!U!i!k!o!p!q!s!t#[#d#g#y#{#}$Q$h$j$l%O%T%[%_%a%h%m%o%x%}&[&`&k&l&v&y'Q'S'Y'^'o'p's'u'v'z(R(Z(a(g(j(s(u(})a)h)j)s)x*O*T*_*i*l*m*p*v*w*y*{+O+P+S+Z+[+_+f+i+p,V,`,a,d,n,o,p,r,s,v,x,z,|-O-Q-R-V-l-n-u-x-{.n.o/_/c/{0k0l0m0n0p0q0r0s0v0z%sXOYZ[dnrxy}!P!Q!U!i!k#[#d#g#y#{#}$Q$h$j$l%O%T%_%a%h%m%o%x%}&[&`&k&l&v&y'Q'S'Y'^'o'p's'u'v'z(R(Z(a(g(j(s(u(})a)h)j)s)x*O*T*_*i*l*m*p*v*y*{+O+P+S+Z+[+_+f+i+p,V,`,a,d,n,o,p,r,s,v,z,|-O-Q-R-V-l-n-u-x.n.o/_/c0q0r0sQ#vqQ/d.sR0w0y'x`OTYZ[adnoprtxy}!P!Q!R!U!X!c!d!e!f!g!h!k!o!p!q!s!t!z#O#S#T#[#d#g#x#y#{#}$Q$e$g$h$j$l$r%O%T%[%_%a%d%h%m%o%x%}&P&[&`&i&k&l&v&y&}'Q'S'Y'^'o's'u'v'z(P(R(V(Z(`(a(g(j(s(u(})Q)a)h)j)n)o)s)x*O*T*_*l*m*p*v*w*y*{+O+P+S+V+Z+[+_+f+h+i+p+},O,V,`,a,d,o,p,r,s,v,x,z,|-O-Q-R-V-l-n-u-x-{.n.o/_/c/{0k0l0m0n0p0q0r0s0t0v0zh#jhz{$W$Z&m&r)V)[+k+l-YW#rq&^.s0yQ$]|Q$a!OQ$o!VQ$p!WW$}!i'p*i,nS&]#s#tQ'U$iQ(v&VQ)X&oU)]&t)^+oW)d&x+r-[.TQ*V'`W*W'b,g-p.]Q+q)cS,f*X*YQ-X+jQ-g,ZQ-k,_Q.Z-il.`-t.f.g.i/S/U/Z/r/w/|0R0^0c0fQ/[.hQ/i.|Q/t/WU0X/}0[0dX0_0S0`0g0hR&[#r!_!wYZ!P!Q!k%T%a%h's'u'v(R(Z)j*l*m*p*v*y*{,o,p,r,s,v-u-x.n.o/cR%_!vQ!{YQ%y#[Q&e#}Q&h$QR-S+_T.r-{/{!Y!jQ!n#c#p$R$d$q$v$w$x$y$z${%f%k%q%r&a'P'j(t)P)m*t*}+|,}0oQ&Y#kQ'f$pR*c'gR'o$}Q%W!mR/g.z(Q_OTYZ[adnoprtxy}!P!Q!R!U!X!c!d!e!f!g!h!i!k!o!p!q!s!t!z#O#S#T#[#d#g#x#y#{#}$Q$e$g$h$j$l$r%O%T%[%_%a%d%h%m%o%x%}&P&[&`&i&k&l&v&y&}'Q'S'Y'^'o'p's'u'v'z(P(R(V(Z(`(a(g(j(s(u(})Q)a)h)j)n)o)s)x*O*T*_*i*l*m*p*v*w*y*{+O+P+S+V+Z+[+_+f+h+i+p+},O,V,`,a,d,n,o,p,r,s,v,x,z,|-O-Q-R-V-l-n-u-x-{.n.o/_/c/{0k0l0m0n0p0q0r0s0t0v0zS#a_#b!P.d-t.f.g.h.i.|/S/U/Z/r/w/|/}0R0S0[0^0`0c0d0f0g0h(Q_OTYZ[adnoprtxy}!P!Q!R!U!X!c!d!e!f!g!h!i!k!o!p!q!s!t!z#O#S#T#[#d#g#x#y#{#}$Q$e$g$h$j$l$r%O%T%[%_%a%d%h%m%o%x%}&P&[&`&i&k&l&v&y&}'Q'S'Y'^'o'p's'u'v'z(P(R(V(Z(`(a(g(j(s(u(})Q)a)h)j)n)o)s)x*O*T*_*i*l*m*p*v*w*y*{+O+P+S+V+Z+[+_+f+h+i+p+},O,V,`,a,d,n,o,p,r,s,v,x,z,|-O-Q-R-V-l-n-u-x-{.n.o/_/c/{0k0l0m0n0p0q0r0s0t0v0zT#a_#bT#^^#_R(r%ya(o%y(q(r+e-S.R.S.wT+a(n+bR.S-SQ$PsQ+q)dQ,e*WR-m,fX#}s$O$P&gQ&z$aQ'd$oQ'g$pR)w'UQ)e&xV-Z+r-[.TZgOn$j)x,VXkOn)x,VQ$k!TQ&{$bQ&|$cQ'a$nQ'e$pQ)u'TQ)|'YQ*P'ZQ*Q'[Q*`'cS*b'f'gQ+x)jQ+z)kQ+{)lQ,P)rS,S)v*aQ,W)zQ,X){S,Y)}*OQ,^*RQ,k*cQ-^+wQ-_+yQ-a,QQ-b,RS-c,T,UQ-h,[Q-j,]Q.U-`Q.W-dQ.X-fQ.Y-gQ.x.VQ.y.ZQ/`.lR/z/aWkOn)x,VR#mjQ'c$oS)v'U'dR,U)wQ,d*WR-n,eQ*a'cQ,T)vR-d,UZiOjn)x,VQ'i$qR*e'jT-r,l-su.k-t.f.g.i.|/S/U/Z/r/w/|/}0R0[0^0c0d0ft.k-t.f.g.i.|/S/U/Z/r/w/|/}0R0[0^0c0d0fQ/[.hX0_0S0`0g0h!P.c-t.f.g.h.i.|/S/U/Z/r/w/|/}0R0S0[0^0`0c0d0f0g0hQ/P.bR/n/Qg/S.e/T/j/q/v0U0W0Y0e0i0ju.j-t.f.g.i.|/S/U/Z/r/w/|/}0R0[0^0c0d0fX.}.`.j/i0XR/k.|V0Z/}0[0dR/a.lQnOS#on,VR,V)xQ&_#uR({&_S%n#R#wS(b%n(eT(e%q&aQ%b!yQ%i!}W(S%b%i(X(]Q(X%fR(]%kQ&j$RR)R&jQ(h%rQ+Q(cT+W(h+QQ'q%PR*j'qS't%S%TY*n't*o,t-y.pU*o'u'v'wU,t*p*q*rS-y,u,vR.p-zQ#Y]R%u#YQ#_^R%z#_Q(k%wS+](k+^R+^(lQ+b(nR-T+bQ#b_R%|#bQ#ebQ&O#cW&R#e&O)O+gQ)O&dR+g0oQ$OsS&f$O&gR&g$PQ&w$_R)b&wQ&W#jR(w&WQ&n$VS)W&n+mR+m)XQ$Z{R&q$ZQ&u$]R)_&uQ+s)eR-]+sQ#hfR&T#hQ)i&{R+v)iQ'O$dS)p'O)qR)q'PQ'X$kR)y'XQ'_$mS*U'_,bR,b*VQ,h*[R-q,hWjOn)x,VR#ljQ-s,lR.^-sd/T.e/j/q/v0U0W0Y0e0i0jR/p/TU.{.`/i0XR/h.{Q0T/vS0a0T0bR0b0US0O/j/kR0]0OQ/V.eR/s/VR!ZPXmOn)x,VWlOn)x,VR'V$jYfOn$j)x,VR&S#g[sOn#g$j)x,VR&e#}&hQOYZ[dnprxy}!P!Q!U!i!k!o!p!q!s!t#[#d#g#y#{#}$Q$h$j$l%O%T%[%_%a%h%m%o%x%}&[&`&k&l&v&y'Q'S'Y'^'o'p's'u'v'z(R(Z(a(g(j(s(u(})a)h)j)s)x*O*T*_*i*l*m*p*v*w*y*{+O+P+S+Z+[+_+f+i+p,V,`,a,d,n,o,p,r,s,v,x,z,|-O-Q-R-V-l-n-u-x-{.n.o/_/c/{0k0l0m0n0p0q0r0s0v0zQ!nTQ#caQ#poU$Rt%d(VS$d!R$gQ$q!XQ$v!cQ$w!dQ$x!eQ$y!fQ$z!gQ${!hQ%f!zQ%k#OQ%q#SQ%r#TQ&a#xQ'P$eQ'j$rQ(t&PU)P&i)Q+hW)m&})o+},OQ*t(PQ*}(`Q+|)nQ,}+VR0o0tQ!yYQ!}ZQ$b!PQ$c!QQ%S!kQ'w%T^(O%a%h(R(Z*v*y*{^*k's*m,r,s-x.o/cQ*q'uQ*r'vQ+y)jQ,q*lQ,u*pQ-v,oQ-w,pQ-z,vQ.m-uR/b.n[bOn#g$j)x,V!^!vYZ!P!Q!k%T%a%h's'u'v(R(Z)j*l*m*p*v*y*{,o,p,r,s,v-u-x.n.o/cQ#R[Q#fdS#wrxQ$UyW$_}$Q'Q)sW$m!U$h$l'SW$|!i'p*i,nS%w#[+_`&Q#d%}(s(u(}+f-V0sQ&b#yQ&c#{Q&d#}Q'm%OQ'}%_W(_%m(a+O+SQ(c%oQ(l%xQ(y&[S(|&`0qQ)S&kQ)T&lU)`&v)a+pQ)g&yQ)}'YY*S'^*T,`,a-lQ*g'oS*s'z0rW+U(g+P,z-OW+Y(j+[-Q-RQ+u)hQ,[*OQ,j*_Q-P+ZQ-W+iQ-m,dQ.O,|Q.[-nR/y/_hUOn#d#g$j%}&`'z(s(u)x,V%Y!uYZ[drxy}!P!Q!U!i!k#[#y#{#}$Q$h$l%O%T%_%a%h%m%o%x&[&k&l&v&y'Q'S'Y'^'o'p's'u'v(R(Z(a(g(j(})a)h)j)s*O*T*_*i*l*m*p*v*y*{+O+P+S+Z+[+_+f+i+p,`,a,d,n,o,p,r,s,v,z,|-O-Q-R-V-l-n-u-x.n.o/_/c0q0r0sQ#qpW%X!o!s0l0vQ%Y!pQ%Z!qQ%]!tQ%g0kS'y%[0pQ'{0mQ'|0nQ,w*wQ-},xS.q-{/{R0x0zU#uq.s0yR(z&^[cOn#g$j)x,VZ!xY#[#}$Q+_Q#W[Q#zrR$TxQ%c!yQ%j!}Q%p#RQ'm$|Q(Y%fQ(^%kQ(f%qQ(i%rQ+R(cQ,m*gQ-|,wQ.u-}R/e.tQ$StQ(U%dR*x(VQ.t-{R0V/{R#QZR#V[R%R!iQ%P!iV*h'p*i,n!Z!lQ!n#c#p$R$d$q$v$w$x$y$z${%f%k%q%r&a'P'j(t)P)m*t*}+|,}0oR%U!kT#]^#_Q%y#[R-S+_Q(p%yS+d(q(rQ-U+eQ.Q-SS.v.R.SR/f.wT+`(n+bQ$`}Q&h$QQ)r'QR,Q)sQ$XzQ)Z&rR+n)[Q$XzQ&p$WQ)Z&rR+n)[Q#khW$Vz$W&r)[Q$[{Q&s$ZZ)U&m)V+k+l-YR$^|R)f&xXlOn)x,VQ$f!RR'R$gQ$n!UQ'T$hQ']$lR)t'SR*^'bQ*['bV-o,g-p.]Q.l-tQ/X.fR/Y.gU.e-t.f.gQ/^.iQ/j.|Q/o/SU/q/U/r0RQ/v/ZQ0U/wQ0W/|U0Y/}0[0dQ0e0^Q0i0cR0j0fR/].hR/l.|",
  nodeNames: "⚠ print Escape { Comment Script AssignStatement * BinaryExpression BitOp BitOp BitOp BitOp ArithOp ArithOp @ ArithOp ** UnaryExpression ArithOp BitOp AwaitExpression await ) ( ParenthesizedExpression BinaryExpression or and CompareOp in not is UnaryExpression ConditionalExpression if else LambdaExpression lambda ParamList VariableName AssignOp , : NamedExpression AssignOp YieldExpression yield from TupleExpression ComprehensionExpression async for LambdaExpression ] [ ArrayExpression ArrayComprehensionExpression } { DictionaryExpression DictionaryComprehensionExpression SetExpression SetComprehensionExpression CallExpression ArgList AssignOp MemberExpression . PropertyName Number String FormatString FormatReplacement FormatSelfDoc FormatConversion FormatSpec FormatReplacement FormatSelfDoc ContinuedString Ellipsis None Boolean TypeDef AssignOp UpdateStatement UpdateOp ExpressionStatement DeleteStatement del PassStatement pass BreakStatement break ContinueStatement continue ReturnStatement return YieldStatement PrintStatement RaiseStatement raise ImportStatement import as ScopeStatement global nonlocal AssertStatement assert TypeDefinition type TypeParamList TypeParam StatementGroup ; IfStatement Body elif WhileStatement while ForStatement TryStatement try except finally WithStatement with FunctionDefinition def ParamList AssignOp TypeDef ClassDefinition class DecoratedStatement Decorator At MatchStatement match MatchBody MatchClause case CapturePattern LiteralPattern ArithOp ArithOp AsPattern OrPattern LogicOp AttributePattern SequencePattern MappingPattern StarPattern ClassPattern PatternArgList KeywordPattern KeywordPattern Guard",
  maxTerm: 277,
  context: _g,
  nodeProps: [
    ["isolate", -5, 4, 71, 72, 73, 77, ""],
    ["group", -15, 6, 85, 87, 88, 90, 92, 94, 96, 98, 99, 100, 102, 105, 108, 110, "Statement Statement", -22, 8, 18, 21, 25, 40, 49, 50, 56, 57, 60, 61, 62, 63, 64, 67, 70, 71, 72, 79, 80, 81, 82, "Expression", -10, 114, 116, 119, 121, 122, 126, 128, 133, 135, 138, "Statement", -9, 143, 144, 147, 148, 150, 151, 152, 153, 154, "Pattern"],
    ["openedBy", 23, "(", 54, "[", 58, "{"],
    ["closedBy", 24, ")", 55, "]", 59, "}"]
  ],
  propSources: [Hg],
  skippedNodes: [0, 4],
  repeatNodeCount: 34,
  tokenData: "!2|~R!`OX%TXY%oY[%T[]%o]p%Tpq%oqr'ars)Yst*xtu%Tuv,dvw-hwx.Uxy/tyz0[z{0r{|2S|}2p}!O3W!O!P4_!P!Q:Z!Q!R;k!R![>_![!]Do!]!^Es!^!_FZ!_!`Gk!`!aHX!a!b%T!b!cIf!c!dJU!d!eK^!e!hJU!h!i!#f!i!tJU!t!u!,|!u!wJU!w!x!.t!x!}JU!}#O!0S#O#P&o#P#Q!0j#Q#R!1Q#R#SJU#S#T%T#T#UJU#U#VK^#V#YJU#Y#Z!#f#Z#fJU#f#g!,|#g#iJU#i#j!.t#j#oJU#o#p!1n#p#q!1s#q#r!2a#r#s!2f#s$g%T$g;'SJU;'S;=`KW<%lOJU`%YT&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%T`%lP;=`<%l%To%v]&n`%c_OX%TXY%oY[%T[]%o]p%Tpq%oq#O%T#O#P&o#P#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%To&tX&n`OY%TYZ%oZ]%T]^%o^#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tc'f[&n`O!_%T!_!`([!`#T%T#T#U(r#U#f%T#f#g(r#g#h(r#h#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tc(cTmR&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tc(yT!mR&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk)aV&n`&[ZOr%Trs)vs#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk){V&n`Or%Trs*bs#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk*iT&n`&^ZO#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%To+PZS_&n`OY*xYZ%TZ]*x]^%T^#o*x#o#p+r#p#q*x#q#r+r#r;'S*x;'S;=`,^<%lO*x_+wTS_OY+rZ]+r^;'S+r;'S;=`,W<%lO+r_,ZP;=`<%l+ro,aP;=`<%l*xj,kV%rQ&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tj-XT!xY&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tj-oV%lQ&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk.]V&n`&ZZOw%Twx.rx#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk.wV&n`Ow%Twx/^x#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk/eT&n`&]ZO#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk/{ThZ&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tc0cTgR&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk0yXVZ&n`Oz%Tz{1f{!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk1mVaR&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk2ZV%oZ&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tc2wTzR&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%To3_W%pZ&n`O!_%T!_!`-Q!`!a3w!a#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Td4OT&{S&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk4fX!fQ&n`O!O%T!O!P5R!P!Q%T!Q![6T![#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk5WV&n`O!O%T!O!P5m!P#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk5tT!rZ&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti6[a!hX&n`O!Q%T!Q![6T![!g%T!g!h7a!h!l%T!l!m9s!m#R%T#R#S6T#S#X%T#X#Y7a#Y#^%T#^#_9s#_#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti7fZ&n`O{%T{|8X|}%T}!O8X!O!Q%T!Q![8s![#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti8^V&n`O!Q%T!Q![8s![#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti8z]!hX&n`O!Q%T!Q![8s![!l%T!l!m9s!m#R%T#R#S8s#S#^%T#^#_9s#_#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti9zT!hX&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk:bX%qR&n`O!P%T!P!Q:}!Q!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tj;UV%sQ&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti;ro!hX&n`O!O%T!O!P=s!P!Q%T!Q![>_![!d%T!d!e?q!e!g%T!g!h7a!h!l%T!l!m9s!m!q%T!q!rA]!r!z%T!z!{Bq!{#R%T#R#S>_#S#U%T#U#V?q#V#X%T#X#Y7a#Y#^%T#^#_9s#_#c%T#c#dA]#d#l%T#l#mBq#m#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti=xV&n`O!Q%T!Q![6T![#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti>fc!hX&n`O!O%T!O!P=s!P!Q%T!Q![>_![!g%T!g!h7a!h!l%T!l!m9s!m#R%T#R#S>_#S#X%T#X#Y7a#Y#^%T#^#_9s#_#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti?vY&n`O!Q%T!Q!R@f!R!S@f!S#R%T#R#S@f#S#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Ti@mY!hX&n`O!Q%T!Q!R@f!R!S@f!S#R%T#R#S@f#S#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TiAbX&n`O!Q%T!Q!YA}!Y#R%T#R#SA}#S#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TiBUX!hX&n`O!Q%T!Q!YA}!Y#R%T#R#SA}#S#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TiBv]&n`O!Q%T!Q![Co![!c%T!c!iCo!i#R%T#R#SCo#S#T%T#T#ZCo#Z#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TiCv]!hX&n`O!Q%T!Q![Co![!c%T!c!iCo!i#R%T#R#SCo#S#T%T#T#ZCo#Z#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%ToDvV{_&n`O!_%T!_!`E]!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TcEdT%{R&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TkEzT#gZ&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TkFbXmR&n`O!^%T!^!_F}!_!`([!`!a([!a#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TjGUV%mQ&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TkGrV%zZ&n`O!_%T!_!`([!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TkH`WmR&n`O!_%T!_!`([!`!aHx!a#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TjIPV%nQ&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TkIoV_Q#}P&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%ToJ_]&n`&YS%uZO!Q%T!Q![JU![!c%T!c!}JU!}#R%T#R#SJU#S#T%T#T#oJU#p#q%T#r$g%T$g;'SJU;'S;=`KW<%lOJUoKZP;=`<%lJUoKge&n`&YS%uZOr%Trs)Ysw%Twx.Ux!Q%T!Q![JU![!c%T!c!tJU!t!uLx!u!}JU!}#R%T#R#SJU#S#T%T#T#fJU#f#gLx#g#oJU#p#q%T#r$g%T$g;'SJU;'S;=`KW<%lOJUoMRa&n`&YS%uZOr%TrsNWsw%Twx! vx!Q%T!Q![JU![!c%T!c!}JU!}#R%T#R#SJU#S#T%T#T#oJU#p#q%T#r$g%T$g;'SJU;'S;=`KW<%lOJUkN_V&n`&`ZOr%TrsNts#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%TkNyV&n`Or%Trs! `s#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk! gT&n`&bZO#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk! }V&n`&_ZOw%Twx!!dx#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!!iV&n`Ow%Twx!#Ox#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!#VT&n`&aZO#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%To!#oe&n`&YS%uZOr%Trs!%Qsw%Twx!&px!Q%T!Q![JU![!c%T!c!tJU!t!u!(`!u!}JU!}#R%T#R#SJU#S#T%T#T#fJU#f#g!(`#g#oJU#p#q%T#r$g%T$g;'SJU;'S;=`KW<%lOJUk!%XV&n`&dZOr%Trs!%ns#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!%sV&n`Or%Trs!&Ys#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!&aT&n`&fZO#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!&wV&n`&cZOw%Twx!'^x#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!'cV&n`Ow%Twx!'xx#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!(PT&n`&eZO#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%To!(ia&n`&YS%uZOr%Trs!)nsw%Twx!+^x!Q%T!Q![JU![!c%T!c!}JU!}#R%T#R#SJU#S#T%T#T#oJU#p#q%T#r$g%T$g;'SJU;'S;=`KW<%lOJUk!)uV&n`&hZOr%Trs!*[s#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!*aV&n`Or%Trs!*vs#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!*}T&n`&jZO#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!+eV&n`&gZOw%Twx!+zx#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!,PV&n`Ow%Twx!,fx#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tk!,mT&n`&iZO#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%To!-Vi&n`&YS%uZOr%TrsNWsw%Twx! vx!Q%T!Q![JU![!c%T!c!dJU!d!eLx!e!hJU!h!i!(`!i!}JU!}#R%T#R#SJU#S#T%T#T#UJU#U#VLx#V#YJU#Y#Z!(`#Z#oJU#p#q%T#r$g%T$g;'SJU;'S;=`KW<%lOJUo!.}a&n`&YS%uZOr%Trs)Ysw%Twx.Ux!Q%T!Q![JU![!c%T!c!}JU!}#R%T#R#SJU#S#T%T#T#oJU#p#q%T#r$g%T$g;'SJU;'S;=`KW<%lOJUk!0ZT!XZ&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tc!0qT!WR&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%Tj!1XV%kQ&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%T~!1sO!]~k!1zV%jR&n`O!_%T!_!`-Q!`#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%T~!2fO![~i!2mT%tX&n`O#o%T#p#q%T#r;'S%T;'S;=`%i<%lO%T",
  tokenizers: [Fg, Ig, Vg, Ug, 0, 1, 2, 3, 4],
  topRules: { Script: [0, 5] },
  specialized: [{ term: 221, get: (s) => jg[s] || -1 }],
  tokenPrec: 7646
});
function al(s) {
  let e = Object.keys(s).join(""), t = /\w/.test(e);
  return t && (e = e.replace(/\w/g, "")), `[${t ? "\\w" : ""}${e.replace(/[^\w\s]/g, "\\$&")}]`;
}
function Zg(s) {
  let e = /* @__PURE__ */ Object.create(null), t = /* @__PURE__ */ Object.create(null);
  for (let { label: n } of s) {
    e[n[0]] = !0;
    for (let r = 1; r < n.length; r++)
      t[n[r]] = !0;
  }
  let i = al(e) + al(t) + "*$";
  return [new RegExp("^" + i), new RegExp(i)];
}
function Kg(s) {
  let e = s.map((n) => typeof n == "string" ? { label: n } : n), [t, i] = e.every((n) => /^\w+$/.test(n.label)) ? [/\w*$/, /\w+$/] : Zg(e);
  return (n) => {
    let r = n.matchBefore(i);
    return r || n.explicit ? { from: r ? r.from : n.pos, options: e, validFor: t } : null;
  };
}
function Jg(s, e) {
  return (t) => {
    for (let i = ve(t.state).resolveInner(t.pos, -1); i; i = i.parent) {
      if (s.indexOf(i.name) > -1)
        return null;
      if (i.type.isTop)
        break;
    }
    return e(t);
  };
}
const em = /* @__PURE__ */ st.define(), tm = /* @__PURE__ */ A.baseTheme({
  ".cm-tooltip.cm-tooltip-autocomplete": {
    "& > ul": {
      fontFamily: "monospace",
      whiteSpace: "nowrap",
      overflow: "hidden auto",
      maxWidth_fallback: "700px",
      maxWidth: "min(700px, 95vw)",
      minWidth: "250px",
      maxHeight: "10em",
      height: "100%",
      listStyle: "none",
      margin: 0,
      padding: 0,
      "& > li, & > completion-section": {
        padding: "1px 3px",
        lineHeight: 1.2
      },
      "& > li": {
        overflowX: "hidden",
        textOverflow: "ellipsis",
        cursor: "pointer"
      },
      "& > completion-section": {
        display: "list-item",
        borderBottom: "1px solid silver",
        paddingLeft: "0.5em",
        opacity: 0.7
      }
    }
  },
  "&light .cm-tooltip-autocomplete ul li[aria-selected]": {
    background: "#17c",
    color: "white"
  },
  "&light .cm-tooltip-autocomplete-disabled ul li[aria-selected]": {
    background: "#777"
  },
  "&dark .cm-tooltip-autocomplete ul li[aria-selected]": {
    background: "#347",
    color: "white"
  },
  "&dark .cm-tooltip-autocomplete-disabled ul li[aria-selected]": {
    background: "#444"
  },
  ".cm-completionListIncompleteTop:before, .cm-completionListIncompleteBottom:after": {
    content: '"···"',
    opacity: 0.5,
    display: "block",
    textAlign: "center",
    cursor: "pointer"
  },
  ".cm-tooltip.cm-completionInfo": {
    position: "absolute",
    padding: "3px 9px",
    width: "max-content",
    maxWidth: "400px",
    boxSizing: "border-box",
    whiteSpace: "pre-line"
  },
  ".cm-completionInfo.cm-completionInfo-left": { right: "100%" },
  ".cm-completionInfo.cm-completionInfo-right": { left: "100%" },
  ".cm-completionInfo.cm-completionInfo-left-narrow": { right: "30px" },
  ".cm-completionInfo.cm-completionInfo-right-narrow": { left: "30px" },
  "&light .cm-snippetField": { backgroundColor: "#00000022" },
  "&dark .cm-snippetField": { backgroundColor: "#ffffff22" },
  ".cm-snippetFieldPosition": {
    verticalAlign: "text-top",
    width: 0,
    height: "1.15em",
    display: "inline-block",
    margin: "0 -0.7px -.7em",
    borderLeft: "1.4px dotted #888"
  },
  ".cm-completionMatchedText": {
    textDecoration: "underline"
  },
  ".cm-completionDetail": {
    marginLeft: "0.5em",
    fontStyle: "italic"
  },
  ".cm-completionIcon": {
    fontSize: "90%",
    width: ".8em",
    display: "inline-block",
    textAlign: "center",
    paddingRight: ".6em",
    opacity: "0.6",
    boxSizing: "content-box"
  },
  ".cm-completionIcon-function, .cm-completionIcon-method": {
    "&:after": { content: "'ƒ'" }
  },
  ".cm-completionIcon-class": {
    "&:after": { content: "'○'" }
  },
  ".cm-completionIcon-interface": {
    "&:after": { content: "'◌'" }
  },
  ".cm-completionIcon-variable": {
    "&:after": { content: "'𝑥'" }
  },
  ".cm-completionIcon-constant": {
    "&:after": { content: "'𝐶'" }
  },
  ".cm-completionIcon-type": {
    "&:after": { content: "'𝑡'" }
  },
  ".cm-completionIcon-enum": {
    "&:after": { content: "'∪'" }
  },
  ".cm-completionIcon-property": {
    "&:after": { content: "'□'" }
  },
  ".cm-completionIcon-keyword": {
    "&:after": { content: "'🔑︎'" }
    // Disable emoji rendering
  },
  ".cm-completionIcon-namespace": {
    "&:after": { content: "'▢'" }
  },
  ".cm-completionIcon-text": {
    "&:after": { content: "'abc'", fontSize: "50%", verticalAlign: "middle" }
  }
});
class im {
  constructor(e, t, i, n) {
    this.field = e, this.line = t, this.from = i, this.to = n;
  }
}
class Dr {
  constructor(e, t, i) {
    this.field = e, this.from = t, this.to = i;
  }
  map(e) {
    let t = e.mapPos(this.from, -1, ce.TrackDel), i = e.mapPos(this.to, 1, ce.TrackDel);
    return t == null || i == null ? null : new Dr(this.field, t, i);
  }
}
class $r {
  constructor(e, t) {
    this.lines = e, this.fieldPositions = t;
  }
  instantiate(e, t) {
    let i = [], n = [t], r = e.doc.lineAt(t), o = /^\s*/.exec(r.text)[0];
    for (let a of this.lines) {
      if (i.length) {
        let h = o, f = /^\t*/.exec(a)[0].length;
        for (let c = 0; c < f; c++)
          h += e.facet(Ci);
        n.push(t + h.length - f), a = h + a.slice(f);
      }
      i.push(a), t += a.length + 1;
    }
    let l = this.fieldPositions.map((a) => new Dr(a.field, n[a.line] + a.from, n[a.line] + a.to));
    return { text: i, ranges: l };
  }
  static parse(e) {
    let t = [], i = [], n = [], r;
    for (let o of e.split(/\r\n?|\n/)) {
      for (; r = /[#$]\{(?:(\d+)(?::([^{}]*))?|((?:\\[{}]|[^{}])*))\}/.exec(o); ) {
        let l = r[1] ? +r[1] : null, a = r[2] || r[3] || "", h = -1;
        l === 0 && (l = 1e9);
        let f = a.replace(/\\[{}]/g, (c) => c[1]);
        for (let c = 0; c < t.length; c++)
          (l != null ? t[c].seq == l : f && t[c].name == f) && (h = c);
        if (h < 0) {
          let c = 0;
          for (; c < t.length && (l == null || t[c].seq != null && t[c].seq < l); )
            c++;
          t.splice(c, 0, { seq: l, name: f }), h = c;
          for (let u of n)
            u.field >= h && u.field++;
        }
        for (let c of n)
          if (c.line == i.length && c.from > r.index) {
            let u = r[2] ? 3 + (r[1] || "").length : 2;
            c.from -= u, c.to -= u;
          }
        n.push(new im(h, i.length, r.index, r.index + f.length)), o = o.slice(0, r.index) + a + o.slice(r.index + r[0].length);
      }
      o = o.replace(/\\([{}])/g, (l, a, h) => {
        for (let f of n)
          f.line == i.length && f.from > h && (f.from--, f.to--);
        return a;
      }), i.push(o);
    }
    return new $r(i, n);
  }
}
let nm = /* @__PURE__ */ I.widget({ widget: /* @__PURE__ */ new class extends Ti {
  toDOM() {
    let s = document.createElement("span");
    return s.className = "cm-snippetFieldPosition", s;
  }
  ignoreEvent() {
    return !1;
  }
}() }), sm = /* @__PURE__ */ I.mark({ class: "cm-snippetField" });
class Kt {
  constructor(e, t) {
    this.ranges = e, this.active = t, this.deco = I.set(e.map((i) => (i.from == i.to ? nm : sm).range(i.from, i.to)), !0);
  }
  map(e) {
    let t = [];
    for (let i of this.ranges) {
      let n = i.map(e);
      if (!n)
        return null;
      t.push(n);
    }
    return new Kt(t, this.active);
  }
  selectionInsideField(e) {
    return e.ranges.every((t) => this.ranges.some((i) => i.field == this.active && i.from <= t.from && i.to >= t.to));
  }
}
const Mi = /* @__PURE__ */ F.define({
  map(s, e) {
    return s && s.map(e);
  }
}), rm = /* @__PURE__ */ F.define(), wi = /* @__PURE__ */ Ue.define({
  create() {
    return null;
  },
  update(s, e) {
    for (let t of e.effects) {
      if (t.is(Mi))
        return t.value;
      if (t.is(rm) && s)
        return new Kt(s.ranges, t.value);
    }
    return s && e.docChanged && (s = s.map(e.changes)), s && e.selection && !s.selectionInsideField(e.selection) && (s = null), s;
  },
  provide: (s) => A.decorations.from(s, (e) => e ? e.deco : I.none)
});
function Br(s, e) {
  return y.create(s.filter((t) => t.field == e).map((t) => y.range(t.from, t.to)));
}
function om(s) {
  let e = $r.parse(s);
  return (t, i, n, r) => {
    let { text: o, ranges: l } = e.instantiate(t.state, n), { main: a } = t.state.selection, h = {
      changes: { from: n, to: r == a.from ? a.to : r, insert: q.of(o) },
      scrollIntoView: !0,
      annotations: i ? [em.of(i), Z.userEvent.of("input.complete")] : void 0
    };
    if (l.length && (h.selection = Br(l, 0)), l.some((f) => f.field > 0)) {
      let f = new Kt(l, 0), c = h.effects = [Mi.of(f)];
      t.state.field(wi, !1) === void 0 && c.push(F.appendConfig.of([wi, cm, um, tm]));
    }
    t.dispatch(t.state.update(h));
  };
}
function Dh(s) {
  return ({ state: e, dispatch: t }) => {
    let i = e.field(wi, !1);
    if (!i || s < 0 && i.active == 0)
      return !1;
    let n = i.active + s, r = s > 0 && !i.ranges.some((o) => o.field == n + s);
    return t(e.update({
      selection: Br(i.ranges, n),
      effects: Mi.of(r ? null : new Kt(i.ranges, n)),
      scrollIntoView: !0
    })), !0;
  };
}
const lm = ({ state: s, dispatch: e }) => s.field(wi, !1) ? (e(s.update({ effects: Mi.of(null) })), !0) : !1, am = /* @__PURE__ */ Dh(1), hm = /* @__PURE__ */ Dh(-1), fm = [
  { key: "Tab", run: am, shift: hm },
  { key: "Escape", run: lm }
], hl = /* @__PURE__ */ Q.define({
  combine(s) {
    return s.length ? s[0] : fm;
  }
}), cm = /* @__PURE__ */ vi.highest(/* @__PURE__ */ br.compute([hl], (s) => s.facet(hl)));
function He(s, e) {
  return { ...e, apply: om(s) };
}
const um = /* @__PURE__ */ A.domEventHandlers({
  mousedown(s, e) {
    let t = e.state.field(wi, !1), i;
    if (!t || (i = e.posAtCoords({ x: s.clientX, y: s.clientY })) == null)
      return !1;
    let n = t.ranges.find((r) => r.from <= i && r.to >= i);
    return !n || n.field == t.active ? !1 : (e.dispatch({
      selection: Br(t.ranges, n.field),
      effects: Mi.of(t.ranges.some((r) => r.field > n.field) ? new Kt(t.ranges, n.field) : null),
      scrollIntoView: !0
    }), !0);
  }
}), $h = /* @__PURE__ */ new class extends ut {
}();
$h.startSide = 1;
$h.endSide = -1;
const fl = /* @__PURE__ */ new Au(), Bh = /* @__PURE__ */ new Set([
  "Script",
  "Body",
  "FunctionDefinition",
  "ClassDefinition",
  "LambdaExpression",
  "ForStatement",
  "MatchClause"
]);
function ji(s) {
  return (e, t, i) => {
    if (i)
      return !1;
    let n = e.node.getChild("VariableName");
    return n && t(n, s), !0;
  };
}
const dm = {
  FunctionDefinition: /* @__PURE__ */ ji("function"),
  ClassDefinition: /* @__PURE__ */ ji("class"),
  ForStatement(s, e, t) {
    if (t) {
      for (let i = s.node.firstChild; i; i = i.nextSibling)
        if (i.name == "VariableName")
          e(i, "variable");
        else if (i.name == "in")
          break;
    }
  },
  ImportStatement(s, e) {
    var t, i;
    let { node: n } = s, r = ((t = n.firstChild) === null || t === void 0 ? void 0 : t.name) == "from";
    for (let o = n.getChild("import"); o; o = o.nextSibling)
      o.name == "VariableName" && ((i = o.nextSibling) === null || i === void 0 ? void 0 : i.name) != "as" && e(o, r ? "variable" : "namespace");
  },
  AssignStatement(s, e) {
    for (let t = s.node.firstChild; t; t = t.nextSibling)
      if (t.name == "VariableName")
        e(t, "variable");
      else if (t.name == ":" || t.name == "AssignOp")
        break;
  },
  ParamList(s, e) {
    for (let t = null, i = s.node.firstChild; i; i = i.nextSibling)
      i.name == "VariableName" && (!t || !/\*|AssignOp/.test(t.name)) && e(i, "variable"), t = i;
  },
  CapturePattern: /* @__PURE__ */ ji("variable"),
  AsPattern: /* @__PURE__ */ ji("variable"),
  __proto__: null
};
function Wh(s, e) {
  let t = fl.get(e);
  if (t)
    return t;
  let i = [], n = !0;
  function r(o, l) {
    let a = s.sliceString(o.from, o.to);
    i.push({ label: a, type: l });
  }
  return e.cursor(G.IncludeAnonymous).iterate((o) => {
    if (o.name) {
      let l = dm[o.name];
      if (l && l(o, r, n) || !n && Bh.has(o.name))
        return !1;
      n = !1;
    } else if (o.to - o.from > 8192) {
      for (let l of Wh(s, o.node))
        i.push(l);
      return !1;
    }
  }), fl.set(e, i), i;
}
const cl = /^[\w\xa1-\uffff][\w\d\xa1-\uffff]*$/, qh = ["String", "FormatString", "Comment", "PropertyName"];
function pm(s) {
  let e = ve(s.state).resolveInner(s.pos, -1);
  if (qh.indexOf(e.name) > -1)
    return null;
  let t = e.name == "VariableName" || e.to - e.from < 20 && cl.test(s.state.sliceDoc(e.from, e.to));
  if (!t && !s.explicit)
    return null;
  let i = [];
  for (let n = e; n; n = n.parent)
    Bh.has(n.name) && (i = i.concat(Wh(s.state.doc, n)));
  return {
    options: i,
    from: t ? e.from : s.pos,
    validFor: cl
  };
}
const gm = /* @__PURE__ */ [
  "__annotations__",
  "__builtins__",
  "__debug__",
  "__doc__",
  "__import__",
  "__name__",
  "__loader__",
  "__package__",
  "__spec__",
  "False",
  "None",
  "True"
].map((s) => ({ label: s, type: "constant" })).concat(/* @__PURE__ */ [
  "ArithmeticError",
  "AssertionError",
  "AttributeError",
  "BaseException",
  "BlockingIOError",
  "BrokenPipeError",
  "BufferError",
  "BytesWarning",
  "ChildProcessError",
  "ConnectionAbortedError",
  "ConnectionError",
  "ConnectionRefusedError",
  "ConnectionResetError",
  "DeprecationWarning",
  "EOFError",
  "Ellipsis",
  "EncodingWarning",
  "EnvironmentError",
  "Exception",
  "FileExistsError",
  "FileNotFoundError",
  "FloatingPointError",
  "FutureWarning",
  "GeneratorExit",
  "IOError",
  "ImportError",
  "ImportWarning",
  "IndentationError",
  "IndexError",
  "InterruptedError",
  "IsADirectoryError",
  "KeyError",
  "KeyboardInterrupt",
  "LookupError",
  "MemoryError",
  "ModuleNotFoundError",
  "NameError",
  "NotADirectoryError",
  "NotImplemented",
  "NotImplementedError",
  "OSError",
  "OverflowError",
  "PendingDeprecationWarning",
  "PermissionError",
  "ProcessLookupError",
  "RecursionError",
  "ReferenceError",
  "ResourceWarning",
  "RuntimeError",
  "RuntimeWarning",
  "StopAsyncIteration",
  "StopIteration",
  "SyntaxError",
  "SyntaxWarning",
  "SystemError",
  "SystemExit",
  "TabError",
  "TimeoutError",
  "TypeError",
  "UnboundLocalError",
  "UnicodeDecodeError",
  "UnicodeEncodeError",
  "UnicodeError",
  "UnicodeTranslateError",
  "UnicodeWarning",
  "UserWarning",
  "ValueError",
  "Warning",
  "ZeroDivisionError"
].map((s) => ({ label: s, type: "type" }))).concat(/* @__PURE__ */ [
  "bool",
  "bytearray",
  "bytes",
  "classmethod",
  "complex",
  "float",
  "frozenset",
  "int",
  "list",
  "map",
  "memoryview",
  "object",
  "range",
  "set",
  "staticmethod",
  "str",
  "super",
  "tuple",
  "type"
].map((s) => ({ label: s, type: "class" }))).concat(/* @__PURE__ */ [
  "abs",
  "aiter",
  "all",
  "anext",
  "any",
  "ascii",
  "bin",
  "breakpoint",
  "callable",
  "chr",
  "compile",
  "delattr",
  "dict",
  "dir",
  "divmod",
  "enumerate",
  "eval",
  "exec",
  "exit",
  "filter",
  "format",
  "getattr",
  "globals",
  "hasattr",
  "hash",
  "help",
  "hex",
  "id",
  "input",
  "isinstance",
  "issubclass",
  "iter",
  "len",
  "license",
  "locals",
  "max",
  "min",
  "next",
  "oct",
  "open",
  "ord",
  "pow",
  "print",
  "property",
  "quit",
  "repr",
  "reversed",
  "round",
  "setattr",
  "slice",
  "sorted",
  "sum",
  "vars",
  "zip"
].map((s) => ({ label: s, type: "function" }))), mm = [
  /* @__PURE__ */ He("def ${name}(${params}):\n	${}", {
    label: "def",
    detail: "function",
    type: "keyword"
  }),
  /* @__PURE__ */ He("for ${name} in ${collection}:\n	${}", {
    label: "for",
    detail: "loop",
    type: "keyword"
  }),
  /* @__PURE__ */ He("while ${}:\n	${}", {
    label: "while",
    detail: "loop",
    type: "keyword"
  }),
  /* @__PURE__ */ He("try:\n	${}\nexcept ${error}:\n	${}", {
    label: "try",
    detail: "/ except block",
    type: "keyword"
  }),
  /* @__PURE__ */ He(`if \${}:
	
`, {
    label: "if",
    detail: "block",
    type: "keyword"
  }),
  /* @__PURE__ */ He("if ${}:\n	${}\nelse:\n	${}", {
    label: "if",
    detail: "/ else block",
    type: "keyword"
  }),
  /* @__PURE__ */ He("class ${name}:\n	def __init__(self, ${params}):\n			${}", {
    label: "class",
    detail: "definition",
    type: "keyword"
  }),
  /* @__PURE__ */ He("import ${module}", {
    label: "import",
    detail: "statement",
    type: "keyword"
  }),
  /* @__PURE__ */ He("from ${module} import ${names}", {
    label: "from",
    detail: "import",
    type: "keyword"
  })
], Om = /* @__PURE__ */ Jg(qh, /* @__PURE__ */ Kg(/* @__PURE__ */ gm.concat(mm)));
function ds(s) {
  let { node: e, pos: t } = s, i = s.lineIndent(t, -1), n = null;
  for (; ; ) {
    let r = e.childBefore(t);
    if (r)
      if (r.name == "Comment")
        t = r.from;
      else if (r.name == "Body" || r.name == "MatchBody")
        s.baseIndentFor(r) + s.unit <= i && (n = r), e = r;
      else if (r.name == "MatchClause")
        e = r;
      else if (r.type.is("Statement"))
        e = r;
      else
        break;
    else break;
  }
  return n;
}
function ps(s, e) {
  let t = s.baseIndentFor(e), i = s.lineAt(s.pos, -1), n = i.from + i.text.length;
  return /^\s*($|#)/.test(i.text) && s.node.to < n + 100 && !/\S/.test(s.state.sliceDoc(n, s.node.to)) && s.lineIndent(s.pos, -1) <= t || /^\s*(else:|elif |except |finally:|case\s+[^=:]+:)/.test(s.textAfter) && s.lineIndent(s.pos, -1) > t ? null : t + s.unit;
}
const gs = /* @__PURE__ */ Sn.define({
  name: "python",
  parser: /* @__PURE__ */ Yg.configure({
    props: [
      /* @__PURE__ */ Ia.add({
        Body: (s) => {
          var e;
          let t = /^\s*(#|$)/.test(s.textAfter) && ds(s) || s.node;
          return (e = ps(s, t)) !== null && e !== void 0 ? e : s.continue();
        },
        MatchBody: (s) => {
          var e;
          let t = ds(s);
          return (e = ps(s, t || s.node)) !== null && e !== void 0 ? e : s.continue();
        },
        IfStatement: (s) => /^\s*(else:|elif )/.test(s.textAfter) ? s.baseIndent : s.continue(),
        "ForStatement WhileStatement": (s) => /^\s*else:/.test(s.textAfter) ? s.baseIndent : s.continue(),
        TryStatement: (s) => /^\s*(except[ :]|finally:|else:)/.test(s.textAfter) ? s.baseIndent : s.continue(),
        MatchStatement: (s) => /^\s*case /.test(s.textAfter) ? s.baseIndent + s.unit : s.continue(),
        "TupleExpression ComprehensionExpression ParamList ArgList ParenthesizedExpression": /* @__PURE__ */ rs({ closing: ")" }),
        "DictionaryExpression DictionaryComprehensionExpression SetExpression SetComprehensionExpression": /* @__PURE__ */ rs({ closing: "}" }),
        "ArrayExpression ArrayComprehensionExpression": /* @__PURE__ */ rs({ closing: "]" }),
        MemberExpression: (s) => s.baseIndent + s.unit,
        "String FormatString": () => null,
        Script: (s) => {
          var e;
          let t = ds(s);
          return (e = t && ps(s, t)) !== null && e !== void 0 ? e : s.continue();
        }
      }),
      /* @__PURE__ */ Ku.add({
        "ArrayExpression DictionaryExpression SetExpression TupleExpression": Ju,
        Body: (s, e) => ({ from: s.from + 1, to: s.to - (s.to == e.doc.length ? 0 : 1) }),
        "String FormatString": (s, e) => ({ from: e.doc.lineAt(s.from).to, to: s.to })
      })
    ]
  }),
  languageData: {
    closeBrackets: {
      brackets: ["(", "[", "{", "'", '"', "'''", '"""'],
      stringPrefixes: [
        "f",
        "fr",
        "rf",
        "r",
        "u",
        "b",
        "br",
        "rb",
        "F",
        "FR",
        "RF",
        "R",
        "U",
        "B",
        "BR",
        "RB"
      ]
    },
    commentTokens: { line: "#" },
    // Indent logic logic are triggered upon below input patterns
    indentOnInput: /^\s*([\}\]\)]|else:|elif |except |finally:|case\s+[^:]*:?)$/
  }
});
function ym() {
  return new Nu(gs, [
    gs.data.of({ autocomplete: pm }),
    gs.data.of({ autocomplete: Om })
  ]);
}
const zh = F.define(), Sm = Ue.define({
  create: () => I.none,
  update(s, e) {
    s = s.map(e.changes);
    for (const t of e.effects) {
      if (!t.is(zh)) continue;
      const i = new wt(), n = /* @__PURE__ */ new Map();
      for (const { line: r, text: o } of t.value) r >= 1 && r <= e.state.doc.lines && n.set(r, [...n.get(r) ?? [], o]);
      for (const [r, o] of [...n].sort((l, a) => l[0] - a[0]))
        i.add(e.state.doc.line(r).from, e.state.doc.line(r).from, I.line({ class: "cm-error-line", attributes: { title: o.join(`
`) } }));
      s = i.finish();
    }
    return s;
  },
  provide: (s) => A.decorations.from(s)
}), xm = Bn.define([
  { tag: [S.keyword, S.controlKeyword, S.operatorKeyword, S.definitionKeyword, S.moduleKeyword], color: "var(--yaac-code-kw)", fontWeight: "600" },
  { tag: [S.string, S.special(S.string)], color: "var(--yaac-code-str)" },
  { tag: [S.number, S.bool, S.null], color: "var(--yaac-code-num)" },
  { tag: S.comment, color: "var(--yaac-code-com)", fontStyle: "italic" },
  { tag: [S.function(S.variableName), S.function(S.definition(S.variableName)), S.definition(S.className)], color: "var(--yaac-code-fn)" }
]), bm = A.theme({
  "&": { backgroundColor: "var(--yaac-surface-2)", color: "var(--yaac-text)", fontSize: "13px", borderRadius: "8px", border: "1px solid var(--yaac-border)" },
  "&.cm-focused": { outline: "2px solid var(--yaac-accent)" },
  ".cm-content": { fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace", caretColor: "var(--yaac-text)" },
  ".cm-scroller": { minHeight: "160px", maxHeight: "50vh", overflow: "auto" },
  ".cm-gutters": { backgroundColor: "var(--yaac-surface)", color: "var(--yaac-muted)", border: "none", borderRadius: "8px 0 0 8px" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--yaac-accent) 8%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--yaac-text)" },
  ".cm-error-line": { backgroundColor: "var(--yaac-code-err)" },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--yaac-accent) 25%, transparent)", outline: "none" },
  ".cm-nonmatchingBracket": { backgroundColor: "var(--yaac-code-err)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "color-mix(in srgb, var(--yaac-accent) 30%, transparent) !important" },
  ".cm-cursor": { borderLeftColor: "var(--yaac-text)" }
});
function vm(s, e, t) {
  const i = new A({
    parent: s,
    root: s.getRootNode(),
    state: z.create({
      doc: e,
      extensions: [
        yu(),
        bu(),
        lu(),
        iu(),
        Qd(),
        Zu(),
        fd(),
        Ci.of("    "),
        z.tabSize.of(4),
        ym(),
        td(xm),
        br.of([Cp, ...Ap, ...Bd]),
        Sm,
        bm,
        A.updateListener.of((n) => {
          n.docChanged && t(n.state.doc.toString());
        })
      ]
    })
  });
  return {
    value: () => i.state.doc.toString(),
    setValue: (n) => {
      const r = i.state.doc.toString();
      if (r === n) return;
      let o = 0;
      for (; o < r.length && o < n.length && r[o] === n[o]; ) o++;
      let l = 0;
      for (; l < r.length - o && l < n.length - o && r[r.length - 1 - l] === n[n.length - 1 - l]; ) l++;
      i.dispatch({ changes: { from: o, to: r.length - l, insert: n.slice(o, n.length - l) } });
    },
    setErrors: (n) => i.dispatch({ effects: zh.of(n) }),
    goto: (n) => {
      const r = Math.min(Math.max(1, n), i.state.doc.lines), o = i.state.doc.line(r).from;
      i.dispatch({ selection: { anchor: o }, scrollIntoView: !0 }), i.focus();
    },
    destroy: () => i.destroy()
  };
}
export {
  vm as createCodeEditor
};
