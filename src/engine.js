export const samples={
Warung:`Supplier Bu Sari - kirim besok pagi
Beras 5kg x 4 @ 68000 stok 2
Minyak goreng 1L x 12 @ 17500 stok 5
Telur 1kg x 8 @ 28500 stok 3
Gula pasir 1kg x 10 @ 16500 stok 9
Kopi sachet x 40 @ 1500 stok 18
Mi instan x 48 @ 3100 stok 22`,
Coffee:`Roastery invoice Friday
Arabica beans 1kg x 6 @ 185000 stok 2
Fresh milk 1L x 24 @ 21000 stok 7
Paper cups x 200 @ 900 stok 80
Oat milk x 12 @ 34000 stok 4
Chocolate powder x 3 @ 92000 stok 1`,
Bakery:`Bahan untuk Senin
Tepung terigu 25kg x 2 @ 235000 stok 1
Mentega 1kg x 10 @ 78000 stok 4
Ragi instan x 20 @ 6500 stok 6
Cokelat batang x 8 @ 54000 stok 3
Box kue x 100 @ 1800 stok 35`};
export function parseOrder(text){
 const lines=text.split(/\n/).map(s=>s.trim()).filter(Boolean);
 const title=lines[0]||'Restock order'; const items=[]; const warnings=[];
 for(const line of lines.slice(1)){
  const m=line.match(/^(.+?)\s+x\s*(\d+)\s*@\s*([\d.]+)(?:\s+stok\s*(\d+))?/i);
  if(!m){warnings.push(`Could not read: ${line}`);continue}
  items.push({name:m[1].trim(),qty:+m[2],price:+m[3].replace(/\./g,''),stock:+(m[4]||0)});
 }
 return {title,items,warnings};
}
const q=s=>JSON.stringify(String(s));
export function toOpenUI(o){
 const refs=o.items.map((_,i)=>`i${i}`).join(', ');
 const lines=[`root = RestockBoard(${q(o.title)}, [${refs}], ${q(o.warnings.join(' | '))})`];
 o.items.forEach((x,i)=>lines.push(`i${i} = StockItem(${q(x.name)}, ${x.qty}, ${x.price}, ${x.stock})`));
 return lines.join('\n');
}
export const rupiah=n=>'Rp '+new Intl.NumberFormat('id-ID').format(n);
