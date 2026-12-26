// ISLA CERO — 01: Estado global, inventario, mochilas, ropa y utilidades base
const $=id=>document.getElementById(id);
const PC_CURRENCY_SCALE=100;
function formatPCAmount(amount){
  const value=Number(amount);
  return `PC$${Number.isFinite(value)?Math.round(value*PC_CURRENCY_SCALE).toLocaleString('es-DO'):'0'}`;
}
function formatPCMoneyText(text){
  return String(text).replace(/(^|[^A-Za-z])\$\s*(-?\d[\d,]*(?:\.\d+)?)/g,(match,prefix,raw)=>{
    const amount=Number(raw.replace(/,/g,''));
    return Number.isFinite(amount)?`${prefix}${formatPCAmount(amount)}`:match;
  });
}
function defaultSectors(){const o={};['barrio','ciudad','puerto','playa'].forEach(d=>{for(let i=1;i<=4;i++)o[`${d}_${i}`]={st:'normal',cause:'',stage:'idle',eta:0,bizLoss:0}});return o}
function defaultHuella(){return{trades:{mec:0,elec:0,com:0,coc:0,cond:0,const:0,seg:0,adm:0,med:0,inf:0,plom:0,electro:0},apt:{str:10,end:10,coo:10,per:10,ctl:10,soc:10},upgrades:{cardio:0,recuperacion:0,inmunidad:0,resistencia:0,nutricion:0},boosts:{energia:0,resistencia:0,inmunidad:0,medicinal:0},know:{},specs:{},repLog:{},dailyCap:{},trainDay:0,mentors:{},log:[],km:0}}
function defaultEdu(){return{lvl:0,basic:0,prog:0,courses:{},enrollments:{},certs:{mec:0,elec:0,plom:0,const:0,inf:0,adm:0,coc:0,seg:0,electro:0,hosp:0,med:0},theory:{},workExp:{},laborRep:0,transcript:[],dropped:[],classmates:[],instRep:{instituto:65,universidad:78,escuela_oficios:60},lastDailyCheck:0,events:[]}}
function defaultLife(){return{inited:0,profiles:{},knowledge:{},rels:{},memories:[],posts:[],newsPortal:[],chats:{},rumors:[],rep:{barrio:0,trabajo:0,comercio:0,amigos:0,digital:0},following:[],blocked:[],lastDailyD:0,lastHourKey:''}}
function defaultBizEco(){return{inited:0,businesses:{},npcNeeds:{},suppliers:{},brands:{},labor:{},deceased:{},playerCareer:{offer:null,lastOfferD:0},lastNpcFoundD:0,vacantLots:['barrio_local_2','ciudad_local_1','puerto_local_1','playa_local_1'],lastDailyD:0,history:[],circulationLedger:[],contracts:[],economicEvents:[],sequence:{economic:1,contract:1},npcStudies:{}}}
function defaultEconomicConfig(){return{profile:'normal',scales:{wages:1,rent:.20,maintenance:.20,electricity:.20,inventoryPurchase:1,transport:1,consumptionDemand:1},calibratedD:0}}
function defaultCrim(){return{inited:0,cases:[],stolenItems:[],heists:[],npcRecords:{},playerRecord:{status:'respetado',convictions:0,daysServed:0,reinsertionPts:0,inPrisonUntil:0,visits:[]},victimLog:[],pendingBusinessThefts:[],lastDailyD:0}}
function defaultHomeSys(){return{inited:0,props:{},storage:[],deliveries:[],lastDailyD:0,elecBill:0,watBill:0,powerCutOverride:0}}
function defaultInteriors(){return{inited:0,blueprints:{},customMods:{},lastDailyD:0}}
function defaultVehWorld(){return{inited:0,units:{},activeUnitId:'',logistics:[],accidents:[],fuelPrice:1.0,lastDailyD:0,simMode:'near'}}
function defaultAudioCfg(){return{master:0.8,music:0.45,ambient:0.75,sfx:0.85,voices:0.75,ui:0.7,radio:0.6,muteMusic:0,muteAmbient:0,spatial:1,radioStation:0,radioOn:0}}
function defaultCombatSys(){return{inited:0,weapons:{},equippedUid:'',holstered:1,ammoStock:{'9mm':0,'38sp':0,'12ga':0,'22lr':0},license:{status:'none',appliedDay:0,reviewDay:0,issuedDay:0,expiresDay:0,category:'defensa_basica',history:[],reason:''},armory:{stock:{p_cero22:2,p_isla9:1,r_caribe38:1,s_costa12:1,r_caza22:1,r_antiguo:1},lastRestockDay:1,salesLog:[]},clandestine:{unlocked:0,offers:[],lastOfferDay:0,heat:0},npcArmed:{},gym:{enrolled:0,enrolledDay:0,rank:'amateur',staminaSkill:10,speedSkill:10,techniqueSkill:10,sportRep:0,wins:0,losses:0,koWins:0,tournamentsWon:[],unlockedMoves:['left_jab','right_cross','left_body','right_body','charged_left','charged_right','shove'],rivalries:{},coachStudentsTrained:0,lastTrainDay:0},stats:{hits:0,misses:0,shots:0,ko:0,dodges:0,blocks:0,confiscations:0},incidents:[],nextSeq:1}}
function defaultPhys(){return{inited:0,saveVersion:2,storages:{cuarto_p2:{nevera:[],congelador:[],despensa:[],general:[]},casa_barrio:{nevera:[],congelador:[],despensa:[],general:[]},apto_ciudad:{nevera:[],congelador:[],despensa:[],general:[]}},foodOrders:[],onlineOrders:[],deliveriesDone:[],deliveryJob:{role:'',activeOrderId:'',earnings:0,completed:0,rep:10},npcCouriers:{},atms:{},inkStain:{active:0,untilDay:0,markedCash:0,atmId:''},txIds:{},parkingOcc:{},homeDecor:{},hudMode:'smart',loans:[],creditScore:620,agendaNotified:{},nextSeq:1,lastDailyD:0}}
function defaultSpatial(){return{inited:0,version:4,gridCellSize:2,blocks:{},customParcels:{},customBuildings:{},reservations:{},demolished:[],expansions:{},interiors:{},addresses:{},roadClosures:{},mutations:{version:0,history:[],subscriptions:{}},topology:{nodes:{},edges:{},crosswalks:{},parking:{},entrances:{}},networks:{pedestrian:{nodes:{},edges:{}},vehicle:{nodes:{},edges:{}},publicTransport:{nodes:{},edges:{}},emergency:{nodes:{},edges:{}},interior:{nodes:{},edges:{}}},infrastructure:{electricity:{nodes:{},edges:{}},water:{nodes:{},edges:{}},telecom:{nodes:{},edges:{}},sewer:{nodes:{},edges:{}},urban:{nodes:{},edges:{}}},roadMutations:[],history:[],nextSeq:1}}
function defaultWorldExp(){return{inited:0,version:2,mapZoom:2,explored:{barrio:1},regions:{},sectors:{},growthDay:0,customRegions:{},customDistricts:{},npcRegions:{},homes:{lomasRent:0,lomasOwn:0,ensancheRent:0,ensancheOwn:0},problems:{active:{},solved:{},lastDay:0},autoEvents:[]}}
function defaultInfra(){return{inited:0,version:1,resources:{},power:null,water:null,net:null,fuel:null,shops:{},port:null,companies:{},playerOps:{hasGen:0,genFuel:20,hasCisterna:0,cisternaWater:100,contracts:[],profit:0},ceroDirector:{inited:1,activeStrategy:'beneficio',strategyUntil:0,activeEvent:null,lastDecisionDay:0,publicApproval:35,corporateProfit:0,unpopularActions:0,history:[]},crises:[],lastTickD:1,nextSeq:1}}
function defaultElectricalTopology(){return{inited:0,version:1,connections:{},transitions:{},mutations:[],lastMutationD:0}}
function defaultObj3d(){return{inited:0,version:1,instances:{},roomTemp:{},nextSeq:1}}
function defaultNpcMind(){return{inited:0,version:1,agents:{},gossipLog:[],lastTickD:1}}
function defaultInfoGov(){return{inited:0,version:1,playerRoles:{},npcRoles:{},workOrders:[],reports:[],feed:[],npcHeard:{},nextSeq:1}}
function defaultGroom(){return{hairLen:2,beardLen:0,hairDays:0,beardDays:0,savedHs:null,savedBd:null,savedHairLen:null,savedBeardLen:null,savedHairType:null}}
function defaultWardrobe(){return{topOn:1,pantsOn:1,shoesOn:1,underwearCol:'#f8fafc',braCol:'#f472b6',dirty:0,daysSame:0,lastOutfit:0}}
function defaultEco(){return{events:[],npcMem:{},bizSec:{},heat:{barrio:0,ciudad:0,puerto:0,playa:0},rumors:[],delayed:[],investigations:[],autoLog:[]}}
function defaultCity(){return{lots:{},distVal:{barrio:1,ciudad:1,puerto:1,playa:1},paper:[]}}
function defaultWater(){return{containers:{cubeta:{owned:0,level:0,capacity:10,potable:0},galon:{owned:0,level:0,capacity:18.9,potable:1},botellon:{owned:0,level:0,capacity:18.9,potable:1,placedAt:''}},storage:{tinaco:0,tinacoCapacity:450,tinacoLevel:0,cisterna:0,cisternaCapacity:1000,cisternaLevel:0,potable:0,nonPotable:0}}}
function defaultGas(){return{tank:{owned:0,level:0,capacity:100,placedAt:''}}}
const DEFAULT_PHONE_APPS=['id','msg','map','hoy','perfil','mp','appstore','cfg'];
function defaultMedical(){return{inited:1,ailments:{},history:[],lastTickD:1,lastTickT:420}}
function defaultFiscal(){return{illicitCash:0,depositDay:0,depositTotal:0,declaredShifts:0,taxDue:0,lastAssessment:0}}
const D0={m:30,bank:0,banks:{cero:0,coop:0},cards:{cero:0,coop:0},txLog:[],fiscal:defaultFiscal(),economicConfig:defaultEconomicConfig(),ceroTax:0,debt:0,h:75,thirst:100,e:80,y:80,hp:100,t:420,d:1,rent:0,job:0,shifts:0,jobTrack:{lastWorkDay:0,hiredDay:0,missedDays:0,lateDays:0,warnings:0,firedCount:0,firedDay:0},hon:{g:0,p:0,c:0,m:0,k:0},rel:{},news:[],msgs:[],met:{},intro:0,playerName:'Alex',moto:0,fuel:0,car:0,fuel2:0,bet:0,prize:0,fiado:0,fiadoD:0,paidW:0,friDone:0,bill:0,task:null,gigs:0,ch:1,st:{},ev:'',docs:0,inv:['agua'],fridge:[],foodFresh:{},foodUnits:{},water:defaultWater(),gas:defaultGas(),medical:defaultMedical(),appliances:{},vices:{drunk:0,nic:0,alc:0,craving:0},env:{temp:29,comfort:'normal'},weapon:'',gCash:0,gIllicitCash:0,stash:[],stashes:{},sCash:0,sIllicitCash:0,stashCash:0,stashIllicitCash:0,cheated:false,cheatCount:0,wanted:0,fines:0,charges:[],jail:0,impound:{},inj:'',ill:'',medBill:0,ins:0,bag:'',mask:0,outfit:0,ownedOutfits:[0],closet:[],look:{hs:'short',hc:'#1a1410',bd:'none',ac:'none',cc:'#e63946',sk:'#c68642',gender:'male',hairType:'liso'},biz:{type:'',stock:0,emp:0,cash:0,taxDue:0,protPaid:0,protRefused:0},social:{partner:'',allies:[],enemies:[],favor:null,lastCallD:0},camp:{active:{},done:{},flags:{},decisions:[],clues:[],docs:[],pending:[]},huella:defaultHuella(),eco:defaultEco(),city:defaultCity(),life:defaultLife(),bizEco:defaultBizEco(),crim:defaultCrim(),homeSys:defaultHomeSys(),interiors:defaultInteriors(),vehWorld:defaultVehWorld(),audioCfg:defaultAudioCfg(),combatSys:defaultCombatSys(),phys:defaultPhys(),spatial:defaultSpatial(),worldExp:defaultWorldExp(),infra:defaultInfra(),electricalTopology:defaultElectricalTopology(),obj3d:defaultObj3d(),npcMind:defaultNpcMind(),infoGov:defaultInfoGov(),groom:defaultGroom(),wardrobe:defaultWardrobe(),driveMode:'steer_north',carib:null,nexus:null,patrimonio:null,homeLife:null,familyWorld:null,dailyLife:null,initialLife:null,saveVersion:2,playerPos:null,npcProfiles:{},npcStates:{},idDoc:0,lic:0,perm:0,edu:defaultEdu(),home:{ownBarrio:0,ownApto:0,aptoRent:0},util:{luz:'none',agua:'legal',net:'none',inv:0,tinaco:0,cama:0,fibra:0},grid:{eliteCut:0,watCut:0,netCut:0,fairMode:0},sectors:defaultSectors(),phone:{bat:88,data:120,plan:'prepago',planExp:0,sound:1,installedApps:[...DEFAULT_PHONE_APPS]},vs:{moto:{eng:85,tir:85,oil:80,col:'#2b2d42',turbo:0,alarm:0,glp:0,trunk:['parche'],glove:[]},car:{eng:90,tir:88,oil:85,col:'#8ecae6',turbo:0,alarm:0,glp:0,trunk:['bidon','parche'],glove:['papeles','botiquin']}}};
D0.worldGen={version:0,seed:0,generated:false,buildingIds:[],report:null};
D0.sessionId='';
D0.sessionSeed=null;
let S=JSON.parse(JSON.stringify(D0));
function roundCash(v){const n=Number(v);return Number.isFinite(n)?Math.round(n*100)/100:0}
function syncCashState(){
  const cash=Math.max(0,roundCash(S.m));
  S.m=cash;
  if(S.fiscal&&typeof S.fiscal==='object'){
    const prev=Number.isFinite(S.fiscal.illicitCash)?Math.max(0,roundCash(S.fiscal.illicitCash)):0;
    S.fiscal.illicitCash=Math.min(cash,prev);
  }
  return cash;
}
function depositCashToStash(cashKey,illicitKey,amount){
  const amt=Math.max(0,roundCash(amount));
  const cash=syncCashState();
  if(amt<=0||cash<amt)return {ok:false,moved:0,illicitMoved:0};
  if(!S.fiscal||typeof S.fiscal!=='object')S.fiscal=defaultFiscal();
  const pocketIllicit=Math.min(cash,Math.max(0,roundCash(S.fiscal.illicitCash)));
  const illicitMoved=Math.min(amt,pocketIllicit);
  S.m=Math.max(0,roundCash(cash-amt));
  S.fiscal.illicitCash=Math.max(0,roundCash(pocketIllicit-illicitMoved));
  S[cashKey]=Math.max(0,roundCash((Number(S[cashKey])||0)+amt));
  S[illicitKey]=Math.min(S[cashKey],Math.max(0,roundCash((Number(S[illicitKey])||0)+illicitMoved)));
  syncCashState();
  return {ok:true,moved:amt,illicitMoved,total:S[cashKey],illicitTotal:S[illicitKey]};
}
function withdrawCashFromStash(cashKey,illicitKey){
  const stored=Math.max(0,roundCash(Number(S[cashKey])||0));
  if(stored<=0)return {ok:false,moved:0,illicitMoved:0};
  if(!S.fiscal||typeof S.fiscal!=='object')S.fiscal=defaultFiscal();
  const storedIllicit=Math.min(stored,Math.max(0,roundCash(Number(S[illicitKey])||0)));
  S[cashKey]=0;
  S[illicitKey]=0;
  S.m=Math.max(0,roundCash((Number(S.m)||0)+stored));
  S.fiscal.illicitCash=Math.min(S.m,Math.max(0,roundCash((Number(S.fiscal.illicitCash)||0)+storedIllicit)));
  syncCashState();
  return {ok:true,moved:stored,illicitMoved:storedIllicit};
}
function moneyBreakdown(){
  const totalCash=syncCashState();
  const illicit=Math.min(totalCash,Math.max(0,roundCash(S.fiscal&&S.fiscal.illicitCash)));
  const cleanCash=Math.max(0,roundCash(totalCash-illicit));
  const bankCero=Math.max(0,roundCash(S.banks&&S.banks.cero));
  const bankCoop=Math.max(0,roundCash(S.banks&&S.banks.coop));
  const bankTotal=roundCash(bankCero+bankCoop);
  return {totalCash,cleanCash,illicit,bankCero,bankCoop,bankTotal};
}
function syncBankTotal(){S.banks=S.banks||{cero:S.bank||0,coop:0};S.banks.cero=Math.max(0,roundCash(S.banks.cero));S.banks.coop=Math.max(0,roundCash(S.banks.coop));S.bank=roundCash(S.banks.cero+S.banks.coop)}
try{const s=localStorage.getItem('islacero2');if(s){const p0=JSON.parse(s);S=Object.assign(S,p0);S.economicConfig=p0.economicConfig?Object.assign(defaultEconomicConfig(),p0.economicConfig||{}):{profile:'legacy',scales:{wages:1,rent:1,maintenance:1,electricity:1,inventoryPurchase:1,transport:1,consumptionDemand:1},calibratedD:0};S.hon=Object.assign({g:0,p:0,c:0,m:0,k:0},p0.hon||{});S.rel=Object.assign({},p0.rel||{});S.st=Object.assign({},p0.st||{});if(!Array.isArray(S.msgs))S.msgs=[];if(!Array.isArray(S.inv))S.inv=['agua'];if(!Array.isArray(S.stash))S.stash=[];if(!Array.isArray(S.fridge))S.fridge=[];S.foodFresh=Object.assign({},p0.foodFresh||{});S.appliances=Object.assign({},p0.appliances||{});S.vices=Object.assign({drunk:0,nic:0,alc:0,craving:0},p0.vices||{});S.env=Object.assign({temp:29,comfort:'normal'},p0.env||{});S.weapon=p0.weapon||'';if(!Array.isArray(S.charges))S.charges=[];S.impound=Object.assign({},p0.impound||{});const deEdu=defaultEdu(),peEdu=p0.edu||{};S.edu=Object.assign(deEdu,peEdu);S.edu.courses=Object.assign({},peEdu.courses||{});S.edu.enrollments=Object.assign({},peEdu.enrollments||{});S.edu.certs=Object.assign(defaultEdu().certs,peEdu.certs||{});S.edu.theory=Object.assign({},peEdu.theory||{});S.edu.workExp=Object.assign({},peEdu.workExp||{});S.edu.instRep=Object.assign(defaultEdu().instRep,peEdu.instRep||{});if(!Array.isArray(S.edu.transcript))S.edu.transcript=[];if(!Array.isArray(S.edu.dropped))S.edu.dropped=[];if(!Array.isArray(S.edu.classmates))S.edu.classmates=[];if(!Array.isArray(S.edu.events))S.edu.events=[];if(S.edu.lvl>=1)S.edu.basic=1;S.home=Object.assign({ownBarrio:0,ownApto:0,aptoRent:0},p0.home||{});S.util=Object.assign({luz:'legal',agua:'legal',net:'none',inv:0,tinaco:0,cama:0,fibra:0},p0.util||{});S.grid=Object.assign({eliteCut:0,watCut:0,netCut:0,fairMode:0},p0.grid||{});S.sectors=Object.assign(defaultSectors(),p0.sectors||{});S.phone=Object.assign({bat:88,data:120,plan:'prepago',planExp:0,sound:1,installedApps:[...DEFAULT_PHONE_APPS]},p0.phone||{});if(!Array.isArray(S.phone.installedApps)||!S.phone.installedApps.length)S.phone.installedApps=[...DEFAULT_PHONE_APPS];DEFAULT_PHONE_APPS.forEach(a=>{if(!S.phone.installedApps.includes(a))S.phone.installedApps.push(a)});S.look=Object.assign({hs:'short',hc:'#1a1410',bd:'none',ac:'none',cc:'#e63946',sk:'#c68642',gender:'male',hairType:'liso'},p0.look||{});S.biz=Object.assign({type:'',stock:0,emp:0,cash:0,taxDue:0,protPaid:0,protRefused:0},p0.biz||{});S.social=Object.assign({partner:'',allies:[],enemies:[],favor:null,lastCallD:0},p0.social||{});if(!Array.isArray(S.social.allies))S.social.allies=[];if(!Array.isArray(S.social.enemies))S.social.enemies=[];S.camp=Object.assign({active:{},done:{},flags:{},decisions:[],clues:[],docs:[],pending:[]},p0.camp||{});S.camp.active=Object.assign({},S.camp.active||{});S.camp.done=Object.assign({},S.camp.done||{});S.camp.flags=Object.assign({},S.camp.flags||{});if(!Array.isArray(S.camp.decisions))S.camp.decisions=[];if(!Array.isArray(S.camp.clues))S.camp.clues=[];if(!Array.isArray(S.camp.docs))S.camp.docs=[];if(!Array.isArray(S.camp.pending))S.camp.pending=[];const dh=defaultHuella(),ph=p0.huella||{};S.huella={trades:Object.assign(dh.trades,ph.trades||{}),apt:Object.assign(dh.apt,ph.apt||{}),upgrades:Object.assign(dh.upgrades,ph.upgrades||{}),boosts:Object.assign(dh.boosts,ph.boosts||{}),know:Object.assign({},ph.know||{}),specs:Object.assign({},ph.specs||{}),repLog:Object.assign({},ph.repLog||{}),dailyCap:Object.assign({},ph.dailyCap||{}),trainDay:ph.trainDay||0,mentors:Object.assign({},ph.mentors||{}),log:Array.isArray(ph.log)?ph.log:[],km:ph.km||0};const de=defaultEco(),pe=p0.eco||{};S.eco={events:Array.isArray(pe.events)?pe.events:[],npcMem:Object.assign({},pe.npcMem||{}),bizSec:Object.assign({},pe.bizSec||{}),heat:Object.assign(de.heat,pe.heat||{}),rumors:Array.isArray(pe.rumors)?pe.rumors:[],delayed:Array.isArray(pe.delayed)?pe.delayed:[],investigations:Array.isArray(pe.investigations)?pe.investigations:[],autoLog:Array.isArray(pe.autoLog)?pe.autoLog:[]};const dc=defaultCity(),pc=p0.city||{};S.city={lots:Object.assign({},pc.lots||{}),distVal:Object.assign(dc.distVal,pc.distVal||{}),paper:Array.isArray(pc.paper)?pc.paper:[]};const dl=defaultLife(),pl0=p0.life||{};S.life={inited:pl0.inited||0,profiles:Object.assign({},pl0.profiles||{}),knowledge:Object.assign({},pl0.knowledge||{}),rels:Object.assign({},pl0.rels||{}),memories:Array.isArray(pl0.memories)?pl0.memories:[],posts:Array.isArray(pl0.posts)?pl0.posts:[],newsPortal:Array.isArray(pl0.newsPortal)?pl0.newsPortal:[],chats:Object.assign({},pl0.chats||{}),rumors:Array.isArray(pl0.rumors)?pl0.rumors:[],rep:Object.assign(dl.rep,pl0.rep||{}),following:Array.isArray(pl0.following)?pl0.following:[],blocked:Array.isArray(pl0.blocked)?pl0.blocked:[],lastDailyD:pl0.lastDailyD||0,lastHourKey:pl0.lastHourKey||''};const db=defaultBizEco(),pb=p0.bizEco||{};S.bizEco={inited:pb.inited||0,businesses:Object.assign({},pb.businesses||{}),npcNeeds:Object.assign({},pb.npcNeeds||{}),suppliers:Object.assign({},pb.suppliers||{}),brands:Object.assign({},pb.brands||{}),labor:Object.assign({},pb.labor||{}),deceased:Object.assign({},pb.deceased||{}),playerCareer:Object.assign({offer:null,lastOfferD:0},pb.playerCareer||{}),lastNpcFoundD:pb.lastNpcFoundD||0,npcStudies:Object.assign({},pb.npcStudies||{}),vacantLots:Array.isArray(pb.vacantLots)?pb.vacantLots:db.vacantLots,lastDailyD:pb.lastDailyD||0,history:Array.isArray(pb.history)?pb.history:[],circulationLedger:Array.isArray(pb.circulationLedger)?pb.circulationLedger:[],contracts:Array.isArray(pb.contracts)?pb.contracts:[],economicEvents:Array.isArray(pb.economicEvents)?pb.economicEvents:[],sequence:Object.assign({economic:1,contract:1},pb.sequence||{})};const dcr=defaultCrim(),pcr=p0.crim||{};S.crim={inited:pcr.inited||0,cases:Array.isArray(pcr.cases)?pcr.cases:[],stolenItems:Array.isArray(pcr.stolenItems)?pcr.stolenItems:[],heists:Array.isArray(pcr.heists)?pcr.heists:[],npcRecords:Object.assign({},pcr.npcRecords||{}),playerRecord:Object.assign(dcr.playerRecord,pcr.playerRecord||{}),victimLog:Array.isArray(pcr.victimLog)?pcr.victimLog:[],pendingBusinessThefts:Array.isArray(pcr.pendingBusinessThefts)?pcr.pendingBusinessThefts:[],lastDailyD:pcr.lastDailyD||0};const dhs=defaultHomeSys(),phs=p0.homeSys||{};S.homeSys={inited:phs.inited||0,props:Object.assign({},phs.props||{}),storage:Array.isArray(phs.storage)?phs.storage:[],deliveries:Array.isArray(phs.deliveries)?phs.deliveries:[],lastDailyD:phs.lastDailyD||0,elecBill:phs.elecBill||0,watBill:phs.watBill||0,powerCutOverride:phs.powerCutOverride||0};const din=defaultInteriors(),pin=p0.interiors||{};S.interiors={inited:pin.inited||0,blueprints:Object.assign({},pin.blueprints||{}),customMods:Object.assign({},pin.customMods||{}),lastDailyD:pin.lastDailyD||0};const dvw=defaultVehWorld(),pvw=p0.vehWorld||{};S.vehWorld={inited:pvw.inited||0,units:Object.assign({},pvw.units||{}),activeUnitId:pvw.activeUnitId||'',logistics:Array.isArray(pvw.logistics)?pvw.logistics:[],accidents:Array.isArray(pvw.accidents)?pvw.accidents:[],fuelPrice:pvw.fuelPrice||1.0,lastDailyD:pvw.lastDailyD||0,simMode:pvw.simMode||'near'};S.audioCfg=Object.assign(defaultAudioCfg(),p0.audioCfg||{});const dcs=defaultCombatSys(),pcs=p0.combatSys||{};S.combatSys={inited:pcs.inited||0,weapons:Object.assign({},pcs.weapons||{}),equippedUid:pcs.equippedUid||'',holstered:pcs.holstered!==undefined?pcs.holstered:1,ammoStock:Object.assign(dcs.ammoStock,pcs.ammoStock||{}),license:Object.assign(dcs.license,pcs.license||{}),armory:{stock:Object.assign(dcs.armory.stock,(pcs.armory&&pcs.armory.stock)||{}),lastRestockDay:(pcs.armory&&pcs.armory.lastRestockDay)||1,salesLog:Array.isArray(pcs.armory&&pcs.armory.salesLog)?pcs.armory.salesLog:[]},clandestine:{unlocked:(pcs.clandestine&&pcs.clandestine.unlocked)||0,offers:Array.isArray(pcs.clandestine&&pcs.clandestine.offers)?pcs.clandestine.offers:[],lastOfferDay:(pcs.clandestine&&pcs.clandestine.lastOfferDay)||0,heat:(pcs.clandestine&&pcs.clandestine.heat)||0},npcArmed:Object.assign({},pcs.npcArmed||{}),stats:Object.assign(dcs.stats,pcs.stats||{}),incidents:Array.isArray(pcs.incidents)?pcs.incidents:[],nextSeq:pcs.nextSeq||1};if(!Array.isArray(S.combatSys.license.history))S.combatSys.license.history=[];const dph=defaultPhys(),pph=p0.phys||{};S.phys={inited:pph.inited||0,saveVersion:Math.max(2,pph.saveVersion||p0.saveVersion||1),storages:Object.assign(dph.storages,pph.storages||{}),foodOrders:Array.isArray(pph.foodOrders)?pph.foodOrders:[],onlineOrders:Array.isArray(pph.onlineOrders)?pph.onlineOrders:[],deliveriesDone:Array.isArray(pph.deliveriesDone)?pph.deliveriesDone:[],deliveryJob:Object.assign(dph.deliveryJob,pph.deliveryJob||{}),npcCouriers:Object.assign({},pph.npcCouriers||{}),atms:Object.assign({},pph.atms||{}),inkStain:Object.assign(dph.inkStain,pph.inkStain||{}),txIds:Object.assign({},pph.txIds||{}),parkingOcc:Object.assign({},pph.parkingOcc||{}),homeDecor:Object.assign({},pph.homeDecor||{}),hudMode:pph.hudMode||'smart',loans:Array.isArray(pph.loans)?pph.loans:[],creditScore:typeof pph.creditScore==='number'?pph.creditScore:620,agendaNotified:Object.assign({},pph.agendaNotified||{}),nextSeq:pph.nextSeq||1,lastDailyD:pph.lastDailyD||0};const dsp=defaultSpatial(),psp=p0.spatial||{};S.spatial={inited:psp.inited||0,version:Math.max(4,psp.version||1),gridCellSize:psp.gridCellSize||2,blocks:Object.assign({},psp.blocks||{}),customParcels:Object.assign({},psp.customParcels||{}),customBuildings:Object.assign({},psp.customBuildings||{}),reservations:Object.assign({},psp.reservations||{}),demolished:Array.isArray(psp.demolished)?psp.demolished:[],expansions:Object.assign({},psp.expansions||{}),interiors:Object.assign({},psp.interiors||{}),addresses:Object.assign({},psp.addresses||{}),roadClosures:Object.assign({},psp.roadClosures||{}),mutations:Object.assign({version:0,history:[],subscriptions:{}},psp.mutations||{}),topology:Object.assign({nodes:{},edges:{},crosswalks:{},parking:{},entrances:{}},psp.topology||{}),networks:Object.assign({pedestrian:{nodes:{},edges:{}},vehicle:{nodes:{},edges:{}},publicTransport:{nodes:{},edges:{}},emergency:{nodes:{},edges:{}},interior:{nodes:{},edges:{}}},psp.networks||{}),infrastructure:Object.assign({electricity:{nodes:{},edges:{}},water:{nodes:{},edges:{}},telecom:{nodes:{},edges:{}},sewer:{nodes:{},edges:{}},urban:{nodes:{},edges:{}}},psp.infrastructure||{}),roadMutations:Array.isArray(psp.roadMutations)?psp.roadMutations:[],history:Array.isArray(psp.history)?psp.history:[],nextSeq:psp.nextSeq||1};const dwe=defaultWorldExp(),pwe=p0.worldExp||{};S.worldExp={inited:pwe.inited||0,version:Math.max(2,pwe.version||1),mapZoom:typeof pwe.mapZoom==='number'?pwe.mapZoom:2,explored:Object.assign({barrio:1},pwe.explored||{}),regions:Object.assign({},pwe.regions||{}),sectors:Object.assign({},pwe.sectors||{}),growthDay:pwe.growthDay||0,customRegions:Object.assign({},pwe.customRegions||{}),customDistricts:Object.assign({},pwe.customDistricts||{}),npcRegions:Object.assign({},pwe.npcRegions||{}),homes:Object.assign(dwe.homes,pwe.homes||{}),problems:Object.assign(dwe.problems,pwe.problems||{}),autoEvents:Array.isArray(pwe.autoEvents)?pwe.autoEvents:[]};const dinf=defaultInfra(),pinf=p0.infra||{};S.infra={inited:pinf.inited||0,version:pinf.version||1,resources:Object.assign({},pinf.resources||{}),power:pinf.power||null,water:pinf.water||null,net:pinf.net||null,fuel:pinf.fuel||null,shops:Object.assign({},pinf.shops||{}),port:pinf.port||null,companies:Object.assign({},pinf.companies||{}),playerOps:Object.assign(dinf.playerOps,pinf.playerOps||{}),populationBaseline:Object.assign({},pinf.populationBaseline||{}),ceroDirector:Object.assign(dinf.ceroDirector,pinf.ceroDirector||{}),crises:Array.isArray(pinf.crises)?pinf.crises:[],lastTickD:pinf.lastTickD||1,nextSeq:pinf.nextSeq||1};const do3=defaultObj3d(),po3=p0.obj3d||{};S.obj3d={inited:po3.inited||0,version:po3.version||1,instances:Object.assign({},po3.instances||{}),roomTemp:Object.assign({},po3.roomTemp||{}),nextSeq:po3.nextSeq||1};const dnm=defaultNpcMind(),pnm=p0.npcMind||{};S.npcMind={inited:pnm.inited||0,version:pnm.version||1,agents:Object.assign({},pnm.agents||{}),gossipLog:Array.isArray(pnm.gossipLog)?pnm.gossipLog:[],lastTickD:pnm.lastTickD||1};const dig=defaultInfoGov(),pig=p0.infoGov||{};S.infoGov={inited:pig.inited||0,version:pig.version||1,playerRoles:Object.assign({},pig.playerRoles||{}),npcRoles:Object.assign({},pig.npcRoles||{}),workOrders:Array.isArray(pig.workOrders)?pig.workOrders:[],reports:Array.isArray(pig.reports)?pig.reports:[],feed:Array.isArray(pig.feed)?pig.feed:[],npcHeard:Object.assign({},pig.npcHeard||{}),nextSeq:pig.nextSeq||1};S.groom=Object.assign(defaultGroom(),p0.groom||{});S.wardrobe=Object.assign(defaultWardrobe(),p0.wardrobe||{});S.ceroTax=Number.isFinite(p0.ceroTax)?p0.ceroTax:0;S.saveVersion=2;S.playerPos=p0.playerPos&&typeof p0.playerPos.x==='number'?Object.assign({},p0.playerPos):null;S.vehPos=p0.vehPos&&typeof p0.vehPos==='object'?Object.assign({},p0.vehPos):{};S.npcProfiles=Object.assign({},p0.npcProfiles||{});S.npcStates=Object.assign({},p0.npcStates||{});S.banks=p0.banks?Object.assign({cero:0,coop:0},p0.banks):{cero:p0.bank||0,coop:0};S.cards=Object.assign({cero:0,coop:0},p0.cards||{});if(!Array.isArray(S.txLog))S.txLog=[];if(!Array.isArray(S.ownedOutfits)||!S.ownedOutfits.length)S.ownedOutfits=[0];if(!S.ownedOutfits.includes(S.outfit||0))S.ownedOutfits.push(S.outfit||0);if(!Array.isArray(S.closet))S.closet=[];syncBankTotal();S.vs={moto:Object.assign({eng:85,tir:85,oil:80,col:'#2b2d42',turbo:0,alarm:0,glp:0,trunk:['parche'],glove:[]},(p0.vs&&p0.vs.moto)||{}),car:Object.assign({eng:90,tir:88,oil:85,col:'#8ecae6',turbo:0,alarm:0,glp:0,trunk:['bidon','parche'],glove:['papeles','botiquin']},(p0.vs&&p0.vs.car)||{})}}}catch(e){}
S.bankAccounts=S.bankAccounts&&typeof S.bankAccounts==='object'?Object.assign({cero:0,coop:0},S.bankAccounts):{cero:!!(S.banks&&S.banks.cero||S.cards&&S.cards.cero),coop:!!(S.banks&&S.banks.coop||S.cards&&S.cards.coop)};
S.jobTrack=Object.assign({lastWorkDay:0,hiredDay:0,missedDays:0,lateDays:0,warnings:0,firedCount:0,firedDay:0},S.jobTrack||{});
syncCashState();
S.bizEco.labor=S.bizEco.labor&&typeof S.bizEco.labor==='object'?S.bizEco.labor:{};
S.bizEco.deceased=S.bizEco.deceased&&typeof S.bizEco.deceased==='object'?S.bizEco.deceased:{};
S.bizEco.playerCareer=S.bizEco.playerCareer&&typeof S.bizEco.playerCareer==='object'?S.bizEco.playerCareer:{offer:null,lastOfferD:0};
S.bizEco.lastNpcFoundD=Number.isFinite(S.bizEco.lastNpcFoundD)?S.bizEco.lastNpcFoundD:0;
S.toiletDueDay=Number.isFinite(S.toiletDueDay)?S.toiletDueDay:(S.d||1)+3;
S.worldGen={version:0,seed:0,generated:false,buildingIds:[],report:null};
if(S.spatial&&S.spatial.customBuildings){
  for(const [cid,cb] of Object.entries(S.spatial.customBuildings)){
    if(/^proc_/.test(cid)||(cb&&cb.proceduralWorld))delete S.spatial.customBuildings[cid];
  }
}
if(S.bizEco&&S.bizEco.businesses){
  for(const cid of Object.keys(S.bizEco.businesses))if(/^proc_biz_/.test(cid))delete S.bizEco.businesses[cid];
}
if(S.infra&&S.infra.shops){
  for(const cid of Object.keys(S.infra.shops))if(/^shop_proc_/.test(cid))delete S.infra.shops[cid];
}
if(!S.water||typeof S.water!=='object')S.water=defaultWater();
S.water.containers=Object.assign(defaultWater().containers,S.water.containers||{});
if(S.water.containers.botellon&&S.water.containers.botellon.placedAt===undefined)S.water.containers.botellon.placedAt='';
S.water.storage=Object.assign(defaultWater().storage,S.water.storage||{});
if(S.util&&S.util.tinaco)S.water.storage.tinaco=1;
if(!S.gas||typeof S.gas!=='object')S.gas=defaultGas();
S.gas.tank=Object.assign(defaultGas().tank,S.gas.tank||{});
if(!S.medical||typeof S.medical!=='object')S.medical=defaultMedical();
S.medical=Object.assign(defaultMedical(),S.medical);
S.medical.ailments=Object.assign({},S.medical.ailments||{});
S.medical.history=Array.isArray(S.medical.history)?S.medical.history:[];
const ITEMS={
  bidon:{n:'Bidón de gasolina',c:16,w:3.0,d:'+45% gasolina'},
  aceite:{n:'Cuarto de aceite',c:14,w:1.2,d:'+55% aceite al motor'},
  parche:{n:'Kit de calibración de emisores',c:18,w:.8,d:'+50% estado de levitación'},
  botiquin:{n:'Botiquín',c:22,w:1.2,d:'+45 salud, alivia golpe'},
  suero_oral:{n:'Suero oral',c:8,w:.5,medicine:1,d:'Hidrata y ayuda contra deshidratación, ameba e intoxicación'},
  antipiretico:{n:'Antipirético',c:12,w:.2,medicine:1,d:'Reduce fiebre tropical y gripe leve'},
  jarabe_tos:{n:'Jarabe para tos seca',c:10,w:.35,medicine:1,d:'Alivia tos seca y gripe tropical leve'},
  vendaje:{n:'Vendaje estéril',c:9,w:.2,medicine:1,d:'Cubre rasguños y reduce hematomas'},
  antibioticos:{n:'Antibióticos',c:28,w:.3,medicine:1,d:'Tratamiento limitado contra neumonía o infección'},
  posima_energia:{n:'Pócima de energía tropical',c:34,w:.35,medicine:1,d:'Recupera energía y mejora resistencia durante 2 días'},
  posima_inmunidad:{n:'Pócima inmunológica',c:42,w:.35,medicine:1,d:'Reduce temporalmente el riesgo de padecimientos durante 3 días'},
  posima_nutricion:{n:'Pócima nutricional',c:30,w:.35,medicine:1,d:'Comida y bebida recuperan más durante 2 días'},
  agua:{n:'Agua fría',c:1.5,w:.5,food:1,drink:1,h:10,e:8,perish:0,d:'Bebida que recupera sed y energía; puedes beberla o guardarla'},
  funda_agua:{n:'Funda de agua potable',c:1,w:.25,food:1,drink:1,potable:1,h:4,e:3,perish:0,d:'Agua potable sellada de 500 ml'},
  botella_agua:{n:'Botella de agua potable',c:2,w:.6,food:1,drink:1,potable:1,h:8,e:5,perish:0,d:'Botella potable reutilizable de 600 ml'},
  cubeta_agua:{n:'Cubeta de agua no potable',c:3,w:10.5,container:1,potable:0,d:'10 L para limpieza y lavado. Beberla puede causar ameba.'},
  galon_agua:{n:'Galón de agua potable',c:12,w:4.5,container:1,potable:1,d:'18.9 L potable recargable; ideal para llevar a casa.'},
  botellon_agua:{n:'Botellón de agua potable',c:18,w:10.5,container:1,potable:1,d:'18.9 L potable recargable en colmados; puedes colocarlo en 3D en tu vivienda.'},
  tanque_gas:{n:'Tanque de gas GLP (25 lb)',c:22,w:11.0,gasTank:1,d:'Cilindro GLP para estufa doméstica; colócalo en 3D en tu vivienda o recárgalo en una Planta de Gas.'},
  empanada:{n:'Empanada tibia',c:1.5,w:.25,food:1,h:18,e:4,perish:1,d:'+18 hambre (perecedero)'},
  hotdog:{n:'Hot dog callejero',c:2,w:.35,food:1,h:28,e:5,perish:1,d:'+28 hambre (perecedero)'},
  fritura:{n:'Fritura del barrio',c:1.5,w:.3,food:1,h:25,e:4,perish:1,d:'+25 hambre (perecedero)'},
  chimi:{n:'Chimi callejero',c:3,w:.4,food:1,h:36,e:6,perish:1,d:'+36 hambre (perecedero)'},
  mangu:{n:'Mangú con salami',c:3.5,w:.6,food:1,h:45,e:8,perish:1,d:'+45 hambre (perecedero)'},
  plato_criollo:{n:'Comida criolla',c:5,w:.7,food:1,h:55,e:10,perish:1,d:'+55 hambre (perecedero)'},
  pescado:{n:'Pescado con tostones',c:22,w:.8,food:1,h:65,e:10,perish:1,d:'+65 hambre (perecedero)'},
  coco:{n:'Coco frío',c:8,w:.6,food:1,drink:1,h:18,e:18,perish:1,d:'+18 hambre, +18 energía'},
  coco_fresco:{n:'Agua de coco fresca',c:4,w:.6,food:1,drink:1,h:18,e:15,perish:1,d:'+18 hambre, +15 energía'},
  refresco:{n:'Refresco frío',c:1.5,w:.5,food:1,drink:1,h:15,e:8,perish:0,d:'+15 hambre, +8 energía'},
  cafe_taza:{n:'Café cargado',c:1.5,w:.3,food:1,drink:1,h:4,e:25,perish:0,d:'+25 energía'},
  cafe_especialidad:{n:'Café de especialidad',c:22,w:.3,food:1,drink:1,h:4,e:40,perish:0,d:'+40 energía'},
  cafe_valle:{n:'Café de Valle Verde',c:6,w:.3,food:1,drink:1,h:4,e:28,perish:0,d:'+28 energía'},
  cafe_carretera:{n:'Café de carretera',c:5,w:.3,food:1,drink:1,h:4,e:22,perish:0,d:'+22 energía'},
  cafe_camionero:{n:'Café camionero',c:4,w:.3,food:1,drink:1,h:4,e:28,perish:0,d:'+28 energía'},
  cafe_espeso:{n:'Café espeso',c:4,w:.3,food:1,drink:1,h:4,e:26,perish:0,d:'+26 energía'},
  cafe_expresso:{n:'Café expreso',c:8,w:.3,food:1,drink:1,h:4,e:26,perish:0,d:'+26 energía'},
  empanada_casera:{n:'Empanada casera',c:5,w:.25,food:1,h:24,e:4,perish:1,d:'+24 hambre (perecedera)'},
  empanada_horneada:{n:'Empanada recién horneada',c:4,w:.25,food:1,h:22,e:4,perish:1,d:'+22 hambre (perecedera)'},
  almuerzo_ejecutivo:{n:'Almuerzo ejecutivo',c:38,w:.8,food:1,h:80,e:10,hp:20,perish:1,d:'+80 hambre, +20 salud (perecedero)'},
  almuerzo_dia:{n:'Almuerzo del día',c:18,w:.8,food:1,h:60,e:10,perish:1,d:'+60 hambre (perecedero)'},
  plato_obrero:{n:'Plato obrero',c:9,w:.8,food:1,h:48,e:8,perish:1,d:'+48 hambre (perecedero)'},
  plato_obrero_sur:{n:'Plato Obrero del Sur',c:8,w:.8,food:1,h:52,e:8,perish:1,d:'+52 hambre (perecedero)'},
  plato_dia:{n:'Plato del día',c:12,w:.8,food:1,h:50,e:8,perish:1,d:'+50 hambre (perecedero)'},
  comida_carretera:{n:'Comida de carretera',c:11,w:.8,food:1,h:55,e:8,perish:1,d:'+55 hambre (perecedera)'},
  helado_tropical:{n:'Helado tropical',c:6,w:.35,food:1,h:20,e:15,perish:1,d:'+20 hambre, +15 energía (perecedero)'},
  coctel_tropical:{n:'Cóctel tropical',c:24,w:.5,food:1,drink:1,h:30,e:25,perish:0,d:'+30 hambre, +25 energía'},
  coctel_neon:{n:'Cóctel Neón VIP',c:24,w:.5,vice:'alc',drunk:26,dep:9,e:30,hp:0,d:'+30 energía, contiene alcohol'},
  cerveza_bar:{n:'Cerveza fría de barra',c:9,w:.5,vice:'alc',drunk:22,dep:8,e:18,hp:0,d:'+18 energía, contiene alcohol'},
  cerveza_gobernador:{n:'Cerveza Gobernador fría',c:10,w:.55,vice:'alc',drink:1,drunk:24,dep:9,e:16,hp:0,d:'Cerveza fría vestida de novia · +16 energía, sube alcohol'},
  ron_bar:{n:'Trago de ron',c:15,w:.5,vice:'alc',drunk:38,dep:12,e:25,hp:0,d:'+25 energía, contiene alcohol'},
  trago_grabul:{n:'Trago de Ron Grabul',c:12,w:.35,vice:'alc',drink:1,drunk:34,dep:13,e:22,hp:0,d:'Romo fuerte de esquina · +22 energía, pega duro'},
  ron_grabul:{n:'Botella de Ron Grabul',c:26,w:1.0,vice:'alc',drink:1,drunk:48,dep:18,e:28,hp:0,d:'Botella entera de Ron Grabul · alto grado alcohólico'},
  destornillador:{n:'Destornillador aislado',c:18,w:.4,tool:1,d:'Abre cajas eléctricas y fuerza cerraduras'},
  alicate:{n:'Alicate electricista',c:28,w:.5,tool:1,d:'Herramienta segura para manipular breakers y cables'},
  llave_inglesa:{n:'Llave inglesa',c:34,w:1.1,tool:1,d:'Reparación de emergencia de motor (+28%) en carretera'},
  linterna:{n:'Linterna LED',c:22,w:.3,tool:1,d:'Duplica la visibilidad en apagones y locales oscuros'},
  paraguas:{n:'Paraguas plegable',c:18,w:.4,tool:1,d:'Te cubre de la lluvia en 3D y evita fiebre/desgaste'},
  cinta_aislante:{n:'Cinta aislante',c:12,w:.2,tool:1,d:'Reduce riesgo de corrientazo en cajas y postes'},
  powerbank:{n:'Cargador portátil (Powerbank)',c:38,w:.3,d:'Recarga +65% batería del CERO-TEL en cualquier lugar'},
  laptop:{n:'💻 Portátil CeroBook',c:165,w:1.6,tool:1,d:'Necesaria para trabajo remoto y cursos online desde casa'},
  papeles:{n:'Papeles y seguro',c:45,w:.1,d:'En guantera/bolsillo evita multas AMET'},
  pasamontanas:{n:'Pañuelo / Pasamontañas',c:20,w:.2,d:'Cubre tu rostro ante cámaras y testigos'},
  ganzua:{n:'Ganzúa',c:35,w:.3,d:'Mejora hurtos en interiores y cajas'},
  usb:{n:'USB Cero-OS',c:65,w:.1,d:'Hackea cámaras, cajeros y servidores'},
  cafe_grano:{n:'Café artesanal',c:18,w:1.5,val:36,d:'Mercancía legal (se vende en Café Cristal / Hotel)'},
  artesania:{n:'Artesanía caribeña',c:14,w:.6,val:30,d:'Mercancía legal (se vende en Costa Dorada)'},
  cartera:{n:'Billetera ajena',c:25,w:.1,ill:1,tier:1,val:30,d:'Objeto robado · vendible en Casa de Empeño'},
  licor:{n:'Ron añejo',c:22,w:1.0,ill:1,tier:1,val:28,d:'Botella fina · vendible en Empeño'},
  perfume:{n:'Perfume importado',c:32,w:.4,ill:1,tier:1,val:38,d:'Frasco caro · vendible en Empeño'},
  celular:{n:'Smartphone Cero-Pro',c:45,w:.3,ill:1,tier:2,val:52,d:'Requiere reputación Calle ≥10 en Empeño'},
  reloj:{n:'Reloj de lujo',c:55,w:.2,ill:1,tier:2,val:65,d:'Requiere reputación Calle ≥10 en Empeño'},
  cadena:{n:'Cadena de oro',c:68,w:.2,ill:1,tier:2,val:78,d:'Requiere reputación Calle ≥10 en Empeño'},
  tablet:{n:'Tableta corporativa',c:90,w:.7,ill:1,tier:3,val:110,d:'Alto riesgo · Empeño VIP (Calle ≥25)'},
  joya:{n:'Joya VIP',c:135,w:.2,ill:1,tier:3,val:160,d:'Alto riesgo · Empeño VIP (Calle ≥25)'},
  taladro:{n:'Taladro inalámbrico',c:52,w:1.4,tool:1,d:'Acelera reparaciones, carpintería y obras del hogar'},
  sierra:{n:'Sierra de mano',c:26,w:1.0,tool:1,d:'Herramienta de corte para construcción y mejoras'},
  multimetro:{n:'Multímetro digital',c:42,w:.4,tool:1,d:'Diagnostica fallos eléctricos y averías con precisión'},
  soldador:{n:'Cautín / Soldador',c:36,w:.6,tool:1,d:'Repara electrodomésticos y placas electrónicas'},
  cinta_metrica:{n:'Cinta métrica',c:10,w:.2,tool:1,d:'Mide espacios para muebles y ampliaciones'},
  candado:{n:'Candado reforzado',c:24,w:.5,tool:1,d:'Protege cajas eléctricas, baúles y accesos'},
  detergente:{n:'Detergente líquido',c:11,w:1.0,d:'Insumo para ciclos de lavado en tu lavadora'},
  jabon:{n:'Jabón de baño',c:5,w:.2,d:'Requerido para lavar ropa; aseo rápido (+28 higiene)'},
  pilas:{n:'Paquete de pilas AA',c:8,w:.15,d:'Repuesto para linternas, radios y controles'},
  termo_cafe:{n:'Termo de café caliente',c:9,w:.6,food:1,h:6,e:35,perish:0,d:'+35 energía portátil'},
  comida_mascota:{n:'Comida para mascota',c:6,w:.8,pet:1,d:'Croquetas nutritivas (+45 hambre para perros, gatos o callejeros)'},
  golosina_mascota:{n:'Premio / Galleta animal',c:4,w:.2,pet:1,d:'+18 hambre, +22 ánimo y +16 confianza animal'},
  juguete_mascota:{n:'Juguete de mascota',c:12,w:.3,pet:1,d:'Reutilizable: +28 ánimo y +12 vínculo al jugar con mascotas'},
  champu_mascota:{n:'Champú antipulgas',c:10,w:.4,pet:1,d:'+55 higiene animal y elimina pulgas/garrapatas'},
  botiquin_vet:{n:'Kit veterinario básico',c:18,w:.5,pet:1,d:'+45 salud animal, desparasita y cura heridas leves'},
  collar_mascota:{n:'Collar identificador',c:14,w:.15,pet:1,d:'Collar de seguridad para adoptar y distinguir tu mascota'},
  // --- Catálogo ampliado de objetos portátiles (Hogar, Cocina, Vehículos, Personal, Construcción, Comercio) ---
  escoba:{n:'Escoba doméstica',c:10,w:.8,tool:1,d:'Barre polvo y suciedad del suelo en tu vivienda'},
  suape:{n:'Suape / Trapeador',c:12,w:.9,tool:1,d:'Limpia y desinfecta pisos en casa o negocio'},
  recogedor:{n:'Recogedor plástico',c:6,w:.4,tool:1,d:'Complemento para barrer y recoger residuos'},
  esponja:{n:'Esponja de fregar',c:3,w:.1,d:'Insumo de limpieza para trastes y superficies'},
  platos:{n:'Juego de platos',c:14,w:1.2,d:'Vajilla doméstica para servir comidas en casa'},
  vasos:{n:'Juego de vasos',c:10,w:.9,d:'Vasos reutilizables para agua, jugos y bebidas'},
  cubiertos:{n:'Juego de cubiertos',c:11,w:.5,d:'Tenedores, cuchillos y cucharas de cocina'},
  olla:{n:'Olla de cocina',c:22,w:1.5,tool:1,d:'Utensilio esencial para guisos, arroz y sopas'},
  sarten:{n:'Sartén antiadherente',c:18,w:1.1,tool:1,d:'Ideal para frituras, huevos y salteados'},
  aceite_cocina:{n:'Aceite de cocinar',c:9,w:.9,ing:1,d:'Ingrediente básico para freír y sazonar'},
  azucar:{n:'Funda de azúcar',c:5,w:1.0,ing:1,d:'Endulzante para café, jugos y postres'},
  pan_agua:{n:'Pan de agua fresco',c:1.5,w:.35,food:1,h:18,e:6,perish:1,d:'Pan criollo crujiente (+18 hambre, +6 energía)'},
  vegetales:{n:'Bolsa de vegetales frescos',c:7,w:.8,food:1,ing:1,h:14,hp:6,perish:1,d:'Tomate, cebolla y ají para cocinar o comer (+14 hambre, +6 salud)'},
  rueda_repuesto:{n:'Rueda de repuesto',c:65,w:8.5,part:1,d:'Sustituye un neumático pinchado en carretera'},
  bateria_auto:{n:'Batería de vehículo 12V',c:78,w:9.0,part:1,d:'Reemplazo eléctrico para arranque del vehículo'},
  gato_hidraulico:{n:'Gato hidráulico',c:45,w:4.2,tool:1,d:'Eleva el carro para cambiar ruedas o revisar bajos'},
  cables_arranque:{n:'Cables de arranque (jumper)',c:24,w:1.3,tool:1,d:'Auxilia baterías descargadas en emergencia'},
  llaves_casa:{n:'Llaves personales',c:8,w:.1,d:'Juego de llaves de tu vivienda y candados'},
  cartera_propia:{n:'Cartera personal',c:15,w:.2,d:'Guarda tus documentos, tarjetas y recibos ordenados'},
  audifonos:{n:'Audífonos inalámbricos',c:28,w:.15,d:'Escucha música y mejora el ánimo en trayectos'},
  cargador_cel:{n:'Cargador convencional USB',c:14,w:.2,tool:1,d:'Recarga el CERO-TEL en cualquier toma eléctrica'},
  martillo:{n:'Martillo de carpintero',c:16,w:.9,tool:1,d:'Clava, ajusta y repara estructuras de madera'},
  clavos:{n:'Caja de clavos',c:6,w:.6,part:1,d:'Insumo básico de carpintería y reparaciones'},
  tornillos:{n:'Caja de tornillos',c:7,w:.6,part:1,d:'Fijación resistente para muebles e instalaciones'},
  spray_pintura:{n:'Spray de pintura',c:12,w:.4,tool:1,d:'Aerosol reutilizable. Llevarlo reduce en 1 segundo el tiempo de pintar grafitis.'},
  pintura:{n:'Galón de pintura',c:26,w:3.5,part:1,d:'Renueva paredes interiores y fachadas'},
  piezas_fontaneria:{n:'Piezas de fontanería',c:19,w:1.1,part:1,d:'Codos, sellos y tuberías para reparar fugas'},
  caja_mercancia:{n:'Caja de mercancía',c:32,w:3.2,val:44,d:'Lote comercial para surtir negocios o vender'},
  paquete_envio:{n:'Paquete sellado',c:18,w:1.4,d:'Encomienda embalada lista para entrega'},
  recibo_compra:{n:'Recibo de compra',c:1,w:.05,d:'Comprobante impreso de transacción comercial'},
  bolsa_reutilizable:{n:'Bolsa reutilizable',c:5,w:.15,d:'Bolsa ecológica para cargar compras del colmado'}
};
const APPLIANCES={
  estufa:{n:'🍳 Estufa de Gas/Eléctrica',price:95,d:'Cocina comida caliente en casa ($4 ingredientes → +55 hambre)'},
  cafetera:{n:'☕ Cafetera Espresso',price:65,d:'Prepara café gratis en casa (+28 energía)'},
  ventilador:{n:'🌀 Abanico / Ventilador',price:75,d:'Baja -4°C en casa y mejora descanso (+20% energía con luz)'},
  ac:{n:'❄️ Aire Acondicionado Inverter',price:280,d:'Mantiene 21°C perfectos, aísla ruido nocturno y da descanso 100% (requiere luz)'},
  lavadora:{n:'🧺 Lavadora Compacta',price:140,d:'Ropa limpia en casa (requiere luz, agua y un jabón)'},
  tv:{n:'📺 Televisor Smart CERO',price:160,d:'Noticias, clima y 16 sectores en casa sin gastar datos MB'},
  microondas:{n:'🍲 Microondas Digital',price:90,d:'Calienta comida rápida en casa ($3 → +35 hambre, requiere luz)'},
  licuadora:{n:'🥤 Licuadora',price:48,d:'Prepara batidas frescas (+22 hambre, +18 energía, requiere luz)'},
  freidora_aire:{n:'🍟 Freidora de Aire',price:115,d:'Fritura saludable en casa ($4 → +48 hambre, +10 salud, requiere luz)'},
  purificador:{n:'💧 Purificador de Agua',price:125,d:'Agua limpia gratis siempre (+15 hambre, +12 salud, +15 energía)'},
  tostadora:{n:'🍞 Tostadora Eléctrica',price:42,d:'Desayuno rápido en casa ($2 → +26 hambre, requiere luz)'}
};
function buyAppliance(id){const ap=APPLIANCES[id];if(!ap)return 'Electrodoméstico inválido.';S.appliances=S.appliances||{};if(S.appliances[id])return `Ya tienes ${ap.n} instalado en tu vivienda.`;if(typeof HOME!=='undefined'){
  const map={ventilador:'abanico_pedestal',ac:'aire_ac',tv:'tv_smart'};
  const result=HOME.buyHomeItem(map[id]||id,HOME.activePropId(),false);
  if(result.ok)H('m',2);
  return result.msg;
}if(S.m<ap.price)return `Necesitas $${ap.price}.`;S.m-=ap.price;S.appliances[id]=1;H('m',2);return `🏠 ¡Compraste ${ap.n} (-$${ap.price})! Ya está instalado en tu vivienda.`}
function useAppliance(id,place,installed=false){S.appliances=S.appliances||{};if(!installed&&!S.appliances[id])return 'No tienes ese electrodoméstico instalado.';
  const pwr=typeof homePower==='function'?homePower(place||'cuarto_p2'):true,wat=typeof homeWater==='function'?homeWater(place||'cuarto_p2'):true;
  if(id==='estufa'){const usedGas=typeof consumeHomeGas==='function'&&consumeHomeGas(place||'cuarto_p2',8);if(!usedGas&&!pwr)return '🔥 Sin luz ni Tanque de Gas GLP conectado. Coloca un Tanque de Gas GLP en tu vivienda o espera que regrese la luz.';if(S.m<4)return 'Necesitas $4 para ingredientes.';S.m-=4;S.h=Math.min(100,S.h+(usedGas?62:55));S.e=Math.max(0,S.e-4);if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'eat',2.2);if(typeof AUDIO!=='undefined')AUDIO.play('eat_bite');if(typeof HUELLA!=='undefined')HUELLA.practice('coc','cocinar_casa',{diff:1,tool:1});adv(25);return usedGas?`🔥 Cocinas un plato casero a fuego de Gas GLP (-$4, +62 hambre · Gas restante: ${Math.round(S.gas.tank.level)}%).`:'🍳 Cocinas un plato casero caliente (-$4, +55 hambre).'}
  if(id==='cafetera'){if(!pwr)return '⚡ Necesitas luz eléctrica en tu vivienda para usar la cafetera.';S.e=Math.min(100,S.e+28);S.thirst=Math.min(100,S.thirst+20);if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'drink',2.0);if(typeof AUDIO!=='undefined')AUDIO.play('drink_sip');adv(10);return '☕ Café recién colado en casa (+28 energía, +20 sed, gratis).'}
  if(id==='ventilador'){if(!pwr)return '⚡ Sin luz no enciende el abanico (instala un Inversor).';S.e=Math.min(100,S.e+12);S.hp=Math.min(100,S.hp+6);if(typeof AUDIO!=='undefined')AUDIO.play('app_fan');adv(15);return '🌀 Te refrescas frente al abanico (-4°C, +12 energía, +6 salud).'}
  if(id==='ac'){if(!pwr)return '⚡ El Aire Acondicionado necesita luz eléctrica activa.';S.e=Math.min(100,S.e+24);S.hp=Math.min(100,S.hp+12);S.y=Math.min(100,S.y+10);if(typeof AUDIO!=='undefined')AUDIO.play('app_ac');adv(20);return '❄️ Aire Acondicionado a 21°C: cero calor y cero ruido callejero (+24 energía, +12 salud).'}
  if(id==='lavadora'){if(!pwr||!wat)return '⚡💧 La lavadora necesita luz y agua activas en tu vivienda.';if(!S.inv.includes('jabon'))return '🧼 Necesitas un Jabón para usar la lavadora.';const result=washClothes(20);S.y=100;if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'wash',2.2);if(typeof AUDIO!=='undefined')AUDIO.play('app_washer');return `🧺 Ropa limpia y fresca: tu higiene sube al 100%. ${result}`}
  if(id==='tv'){if(!pwr)return '⚡ Sin luz no enciende el Televisor Smart.';S.e=Math.min(100,S.e+10);if(typeof AUDIO!=='undefined')AUDIO.play('app_tv');const bad=Object.values(S.sectors||{}).filter(x=>x.st!=='normal').length;return `📺 Noticias TV CERO (0 MB gastados): ${S.news[0]||'Día tranquilo en la isla.'}\n⚡ Sectores eléctricos con fallo: ${bad}/16 · Clima: ${RAIN>.25?'Lluvia':'Despejado'} (+10 energía).`}
  if(id==='microondas'){if(!pwr)return '⚡ El microondas necesita electricidad.';if(S.m<3)return 'Necesitas $3.';S.m-=3;S.h=Math.min(100,S.h+35);if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'eat',1.8);if(typeof AUDIO!=='undefined')AUDIO.play('eat_bite');adv(10);return '🍲 Comida caliente en microondas (-$3, +35 hambre).'}
  if(id==='licuadora'){if(!pwr)return '⚡ La licuadora necesita electricidad.';S.h=Math.min(100,S.h+22);S.e=Math.min(100,S.e+18);S.thirst=Math.min(100,S.thirst+30);if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'drink',1.8);if(typeof AUDIO!=='undefined')AUDIO.play('drink_sip');adv(10);return '🥤 Batida tropical fresca en casa (+22 hambre, +18 energía, +30 sed).'}
  if(id==='freidora_aire'){if(!pwr)return '⚡ La freidora de aire necesita electricidad.';if(S.m<4)return 'Necesitas $4.';S.m-=4;S.h=Math.min(100,S.h+48);S.hp=Math.min(100,S.hp+10);if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'eat',2.0);if(typeof AUDIO!=='undefined')AUDIO.play('biz_fryer');adv(18);return '🍟 Tostones y pollo crujiente en freidora de aire (-$4, +48 hambre, +10 salud).'}
  if(id==='purificador'){S.h=Math.min(100,S.h+15);S.e=Math.min(100,S.e+15);S.hp=Math.min(100,S.hp+12);S.thirst=Math.min(100,S.thirst+40);if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'drink',1.6);if(typeof AUDIO!=='undefined')AUDIO.play('drink_sip');adv(5);return '💧 Vaso de agua purificada (+15 hambre, +15 energía, +12 salud, +40 sed).'}
  if(id==='tostadora'){if(!pwr)return '⚡ La tostadora necesita electricidad.';if(S.m<2)return 'Necesitas $2.';S.m-=2;S.h=Math.min(100,S.h+26);if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'eat',1.6);adv(8);return '🍞 Pan tostado crujiente (-$2, +26 hambre).'}
  return ''}
