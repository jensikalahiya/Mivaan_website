import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, BarChart3, Monitor, MousePointerClick, Palette, MessageCircle, Check, HeartPulse, Building2, GraduationCap, ShoppingBag, Wallet, Hotel, Cpu, Store, Users, Target, Sparkles, Layers, SlidersHorizontal, Clock, Mail, Phone, MapPin, Instagram, Facebook, Linkedin, Plus, Minus, ChevronLeft, ChevronRight, TrendingUp, Rocket, Share2, Zap, CalendarDays, Play } from "lucide-react";
import "./lower-site.css";

const services = [
  { name:"Digital Marketing", icon:TrendingUp, subtitle:"Grow your brand online", lead:"Grow", headline:"your business online.", text:"Reach the right audience with strategic Google and Meta campaigns, measurable funnels and lead generation.", benefits:[[BarChart3,"More traffic"],[Users,"Better engagement"],[Target,"Higher conversions"],[TrendingUp,"Measurable growth"]] },
  { name:"Website Design", icon:Monitor, subtitle:"Build a stronger online presence", lead:"Build", headline:"a website that works.", text:"Fast, responsive websites built for clarity, credibility and customer action, with CMS-ready and SEO-friendly structure.", benefits:[[Monitor,"Responsive design"],[Layers,"CMS-ready"],[Target,"SEO structure"],[Zap,"Performance"]] },
  { name:"Landing Page Design", icon:Rocket, subtitle:"Turn visitors into customers", lead:"Turn", headline:"clicks into customers.", text:"Convert campaign traffic into enquiries with focused offers, compelling copy and streamlined lead capture.", benefits:[[Target,"Clear offers"],[SlidersHorizontal,"A/B testing"],[Users,"Lead capture"],[MousePointerClick,"Conversion copy"]] },
  { name:"Graphic Design", icon:Palette, subtitle:"Bring your ideas to life", lead:"Make", headline:"your brand stand out.", text:"Create consistent, memorable brand visuals for every campaign, conversation and customer touchpoint.", benefits:[[Palette,"Brand kits"],[Sparkles,"Ad creatives"],[Layers,"Social posts"],[Check,"Sales collateral"]] },
  { name:"Social Media Management", icon:Share2, subtitle:"Connect with your audience", lead:"Build", headline:"a stronger community.", text:"Stay visible and consistent with a reliable content system, community management, reels and performance reporting.", benefits:[[CalendarDays,"Content planning"],[MessageCircle,"Community"],[Play,"Reels & stories"],[BarChart3,"Reporting"]] },
];
const industries = [
  ["Healthcare",HeartPulse,"Patient trust and appointment enquiries"],
  ["Real Estate",Building2,"Property discovery and qualified leads"],
  ["Education",GraduationCap,"Admissions and student engagement"],
  ["E-commerce",ShoppingBag,"Product discovery and conversions"],
  ["Finance",Wallet,"Clear communication and credibility"],
  ["Hospitality",Hotel,"Direct enquiries and brand loyalty"],
  ["Technology & SaaS",Cpu,"Product awareness and demos"],
  ["Local Businesses",Store,"Local visibility and repeat enquiries"],
];
const projectImageBase = "https://scalelotcloudsolution.in/img/new/";
const projects = [
 {name:"DriveWork",sector:"Fleet & mobility SaaS",domain:"drivework.in",desktop:"/images/portfolio/drivework-desktop.jpg",mobile:"/images/portfolio/drivework-mobile.jpg",desc:"A unified platform bringing bookings, fleet operations and finances together for independent drivers and travel agencies.",features:["Trip bookings","Fleet operations","Finance tracking"],tone:"#dfe8f4"},
 {name:"YoKredd",sector:"Travel & hospitality",domain:"www.yokredd.com",desktop:"/images/portfolio/yokredd-current-desktop.jpg",mobile:"/images/portfolio/yokredd-current-mobile.jpg",desc:"A hotel booking platform with member pricing, rewards and a distinctive brand mascot.",features:["Hotel booking","Member pricing","Rewards"],tone:"#f9e3d1"},
 {name:"Fixify Home Services",snapshotOnly:true,sector:"Marketplace",domain:"fixifyhomeservices.com",desktop:"fixify-desktop-720.webp",mobile:"fixify-mobile-300.webp",desc:"A home services marketplace designed around service discovery, upfront pricing and contractor onboarding.",features:["Service marketplace","Upfront pricing","Contractor onboarding"],tone:"#dce9e2"},
 {name:"IMMITrack",sector:"Education & immigration",domain:"applyimmi.scalelotcloudsolution.in",desktop:"/images/portfolio/immitrack-desktop.jpg",mobile:"/images/portfolio/immitrack-mobile.jpg",desc:"An international admissions platform that helps students discover matching courses, check eligibility and track their study-abroad applications.",features:["Course finder","Eligibility matching","Application tracking"],tone:"#e9e0ce"},
 {name:"Aviva Wellness Studio",sector:"Beauty & wellness",domain:"avivaaesthetic.com",desktop:"aviva-desktop.webp",mobile:"aviva-mobile.webp",desc:"A wellness and aesthetics brand website showcasing treatments, bridal services and convenient enquiries.",features:["Treatment menu","Bridal & groom","WhatsApp booking"],tone:"#f0dde3"},
 {name:"Kratos Club",sector:"Lifestyle & leisure",domain:"kratosclub.com",desktop:"kratos-desktop-720.webp",mobile:"kratos-mobile-300.webp",desc:"A digital experience for a premium lifestyle club, bringing memberships, facilities, events and galleries together.",features:["Membership plans","Amenities","Events & galleries"],tone:"#e8ddd0"},
 {name:"Tyohar Tales",sector:"Brand & storytelling",domain:"talestyohar.com",desktop:"tyohar-desktop.webp",mobile:"tyohar-mobile.webp",desc:"A festive gifting brand brought to life with interactive storytelling and handcrafted product collections.",features:["Interactive toran","Scroll storytelling","Product collection"],tone:"#f1ded0"},
 {name:"BEFOED",sector:"Education",domain:"befoed.com",desktop:"befoed-desktop-720.webp",mobile:"befoed-mobile-300.webp",desc:"An international education platform connecting course discovery, applications and partner workflows.",features:["Course search","Applications","Partner portal"],tone:"#e2e6f2"},
 {name:"Vedik Vani",sector:"Astrology",domain:"vedikvani.com",desktop:"vedikvani-desktop.webp",mobile:"vedikvani-mobile.webp",desc:"An astrology platform connecting people to live consultations and traditional Vedic tools in multiple languages.",features:["Live consultations","Kundali & Panchang","Multilingual"],tone:"#f3e6cd"},
 {name:"CoChat",sector:"Social & messaging",domain:"cochat.click",desktop:"cochat-desktop.webp",mobile:"cochat-mobile.webp",desc:"A digital communication platform for chats, calls, reels, groups and polls.",features:["Messaging","Voice & video calls","Groups & polls"],tone:"#e0e5ef"},
 {name:"Pavitram Enterprises",sector:"E-commerce",domain:"pavitramenterprises.com",desktop:"pavitram-desktop.webp",mobile:"pavitram-mobile.webp",desc:"An online storefront for saffron with product discovery, weight variants and promotions.",features:["Product catalogue","Weight variants","Flash sales"],tone:"#f4e5c6"},
 {name:"BamBam Cabs",sector:"Mobility",domain:"bambamcabs.com",desktop:"bambam-desktop.webp",mobile:"bambam-mobile.webp",desc:"A cab booking website serving Gujarat with trip bookings, vendor workflows and route information.",features:["Trip booking","Vendor portal","Route pages"],tone:"#e8e8da"},
 {name:"Sainath Cab",sector:"Mobility",domain:"sainathcab.in",desktop:"sainath-desktop.webp",mobile:"sainath-mobile.webp",desc:"A cab service website focused on instant enquiries, outstation routes and fleet discovery.",features:["Booking","Outstation routes","Fleet showcase"],tone:"#dce8ef"},
 {name:"Baba Taxi",sector:"Mobility",domain:"babataxiservices.com",desktop:"cabnetwork-desktop-720.webp",mobile:"cabnetwork-mobile-300.webp",desc:"A shared booking platform for four cab brands, with individual brand designs and flexible trip options.",features:["Shared booking engine","Individual brands","One-way & round trip"],related:["kotharicabs.com","buddhacabs.com","nrcab.in"],tone:"#e5e5e0"},
];
const reasons = [
  ["Experienced team",Users,"Strategy, design and marketing expertise working together."],
  ["Performance-driven",Target,"We plan around leads, conversions and meaningful outcomes."],
  ["Creative & strategic",Sparkles,"Design and messaging work together to support customer action."],
  ["Fast communication",MessageCircle,"Clear updates and responsive, collaborative communication."],
  ["End-to-end solutions",Layers,"Ads, websites, content and brand visuals in one coordinated system."],
  ["Customized strategies",SlidersHorizontal,"A plan shaped around your market, audience, budget and stage."],
];
const plans = [
  {name:"Starter",price:15000,desc:"For new and local businesses building their digital presence.",features:["10 social media posts","Instagram & Facebook management","Google & Meta Ads","₹1,000 ad spend included","Basic SEO","Monthly performance report","Free Google & social account setup (worth ₹2,000)"]},
  {name:"Growth",price:30000,desc:"For growing businesses ready to scale content, ads and enquiries.",features:["20 social media posts + 4 professional reels","Social media & Google account management","Google & Meta Ads","₹2,000 ad spend included","Technical SEO","Monthly performance report","Quarterly marketing strategy consultation"]},
  {name:"Premium",price:55000,desc:"For brands looking for a complete strategy-led marketing team.",features:["30 social media posts + 8 professional reels","Full social media management","Google & Meta Ads","₹3,000 ad spend included","Advanced + technical SEO","Advanced analytics & reporting","Monthly marketing strategy consultation"]},
];
const process = [
  ["Discover","Learn your audience, business objectives and opportunities."],
  ["Plan","Define clear priorities, brand direction and a conversion strategy."],
  ["Create & launch","Build the creative, website, funnels and campaigns."],
  ["Measure & improve","Review performance, report clearly and refine together."],
];
const faq = [
  ["What can MIVAAN help my business with?","Digital marketing, website and landing page design, graphic design and social media management. Choose one service or combine them into a growth system."],
  ["Do you work outside Surat?","Yes. We work remotely with businesses and coordinate projects from our Surat studio."],
  ["Can I choose a custom package?","Yes. Tell us your goals and budget. We can recommend individual services or a tailored monthly plan."],
  ["How does annual billing work?","Choose annual billing to pay for 12 months and receive an additional month free."],
  ["How do I get started?","Send us your project brief or call our team. We will discuss your requirements and next steps."],
];
const address="304, Oberon Business Hub, Near Monarch Circle, Pal Gam, Adajan, Surat, Gujarat 394510";
const maps="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address);
const email="mivaanmarketing@gmail.com";
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
const heading=(label, title, accent, desc)=> <div className="ls-heading"><div><p className="ls-kicker">{label}</p><h2>{title} <em>{accent}</em></h2></div>{desc&&<p className="ls-intro">{desc}</p>}</div>;

