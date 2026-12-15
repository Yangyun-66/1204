const fs=require('fs');
const path=require('path');
const dir=__dirname;
const starts=[0,7,9.75,16.5,20,23,36,48,60,68,78,93,108,116];
const length=120,rate=16000,channels=1,bits=16,block=channels*bits/8;
function readWav(file){
 const b=fs.readFileSync(file);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE')throw Error('Invalid WAV: '+file);
 let fmt=null,data=null;
 for(let p=12;p+8<=b.length;){const id=b.toString('ascii',p,p+4),n=b.readUInt32LE(p+4),v=p+8;if(id==='fmt ')fmt={format:b.readUInt16LE(v),channels:b.readUInt16LE(v+2),rate:b.readUInt32LE(v+4),bits:b.readUInt16LE(v+14)};if(id==='data')data=b.subarray(v,v+n);p=v+n+(n&1)}
 if(!fmt||!data||fmt.format!==1||fmt.channels!==channels||fmt.rate!==rate||fmt.bits!==bits)throw Error('Unexpected WAV format: '+file);
 return data;
}
const pcm=Buffer.alloc(length*rate*block);
for(let i=0;i<starts.length;i++){
 const part=readWav(path.join(dir,'voice_segments','voice_'+String(i+1).padStart(2,'0')+'.wav'));
 const offset=Math.round(starts[i]*rate)*block;
 if(offset+part.length>pcm.length)throw Error('Voice exceeds video: '+(i+1));
 part.copy(pcm,offset);
}
const header=Buffer.alloc(44);header.write('RIFF',0);header.writeUInt32LE(36+pcm.length,4);header.write('WAVE',8);header.write('fmt ',12);header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(channels,22);header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*block,28);header.writeUInt16LE(block,32);header.writeUInt16LE(bits,34);header.write('data',36);header.writeUInt32LE(pcm.length,40);
fs.writeFileSync(path.join(dir,'Video_Project_2_旁白.wav'),Buffer.concat([header,pcm]));
console.log('Updated narration mix.');