function homeApplianceDlg(place){if(typeof HOME!=='undefined'){HOME.openMyHomeDlg(place);return}S.appliances=S.appliances||{};const owned=Object.keys(APPLIANCES).filter(k=>S.appliances[k]);
  const body=`🏠 ELECTRODOMÉSTICOS DE TU VIVIENDA (${owned.length}/${Object.keys(APPLIANCES).length})\n`+(owned.length?owned.map(k=>`✅ ${APPLIANCES[k].n}: ${APPLIANCES[k].d}`).join('\n'):'Aún no has comprado electrodomésticos. Visita Galería Comercial Norte o Ferretería del Muelle.');
  show({n:'🏠 Electrodomésticos del Hogar',o:()=>[
    ...owned.map(k=>[`Usar ${APPLIANCES[k].n}`,()=>useAppliance(k,place)]),
    ...(!owned.length?[['📍 Dónde comprar electrodomésticos',()=>'Compra Estufa, Cafetera, Ventilador, Lavadora y TV Smart en Galería Comercial Norte (Distrito Central) o Ferretería del Muelle (Puerto).']]:[])
  ]},body)}
function applianceShopDlg(notice=''){S.appliances=S.appliances||{};
  const buildOps=()=>Object.entries(APPLIANCES).map(([k,v])=>[S.appliances[k]?`✅ Ya tienes ${v.n}`:`🛒 Comprar ${v.n} ($${v.price})`,()=>{const r=buyAppliance(k);toast(r);applianceShopDlg(r);return ''}]);
  if(typeof showStorefront==='function'){
    showStorefront('Electrodomésticos Funcionales','Se instalan automáticamente en tu vivienda activa.',buildOps,'compras',notice);
    return;
  }
  const body=`🏠 TIENDA DE ELECTRODOMÉSTICOS (se instalan en tu vivienda)\nEfectivo: $${S.m}\n`+Object.entries(APPLIANCES).map(([k,v])=>`${S.appliances[k]?'✅ [TUYO] ':''}${v.n} — $${v.price}\n  ${v.d}`).join('\n');
  show({n:'🏠 Electrodomésticos Funcionales',o:buildOps},body)}
