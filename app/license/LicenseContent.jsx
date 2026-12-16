"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock3, ShieldCheck, Zap } from "lucide-react";
import { track } from "../site-tracker";

// Paddle checkout. Live in production (NEXT_PUBLIC_PADDLE_ENV=live), sandbox everywhere else.
// The Nova Nesting prices below exist in the live Paddle account only; the license API maps
// each price id to a plan (NEST_PADDLE_PRICES) and e-mails the NEST- key after payment.
const PADDLE_ENV = process.env.NEXT_PUBLIC_PADDLE_ENV || "sandbox";
const PADDLE_LIVE = PADDLE_ENV === "live" || PADDLE_ENV === "production";
const PADDLE_SANDBOX = PADDLE_ENV === "sandbox";   // test checkout on a preview; never used in production
const PADDLE_TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || process.env.NEXT_PUBLIC_PADDLE_SANDBOX_CLIENT_TOKEN || "";
// Live price ids by default. A Paddle sandbox preview overrides them with NEXT_PUBLIC_NEST_PRICES,
// same format as the API's NEST_PADDLE_PRICES: "pri_a:monthly,pri_b:yearly,pri_c:yearly_pro".
const NEST_PRICES = {
  monthly: "pri_01m6p0xa84j4whhqbv1cy41098",
  yearly: "pri_01m6p0xajv913pfmn9e6mkv17v",
  yearly_pro: "pri_01m6p0xawy63yr90bqnk3rm2bq"
};
for (const part of String(process.env.NEXT_PUBLIC_NEST_PRICES || "").split(",")) {
  const [id, plan] = part.split(":").map((v) => String(v || "").trim());
  if (id && NEST_PRICES[plan]) NEST_PRICES[plan] = id;
}
const planOf = (priceId) => Object.keys(NEST_PRICES).find((k) => NEST_PRICES[k] === priceId) || "";

const plans=[
 {period:"7 DAYS",name:"Free trial",price:"$0",cadence:"for 7 days",summary:"Test Nova Nesting with your own files before you commit.",details:["7-day trial period","Scan, pair, nest and export on your own files","Check the markers and the CSV report","Evaluate the workflow on your Illustrator setup"],tag:"START HERE",cta:"Free Trial",download:"/nest-pro/NOVA-NESTING-AI-Setup_v2.6.16.zip"},
 {period:"30 DAYS",name:"Monthly license",price:"$9.90",originalPrice:"US$14.10/mo",discount:"Save 30%",cadence:"per 30 days",summary:"Flexible access for a production run, a busy month, or occasional projects.",details:["30 days of licensed access","Scan, pair, nest, check and export","Marker .ai files and a CSV report","A practical option for short-term projects", "Continuous updates to new versions","One-time payment — never auto-renews."],tag:"FLEXIBLE",cta:"Purchase",plan:"monthly"},
 {period:"1 YEAR",name:"Annual license",price:"$63.90",originalPrice:"US$91.30/yr",discount:"Save 30%",cadence:"per year",summary:"Reliable everyday nesting for one workstation, with a full year of access at a lower monthly equivalent.",details:["12 months of licensed access","Use on 1 computer","Access to the current Nova Nesting features","One-time payment — never auto-renews.","Save US$27.40 compared with the original annual price", "Continuous updates to new versions"],tag:"STANDARD",cta:"Purchase",plan:"yearly"},
 {period:"1 YEAR PRO",name:"Annual Pro",price:"$95.90",originalPrice:"US$137.00/yr",discount:"Save 30%",cadence:"per year",summary:"For demanding production: everything in Annual, with faster, more precise nesting designed for longer work sessions and complex files.",details:["Every feature included in Annual","Use on up to 2 computers","Faster, more precise nesting optimization","Designed for longer sessions and complex nesting jobs","A premium workflow for demanding production", "Continuous updates to new versions","One-time payment — never auto-renews."],tag:"PRO TIER",cta:"Purchase",plan:"yearly_pro"}
];

