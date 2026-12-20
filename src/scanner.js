// Rasmlar faqat xotirada qayta ishlanadi. OCR kutubxonasi birinchi skanda yuklanadi.
const FarmScanner = (() => {
  const base = new URL('assets/ocr/', document.baseURI).href;
  let library;
  function loadLibrary() {
    if (!library) library = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = base + 'tesseract.min.js';
      script.onload = () => resolve(window.Tesseract);
      script.onerror = () => { library = null; reject(new Error('OCR fayli yuklanmadi')); };
      document.head.append(script);
    });
    return library;
  }

  async function scale(file) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const ratio = Math.min(2, 1700 / Math.max(image.naturalWidth,image.naturalHeight));
      const frame = document.createElement('canvas');
      frame.width = Math.round(image.naturalWidth * ratio);
      frame.height = Math.round(image.naturalHeight * ratio);
      const ctx = frame.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0,frame.width,frame.height);
      ctx.drawImage(image,0,0,frame.width,frame.height);
      return frame;
    } finally { URL.revokeObjectURL(url); }
  }

  function rotate(frame,clockwise) {
    const result=document.createElement('canvas');
    result.width=frame.height;
    result.height=frame.width;
    const ctx=result.getContext('2d');
    ctx.translate(clockwise ? result.width : 0,clockwise ? 0 : result.height);
    ctx.rotate(clockwise ? Math.PI/2 : -Math.PI/2);
    ctx.drawImage(frame,0,0);
    return result;
  }

  async function recognize(frame, signal, progress) {
    const engine = await loadLibrary();
    signal.throwIfAborted();
    let worker, interrupt, retrying=false;
    const canceled = new Promise((_,reject) => { interrupt = reject; });
    const abort = () => interrupt(new Error('Skanerlash bekor qilindi'));
    const timer = setTimeout(abort, 45000);
    signal.addEventListener('abort', abort, {once:true});
    const pending = engine.createWorker('eng+rus', 1, {
      workerPath: base+'worker.min.js', workerBlobURL:false,
      corePath: base+'tesseract-core-lstm.js',
      langPath:base, gzip:false, cacheMethod:'none',
      errorHandler:interrupt,
      logger: e => {
        if (!signal.aborted && e.status==='recognizing text') progress(Math.round(e.progress*100),retrying);
      }
    });
    try {
      worker = await Promise.race([pending, canceled]);
      async function read(mode) {
        signal.throwIfAborted();
        await Promise.race([worker.setParameters({tessedit_pageseg_mode:mode,user_defined_dpi:'300'}),canceled]);
        const {data} = await Promise.race([worker.recognize(frame),canceled]);
        return {text:data.text.trim().slice(0,2500), confidence:data.confidence};
      }
      const first = await read('11'); // Tarqoq yozuvlar
      if (FarmLabels.hasWord(first.text)) return first.text;
      // Faqat qisqa bo‘laklar chiqsa, bir xil rasmni yaxlit matn sifatida bir marta o‘qiymiz.
      retrying=true;
      const second = await read('6');
      return second.confidence>=50 && FarmLabels.hasWord(second.text) ? second.text : first.text;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort',abort);
      if (worker) await worker.terminate();
      else pending.then(w=>w.terminate()).catch(()=>{});
    }
  }
  return {scale,rotate,recognize};
})();