const OUTFITS=[
  {n:'Urbano Azul',c:'#3a86ff',ot:'hoodie',pt:'#2b3a55',price:0,cat:'Básico'},
  {n:'Barrio Rojo',c:'#e63946',ot:'chain',pt:'#18181b',price:45,cat:'Calle'},
  {n:'Ejecutivo Negro',c:'#1e293b',ot:'suit',pt:'#0f172a',sh:'#111827',price:120,cat:'Formal / VIP'},
  {n:'Playa Turquesa',c:'#06b6d4',ot:'hawaii',pt:'#d4a373',sh:'#f59e0b',pants:'shorts',shoes:'sandals',price:65,cat:'Resort'},
  {n:'Obrero Verde',c:'#2a9d8f',ot:'overalls',pt:'#1d3557',sh:'#78350f',shoes:'boots',price:55,cat:'Trabajo'},
  {n:'Guayabera Caribeña',c:'#f8fafc',ot:'guayabera',pt:'#334155',sh:'#92400e',price:85,cat:'Elegante'},
  {n:'Chaqueta Denim',c:'#2563eb',ot:'denim',pt:'#1e293b',sh:'#f8fafc',price:95,cat:'Urbano'},
  {n:'Deportivo Isla',c:'#ef4444',ot:'sport',pt:'#111827',sh:'#ef4444',pants:'joggers',price:70,cat:'Deportivo'},
  {n:'Franela Sin Mangas',c:'#f59e0b',ot:'tank',pt:'#475569',sh:'#cbd5e1',price:35,cat:'Barrio'},
  {n:'Camisa de lino',c:'#fef3c7',ot:'linen',pt:'#78350f',sh:'#92400e',pants:'chinos',shoes:'loafers',price:72,cat:'Elegante'},
  {n:'Polo coral',c:'#fb7185',ot:'polo',pt:'#334155',sh:'#f8fafc',price:52,cat:'Casual'},
  {n:'Chaqueta de cuero',c:'#292524',ot:'leather',pt:'#111827',sh:'#111827',pants:'jeans',shoes:'boots',price:130,cat:'Urbano'},
  {n:'Cortaviento lima',c:'#84cc16',ot:'windbreaker',pt:'#1e293b',sh:'#a3e635',pants:'joggers',price:88,cat:'Deportivo'},
  {n:'Blusa bordada',c:'#f9a8d4',ot:'blouse',pt:'#6d28d9',sh:'#f8fafc',pants:'skirt',shoes:'loafers',price:68,cat:'Casual'},
  {n:'Camisa a rayas',c:'#38bdf8',ot:'striped',pt:'#0f172a',sh:'#f8fafc',pants:'jeans',price:58,cat:'Calle'},
  {n:'Chaleco de viaje',c:'#ca8a04',ot:'travelvest',pt:'#365314',sh:'#78350f',price:94,cat:'Resort'},
  {n:'Vestido tropical',c:'#ec4899',ot:'floral',pt:'#be185d',sh:'#fbbf24',pants:'skirt',shoes:'sandals',price:105,cat:'Resort'},
  {n:'Abrigo nocturno',c:'#4338ca',ot:'coat',pt:'#1e1b4b',sh:'#111827',price:145,cat:'Formal / VIP'},
  {n:'Sudadera crema',c:'#e7e5e4',ot:'hoodie',pt:'#78716c',sh:'#fafaf9',price:62,cat:'Básico'},
  {n:'Uniforme de taller',c:'#f97316',ot:'workshirt',pt:'#334155',sh:'#78350f',pants:'cargo',shoes:'boots',price:76,cat:'Trabajo'},
  {n:'Conjunto de verano',c:'#22d3ee',ot:'tank',pt:'#0e7490',sh:'#f59e0b',pants:'shorts',shoes:'sandals',price:49,cat:'Resort'},
  {n:'Top Urbano Rosa',c:'#f43f5e',ot:'crop_top',pt:'#1e293b',sh:'#f8fafc',pants:'jeans',shoes:'sneakers',price:58,cat:'Urbano',gender:'female'},
  {n:'Vestido Sol Caribeño',c:'#fbbf24',ot:'sundress',pt:'#f59e0b',sh:'#f8fafc',pants:'skirt',shoes:'sandals',price:92,cat:'Resort',gender:'female'},
  {n:'Sastre Ejecutiva',c:'#1e293b',ot:'blazer_fem',pt:'#0f172a',sh:'#111827',pants:'chinos',shoes:'loafers',price:125,cat:'Formal / VIP',gender:'female'},
  {n:'Blusa Hombros Libres',c:'#c084fc',ot:'offshoulder',pt:'#581c87',sh:'#f8fafc',pants:'skirt',shoes:'sandals',price:64,cat:'Casual',gender:'female'},
  {n:'Cárdigan Otoñal',c:'#b45309',ot:'cardigan',pt:'#1e3a8a',sh:'#78350f',pants:'jeans',shoes:'boots',price:84,cat:'Casual',gender:'female'},
  {n:'Top Noche Dorada',c:'#0f172a',ot:'corset_top',pt:'#1e1b4b',sh:'#fbbf24',pants:'skirt',shoes:'loafers',price:115,cat:'Formal / VIP',gender:'female'},
  {n:'Kimono Brisa Marina',c:'#14b8a6',ot:'kimono',pt:'#0f766e',sh:'#f59e0b',pants:'shorts',shoes:'sandals',price:78,cat:'Resort',gender:'female'},
  {n:'Chándal Neón',c:'#8b5cf6',ot:'tracksuit',pt:'#1e1b4b',sh:'#f8fafc',pants:'joggers',shoes:'sneakers',price:82,cat:'Deportivo',gender:'unisex'},
  {n:'Jersey Basket 09',c:'#dc2626',ot:'jersey',pt:'#111827',sh:'#ef4444',pants:'shorts',shoes:'sneakers',price:66,cat:'Deportivo',gender:'male'},
  {n:'Chaqueta Bomber Oliva',c:'#4d7c0f',ot:'bomber',pt:'#1f2937',sh:'#78350f',pants:'cargo',shoes:'boots',price:112,cat:'Urbano',gender:'male'},
  {n:'Cuello Alto Nocturno',c:'#334155',ot:'turtleneck',pt:'#0f172a',sh:'#111827',pants:'chinos',shoes:'loafers',price:98,cat:'Elegante',gender:'unisex'},
  {n:'Chaleco Motero',c:'#18181b',ot:'biker_vest',pt:'#0f172a',sh:'#111827',pants:'jeans',shoes:'boots',price:118,cat:'Calle',gender:'male'},
  {n:'Conjunto Fitness',c:'#06b6d4',ot:'crop_top',pt:'#0f172a',sh:'#22d3ee',pants:'joggers',shoes:'sneakers',price:74,cat:'Deportivo',gender:'female'},
  {n:'Guayabera Azul Rey',c:'#1d4ed8',ot:'guayabera',pt:'#e2e8f0',sh:'#92400e',pants:'chinos',shoes:'loafers',price:96,cat:'Elegante',gender:'male'},
  {n:'Bomber de montaña',c:'#b91c1c',ot:'bomber',pt:'#78764b',pants:'cargo',sh:'#c47a39',shoes:'boots',price:108,cat:'Urbano',bottom:'Cargo oliva',footwear:'Botas de montaña'},
  {n:'Polo de la costa',c:'#0f766e',ot:'polo',pt:'#fff1ca',pants:'shorts',sh:'#164e63',shoes:'sandals',price:54,cat:'Resort',bottom:'Bermudas arena',footwear:'Sandalias marinas'},
  {n:'Cortaviento eléctrico',c:'#312e81',ot:'windbreaker',pt:'#475569',pants:'joggers',sh:'#2dd4bf',shoes:'sneakers',price:89,cat:'Deportivo',bottom:'Joggers grafito',footwear:'Tenis menta'},
  {n:'Guayabera de fiesta',c:'#fda4af',ot:'guayabera',pt:'#fafafa',pants:'chinos',sh:'#881337',shoes:'loafers',price:98,cat:'Elegante',bottom:'Chinos blancos',footwear:'Mocasines vino'},
  {n:'Sudadera de patinaje',c:'#facc15',ot:'hoodie',pt:'#5688b4',pants:'jeans',sh:'#7c3aed',shoes:'sneakers',price:67,cat:'Calle',bottom:'Jeans desteñidos',footwear:'Tenis violeta'},
  {n:'Chaleco de rescate',c:'#ea580c',ot:'travelvest',pt:'#152f46',pants:'cargo',sh:'#27272a',shoes:'boots',price:92,cat:'Trabajo',bottom:'Cargo marino',footwear:'Botas negras'}
];
const invCap=()=>S.bag==='grande'?12:S.bag==='peq'?8:4;
const maxW=()=>+( (S.bag==='grande'?24:S.bag==='peq'?14:6) + (S.huella&&S.huella.apt?Math.max(0,Math.floor(((S.huella.apt.str||10)-10)/8)):0) + (S.huella&&S.huella.upgrades?((S.huella.upgrades.cardio||0)+(S.huella.upgrades.resistencia||0))*0.7:0) ).toFixed(1);
const invW=()=>+(S.inv.reduce((a,id)=>a+((ITEMS[id]&&ITEMS[id].w)||.5),0)).toFixed(1);
function isPerishableFood(id){const it=ITEMS[id];return !!(it&&it.food&&it.perish)}
function syncFoodUnits(id){
  S.foodFresh=S.foodFresh||{};S.foodUnits=S.foodUnits||{};
  if(!isPerishableFood(id))return [];
  const count=(S.inv||[]).filter(x=>x===id).length;
  let units=Array.isArray(S.foodUnits[id])?S.foodUnits[id].filter(Number.isFinite):[];
  if(!units.length&&count>0){
    const seed=Number.isFinite(S.foodFresh[id])?Math.max(0,Math.min(100,S.foodFresh[id])):100;
    for(let i=0;i<count;i++)units.push(seed);
  }else{
    while(units.length<count)units.push(100);
    while(units.length>count)units.shift();
  }
  units.sort((a,b)=>a-b);
  S.foodUnits[id]=units;
  if(units.length)S.foodFresh[id]=units[0];
  return units;
}
function getFoodUnitFresh(id){
  if(!isPerishableFood(id))return 100;
  const units=syncFoodUnits(id);
  if(units.length)return units[0];
  return Number.isFinite(S.foodFresh&&S.foodFresh[id])?S.foodFresh[id]:100;
}
function pushFoodUnit(id,fresh=100){
  if(!isPerishableFood(id))return;
  S.foodFresh=S.foodFresh||{};S.foodUnits=S.foodUnits||{};
  const f=Math.max(0,Math.min(100,Number.isFinite(fresh)?fresh:100));
  const count=(S.inv||[]).filter(x=>x===id).length;
  const prevCount=Math.max(0,count-1);
  let units=Array.isArray(S.foodUnits[id])?S.foodUnits[id].filter(Number.isFinite):[];
  if(!units.length&&prevCount>0){
    const seed=Number.isFinite(S.foodFresh[id])?Math.max(0,Math.min(100,S.foodFresh[id])):100;
    for(let i=0;i<prevCount;i++)units.push(seed);
  }else{
    while(units.length<prevCount)units.push(100);
    while(units.length>prevCount)units.shift();
  }
  units.push(f);
  units.sort((a,b)=>a-b);
  S.foodUnits[id]=units;
  S.foodFresh[id]=units[0];
}
function takeFoodUnit(id){
  if(!isPerishableFood(id))return 100;
  const units=syncFoodUnits(id);
  const val=units.length?units.shift():(Number.isFinite(S.foodFresh&&S.foodFresh[id])?S.foodFresh[id]:100);
  S.foodUnits[id]=units;
  if(units.length)S.foodFresh[id]=units[0];
  else S.foodFresh[id]=val;
  return val;
}
function addItem(id,opts){const it=ITEMS[id];if(!it)return 'Objeto desconocido.';if(S.inv.length>=invCap())return `Sin espacio (${S.inv.length}/${invCap()}). Compra una mochila o guarda cosas en tu cuarto/cajuela.`;if(invW()+it.w>maxW()+.01)return `Demasiado peso (${invW()}/${maxW()} kg). Usa una mochila más grande o la cajuela.`;S.inv.push(id);if(isPerishableFood(id))pushFoodUnit(id,opts&&Number.isFinite(opts.fresh)?opts.fresh:100);return ''}
function eatFood(id,arr){const list=arr||S.inv,i=list.indexOf(id),it=ITEMS[id];if(i<0||!it||!it.food)return 'No tienes ese alimento.';
  const fr=it.perish?(list===S.inv?takeFoodUnit(id):(S.foodFresh[id]!==undefined?S.foodFresh[id]:100)):100;list.splice(i,1);
  if(fr<=15){addMedicalAilment('intoxicacion_alimentaria',55,'alimento vencido');S.h=Math.min(100,S.h+Math.round((it.h||10)*.3));return `🤢 Comiste ${it.n} dañado (${Math.round(fr)}% frescura). Te dio intoxicación alimentaria.`}
  const nutrition=typeof HUELLA!=='undefined'?HUELLA.bonuses().nutrition:1;
  const mult=fr<50?.65:1;S.h=Math.min(100,S.h+Math.round((it.h||0)*mult*nutrition));S.e=Math.min(100,S.e+Math.round((it.e||0)*mult*nutrition));if(it.hp)S.hp=Math.min(100,(S.hp||0)+Math.round(it.hp*mult));
  const isDrink=!!it.drink||/agua|refresco|coco|cafe|café|jugo|leche|te|té|batida/i.test(id);if(isDrink)S.thirst=Math.min(100,(S.thirst||0)+30);
  if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,isDrink?'drink':'eat',2.6);
  return `🍽️ Consumiste ${it.n} (${it.h?`+${Math.round(it.h*mult)} hambre`:''}${it.e?` +${Math.round(it.e*mult)} energía`:''}${it.hp?` +${Math.round(it.hp*mult)} salud`:''}${isDrink?' +30 sed':''}${fr<50?' · algo pasado':''}).`}