export default function LicenseContent(){
  const [paddleReady,setPaddleReady]=useState(false);
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    if(!PADDLE_TOKEN||!(PADDLE_LIVE||PADDLE_SANDBOX)) return;
    function init(){
      try{
        if(!PADDLE_LIVE) window.Paddle.Environment.set("sandbox");
        window.Paddle.Initialize({token:PADDLE_TOKEN,eventCallback:(e)=>{
          if(e&&e.name==="checkout.completed"){
            track("checkout_done",planOf(e.data&&e.data.items&&e.data.items[0]&&e.data.items[0].price_id));
            setNotice("Payment complete. Your license key is on its way by email. Check your inbox, then paste the NEST- key into the Nova Nesting panel in Illustrator.");
          }
        }});
        setPaddleReady(true);
      }catch(err){/* ignore */}
    }
    if(window.Paddle){init();return;}
    const sc=document.createElement("script");
    sc.src="https://cdn.paddle.com/paddle/v2/paddle.js";
    sc.async=true;
    sc.onload=init;
    document.body.appendChild(sc);
  },[]);
  function buy(plan){
    const priceId=NEST_PRICES[plan];
    if(!priceId) return;
    if(!(PADDLE_LIVE||PADDLE_SANDBOX)||!PADDLE_TOKEN){setNotice("Checkout is not available in this preview. Please use ainovanesting.pro.");return;}
    if(!paddleReady||!window.Paddle){setNotice("Checkout is still loading, please try again in a moment.");return;}
    track("checkout_open",plan);
    window.Paddle.Checkout.open({items:[{priceId:priceId,quantity:1}]});
  }
  return <div id="licensing" className="license-page tool-license-content"><section className="license-hero shell"><p className="eyebrow">SIMPLE PRICING · BUILT FOR PRODUCTION</p><h2>Spend less time<br/><em>placing. Keep creating.</em></h2><p>Choose the access period that fits your workflow. Try Nova Nesting free for 7 days, pay US$9.90 for 30 days, get Annual for US$63.90 per year on 1 computer, or choose Annual Pro for US$95.90 per year on up to 2 computers with enhanced nesting performance.</p><div className="license-highlights"><span><ShieldCheck/> Clear license periods</span><span><Clock3/> Start with 7 days free</span><span><Zap/> Designed for Illustrator workflows</span></div><a href="#plans" className="license-hero-cta">Compare plans <ArrowRight size={15}/></a></section><section id="plans" className="shell license-options"><div className="license-section-head"><div><p className="eyebrow">PICK YOUR ACCESS</p><h2>One workflow.<br/>Choose your level.</h2></div><p>Choose Annual for everyday nesting on 1 computer, or Annual Pro for 2 computers and a performance-focused workflow for longer sessions and complex jobs.</p></div><div className="license-grid">{plans.map((plan,i)=><article key={plan.period} className={"license-card "+(i===3?"license-card-pro license-card-featured-pro":"")}><div className="license-card-top"><span>{plan.tag}</span>{i===3&&<b>PRO · RECOMMENDED</b>}</div><h3>{plan.period}</h3><strong>{plan.name}</strong><div className="license-price-wrap">{plan.originalPrice&&<div className="license-price-meta"><del>{plan.originalPrice}</del><span className={"license-discount "+(i===3?"license-discount-pro":"")}>{plan.discount}</span></div>}<div className="license-price"><span>{plan.price}</span><small>{plan.cadence}</small></div></div><p>{plan.summary}</p><div className="license-divider"/><ul>{plan.details.map(d=><li key={d}><Check size={14}/>{d}</li>)}</ul>{plan.plan?<button type="button" onClick={()=>buy(plan.plan)} className={i===3?"button dark":"button outline"}>{plan.cta} <ArrowRight size={15}/></button>:plan.download?<a href={plan.download} download className="button outline">{plan.cta} <ArrowRight size={15}/></a>:<a href="/tools/nest-pro" className="button outline">{plan.cta} <ArrowRight size={15}/></a>}</article>)}</div><p className="license-note">Prices in USD, excluding VAT and local taxes. Taxes are calculated at checkout based on your country and shown before you pay. Every paid plan is a one-time payment for its access period and never auto-renews. Payment is handled securely by Paddle. After checkout your license key is sent by email; paste it into the Nova Nesting panel to activate. The 7-day trial needs no card and no email. <a href="/policies#refunds">Refund policy</a> · <a href="/support">Support</a></p>{notice&&<p className="license-note" role="status"><b>{notice}</b></p>}</section><section className="license-how"><div className="shell license-how-inner"><div><p className="eyebrow">A LOW-RISK WAY TO START</p><h2>Try it on<br/>your own files.</h2></div><div className="license-steps"><article><b>01</b><h3>Explore the workflow</h3><p>Review the product overview and requirements before installing.</p></article><article><b>02</b><h3>Test with real patterns</h3><p>Use the trial period to evaluate the workflow with files you know.</p></article><article><b>03</b><h3>Choose your term</h3><p>Pick monthly flexibility or save with a full year of access.</p></article></div></div></section><section className="shell license-faq"><div><p className="eyebrow">GOOD TO KNOW</p><h2>Before you choose.</h2></div><div className="license-faq-list"><details><summary>How much does Nova Nesting cost?<span>+</span></summary><p>Prices are in USD. Annual supports 1 computer; Annual Pro is designed for up to 2 computers. Annual Pro includes up to 2 computers and performance-focused nesting features for demanding production. Each plan is a one-time payment for its access period, with no automatic renewal.</p></details><details><summary>How much do I save with the annual plan?<span>+</span></summary><p>The Annual price is US$63.90, with a displayed 30% discount from the regular US$91.30 price.</p></details><details><summary>How do I get and activate my license?<span>+</span></summary><p>Choose a plan and pay at the secure Paddle checkout. Your NEST- license key is emailed to you straight away. Open the Nova Nesting panel in Illustrator, paste the key and activate. If the plugin cannot reach the internet, use the offline activation page.</p></details><details><summary>Can I test it before paying?<span>+</span></summary><p>Yes. Download the Free Trial package, install the panel and start the trial from its License tab: 7 days, all features, once per computer. No card and no email needed.</p></details></div></section><section className="license-bottom"><div className="shell license-bottom-inner"><div><p className="eyebrow">NEED HELP?</p><h2>Questions about licensing?</h2></div><a className="button dark" href="/support">Contact support <ArrowRight size={15}/></a></div></section></div>}