export function ServiceMarquee(){
 const words=["Brand Systems","Performance Marketing","UI/UX Design","Website Design","Motion & Identity","SEO & Analytics"];
 return <div className="ls-marquee" aria-label={words.join(", ")}><div className="ls-marquee-track" aria-hidden="true">{[0,1].map(i=><div className="ls-marquee-group" key={i}>{words.map(w=><span key={w}>{w}<i /></span>)}</div>)}</div></div>;
}
function Services(){
 return null;
//  const [index,setIndex]=useState(0);
//  const trackRef=useRef(null), stageRef=useRef(null), gridRef=useRef(null), tabsRef=useRef(null);
//  const pinTop=()=>parseFloat(getComputedStyle(trackRef.current).getPropertyValue("--service-pin-top"))||100;
//  useEffect(()=>{
//   const track=trackRef.current, stage=stageRef.current, grid=gridRef.current;
//   const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
//   let frame=0;
//   const update=()=>{
//    frame=0;
//    const headingEl=stage.firstElementChild;
//    const headingHeight=stage.offsetHeight-grid.offsetHeight;
//    const headerBottom=document.querySelector("header")?.getBoundingClientRect().bottom||0;
//    const topInset=Math.max(pinTop(),headerBottom+18);
//    const available=window.innerHeight-topInset-18;
//    const canPin=!reduced.matches && window.innerHeight>=560 && grid.offsetHeight<=available;
//    const hideHeading=canPin && grid.offsetHeight+headingHeight>available;
//    const stickyTop=hideHeading?topInset+Math.max(0,(available-grid.offsetHeight)/2)-headingHeight:topInset+Math.max(0,(available-stage.offsetHeight)/2);
//    track.dataset.scrollable=String(canPin);
//    track.dataset.pinMode=hideHeading?"grid":"full";
//    track.style.setProperty("--service-stage-top",stickyTop+"px");
//    if(!canPin)return;
//    const travel=Math.max(1,track.offsetHeight-stage.offsetHeight);
//    const progress=Math.max(0,Math.min(1,(stickyTop-track.getBoundingClientRect().top)/travel));
//    const next=Math.min(services.length-1,Math.floor(progress*services.length));
//    setIndex(previous=>previous===next?previous:next);
//   };
//   const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
//   const observer=new ResizeObserver(schedule);
//   observer.observe(grid);
//   observer.observe(stage.firstElementChild);
//   window.addEventListener("scroll",schedule,{passive:true});
//   window.addEventListener("resize",schedule,{passive:true});
//   reduced.addEventListener("change",schedule);
//   update();
//   return ()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);reduced.removeEventListener("change",schedule);};
//  },[]);
//  useEffect(()=>{
//   const tabs=tabsRef.current, button=tabs?.children[index];
//   if(!button||tabs.scrollWidth<=tabs.clientWidth)return;
//   const rail=tabs.getBoundingClientRect(), item=button.getBoundingClientRect();
//   if(item.left<rail.left||item.right>rail.right)tabs.scrollTo({left:tabs.scrollLeft+item.left-rail.left-(rail.width-item.width)/2,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
//  },[index]);
//  const selectService=(next)=>{
//   setIndex(next);
//   const track=trackRef.current, stage=stageRef.current, grid=gridRef.current;
//   if(track.dataset.scrollable!=="true")return;
//   const travel=Math.max(1,track.offsetHeight-stage.offsetHeight);
//   const stickyTop=Number.parseFloat(track.style.getPropertyValue("--service-stage-top"));
//   const target=window.scrollY+track.getBoundingClientRect().top-stickyTop+travel*(next+.5)/services.length;
//   window.scrollTo({top:target,behavior:"instant"});
//  };
//  return <section className="ls-section ls-services" id="services">
//  <div className="ls-service-track" ref={trackRef}><div className="ls-service-stage" ref={stageRef}>
//  <div className="ls-heading ls-service-heading">
//   <div><p className="ls-kicker">Our services</p><h2>Five disciplines. <em>One growth system.</em></h2></div>
//   <p className="ls-intro">Scroll to explore all five services, or select the one your business needs.</p>
//  </div>
//  <div className="ls-service-grid" ref={gridRef}>
//   <div className="ls-service-tabs" ref={tabsRef} role="tablist" aria-label="Services">{services.map((s,i)=><button key={s.name} id={"service-tab-"+i} role="tab" aria-selected={index===i} aria-controls={"service-detail-"+i} className={i===index?"active":""} onClick={()=>selectService(i)}><span className="ls-service-tab-icon"><s.icon size={25} strokeWidth={1.8} aria-hidden="true" /></span><span className="ls-service-tab-copy"><strong>{s.name}</strong><small>{s.subtitle}</small></span><span className="ls-service-tab-arrow"><ArrowRight size={18} aria-hidden="true" /></span></button>)}</div>
//   <div className="ls-service-panels">{services.map((service,i)=>{const Icon=service.icon, active=index===i;return <article className={`ls-service-panel${active?" is-active":""}`} id={"service-detail-"+i} role="tabpanel" aria-labelledby={"service-tab-"+i} aria-hidden={!active} inert={!active} key={service.name}>
//    <div className={`ls-service-illustration ls-service-art art-${i}`} aria-hidden="true"><div className="ls-service-art-fallback"><Icon size={72} strokeWidth={1.5}/></div><img className="ls-service-art-image" src={"/images/services/"+service.name.toLowerCase().replace(/\s+/g,"-")+".png"} alt="" loading={active?"eager":"lazy"} decoding="async" onError={e=>{e.currentTarget.style.visibility="hidden"}} /></div>
//    <div className="ls-service-content"><p className="ls-service-label"><span/>{service.name}</p><h3><em>{service.lead}</em> {service.headline}</h3><p className="ls-service-description">{service.text}</p><div className="ls-service-benefits">{service.benefits.map(([Benefit,label])=><div key={label}><Benefit size={22} strokeWidth={1.8} aria-hidden="true"/><span>{label}</span></div>)}</div><button className="ls-btn" onClick={()=>onContact(service.name)}>Discuss this service <ArrowRight size={18}/></button></div>
//   </article>;})}</div>
//  </div></div></div>
//  </section>;
}
function Industries({onContact}){
 return <section className="ls-section ls-industries" id="industries" aria-labelledby="industries-heading">
  <div className="ls-industry-hero">
   <div className="ls-industry-hero-copy">
    <p className="ls-kicker">Industries we serve</p>
    <h2 id="industries-heading">Different markets.<br/><em>Shared ambition.</em></h2>
    <p className="ls-industry-intro">We adapt creative, campaigns and digital systems to the way each industry builds trust and captures demand.</p>
   </div>
    <img className="ls-industry-hero-art" src="/images/industries/industry-skyline-map.png" alt="" aria-hidden="true" loading="lazy" decoding="async"/>
  </div>
  <div className="ls-industry-grid">
   {industries.map(([title,Icon,description],index)=>{
    const tile=index%4, position=(tile%2===0?"0%":"100%")+" "+(tile<2?"0%":"100%");
    return <article className="ls-industry-card" key={title}>
     <div className={"ls-industry-art"+(index===2?" ls-industry-art-education":"")} aria-hidden="true" style={index===2?{backgroundImage:"url(/images/industries/education-graduate.png)"}:{backgroundImage:"url(/images/industries/industry-cards-"+(index<4?"a":"b")+".png)",backgroundPosition:position}}/>
     <div className="ls-industry-card-copy">
      <span className="ls-industry-icon"><Icon size={25} strokeWidth={1.8} aria-hidden="true"/></span>
      <h3>{title}</h3><p>{description}</p>
      <button type="button" className="ls-industry-action" onClick={()=>onContact("Growth strategy for "+title)} aria-label={"Discuss a growth strategy for "+title}><ArrowRight size={19} aria-hidden="true"/></button>
     </div>
    </article>;
   })}
  </div>
 </section>;
}
/* Fixed viewport website previews: users scroll the portfolio, never the embedded pages. */
function LiveWebsiteScreen({project,mobile=false,active}){
 const screen=useRef(null);
 const [scale,setScale]=useState(0);
 const [loaded,setLoaded]=useState(false);
 const [failed,setFailed]=useState(false);
 const width=mobile?390:1440;
 const height=mobile?780:900;
 useEffect(()=>{
  const el=screen.current;
  if(!el)return;
  const resize=()=>setScale(el.clientWidth/width);
  resize();
  const ro=new ResizeObserver(resize);
  ro.observe(el);
  return ()=>ro.disconnect();
 },[width]);
 useEffect(()=>{
  if(!active){setLoaded(false);setFailed(false);return;} if(loaded)return;
  const timeout=setTimeout(()=>setFailed(true),12000);
  return ()=>clearTimeout(timeout);
 },[active,loaded]);
 const imagePath=mobile?project.mobile:project.desktop;
 const screenshot=imagePath.startsWith("/")?imagePath:projectImageBase+imagePath;
 const live=active&&!failed&&!project.snapshotOnly;
 return <div ref={screen} className={"ls-live-screen"+(mobile?" ls-live-screen-mobile":"")}>
  <div className="ls-preview-unavailable" aria-hidden="true"><Monitor size={28}/><span>{project.domain}</span></div><img src={screenshot} alt={project.name+(mobile?" mobile":" desktop")+" website screenshot"} loading="eager" decoding="async" width={width} height={height} onError={e=>{e.currentTarget.style.visibility="hidden"}}/>
  {live&&scale>0&&<iframe
   className={"ls-live-frame"+(loaded?" is-loaded":"")}
   src={"https://"+project.domain+"/"}
   title={project.name+(mobile?" mobile":" desktop")+" live preview"}
   width={width} height={height}
   style={{width,height,transform:"scale("+scale+")"}}
   tabIndex={-1} aria-hidden="true" inert={true}
   scrolling="no" sandbox="allow-scripts allow-same-origin"
   referrerPolicy="strict-origin-when-cross-origin"
   loading="eager"
   onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)}
  />}
 </div>;
}
function ProjectPreview({project,active}){
 return <div className="ls-live-preview" aria-label={project.name+" website preview"}>
  <div className="ls-monitor-device"><div className="ls-live-desktop"><div className="ls-live-browser"><i/><i/><i/><span>{project.domain}</span></div><LiveWebsiteScreen project={project} active={active}/></div><div className="ls-monitor-stand" aria-hidden="true"/></div>
  <div className="ls-phone-device"><div className="ls-live-mobile"><LiveWebsiteScreen project={project} active={active} mobile/></div><div className="ls-phone-stand" aria-hidden="true"/></div>
 </div>;
}
function Portfolio({onContact}){
 const [index,setIndex]=useState(0);
 const trackRef=useRef(null),stageRef=useRef(null),railRef=useRef(null),offsetRef=useRef(0),manualRef=useRef(null);
 const project=projects[index];
 const pinTop=()=>parseFloat(getComputedStyle(trackRef.current).getPropertyValue("--portfolio-pin-top"))||100;
 const scrollStep=()=>{const track=trackRef.current,stage=stageRef.current;const travel=Math.max(1,track.offsetHeight-stage.offsetHeight);const progress=Math.max(0,Math.min(1,(pinTop()-track.getBoundingClientRect().top)/travel));return Math.min(projects.length,Math.floor(progress*(projects.length+1)));};
 useEffect(()=>{
  const track=trackRef.current,stage=stageRef.current;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  function update(){
   frame=0;
   const available=window.innerHeight-pinTop()-22;
   const canPin=!reduced.matches && window.innerHeight>=560 && (window.innerWidth>900 || stage.offsetHeight<=available);
   track.dataset.scrollable=String(canPin);
   const top=pinTop()+Math.max(0,(available-stage.offsetHeight)/2);
   track.style.setProperty("--portfolio-stage-top",top+"px");
   if(!canPin)return;
   if(manualRef.current&&Date.now()<manualRef.current.until){offsetRef.current=(manualRef.current.index-scrollStep()+projects.length)%projects.length;return;}
   const next=(scrollStep()+offsetRef.current)%projects.length;
   setIndex(previous=>previous===next?previous:next);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  const observer=new ResizeObserver(schedule);
  observer.observe(stage);
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule,{passive:true});
  reduced.addEventListener("change",schedule);
  update();
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);reduced.removeEventListener("change",schedule)};
 },[]);
 useEffect(()=>{
  const rail=railRef.current, length=projects.length;
  const cycleWidth=()=>rail.children[length]?.offsetLeft-rail.children[0]?.offsetLeft;
  const reset=()=>{const width=cycleWidth();if(width>0)rail.scrollLeft=width;};
  const loop=()=>{const width=cycleWidth();if(!width)return;
   if(rail.scrollLeft<width*.5)rail.scrollLeft+=width;
   else if(rail.scrollLeft>=width*1.5)rail.scrollLeft-=width;
  };
  reset();rail.addEventListener("scroll",loop,{passive:true});
  const observer=new ResizeObserver(reset);observer.observe(rail);
  return ()=>{rail.removeEventListener("scroll",loop);observer.disconnect();};
 },[]);
 useEffect(()=>{
  const rail=railRef.current, length=projects.length;
  if(!rail)return;
  const viewport=rail.getBoundingClientRect();
  const options=[index,index+length,index+length*2].map(i=>rail.children[i]).filter(Boolean);
  const distance=button=>{const item=button.getBoundingClientRect();return Math.abs(item.left+item.width/2-viewport.left-viewport.width/2)};
  const button=options.sort((a,b)=>distance(a)-distance(b))[0];
  if(!button)return;
  const item=button.getBoundingClientRect();
  if(item.left<viewport.left || item.right>viewport.right)rail.scrollTo({left:rail.scrollLeft+item.left-viewport.left-(viewport.width-item.width)/2,behavior:"instant"});
 },[index]);
 function selectProject(next){
  next=(next+projects.length)%projects.length;
  manualRef.current={index:next,until:Date.now()+300};
  setIndex(next);
  const track=trackRef.current,stage=stageRef.current;
  if(track.dataset.scrollable!=="true"){
   window.scrollTo({top:window.scrollY+stage.getBoundingClientRect().top-pinTop(),behavior:"instant"});
   return;
  }
  offsetRef.current=(next-scrollStep()+projects.length)%projects.length;
 }
 return <section className="ls-section ls-work ls-real-work ls-portfolio-showcase" id="work" aria-labelledby="portfolio-heading">
  <div className="ls-portfolio-track" ref={trackRef}>
   <div className="ls-portfolio-stage" ref={stageRef}>
    <div className="ls-portfolio-toolbar">
     <div className="ls-portfolio-heading"><p className="ls-kicker">Portfolio / previous work</p><h2 id="portfolio-heading">Built for the <em>real world.</em></h2><p className="ls-portfolio-intro">Explore our websites, platforms and digital experiences.</p></div>
     <div className="ls-portfolio-arrows" role="group" aria-label="Browse projects"><button type="button" aria-label="Previous project" onClick={()=>selectProject(index-1)}><ChevronLeft size={21} aria-hidden="true"/></button><button type="button" aria-label="Next project" onClick={()=>selectProject(index+1)}><ChevronRight size={21} aria-hidden="true"/></button></div>
    </div>
    <div className="ls-portfolio-deck">
     {[projects[(index+2)%projects.length],projects[(index+1)%projects.length]].map((item,i)=><div className={"ls-portfolio-back-card ls-portfolio-back-card-"+i} key={item.name} aria-hidden="true" style={{"--back-tone":item.tone}}><div/><span>{item.name}</span></div>)}
    <article key={project.name} className="ls-project ls-live-project ls-portfolio-feature" style={{"--project-tone":project.tone}} id="portfolio-feature" aria-label={project.name}>
     <ProjectPreview project={project} active={false}/>
     <div className="ls-live-info">
      <span className="ls-project-sector"><i/>{project.sector}</span>
      <h3>{project.name}</h3>
      <p>{project.desc}</p>
      <ul className="ls-live-features">{project.features.map(feature=><li key={feature}><Check size={15} aria-hidden="true"/>{feature}</li>)}</ul>
      <div className="ls-live-actions"><a className="ls-btn" href={"https://"+project.domain+"/"} target="_blank" rel="noopener noreferrer">Visit website <ArrowUpRight size={17} aria-hidden="true"/></a><button className="ls-portfolio-contact" onClick={()=>onContact("Project similar to "+project.name)}>Discuss a project <ArrowRight size={17} aria-hidden="true"/></button></div>
      {project.related&&<div className="ls-live-related"><span>Also in this network</span>{project.related.map(domain=><a key={domain} href={"https://"+domain+"/"} target="_blank" rel="noopener noreferrer">{domain} <ArrowUpRight size={12} aria-hidden="true"/></a>)}</div>}
     </div>
    </article></div>
    <div className="ls-portfolio-rail" ref={railRef} role="group" aria-label="Choose a project">{[...projects,...projects,...projects].map((item,position)=>{
     const i=position%projects.length,duplicate=position<projects.length||position>=projects.length*2;
     const screenshot=item.desktop.startsWith("/")?item.desktop:projectImageBase+item.desktop;
     return <button type="button" key={position+item.name} className="ls-portfolio-tab" aria-pressed={index===i} aria-controls="portfolio-feature" aria-hidden={duplicate||undefined} tabIndex={duplicate?-1:0} onClick={()=>selectProject(i)}>
      <span className="ls-portfolio-thumb" style={{"--project-tone":item.tone}}><Monitor size={19} aria-hidden="true"/><img src={screenshot} alt="" loading="lazy" decoding="async" onError={e=>{e.currentTarget.style.visibility="hidden"}}/></span>
      <span className="ls-portfolio-tab-copy"><strong>{item.name}</strong><small>{item.sector}</small></span><ArrowUpRight size={15} className="ls-portfolio-tab-arrow" aria-hidden="true"/>
     </button>;
    })}</div>
   </div>
  </div>
 </section>;
}
function WhyChoose(){
 return <section className="ls-section ls-why" id="why-us">{heading("Why choose us","Smart strategy.","Real results.","A focused team, a connected process and a clear plan from first conversation to ongoing optimization.")}<div className="ls-reasons">{reasons.map(([t,Icon,d],i)=><article key={t}><div className="ls-reason-top"><span className="ls-reason-icon"><Icon size={24} strokeWidth={2}/></span><span className="ls-reason-num">0{i+1}</span></div><h3>{t}</h3><p>{d}</p></article>)}</div></section>;
}
export function Pricing({onContact,standalone=false}){
 const [period,setPeriod]=useState("Monthly");
 const multiplier=period==="Monthly"?1:period==="Quarterly"?3:12;
 const unit=period==="Monthly"?"/month":period==="Quarterly"?"/quarter":"/year";
 return <section className={"ls-section ls-pricing"+(standalone?" ls-pricing-standalone":"")} id="pricing">
 {standalone?<div className="ls-heading"><div><p className="ls-kicker">Pricing</p><h1>Simple plans for <em>real growth.</em></h1></div><p className="ls-intro">Pick a digital marketing plan that matches your goals.</p></div>:heading("Pricing","Simple plans for","real growth.","Choose a flexible marketing package that fits your business.")}
 <div className="ls-pricing-controls"><div className="ls-filters" role="group" aria-label="Billing period">{["Monthly","Quarterly","Annual"].map(p=><button key={p} aria-pressed={period===p} onClick={()=>setPeriod(p)}>{p}</button>)}</div><span className="ls-saving">Annual: pay for 12 months, get 1 month free</span></div>
 <div className="ls-plan-grid">{plans.map((plan,i)=><article key={plan.name} className={"ls-plan"+(i===1?" popular":"")}><div className="ls-plan-top"><h3>{plan.name} Package</h3>{i===1&&<span className="ls-popular">Most popular</span>}</div><p className="ls-plan-description">{plan.desc}</p><div className="ls-price"><strong>{money(plan.price*multiplier)}</strong><span>{unit}</span></div><p className="ls-billing">{period==="Annual"?"12 months + 1 extra month":period==="Quarterly"?"Billed every 3 months":"Billed monthly"}</p><ul>{plan.features.map(f=><li key={f}><Check size={17}/><span>{f}</span></li>)}</ul><button className="ls-btn" onClick={()=>onContact(plan.name+" Package — "+period)}>Get started <ArrowRight size={17}/></button></article>)}</div>
 <div className="ls-inline-cta"><p>Need something tailored to your business?</p><button className="ls-text-link" onClick={()=>onContact("Custom plan")}>Ask for a custom plan <ArrowRight size={17}/></button>{!standalone&&<a className="ls-text-link" href="/pricing">Full pricing page <ArrowUpRight size={16}/></a>}</div>
 </section>;
}
const processIcons=[Target,Layers,Rocket,TrendingUp];
const faqIcons=[Sparkles,Store,Layers,Wallet,Rocket];
function ProcessFaq(){
 const faqRef=useRef(null);
 const [faqInView,setFaqInView]=useState(false);
 const [openFaq,setOpenFaq]=useState(-1);
 useEffect(()=>{
  const el=faqRef.current;
  if(!el||!("IntersectionObserver" in window))return;
  const obs=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){
    setFaqInView(true);
    setOpenFaq(prev=>prev===-1?0:prev);
   }
  },{threshold:.3});
  obs.observe(el);
  return()=>obs.disconnect();
 },[]);
 return <><section className="ls-section ls-process" id="process">{heading("Our process","From idea to","measurable growth.","A close collaboration with clear milestones and communication.")}<div className="ls-process-grid">{process.map(([t,d],i)=>{const Icon=processIcons[i];return <article key={t}><div className="ls-process-node"><span>0{i+1}</span></div><div className="ls-process-card"><span className="ls-process-step"><Icon size={15} strokeWidth={2.2}/> Step 0{i+1}</span><h3>{t}</h3><p>{d}</p></div></article>;})}</div></section>
 <section ref={faqRef} className={"ls-section ls-faq"+(faqInView?" is-blooming":"")} id="faq">
  <svg className="ls-faq-bloom" viewBox="0 0 400 400" fill="none" aria-hidden="true">
   {Array.from({length:8},(_,i)=><ellipse key={i} cx="200" cy="105" rx="34" ry="88" transform={`rotate(${i*45} 200 200)`} fill="url(#petalGrad)" />)}
   <circle cx="200" cy="200" r="26" fill="#e30613" fillOpacity="0.18"/>
   <defs><radialGradient id="petalGrad" cx="50%" cy="30%" r="70%"><stop offset="0%" stopColor="#ff4d5e" stopOpacity="0.22"/><stop offset="100%" stopColor="#ffd6dc" stopOpacity="0.04"/></radialGradient></defs>
  </svg>
  <div className="ls-faq-side">{heading("Frequently asked questions",<>Good questions.<br/></>,"Clear answers.","What to know before we start.")}<div className="ls-faq-note"><div className="ls-faq-mascot" aria-hidden="true"><span className="ls-faq-qbubble">?</span><img src="/images/mivaan-faq-welcome.png" alt="" loading="lazy" decoding="async"/></div><div className="ls-faq-note-copy"><strong>Still have questions?</strong><p>Reach out and we’ll help you pick the right starting point.</p><a className="ls-faq-ask" href="#contact"><MessageCircle size={15}/> Ask us <ArrowRight size={15}/></a></div></div></div>
  <div className="ls-faq-list">{faq.map(([q,a],i)=>{const Icon=faqIcons[i];const isOpen=openFaq===i;return <details key={q} open={isOpen}><summary onClick={e=>{e.preventDefault();setOpenFaq(isOpen?-1:i);}}><span className="ls-faq-q"><span className="ls-faq-item-icon" aria-hidden="true"><Icon size={17} strokeWidth={2}/></span><span className="ls-faq-num">0{i+1}</span><span>{q}</span></span><span className="ls-faq-toggle" aria-hidden="true">{isOpen?<Minus size={17}/>:<Plus size={17}/>}</span></summary><p>{a}</p></details>;})}</div>
 </section></>;
}
export function QuoteForm({initial=""}){
 const [prepared,setPrepared]=useState(false);
 const choices=[...services.map(s=>s.name),...plans.map(p=>p.name+" Package"),"Custom plan","Multiple services"];
 return <form className="ls-form" onSubmit={e=>{e.preventDefault();const fd=new FormData(e.currentTarget);const body=["Hello MIVAAN Digital Solutions,","","Name: "+fd.get("name"),"Email: "+fd.get("email"),"Company: "+(fd.get("company")||"-"),"Budget: "+(fd.get("budget")||"Not specified"),"Interested in: "+fd.get("service"),"","Project details:",fd.get("project")].join("\n");window.open("https://wa.me/919067853260?text="+encodeURIComponent(body),"_blank","noopener,noreferrer");setPrepared(true)}}>
 <div className="ls-form-grid"><label>Name<input autoComplete="name" name="name" placeholder="Your name" required/></label><label>Email<input type="email" autoComplete="email" name="email" placeholder="you@company.com" required/></label><label>Company<input autoComplete="organization" name="company" placeholder="Business name"/></label><label>Budget<select name="budget" defaultValue=""><option value="">Select a budget</option><option>Under ₹10,000</option><option>₹10,000–₹30,000</option><option>₹30,000–₹80,000</option><option>₹80,000+</option><option>Not sure yet</option></select></label></div>
 <label>Service or package<select name="service" defaultValue={initial||"Multiple services"}>{initial&&!choices.includes(initial)&&<option>{initial}</option>}{choices.map(c=><option key={c}>{c}</option>)}</select></label><label>Project details<textarea name="project" rows={4} placeholder="Tell us what you want to achieve…" required/></label><button type="submit" className="ls-btn">Send inquiry on WhatsApp <ArrowRight size={18}/></button><p className="ls-form-note" role="status">{prepared?"WhatsApp (+91 90678 53260) has been opened with your brief. Send the message there to reach MIVAAN.":"Opens WhatsApp (+91 90678 53260) with your brief. No information is stored by this website."}</p></form>;
}
export function ContactSection(){
 return <section className="ls-section ls-contact" id="contact">{heading("Contact MIVAAN","Let's discuss","your next move.","Tell us about your goals and timeline. Our team will work with you to identify the best starting point.")}<div className="ls-contact-grid"><div className="ls-contact-info"><div className="ls-contact-badge"><span/>Surat Studio · Replies within 24h</div><div className="ls-contact-row"><span className="ls-contact-icon"><Mail size={19}/></span><section><h3>Email</h3><a href={"mailto:"+email}>{email}</a></section></div><div className="ls-contact-row"><span className="ls-contact-icon"><Phone size={19}/></span><section><h3>Mobile</h3><a href="tel:+919712962862">+91 97129 62862</a><a href="tel:+919067853260">+91 90678 53260</a></section></div><div className="ls-contact-row"><span className="ls-contact-icon"><MapPin size={19}/></span><section><h3>Studio</h3><a href={maps} target="_blank" rel="noreferrer">{address}</a></section></div><div className="ls-contact-row"><span className="ls-contact-icon"><Clock size={19}/></span><section><h3>Hours</h3><p>Mon–Fri · 9 AM–6 PM IST</p></section></div></div><div className="ls-contact-form"><QuoteForm/></div></div></section>;
}
export function SiteFooter({pricingPage=false,theme="light"}){
 const home=pricingPage?"/":"";
 return <footer className="ls-footer"><div className="ls-footer-grid"><div><a href={home+"#home"}><img src={theme==="dark"?"/images/mivaan-logo-dark.svg":"/images/mivaan-logo.svg"} alt="MIVAAN Digital Solutions" /></a><p>Strategy, design and campaigns that bring attention closer to meaningful growth.</p></div><div><h3>Explore</h3>{["about","services","work","process"].map(x=><a key={x} href={home+"#"+x}>{x[0].toUpperCase()+x.slice(1)}</a>)}<a href="/pricing">Pricing</a></div><div><h3>Contact</h3><a href={"mailto:"+email}>{email}</a><a href="tel:+919712962862">+91 97129 62862</a><a href="tel:+919067853260">+91 90678 53260</a><a href={maps} target="_blank" rel="noreferrer">{address}</a></div><div><h3>Connect</h3><a href="https://wa.me/919067853260?text=Hello%20MIVAAN%20Digital%20Solutions%2C%20I%20would%20like%20to%20discuss%20a%20project%20inquiry." target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp</a><a href="https://www.linkedin.com/company/mivaandigital/" target="_blank" rel="noreferrer"><Linkedin size={17}/> LinkedIn</a><a href="https://www.facebook.com/profile.php?id=61590979620794" target="_blank" rel="noreferrer"><Facebook size={17}/> Facebook</a><a href="https://www.instagram.com/mivaandigitalsolution/" target="_blank" rel="noreferrer"><Instagram size={17}/> Instagram</a></div></div><div className="ls-footer-bottom"><p>© {new Date().getFullYear()} MIVAAN Digital Solutions. All rights reserved.</p><a href={home+"#home"}>Back to top ↑</a></div></footer>;
}
export function LowerSite({onContact}){
 return <div className="lower-site"><ServiceMarquee/><Services onContact={onContact}/><Portfolio onContact={onContact}/><Industries onContact={onContact}/><WhyChoose/><ProcessFaq/><Pricing onContact={onContact}/><ContactSection/></div>;
}












