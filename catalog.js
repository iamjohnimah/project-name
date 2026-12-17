// Display fixtures only. No provider identifiers, affiliate IDs or real offers.
const stores = [
 ['Mytheresa','https://www.mytheresa.com/'],
 ['FWRD','https://www.fwrd.com/'],
 ['NET-A-PORTER','https://www.net-a-porter.com/']
]
const products = [
 ['Aurelle','Draped midi dress','Dresses','Ruby',685,'W','Fitted waist, asymmetric neckline'],
 ['Maison Orel','Crescent shoulder bag','Bags','Black',1250,'W','Short strap, worn under the arm'],
 ['Élan Studio','Belted cotton trench','Clothing','Sand',890,'W','Relaxed layers with an adjustable belt'],
 ['Vera Lune','Patent slingback pumps','Shoes','Burgundy',545,'W','Pointed toe and a low heel'],
 ['Forma','Boxy wool blazer','Clothing','Charcoal',960,'M','Wide shoulders and a relaxed cut'],
 ['Élan Studio','Oversized poplin shirt','Clothing','Sky',295,'W','Dropped shoulder, long hem'],
 ['Maison Orel','Slouchy suede tote','Bags','Caramel',1150,'U','Soft carryall with a wide strap'],
 ['Forma','Cable-knit polo','Clothing','Ivory',395,'M','Straight body with a ribbed hem'],
 ['Aurelle','Strapless column gown','Dresses','Black',940,'W','Close fit through the bodice'],
 ['Forma','Leather court sneakers','Shoes','Ivory',385,'U','Low top, round toe'],
 ['Denim Dept.','Wide-leg jeans','Clothing','Indigo',275,'W','High rise, full length'],
 ['Vera Lune','Oval sunglasses','Accessories','Black',230,'U','Narrow oval frame']
].map(([brand,name,cat,color,price,dept,fit],id)=>({
 id,brand,name,cat,color,price,dept,fit,store:stores[(id===4?1:id%3)],
 tile:[0,1,3,2,4,5,7,6,8,9,11,10][id],
 sizes:cat==='Shoes'?['36','37','38','39','40','41','42','43']:['Bags','Accessories'].includes(cat)?['One size']:id===10?['24','26','28','30','32']:['XS','S','M','L','XL']
}))
