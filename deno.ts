function findItem(o:any):any{if(!o||typeof o!=='object')return null;if(o.video&&o.video.play_addr&&o.video.play_addr.url_list)return o;for(const v of Object.values(o)){const r=findItem(v);if(r)return r}return null}
const PAGE = await Deno.readTextFile(new URL('./index.html', import.meta.url));
Deno.serve(async (req)=>{
  const u=new URL(req.url);
  if(u.pathname==='/api/parse'){
    try{
      const text=u.searchParams.get('url')||'';
      const m=text.match(/https?:\/\/[^\s，。]+/);
      if(!m)return Response.json({error:'没找到链接'},{status:400});
      let url=m[0];
      const idm=url.match(/douyin\.com\/(?:video|note)\/(\d+)/);
      if(idm)url='https://www.iesdouyin.com/share/video/'+idm[1]+'/';
      let mm=null;
      for(let i=0;i<3&&!mm;i++){
        const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}});
        const h=await r.text();
        mm=h.match(/window\._ROUTER_DATA\s*=\s*(\{[\s\S]*?\})<\/script>/);
      }
      if(!mm)return Response.json({error:'没找到作品数据，可能是私密/已删除'},{status:404});
      const item=findItem(JSON.parse(mm[1]));
      if(!item)return Response.json({error:'没解析到视频'},{status:404});
      return Response.json({title:item.desc||'',cover:(item.video.cover&&item.video.cover.url_list[0])||'',play:item.video.play_addr.url_list[0].replace('playwm','play')});
    }catch(e){return Response.json({error:String((e as Error).message||e)},{status:500})}
  }
  return new Response(PAGE,{headers:{'content-type':'text/html;charset=utf-8'}});
});
