function wb(n, e, t) {
  let i = { source: null, native: !1, frame: null, meters: 0 },
    s = t.map(([a, o]) => [1 / a, new Int16Array(Qr(o).buffer)]);
  function r() {
    i.source && i.source.disconnect();
    let a = new mc(n.sampleRate, s),
      o = n.createScriptProcessor(1024, 0, 2);
    (o.onaudioprocess = (l) => {
      i.frame && a.set(i.frame),
        a.process(l.outputBuffer.getChannelData(0), l.outputBuffer.getChannelData(1));
    }),
      (i.source = o),
      (i.native = !1),
      o.connect(e);
  }
  if (!n.audioWorklet || typeof AudioWorkletNode > "u") r();
  else {
    let a =
        "const Motor=" +
        mc.toString() +
        `;
   class Combustion extends AudioWorkletProcessor{
    constructor(options){
     super()
     this.dsp=new Motor(sampleRate,options.processorOptions.samples)
     this.port.onmessage=e=>this.dsp.set(e.data)
    }
    process(inputs,outputs){
     const result=outputs[0]
     if(result.length===2)this.dsp.process(result[0],result[1])
     return true
    }
   }
   registerProcessor('f06-v8',Combustion)
  `,
      o = "data:text/javascript;charset=utf-8," + encodeURIComponent(a);
    n.audioWorklet
      .addModule(o)
      .then(() => {
        let l = new AudioWorkletNode(n, "f06-v8", {
          numberOfInputs: 0,
          numberOfOutputs: 1,
          outputChannelCount: [2],
          processorOptions: { samples: s },
        });
        i.frame && l.port.postMessage(i.frame),
          (l.onprocessorerror = r),
          (i.source = l),
          (i.native = !0),
          l.connect(e);
      })
      .catch(r);
  }
  return i;
}
function Sb(n) {
  let e = At.motor;
  (e.frame = n), e.native && e.source.port.postMessage(n);
}
