// The menu and the instrument share their tuning and timbre.
const tau=Math.PI*2;
export const notes = ['Sa', 'Ri', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'];
const pitches = [0, 2, 4, 5, 7, 9, 11].map(step => 240 * 2 ** (step / 12));
export {pitches};

const read=(name,re)=>{
 try{
  const stored=sessionStorage.getItem('sp:'+name);
  if(stored&&re.test(stored))return stored;
 }catch{}
 return '';
};
const save=(name,value)=>{
 try{sessionStorage.setItem('sp:'+name,value)}catch{}
};
export const getAccents=()=> (read('accents',/^[01]{8}$/)||'10001010').split('').map(n=>n==='1');
export const setAccents=beats=>save('accents',beats.map(Number).join(''));
export const menuPhrase=()=>Array.from(read('tune',/^[0-6]{1,16}$/),Number);
export const savePhrase=notes=>save('tune',notes.slice(-16).join(''));

// Short inharmonic partials model brass. The longer string tones decay
// faster in the high harmonics, so each note softens as it rings.
export function soundBank(context,output) {
  const cache = new Map();
  function generate(audio, key) {
    const bell = key < 0;
    const rate = audio.sampleRate;
    const sample = audio.createBuffer(1, Math.floor(rate*(bell ? .44 : 1.42)), rate);
    const channel = sample.getChannelData(0);
    const partials = bell ? [764,1191,1435,1955,2560,3120,4570] : [1,2,3.005,4.008,5.02,7.04];
    partials.forEach((partial, i)=>{
      const hz = bell ? partial * (key === -2 ? .84 : 1) : pitches[key]*partial;
      const delay = bell ? i%3*.008 : 0;
      const gain = (bell ? .105 : .20) / (1+.47*i);
      const decay = bell ? 13+i*2 : 3.9+.9*i;
      for(let j=Math.ceil(delay*rate); j<channel.length; j++){
        const t=j/rate-delay;
        const body= Math.sin(hz*t*tau) + (bell ? .48*Math.sin((hz*1.012)*t*tau) : .22*Math.sin((hz+1.6)*t*tau));
        channel[j]+=gain * Math.min(1,t*420) * Math.exp(-t*decay) * body;
      }
    });
    return sample;
  }
  return {
    play(key,volume=1) {
      if(!window.AudioContext)return false;
      context ??= new AudioContext();
      if(context.state==='suspended')context.resume();
      if(!cache.has(key))cache.set(key,generate(context,key));
      const source=context.createBufferSource(), level=context.createGain();
      source.buffer=cache.get(key);
      level.gain.value=volume;
      source.connect(level).connect(output||context.destination);
      source.start();
      return true;
    },
    close() { context?.close(); cache.clear(); }
  };
}
