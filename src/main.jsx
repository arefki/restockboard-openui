import React,{createContext,useContext,useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {defineComponent,createLibrary,Renderer} from '@openuidev/react-lang';
import {z} from 'zod/v4';
import {parseOrder,toOpenUI,samples,rupiah} from './engine.js';
import './style.css';

const Ctx=createContext(null);

const StockItem=defineComponent({
 name:'StockItem',description:'One restock line with stock risk and quantity controls',
 props:z.object({name:z.string(),qty:z.number(),price:z.number(),stock:z.number()}),
 component:({props})=>{
  const {qty,setQty}=useContext(Ctx); const n=qty[props.name]??props.qty;
  const risk=props.stock<=3?'critical':props.stock<=8?'low':'ok';
  return <article className="item">
   <div className={'dot '+risk}></div>
   <div className="grow"><h3>{props.name}</h3><p>{rupiah(props.price)} each · {props.stock} left</p>
   <div className="bar"><i style={{width:Math.min(100,props.stock*4)+'%'}} /></div></div>
   <div className="step"><button aria-label="less" onClick={()=>setQty(props.name,Math.max(0,n-1))}>−</button><b>{n}</b><button aria-label="more" onClick={()=>setQty(props.name,n+1)}>+</button></div>
   <strong className="line">{rupiah(n*props.price)}</strong>
  </article>
 }});

const RestockBoard=defineComponent({
 name:'RestockBoard',description:'Interactive restock screen generated from a supplier message',
 props:z.object({title:z.string(),items:z.array(StockItem.ref),warning:z.string()}),
 component:({props,renderNode})=>{
  const {order,qty}=useContext(Ctx);
  const total=order.items.reduce((s,x)=>s+(qty[x.name]??x.qty)*x.price,0);
  const units=order.items.reduce((s,x)=>s+(qty[x.name]??x.qty),0);
  const urgent=order.items.filter(x=>x.stock<=3).length;
  const copy=()=>navigator.clipboard?.writeText(order.items.map(x=>`${x.name} x ${qty[x.name]??x.qty}`).join('\n')+`\nTotal ${rupiah(total)}`);
  const csv=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['item,qty,price,stock\n'+order.items.map(x=>`"${x.name}",${qty[x.name]??x.qty},${x.price},${x.stock}`).join('\n')],{type:'text/csv'}));a.download='restock.csv';a.click()};
  return <section className="board">
   <div className="boardhead"><div><span>GENERATED SCREEN</span><h2>{props.title}</h2></div><div className="flame">🔥</div></div>
   <div className="stats"><div><small>ORDER TOTAL</small><b>{rupiah(total)}</b></div><div><small>UNITS</small><b>{units}</b></div><div><small>URGENT</small><b>{urgent} items</b></div></div>
   {props.warning&&<p className="warn">{props.warning}</p>}
   <div>{renderNode(props.items)}</div>
   <div className="actions"><button onClick={copy}>Copy WhatsApp order</button><button className="ghost" onClick={csv}>Download CSV</button></div>
  </section>
 }});

const library=createLibrary({root:'RestockBoard',components:[RestockBoard,StockItem]});

function App(){
 const initial=samples[new URLSearchParams(location.search).get('sample')]||samples.Warung;
 const [text,setText]=useState(initial);
 const [order,setOrder]=useState(()=>parseOrder(initial));
 const [lang,setLang]=useState(()=>toOpenUI(parseOrder(initial)));
 const [shown,setShown]=useState(lang);
 const [qtyMap,setQtyMap]=useState({});
 const [streaming,setStreaming]=useState(false);
 const generate=(value=text)=>{
  const o=parseOrder(value), full=toOpenUI(o); setOrder(o);setLang(full);setQtyMap({});setStreaming(true);
  const lines=full.split('\n'); let i=0; setShown('');
  const t=setInterval(()=>{i++;setShown(lines.slice(0,i).join('\n'));if(i>=lines.length){clearInterval(t);setStreaming(false)}},180);
 };
 useEffect(()=>{generate(initial)},[]);
 const ctx=useMemo(()=>({order,qty:qtyMap,setQty:(k,v)=>setQtyMap(m=>({...m,[k]:v}))}),[order,qtyMap]);
 return <main>
  <header><div className="logo">R</div><div><b>RestockBoard</b><small>Burn the chat. Run the shop.</small></div><span>OpenUI Application</span></header>
  <div className="hero"><h1>A supplier message<br/>is not a screen.</h1><p>Paste the messy WhatsApp order. RestockBoard turns it into the exact screen a shop owner needs: stock risk, quantities, total, and a clean order to send back.</p></div>
  <div className="grid">
   <section className="input"><div className="tabs">{Object.keys(samples).map(k=><button key={k} onClick={()=>{setText(samples[k]);generate(samples[k])}}>{k}</button>)}</div>
   <label>SUPPLIER MESSAGE</label><textarea value={text} onChange={e=>setText(e.target.value)} />
   <button className="burn" onClick={()=>generate()}>🔥 Burn it into a screen</button>
   <details open={new URLSearchParams(location.search).has('lang')}><summary>See the OpenUI Lang stream</summary><pre>{lang}</pre></details>
   <p className="note">Local deterministic parser for this demo. The interface itself is real OpenUI Lang rendered by the official React renderer, streamed line by line.</p></section>
   <Ctx.Provider value={ctx}><Renderer response={shown} library={library} isStreaming={streaming}/></Ctx.Provider>
  </div>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
