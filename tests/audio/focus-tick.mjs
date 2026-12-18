import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {makeFocusTick} from '../../src/lib/focusTick.js';
for (const rate of [44100,48000]) {
  const first=makeFocusTick(rate,0),second=makeFocusTick(rate,1);
  assert.equal(first.length,Math.ceil(rate*.038));
  assert.equal(Math.abs(first[0]),0);
  assert.equal(Math.abs(first.at(-1)),0);
  assert(second.some((x,i)=>x!==first[i]));
  const peak=Math.max(...first.map(Math.abs));
  assert(peak<=.02501&&peak>.020);
  assert(Math.max(...first.slice(Math.floor(rate*.023)).map(Math.abs))<.001);
  console.log(`${rate} Hz: peak ${(20*Math.log10(peak)).toFixed(1)} dBFS, length ${(1000*first.length/rate).toFixed(1)} ms`);
}
if(process.argv[2]) {
  const rate=48000, length=rate*5, wav=Buffer.alloc(44+length*2);
  wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(length*2,40);
  for(let i=0;i<5;i++) makeFocusTick(rate,i%2).forEach((value,j)=>wav.writeInt16LE(Math.round(value*32767),44+(i*rate+j+Math.round(rate*.28))*2));
  writeFileSync(process.argv[2],wav);
}
