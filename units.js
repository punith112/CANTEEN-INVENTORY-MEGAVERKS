/* Shared, deterministic unit selection and conversion rules. No guessed bundle weights. */
var CANTEEN_UNITS = (function () {
  'use strict';
  var aliases = {
    kgs:'kg', kilogram:'kg', kilograms:'kg', gram:'g', grams:'g', gm:'g', gms:'g',
    l:'litre', ltr:'litre', litres:'litre', liter:'litre', liters:'litre', millilitre:'ml', millilitres:'ml', milliliter:'ml',
    pc:'pcs', piece:'pcs', pieces:'pcs', nos:'pcs', number:'pcs', dozens:'dozen', bundles:'bundle'
  };
  var labels = {kg:'kg',g:'grams',litre:'litres',ml:'ml',pcs:'pieces',dozen:'dozen',bundle:'bundle',pkt:'packets',packet:'packets'};
  function normalize(unit) {
    var u=String(unit||'').trim().toLowerCase();
    return aliases[u]||u;
  }
  function label(unit) { var u=normalize(unit);return labels[u]||String(unit||''); }
  function options(item) {
    if(!item)return [];
    var out=[];
    function add(value,text,factor) {
      var key=normalize(value);if(!key||out.some(function(o){return normalize(o.value)===key;}))return;
      out.push({value:String(value),label:text||label(value),factor:Number(factor)});
    }
    add(item.unit,label(item.unit),1);
    if(normalize(item.unit)==='kg')add('g','grams',0.001);
    if(normalize(item.unit)==='litre')add('ml','ml',0.001);
    if(normalize(item.unit)==='pcs')add('dozen','dozen (12 pieces)',12);
    if(item.purchaseUnit) {
      var conversion=Number(item.conversion);
      if(!(conversion>0))conversion=1;
      add(item.purchaseUnit,label(item.purchaseUnit)+' (1 = '+format(conversion)+' '+item.unit+')',conversion);
      if(normalize(item.purchaseUnit)==='pcs'&&normalize(item.unit)!=='pcs')add('dozen','dozen (12 × '+format(conversion)+' '+item.unit+')',12*conversion);
    }
    return out;
  }
  function factor(item,unit) {
    var selected=normalize(unit||item&&item.unit),found=null;
    options(item).forEach(function(o){if(normalize(o.value)===selected)found=o;});
    return found&&found.factor>0?found.factor:0;
  }
  function toBase(item,qty,unit) {
    var n=Number(qty),f=factor(item,unit);if(!isFinite(n)||!(f>0))return 0;
    return Math.round(n*f*1000000)/1000000;
  }
  function step(unit) {
    var u=normalize(unit);if(u==='g'||u==='ml')return 50;if(u==='kg'||u==='litre')return 0.25;return 1;
  }
  function format(n) { return String(Math.round(Number(n)*1000000)/1000000); }
  function hint(item,qty,unit) {
    if(!item||normalize(unit||item.unit)===normalize(item.unit))return '';
    var base=toBase(item,qty,unit);return format(qty)+' '+label(unit)+' = '+format(base)+' '+item.unit;
  }
  return {normalize:normalize,label:label,options:options,factor:factor,toBase:toBase,step:step,hint:hint,format:format};
})();
