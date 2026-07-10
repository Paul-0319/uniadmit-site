"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type School = { id:string; name:string; region:string; country:string; official_domains:string[]; start_urls:string[] };
type Tab = "profile" | "schools" | "review" | "draft";

const regionNames: Record<string,string> = { HK:"香港", UK:"英国", US:"美国", AU:"澳洲", SG:"新加坡" };
const tabs: {id:Tab; icon:string; label:string; sub:string}[] = [
  {id:"profile",icon:"P",label:"专业判断",sub:"Profile fit"},
  {id:"schools",icon:"S",label:"学校检索",sub:"Official sources"},
  {id:"review",icon:"R",label:"文书诊断",sub:"Essay review"},
  {id:"draft",icon:"D",label:"初稿生成",sub:"Draft builder"},
];

function scoreEssay(text:string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const specifics = (text.match(/\b\d+%?|[一二三四五六七八九十]+次|because|therefore|通过|因此/gi)||[]).length;
  const actions = (text.match(/built|created|led|tested|designed|researched|开发|设计|测试|研究|组织|解决/gi)||[]).length;
  const reflection = (text.match(/learned|realized|changed|understand|认识到|学会|反思|改变/gi)||[]).length;
  return { words, specificity:Math.min(95,45+specifics*7), evidence:Math.min(95,40+actions*8), reflection:Math.min(95,38+reflection*10), structure:Math.min(92,55+(text.split(/\n\s*\n/).length-1)*8) };
}

