#!/usr/bin/env node
// Node.js 20+ • No external dependencies. All paths in a job are relative to the working directory.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {setTimeout as pause} from 'node:timers/promises';

const args = process.argv.slice(2);
const mode = args.includes('--search') ? 'search' : args.includes('--list') ? 'list' : 'save';
const file = args.find(a => !a.startsWith('--'));
const types = {movie:['backdrops','posters','logos'],tv:['backdrops','posters','logos'],
  person:['profiles'],collection:['posters','backdrops'],company:['logos'],network:['logos'],
  season:['posters'],episode:['stills']};
const safe = s => String(s ?? '').replace(/[\r\n\t|]/g,' ').trim();
const titleKey = s => safe(s).normalize('NFC').replace(/\s+/g,'').toLowerCase();
const digest = b => createHash('sha256').update(b).digest('hex');
const check = (condition,msg) => { if(!condition) throw new Error(msg); };
const positive = n => Number.isSafeInteger(n) && n > 0;
let token;
function credential(job) {
  const locations = job.keyFile ? [job.keyFile] :
    ['tmdb-api-key.env',fileURLToPath(new URL('../../../../tmdb-api-key.env',import.meta.url))];
  const p = locations.find(p=>path.basename(p)==='tmdb-api-key.env' && fs.existsSync(p));
  check(p,'tmdb-api-key.env 경로를 확인하세요.');
  const value = fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
    .match(/^[ \t]*(?:export[ \t]+)?TMDB_API_KEY[ \t]*=[ \t]*["']?([a-zA-Z0-9._-]+)["']?[ \t]*(?:#.*)?\r?$/m)?.[1];
  check(value,'환경 파일에 유효한 TMDB_API_KEY 항목이 없습니다.');
  return value;
}
function message(e) {
  return safe(e?.message || '실행 실패').replaceAll(token || '\0','[비공개]')
    .replace(/api_key=[^&\s]+/gi,'[비공개]');
}
async function request(route,query={},image=false) {
  const u=new URL(image?'https://image.tmdb.org/t/p/original'+route:'https://api.themoviedb.org/3/'+route);
  if(!image) u.search=new URLSearchParams({...query,api_key:token});
  for(let i=0;i<3;i++){
    let response,delay=700*2**i;
    try {
      response=await fetch(u,{signal:AbortSignal.timeout(image?60000:25000),redirect:'error'});
      if(response.ok){
        if(!image) return await response.json();
        check(response.headers.get('content-type')?.startsWith('image/'),'이미지 응답이 아닙니다');
        return Buffer.from(await response.arrayBuffer());
      }
      await response.body?.cancel();
    } catch(e) {
      const code=e.cause?.code || e.name;
      if(i===2 || code==='ENOTFOUND') throw Error('네트워크 또는 응답 오류 '+code);
      await pause(delay);continue;
    }
    const status=response.status;
    if(i===2 || (status!==429 && status<500)) throw Error('HTTP '+status+(status===401?' 인증 실패':''));
    if(status===429) delay=Math.max(delay,1000*(Number(response.headers.get('retry-after'))||2));
    await pause(delay);
  }
}
async function identify(item,kind) {
  if(item.id!=null){check(positive(item.id),'TMDB ID 오류');return {id:item.id}}
  check(kind==='movie'&&safe(item.title),'영화 제목 또는 확인한 TMDB ID 필요');
  const res=await request('search/movie',{query:item.title,language:'ko-KR',include_adult:'false'});
  const candidates=res.results.map(m=>({id:m.id,title:m.title,original:m.original_title,year:m.release_date?.slice(0,4)}));
  const c=candidates[0];
  if(res.total_results===1 && c && titleKey(c.title)===titleKey(item.title) &&
    (!item.year || String(item.year)===c.year))return {id:c.id};
  return {candidates,total:res.total_results};
}
function resource(kind,id,item) {
  let route=kind+'/'+id;
  if(kind==='season'||kind==='episode'){
    check(Number.isSafeInteger(item.season)&&item.season>=0,'시즌 번호 필요');
    route='tv/'+id+'/season/'+item.season;
    if(kind==='episode'){check(positive(item.episode),'회차 번호 필요');route+='/episode/'+item.episode}
  }
  return route;
}
function filename(stem,ext) {
  check(typeof stem==='string'&&stem.trim(),'확정 파일명 누락');
  const n=stem.normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').trim().replace(/[ .]+$/,'');
  check(n && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(n),'파일명 사용 불가');
  return n+ext;
}
function verify(b,ext){
  const jpeg=b[0]===255&&b[1]===216&&b.at(-2)===255&&b.at(-1)===217;
  const png=b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&b.subarray(-8,-4).toString()==='IEND';
  const webp=b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'&&b.readUInt32LE(4)+8===b.length;
  check(b.length>32 && ({'.jpg':jpeg,'.jpeg':jpeg,'.png':png,'.webp':webp})[ext],'이미지 손상 또는 형식 불일치');
}
function save(dir,name,buf){
  const p=path.join(dir,name);
  if(fs.existsSync(p)){
    const st=fs.lstatSync(p);
    check(st.isFile()&&st.size===buf.length&&digest(fs.readFileSync(p))===digest(buf),'동명 파일 충돌, 기존 파일 보존');
    return '재사용';
  }
  const fd=fs.openSync(p,'wx');
  try{fs.writeFileSync(fd,buf)}finally{fs.closeSync(fd)}
  check(digest(fs.readFileSync(p))===digest(buf),'저장 검증 실패');
  return '저장';
}
async function main(){
  if(args.includes('--help')){console.log('node collect-images.mjs [--search | --list] [job.json] (파일 생략 시 JSON 표준 입력)');return}
  const job=JSON.parse(fs.readFileSync(file||0,'utf8').replace(/^\uFEFF/,''));
  check(Array.isArray(job.items)&&job.items.length,'items 필요');
  const success=[],fail=[],known=new Map(),used=new Set();
  let dir,log;
  if(mode==='save'){
    check(typeof job.output==='string'&&job.output.trim()&&fs.statSync(job.output).isDirectory(),'기존 저장 경로 필요');
    const root=path.resolve(job.output);
    dir=path.basename(root).toLowerCase()==='images'?root:path.join(root,'images');
    if(!fs.existsSync(dir)) fs.mkdirSync(dir);
    check(fs.lstatSync(dir).isDirectory(),'images 경로 확인 필요');
    log=path.join(dir,'tmdb-api-log.txt');
    if(fs.existsSync(log)){
      check(fs.lstatSync(log).isFile(),'로그 경로 확인 필요');
      for(const line of fs.readFileSync(log,'utf8').split(/\r?\n/)){
        const fields=line.split(' | ');
        if(['저장','재사용'].includes(fields[0]))known.set(fields[6],{name:fields[1],hash:fields[10]});
      }
    }
  }
  function report(){
    const lines=['TMDB 이미지 수집 '+new Date().toISOString(),
      '대상 '+job.items.length+'건 / 신규 '+success.filter(a=>a[0]==='저장').length+'장 / 재사용 '+success.filter(a=>a[0]==='재사용').length+'장 / 실패 '+fail.length+'건',
      '조건: '+safe(job.condition||'Rating Highest')+' / Original','[수집 내역]',
      '상태 | 파일명 | 대상 | TMDB ID | 유형 | 작품 출처 | 이미지 출처 | 평점 | 평가 수 | API 해상도 | SHA256',
      ...success.map(a=>a.join(' | ')),'[실패 로그]',...(fail.length?fail:['없음']),''];
    fs.appendFileSync(log,(fs.existsSync(log)?'\r\n':'\uFEFF')+lines.join('\r\n'),'utf8');
    console.log(lines[1],log);
  }
  try{
    token=credential(job);
    for(const [index,item] of job.items.entries()){
      const kind=item?.kind||'movie',type=item?.type||job.type||'backdrops';
      const label=safe(item?.title)||kind+' #'+(item?.id||index+1);
      let id=item?.id;
      const problem=reason=>fail.push([label,id??'-',type,reason].map(safe).join(' | '));
      try{
        check(Object.hasOwn(types,kind),'대상 종류 확인 필요');
        const match=await identify(item,kind);
        if(mode==='search'||!match.id)console.log(JSON.stringify({index,label,...match}));
        if(mode==='search')continue;
        check(match.id,match.total?'작품 식별 필요':'검색 결과 없음');
        id=match.id;
        check(types[kind].includes(type),'지원 이미지 유형 확인 필요');
        const route=resource(kind,id,item);
        const res=await request(route+'/images');
        check(Array.isArray(res[type]),'이미지 목록 응답 오류');
        // 자동 선택 시 작품 로고는 한국어 우선, 저장할 수 없는 형식(SVG 등)은 제외
        const auto=mode==='save'&&!item.paths;
        const languages=item.languages??(auto&&type==='logos'&&['movie','tv'].includes(kind)?['ko']:null);
        const images=res[type].filter(b=>(!languages||languages.includes(b.iso_639_1??null)) &&
          (!auto||/\.(jpg|jpeg|png|webp)$/i.test(b.file_path)) &&
          (!item.minWidth||b.width>=item.minWidth)&&(!item.minHeight||b.height>=item.minHeight))
          .sort((a,b)=>(b.vote_average??0)-(a.vote_average??0)||(b.vote_count??0)-(a.vote_count??0));
        if(mode==='list'){console.log(JSON.stringify({index,label,id,images}));continue}
        const paths=item.paths,stems=item.stems;
        const count=item.count??job.count??paths?.length??1;
        check(positive(count)&&Array.isArray(stems)&&stems.length===count,'요청 수량과 확정 파일명 개수 확인 필요');
        if(paths)check(Array.isArray(paths)&&paths.length===count,'선택 경로 개수 불일치');
        const selected=paths?paths.map(p=>images.find(b=>b.file_path===p)):images.slice(0,count);
        if(selected.length<count)problem('조건 충족 이미지 부족 '+selected.length+'/'+count);
        for(const [i,b] of selected.entries()){
          try{
            check(b&&/^\/[\w.-]+\.(jpg|jpeg|png|webp)$/i.test(b.file_path),'미등록 경로 또는 지원하지 않는 파일 형식');
            const ext=path.extname(b.file_path),name=filename(stems[i],ext);
            const url='https://image.tmdb.org/t/p/original'+b.file_path;
            check(!used.has(name.toLowerCase()),'이번 실행에서 파일명 중복');
            used.add(name.toLowerCase());
            const prior=known.get(url);
            let buf;
            if(prior && path.basename(prior.name)===prior.name){
              const prev=path.join(dir,prior.name);
              if(fs.existsSync(prev)&&fs.lstatSync(prev).isFile()){
                const cached=fs.readFileSync(prev);
                if(digest(cached)===prior.hash)buf=cached;
              }
            }
            buf??=await request(b.file_path,{},true);
            verify(buf,ext.toLowerCase());
            const state=save(dir,name,buf),hash=digest(buf);
            known.set(url,{name,hash});
            success.push([state,name,label,id,type,'https://www.themoviedb.org/'+route,url,b.vote_average??'-',b.vote_count??'-',b.width+'x'+b.height,hash]);
          }catch(e){problem(safe(stems[i])+' '+message(e))}
        }
      }catch(e){problem(message(e));if(/HTTP 401|ENOTFOUND/.test(message(e))){for(const skipped of job.items.slice(index+1))fail.push([skipped.title||'-',skipped.id||'-',skipped.type||job.type||'backdrops','공통 연결·인증 오류로 미시도'].map(safe).join(' | '));break}}
    }
  }catch(e){fail.push(message(e))}
  if(log)report();else for(const line of fail)console.error(line);
  if(fail.length)process.exitCode=2;
}
main().catch(e=>{console.error(e instanceof SyntaxError?'요청 JSON 형식 오류':message(e));process.exitCode=1});