function ensureWaterState(){
  if(!S.water||typeof S.water!=='object')S.water=defaultWater();
  if(!S.water.containers||typeof S.water.containers!=='object')S.water.containers=defaultWater().containers;
  else{
    const defC=defaultWater().containers;
    for(const k in defC)if(!S.water.containers[k])S.water.containers[k]=defC[k];
  }
  if(!S.water.storage||typeof S.water.storage!=='object')S.water.storage=defaultWater().storage;
  else{
    const defS=defaultWater().storage;
    for(const k in defS)if(S.water.storage[k]===undefined)S.water.storage[k]=defS[k];
  }
  if(S.util&&S.util.tinaco)S.water.storage.tinaco=1;
  return S.water;
}
function buyWaterContainer(itemId){
  ensureWaterState();
  const map={cubeta_agua:'cubeta',galon_agua:'galon',botellon_agua:'botellon'};
  const key=map[itemId];if(!key)return 'Envase de agua no válido.';
  const it=ITEMS[itemId],container=S.water.containers[key];
  if(!it||container.owned&&S.inv.includes(itemId)&&container.level>=container.capacity)return `Ya tienes ${it.n} lleno (${container.level}/${container.capacity} L).`;
  const cost=typeof p==='function'?p(it.c||0):it.c||0;
  if(S.m<cost)return `No te alcanza ($${cost}).`;
  if(!container.owned){
    const err=addItem(itemId);if(err)return err;
  }
  container.owned=1;container.level=container.capacity;S.m-=cost;
  return `Compraste ${it.n} lleno: ${container.level} L.${container.potable?' Agua potable.':' Agua no potable: solo sirve para limpieza y necesidades sanitarias.'}`;
}
function refillWaterContainer(itemId){
  ensureWaterState();
  const map={cubeta_agua:{key:'cubeta',cost:1.5},galon_agua:{key:'galon',cost:4},botellon_agua:{key:'botellon',cost:5}};
  const cfg=map[itemId];if(!cfg)return 'Envase no válido.';
  const container=S.water.containers[cfg.key];
  if(!container.owned||!S.inv.includes(itemId))return `Primero compra ${ITEMS[itemId].n}.`;
  if(container.level>=container.capacity)return `${ITEMS[itemId].n} ya está lleno.`;
  const c=typeof p==='function'?p(cfg.cost):cfg.cost;if(S.m<c)return `Necesitas $${c} para recargar el envase.`;
  S.m-=c;container.level=container.capacity;
  return `Recargaste ${ITEMS[itemId].n} con ${container.capacity} L${container.potable?' de agua potable':' no potable'}. -$${c}.`;
}
function drinkWaterContainer(itemId){
  ensureWaterState();
  const map={cubeta_agua:'cubeta',galon_agua:'galon',botellon_agua:'botellon'};
  const key=map[itemId];if(!key)return 'Envase no válido.';
  const container=S.water.containers[key];
  if(!container.owned||container.level<1)return `${ITEMS[itemId].n} está vacío. Recárgalo en un colmado.`;
  const take=container.potable?1.5:1;
  container.level=Math.max(0,+(container.level-take).toFixed(1));
  S.thirst=Math.min(100,(S.thirst||0)+(container.potable?32:18));
  S.h=Math.min(100,(S.h||0)+6);S.e=Math.min(100,(S.e||0)+4);
  if(!container.potable&&Math.random()<0.35){
    addMedicalAilment('ameba',62,'agua no potable');
    return `Bebiste agua no potable de la cubeta. Riesgo cumplido: te dio ameba (bajas condiciones sanitarias). Usa suero casero o ve a la clínica.`;
  }
  return `Bebiste ${take} L de ${container.potable?'agua potable':'agua no potable'}: +sed. Quedan ${container.level} L.`;
}
function ensureGasState(){
  if(!S.gas||typeof S.gas!=='object')S.gas=defaultGas();
  S.gas.tank=Object.assign(defaultGas().tank,S.gas.tank||{});
  return S.gas;
}
function activeHomeLocationId(){
  if(typeof upFloor!=='undefined'&&upFloor&&['cuarto_p2','pension_palma_p2','casa_barrio','apto_ciudad','lomas_home','ensanche_apto'].includes(upFloor.id))return upFloor.id;
  if(typeof inBld!=='undefined'&&inBld&&inBld.int&&['casa_barrio','apto_ciudad','lomas_home','ensanche_apto'].includes(inBld.int.id))return inBld.int.id;
  return '';
}
function placeBotellonAtHome(homeId,pos){
  ensureWaterState();
  const hid=homeId||activeHomeLocationId();
  if(!hid)return 'Entra a tu vivienda (cuarto, casa o apartamento) para colocar el botellón de agua.';
  const b=S.water.containers.botellon;
  const idx=S.inv.indexOf('botellon_agua');
  if(idx<0&&!b.owned)return 'No llevas un botellón de agua potable en tu inventario.';
  if(b.placedAt===hid&&!(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z)))return 'Ya tienes el botellón 3D instalado en esta vivienda.';
  if(idx>=0)S.inv.splice(idx,1);
  b.owned=1;b.placedAt=hid;
  if(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z)){b.x=+pos.x.toFixed(2);b.z=+pos.z.toFixed(2)}
  if(typeof HOME!=='undefined'&&typeof HOME.syncGroundHomeObjects==='function')HOME.syncGroundHomeObjects(hid);
  return `💧 Colocaste el Botellón de Agua 3D en tu vivienda (${b.level.toFixed(1)}/${b.capacity} L disponibles).`;
}
function pickUpBotellonFromHome(homeId){
  ensureWaterState();
  const hid=homeId||activeHomeLocationId();
  const b=S.water.containers.botellon;
  if(!b.placedAt||(hid&&b.placedAt!==hid))return 'No hay un botellón colocado aquí.';
  if(!S.inv.includes('botellon_agua')){
    const err=addItem('botellon_agua');
    if(err)return err;
  }
  const prevHid=b.placedAt;
  b.placedAt='';delete b.x;delete b.z;
  if(typeof HOME!=='undefined'&&typeof HOME.syncGroundHomeObjects==='function')HOME.syncGroundHomeObjects(prevHid);
  return `📦 Recogiste el Botellón de Agua (${b.level.toFixed(1)}/${b.capacity} L). Puedes llevarlo a un colmado para recargarlo.`;
}
function drinkHomeBotellon(homeId){
  ensureWaterState();
  const hid=homeId||activeHomeLocationId();
  const b=S.water.containers.botellon;
  if(!b.placedAt||(hid&&b.placedAt!==hid))return 'No tienes un botellón instalado en esta vivienda.';
  if(b.level<1)return '💧 El botellón 3D está vacío (0 L). Recógelo para recargarlo en un colmado ($5).';
  const take=Math.min(1.5,b.level);
  b.level=Math.max(0,+(b.level-take).toFixed(1));
  S.thirst=Math.min(100,(S.thirst||0)+36);
  S.h=Math.min(100,(S.h||0)+6);
  S.e=Math.min(100,(S.e||0)+6);
  if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'drink',2.0);
  return `💧 Bebiste agua fresca del Botellón 3D (+36 sed, +6 energía). Quedan ${b.level.toFixed(1)}/${b.capacity} L.`;
}
function buyGasTank(){
  ensureGasState();
  const t=S.gas.tank,cost=typeof p==='function'?p(ITEMS.tanque_gas.c):ITEMS.tanque_gas.c;
  if(t.owned&&S.inv.includes('tanque_gas')&&t.level>=t.capacity)return 'Ya llevas un Tanque de Gas GLP lleno (100%).';
  if(S.m<cost)return `Necesitas $${cost} para comprar un Tanque de Gas GLP (25 lb).`;
  if(!S.inv.includes('tanque_gas')){
    const err=addItem('tanque_gas');
    if(err)return err;
  }
  S.m-=cost;t.owned=1;t.level=t.capacity;t.placedAt='';
  return `🔥 Compraste un Tanque de Gas GLP (25 lb) lleno al 100% (-$${cost}). Colócalo en tu vivienda para tu estufa.`;
}
function refillGasTank(){
  ensureGasState();
  const t=S.gas.tank,cost=typeof p==='function'?p(12):12;
  if(!t.owned&&!S.inv.includes('tanque_gas'))return 'Primero compra un Tanque de Gas GLP (25 lb) en la Planta de Gas.';
  if(t.placedAt&&!S.inv.includes('tanque_gas'))return 'Tu tanque de gas está instalado en casa. Recógelo de tu vivienda para traerlo a recargar.';
  if(t.level>=t.capacity)return 'Tu Tanque de Gas GLP ya está lleno al 100%.';
  if(S.m<cost)return `Necesitas $${cost} para recargar el tanque de gas.`;
  S.m-=cost;t.level=t.capacity;
  return `🔥 Tanque de Gas GLP recargado al 100% (-$${cost}). Listo para instalar en tu estufa.`;
}
function placeGasTankAtHome(homeId,pos){
  ensureGasState();
  const hid=homeId||activeHomeLocationId();
  if(!hid)return 'Entra a tu vivienda para conectar el Tanque de Gas GLP a tu estufa.';
  const t=S.gas.tank,idx=S.inv.indexOf('tanque_gas');
  if(idx<0&&!t.owned)return 'No llevas un Tanque de Gas GLP en tu inventario.';
  if(t.placedAt===hid&&!(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z)))return 'Ya tienes el Tanque de Gas GLP conectado en esta vivienda.';
  if(idx>=0)S.inv.splice(idx,1);
  t.owned=1;t.placedAt=hid;
  if(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z)){t.x=+pos.x.toFixed(2);t.z=+pos.z.toFixed(2)}
  if(typeof HOME!=='undefined'&&typeof HOME.syncGroundHomeObjects==='function')HOME.syncGroundHomeObjects(hid);
  return `🔥 Conectaste el Tanque de Gas GLP 3D en tu vivienda (${Math.round(t.level)}% de gas). Tu estufa funciona incluso en apagones.`;
}
function pickUpGasTankFromHome(homeId){
  ensureGasState();
  const hid=homeId||activeHomeLocationId();
  const t=S.gas.tank;
  if(!t.placedAt||(hid&&t.placedAt!==hid))return 'No hay un tanque de gas instalado aquí.';
  if(!S.inv.includes('tanque_gas')){
    const err=addItem('tanque_gas');
    if(err)return err;
  }
  const prevHid=t.placedAt;
  t.placedAt='';delete t.x;delete t.z;
  if(typeof HOME!=='undefined'&&typeof HOME.syncGroundHomeObjects==='function')HOME.syncGroundHomeObjects(prevHid);
  return `📦 Desconectaste y recogiste tu Tanque de Gas GLP (${Math.round(t.level)}%). Llévalo a una Planta de Gas para recargarlo.`;
}
function consumeHomeGas(homeId,amount){
  ensureGasState();
  const hid=homeId||activeHomeLocationId();
  const t=S.gas.tank,use=Number.isFinite(amount)?amount:8;
  if(t.placedAt&&(!hid||t.placedAt===hid)&&t.level>=use){
    t.level=Math.max(0,+(t.level-use).toFixed(1));
    return true;
  }
  return false;
}
function installGlpKit(vehKey){
  const k=vehKey==='moto'?'moto':'car';
  if(!S[k])return k==='moto'?'No tienes moto propia.':'No tienes carro propio.';
  const st=S.vs&&S.vs[k];if(!st)return 'Vehículo no disponible.';
  if(st.glp)return `Tu ${k==='car'?'carro':'moto'} ya tiene instalado el sistema de Gas GLP.`;
  const cost=typeof p==='function'?p(k==='car'?160:95):(k==='car'?160:95);
  if(S.m<cost)return `Necesitas $${cost} para instalar el Kit de Gas GLP en tu ${k==='car'?'carro':'moto'}.`;
  S.m-=cost;st.glp=1;
  return `🔧 ¡Kit de Gas GLP instalado en tu ${k==='car'?'carro':'moto'} (-$${cost})! Ahora puedes repostar GLP económico en cualquier Planta de Gas.`;
}
function fuelGlpVeh(vehKey){
  const k=vehKey==='moto'?'moto':'car',fk=k==='moto'?'fuel':'fuel2';
  if(!S[k])return k==='moto'?'No tienes moto propia.':'No tienes carro propio.';
  const st=S.vs&&S.vs[k];
  if(!st||!st.glp)return `Tu ${k==='car'?'carro':'moto'} usa gasolina. Instala un Kit GLP aquí mismo para repostar gas económico.`;
  const cost=typeof p==='function'?p(k==='car'?9:6):(k==='car'?9:6);
  if(S[fk]>=100)return 'El tanque de tu vehículo ya está al 100%.';
  if(S.m<cost)return `Necesitas $${cost} para cargar GLP.`;
  S.m-=cost;S[fk]=Math.min(100,S[fk]+65);
  return `🔥 Despachador cargó Gas GLP en tu ${k==='car'?'carro':'moto'} (-$${cost}). Tanque: ${Math.round(S[fk])}%.`;
}
function disposableWaterBottle(itemId){
  if(!S.inv.includes(itemId))return 'No tienes ese envase.';
  const it=ITEMS[itemId];const i=S.inv.indexOf(itemId);S.inv.splice(i,1);
  S.thirst=Math.min(100,(S.thirst||0)+(itemId==='botella_agua'?38:28));
  S.h=Math.min(100,(S.h||0)+(it.h||0));S.e=Math.min(100,(S.e||0)+(it.e||0));
  if(typeof anm==='function')anm(pl,'drink',1.8);
  return `Bebiste ${it.n}. ${itemId==='funda_agua'?'Funda sellada': 'Botella sellada'}, +sed potable.`;
}
function useMedicalItem(id){
  if(!S.inv.includes(id))return 'No tienes ese medicamento.';
  ensureMedical();
  const i=S.inv.indexOf(id);S.inv.splice(i,1);
  if(id==='suero_oral'){
    ['deshidratacion','ameba','intoxicacion_alimentaria'].forEach(k=>removeMedicalAilment(k));
    S.thirst=Math.min(100,(S.thirst||0)+35);S.hp=Math.min(100,S.hp+12);
    return 'Tomaste suero oral: hidratación recuperada y síntomas digestivos reducidos.';
  }
  if(id==='antipiretico'){
    ['fiebre_tropical','gripe_tropical'].forEach(k=>{
      if(S.medical.ailments[k])S.medical.ailments[k].severity=Math.max(0,S.medical.ailments[k].severity-35);
    });
    S.hp=Math.min(100,S.hp+8);S.e=Math.min(100,S.e+8);syncLegacyMedical();
    return 'Tomaste antipirético: bajó la fiebre y la fatiga.';
  }
  if(id==='jarabe_tos'){
    ['tos_seca','gripe_tropical'].forEach(k=>{
      if(S.medical.ailments[k])S.medical.ailments[k].severity=Math.max(0,S.medical.ailments[k].severity-30);
    });
    syncLegacyMedical();return 'Tomaste jarabe: la tos seca disminuyó.';
  }
  if(id==='vendaje'){
    ['rasguno','hematoma','golpe'].forEach(k=>removeMedicalAilment(k));
    S.hp=Math.min(100,S.hp+10);return 'Aplicaste vendaje estéril: el dolor y el sangrado leve se controlaron.';
  }
  if(id==='antibioticos'){
    ['neumonia','ameba','rasguno'].forEach(k=>{
      if(S.medical.ailments[k])S.medical.ailments[k].severity=Math.max(0,S.medical.ailments[k].severity-45);
    });
    syncLegacyMedical();return 'Tomaste antibióticos siguiendo indicación básica. El curso médico necesita continuar.';
  }
  if(id==='posima_energia'){
    ensureMedical();S.huella=S.huella||defaultHuella();S.huella.boosts=S.huella.boosts||{};S.huella.boosts.energia=S.d+2;
    S.e=Math.min(HUELLA.bonuses().energyMax,S.e+45);return 'Pócima de energía activa durante 2 días.';
  }
  if(id==='posima_inmunidad'){
    S.huella=S.huella||defaultHuella();S.huella.boosts=S.huella.boosts||{};S.huella.boosts.inmunidad=S.d+3;
    return 'Pócima inmunológica activa durante 3 días.';
  }
  if(id==='posima_nutricion'){
    S.huella=S.huella||defaultHuella();S.huella.boosts=S.huella.boosts||{};S.huella.boosts.nutricion=S.d+2;
    return 'Pócima nutricional activa durante 2 días.';
  }
  return 'Medicamento utilizado.';
}
const MEDICAL_CONDITIONS={
  gripe_tropical:{n:'Gripe tropical',kind:'enfermedad',severity:38,tag:'🦠',effects:'fatiga, fiebre leve y tos'},
  fiebre_tropical:{n:'Fiebre tropical',kind:'enfermedad',severity:58,tag:'🤒',effects:'pérdida de energía y salud'},
  neumonia:{n:'Neumonía',kind:'enfermedad',severity:82,tag:'🫁',effects:'tos, fatiga extrema y riesgo grave'},
  tos_seca:{n:'Tos seca',kind:'sintoma',severity:28,tag:'😮‍💨',effects:'tos seca y molestia al respirar'},
  intoxicacion_alimentaria:{n:'Intoxicación alimentaria',kind:'enfermedad',severity:48,tag:'🤢',effects:'náuseas, debilidad y deshidratación'},
  intoxicacion_alcohol:{n:'Intoxicación por alcohol',kind:'enfermedad',severity:52,tag:'🍺',effects:'mareo, náuseas y pérdida de coordinación'},
  ameba:{n:'Amebiasis',kind:'enfermedad',severity:62,tag:'🦠',effects:'empacho persistente y deshidratación'},
  deshidratacion:{n:'Deshidratación',kind:'enfermedad',severity:55,tag:'🥵',effects:'sed alta, fatiga y pérdida de salud'},
  fractura:{n:'Fractura',kind:'lesion',severity:88,tag:'🦴',effects:'movilidad limitada y salud grave'},
  hematoma:{n:'Hematoma',kind:'lesion',severity:42,tag:'🟣',effects:'dolor e inflamación'},
  rasguno:{n:'Rasguño',kind:'lesion',severity:22,tag:'🩸',effects:'dolor leve y riesgo de infección'},
  golpe:{n:'Golpe / contusión',kind:'lesion',severity:35,tag:'💥',effects:'dolor, fatiga y movilidad reducida'}
};
function ensureMedical(){
  if(!S.medical||typeof S.medical!=='object')S.medical=defaultMedical();
  S.medical=Object.assign(defaultMedical(),S.medical);
  S.medical.ailments=Object.assign({},S.medical.ailments||{});
  if(!Array.isArray(S.medical.history))S.medical.history=[];
  if(S.ill&&typeof S.ill==='string'&&!S.medical.ailments[S.ill]){
    const legacy={fiebre:'fiebre_tropical',intox:'intoxicacion_alimentaria',ameba:'ameba'}[S.ill]||S.ill;
    if(MEDICAL_CONDITIONS[legacy])S.medical.ailments[legacy]={severity:MEDICAL_CONDITIONS[legacy].severity,startedDay:S.d||1,source:'migracion'};
  }
  if(S.inj&&typeof S.inj==='string'&&!S.medical.ailments[S.inj]){
    if(MEDICAL_CONDITIONS[S.inj])S.medical.ailments[S.inj]={severity:MEDICAL_CONDITIONS[S.inj].severity,startedDay:S.d||1,source:'migracion'};
  }
  return S.medical;
}
function addMedicalAilment(id,severity,source){
  ensureMedical();
  const def=MEDICAL_CONDITIONS[id];if(!def)return false;
  const old=S.medical.ailments[id];
  let requested=Number(severity)||def.severity;
  if(typeof HUELLA!=='undefined'){
    const b=HUELLA.bonuses();
    if(def.kind==='lesion')requested*=b.damage;
  }
  const sev=Math.max(old?old.severity:0,Math.min(100,requested));
  S.medical.ailments[id]={severity:sev,startedDay:S.d||1,source:source||def.n};
  syncLegacyMedical();
  S.medical.history.unshift({d:S.d||1,t:`Inicio/complicación: ${def.n}`,source:source||def.n});
  S.medical.history=S.medical.history.slice(0,30);
  return true;
}
function removeMedicalAilment(id){
  ensureMedical();
  if(!S.medical.ailments[id])return false;
  delete S.medical.ailments[id];syncLegacyMedical();return true;
}
function syncLegacyMedical(){
  S.ill='';
  S.inj='';
  ensureMedical();
  const ai=S.medical.ailments;
  const illnesses=['neumonia','fiebre_tropical','gripe_tropical','ameba','intoxicacion_alimentaria','intoxicacion_alcohol','tos_seca','deshidratacion'];
  S.ill=illnesses.find(id=>ai[id])||'';
  if(S.ill==='fiebre_tropical')S.ill='fiebre';
  else if(S.ill==='intoxicacion_alimentaria'||S.ill==='ameba')S.ill=S.ill==='ameba'?'ameba':'intox';
  const injuries=['fractura','hematoma','rasguno','golpe'];
  S.inj=injuries.find(id=>ai[id])||'';
  if(S.inj==='fractura')S.inj='fractura';
  else if(S.inj==='golpe'||S.inj==='hematoma'||S.inj==='rasguno')S.inj=S.inj;
}
function medAilmentSummary(){
  ensureMedical();
  const entries=Object.entries(S.medical.ailments);
  if(!entries.length)return 'Sin padecimientos activos';
  return entries.map(([id,a])=>{
    const def=MEDICAL_CONDITIONS[id]||{n:id,tag:'🩺'};
    const level=a.severity>=75?'grave':a.severity>=45?'moderado':'leve';
    return `${def.tag} ${def.n} (${level} ${Math.round(a.severity)}%)`;
  }).join(' · ');
}
function medicalTick(dm){
  ensureMedical();
  const bonuses=typeof HUELLA!=='undefined'?HUELLA.bonuses():{recovery:1,damage:1};
  const ai=S.medical.ailments;if(!Object.keys(ai).length)return;
  let hpLoss=0,energyLoss=0,hungerLoss=0,thirstLoss=0;
  Object.entries(ai).forEach(([id,a])=>{
    const sev=Number(a.severity)||0;
    const daily=dm*(.018+(sev>=75?.018:0));
    if(id==='fiebre_tropical'||id==='gripe_tropical'||id==='neumonia'||id==='tos_seca'){S.e=Math.max(0,S.e-daily*(.35+(sev/100)*.7));hpLoss+=daily*(.012+sev/14000)}
    if(id==='neumonia'||id==='fiebre_tropical'||id==='ameba'||id==='intoxicacion_alimentaria'||id==='deshidratacion')thirstLoss+=daily*.55;
    if(id==='fractura'||id==='hematoma'||id==='rasguno'||id==='golpe'){S.e=Math.max(0,S.e-daily*.28);hpLoss+=id==='fractura'?daily*.018:daily*.006}
    if(id==='intoxicacion_alcohol')S.e=Math.max(0,S.e-daily*.25);
    ai[id].severity=Math.max(0,sev-daily*.42*bonuses.recovery);
  });
  S.hp=Math.max(1,S.hp-hpLoss);
  S.h=Math.max(0,S.h-hungerLoss);
  S.thirst=Math.max(0,S.thirst-thirstLoss);
  for(const id of Object.keys(ai))if(ai[id].severity<=1)removeMedicalAilment(id);
  syncLegacyMedical();
}
function plColor(){return (OUTFITS[S.outfit||0]||OUTFITS[0]).c}
function payFunds(amt,mode){if(amt<=0)return '';
  if(mode==='cero'||mode==='coop'){if(!S.cards[mode])return `No tienes tarjeta activa de ${mode==='cero'?'Banco de Cero':'Cooperativa Sur'}.`;if((S.banks[mode]||0)<amt)return `Fondos insuficientes en tu tarjeta (${mode==='cero'?'Banco de Cero':'Cooperativa Sur'}: $${S.banks[mode]||0}).`;S.banks[mode]-=amt;syncBankTotal();S.txLog.unshift({d:S.d,b:mode,t:'Pago tarjeta',a:-amt});S.txLog=S.txLog.slice(0,20);return ''}
  if(S.m<amt)return `No tienes $${amt} en efectivo.`;S.m-=amt;return ''}
