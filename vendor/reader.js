// Handwriting lookup worker. GPL v3. See LICENSE and NOTICE.txt.
importScripts('lookup.js');
const ready=new Promise(resolve=>HanziLookup.init('mmah','mmah.json',resolve));
onmessage=async({data})=>{
 const {id,ink}=data;
 try{
 if(!await ready)throw Error();
 const matcher=new HanziLookup.Matcher('mmah');
 const result=ink.map(strokes=>{
  let list=[];
  if(strokes.length && strokes.length<=40){
   let a=new HanziLookup.AnalyzedCharacter(strokes);
   matcher.match(a,5,items=>list=items.map(m=>m.character))
  }
  return list
 });
 postMessage({id,result})
 }catch{postMessage({id,error:true})}
};
