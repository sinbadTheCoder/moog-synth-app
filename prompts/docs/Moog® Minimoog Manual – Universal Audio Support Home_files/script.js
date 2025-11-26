////// URL Temporary Redirects //////

///// The code below is redirecting dead URLs to other active pages. /////

//// UAFX Control Help Center button ////
                      
var oldIds = ["360005371992"];
  var newIds = ["25496127324436"];

  for (var i = 0; i < oldIds.length; i++){
    if (window.location.href.indexOf(oldIds[i]) > -1) {
      window.location.href = 'https://help.uaudio.com/hc/categories/' + newIds[i]; 
      break; 
   	 }
  	}

  
//// OX Amp Top Box ////

var oldOxIds = ["en-us/categories/115000304606-Ox", "en-us/categories/115000304606", "categories/115000304606-Ox", "categories/115000304606"];
var newOxIds = ["25851615867540"]; 

for (var i = 0; i < oldOxIds.length; i++) {
  if (window.location.href.indexOf(oldOxIds[i]) > -1) {
    var sectionUrl = 'https://help.uaudio.com/hc/en-us/sections/'; 
    window.location.href = sectionUrl + newOxIds[i];
    break; 
  }
}

//// UA Connect - UAD Software Setup Instructions for Windows ////

var oldSetupIds = ["360060302251"];
  var newSetupIds = ["27247945568788"];

  for (var i = 0; i < oldIds.length; i++){
    if (window.location.href.indexOf(oldSetupIds[i]) > -1) {
      window.location.href = 'https://help.uaudio.com/hc/articles/' + newSetupIds[i]; 
      break; 
   	 }
  	}

//// Warranty Policy article ///

var oldWarrantyPolicy = ["206227326", "206227326-Warranty-Policy"]; 
  var newWarrantyPolicy = ["32999826062740"];

  for (var i = 0; i < oldWarrantyPolicy.length; i++){
    if (window.location.href.indexOf(oldWarrantyPolicy[i]) > -1) {
      window.location.href = 'https://help.uaudio.com/hc/articles/' + newWarrantyPolicy[i]; 
      break; 
   	 }
  	}