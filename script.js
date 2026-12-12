/* ===== OOP design: three classes, one job each ===== */
function MenuItem(name,water,milk,coffee,cost){this.name=name;this.ingredients={water:water,milk:milk,coffee:coffee};this.cost=cost}
function Menu(){
  this.items=[new MenuItem('Espresso',50,0,18,40),new MenuItem('Latte',200,150,24,80),new MenuItem('Cappuccino',250,100,24,90)];
}
Menu.prototype.findDrink=function(name){for(var i=0;i<this.items.length;i++)if(this.items[i].name===name)return this.items[i];return null};
function CoffeeMaker(){
  this.resources={water:500,milk:300,coffee:120};
  this.capacity={water:500,milk:300,coffee:120};
}
CoffeeMaker.prototype.isResourceSufficient=function(drink){
  for(var k in drink.ingredients){if(drink.ingredients[k]>this.resources[k])return 'Sorry, not enough '+k+'.'}
  return null;
};
CoffeeMaker.prototype.makeCoffee=function(drink){
  for(var k in drink.ingredients)this.resources[k]-=drink.ingredients[k];
  return 'Here is your '+drink.name+'. Enjoy!';
};
CoffeeMaker.prototype.refill=function(){for(var k in this.capacity)this.resources[k]=this.capacity[k]};
CoffeeMaker.prototype.report=function(){var r=this.resources;return 'Water: '+r.water+'ml | Milk: '+r.milk+'ml | Coffee: '+r.coffee+'g'};
function MoneyMachine(){this.profit=0;this.moneyReceived=0}
MoneyMachine.prototype.insertCoin=function(v){this.moneyReceived+=v;return this.moneyReceived};
MoneyMachine.prototype.makePayment=function(cost){
  if(this.moneyReceived>=cost){var change=this.moneyReceived-cost;this.profit+=cost;this.moneyReceived=0;return{ok:true,change:change}}
  return{ok:false,short:cost-this.moneyReceived};
};
MoneyMachine.prototype.refund=function(){var v=this.moneyReceived;this.moneyReceived=0;return v};

/* ===== UI wiring (uses the classes above, never raw state) ===== */
var menu=new Menu(),maker=new CoffeeMaker(),money=new MoneyMachine();
var selected='Latte',served=0,on=true;
function $(id){return document.getElementById(id)}
function log(msg){$('log').textContent+=msg+'\n';$('log').scrollTop=99999}
function renderDrinks(){
 $('drinks').innerHTML=menu.items.map(function(d){
  return '<button class="drink'+(d.name===selected?' sel':'')+'" data-name="'+d.name+'"><b>'+d.name+'</b><div class="price">₹'+d.cost+'</div>'+
  '<small>Water '+d.ingredients.water+'ml · Milk '+d.ingredients.milk+'ml · Coffee '+d.ingredients.coffee+'g</small></button>'}).join('');
 document.querySelectorAll('.drink').forEach(function(b){b.onclick=function(){selected=b.dataset.name;renderDrinks();log('Selected: '+selected)}});
}
function renderState(){
 var units={water:'ml',milk:'ml',coffee:'g'};
 $('resources').innerHTML=Object.keys(maker.resources).map(function(k){
  var pct=Math.round(maker.resources[k]/maker.capacity[k]*100);
  return '<div class="res"><label><span>'+k+'</span><span>'+maker.resources[k]+units[k]+' / '+maker.capacity[k]+units[k]+'</span></label>'+
  '<div class="bar'+(pct<25?' low':'')+'"><i style="width:'+pct+'%"></i></div></div>'}).join('');
 $('inserted').textContent='₹'+money.moneyReceived;
 $('profit').textContent='₹'+money.profit;$('served').textContent=served;
}
document.querySelectorAll('[data-coin]').forEach(function(b){b.onclick=function(){
 if(!on){log('Machine is off.');return}
 money.insertCoin(+b.dataset.coin);renderState();log('Inserted ₹'+b.dataset.coin+' (total ₹'+money.moneyReceived+')');
}});
$('refund').onclick=function(){var v=money.refund();renderState();log(v?'Refunded ₹'+v+'.':'No coins to refund.')};
$('brew').onclick=function(){
 if(!on){log('Machine is off. Turn it on first.');return}
 var drink=menu.findDrink(selected);
 var problem=maker.isResourceSufficient(drink);
 if(problem){log(problem+' Coins kept — refill or refund.');return}
 var pay=money.makePayment(drink.cost);
 if(!pay.ok){log('Not enough money for '+drink.name+'. Need ₹'+pay.short+' more.');renderState();return}
 if(pay.change>0)log('Here is ₹'+pay.change+' in change.');
 log(maker.makeCoffee(drink));served++;renderState();
};
$('reportBtn').onclick=function(){log('REPORT — '+maker.report()+' | Money: ₹'+money.profit+' | Served: '+served)};
$('refillBtn').onclick=function(){maker.refill();renderState();log('Resources refilled to full.')};
$('offBtn').onclick=function(){on=!on;log(on?'Machine turned ON.':'Machine turned OFF.');$('brew').disabled=!on;$('brew').style.opacity=on?1:.5};

/* Show the real class source in the architecture panel */
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
var src=[MenuItem,Menu,CoffeeMaker,MoneyMachine].map(function(f){return f.toString()}).join('\n\n')+
'\n\n'+[Menu.prototype.findDrink,CoffeeMaker.prototype.isResourceSufficient,CoffeeMaker.prototype.makeCoffee,
MoneyMachine.prototype.makePayment].map(function(f,i){return ['Menu','CoffeeMaker','CoffeeMaker','MoneyMachine'][i]+'.prototype.'+
['findDrink','isResourceSufficient','makeCoffee','makePayment'][i]+' = '+f.toString()}).join('\n\n');
$('codePanel').innerHTML=esc(src)
 .replace(/\b(function|var|return|for|in|if|new|this)\b/g,'<span class="kw">$1</span>')
 .replace(/\b(MenuItem|Menu|CoffeeMaker|MoneyMachine)\b/g,'<span class="cls">$1</span>');
renderDrinks();renderState();
log('Machine ready. Pick a drink, insert coins, then Pay & Brew.');
log(maker.report());
