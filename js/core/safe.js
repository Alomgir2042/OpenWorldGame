// js/core/safe.js — নিরাপদ মোড: কোনো ফিচার কালো পর্দা বা ভাঙচুর করলে সেটা বন্ধ রাখার পতাকা
// ব্যবহার: লিংকের শেষে ?norefl=1 (প্রতিফলন বন্ধ), ?nomat=1 (বাস্তব টেক্সচার বন্ধ), ?nofx=1 (ছবির প্রভাব বন্ধ), ?reset=1 (সব আবার চালু)
// selfcheck.js কালো পর্দা ধরলে নিজে এগুলো বন্ধ করে ব্রাউজারে মনে রাখে।
var SAFE=(function(){var s={},q=location.search,k="dhaka3d.safe";
  try{s=JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){s={}}
  if(/[?&]reset=1/.test(q)){s={};try{localStorage.removeItem(k)}catch(e){}}
  if(/[?&]norefl=1/.test(q))s.refl=1;if(/[?&]nomat=1/.test(q))s.mat=1;if(/[?&]nofx=1/.test(q))s.fx=1;
  return s})();
function safeSave(){try{localStorage.setItem("dhaka3d.safe",JSON.stringify(SAFE))}catch(e){}}
