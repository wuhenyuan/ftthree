Muxer = class {
  constructor(a) {
    if (
      (vt(this, EE),
      vt(this, AE),
      vt(this, xP),
      vt(this, PE),
      vt(this, TP),
      vt(this, cv),
      vt(this, ga),
      vt(this, CP),
      vt(this, um),
      vt(this, B0),
      vt(this, g_),
      vt(this, hv),
      vt(this, qe, void 0),
      vt(this, st, void 0),
      vt(this, I0, void 0),
      vt(this, Ir, void 0),
      vt(this, Qi, null),
      vt(this, Fi, null),
      vt(this, fp, Math.floor(Date.now() / 1e3) + OPe),
      vt(this, Yp, []),
      vt(this, SP, 1),
      vt(this, eu, []),
      vt(this, tu, []),
      vt(this, hm, !1),
      Bt(this, EE, bre).call(this, a),
      (a.video = am(a.video)),
      (a.audio = am(a.audio)),
      (a.fastStart = am(a.fastStart)),
      (this.target = a.target),
      zi(this, qe, {
        firstTimestampBehavior: 'strict',
        ...a
      }),
      a.target instanceof _re)
    )
      zi(this, st, new RPe(a.target));
    else if (a.target instanceof fre) zi(this, st, new vP(a.target));
    else if (a.target instanceof IPe) zi(this, st, new DPe(a.target));
    else throw new Error(`Invalid target: ${a.target}`);
    Bt(this, PE, xre).call(this), Bt(this, AE, vre).call(this);
  }
  addVideoChunk(mediaChunk, metaData, time, compositionTimeOffset) {
    if (!(mediaChunk instanceof EncodedVideoChunk))
      throw new TypeError(
        "addVideoChunk's first argument (sample) must be of type EncodedVideoChunk."
      );
    if (metaData && typeof metaData != 'object')
      throw new TypeError(
        "addVideoChunk's second argument (meta), when provided, must be an object."
      );
    if (time !== void 0 && (!Number.isFinite(time) || time < 0))
      throw new TypeError(
        "addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number."
      );
    if (compositionTimeOffset !== void 0 && !Number.isFinite(compositionTimeOffset))
      throw new TypeError(
        "addVideoChunk's fourth argument (compositionTimeOffset), when provided, must be a real number."
      );
    let outputUnit8Array = new Uint8Array(mediaChunk.byteLength);
    mediaChunk.copyTo(outputUnit8Array),
      this.addVideoChunkRaw(
        outputUnit8Array,
        mediaChunk.type,
        time ?? mediaChunk.timestamp,
        mediaChunk.duration,
        metaData,
        compositionTimeOffset
      );
  }
  addVideoChunkRaw(
    outputUnit8Array,
    chunkType,
    timeStamp,
    duration,
    metaData,
    compositionTimeOffset
  ) {
    if (!(outputUnit8Array instanceof Uint8Array))
      throw new TypeError(
        "addVideoChunkRaw's first argument (data) must be an instance of Uint8Array."
      );
    if (chunkType !== 'key' && chunkType !== 'delta')
      throw new TypeError(
        "addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'."
      );
    if (!Number.isFinite(timeStamp) || timeStamp < 0)
      throw new TypeError(
        "addVideoChunkRaw's third argument (timestamp) must be a non-negative real number."
      );
    if (!Number.isFinite(duration) || duration < 0)
      throw new TypeError(
        "addVideoChunkRaw's fourth argument (duration) must be a non-negative real number."
      );
    if (metaData && typeof metaData != 'object')
      throw new TypeError(
        "addVideoChunkRaw's fifth argument (meta), when provided, must be an object."
      );
    if (compositionTimeOffset !== void 0 && !Number.isFinite(compositionTimeOffset))
      throw new TypeError(
        "addVideoChunkRaw's sixth argument (compositionTimeOffset), when provided, must be a real number."
      );
    if ((Bt(this, hv, RE).call(this), !$(this, qe).video))
      throw new Error('No video track declared.');
    if (
      typeof $(this, qe).fastStart == 'object' &&
      $(this, Qi).samples.length === $(this, qe).fastStart.expectedVideoChunks
    )
      throw new Error(
        `Cannot add more video chunks than specified in 'fastStart' (${
          $(this, qe).fastStart.expectedVideoChunks
        }).`
      );
    let r = Bt(this, cv, IE).call(
      this,
      $(this, Qi),
      outputUnit8Array,
      chunkType,
      timeStamp,
      duration,
      metaData,
      compositionTimeOffset
    );
    if ($(this, qe).fastStart === 'fragmented' && $(this, Fi)) {
      for (; $(this, tu).length > 0 && $(this, tu)[0].decodeTimestamp <= r.decodeTimestamp; ) {
        let l = $(this, tu).shift();
        Bt(this, ga, wl).call(this, $(this, Fi), l);
      }
      r.decodeTimestamp <= $(this, Fi).lastDecodeTimestamp
        ? Bt(this, ga, wl).call(this, $(this, Qi), r)
        : $(this, eu).push(r);
    } else Bt(this, ga, wl).call(this, $(this, Qi), r);
  }
  addAudioChunk(a, e, t) {
    if (!(a instanceof EncodedAudioChunk))
      throw new TypeError(
        "addAudioChunk's first argument (sample) must be of type EncodedAudioChunk."
      );
    if (e && typeof e != 'object')
      throw new TypeError(
        "addAudioChunk's second argument (meta), when provided, must be an object."
      );
    if (t !== void 0 && (!Number.isFinite(t) || t < 0))
      throw new TypeError(
        "addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number."
      );
    let s = new Uint8Array(a.byteLength);
    a.copyTo(s), this.addAudioChunkRaw(s, a.type, t ?? a.timestamp, a.duration, e);
  }
  addAudioChunkRaw(a, e, t, s, i) {
    if (!(a instanceof Uint8Array))
      throw new TypeError(
        "addAudioChunkRaw's first argument (data) must be an instance of Uint8Array."
      );
    if (e !== 'key' && e !== 'delta')
      throw new TypeError(
        "addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'."
      );
    if (!Number.isFinite(t) || t < 0)
      throw new TypeError(
        "addAudioChunkRaw's third argument (timestamp) must be a non-negative real number."
      );
    if (!Number.isFinite(s) || s < 0)
      throw new TypeError(
        "addAudioChunkRaw's fourth argument (duration) must be a non-negative real number."
      );
    if (i && typeof i != 'object')
      throw new TypeError(
        "addAudioChunkRaw's fifth argument (meta), when provided, must be an object."
      );
    if ((Bt(this, hv, RE).call(this), !$(this, qe).audio))
      throw new Error('No audio track declared.');
    if (
      typeof $(this, qe).fastStart == 'object' &&
      $(this, Fi).samples.length === $(this, qe).fastStart.expectedAudioChunks
    )
      throw new Error(
        `Cannot add more audio chunks than specified in 'fastStart' (${
          $(this, qe).fastStart.expectedAudioChunks
        }).`
      );
    let n = Bt(this, cv, IE).call(this, $(this, Fi), a, e, t, s, i);
    if ($(this, qe).fastStart === 'fragmented' && $(this, Qi)) {
      for (; $(this, eu).length > 0 && $(this, eu)[0].decodeTimestamp <= n.decodeTimestamp; ) {
        let r = $(this, eu).shift();
        Bt(this, ga, wl).call(this, $(this, Qi), r);
      }
      n.decodeTimestamp <= $(this, Qi).lastDecodeTimestamp
        ? Bt(this, ga, wl).call(this, $(this, Fi), n)
        : $(this, tu).push(n);
    } else Bt(this, ga, wl).call(this, $(this, Fi), n);
  }
  finalize() {
    if ($(this, hm)) throw new Error('Cannot finalize a muxer more than once.');
    if ($(this, qe).fastStart === 'fragmented') {
      for (let e of $(this, eu)) Bt(this, ga, wl).call(this, $(this, Qi), e);
      for (let e of $(this, tu)) Bt(this, ga, wl).call(this, $(this, Fi), e);
      Bt(this, B0, wP).call(this, !1);
    } else
      $(this, Qi) && Bt(this, um, R0).call(this, $(this, Qi)),
        $(this, Fi) && Bt(this, um, R0).call(this, $(this, Fi));
    let a = [$(this, Qi), $(this, Fi)].filter(Boolean);
    if ($(this, qe).fastStart === 'in-memory') {
      let e;
      for (let s = 0; s < 2; s++) {
        let i = ov(a, $(this, fp)),
          n = $(this, st).measureBox(i);
        e = $(this, st).measureBox($(this, Ir));
        let r = $(this, st).pos + n + e;
        for (let l of $(this, Yp)) {
          l.offset = r;
          for (let { data: c } of l.samples) (r += c.byteLength), (e += c.byteLength);
        }
        if (r < 2 ** 32) break;
        e >= 2 ** 32 && ($(this, Ir).largeSize = !0);
      }
      let t = ov(a, $(this, fp));
      $(this, st).writeBox(t), ($(this, Ir).size = e), $(this, st).writeBox($(this, Ir));
      for (let s of $(this, Yp))
        for (let i of s.samples) $(this, st).write(i.data), (i.data = null);
    } else if ($(this, qe).fastStart === 'fragmented') {
      let e = $(this, st).pos,
        t = xPe(a);
      $(this, st).writeBox(t);
      let s = $(this, st).pos - e;
      $(this, st).seek($(this, st).pos - 4), $(this, st).writeU32(s);
    } else {
      let e = $(this, st).offsets.get($(this, Ir)),
        t = $(this, st).pos - e;
      ($(this, Ir).size = t),
        ($(this, Ir).largeSize = t >= 2 ** 32),
        $(this, st).patchBox($(this, Ir));
      let s = ov(a, $(this, fp));
      if (typeof $(this, qe).fastStart == 'object') {
        $(this, st).seek($(this, I0)), $(this, st).writeBox(s);
        let i = e - $(this, st).pos;
        $(this, st).writeBox(O1e(i));
      } else $(this, st).writeBox(s);
    }
    Bt(this, g_, Ey).call(this), $(this, st).finalize(), zi(this, hm, !0);
  }
};
