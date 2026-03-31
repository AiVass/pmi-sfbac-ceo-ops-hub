import { useState, useEffect, useRef } from "react";

const FF="Georgia,serif";
const TC={
  board:     {bdr:"#3a7ad4",txt:"#88c0f8",bg:"rgba(26,90,176,.11)",lbl:"Board"},
  ops:       {bdr:"#3aaa6a",txt:"#7ad090",bg:"rgba(42,122,58,.11)", lbl:"Ops"},
  p1:        {bdr:"#d08030",txt:"#f0a060",bg:"rgba(138,74,16,.13)", lbl:"Priority 1"},
  p2:        {bdr:"#9070d8",txt:"#b090e0",bg:"rgba(90,58,138,.13)", lbl:"Priority 2"},
  conflict:  {bdr:"#d84040",txt:"#f08080",bg:"rgba(138,32,32,.15)", lbl:"⚠ Conflict"},
  transition:{bdr:"#3a6ab0",txt:"#80a8d8",bg:"rgba(26,58,110,.11)", lbl:"Transition"},
  community: {bdr:"#30b8b8",txt:"#70d8d8",bg:"rgba(20,90,90,.13)",  lbl:"New Members"},
};
const NC={
  ceo:   {bg:"#040e20",bdr:"#4a8ef0",nc:"#90c8ff",rc:"#2a4a7a"},
  p1:    {bg:"#130b03",bdr:"#d08030",nc:"#f4a870",rc:"#6a3a10"},
  urgent:{bg:"#140303",bdr:"#d84040",nc:"#f08888",rc:"#6a2a2a"},
  p2:    {bg:"#0c0814",bdr:"#9070d8",nc:"#c0a8f8",rc:"#3a2a5a"},
  open:  {bg:"#050e05",bdr:"#4a8a50",nc:"#80c888",rc:"#1a4a20"},
  ext:   {bg:"#080810",bdr:"#4a5878",nc:"#7888a0",rc:"#202430"},
  norm:  {bg:"#050c14",bdr:"#243850",nc:"#4a6070",rc:"#101820"},
};