function buyOutfit(idx,payMode,toCloset){const of=OUTFITS[idx];if(!of)return 'Prenda no encontrada.';if(S.ownedOutfits.includes(idx))return `Ya eres dueño de «${of.n}».`;if(toCloset&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se confirmó la compra ni se descontó dinero.';
  const err=payFunds(of.price,payMode||'cash');if(err)return err;
  if(of.price>=100&&typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.state().purchases++;
  S.ownedOutfits.push(idx);if(toCloset){if(!S.closet.includes(idx))S.closet.push(idx)}
  H('m',2);return `🛍️ Compraste «${of.n}» ($${of.price}${payMode&&payMode!=='cash'?' con tarjeta':' en efectivo'}). ${toCloset?'Enviada al armario de tu vivienda.':'Ya disponible en tu guardarropa.'}`}
function equippedOutfit(){
  const top=OUTFITS[S.outfit||0]||OUTFITS[0];
  const piece=key=>S.ownedOutfits?.includes(S.wardrobe?.[key])&&OUTFITS[S.wardrobe[key]]||top;
  const bottom=piece('bottomIndex'),feet=piece('footwearIndex');
  return {...top,pt:bottom.pt,pants:bottom.pants,sh:feet.sh,shoes:feet.shoes};
}
function changeOutfit(idx){const of=OUTFITS[idx%OUTFITS.length],realIdx=idx%OUTFITS.length;
  if(!S.ownedOutfits.includes(realIdx))return `🔒 No eres dueño de «${of.n}» ($${of.price}). Cómprala en Empeño El Gato, Boutique Sol Dorado o en el Catálogo del teléfono.`;
  const prev=S.outfit;
  S.outfit=realIdx;LO[9].ot=of.ot;LO[9].pt=of.pt;LO[9].sh=of.sh||'#f8fafc';LO[9].pants=of.pants||'regular';LO[9].shoes=of.shoes||'sneakers';delete LK[9];
  if(!S.wardrobe)S.wardrobe=defaultWardrobe();
  delete S.wardrobe.bottomIndex;delete S.wardrobe.footwearIndex;
  S.wardrobe.topOn=1;S.wardrobe.pantsOn=1;S.wardrobe.shoesOn=1;
  if(prev!==realIdx){
    const w=S.wardrobe;
    w.byOutfit=w.byOutfit||{};
    w.byOutfit[prev]={dirty:w.dirty||0,daysSame:w.daysSame||0};
    w.dirty=w.byOutfit[realIdx]?.dirty||0;w.daysSame=w.byOutfit[realIdx]?.daysSame||0;
    w.lastOutfit=realIdx;
  }
  const condition=S.wardrobe.dirty>=35?'necesita lavado':'ropa limpia';
  if(S.wanted>0&&!COPS.length){S.wanted=Math.max(0,S.wanted-1);return `Te cambias a «${of.n}» (${condition}). Al cambiar de aspecto confundes a los testigos (búsqueda bajó a Nv.${S.wanted}).`}
  return `👕 Te pones «${of.n}» (${condition}).`}
function toggleGarment(part){
  if(!S.wardrobe)S.wardrobe=defaultWardrobe();
  const isFem=!!(S.look&&S.look.gender==='female');
  if(part==='top'){S.wardrobe.topOn=S.wardrobe.topOn?0:1;if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('toggle_garment',{subject:'Jugador',part:'top'});return S.wardrobe.topOn?'👕 Te pusiste la parte de arriba.':(isFem?'👙 Te quitaste la blusa (en brasier).':'🏖️ Te quitaste la camisa (torso desnudo).')}
  if(part==='pants'){S.wardrobe.pantsOn=S.wardrobe.pantsOn?0:1;if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('toggle_garment',{subject:'Jugador',part:'pants'});return S.wardrobe.pantsOn?'👖 Te pusiste el pantalón.':'🩲 Te quitaste el pantalón (estás en ropa interior · cuidado con la policía en la calle).'}
  if(part==='shoes'){S.wardrobe.shoesOn=S.wardrobe.shoesOn?0:1;if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('toggle_garment',{subject:'Jugador',part:'shoes'});return S.wardrobe.shoesOn?'👟 Te pusiste los zapatos.':'🦶 Te quitaste los zapatos (descalzo).'}
  return '';
}
function washClothes(duration){
  const soapIndex=S.inv.indexOf('jabon');
  if(soapIndex<0)return 'Necesitas un Jabón para lavar la ropa. Puedes comprarlo en una lavadora autoservicio.';
  S.inv.splice(soapIndex,1);
  if(duration)advanceGameMinutes(duration,'wash');
  if(!S.wardrobe)S.wardrobe=defaultWardrobe();
  S.wardrobe.dirty=0;S.wardrobe.daysSame=0;
  if(S.wardrobe.byOutfit)delete S.wardrobe.byOutfit[S.outfit];
  if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'shower',2.2);
  if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('wash_clothes',{subject:'Jugador'});
  return '🧼 Lavaste tu ropa: sin manchas ni mal olor (0% suciedad, -1 jabón).';
}
function useToilet(){
  advanceGameMinutes(5,'wash');
  const locId=(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)||(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)||'barrio';
  const isHome=!!(typeof HOME!=='undefined'&&HOME.ensure&&HOME.ensure().props?.[locId])||['cuarto_p2','casa_barrio','apto_ciudad','lomas_home','ensanche_apto'].includes(locId);
  let hasWat=true;
  if(isHome&&typeof consumeHomeWater==='function'){
    const wr=consumeHomeWater(8,locId);
    hasWat=!!(wr&&wr.ok);
  }else if(typeof hasWater==='function'){
    const dist=(typeof inBld!=='undefined'&&inBld&&inBld.sty)||(typeof distAt==='function'&&typeof pl!=='undefined'?distAt(pl.x,pl.z):'barrio');
    hasWat=!!hasWater(dist,isHome);
  }
  S.toiletDueDay=S.d+3;
  if(typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.toilet();
  if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'toilet',3.0);
  S.dirtyToilets=S.dirtyToilets||{};
  const inPublicBath=typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id==='ducha';
  const pool=[...(typeof NP!=='undefined'&&Array.isArray(NP)?NP:[]),...(typeof AM!=='undefined'&&Array.isArray(AM)?AM:[])];
  const nearby=pool.filter(n=>{
    if(!n||n.gone||n.vis===0||n.t==='dog')return false;
    const nx=n.px!==undefined?n.px:n.x,nz=n.pz!==undefined?n.pz:n.z;
    return Number.isFinite(nx)&&Number.isFinite(nz)&&typeof pl!=='undefined'&&Math.hypot(nx-pl.x,nz-pl.z)<14;
  });
  if(!hasWat){
    S.dirtyToilets[locId]=(S.dirtyToilets[locId]||0)+1;
    S.y=Math.max(0,(S.y||50)-6);
    if(isHome&&typeof HOME!=='undefined'&&HOME.ensure){
      const pr=HOME.ensure().props?.[locId];
      if(pr)pr.cleanliness=Math.max(0,(pr.cleanliness||80)-18);
    }
    const noWatLines=[
      '¡Puaj! ¡Usaron el inodoro sin agua y lo dejaron sucio!',
      '¡Qué asco, no hay agua y dejaron el baño hecho un desastre!',
      '¡Diablo, ese baño sin agua huele desde la calle!',
      '¡Abran las ventanas, dejaron el inodoro sin bajar!'
    ];
    if(typeof shout==='function'){
      if(nearby.length){
        const speaker=nearby[Math.floor(Math.random()*nearby.length)];
        if(typeof anm==='function')anm(speaker,'bad_smell',3.2);
        shout(speaker,noWatLines[Math.floor(Math.random()*noWatLines.length)],4.5);
        if(typeof addR==='function')addR(speaker.n,-4);
      }else if(inPublicBath&&typeof wit==='function'){
        wit(noWatLines,'bano_sin_agua');
      }
    }
    if(nearby.length&&typeof H==='function')H('g',-2);
    if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('use_toilet',{subject:'Jugador',noWater:true,floorId:locId});
    return `🚰⚠️ Usaste el inodoro SIN AGUA: no pudo bajar y quedó sucio (-6 higiene${isHome?', -18% limpieza del hogar':''}).${nearby.length?' La gente cercana reaccionó al mal olor.':''}`;
  }
  const wasDirty=S.dirtyToilets[locId]>0;
  if(wasDirty)delete S.dirtyToilets[locId];
  if(inPublicBath&&typeof shout==='function'){
    const lines=[
      '¡Diablo, y qué bajo el diablo es ese?!',
      '¡Coñaso, prende el abanico o abre la puerta que me ahogo!',
      '¡Ay mi madre, tiraron una bomba en el baño público!',
      '¡Klk compadre, comiste habichuelas con dulce o qué?!'
    ];
    if(nearby.length){
      const speaker=nearby[Math.floor(Math.random()*nearby.length)];
      if(typeof anm==='function')anm(speaker,'bad_smell',3.2);
      shout(speaker,lines[Math.floor(Math.random()*lines.length)],4.2);
    }else if(typeof wit==='function'){
      wit(lines,'bano_publico');
    }
  }
  if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('use_toilet',{subject:'Jugador',noWater:false,floorId:locId,publicBath:inPublicBath});
  return inPublicBath
    ?`🚻 Usaste el inodoro del baño público${wasDirty?' y por fin bajó con agua':''}. Afuera alguien soltó un comentario por el olor.`
    :`🚻 Fuiste al baño${wasDirty?' y el agua limpió el inodoro que estaba sucio':''}. La necesidad volverá dentro de 3 días.`;
}
function toggleFlashlight(){
  if(!S.inv||!S.inv.includes('linterna')){S.flashlightOn=false;return '🔦 No llevas ninguna Linterna LED en tu inventario.';}
  if(typeof S.flashlightBat!=='number'||!Number.isFinite(S.flashlightBat))S.flashlightBat=100;
  if(!S.flashlightOn&&S.flashlightBat<=0){
    if(S.inv.includes('pilas'))return rechargeFlashlightWithPilas(true);
    return '🪫 La Linterna LED no tiene pilas (0%). Compra un Paquete de pilas AA para recargarla.';
  }
  S.flashlightOn=!S.flashlightOn;
  return S.flashlightOn
    ?`🔦 Linterna LED encendida (${Math.round(S.flashlightBat)}% pilas). Ilumina frente a ti de noche y en apagones.`
    :'🔦 Linterna LED apagada.';
}
function rechargeFlashlightWithPilas(autoTurnOn=false){
  if(!S.inv||!S.inv.includes('pilas'))return '🔋 No tienes pilas AA en el inventario.';
  if(!S.inv.includes('linterna'))return '🔦 Necesitas una Linterna LED para colocar estas pilas.';
  const idx=S.inv.indexOf('pilas');
  if(idx>=0)S.inv.splice(idx,1);
  S.flashlightBat=100;
  if(autoTurnOn)S.flashlightOn=true;
  return `🔋 Cambiaste las pilas de tu Linterna LED (100%)${autoTurnOn?' y la encendiste':''}.`;
}
const HAIR_TYPES=[['liso','Liso'],['rizo','Rizo / Ondulado'],['crespo','Crespo / Afro']];
const HAIR_GROWTH_PATHS={
  liso:['bald','fade','short','med','long'],
  rizo:['bald','waves','curly','curly_med','curly_long'],
  crespo:['bald','buzz_coily','afro_short','afro','afro_big']
};
const HAIR_GROWTH_LABELS={
  liso:['Rapado','Fade corto','Corto liso','Media melena','Pelo largo liso'],
  rizo:['Rapado','Ondas cortas','Rizos cortos','Melena rizada','Rizos largos'],
  crespo:['Rapado','Crespo bajo','Afro corto','Afro caribeño','Afro voluminoso']
};
const HAIR_GROWTH_STAGES=HAIR_GROWTH_PATHS.liso;
const HAIR_STYLE_META={
  bald:{type:null,len:0,growsTo:null},
  fade:{type:'liso',len:1,growsTo:'short'},
  undercut:{type:'liso',len:1,growsTo:'short'},
  pixie:{type:'liso',len:1,growsTo:'bob'},
  short:{type:'liso',len:2,growsTo:'med'},
  sideswept:{type:'liso',len:2,growsTo:'med'},
  bob:{type:'liso',len:2,growsTo:'med'},
  med:{type:'liso',len:3,growsTo:'long'},
  long:{type:'liso',len:4,growsTo:null},
  waves:{type:'rizo',len:1,growsTo:'curly'},
  curly:{type:'rizo',len:2,growsTo:'curly_med'},
  curly_med:{type:'rizo',len:3,growsTo:'curly_long'},
  curly_long:{type:'rizo',len:4,growsTo:null},
  long_wavy:{type:'rizo',len:4,growsTo:null},
  buzz_coily:{type:'crespo',len:1,growsTo:'afro_short'},
  afro_short:{type:'crespo',len:2,growsTo:'afro'},
  afro:{type:'crespo',len:3,growsTo:'afro_big'},
  afro_big:{type:'crespo',len:4,growsTo:null},
  bun:{type:'liso',len:3,styled:1,growsTo:null},
  ponytail:{type:'liso',len:3,styled:1,growsTo:null},
  twintails:{type:'liso',len:3,styled:1,growsTo:null},
  mullet:{type:'liso',len:3,styled:1,growsTo:null},
  mohawk:{type:'liso',len:2,styled:1,growsTo:null},
  cap:{type:'liso',len:2,styled:1,growsTo:null},
  braids:{type:'crespo',len:3,styled:1,growsTo:null},
  cornrows:{type:'crespo',len:2,styled:1,growsTo:null},
  dreads:{type:'crespo',len:4,styled:1,growsTo:null},
  twists:{type:'crespo',len:3,styled:1,growsTo:null},
  afro_puff:{type:'crespo',len:3,styled:1,growsTo:null}
};
function resolveHairType(look){
  const lk=look||S.look||{};
  if(lk.hairType&&HAIR_GROWTH_PATHS[lk.hairType])return lk.hairType;
  const meta=HAIR_STYLE_META[lk.hs];
  if(meta&&meta.type&&HAIR_GROWTH_PATHS[meta.type])return meta.type;
  return 'liso';
}
function syncHairGroomFromLook(look){
  if(!S.groom)S.groom=defaultGroom();
  const lk=look||S.look||{};
  const meta=HAIR_STYLE_META[lk.hs];
  if(meta&&Number.isFinite(meta.len))S.groom.hairLen=clamp(meta.len,0,4);
  S.groom.hairDays=0;
  if(!lk.hairType&&meta&&meta.type)lk.hairType=meta.type;
}
function nextHairGrowthStyle(hs,hairType){
  const type=HAIR_GROWTH_PATHS[hairType]?hairType:resolveHairType({hs,hairType});
  if(hs==='bald')return HAIR_GROWTH_PATHS[type][1];
  const meta=HAIR_STYLE_META[hs];
  if(!meta||meta.styled)return hs;
  return meta.growsTo||hs;
}
const BEARD_GROWTH_STAGES=['none','stubble','goatee','mid','full_long'];
function trimGroom(which,lvl){
  if(!S.groom)S.groom=defaultGroom();
  if(which==='hair'){
    const lv=clamp(lvl,0,4),hType=resolveHairType(S.look);
    const path=HAIR_GROWTH_PATHS[hType]||HAIR_GROWTH_PATHS.liso;
    const labels=HAIR_GROWTH_LABELS[hType]||HAIR_GROWTH_LABELS.liso;
    S.groom.hairLen=lv;S.groom.hairDays=0;
    S.look.hairType=hType;
    S.look.hs=path[lv];
    S.groom.savedHs=S.look.hs;S.groom.savedHairLen=lv;S.groom.savedHairType=hType;
    if(typeof applyPlayerLook==='function')applyPlayerLook();
    return `✂️ Cabello (${hType}) ajustado a nivel ${lv}/4 (${labels[lv]}).`;
  }
  const lv=clamp(lvl,0,4);S.groom.beardLen=lv;S.groom.beardDays=0;
  S.look.bd=BEARD_GROWTH_STAGES[lv];
  S.groom.savedBd=S.look.bd;S.groom.savedBeardLen=lv;
  if(typeof applyPlayerLook==='function')applyPlayerLook();
  return `🪒 Barba ajustada a nivel ${lv}/4 (${['Afeitado','Sombra 3 días','Candado medio','Barba media','Top Barba larga'][lv]}).`;
}
function groomDailyTick(){
  if(!S.groom)S.groom=defaultGroom();
  if(!S.wardrobe)S.wardrobe=defaultWardrobe();
  S.groom.hairDays++;
  const isFem=!!(S.look&&S.look.gender==='female');
  if(!isFem)S.groom.beardDays++;
  if(S.groom.hairDays>=3&&S.groom.hairLen<4){
    if(!S.groom.savedHs&&S.look){
      S.groom.savedHs=S.look.hs||'short';
      S.groom.savedHairLen=S.groom.hairLen;
      S.groom.savedHairType=resolveHairType(S.look);
    }
    S.groom.hairDays=0;S.groom.hairLen++;
    const hType=resolveHairType(S.look);
    const nextHs=nextHairGrowthStyle(S.look.hs,hType);
    if(nextHs&&nextHs!==S.look.hs){
      S.look.hs=nextHs;
      if(typeof applyPlayerLook==='function')applyPlayerLook();
    }
  }
  if(!isFem&&S.groom.beardDays>=2&&S.groom.beardLen<4){
    if((S.groom.savedBd===null||S.groom.savedBd===undefined)&&S.look){
      S.groom.savedBd=S.look.bd||'none';
      S.groom.savedBeardLen=S.groom.beardLen;
    }
    S.groom.beardDays=0;S.groom.beardLen++;
    S.look.bd=BEARD_GROWTH_STAGES[S.groom.beardLen];
    if(typeof applyPlayerLook==='function')applyPlayerLook();
  }
  if(S.wardrobe.topOn||S.wardrobe.pantsOn){
    S.wardrobe.daysSame++;
    S.wardrobe.dirty=Math.min(100,(S.wardrobe.dirty||0)+22);
  }
}
function toggleMask(){if(!S.inv.includes('pasamontanas'))return 'Necesitas un Pañuelo / Pasamontañas (se vende en Casa de Empeño El Gato).';S.mask=S.mask?0:1;return S.mask?'🎭 Rostro cubierto: los testigos y las cámaras no ven tu cara. Pueden dar la alarma.':'Te descubres el rostro.'}
function canChangeClothesHere(){
  if(typeof upFloor!=='undefined'&&upFloor&&['cuarto_p2','hotel_p2'].includes(upFloor.id))return true;
  if(typeof inBld!=='undefined'&&inBld&&inBld.int&&['cuarto','casa_barrio','apto_ciudad','pawn','hotel','boutique','galeria'].includes(inBld.int.id))return true;
  return false}
let clothCatalogCategory='Todas';
function clothCategories(){return ['Todas',...new Set(OUTFITS.map(of=>of.cat))]}
function setClothCategory(index,fromPhone){
  const categories=clothCategories();
  clothCatalogCategory=categories[index]||'Todas';
  clothCatalogDlg(!!fromPhone)}
function selectClothOutfit(index,fromPhone){
  if(fromPhone&&typeof capturePhoneView==='function'&&typeof phoneHistory!=='undefined'){
    const previous=capturePhoneView();
    if(previous)phoneHistory.push(previous)}
  clothPurchaseDlg(index,!!fromPhone)}
function backToClothCatalog(fromPhone){
  if(fromPhone&&typeof phoneHistory!=='undefined'&&phoneHistory.length){
    const previous=phoneHistory.pop();
    show(previous.o,previous.m,previous.html===null?undefined:previous.html);
    return}
  clothCatalogDlg(fromPhone)}
function clothPaymentMode(price){
  if(S.cards.coop&&(S.banks.coop||0)>=price)return 'coop';
  if(S.cards.cero&&(S.banks.cero||0)>=price)return 'cero';
  return S.cards.cero?'cero':S.cards.coop?'coop':''
}
function clothPurchaseDlg(index,fromPhone,notice=''){
  const of=OUTFITS[index];
  if(!of)return clothCatalogDlg(fromPhone);
  const canEq=canChangeClothesHere();
  const payMode=fromPhone?clothPaymentMode(of.price):'cash';
  const hasPayment=fromPhone?!!payMode&&(S.banks[payMode]||0)>=of.price:S.m>=of.price;
  let owned=S.ownedOutfits.includes(index);
  let label=owned?(S.outfit===index?'✅ Ya está equipada':S.closet.includes(index)?'🏠 En tu armario':'🎒 Ya es tuya'):`$${of.price}`;
  const refreshOwned=()=>{owned=S.ownedOutfits.includes(index);label=owned?(S.outfit===index?'✅ Ya está equipada':S.closet.includes(index)?'🏠 En tu armario':'🎒 Ya es tuya'):`$${of.price}`};
  const paymentText=fromPhone
    ?payMode?`Tarjeta ${payMode==='cero'?'Banco de Cero':'Cooperativa Sur'} · saldo $${S.banks[payMode]||0}`:'Necesitas una tarjeta bancaria activa'
    :`Efectivo disponible: $${S.m}`;
  const o={n:`👕 ${of.n}`,phone:fromPhone?1:0,modal:!fromPhone,o:()=>{const ops=[];
    if(owned){
      if(S.outfit!==index&&(canEq||!fromPhone))ops.push([`👕 Equipar «${of.n}»`,()=>{notice=changeOutfit(index);refreshOwned();toast(notice);render();return ''}]);
    }else if(hasPayment){
      ops.push([fromPhone?`💳 Confirmar pedido · $${of.price}`:`💵 Confirmar compra · $${of.price}`,()=>{
        notice=buyOutfit(index,payMode,!!fromPhone);refreshOwned();toast(notice);render();return ''}]);
    }
    ops.push([fromPhone?'← Volver al catálogo':'← Volver a la tienda',()=>{backToClothCatalog(fromPhone);return ''}]);
    return ops}};
  function render(){
    const status=owned
      ?`<div class="cloth-buy-status">✅ ${esc(label)}</div>`
      :hasPayment
        ?`<div class="cloth-buy-status">✅ ${esc(paymentText)}${fromPhone?' · envío al armario de tu vivienda':''}</div>`
        :`<div class="cloth-buy-status cloth-buy-warning">⚠️ ${esc(paymentText)}${payMode?' · saldo insuficiente':''}${!fromPhone?' para comprar esta prenda.':''}</div>`;
    const html=`<div class="cloth-purchase">
      <div class="cloth-purchase-hero" style="--cloth-color:${of.c};--cloth-pants:${of.pt}">
        <span class="cloth-purchase-icon">👕</span>
        <span class="cloth-purchase-name">${esc(of.n)}</span>
        <span class="cloth-purchase-category">${esc(of.cat)}</span>
      </div>
      <div class="cloth-purchase-details">
        ${of.bottom?`<div><span>Incluye</span><strong>${esc(of.bottom)} · ${esc(of.footwear)}</strong></div>`:''}
        <div><span>Precio</span><strong>${owned?'Adquirida':`$${of.price}`}</strong></div>
        <div><span>Pago</span><strong>${esc(fromPhone?'Tarjeta bancaria':'Efectivo')}</strong></div>
      </div>
      ${status}
      ${fromPhone?'<div class="cloth-buy-delivery">📦 Pedido online · entrega en el armario de tu vivienda · 3 MB por compra</div>':''}
      ${notice?`<div class="cloth-buy-notice">${esc(notice)}</div>`:''}
    </div>`;
    const body=owned?`${of.n} · ${label}`:fromPhone?'Confirma tu pedido online para enviar esta prenda a tu armario.':'Revisa la prenda y confirma tu compra.';
    show(o,body,html)}
  render()}
function clothCatalogDlg(fromPhone){
  const onlineReady=!fromPhone||usePhoneContent('net:clothes',6);
  const canEq=canChangeClothesHere();
  const categories=clothCategories();
  if(!categories.includes(clothCatalogCategory))clothCatalogCategory='Todas';
  const visible=OUTFITS.map((of,index)=>({of,index})).filter(({of})=>clothCatalogCategory==='Todas'||of.cat===clothCatalogCategory);
  const html=`<div class="cloth-shop">
    <div class="card cloth-shop-summary">
      <h4><span>🛍️ ${fromPhone?'Catálogo Online · CERO-NET':'Guardarropa y Tienda'}</span><span>💵 $${S.m} · 🏦 $${S.bank||0}</span></h4>
      <p>${fromPhone?'Pedidos con tarjeta bancaria · envío al armario de tu vivienda.':'Compra en efectivo y equípate en casa o en el probador.'}</p>
      ${fromPhone&&!onlineReady?'<div class="cloth-shop-offline">📵 Catálogo sin actualizar: necesitas 6 MB y conexión. El guardarropa local sigue disponible.</div>':''}
      ${!fromPhone&&!canEq?'<div class="cloth-shop-offline">📍 Compra en efectivo disponible; para cambiarte, usa un probador o tu armario.</div>':''}
    </div>
    <div class="cloth-category-tabs" role="group" aria-label="Categorías de ropa">
      ${categories.map((category,index)=>`<button type="button" aria-pressed="${clothCatalogCategory===category}" class="cloth-category${clothCatalogCategory===category?' on':''}" onclick="setClothCategory(${index},${fromPhone?1:0})">${esc(category)}</button>`).join('')}
    </div>
    <div class="cloth-shop-grid">
      ${visible.map(({of,index})=>{
        const owned=S.ownedOutfits.includes(index),equipped=S.outfit===index,closet=S.closet.includes(index);
        const state=equipped?'✅ Equipada':owned?(closet?'🏠 En armario':'🎒 Comprada'):`$${of.price}`;
        return `<button type="button" class="cloth-product-card${owned?' owned':''}" aria-label="Ver ${esc(of.n)} · ${esc(state)}" onclick="selectClothOutfit(${index},${fromPhone?1:0})">
          <span class="cloth-card-preview" style="--cloth-color:${of.c};--cloth-pants:${of.pt}"><span>👕</span><i></i></span>
          <span class="cloth-product-copy"><small>${esc(of.cat)}</small><strong>${esc(of.n)}</strong><b>${esc(state)}</b></span>
          <span class="cloth-product-arrow" aria-hidden="true">›</span>
        </button>`}).join('')}
    </div>
  </div>`;
  const body=fromPhone
    ?'Elige una prenda para ver los detalles y confirmar tu pedido.'
    :'Elige una prenda para ver sus detalles y comprarla.';
  const o={n:fromPhone?'🛍️ Catálogo Online · CERO-NET':'🛍️ Tienda y Guardarropa',phone:fromPhone?1:0,o:()=>{
    const ops=[];
    if(fromPhone&&!S.cards.cero&&!S.cards.coop)ops.push(['🏦 Comprar online requiere tarjeta bancaria',()=> 'Tramita una tarjeta en Banco de Cero o Cooperativa Popular del Sur.']);
    if(fromPhone&&!canEq&&S.ownedOutfits.length>1)ops.push(['🏠 Cambiarte en un probador o armario',()=> 'Pasa por el armario de tu vivienda o por un probador en Empeño El Gato / Hotel Sol Dorado.']);
    ops.push([fromPhone?'← Volver a Internet':'← Volver',()=>{fromPhone?menu('home'):invDlg();return ''}]);
    return ops}};
  show(o,body,html)}
let selectedInvItem='';
function selectInvItem(id,cat){
  selectedInvItem=selectedInvItem===id?'':id;
  invDlg(cat)}
function positionInvItemActions(){
  const popup=$('invSelectedActions'),card=document.querySelector('.inv-card.selected');
  if(!popup||!card)return;
  document.body.appendChild(popup);
  const cardRect=card.getBoundingClientRect();
  popup.style.left='0px';popup.style.top='0px';
  const popupRect=popup.getBoundingClientRect();
  let left=cardRect.left+(cardRect.width-popupRect.width)/2,top=cardRect.top+(cardRect.height-popupRect.height)/2;
  left=Math.max(12,Math.min(left,window.innerWidth-popupRect.width-12));
  top=Math.max(12,Math.min(top,window.innerHeight-popupRect.height-12));
  popup.style.left=`${left}px`;popup.style.top=`${top}px`;
}
window.addEventListener('resize',positionInvItemActions);
window.addEventListener('scroll',positionInvItemActions,true);
function invAction(act,arg,cat){
  if(act==='tab'){invDlg(arg||'all');return}
  if(act==='mask'){toast(toggleMask());if(typeof anm==='function')anm(pl,'wave',1.1);invDlg(cat);return}
  if(act==='place_home'){
    const id=arg,hid=activeHomeLocationId();
    if(id==='botellon_agua')toast(placeBotellonAtHome(hid));
    else if(id==='tanque_gas')toast(placeGasTankAtHome(hid));
    invDlg(cat);return;
  }
  if(act==='drink_container'){
    toast(drinkWaterContainer(arg));
    invDlg(cat);return;
  }
  if(act==='use'){
    const id=arg,it=ITEMS[id];if(!it)return;
    if(id==='laptop'&&S.inv.includes(id)){CERO_DESKTOP.open();return}
    if(it.medicine){toast(useMedicalItem(id))}
    else if(id==='botellon_agua'){const hid=activeHomeLocationId();toast(hid?placeBotellonAtHome(hid):drinkWaterContainer(id))}
    else if(id==='tanque_gas'){const hid=activeHomeLocationId();toast(hid?placeGasTankAtHome(hid):'🔥 Lleva el Tanque de Gas GLP a tu vivienda para conectarlo a la estufa, o recárgalo en una Planta de Gas.')}
    else if(it.container){toast(drinkWaterContainer(id))}
    else if(id==='funda_agua'||id==='botella_agua'||id==='agua'){if(id==='agua')toast(eatFood(id,S.inv));else toast(disposableWaterBottle(id))}
    else if(id==='powerbank'){const i=S.inv.indexOf(id);if(i>=0){S.inv.splice(i,1);S.phone.bat=Math.min(100,(S.phone.bat||0)+65);toast(`🔋 Batería recargada al ${Math.round(S.phone.bat)}%.`)}}
    else if(id==='botiquin'){const i=S.inv.indexOf(id);if(i>=0){S.inv.splice(i,1);S.hp=Math.min(100,S.hp+45);ensureMedical();['rasguno','hematoma','golpe'].forEach(k=>removeMedicalAilment(k));toast('🩹 Usaste el botiquín (+45 salud, aliviaste lesiones menores).')}}
    else if(it.food){toast(eatFood(id,S.inv));if(typeof anm==='function')anm(pl,it.drink||/agua|refresco|cafe|jugo|coco|leche|cerveza|ron/i.test(id)?'drink':'eat',1.8)}
    else if(it.vice){toast(useVice(id));if(typeof anm==='function')anm(pl,/cig|vape|tabaco|puro/i.test(id)?'smoke':'drink',2.0)}
    else if(it.weap){toast(equipWeapon(S.weapon===id?'':id));if(typeof anm==='function')anm(pl,'wave',.9)}
    else if(id==='pasamontanas'){toast(toggleMask())}
    else if(id==='linterna'){toast(toggleFlashlight())}
    else if(id==='pilas'){toast(rechargeFlashlightWithPilas())}
    else toast(`${it.n}: listo para usar en su estación o interacción.`);
    invDlg(cat);return;
  }
  if(act==='mount'){SURFACE_SYS.choose(arg);return}
  if(act==='drop'){
    const result=WORLD_ITEMS.drop(arg);
    if(result.ok)closeDlg();
    toast(result.msg);return;
  }
}
function invDlg(cat){
  if(cat===undefined)selectedInvItem='';
  let curCat=cat||'all';const cap=invCap(),wNow=invW(),wMx=maxW();
  const bgN=S.bag==='grande'?'Mochila XL':S.bag==='peq'?'Mochila urbana':'Bolsillos';
  const docs=[S.idDoc?'✅ Cédula Insular':'⬜ Sin Cédula',S.lic?'✅ Licencia de Conducir':'⬜ Sin Licencia',S.perm?'✅ Permiso Comercio':'⬜ Sin Permiso'];
  const vc=S.vices||{drunk:0,nic:0,alc:0,craving:0};
  const vTxt=`Alcohol: ${Math.round(vc.drunk||0)}% · Nicotina: ${Math.round(vc.nic||0)}%${vc.craving>=50?' · ⚠️ Ansiedad':''}`;
  const counts={};S.inv.forEach(id=>{counts[id]=(counts[id]||0)+1});
  const catCounts={food:0,equip:0,parts:0,misc:0};
  const isDrink=id=>!!(ITEMS[id]&&ITEMS[id].drink)||/agua|refresco|coco|cafe|café|jugo|leche|te|té|batida/i.test(id);
  const itemIcon=(id,it)=>{
    if(it.food)return isDrink(id)?'🥤':'🍽️';
    if(it.vice)return /cig|vape|tabaco|puro/i.test(id)?'🚬':'🍺';
    if(it.weap)return '🏏';
    if(id==='botiquin'||/med|pastill/i.test(id))return '🩹';
    if(id==='powerbank'||/usb|chip|rad/i.test(id))return '🔋';
    if(id==='pasamontanas')return '🎭';
    if(/llave|ganzua|destorn|alicat|martill|herram/i.test(id))return '🔧';
    return '📦';
  };
  const itemCat=(id,it)=>{
    if(it.food)return 'food';
    if(it.ing||it.part)return 'parts';
    if(it.weap||it.vice||it.tool||id==='powerbank'||id==='botiquin'||id==='pasamontanas')return 'equip';
    return 'misc';
  };
  const uniqIds=Object.keys(counts);
  uniqIds.forEach(id=>{
    const it=ITEMS[id]||{n:id,w:.5},group=itemCat(id,it);
    catCounts[group]+=counts[id];
  });
  if(curCat!=='all'&&curCat!=='docs'&&!catCounts[curCat])curCat='all';
  const categoryIds=uniqIds.filter(id=>curCat==='all'||itemCat(id,ITEMS[id]||{n:id,w:.5})===curCat);
  if(!categoryIds.includes(selectedInvItem))selectedInvItem='';
  const tabs=[['all',`📦 Todo (${S.inv.length})`]];
  [['food','🍽️ Comida'],['equip','🛠️ Equipo'],['parts','🧩 Piezas'],['misc','📦 Otros']].forEach(([key,label])=>{
    if(catCounts[key])tabs.push([key,`${label} (${catCounts[key]})`]);
  });
  tabs.push(['docs','🪪 Documentos']);
  const tabHtml=`<div class="inv-tabs">${tabs.map(([k,lb])=>`<button type="button" class="inv-tab${curCat===k?' on':''}" onclick="invAction('tab','${k}')">${lb}</button>`).join('')}</div>`;
  const canUseItem=(id,it)=>!!(it.food||it.container||it.medicine||it.vice||it.weap||id==='powerbank'||id==='botiquin'||id==='pasamontanas'||id==='linterna'||id==='pilas');
  const useLabel=(id,it)=>it.medicine?'Tomar / aplicar':it.container?'Beber ahora':it.food?(isDrink(id)?'Beber':'Comer'):it.vice?'Consumir':it.weap?(S.weapon===id?'Guardar':'Equipar'):id==='pasamontanas'?(S.mask?'Quitar':'Poner'):id==='linterna'?(S.flashlightOn?'Apagar linterna':'Encender linterna'):id==='pilas'?'Recargar linterna':'Usar';
  const canDropItem=id=>id!=='papeles'&&id!=='pasamontanas';
  let cardsHtml='';
  if(curCat!=='docs'){
    if(categoryIds.length){
      cardsHtml=`<div class="inv-grid">`+categoryIds.map(id=>{
        const it=ITEMS[id]||{n:id,w:.5},cnt=counts[id],ic=typeof productArt==='function'&&ITEMS[id]?productArt(id):itemIcon(id,it);
        const freshness=it.food&&it.perish?Math.round(S.foodFresh&&S.foodFresh[id]!==undefined?S.foodFresh[id]:100):null;
        const fr=freshness!==null?` · ${freshness<=15?'⚠️ Vencido':`${freshness}% fresco`}`:'';
        const isEq=S.weapon===id||(id==='pasamontanas'&&S.mask)||(id==='linterna'&&S.flashlightOn);
        const batMeta=id==='linterna'?` · 🔋 ${Math.round(S.flashlightBat??100)}%`:'';
        const selected=selectedInvItem===id;
        return `<div class="inv-card${isEq?' eq':''}${selected?' selected':''}${freshness!==null&&freshness<=15?' spoiled':''}" role="button" tabindex="0" aria-pressed="${selected}" onclick="selectInvItem('${id}','${curCat}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectInvItem('${id}','${curCat}')}"><div class="ic-top"><span class="ic-em">${ic}</span><span class="ic-nm">${esc(it.n)}${cnt>1?` ×${cnt}`:''}</span></div><div class="ic-meta">${it.w}kg${fr}${batMeta}${isEq?' · ✅ Activo':''}</div>${it.d?`<div class="ic-desc">${esc(it.d)}</div>`:''}</div>`;
      }).join('')+`</div>`;
    }else{
      cardsHtml=`<div class="card" style="text-align:center;color:var(--mut);padding:16px">🎒 No hay objetos en esta categoría.</div>`;
    }
  }
  const freshFactor=id=>{
    const it=ITEMS[id]||{},fresh=it.perish?Number(S.foodFresh&&S.foodFresh[id]!==undefined?S.foodFresh[id]:100):100;
    return fresh<=15?0:fresh<50?.65:1;
  };
  const bestFood=(test,need)=>S.inv.filter(id=>ITEMS[id]&&ITEMS[id].food&&test(id)&&freshFactor(id)>0).sort((a,b)=>{
    const gain=id=>Math.min(Math.max(0,100-(Number(S[need])||0)),need==='thirst'?30:Math.round((ITEMS[id][need]||0)*freshFactor(id)));
    return gain(b)-gain(a)||((ITEMS[a].w||.5)-(ITEMS[b].w||.5));
  })[0];
  let recommendation=null;
  if(S.hp<55&&S.inv.includes('botiquin'))recommendation={id:'botiquin',title:'Salud baja',detail:'El botiquín restaura 45 de salud.',action:'Usar ahora'};
  else if((S.thirst||0)<55){
    const id=bestFood(isDrink,'thirst');
    if(id)recommendation={id,title:'Sed baja',detail:`${ITEMS[id].n} recupera 30 de sed.`,action:'Beber ahora'};
  }
  if(!recommendation&&S.h<55){
    const id=bestFood(id=>!isDrink(id),'h');
    if(id)recommendation={id,title:'Hambre baja',detail:`${ITEMS[id].n} recupera hasta ${ITEMS[id].h||0} de hambre.`,action:'Comer ahora'};
  }
  if(!recommendation&&S.e<30){
    const id=bestFood(()=>true,'e');
    if(id)recommendation={id,title:'Energía baja',detail:`${ITEMS[id].n} recupera hasta ${ITEMS[id].e||0} de energía.`,action:isDrink(id)?'Beber ahora':'Comer ahora'};
  }
  if(!recommendation&&(S.phone.bat||0)<25&&S.inv.includes('powerbank'))recommendation={id:'powerbank',title:'Batería del teléfono baja',detail:'El powerbank recarga el CERO-TEL en 65%.',action:'Recargar ahora'};
  const recommendationGroup=recommendation?itemCat(recommendation.id,ITEMS[recommendation.id]||{n:recommendation.id,w:.5}):'';
  const recommendationHtml=recommendation&&(curCat==='all'||curCat===recommendationGroup)
    ?`<div class="inv-advice"><div><b>✨ ${recommendation.title}</b><small>${esc(recommendation.detail)} Selecciona el objeto para ver sus opciones.</small></div></div>`:'';
  const docsHtml=`<div class="card"><h4><span>🪪 Documentos y Estado</span><span>${S.mask?'🎭 Cubierto':'👤 Normal'}</span></h4><div>${docs.map(d=>`<span class="pill">${d}</span>`).join('')}</div><div style="margin-top:6px;color:var(--mut);font-size:11.5px">Arma CQC: <b>${S.weapon&&ITEMS[S.weapon]?esc(ITEMS[S.weapon].n):'Puños'}</b><br>${esc(vTxt)}</div></div>`;
  const selectedItem=selectedInvItem&&S.inv.includes(selectedInvItem)?selectedInvItem:'';
  const curHomeId=activeHomeLocationId();
  const selectedActionsHtml=selectedItem?(()=>{
    const it=ITEMS[selectedItem]||{n:selectedItem},actions=[];
    if(selectedItem==='botellon_agua'){
      if(curHomeId)actions.push(`<button type="button" class="pri" onclick="invAction('place_home','botellon_agua','${curCat}')">💧 Colocar en casa/cuarto</button>`);
      actions.push(`<button type="button"${curHomeId?'':' class="pri"'} onclick="invAction('drink_container','botellon_agua','${curCat}')">🥤 Beber del botellón</button>`);
    }else if(selectedItem==='tanque_gas'){
      if(curHomeId)actions.push(`<button type="button" class="pri" onclick="invAction('place_home','tanque_gas','${curCat}')">🔥 Conectar en estufa</button>`);
      else actions.push(`<button type="button" onclick="invAction('use','tanque_gas','${curCat}')">ℹ️ Ver uso</button>`);
    }else if(selectedItem==='laptop'||canUseItem(selectedItem,it)){
      actions.push(`<button type="button" class="pri" onclick="invAction('use','${selectedItem}','${curCat}')">${useLabel(selectedItem,it)}</button>`);
    }
    if(typeof SURFACE_SYS!=='undefined'&&SURFACE_SYS.portable(selectedItem)&&SURFACE_SYS.nearby().length)
      actions.push(`<button type="button" onclick="invAction('mount','${selectedItem}')">Colocar sobre mueble</button>`);
    if(canDropItem(selectedItem))actions.push(`<button type="button" class="dng" onclick="invAction('drop','${selectedItem}','${curCat}')">Soltar</button>`);
    return actions.length?`<div class="inv-selected-actions" id="invSelectedActions" role="group" aria-label="Acciones del objeto seleccionado"><div class="inv-acts">${actions.join('')}</div></div>`:'';
  })():'';
  const mb=moneyBreakdown();
  const carryHtml=`<div class="card inv-carry"><b>🎒 Lo que llevas</b><div class="money-split"><span class="ms-cash">💵 Efectivo $${mb.cleanCash}</span><span class="ms-bank">🏦 Banco $${mb.bankTotal}</span>${mb.illicit>0?`<span class="ms-illicit">🕵️ Ilícito $${mb.illicit}</span>`:''}</div><span style="font-size:11px;color:var(--mut)">📱 CERO-TEL ${Math.round(S.phone.bat||0)}% · ${Math.round(S.phone.data||0)} MB</span></div>`;
  const loadPct=Math.min(100,Math.round(Math.max(S.inv.length/cap,wNow/wMx)*100));
  const loadColor=loadPct>=90?'#f43f5e':loadPct>=75?'#f59e0b':'#38bdf8';
  const loadLabel=loadPct>=90?'⚠️ Casi llena':loadPct>=75?'Poco espacio':'Espacio disponible';
  const html=carryHtml+`<div class="card inv-capacity"><h4><span>🎒 ${esc(bgN)}</span><span>${S.inv.length}/${cap} esp · ${wNow}/${wMx} kg</span></h4><div class="mbar"><span style="width:${Math.max(2,loadPct)}%;background:${loadColor}"></span></div><small>${loadLabel} · ${Math.max(0,cap-S.inv.length)} espacios libres</small></div>`
    +recommendationHtml+tabHtml+cardsHtml+selectedActionsHtml+(curCat==='docs'||curCat==='all'?docsHtml:'');
  const body=`${bgN}: $${S.m} · ${Math.round(S.phone.bat||0)}% batería · ${Math.round(S.phone.data||0)} MB · ${S.inv.length}/${cap} espacios`;
  show({n:'🎒 Inventario',invModal:1,o:()=>[]},body,html);positionInvItemActions()}
function pruneStateHistory(){
  const cap=(arr,max)=>Array.isArray(arr)&&arr.length>max?arr.slice(0,max):arr;
  const capTail=(arr,max)=>Array.isArray(arr)&&arr.length>max?arr.slice(-max):arr;
  if(S.life){
    S.life.memories=cap(S.life.memories,80);
    S.life.posts=cap(S.life.posts,60);
    S.life.newsPortal=cap(S.life.newsPortal,40);
    S.life.rumors=cap(S.life.rumors,30);
    if(S.life.chats&&typeof S.life.chats==='object'){
      for(const k of Object.keys(S.life.chats))if(Array.isArray(S.life.chats[k])&&S.life.chats[k].length>30)S.life.chats[k]=S.life.chats[k].slice(-30);
    }
  }
  if(S.bizEco){
    S.bizEco.history=cap(S.bizEco.history,80);
    S.bizEco.circulationLedger=capTail(S.bizEco.circulationLedger,120);
    S.bizEco.economicEvents=cap(S.bizEco.economicEvents,60);
    if(Array.isArray(S.bizEco.contracts)&&S.bizEco.contracts.length>50){
      const active=S.bizEco.contracts.filter(c=>c&&c.status==='activo');
      const rest=S.bizEco.contracts.filter(c=>!c||c.status!=='activo').slice(-30);
      S.bizEco.contracts=active.concat(rest);
    }
  }
  if(S.crim){
    S.crim.victimLog=cap(S.crim.victimLog,40);
    if(Array.isArray(S.crim.cases)&&S.crim.cases.length>50){
      const open=S.crim.cases.filter(c=>c&&c.status!=='cerrado'&&c.status!=='resuelto');
      const closed=S.crim.cases.filter(c=>!c||c.status==='cerrado'||c.status==='resuelto').slice(0,30);
      S.crim.cases=open.concat(closed);
    }
  }
  if(S.eco){S.eco.events=cap(S.eco.events,40);S.eco.rumors=cap(S.eco.rumors,30);S.eco.autoLog=cap(S.eco.autoLog,40)}
  if(S.dailyLife){S.dailyLife.history=capTail(S.dailyLife.history,60);S.dailyLife.ignored=capTail(S.dailyLife.ignored,80)}
  if(S.phys){
    S.phys.deliveriesDone=cap(S.phys.deliveriesDone,40);
    if(Array.isArray(S.phys.foodOrders)&&S.phys.foodOrders.length>40){
      const active=S.phys.foodOrders.filter(o=>o&&!o.collected&&o.status!=='cancelado');
      const done=S.phys.foodOrders.filter(o=>!o||o.collected||o.status==='cancelado').slice(0,25);
      S.phys.foodOrders=active.concat(done);
    }
    if(Array.isArray(S.phys.onlineOrders)&&S.phys.onlineOrders.length>40){
      const active=S.phys.onlineOrders.filter(o=>o&&!o.collected&&o.status!=='cancelado');
      const done=S.phys.onlineOrders.filter(o=>!o||o.collected||o.status==='cancelado').slice(0,25);
      S.phys.onlineOrders=active.concat(done);
    }
    if(Array.isArray(S.phys.loans)&&S.phys.loans.length>30){
      const active=S.phys.loans.filter(l=>l&&(l.status==='activo'||l.status==='mora'));
      const paid=S.phys.loans.filter(l=>!l||(l.status!=='activo'&&l.status!=='mora')).slice(-20);
      S.phys.loans=active.concat(paid);
    }
    if(S.phys.txIds&&typeof S.phys.txIds==='object'){
      const keys=Object.keys(S.phys.txIds);
      if(keys.length>140)keys.slice(0,keys.length-100).forEach(k=>{delete S.phys.txIds[k]});
    }
  }
  if(S.npcMind){
    S.npcMind.gossipLog=cap(S.npcMind.gossipLog,40);
    if(S.npcMind.agents&&typeof S.npcMind.agents==='object'){
      for(const ag of Object.values(S.npcMind.agents)){
        if(ag&&Array.isArray(ag.memories)&&ag.memories.length>25)ag.memories=ag.memories.slice(0,25);
      }
    }
  }
  if(S.infoGov){S.infoGov.feed=cap(S.infoGov.feed,50);S.infoGov.reports=cap(S.infoGov.reports,40);S.infoGov.workOrders=cap(S.infoGov.workOrders,40)}
  if(S.huella)S.huella.log=cap(S.huella.log,40);
  if(S.spatial)S.spatial.history=cap(S.spatial.history,40);
  if(S.worldExp)S.worldExp.autoEvents=cap(S.worldExp.autoEvents,30);
  if(S.medical)S.medical.history=cap(S.medical.history,30);
  if(S.npcSocial&&Array.isArray(S.npcSocial.requests)&&S.npcSocial.requests.length>50){
    const open=S.npcSocial.requests.filter(r=>r&&(r.status==='pending'||(r.status==='accepted'&&r.loanRemaining>0)));
    const past=S.npcSocial.requests.filter(r=>!r||!(r.status==='pending'||(r.status==='accepted'&&r.loanRemaining>0))).slice(0,30);
    S.npcSocial.requests=open.concat(past);
  }
}
let _lastSavedRaw='';
// Road graphs and utility networks are rebuilt on load. Keep player-owned state and parking.
function serializeGameState(state){
  const sp=state.spatial;
  if(!sp)return JSON.stringify(state);
  const spatial={...sp,topology:{parking:sp.topology?.parking||{}},
    networks:undefined,infrastructure:undefined};
  return JSON.stringify({...state,spatial});
}
const save=()=>{if(window.ISLA_TITLE?.pending)return;if(new URLSearchParams(location.search).get('sandbox')==='1')return;try{syncCashState();if(typeof PHYS!=='undefined'&&PHYS.capturePlayerPosition)PHYS.capturePlayerPosition();S.saveVersion=2;const raw=serializeGameState(S);if(raw===_lastSavedRaw)return;localStorage.setItem('islacero2',raw);_lastSavedRaw=raw;try{localStorage.setItem('islacero2_bak',raw)}catch(e2){}}catch(e){}};
const DAYS=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],dayN=()=>DAYS[(S.d-1)%7];
const DINFO={
  barrio:{n:'Barrio Sur',sub:'Núcleo Urbano · Redes vecinales, comercio barrial y servicios intermitentes'},
  ciudad:{n:'Distrito Central',sub:'Núcleo Urbano · Administración, empleo formal y concentración de inversión'},
  puerto:{n:'Zona Industrial',sub:'Núcleo Urbano · Logística, comercio exterior y costo ambiental'},
  playa:{n:'Costa Dorada',sub:'Núcleo Urbano · Divisas turísticas, empleo estacional y presión inmobiliaria'},
  lomas_oeste:{n:'Lomas del Oeste',sub:'Región Oeste · Periferia residencial, movilidad y acceso a servicios'},
  valle_verde:{n:'Valle Verde',sub:'Región Oeste · Agricultura, agua, conservación y conectividad rural'},
  centro_norte:{n:'Parque Logístico Norte',sub:'Región Norte · Transporte de carga, terminales y empleo'},
  bahia_norte:{n:'Bahía Esmeralda',sub:'Región Norte · Pesca, costa y expansión turística'},
  ensanche_sur:{n:'Ensanche Sur',sub:'Región Sur · Vivienda nueva, construcción y servicios por completar'},
  parque_ind_sur:{n:'Complejo Industrial Sur',sub:'Región Sur · Fábricas, empleo y externalidades ambientales'}
};
let distAt=(x,z)=>x<38?(z<-38?'ciudad':'barrio'):(z<-38?'playa':'puerto');
let PM=S.ev==='alza'?1.3:S.ev==='apagon'?1.2:1,BLK=S.ev==='apagon',tm=0,hngCd=0,protCd=0,curDist='barrio',RAIN=0,rainT=0,wxCd=180,flash=0,BLK_EV=null,blkCd=85,COPS=[],evadeT=0,retCd=45,illCd=0,AMB_EV=null,lawCd=0,spdT=0,camOff=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const H=(k,v)=>{S.hon[k]=clamp((S.hon[k]||0)+v,-100,100)};
const R=n=>typeof LIFE!=='undefined'&&LIFE.playerAffinity?LIFE.playerAffinity(n):(S.rel[n]||0),addR=(n,v)=>{if(typeof LIFE!=='undefined'&&LIFE.adjustRel)LIFE.adjustRel('Jugador',n,{aff:v});else S.rel[n]=clamp((S.rel[n]||0)+v,-100,100);if(S.social){const r=R(n);S.rel[n]=r;if(r<=-20){if(!S.social.enemies.includes(n))S.social.enemies.push(n);S.social.allies=S.social.allies.filter(x=>x!==n);if(S.social.partner===n)S.social.partner=''}else if(r>-10)S.social.enemies=S.social.enemies.filter(x=>x!==n)}};
const relTag=v=>v<=-20?'Enemigo 💀':v<6?'Desconocido':v<20?'Conocido':v<35?'Confianza':v<50?'Pana 🤝':'Muy Cercano ❤️';
const isAlly=n=>!!(S.social&&(S.social.allies.includes(n)||S.social.partner===n));
const isEnemy=n=>!!(S.social&&S.social.enemies.includes(n));
const p=(n,seller)=>Math.round(n*PM*((S.hon.m>12||S.hon.g>15)?.9:1)*(seller&&isAlly(seller)?.85:1)*(S.y<25?1.15:1)*100)/100;
function toast(t,opts){
  const message=formatPCMoneyText(String(t||'').trim());
  if(!message)return;
  const o=opts||{};
  const RANK={critical:4,personal:3,warn:2,normal:1,ambient:0};
  const priority=(o.priority&&RANK[o.priority]!==undefined)?o.priority
    :(o.sev==='critical'||/^(?:🚨|🚔|🔥|🚑|💥|☠️)|emergencia|redada|suspendidos|despidieron|embargo|corrientazo/i.test(message))?'critical'
    :(o.channel==='personal'||/alquiler|desaloj|casera|recibo cero|tu negocio|alarma de/i.test(message))?'personal'
    :(o.sev==='warn'||/^(?:⚡|⚠️|🤒|🤧)|apagón|multa|sin luz|explotó un transformador/i.test(message))?'warn'
    :(o.channel==='ambient')?'ambient':'normal';
  const rank=RANK[priority]??1;
  toast._seq=(toast._seq||0)+1;
  const pushPrioritized=(queue,item,maxLen)=>{
    if(queue.some(q=>(typeof q==='string'?q:q.m)===item.m))return false;
    queue.push(item);
    queue.sort((a,b)=>((b.rank??1)-(a.rank??1))||((a.seq||0)-(b.seq||0)));
    while(queue.length>maxLen)queue.pop();
    return true;
  };
  const alertEl=typeof document!=='undefined'&&document.getElementById?document.getElementById('alertBanner'):null;
  const isCrit=priority==='critical',isPersonal=priority==='personal',isWarn=priority==='warn';
  if(alertEl&&(isCrit||isPersonal||isWarn||o.channel==='alert')){
    toast.alertQueue=toast.alertQueue||[];
    if(alertEl.textContent===message||toast.alertQueue.some(q=>q.m===message))return;
    const sev=isCrit?'critical':'warn';
    if(!alertEl.hidden&&alertEl.textContent){
      pushPrioritized(toast.alertQueue,{m:message,sev,priority,rank,seq:toast._seq},4);
      return;
    }
    alertEl.dataset.sev=sev;
    alertEl.dataset.priority=priority;
    alertEl.textContent=message;
    alertEl.hidden=false;
    if(typeof HUD_MANAGER!=='undefined')HUD_MANAGER.sync();
    clearTimeout(toast.ai);
    toast.ai=setTimeout(()=>{
      alertEl.hidden=true;
      alertEl.textContent='';
      alertEl.dataset.priority='';
      if(typeof HUD_MANAGER!=='undefined')HUD_MANAGER.sync();
      const next=toast.alertQueue.shift();
      if(next)toast(next.m,{channel:'alert',sev:next.sev,priority:next.priority});
    },Math.min(4400,Math.max(2600,message.length*42)));
    return;
  }
  const el=$('tk');
  if(!el)return;
  toast.queue=toast.queue||[];
  if(el.textContent===message||toast.queue.some(q=>(typeof q==='string'?q:q.m)===message))return;
  if(el.textContent){
    pushPrioritized(toast.queue,{m:message,priority,rank,seq:toast._seq},3);
    return;
  }
  el.textContent=message;
  clearTimeout(toast.i);
  toast.i=setTimeout(()=>{
    el.textContent='';
    const next=toast.queue.shift();
    if(next){
      const nextMsg=typeof next==='string'?next:next.m;
      const nextPri=typeof next==='string'?'normal':next.priority;
      toast(nextMsg,{priority:nextPri});
    }
  },Math.min(3200,Math.max(1900,message.length*38)));
}
const NOTIF_CENTER={
  RANK:{critical:4,personal:3,warn:2,normal:1,ambient:0},
  isPhoneDead(){return !!(typeof S!=='undefined'&&S&&S.phone&&Number(S.phone.bat)<=0)},
  notify(t,opts){return toast(t,opts)},
  message(from,text,opts){return msg(from,text,opts)},
  news(t){return news(t)}
};
function news(t,opts){
  const clean=formatPCMoneyText(String(t||'').trim());
  if(!clean)return false;
  const o=opts||{};
  if(o.confirmed===false){
    if(typeof LIFE!=='undefined'&&typeof LIFE.spreadRumor==='function')LIFE.spreadRumor(o.origin||'Vecino',clean,{domain:o.domain||'barrio'});
    else if(typeof ECO!=='undefined'&&typeof ECO.addRumor==='function')ECO.addRumor(clean);
    return false;
  }
  const entry=`Día ${S.d} (${dayN()}): ${clean}`;
  if(S.news[0]===entry)return false;
  S.news.unshift(entry);
  S.news=S.news.slice(0,8);
  if(!Array.isArray(S.confirmedNews))S.confirmedNews=[];
  S.confirmedNews.unshift({d:S.d,dw:dayN(),text:clean,source:o.source||'world_event',eventId:o.eventId||'',confirmed:true});
  S.confirmedNews=S.confirmedNews.slice(0,20);
  return true;
}
function flushMsgPop(){
  const pop=typeof document!=='undefined'&&document.getElementById?document.getElementById('msgPop'):null;
  if(!pop)return;
  if(typeof S!=='undefined'&&S&&S.phone&&Number(S.phone.bat)<=0){pop.hidden=true;pop.dataset.key='';return}
  msg.queue=msg.queue||[];
  const next=msg.queue.shift();
  if(!next){pop.hidden=true;pop.dataset.key='';return}
  pop.dataset.key=next.key;
  pop.textContent='';
  const b=document.createElement('b');b.textContent=`📱 ${next.from}`;
  const sp=document.createElement('span');sp.textContent=next.preview;
  pop.appendChild(b);pop.appendChild(sp);pop.hidden=false;
  clearTimeout(msg.t);
  msg.t=setTimeout(()=>{
    pop.hidden=true;
    pop.dataset.key='';
    if(msg.queue&&msg.queue.length)flushMsgPop();
  },4200);
}
function msg(from,text,opts){
  const clean=formatPCMoneyText(String(text||'').trim());
  if(!clean)return;
  const sender=String(from||'Teléfono');
  const dupRecent=(S.msgs||[]).slice(0,6).some(m=>m&&m.d===S.d&&m.from===sender&&m.text===clean);
  if(!dupRecent){
    S.msgs.unshift({d:S.d,dw:dayN(),from:sender,text:clean,u:1});
    S.msgs=S.msgs.slice(0,12);
    if(!(opts&&opts._fromChat)&&typeof LIFE!=='undefined'&&typeof LIFE.syncIncomingMsg==='function'){
      try{LIFE.syncIncomingMsg(sender,clean)}catch(_){}
    }
  }
  if(typeof S!=='undefined'&&S&&S.phone&&Number(S.phone.bat)<=0)return;
  const pop=typeof document!=='undefined'&&document.getElementById?document.getElementById('msgPop'):null;
  if(pop){
    msg.queue=msg.queue||[];
    const preview=`${clean.slice(0,68)}${clean.length>68?'…':''}`;
    const key=`${sender}|${preview}`;
    if((!pop.hidden&&pop.dataset.key===key)||msg.queue.some(q=>q.key===key))return;
    msg.queue.push({from:sender,preview,key});
    if(msg.queue.length>6)msg.queue.shift();
    if(pop.hidden)flushMsgPop();
    return;
  }
  if(!dupRecent)toast(`📱 ${sender}: ${clean.slice(0,52)}${clean.length>52?'…':''}`,Object.assign({channel:'personal',priority:'personal'},opts||{}));
}
function checkCh(){
  const entry=typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&INITIAL_LIFE_DIRECTOR.getCampaignEntry?INITIAL_LIFE_DIRECTOR.getCampaignEntry():null;
  const distName=typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&S.initialLife?INITIAL_LIFE_DIRECTOR.districtLabel(S.initialLife.district):'la isla';
  const hasOpeningClue=!!(S.camp&&Array.isArray(S.camp.clues)&&S.camp.clues.length>0);
  if(S.ch===1&&(S.shifts>=1||S.gigs>=2||hasOpeningClue||S.hon.g>=10||S.hon.m>=10)&&(S.st.paid||S.st.sawProt||hasOpeningClue||S.d>=4)){
    S.ch=2;
    news(`Tu nombre ya empieza a sonar en ${distName}.`);
    if(entry)msg(entry.ch2MsgFrom,entry.ch2Msg);
    else msg('Sofía, periodista','Ya empiezas a notar cómo el Consorcio mueve los hilos de servicios, contratos y precios en la isla. Mantén los ojos abiertos.');
  }
  if(S.ch===2&&(S.shifts>=3||S.gigs>=5||S.hon.g>=15||S.hon.c>=15||S.hon.m>=15||S.hon.k>=15)){
    S.ch=3;
    news('En toda la isla ya comentan tu nombre.');
    msg('Sofía, periodista',`Tu historial en ${distName} no pasó desapercibido. Pásate por Distrito Central; tengo información sobre el Consorcio Cero que encaja con lo que has visto.`);
  }
}