export default function Home() {
  const [tab,setTab]=useState<Tab>("profile");
  const [schools,setSchools]=useState<School[]>([]);
  const [query,setQuery]=useState(""); const [region,setRegion]=useState("");
  const [interests,setInterests]=useState(""); const [profileResult,setProfileResult]=useState<string[]>([]);
  const [essay,setEssay]=useState(""); const [prompt,setPrompt]=useState(""); const [review,setReview]=useState<ReturnType<typeof scoreEssay>|null>(null);
  const [materials,setMaterials]=useState(""); const [draft,setDraft]=useState(""); const [school,setSchool]=useState("");
  useEffect(()=>{ fetch("./data/official_sources.json").then(r=>r.json()).then(setSchools); },[]);
  const filtered=useMemo(()=>schools.filter(s=>(!region||s.region===region)&&(!query||`${s.name} ${s.country} ${s.official_domains.join(" ")}`.toLowerCase().includes(query.toLowerCase()))).slice(0,40),[schools,query,region]);
  function recommend(e:FormEvent){e.preventDefault(); const t=interests.toLowerCase(); const picks:string[]=[]; if(/ai|人工智能|算法|编程|robot|机器人/.test(t)) picks.push("电子与计算机工程（ECE）","计算机科学与人工智能","机器人与智能系统"); if(/business|商业|管理|经济|data|数据/.test(t)) picks.push("数据科学与商业分析","工业工程与决策分析"); if(/mechan|机械|物理|制造/.test(t)) picks.push("机械工程","机电一体化"); setProfileResult((picks.length?picks:["工程与技术方向","跨学科数据分析","应用科学"]).slice(0,4)); }
  function generate(e:FormEvent){e.preventDefault(); const focus=school?`申请 ${school}`:"申请目标项目"; setDraft(`我对这一领域的兴趣并非始于一个抽象概念，而是来自一次需要把想法转化为可运行方案的经历。${materials||"在课程与项目实践中，我逐渐学会从真实限制出发，拆解问题、验证假设并迭代方案。"}\n\n这段经历让我认识到，技术能力的价值不仅在于得到答案，更在于建立一套可检验的思考过程。我希望通过${focus}，进一步学习理论基础、系统设计与跨学科协作，并把这些能力用于解决真实世界的问题。\n\n未来，我希望继续围绕具体问题开展项目，在实践中理解技术、社会需求与责任之间的联系。这也是我选择该专业并希望加入这一学习共同体的原因。`); }
  return <main>
    <header className="appbar"><div className="brand"><span className="mark">UA</span><div><h1>UniAdmit Studio</h1><p>本科申请工作台</p></div></div><div className="stats"><span>{schools.length || "—"} 所大学</span><span>官方来源</span><span>全球可访问</span></div></header>
    <div className="shell"><nav className="rail"><div className="railTitle">Workspace</div>{tabs.map(t=><button key={t.id} className={tab===t.id?"active":""} onClick={()=>setTab(t.id)}><b>{t.icon}</b><span>{t.label}<small>{t.sub}</small></span></button>)}</nav>
      <section className="workspace">
        {tab==="profile"&&<><form className="tool" onSubmit={recommend}><div className="head"><div><h2>专业判断</h2><p>根据兴趣与经历识别适合的本科方向</p></div><span className="tag">本地隐私分析</span></div><label>目标国家/地区<select value={region} onChange={e=>setRegion(e.target.value)}><option value="">暂不限定</option>{Object.entries(regionNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>兴趣、项目和目标<textarea value={interests} onChange={e=>setInterests(e.target.value)} placeholder="例如：AI、机器人、工程、商业分析，以及做过的项目…" required/></label><div className="actions"><button className="primary">分析方向</button></div></form>{profileResult.length>0&&<div className="results">{profileResult.map((x,i)=><article className="record" key={x}><div className="recordHead"><h3>{i+1}. {x}</h3><span className="fit">匹配 {92-i*7}</span></div><div className="bar"><i style={{width:`${92-i*7}%`}}/></div><p>与你提供的兴趣关键词和项目取向有较高关联。建议下一步核对目标学校课程设置、入学要求与作品证据。</p></article>)}</div>}</>}
        {tab==="schools"&&<><div className="tool"><div className="head"><div><h2>学校检索</h2><p>来自大学官网的申请入口索引</p></div></div><div className="search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索大学、国家或官网域名"/><select value={region} onChange={e=>setRegion(e.target.value)}><option value="">全部地区</option>{Object.entries(regionNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div></div><div className="results">{filtered.map(s=><article className="record" key={s.id}><div className="recordHead"><h3>{s.name}</h3><span className="chip">{regionNames[s.region]||s.region}</span></div><p>{s.country} · {s.official_domains.join(", ")}</p><div className="links">{s.start_urls.slice(0,2).map((u,i)=><a key={u} href={u} target="_blank" rel="noreferrer">官网入口 {i+1}</a>)}</div></article>)}</div></>}
        {tab==="review"&&<><form className="tool" onSubmit={e=>{e.preventDefault();setReview(scoreEssay(essay));}}><div className="head"><div><h2>文书诊断</h2><p>检查具体性、行动证据、反思与结构</p></div></div><label>申请题目<textarea className="short" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="粘贴题目（可选）"/></label><label>文书正文<textarea value={essay} onChange={e=>setEssay(e.target.value)} placeholder="粘贴需要诊断的文书" required/></label><div className="actions"><button className="primary">开始诊断</button></div></form>{review&&<article className="record"><div className="recordHead"><h3>诊断结果</h3><span className="fit">{review.words} words</span></div><div className="metrics">{Object.entries(review).filter(([k])=>k!=="words").map(([k,v])=><div key={k}><strong>{v}</strong><span>{{specificity:"具体性",evidence:"行动证据",reflection:"反思",structure:"结构"}[k as "specificity"]||k}</span></div>)}</div><h3>优先修改</h3><ul><li>补充一个包含行动、困难和结果的具体场景。</li><li>减少概括性评价，用可验证的细节支撑能力。</li><li>结尾说明经历如何改变了你的选择或思考方式。</li></ul></article>}</>}
        {tab==="draft"&&<><form className="tool" onSubmit={generate}><div className="head"><div><h2>初稿生成</h2><p>根据个人素材生成可继续编辑的中文母稿</p></div></div><label>目标学校/项目<input value={school} onChange={e=>setSchool(e.target.value)} placeholder="例如：HKUST ECE"/></label><label>真实经历与素材<textarea value={materials} onChange={e=>setMaterials(e.target.value)} placeholder="写下课程、项目、竞赛、研究、困难和收获" required/></label><div className="actions"><button className="primary">生成初稿</button></div></form>{draft&&<article className="record"><div className="recordHead"><h3>中文母稿</h3><button className="secondary" onClick={()=>navigator.clipboard.writeText(draft)}>复制全文</button></div><div className="draft">{draft}</div><p className="integrity">请核对所有事实，并用你自己的语言继续修改。</p></article>}</>}
      </section>
      <aside className="ledger"><div className="sideCard"><h3>资料状态</h3><strong>{schools.length || "—"}</strong><p>所大学官方来源</p></div><div className="sideCard"><h3>使用原则</h3><ul><li>申请要求以学校官网为准</li><li>判断结果用于规划，不是录取承诺</li><li>上传内容只在当前设备处理</li></ul></div></aside>
    </div>
  </main>;
}