function gcalUrl(title,date,sh,sm,eh,em,agenda,person){
  const d=date.replace(/-/g,"");
  const utc=(h,m,dt)=>{const nu=h+7;const nd=nu>=24?`${parseInt(dt.slice(0,4))}${dt.slice(4,6)}${String(parseInt(dt.slice(6,8))+1).padStart(2,"0")}`:dt;return{d:nd,t:`${String(nu%24).padStart(2,"0")}${String(m).padStart(2,"0")}00`};};
  const s=utc(sh,sm||0,d),e=utc(eh,em||0,d);
  const body=[person,...(agenda||[])].filter(Boolean).join("\n");
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${s.d}T${s.t}Z/${e.d}T${e.t}Z&details=${encodeURIComponent(body)}`;
}

const M=[
  {id:"m01",date:"2026-04-01",sh:10,sm:0,eh:11,em:0,label:"Apr 1",dow:"Wed",title:"CEO Knowledge Transfer",person:"Carin Kaltschmidt",type:"transition",status:"confirmed",month:4,link:"https://meet.google.com/ugb-ybtc-czv",agenda:["PMI Chapter Renewal — Annual Plan + Catalogue of Services","Chapter Org Structure walkthrough","2026 Budget overview"]},
  {id:"m02",date:"2026-04-03",sh:11,sm:0,eh:11,em:30,label:"Apr 3",dow:"Fri",title:"Intro 1:1 — Seyi Oshinowo",person:"Director at Large",type:"board",status:"confirmed",month:4,agenda:["Chapter context + current priorities","Board-Ops Sync handoff — CEO role","Q2 2026 collaboration goals"]},
  {id:"m03",date:"2026-04-07",sh:10,sm:0,eh:11,em:0,label:"Apr 7",dow:"Mon",title:"1:1 — Maz Vaziri",person:"VP Partnership ⚡ WEAK AREA",type:"p1",status:"proposed",month:4,agenda:["2025 partner data — active, lapsed, expired","2026 strategy — targets, tiers, value prop","PD Day alignment"]},
  {id:"m04",date:"2026-04-07",sh:14,sm:0,eh:15,em:0,label:"Apr 7",dow:"Mon",title:"1:1 — Jocelyn Sequeira",person:"CFO — departure pending",type:"p1",status:"proposed",month:4,agenda:["CFO departure timeline + handoff plan","Define CFO criteria before search","2025 actuals, 2026 budget, YTD, reserve fund"]},
  {id:"m05",date:"2026-04-08",sh:10,sm:0,eh:11,em:0,label:"Apr 8",dow:"Tue",title:"Henry Lacson + Yuh-Boh Feng",person:"VP IT + Audit & Legal",type:"p1",status:"proposed",month:4,agenda:["CEO systems access — RAMP, drives, email, portal","IT infrastructure overview","Audit & legal open items"]},
  {id:"m06",date:"2026-04-09",sh:18,sm:0,eh:19,em:0,label:"Apr 9",dow:"Thu",title:"Board-Ops Sync ⚠ CONFLICT",person:"Conflict — Swisstex SF in-person",type:"conflict",status:"conflict",month:4,agenda:["Request recording from Seyi now","Send written CEO update + questions in advance","Option: join 15 min by phone"]},
  {id:"m07",date:"2026-04-10",sh:14,sm:0,eh:15,em:0,label:"Apr 10",dow:"Fri",title:"1:1 — Dhruti Joshi",person:"Program Officer + PD Day",type:"p1",status:"proposed",month:4,agenda:["Program scope + 2026 calendar","PD Day — date, speaker, format (URGENT)","PDU credit structure for attendees"]},
  {id:"m08",date:"2026-04-11",sh:12,sm:0,eh:15,em:0,label:"Apr 11",dow:"Sat",title:"Transition Lunch",person:"Old Board → New Board · In-person",type:"transition",status:"confirmed",month:4,agenda:["Relationship building — all boards","Knowledge transfer + institutional context","Culture + 2026 strategic alignment"]},
  {id:"m09",date:"2026-04-13",sh:17,sm:0,eh:18,em:0,label:"Apr 13",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:4,agenda:["CEO introduction to new members","Chapter vision for 2026","Q&A + networking"]},
  {id:"m10",date:"2026-04-14",sh:10,sm:0,eh:11,em:30,label:"Apr 14",dow:"Tue",title:"1:1 — Arjun Patepermal (90 min)",person:"Marketing & Branding ⚠ QUALITY",type:"p1",status:"proposed",month:4,agenda:["Brand audit — website, social, newsletter","Website SLA: why 8 weeks? Root cause + fix","2026 marketing plan + CEO announcement","Quality standards + CEO approval workflow"]},
  {id:"m11",date:"2026-04-16",sh:14,sm:0,eh:15,em:0,label:"Apr 16",dow:"Thu",title:"1:1 — Mo Vemulapali",person:"VP Talent Management",type:"p1",status:"proposed",month:4,agenda:["3 open critical roles — Membership, Product, CGO","Volunteer pipeline + recruitment funnel","2026 talent strategy + Q2 gaps"]},
  {id:"m12",date:"2026-04-17",sh:17,sm:0,eh:18,em:0,label:"Apr 17",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:4,agenda:["CEO welcome + chapter update","New member introductions","Upcoming events preview"]},
  {id:"m13",date:"2026-04-19",sh:9,sm:0,eh:11,em:0,label:"Apr 19",dow:"Sun",title:"Ops Leaders Monthly",person:"All Ops Leaders + Volunteers",type:"ops",status:"confirmed",month:4,agenda:["CEO intro to Ops Leaders","2025 dept accomplishments","2026 plans + priorities","Cross-functional action items"]},
  {id:"m14",date:"2026-04-20",sh:10,sm:0,eh:10,em:30,label:"Apr 20",dow:"Mon",title:"1:1 — Anup Deshpande",person:"President",type:"board",status:"proposed",month:4,agenda:["Introduction","Presidential priorities 2026","CEO-President collaboration model"]},
  {id:"m15",date:"2026-04-20",sh:11,sm:0,eh:11,em:30,label:"Apr 20",dow:"Mon",title:"1:1 — Mahesh Deshpande",person:"Treasurer",type:"board",status:"proposed",month:4,agenda:["Introduction","Finance oversight priorities","Treasurer-CEO coordination"]},
  {id:"m16",date:"2026-04-21",sh:10,sm:0,eh:10,em:30,label:"Apr 21",dow:"Tue",title:"1:1 — Sara Abolhassani",person:"Chief Admin Officer",type:"board",status:"proposed",month:4,agenda:["Introduction","Administrative scope","CEO-CAO interface"]},
  {id:"m17",date:"2026-04-22",sh:10,sm:0,eh:10,em:30,label:"Apr 22",dow:"Wed",title:"1:1 — Vijay Ratthinam",person:"Director at Large",type:"board",status:"proposed",month:4,agenda:["Introduction","Focus areas + expertise","Collaboration 2026"]},
  {id:"m18",date:"2026-04-23",sh:10,sm:0,eh:10,em:30,label:"Apr 23",dow:"Thu",title:"1:1 — Stephanie Salazar",person:"Director at Large",type:"board",status:"proposed",month:4,agenda:["Introduction","Stephanie's focus areas","Collaboration opportunities"]},
  {id:"m19",date:"2026-04-24",sh:17,sm:0,eh:18,em:0,label:"Apr 24",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:4,agenda:["Chapter roadmap overview","Member benefits walkthrough","Open Q&A with CEO"]},
  {id:"m20",date:"2026-04-27",sh:10,sm:0,eh:10,em:30,label:"Apr 27",dow:"Mon",title:"1:1 — Emily Zubritsky",person:"Director at Large",type:"board",status:"proposed",month:4,agenda:["Introduction","Emily's focus areas","Collaboration opportunities"]},
  {id:"m21",date:"2026-04-30",sh:10,sm:0,eh:10,em:30,label:"Apr 30",dow:"Thu",title:"1:1 — Sneha Gogia",person:"Next-Gen Leader",type:"board",status:"proposed",month:4,agenda:["Introduction","Next-Gen program goals","Student pipeline strategy"]},
  {id:"m22",date:"2026-05-01",sh:17,sm:0,eh:18,em:0,label:"May 1",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:5,agenda:["CEO + team intros","May events calendar preview","Member engagement opportunities"]},
  {id:"m23",date:"2026-05-04",sh:10,sm:0,eh:11,em:0,label:"May 4",dow:"Mon",title:"1:1 — Ina Acuna",person:"VP Sustainability",type:"p2",status:"proposed",month:5,agenda:["2025 sustainability accomplishments","2026 goals + initiatives","Chapter events integration"]},
  {id:"m24",date:"2026-05-05",sh:10,sm:0,eh:11,em:0,label:"May 5",dow:"Tue",title:"1:1 — Misha Rubesch",person:"VP Mentorship",type:"p2",status:"proposed",month:5,agenda:["Mentorship 2025 — participation + outcomes","2026 cohort plans","Connection to membership retention"]},
  {id:"m25",date:"2026-05-06",sh:10,sm:0,eh:11,em:0,label:"May 6",dow:"Wed",title:"1:1 — Rahul Sridhar",person:"Bangalore Career/Quest",type:"p2",status:"proposed",month:5,agenda:["Career/Quest overview + 2025 outcomes","2026 plans","Global chapter collaboration"]},
  {id:"m26",date:"2026-05-07",sh:10,sm:0,eh:11,em:0,label:"May 7",dow:"Thu",title:"1:1 — Marie Spark",person:"PMI Student Club",type:"p2",status:"proposed",month:5,agenda:["Student Club 2025 — membership + activities","2026 student pipeline","Professional member partnership"]},
  {id:"m27",date:"2026-05-08",sh:17,sm:0,eh:18,em:0,label:"May 8",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:5,agenda:["Mentorship program intro","PMI certification pathways","Networking"]},
  {id:"m28",date:"2026-05-11",sh:17,sm:0,eh:18,em:0,label:"May 11",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:5,agenda:["CEO 30-day community update","Open Q&A","PD Day preview"]},
  {id:"m29",date:"2026-05-14",sh:10,sm:0,eh:11,em:0,label:"May 14",dow:"Thu",title:"PD Day Planning Session",person:"Dhruti + Arjun + Maz",type:"ops",status:"proposed",month:5,agenda:["Confirm date, venue, format","Speaker + session lineup","Sponsor tie-ins + PDU credits","Marketing launch plan"]},
  {id:"m30",date:"2026-05-15",sh:17,sm:0,eh:18,em:0,label:"May 15",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:5,agenda:["Partnership + sponsor spotlight","Career resources for members","Community feedback session"]},
  {id:"m31",date:"2026-05-18",sh:17,sm:0,eh:18,em:0,label:"May 18",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:5,agenda:["Meet the board — spotlight","Chapter committees overview","How to get involved"]},
  {id:"m32",date:"2026-05-22",sh:17,sm:0,eh:18,em:0,label:"May 22",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:5,agenda:["Student Club + Next-Gen spotlight","Early career networking","PMI exam prep resources"]},
  {id:"m33",date:"2026-05-25",sh:17,sm:0,eh:18,em:0,label:"May 25",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:5,agenda:["Chapter mid-year check-in","Member survey results","Q3 preview"]},
  {id:"m34",date:"2026-05-26",sh:10,sm:0,eh:11,em:30,label:"May 26",dow:"Tue",title:"60-Day CEO Strategic Review",person:"Board + Leadership",type:"ops",status:"proposed",month:5,agenda:["60-day accomplishment summary","Outstanding gaps + open items","H2 2026 strategic priorities","Board alignment + OKR setting"]},
  {id:"m35",date:"2026-05-29",sh:17,sm:0,eh:18,em:0,label:"May 29",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:5,agenda:["June events preview","Volunteer opportunities","Chapter recognition program"]},
  {id:"m36",date:"2026-06-01",sh:17,sm:0,eh:18,em:0,label:"Jun 1",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["Q2 chapter highlights + CEO report","Member achievements spotlight","Q3 program calendar launch"]},
  {id:"m37",date:"2026-06-05",sh:17,sm:0,eh:18,em:0,label:"Jun 5",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["PD Day debrief + feedback","Summer events preview","New member onboarding pathway"]},
  {id:"m38",date:"2026-06-08",sh:17,sm:0,eh:18,em:0,label:"Jun 8",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["Mentorship mid-cycle check","Sponsor spotlight session","Networking + community building"]},
  {id:"m39",date:"2026-06-10",sh:9,sm:0,eh:11,em:0,label:"Jun 10",dow:"Wed",title:"Ops Leaders Monthly",person:"All Ops + Volunteers",type:"ops",status:"proposed",month:6,agenda:["Q2 department reviews","H2 planning inputs","Budget mid-year review","Volunteer recognition prep"]},
  {id:"m40",date:"2026-06-12",sh:17,sm:0,eh:18,em:0,label:"Jun 12",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["Partnership + corporate sponsor networking","PMI global news + chapter updates","Open Q&A with CEO"]},
  {id:"m41",date:"2026-06-15",sh:17,sm:0,eh:18,em:0,label:"Jun 15",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["Leadership + volunteer spotlight","Career development workshop intro","Community building"]},
  {id:"m42",date:"2026-06-17",sh:10,sm:0,eh:12,em:0,label:"Jun 17",dow:"Wed",title:"90-Day CEO Strategic Review",person:"Board + Full Leadership",type:"ops",status:"proposed",month:6,agenda:["90-day CEO accomplishments + metrics","Org chart + open roles status","H2 2026 strategic plan presentation","Board alignment + OKR setting"]},
  {id:"m43",date:"2026-06-19",sh:17,sm:0,eh:18,em:0,label:"Jun 19",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["Mid-year member survey results","Sustainability + community impact","Networking mixer"]},
  {id:"m44",date:"2026-06-22",sh:17,sm:0,eh:18,em:0,label:"Jun 22",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["Chapter governance overview","Board roles + how to contribute","Q3 volunteer opportunities"]},
  {id:"m45",date:"2026-06-26",sh:17,sm:0,eh:18,em:0,label:"Jun 26",dow:"Fri",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["Q2 closing celebration","Member recognition + achievements","Q3 kickoff preview"]},
  {id:"m46",date:"2026-06-29",sh:17,sm:0,eh:18,em:0,label:"Jun 29",dow:"Mon",title:"New Member Evening",person:"Open — new chapter members",type:"community",status:"proposed",month:6,agenda:["CEO 90-day community message","July events preview","Open strategy Q&A"]},
];

const CL_SECTIONS=[
  {id:"access",icon:"🔐",title:"Access & Systems Setup",color:"#1a3a5c",items:[
    {id:"a1",text:"Set up CEO chapter email (ceo@pmisfbac.org)"},
    {id:"a2",text:"Okta SSO login for chapter systems"},
    {id:"a3",text:"Chapter systems (PNF) — CEO access level"},
    {id:"a4",text:"WhatsApp Board Group — add CEO"},
    {id:"a5",text:"RAMP system onboarding"},
    {id:"a6",text:"Henry (IT) — shared drives + board portal"},
  ]},
  {id:"priority",icon:"⚡",title:"Priority 1 Meetings — April",color:"#b34a00",items:[
    {id:"p1",text:"Maz Vaziri — Partnership (WEAK AREA)"},
    {id:"p2",text:"Jocelyn Sequeira — CFO succession (URGENT: departing)"},
    {id:"p3",text:"Henry Lacson + Yuh-Boh Feng — IT + Legal access"},
    {id:"p4",text:"Dhruti Joshi — Program Officer + PD Day (URGENT)"},
    {id:"p5",text:"Arjun Patepermal — Marketing quality reset (8-week SLA unacceptable)"},
    {id:"p6",text:"Mo Vemulapali — VP Talent + 3 open roles"},
  ]},
  {id:"board",icon:"🏛",title:"Board 1:1s — 30 Days",color:"#1a4a8a",items:[
    {id:"b1",text:"Seyi Oshinowo ✓ Apr 3"},
    {id:"b2",text:"Anup Deshpande — President"},
    {id:"b3",text:"Mahesh Deshpande — Treasurer"},
    {id:"b4",text:"Sara Abolhassani — Chief Admin Officer"},
    {id:"b5",text:"Vijay Ratthinam — Director at Large"},
    {id:"b6",text:"Stephanie Salazar — Director at Large"},
    {id:"b7",text:"Emily Zubritsky — Director at Large"},
    {id:"b8",text:"Sneha Gogia — Next-Gen Leader"},
    {id:"b9",text:"Jocelyn Sequeira — Director at Large"},
  ]},
  {id:"finance",icon:"💰",title:"Finance",color:"#1a6b3c",items:[
    {id:"f1",text:"Define CFO role criteria + job description before search"},
    {id:"f2",text:"Review 2025 budget actuals"},
    {id:"f3",text:"Review 2026 approved budget + YTD spend"},
    {id:"f4",text:"Review reserve fund policy + balance"},
    {id:"f5",text:"Update bank signatories to include CEO"},
    {id:"f6",text:"Review outstanding vendor contracts + invoices"},
    {id:"f7",text:"Confirm CEO payment approval thresholds"},
  ]},
  {id:"partnership",icon:"🤝",title:"Partnership — Rebuild",color:"#7a2a00",items:[
    {id:"pt1",text:"Meet Maz Vaziri — full partner status assessment"},
    {id:"pt2",text:"Review active sponsor agreements + expiry dates"},
    {id:"pt3",text:"Identify lapsed sponsors + build outreach plan"},
    {id:"pt4",text:"Define partnership tiers + value propositions"},
    {id:"pt5",text:"Align sponsor strategy with PD Day + event calendar"},
  ]},
  {id:"mktg",icon:"📣",title:"Marketing — Quality Reset",color:"#7a1a7a",items:[
    {id:"mk1",text:"Brand audit — website, social, newsletter, event materials"},
    {id:"mk2",text:"Define new website SLA (8 weeks is unacceptable — target <1 week)"},
    {id:"mk3",text:"CEO announcement — draft + publish via Vijay"},
    {id:"mk4",text:"Update chapter website with CEO bio + photo"},
    {id:"mk5",text:"Define CEO approval workflow for all external comms"},
  ]},
  {id:"pdday",icon:"🎓",title:"Professional Development Day — URGENT",color:"#2d5986",items:[
    {id:"pd1",text:"Confirm PD Day date, venue, format (in-person / hybrid)"},
    {id:"pd2",text:"Identify + confirm external speaker or internal facilitator"},
    {id:"pd3",text:"Define theme (AI in PM / Leadership / Agile / Sustainability)"},
    {id:"pd4",text:"Assign event lead + assign cross-functional team"},
    {id:"pd5",text:"Develop sponsor + partner tie-in for PD Day"},
    {id:"pd6",text:"Confirm PDU credits structure for attendees"},
    {id:"pd7",text:"Launch marketing + registration"},
  ]},
  {id:"ops",icon:"⚙️",title:"Operations & Governance",color:"#1a5252",items:[
    {id:"o1",text:"Review chapter bylaws"},
    {id:"o2",text:"Review PMI Chapter Charter + compliance requirements"},
    {id:"o3",text:"Review 2025–2026 Strategic Plan"},
    {id:"o4",text:"Collect 2025 accomplishments from all Ops Leaders"},
    {id:"o5",text:"Understand volunteer management structure"},
    {id:"o6",text:"Review 2026 event calendar"},
    {id:"o7",text:"Understand PMI Global reporting cadence (quarterly + annual)"},
  ]},
];

const TREE={id:"ceo",name:"Maria Boukhval",role:"CEO · PMI SFBAC",type:"ceo",
  children:[
    {id:"maz",  name:"Maz Vaziri",       role:"VP Partnership",      type:"p1",   tag:"⚡ Apr"},
    {id:"joc",  name:"Jocelyn Sequeira", role:"CFO",                 type:"urgent",tag:"⚠ Departing",children:[
      {id:"a4c", name:"A4C",            role:"Accounting & Bookkeeping",type:"ext",tag:"External"},
      {id:"marj",name:"Marjorie Jones", role:"Tax Services",           type:"ext",tag:"External"},
      {id:"yuh", name:"Yuh-Boh Feng",   role:"Audit & Legal",          type:"ext",tag:"External"},
    ]},
    {id:"henry",name:"Henry Lacson",     role:"VP IT Liaison",        type:"p1",   tag:"⚡ Apr"},
    {id:"ina",  name:"Ina Acuna",        role:"VP Sustainability",    type:"p2",   tag:"May",children:[
      {id:"sam",name:"Samantha Moy",role:"Sustainability",type:"norm"},
    ]},
    {id:"misha",name:"Misha Rubesch",    role:"VP Mentorship",        type:"p2",   tag:"May",children:[
      {id:"memb",name:"⟨ OPEN ⟩",    role:"Membership Chair",  type:"open",tag:"Vacant"},
      {id:"jen", name:"Jennifer L-A.",  role:"Mentorship Team",   type:"norm"},
    ]},
    {id:"cpo",  name:"⟨ OPEN ⟩",         role:"Chief Program Officer",type:"open", tag:"Vacant",children:[
      {id:"ng",  name:"⟨ OPEN ⟩",   role:"Next-Gen Leader",      type:"open",tag:"Vacant"},
      {id:"marie",name:"Marie Spark",role:"PMI Student Club",     type:"norm"},
      {id:"rahul",name:"Rahul Sridhar",role:"Bangalore Career/Quest",type:"norm"},
    ]},
    {id:"arjun",name:"Arjun Patepermal", role:"Marketing & Branding", type:"p1",   tag:"⚡ Apr ⚠",children:[
      {id:"prachi",name:"Prachi Joshi",role:"Professional Dev.",type:"norm"},
    ]},
    {id:"mo",   name:"Mo Vemulapali",    role:"VP Talent Mgmt",      type:"p1",   tag:"⚡ Apr",children:[
      {id:"spand",name:"Spandana A.", role:"Talent Team",        type:"norm"},
      {id:"mary", name:"Mary Paitros",role:"Volunteer Mgmt",     type:"norm"},
      {id:"prod", name:"⟨ OPEN ⟩",   role:"Product Management", type:"open",tag:"Vacant"},
    ]},
  ]
};

const BOARD=[
  {name:"Anup Deshpande",   role:"President"},
  {name:"Mahesh Deshpande", role:"Treasurer"},
  {name:"Sara Abolhassani", role:"Chief Admin Officer"},
  {name:"⟨ TBD ⟩",          role:"Chief Governance Officer",open:true},
  {name:"Sneha Gogia",      role:"Next-Gen Leader"},
  {name:"Dhruti Joshi",     role:"Director at Large"},
  {name:"Seyi Oshinowo",    role:"Director at Large",met:true},
  {name:"Vijay Ratthinam",  role:"Director at Large"},
  {name:"Stephanie Salazar",role:"Director at Large"},
  {name:"Jocelyn Sequeira", role:"Director at Large / CFO"},
  {name:"Emily Zubritsky",  role:"Director at Large"},
];

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App(){
  const [page,setPage]=useState("dash");
  const [done,setDone]=useState({});
  const [notes,setNotes]=useState({});
  const [openM,setOpenM]=useState(null);
  const [board,setBoard]=useState(BOARD.map(b=>({...b})));
  const [mMonth,setMMonth]=useState(4);
  const [mFilter,setMFilter]=useState("all");
  const [clChecked,setClChecked]=useState({});
  const [clOpen,setClOpen]=useState({access:true});
  const [orgColl,setOrgColl]=useState(new Set());
  const [orgInfo,setOrgInfo]=useState(null);
  const [orgHov,setOrgHov]=useState(null);
  const [lines,setLines]=useState([]);
  const innerRef=useRef(null);
  const nRefs=useRef({});

  const S={background:"linear-gradient(150deg,#050c1a 0%,#07111e 100%)",minHeight:"100vh",fontFamily:FF,color:"#dde8f4",padding:"14px 12px"};

  const Pill=({t,label})=>{const c=TC[t]||TC.ops;return<span style={{fontSize:9,padding:"2px 7px",borderRadius:8,background:c.bg,border:`1px solid ${c.bdr}`,color:c.txt,whiteSpace:"nowrap"}}>{label||c.lbl}</span>;};

  const Nav=()=>(
    <div style={{display:"flex",gap:4,marginBottom:14,borderBottom:"1px solid rgba(255,255,255,0.05)",paddingBottom:10,flexWrap:"wrap"}}>
      {[["dash","Dashboard"],["meetings","90-Day Planner"],["onboard","Onboarding"],["org","Org Chart"]].map(([k,l])=>(
        <button key={k} onClick={()=>setPage(k)} style={{padding:"5px 13px",borderRadius:7,border:`1px solid ${page===k?"rgba(100,160,255,.35)":"rgba(255,255,255,.06)"}`,background:page===k?"rgba(58,122,212,.12)":"transparent",color:page===k?"#88c0f8":"#3a5a7a",cursor:"pointer",fontSize:12,fontFamily:FF}}>{l}</button>
      ))}
      <div style={{marginLeft:"auto",fontSize:10,color:"#0e1e32",alignSelf:"center"}}>PMI SFBAC · CEO Hub 2026</div>
    </div>
  );

  // ── DASHBOARD ──────────────────────────────────────────────────────────────
  const Dash=()=>{
    const tot=M.length,conf=M.filter(m=>m.status==="confirmed").length,comm=M.filter(m=>m.type==="community").length;
    const metC=board.filter(b=>b.met&&!b.open).length;
    const totCl=CL_SECTIONS.reduce((a,s)=>a+s.items.length,0);
    const doneCl=Object.values(clChecked).filter(Boolean).length;
    return(
      <div>
        <div style={{marginBottom:12}}>
          <div style={{fontSize:9,letterSpacing:4,color:"#0e1e32",textTransform:"uppercase",marginBottom:2}}>PMI San Francisco Bay Area Chapter</div>
          <h1 style={{fontSize:20,fontWeight:"normal",margin:"0 0 1px",color:"#e0ecfa"}}>CEO Operations Hub</h1>
          <div style={{fontSize:11,color:"#1a3a5a"}}>Maria Boukhval · April – June 2026 · 90-Day Onboarding</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:7,marginBottom:12}}>
          {[{v:tot,l:"Total meetings",c:"#4a8ef0"},{v:conf,l:"Confirmed",c:"#3aaa6a"},{v:comm,l:"New member evenings",c:"#30b8b8"},{v:`${metC}/${board.filter(b=>!b.open).length}`,l:"Board met",c:"#9070d8"}].map(s=>(
            <div key={s.l} style={{background:"rgba(255,255,255,.025)",border:"1px solid rgba(255,255,255,.05)",borderRadius:7,padding:"9px 11px"}}>
              <div style={{fontSize:20,fontWeight:"bold",color:s.c,lineHeight:1}}>{s.v}</div>
              <div style={{fontSize:9,color:"#0e1e30",letterSpacing:1,textTransform:"uppercase",marginTop:2}}>{s.l}</div>
            </div>
          ))}
        </div>
        <div style={{background:"rgba(160,40,20,.08)",border:"1px solid rgba(200,60,30,.18)",borderRadius:7,padding:"7px 12px",marginBottom:7,fontSize:12,color:"#d06040"}}>
          ⚠ <b>Apr 9 conflict</b> — Board-Ops Sync vs. Swisstex SF · Request recording from Seyi; send written update in advance
        </div>
        <div style={{background:"rgba(180,120,0,.07)",border:"1px solid rgba(200,150,0,.14)",borderRadius:7,padding:"7px 12px",marginBottom:14,fontSize:12,color:"#a08020"}}>
          ⚡ <b>This week:</b> Maz (Partnership weak) · Jocelyn (CFO departure urgent) · Henry+Yuh-Boh (access needed now) · Arjun (8-week SLA unacceptable) · Mo (3 open roles)
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
          <div style={{background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.05)",borderRadius:8,padding:"11px 13px"}}>
            <div style={{fontSize:9,letterSpacing:2,color:"#0e1e30",textTransform:"uppercase",marginBottom:7}}>Onboarding progress</div>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:5}}>
              <div style={{flex:1,height:6,background:"rgba(255,255,255,.06)",borderRadius:4,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${Math.round(doneCl/totCl*100)}%`,background:"linear-gradient(90deg,#3a8fd4,#3aaa6a)",borderRadius:4,transition:"width .4s"}}/>
              </div>
              <span style={{fontSize:11,color:"#3aaa6a",fontFamily:"monospace"}}>{doneCl}/{totCl}</span>
            </div>
            <div style={{fontSize:10,color:"#1a3a5a"}}>{Math.round(doneCl/totCl*100)}% complete · click Onboarding tab to manage</div>
          </div>
          <div style={{background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.05)",borderRadius:8,padding:"11px 13px"}}>
            <div style={{fontSize:9,letterSpacing:2,color:"#0e1e30",textTransform:"uppercase",marginBottom:7}}>New member evenings — Mon + Fri 5–6 PM PDT</div>
            <div style={{fontSize:14,fontWeight:"bold",color:"#30b8b8",lineHeight:1,marginBottom:3}}>{comm} sessions</div>
            <div style={{fontSize:10,color:"#1a3a5a"}}>Apr: {M.filter(m=>m.type==="community"&&m.month===4).length} · May: {M.filter(m=>m.type==="community"&&m.month===5).length} · Jun: {M.filter(m=>m.type==="community"&&m.month===6).length}</div>
          </div>
        </div>

        <div style={{background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.05)",borderRadius:8,padding:"11px 13px"}}>
          <div style={{fontSize:9,letterSpacing:2,color:"#0e1e32",textTransform:"uppercase",marginBottom:7}}>Board 1:1 tracker — {board.filter(b=>b.met&&!b.open).length}/{board.filter(b=>!b.open).length} · click to toggle</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:3}}>
            {board.map(m=>(
              <div key={m.name} onClick={()=>!m.open&&setBoard(p=>p.map(b=>b.name===m.name?{...b,met:!b.met}:b))} style={{display:"flex",alignItems:"center",gap:7,padding:"5px 7px",borderRadius:5,cursor:m.open?"default":"pointer",opacity:m.open?.35:1,background:m.met?"rgba(42,160,80,.07)":"transparent"}}>
                <div style={{width:13,height:13,borderRadius:3,border:`1.5px solid ${m.met?"#3aaa6a":m.open?"#1a4a2a":"rgba(255,255,255,.1)"}`,background:m.met?"#3aaa6a":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  {m.met&&<span style={{color:"#fff",fontSize:8}}>✓</span>}
                </div>
                <div><div style={{fontSize:11,color:m.met?"#5ad080":"#607888"}}>{m.name}</div><div style={{fontSize:9,color:"#0e2030"}}>{m.role}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ── 90-DAY MEETING PLANNER ─────────────────────────────────────────────────
  const Meetings=()=>{
    const months=[{v:4,l:"April"},{v:5,l:"May"},{v:6,l:"June"}];
    const types=["all","board","p1","p2","ops","community","transition","conflict"];
    const filtered=M.filter(m=>m.month===mMonth&&(mFilter==="all"||m.type===mFilter));
    const communityCount=M.filter(m=>m.month===mMonth&&m.type==="community").length;
    return(
      <div>
        <div style={{display:"flex",gap:5,marginBottom:10}}>
          {months.map(({v,l})=>(
            <button key={v} onClick={()=>setMMonth(v)} style={{padding:"5px 14px",borderRadius:7,border:`1px solid ${mMonth===v?"rgba(100,160,255,.35)":"rgba(255,255,255,.06)"}`,background:mMonth===v?"rgba(58,122,212,.12)":"transparent",color:mMonth===v?"#88c0f8":"#2a4a6a",cursor:"pointer",fontSize:12,fontFamily:FF}}>{l} {mMonth===v&&`(${M.filter(m=>m.month===v).length})`}</button>
          ))}
          {communityCount>0&&<div style={{marginLeft:"auto",fontSize:11,color:"#30b8b8",alignSelf:"center"}}>🌙 {communityCount}× Mon+Fri 5–6 PM new member evenings</div>}
        </div>
        <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:12}}>
          {types.map(t=>{
            const c=TC[t];const act=mFilter===t;
            return<button key={t} onClick={()=>setMFilter(t)} style={{padding:"3px 9px",borderRadius:10,border:`1px solid ${act?(c?.bdr||"rgba(100,160,255,.35)"):"rgba(255,255,255,.05)"}`,background:act?(c?.bg||"rgba(58,122,212,.1)"):"transparent",color:act?(c?.txt||"#88c0f8"):"#1a3a5a",cursor:"pointer",fontSize:10,fontFamily:FF}}>{t==="all"?"All types":c?.lbl||t}</button>;
          })}
        </div>
        {filtered.length===0&&<div style={{fontSize:12,color:"#1a3a5a",padding:20,textAlign:"center"}}>No meetings match this filter.</div>}
        {filtered.map(m=>{
          const c=TC[m.type]||TC.ops;const isO=openM===m.id;const isDone=done[m.id];
          const url=gcalUrl(m.title,m.date,m.sh,m.sm||0,m.eh,m.em||0,m.agenda,m.person);
          return(
            <div key={m.id} style={{background:c.bg,border:`1px solid ${c.bdr}44`,borderLeft:`3px solid ${c.bdr}`,borderRadius:9,marginBottom:7,opacity:isDone?.5:1}}>
              <div style={{display:"flex",alignItems:"center",gap:8,padding:"9px 12px",cursor:"pointer"}} onClick={()=>setOpenM(isO?null:m.id)}>
                <div onClick={e=>{e.stopPropagation();setDone(p=>({...p,[m.id]:!p[m.id]}))}} style={{width:14,height:14,borderRadius:3,border:`1.5px solid ${isDone?"#3aaa6a":"rgba(255,255,255,.12)"}`,background:isDone?"#3aaa6a":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  {isDone&&<span style={{color:"#fff",fontSize:9}}>✓</span>}
                </div>
                <div style={{minWidth:40,fontSize:10,color:c.bdr,fontFamily:"monospace",fontWeight:"bold"}}>{m.dow}</div>
                <div style={{minWidth:38,fontSize:10,color:"#2a5a7a",fontFamily:"monospace"}}>{m.label}</div>
                <div style={{minWidth:72,fontSize:10,color:"#1a3a5a",fontFamily:"monospace"}}>{m.sh}:{String(m.sm||0).padStart(2,"0")}–{m.eh}:{String(m.em||0).padStart(2,"0")}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:12,color:isDone?"#2a4a5a":"#c0d8f0",fontWeight:"bold"}}>{m.title}</div>
                  <div style={{fontSize:10,color:"#2a4a5a"}}>{m.person}</div>
                </div>
                <Pill t={m.type}/>
                {m.status==="confirmed"&&<span style={{fontSize:9,padding:"2px 6px",borderRadius:7,background:"rgba(42,160,80,.1)",border:"1px solid rgba(42,160,80,.2)",color:"#5ad080"}}>✓</span>}
                <span style={{color:"#0e2030",fontSize:11}}>{isO?"▾":"▸"}</span>
              </div>
              {isO&&(
                <div style={{padding:"0 12px 11px",borderTop:`1px solid ${c.bdr}22`}}>
                  <div style={{display:"flex",gap:8,marginTop:8,marginBottom:8}}>
                    <a href={url} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={{fontSize:10,padding:"4px 10px",borderRadius:6,background:"rgba(66,133,244,.14)",color:"#7ab8f4",border:"1px solid rgba(66,133,244,.22)",textDecoration:"none"}}>+ Add to Google Calendar</a>
                    {m.link&&<a href={m.link} target="_blank" rel="noreferrer" style={{fontSize:10,padding:"4px 10px",borderRadius:6,background:"rgba(42,120,60,.1)",color:"#5ad080",border:"1px solid rgba(42,120,60,.2)",textDecoration:"none"}}>🔗 Join Meeting</a>}
                  </div>
                  <div style={{fontSize:9,color:"#0e2030",textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>Agenda</div>
                  {m.agenda.map((a,i)=><div key={i} style={{fontSize:11.5,color:"#8ab0cc",padding:"3px 0 3px 8px",borderLeft:`2px solid ${c.bdr}44`,marginBottom:2}}>{a}</div>)}
                  <div style={{marginTop:8}}>
                    <div style={{fontSize:9,color:"#0e2030",textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>Meeting notes</div>
                    <textarea value={notes[m.id]||""} onChange={e=>setNotes(p=>({...p,[m.id]:e.target.value}))} placeholder="Prep notes, action items, outcomes…" style={{width:"100%",minHeight:40,background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.06)",borderRadius:5,color:"#6a8a9a",fontSize:11,padding:"5px 7px",resize:"vertical",fontFamily:FF,boxSizing:"border-box"}}/>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // ── ONBOARDING CHECKLIST ───────────────────────────────────────────────────
  const Onboard=()=>{
    const tot=CL_SECTIONS.reduce((a,s)=>a+s.items.length,0);
    const don=Object.values(clChecked).filter(Boolean).length;
    const pct=Math.round(don/tot*100);
    return(
      <div>
        <div style={{background:"rgba(255,255,255,.025)",border:"1px solid rgba(255,255,255,.06)",borderRadius:9,padding:"14px 16px",marginBottom:12}}>
          <div style={{fontSize:11,color:"#2a4a7a",marginBottom:8}}>CEO Onboarding Progress · Maria Boukhval · 2026</div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{flex:1,height:8,background:"rgba(255,255,255,.06)",borderRadius:6,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${pct}%`,background:"linear-gradient(90deg,#3a8fd4,#7ec8a0)",borderRadius:6,transition:"width .4s"}}/>
            </div>
            <span style={{fontSize:12,color:"#3aaa6a",fontFamily:"monospace"}}>{don}/{tot}</span>
            <span style={{fontSize:12,color:"#3a8fd4",fontFamily:"monospace"}}>{pct}%</span>
          </div>
        </div>
        {CL_SECTIONS.map(s=>{
          const sC=s.items.filter(i=>clChecked[i.id]).length;const isO=clOpen[s.id];
          return(
            <div key={s.id} style={{background:"rgba(255,255,255,.018)",border:"1px solid rgba(255,255,255,.055)",borderLeft:`3px solid ${s.color}`,borderRadius:9,marginBottom:7,overflow:"hidden"}}>
              <button onClick={()=>setClOpen(p=>({...p,[s.id]:!p[s.id]}))} style={{width:"100%",background:"transparent",border:"none",padding:"10px 13px",cursor:"pointer",display:"flex",alignItems:"center",gap:9,textAlign:"left",color:"#dde8f4",fontFamily:FF}}>
                <span style={{fontSize:16}}>{s.icon}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:"bold",color:"#fff"}}>{s.title}</div>
                </div>
                <span style={{fontSize:11,color:sC===s.items.length?"#3aaa6a":"#2a4a6a",fontFamily:"monospace",marginRight:6}}>{sC}/{s.items.length}</span>
                <span style={{color:"#1a3a5a",fontSize:12}}>{isO?"▾":"▸"}</span>
              </button>
              {isO&&(
                <div style={{padding:"0 13px 10px"}}>
                  {s.items.map(item=>(
                    <div key={item.id} onClick={()=>setClChecked(p=>({...p,[item.id]:!p[item.id]}))} style={{display:"flex",alignItems:"center",gap:9,padding:"7px 0",borderBottom:"1px solid rgba(255,255,255,.03)",cursor:"pointer",opacity:clChecked[item.id]?.45:1}}>
                      <div style={{width:15,height:15,borderRadius:3,border:`1.5px solid ${clChecked[item.id]?s.color:"rgba(255,255,255,.15)"}`,background:clChecked[item.id]?s.color:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .15s"}}>
                        {clChecked[item.id]&&<span style={{color:"#fff",fontSize:9}}>✓</span>}
                      </div>
                      <span style={{fontSize:12.5,color:clChecked[item.id]?"#2a4a5a":"#b8d0e4",textDecoration:clChecked[item.id]?"line-through":"none"}}>{item.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // ── ORG CHART ──────────────────────────────────────────────────────────────
  useEffect(()=>{
    const inner=innerRef.current;if(!inner)return;
    const ir=inner.getBoundingClientRect(),nl=[];
    const collect=node=>{
      if(!node.children?.length||orgColl.has(node.id))return;
      const pEl=nRefs.current[node.id];if(!pEl)return;
      const pr=pEl.getBoundingClientRect();
      const px=pr.left-ir.left+pr.width/2,py=pr.bottom-ir.top;
      node.children.forEach(ch=>{
        const cEl=nRefs.current[ch.id];if(!cEl)return;
        const cr=cEl.getBoundingClientRect();
        const cx=cr.left-ir.left+cr.width/2,cy=cr.top-ir.top;
        nl.push({k:`${node.id}>${ch.id}`,x1:px,y1:py,x2:cx,y2:cy,col:NC[ch.type]?.bdr||"#243850"});
        collect(ch);
      });
    };
    collect(TREE);
    setLines(p=>JSON.stringify(p)===JSON.stringify(nl)?p:nl);
  });

  const NodeCard=({node})=>{
    const c=NC[node.type]||NC.norm,hasK=node.children?.length>0,isC=orgColl.has(node.id),isH=orgHov===node.id;
    return(
      <div ref={el=>{if(el)nRefs.current[node.id]=el;}}
        onClick={e=>{e.stopPropagation();hasK?setOrgColl(p=>{const s=new Set(p);s.has(node.id)?s.delete(node.id):s.add(node.id);return s;}):setOrgInfo(orgInfo?.id===node.id?null:node);}}
        onMouseEnter={()=>setOrgHov(node.id)} onMouseLeave={()=>setOrgHov(null)}
        style={{width:122,minHeight:50,boxSizing:"border-box",background:isH?c.bdr+"22":c.bg,border:`1px solid ${isH?c.bdr:c.bdr+"55"}`,borderTop:`2.5px solid ${c.bdr}`,borderRadius:8,padding:"6px 7px",cursor:"pointer",display:"flex",flexDirection:"column",justifyContent:"center",textAlign:"center",userSelect:"none",position:"relative",transition:"all .12s",flexShrink:0}}>
        {node.tag&&<div style={{fontSize:7,color:c.nc+"77",marginBottom:2,letterSpacing:.4}}>{node.tag}</div>}
        <div style={{fontSize:10,color:c.nc,fontWeight:"bold",lineHeight:1.3}}>{node.name}</div>
        <div style={{fontSize:8.5,color:c.rc,lineHeight:1.3,marginTop:1}}>{node.role}</div>
        {hasK&&<div style={{position:"absolute",bottom:2,right:4,fontSize:7.5,color:c.bdr}}>{isC?`▸${node.children.length}`:"▾"}</div>}
      </div>
    );
  };

  const Branch=({node})=>{
    const isC=orgColl.has(node.id),showK=node.children?.length>0&&!isC;
    return(
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0}}>
        <NodeCard node={node}/>
        {showK&&<div style={{display:"flex",flexDirection:"row",alignItems:"flex-start",gap:8,marginTop:44}}>{node.children.map(ch=><Branch key={ch.id} node={ch}/>)}</div>}
      </div>
    );
  };

  const Org=()=>{
    const infoC=orgInfo?NC[orgInfo.type]||NC.norm:null;
    return(
      <div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
          <button onClick={()=>setOrgColl(new Set())} style={{padding:"4px 11px",borderRadius:6,border:"1px solid rgba(74,142,240,.2)",background:"rgba(74,142,240,.06)",color:"#3a6aaa",cursor:"pointer",fontSize:11,fontFamily:FF}}>Expand all</button>
          <button onClick={()=>setOrgColl(new Set(["joc","ina","misha","cpo","arjun","mo"]))} style={{padding:"4px 11px",borderRadius:6,border:"1px solid rgba(255,255,255,.07)",background:"transparent",color:"#2a3a4a",cursor:"pointer",fontSize:11,fontFamily:FF}}>Collapse all</button>
        </div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10,padding:"6px 9px",background:"rgba(255,255,255,.015)",border:"1px solid rgba(255,255,255,.04)",borderRadius:6}}>
          {[["ceo","CEO"],["p1","Priority 1"],["urgent","⚠ Urgent"],["p2","Priority 2"],["open","Vacant"],["ext","External"],["norm","Team"]].map(([t,l])=>{
            const c=NC[t];return<div key={t} style={{display:"flex",alignItems:"center",gap:4}}><div style={{width:8,height:8,borderRadius:2,background:c.bg,border:`1.5px solid ${c.bdr}`}}/><span style={{fontSize:9,color:c.rc+"aa"}}>{l}</span></div>;
          })}
        </div>
        {orgInfo&&(
          <div style={{marginBottom:10,padding:"9px 13px",background:infoC.bg,border:`1px solid ${infoC.bdr}44`,borderRadius:7}}>
            <div style={{display:"flex",justifyContent:"space-between"}}>
              <div><div style={{fontSize:13,color:infoC.nc,fontWeight:"bold"}}>{orgInfo.name}</div><div style={{fontSize:11,color:infoC.rc,marginTop:2}}>{orgInfo.role}</div></div>
              <button onClick={()=>setOrgInfo(null)} style={{background:"transparent",border:"none",color:"#1a3a5a",cursor:"pointer",fontSize:14,padding:0}}>✕</button>
            </div>
            {orgInfo.type==="p1"&&<div style={{marginTop:6,fontSize:10,color:"#c87028"}}>⚡ Schedule 1:1 in April · See 90-Day Planner</div>}
            {orgInfo.type==="urgent"&&<div style={{marginTop:6,fontSize:10,color:"#d04040"}}>⚠ CFO departure imminent — define role criteria + successor before Apr 11</div>}
            {orgInfo.type==="open"&&<div style={{marginTop:6,fontSize:10,color:"#4a8a50"}}>○ Vacant role — coordinate with Mo Vemulapali (VP Talent) to define criteria + search</div>}
            {orgInfo.type==="p2"&&<div style={{marginTop:6,fontSize:10,color:"#9070d8"}}>Priority 2 — schedule in May after April P1 meetings complete</div>}
            {orgInfo.type==="ext"&&<div style={{marginTop:6,fontSize:10,color:"#4a5878"}}>External provider under CFO. Confirm continuity during CFO transition.</div>}
          </div>
        )}
        <div style={{overflowX:"auto",overflowY:"visible"}}>
          <div ref={innerRef} style={{padding:"16px 20px 60px",display:"inline-flex",position:"relative",minWidth:"100%"}}>
            <svg style={{position:"absolute",top:0,left:0,overflow:"visible",pointerEvents:"none"}} width="1" height="1">
              {lines.map(l=>{const my=l.y1+(l.y2-l.y1)*.45;return<path key={l.k} d={`M${l.x1},${l.y1} C${l.x1},${my} ${l.x2},${my} ${l.x2},${l.y2}`} stroke={l.col} strokeWidth={1} strokeOpacity={.4} fill="none"/>;})}
            </svg>
            <Branch node={TREE}/>
          </div>
        </div>
        <div style={{padding:"9px 12px",background:"rgba(44,80,160,.04)",border:"1px solid rgba(44,80,160,.09)",borderRadius:7,marginBottom:8}}>
          <div style={{fontSize:9,letterSpacing:2,color:"#0e2040",textTransform:"uppercase",marginBottom:5}}>Special Project Committees</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
            {[["Annual Strategy + Budgeting","Q2–Q3"],["Professional Dev Day","Q3–Q4 · URGENT"],["Volunteer Recognition","Q3–Q4"],["Career Day","Q3–Q4"]].map(([n,q])=>(
              <div key={n} style={{fontSize:10,padding:"3px 9px",borderRadius:5,background:"rgba(44,80,160,.06)",border:"1px solid rgba(44,80,160,.1)",color:"#2a4878"}}>{n}<span style={{color:"#3a5a90",marginLeft:4}}>· {q}</span></div>
            ))}
          </div>
        </div>
        <div style={{padding:"9px 12px",background:"rgba(40,100,50,.04)",border:"1px solid rgba(40,100,50,.09)",borderRadius:7}}>
          <div style={{fontSize:9,letterSpacing:2,color:"#0e2a12",textTransform:"uppercase",marginBottom:5}}>Open Roles — coordinate with Mo Vemulapali (VP Talent)</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
            {["Chief Program Officer","Membership Chair","Next-Gen Leader","Product Management","Chief Governance Officer (Board)"].map(r=>(
              <div key={r} style={{fontSize:10,padding:"3px 9px",borderRadius:5,background:"rgba(40,100,50,.07)",border:"1px solid rgba(74,138,80,.18)",color:"#2a5830"}}>○ {r}</div>
            ))}
          </div>
        </div>
        <div style={{marginTop:8,fontSize:9,color:"#0a1820",textAlign:"right"}}>Source: SFBAC Ops Org Proposal 2026 · CEO Hub · April 2026</div>
      </div>
    );
  };

  return(
    <div style={S}>
      <div style={{maxWidth:900,margin:"0 auto"}}>
        <Nav/>
        {page==="dash"     &&<Dash/>}
        {page==="meetings" &&<Meetings/>}
        {page==="onboard"  &&<Onboard/>}
        {page==="org"      &&<Org/>}
      </div>
    </div>
  );
}
