import {createRequire} from 'module';const require=createRequire('/home/claude/kids-stories/package.json');
const {selectComposition,renderStill,openBrowser}=require('@remotion/renderer');
const id=process.argv[2];const fr=process.argv.slice(3).map(Number);
const b=await openBrowser('chrome');const serveUrl='/home/claude/kids-stories/build';
const composition=await selectComposition({serveUrl,id,puppeteerInstance:b});
for(const f of fr)await renderStill({composition,serveUrl,frame:f,output:`/home/claude/kids-stories/out/stills/${id}-${f}.png`,puppeteerInstance:b,overwrite:true});
await b.close({silent:true});console.log('done',fr.length);
