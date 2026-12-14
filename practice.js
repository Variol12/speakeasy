/* SpeakEasy monthly Practice: 120 activities per level, with four activities per day. */
const PRACTICE_BANK = {
 starter: [
  ["Greetings","Everyday English","Choose the best reply: “Good morning!”",["Good morning!","Good night!","Goodbye!"],0,"“Good morning” se yon fason pou salye yon moun nan maten."],
  ["Introducing yourself","Conversation","Complete: “My name ___ Marie.”",["are","is","am"],1,"Nou itilize “is” ak “my name”: My name is Marie."],
  ["Basic vocabulary","Vocabulary","What does “water” mean?",["Pen","Dlo","Manje"],1,"Water vle di dlo."],
  ["Polite requests","Real-life English","Choose the polite request.",["Give me water.","Water now!","Could I have some water, please?"],2,"“Could I have… please?” se yon fason polit pou mande yon bagay."],
  ["Simple sentences","Sentence building","Choose the correct sentence.",["I am a student.","I is a student.","I are a student."],0,"Avèk “I”, nou itilize “am”."],
  ["Numbers and prices","Real-life English","A shirt costs five dollars. How much is it?",["Five dollars","Fifteen dollars","Free"],0,"“Costs five dollars” vle di li koute senk dola."],
  ["Daily actions","Vocabulary","Which word means “manje”?",["Sleep","Eat","Read"],1,"Eat vle di manje."],
  ["Asking questions","Conversation","Complete: “What ___ your name?”",["are","do","is"],2,"Kesyon an se: What is your name?" ],
  ["Places in town","Vocabulary","Where can you buy medicine?",["At a pharmacy","At a school","At a park"],0,"Pharmacy vle di famasi."],
  ["Making plans","Everyday English","Choose a natural invitation.",["You come now.","Would you like to study with me?","Study you me?"],1,"“Would you like to…?” se yon fason natirèl pou envite yon moun."]
 ],
 beginner: [
  ["Daily routine","Vocabulary","Complete: “I ___ breakfast at seven.”",["have","has","having"],0,"Avèk “I”, nou itilize have: I have breakfast."],
  ["At a restaurant","Conversation","The server asks, “What would you like?”",["I would like chicken, please.","I am chicken.","Where chicken?"],0,"“I would like…” se yon fason polit pou pase kòmann."],
  ["Past activities","Grammar","Yesterday, she ___ to the market.",["go","goes","went"],2,"Pou aksyon ki fini nan pase, go vin went."],
  ["Asking directions","Real-life English","What does “turn left” mean?",["Vire adwat","Vire agoch","Ale dwat"],1,"Turn left vle di vire agoch."],
  ["Describing people","Vocabulary","A person who helps others is…",["helpful","expensive","empty"],0,"Helpful vle di yon moun ki renmen ede."],
  ["Building questions","Sentence building","Choose the correct question.",["Where you live?","Where do you live?","Where does you live?"],1,"Pou kesyon ak you nan present simple, itilize do."],
  ["Shopping","Real-life English","You want to know the price. What do you ask?",["How much is this?","How old is this?","How many time?"],0,"How much is this? vle di Konbyen sa koute?"],
  ["Future plans","Grammar","Tomorrow, we ___ visit our friends.",["visited","will","will visit"],2,"Pou pale de lavni, nou ka itilize will + vèb."],
  ["Making suggestions","Conversation","Choose a friendly suggestion.",["Let's take a break.","You break now.","Break taking."],0,"“Let's…” sèvi pou pwopoze yon aktivite ansanm."],
  ["Comparisons","Grammar","An elephant is ___ than a cat.",["big","bigger","biggest"],1,"Pou konpare de bagay, big vin bigger."]
 ],
 intermediate: [
  ["Workplace communication","Real-life English","Choose the most professional reply to a request.",["No, do it yourself.","Certainly. I’ll take care of it.","Whatever."],1,"Repons lan pwofesyonèl paske li montre ou dispoze pran responsabilite."],
  ["Present perfect","Grammar","I ___ here since 2022.",["work","worked","have worked"],2,"Since + yon moman nan tan mache byen ak present perfect."],
  ["Clarifying information","Conversation","You did not understand. What should you say?",["Could you clarify that, please?","Speak better.","I don't care."],0,"Could you clarify that, please? mande yon eksplikasyon avèk respè."],
  ["Word choice","Vocabulary","Choose a synonym for “assist”.",["ignore","help","delay"],1,"Assist vle di help, sa vle di ede."],
  ["Cause and effect","Sentence building","Choose the best connector: “It was raining, ___ we stayed inside.”",["so","although","unless"],0,"So montre konsekans: lapli t ap tonbe, kidonk nou te rete andedan."],
  ["Customer service","Real-life English","A customer reports a problem. What is the best first response?",["That is not my problem.","I’m sorry about that. Let me check.","You are wrong."],1,"Repons lan montre respè epi li pwopoze chèche solisyon."],
  ["Modal verbs","Grammar","You ___ wear a seat belt in a car.",["should","might to","can to"],0,"Should sèvi pou bay konsèy oswa montre sa ki rekòmande."],
  ["Making arrangements","Conversation","Choose the clearest confirmation.",["Thursday at 2 p.m. works for me.","Maybe some day.","I don't know what time."],0,"Fraz la konfime jou ak lè a klèman."],
  ["Precise vocabulary","Vocabulary","If a task is “urgent”, it is…",["not important","needing quick attention","already finished"],1,"Urgent vle di yon bagay ki bezwen atansyon rapid."],
  ["Conditional sentences","Grammar","If I have time, I ___ you.",["will call","called yesterday","calling"],0,"First conditional: If + present, will + verb."]
 ],
 upper: [
  ["Diplomatic disagreement","Conversation","Disagree politely in a meeting.",["That idea is stupid.","I see your point, although I have a different view.","You are completely wrong."],1,"Fraz la rekonèt opinyon lòt moun epi li prezante dezakò avèk respè."],
  ["Advanced connectors","Sentence building","Choose the best connector: “___ the delay, the team met its target.”",["Despite","Because","Unless"],0,"Despite + non montre kontrast."],
  ["Professional writing","Real-life English","Choose the best email opening to a new client.",["Hey buddy!","Dear Ms. James,","Yo!"],1,"Dear Ms. James se yon ouvèti pwofesyonèl."],
  ["Passive voice","Grammar","The report ___ yesterday.",["completed","was completed","has completing"],1,"Pasif nan pase: was/were + past participle."],
  ["Nuanced vocabulary","Vocabulary","“Reliable” is closest in meaning to…",["dependable","temporary","uncertain"],0,"Reliable vle di yon moun oswa yon bagay ou ka konte sou li."],
  ["Summarizing","Reading and response","A summary should include…",["every small detail","the main ideas","personal guesses"],1,"Yon rezime konsantre sou lide prensipal yo."],
  ["Giving feedback","Conversation","Choose constructive feedback.",["This is terrible.","The structure is clear; adding evidence could make it stronger.","You never do anything right."],1,"Feedback konstriktif bay yon pwen pozitif ak yon amelyorasyon presi."],
  ["Reported speech","Grammar","He said that he ___ busy.",["is","was","be"],1,"Lè rapòte pawòl nan pase, is souvan chanje pou was."],
  ["Negotiation","Real-life English","Ask for a reasonable adjustment.",["Would you be open to discussing a revised deadline?","Change it now.","No deadline."],0,"Fraz la mande negosyasyon avèk respè."],
  ["Complex sentences","Sentence building","Choose the grammatically correct sentence.",["Although she was tired, she finished the project.","Although she tired, but finished project.","Despite she was tired, she finished."],0,"Although konekte de lide san nou pa ajoute but nan menm estrikti a."]
 ],
 advanced: [
  ["Strategic communication","Conversation","A colleague challenges your proposal. What is the strongest response?",["Let’s examine the evidence and compare the alternatives.","You clearly did not understand.","There is nothing to discuss."],0,"Repons lan rete pwofesyonèl epi li oryante diskisyon an sou prèv."],
  ["Concession and contrast","Sentence building","Choose the best completion: “Much as I ___ the concern, the evidence suggests otherwise.”",["appreciate","appreciating","am appreciate"],0,"“Much as I appreciate…” se yon estrikti avanse pou rekonèt yon pwen anvan ou fè kontrast."],
  ["Formal register","Vocabulary","Which word is most formal?",["get","obtain","grab"],1,"Obtain pi fòmèl pase get oswa grab."],
  ["Hedging claims","Professional English","Which sentence avoids overstating a conclusion?",["This proves everything.","The findings appear to indicate a possible trend.","There is no doubt whatsoever."],1,"Appear to indicate a possible trend prezante yon konklizyon avèk prekosyon."],
  ["Inversion","Grammar","Choose the correct sentence.",["Rarely I have seen such results.","Rarely have I seen such results.","Rarely seen I have such results."],1,"Apre Rarely nan kòmansman fraz, nou itilize envèsyon: have I seen."],
  ["Evaluating arguments","Critical thinking","A strong argument should rely mainly on…",["verifiable evidence and clear reasoning","personal attacks","unsupported assumptions"],0,"Bon agiman bezwen prèv ki ka verifye ak rezònman klè."],
  ["Concise writing","Editing","Choose the clearest revision of “Due to the fact that we were late, we missed the start.”",["Because we were late, we missed the start.","In view of the fact of lateness, we missed start.","We were late due to the fact."],0,"Because fè fraz la pi kout epi pi klè."],
  ["Idiomatic language","Vocabulary","“To take something into account” means to…",["ignore it","consider it","write it down only"],1,"Ekspresyon an vle di pran yon bagay an konsiderasyon."],
  ["Managing uncertainty","Professional English","Choose the most accurate statement when evidence is incomplete.",["The outcome is guaranteed.","The available evidence is insufficient to reach a firm conclusion.","This can never happen."],1,"Fraz la rekonèt limit prèv yo san li pa fè yon deklarasyon twò fò."],
  ["Complex conditionals","Grammar","If the team had acted sooner, it ___ the issue.",["would have prevented","will prevent","prevents"],0,"Third conditional: If + past perfect, would have + past participle."]
 ]
};
const PRACTICE_MONTH = '2026-12';
const PRACTICE_DAILY_LIMIT = 4;
const PRACTICE_VARIANTS = [
 'At home','At school','With a friend','At work','While shopping','On a trip','At a restaurant','On the phone','In the community','At the library','With a classmate','During a video call'
];
let practiceActivityIndex = 0;
let practiceFeedback = null;
function practiceDoneIds(){return carryForwardPackArray('practiceCompleted',PRACTICE_MONTH,'-')}
function practiceDailyLog(){return store.get('practiceDailyLog',{})}
function practiceToday(){return typeof seDateKey==='function'?seDateKey():new Date().toISOString().slice(0,10)}
function practiceMonthId(){return typeof programCycleKey==='function'?programCycleKey():PRACTICE_MONTH}
function practiceAnswerKey(value){return String(value??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/^\s*(?:(?:in|at|on|to|from)\s+)?(?:(?:the|a|an)\s+)?/,"").replace(/[^a-z0-9]+/g," ").trim()}
function practiceUniqueOptions(options,correctIndex,pool=[]){
 const out=[],keys=new Set(),fallback=[...pool,"at the library","on Friday","a different person","read a book","ask for help","prepare a meal","travel by bus","a notebook","borrow a book","feel confident","arrive early","a quiet place","write a message","meet a friend","study English"],source=Array.isArray(options)?options:[],correctKey=practiceAnswerKey(source[correctIndex]);let correct=0;
 source.forEach((value,index)=>{let candidate=value,key=practiceAnswerKey(value);if(keys.has(key)||!key){if(index===correctIndex){correct=Math.max(0,out.findIndex(x=>practiceAnswerKey(x)===key));return}candidate=fallback.find(x=>{const k=practiceAnswerKey(x);return k&&!keys.has(k)&&k!==correctKey});key=practiceAnswerKey(candidate)}if(!key||keys.has(key))return;if(index===correctIndex)correct=out.length;out.push(candidate);keys.add(key)});
 return {options:out,correct};
}
function practiceActivities(){
 const seeds=PRACTICE_BANK[selected]||PRACTICE_BANK.starter;
 const activities=[];
 for(let round=0;activities.length<120;round++){
  const setting=PRACTICE_VARIANTS[round%PRACTICE_VARIANTS.length];
  seeds.forEach((seed,index)=>{
   if(activities.length>=120)return;
   const [title,category,question,options,correct,explanation]=seed;
   const safe=practiceUniqueOptions(options,correct,seeds.flatMap(item=>Array.isArray(item[3])?item[3]:[]));
   activities.push([
    title+' · '+setting,
    category,
    round===0?question:'['+setting+'] '+question,
    safe.options,
    safe.correct,
    explanation
   ]);
  });
 }
 return activities;
}
function practiceActivityId(index){return practiceMonthId()+'-'+selected+'-'+index}
function practiceTodayIds(){const log=practiceDailyLog();const row=log[practiceToday()];return Array.isArray(row)?row:[]}
function practiceDailyCount(){return practiceTodayIds().filter(id=>!String(id).startsWith('voice-')&&String(id).includes('-'+selected+'-')).length}
function practiceAtDailyLimit(){return practiceDailyCount()>=PRACTICE_DAILY_LIMIT}
function practiceDailyMessage(){
 return '<div class="notice good practice-daily-limit" style="margin-top:16px"><b>Bravo! 🎉</b><p><strong>English:</strong> You have completed your 4 activities for today! Great job. Come back tomorrow for 4 new activities.</p><p><strong>Kreyòl:</strong> Ou fini 4 aktivite ou yo pou jodi a! Bèl travay. Tounen demen pou 4 nouvo aktivite.</p></div>';
}

/* Speaking plan: 30 days per cycle, four completed speaking activities per day. */
const VOICE_CONTEXTS=['before class','after lunch','this morning','with my family','at school','at home','on the phone','during the weekend','in the evening','with a neighbor','at the market','at work','at the library','on the bus','at the bank','at the airport','at a family gathering','in a meeting','at a job interview','at a community event','at the beach','in a shop','at a hotel','during a video call'];
const VOICE_TEMPLATES={
starter:['I practice English {context}.','I read a short story {context}.','I speak with my friend {context}.','I ask a question {context}.','I listen carefully {context}.','I write new words {context}.','I need some help {context}.','I feel happy {context}.','I want to learn more {context}.','I am ready to begin {context}.'],
beginner:['I usually prepare my breakfast {context}.','My sister walks to the market {context}.','We are planning a short trip {context}.','Could you tell me where the bus stop is {context}?','I finished my homework before dinner {context}.','They are waiting for their teacher {context}.','I would like to order a cup of tea {context}.','The weather is getting warmer {context}.','I am going to visit my cousin {context}.','Please remember to bring your notebook {context}.'],
intermediate:['I would appreciate your help with this task {context}.','The team has already reviewed the latest results {context}.','Could you explain what happened during the meeting {context}?','We need to find a practical solution to this problem {context}.','I have been studying English for several years {context}.','The customer asked us to provide more information {context}.','Although it was difficult, we completed the assignment {context}.','I will send you the updated document as soon as possible {context}.','It is important to communicate clearly with everyone {context}.','If we work together, we can reach our goal {context}.'],
upper:['Although the schedule changed, we completed the project {context}.','I would like to clarify one important point before we continue {context}.','The proposal offers several advantages, but it also presents challenges {context}.','We should consider the long-term consequences of this decision {context}.','Her explanation was persuasive because it included reliable evidence {context}.','Please let me know if you would recommend a different approach {context}.','Despite the unexpected delay, the team remained focused {context}.','The results suggest that our original strategy needs improvement {context}.','I understand your concerns, and I would like to address them {context}.','The information should be reviewed carefully before it is shared {context}.'],
advanced:['Given the available evidence, we should reconsider our initial assumption {context}.','The findings appear to indicate a significant change in consumer behavior {context}.','I would welcome a more detailed explanation of the proposed methodology {context}.','Notwithstanding the difficulties, the organization maintained its commitments {context}.','It is essential that we distinguish verified facts from reasonable interpretations {context}.','The outcome may depend on factors that have not yet been fully assessed {context}.','A comprehensive review would help us identify the underlying causes {context}.','Were additional resources available, we could expand the project considerably {context}.','The recommendation should be evaluated in light of its broader implications {context}.','I appreciate the opportunity to discuss the matter from a different perspective {context}.']
};
let voicePracticeIndex=0,voicePracticeFeedback=null,voicePracticeTranscript='',voicePracticeStatus='',voiceRecognition=null,voiceMediaRecorder=null,voiceMediaStream=null,voiceAudioChunks=[],voicePracticeRecording=false,voicePracticeAudioUrl='';
let voicePracticeRecordingTimer=null;
let voicePracticeDbPromise=null,voicePracticeCurrentItemId='',voicePracticeEvaluation=null,voicePracticeEvaluating=false;
function voicePracticeDb(){
 if(!('indexedDB' in window))return Promise.reject(new Error('IndexedDB is not supported on this device.'));
 if(!voicePracticeDbPromise)voicePracticeDbPromise=new Promise((resolve,reject)=>{
  const request=indexedDB.open('speakeasy-voice-recordings',1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('recordings'))db.createObjectStore('recordings',{keyPath:'id'});};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Could not open local recording storage.'));
 });
 return voicePracticeDbPromise;
}
async function voicePracticeSaveAudio(id,blob){
 const db=await voicePracticeDb();return new Promise((resolve,reject)=>{const tx=db.transaction('recordings','readwrite');tx.objectStore('recordings').put({id,blob,updatedAt:new Date().toISOString(),type:blob.type||'audio/webm'});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('Could not save this recording.'));});
}
async function voicePracticeGetAudio(id){
 const db=await voicePracticeDb();return new Promise((resolve,reject)=>{const tx=db.transaction('recordings','readonly'),req=tx.objectStore('recordings').get(id);req.onsuccess=()=>resolve(req.result?.blob||null);req.onerror=()=>reject(req.error||new Error('Could not load this recording.'));});
}
async function voicePracticeLoadAudio(id){
 voicePracticeCurrentItemId=id;voicePracticeEvaluation=(store.get('voicePracticeEvaluations',{})||{})[id]||null;
 if(voicePracticeAudioUrl){URL.revokeObjectURL(voicePracticeAudioUrl);voicePracticeAudioUrl='';}
 try{const blob=await voicePracticeGetAudio(id);if(blob&&voicePracticeCurrentItemId===id){voicePracticeAudioUrl=URL.createObjectURL(blob);voicePracticeStatus='Anrejistreman kesyon sa a te sove. Ou ka koute l ankò oswa evalye l.';render();}}
 catch(error){console.warn('SpeakEasy recording restore failed:',error);if(voicePracticeCurrentItemId===id){voicePracticeStatus='Nou pa t kapab relouvri ansyen anrejistreman an sou aparèy sa a.';render();}}
}
function voicePracticeSaveEvaluation(id,result){const all=store.get('voicePracticeEvaluations',{})||{};all[id]=result;store.set('voicePracticeEvaluations',all);voicePracticeEvaluation=result;}

const VOICE_DAILY_LIMIT=4,VOICE_CYCLE_SIZE=120;
function voicePracticeCycleMap(){const v=store.get('voicePracticeCycles',{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}
function voicePracticeCycle(){const map=voicePracticeCycleMap();let cycle=Math.max(1,Number(map[selected]?.cycle)||1);const finishedOn=map[selected]?.finishedOn||'';if(finishedOn&&practiceToday()>finishedOn){cycle++;map[selected]={cycle,finishedOn:'',dayCompletedOn:''};store.set('voicePracticeCycles',map)}return cycle}
function voicePracticeItems(){const templates=VOICE_TEMPLATES[selected]||VOICE_TEMPLATES.starter,cycle=voicePracticeCycle(),items=[];for(let i=0;i<VOICE_CYCLE_SIZE;i++){const ti=(i+cycle-1)%templates.length,ci=((cycle-1)%2)*12+(Math.floor(i/templates.length)%12),t=templates[ti],c=VOICE_CONTEXTS[ci];items.push({phrase:t.replace('{context}',c),id:voicePracticeId(i),number:i})}return items}
function voicePracticeId(i){return 'voice-'+selected+'-cycle'+voicePracticeCycle()+'-'+i}
function voicePracticeDone(){const all=store.get('voicePracticeCompleted',[]);if(!Array.isArray(all))return [];let changed=false;const migrated=all.map(id=>{if(typeof id!=='string')return id;const m=id.match(/^voice-\d{4}-\d{2}-([a-z]+)-(\d+)$/);if(!m)return id;changed=true;return 'voice-'+m[1]+'-cycle1-'+m[2]});const unique=[...new Set(migrated)];if(changed)store.set('voicePracticeCompleted',unique);return unique}
function voicePracticeNextIndex(){const done=voicePracticeDone(),items=voicePracticeItems();return items.findIndex(x=>!done.includes(x.id))}
function voicePracticeRecord(item){
 if(!item||voicePracticeAtDailyLimit())return false;
 const done=voicePracticeDone();if(done.includes(item.id))return false;
 done.push(item.id);store.set('voicePracticeCompleted',done);
 const log=practiceDailyLog(),day=practiceToday(),ids=Array.isArray(log[day])?log[day]:[];
 if(!ids.includes(item.id))ids.push(item.id);log[day]=ids;store.set('practiceDailyLog',log);
 const cycleDone=done.filter(id=>String(id).startsWith('voice-'+selected+'-cycle'+voicePracticeCycle()+'-')).length,map=voicePracticeCycleMap(),cycleRow=map[selected]||{cycle:voicePracticeCycle(),finishedOn:'',dayCompletedOn:''};
 if(cycleDone%VOICE_DAILY_LIMIT===0)cycleRow.dayCompletedOn=practiceToday();
 if(cycleDone>=VOICE_CYCLE_SIZE)cycleRow.finishedOn=practiceToday();
 map[selected]=cycleRow;store.set('voicePracticeCycles',map);
 logLearningEvent('practice','Voice: '+item.phrase);return true;
}
function voicePracticeDailyCount(){const done=voicePracticeDone().filter(id=>String(id).startsWith('voice-'+selected+'-cycle'+voicePracticeCycle()+'-')).length,remainder=done%VOICE_DAILY_LIMIT;if(remainder)return remainder;const row=practiceDailyLog()[practiceToday()],legacyCount=Array.isArray(row)?row.filter(id=>String(id).startsWith('voice-'+selected+'-cycle')).length:0;return (done>0&&voicePracticeCycleMap()[selected]?.dayCompletedOn===practiceToday())||legacyCount>=VOICE_DAILY_LIMIT?VOICE_DAILY_LIMIT:0}
function voicePracticeAtDailyLimit(){return voicePracticeDailyCount()>=VOICE_DAILY_LIMIT}
function voicePracticeDay(){const done=voicePracticeDone().filter(id=>String(id).startsWith('voice-'+selected+'-cycle'+voicePracticeCycle()+'-')).length,completedToday=done>0&&done%VOICE_DAILY_LIMIT===0&&voicePracticeCycleMap()[selected]?.dayCompletedOn===practiceToday();return Math.min(30,Math.max(1,Math.floor(done/VOICE_DAILY_LIMIT)+(completedToday?0:1)))}
function voicePracticeOpen(index){
 const next=voicePracticeNextIndex(),items=voicePracticeItems();
 if(index<0||index>=items.length)return;
 if(next>=0&&index>next){toast('Fini aktivite anvan an anvan ou kontinye.');return}
 if(index===next&&voicePracticeAtDailyLimit()&&!voicePracticeDone().includes(items[index].id)){showPage('practiceHub');toast('Ou fini 4 aktivite pale pou jodi a. Kontinye demen.');return}
 voicePracticeIndex=index;voicePracticeFeedback=null;voicePracticeTranscript='';voicePracticeStatus='';voicePracticeEvaluation=null;
 showPage('voicePractice');voicePracticeLoadAudio(items[index].id);window.scrollTo({top:0,behavior:'instant'});
}

function voicePracticeSpeak(){
  const phrase=voicePracticeItems()[voicePracticeIndex]?.phrase;
  if(!phrase)return;
  const synth=window.speechSynthesis;
  if(!synth||typeof window.SpeechSynthesisUtterance!=='function'){
   voicePracticeStatus='Audio playback is not available in this browser. Please try Safari or Chrome with sound enabled.';
   render();return;
  }
  try{
   if(synth.speaking||synth.pending)synth.cancel();
   const utterance=new SpeechSynthesisUtterance(phrase);
   utterance.lang='en-US';
   utterance.rate=selected==='starter'?.82:selected==='beginner'?.88:.94;
   utterance.pitch=1;
   const voices=synth.getVoices?synth.getVoices():[];
   const englishVoice=voices.find(v=>/^en(-|_)?US$/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));
   if(englishVoice)utterance.voice=englishVoice;
   utterance.onstart=()=>{voicePracticeStatus='Playing the English example…';render()};
   utterance.onend=()=>{voicePracticeStatus='Example finished. Tap the microphone and repeat the phrase.';render()};
   utterance.onerror=()=>{voicePracticeStatus='The English audio could not play. Check your device sound and try again.';render()};
   voicePracticeStatus='Starting audio…';
   synth.resume();synth.speak(utterance);
  }catch(error){voicePracticeStatus='English audio could not start. Check your device sound and try again.';render()}
}
function voicePracticeNormalize(v){return String(v||'').toLowerCase().replace(/[^a-z0-9\s']/g,' ').replace(/\s+/g,' ').trim()}
function voicePracticeDistance(a,b){const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old}}return row[b.length]}
function voicePracticeSimilarity(target,spoken){const a=voicePracticeNormalize(target).split(' ').filter(Boolean),b=voicePracticeNormalize(spoken).split(' ').filter(Boolean);if(!a.length||!b.length)return 0;return Math.max(0,1-voicePracticeDistance(a,b)/Math.max(a.length,b.length))}
async function voicePracticeStart(){
 if(voicePracticeAtDailyLimit()){voicePracticeStatus='You have completed your 4 speaking activities for today. Come back tomorrow.';render();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){voicePracticeStatus='Audio recording is not supported by this browser. Open SpeakEasy in Safari and allow microphone access.';render();return}
 try{
  voiceAudioChunks=[];
  voiceMediaStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const mimeTypes=['audio/webm;codecs=opus','audio/webm','audio/mp4'];
  const mimeType=mimeTypes.find(type=>MediaRecorder.isTypeSupported?.(type))||'';
  voiceMediaRecorder=new MediaRecorder(voiceMediaStream,mimeType?{mimeType}:undefined);
  voiceMediaRecorder.ondataavailable=event=>{if(event.data&&event.data.size)voiceAudioChunks.push(event.data)};
  voiceMediaRecorder.onerror=()=>{voicePracticeRecording=false;voicePracticeStatus='Recording failed. Please check microphone permission and try again.';voicePracticeStopTracks();render()};
  voiceMediaRecorder.onstop=voicePracticeProcessRecording;
  voicePracticeRecording=true;voicePracticeFeedback=null;voicePracticeTranscript='';voicePracticeStatus='Recording… Tap Stop recording when you finish.';render();
  voiceMediaRecorder.start(250);
  clearTimeout(voicePracticeRecordingTimer);voicePracticeRecordingTimer=setTimeout(()=>{voicePracticeStatus='Limit 45 segonn nan anrejistreman an rive. N ap sove vwa ou.';voicePracticeStop()},45000);
 }catch(error){
  voicePracticeRecording=false;voicePracticeStopTracks();
  voicePracticeStatus=error?.name==='NotAllowedError'?'Microphone access was blocked. Allow microphone access in your browser or iPhone settings.':'SpeakEasy could not access the microphone. Check your connection and microphone permission.';
  render();
 }
}
function voicePracticeStopTracks(){clearTimeout(voicePracticeRecordingTimer);voicePracticeRecordingTimer=null;if(voiceMediaStream){voiceMediaStream.getTracks().forEach(track=>track.stop());voiceMediaStream=null}}
function voicePracticeStop(){if(voiceMediaRecorder&&voiceMediaRecorder.state!=='inactive'){voicePracticeStatus='Processing your recording…';voicePracticeRecording=false;voiceMediaRecorder.stop();voicePracticeStopTracks();render()}}
async function voicePracticeProcessRecording(){
 voicePracticeRecording=false;voicePracticeStopTracks();
 const type=voiceAudioChunks[0]?.type||'audio/webm';
 const blob=new Blob(voiceAudioChunks,{type});voiceAudioChunks=[];
 if(blob.size<1200){voicePracticeStatus='Anrejistreman an twò kout oswa pa gen vwa ladan. Tanpri anrejistre ankò.';render();return}
 if(blob.size>18000000){voicePracticeStatus='Anrejistreman an depase 18 MB. Tanpri fè yon anrejistreman ki pi kout.';render();return}
 const item=voicePracticeItems()[voicePracticeIndex];if(!item)return;
 try{
  await voicePracticeSaveAudio(item.id,blob);
  if(voicePracticeAudioUrl)URL.revokeObjectURL(voicePracticeAudioUrl);
  voicePracticeAudioUrl=URL.createObjectURL(blob);voicePracticeCurrentItemId=item.id;
  voicePracticeEvaluation=null;
  voicePracticeStatus='Vwa ou sove pou kesyon sa a. Ou ka koute l, evalye l, epi retounen pita.';
 }catch(error){
  voicePracticeStatus='Anrejistreman an pare, men aparèy la pa t kapab sove li. Eseye ankò.';
  if(voicePracticeAudioUrl)URL.revokeObjectURL(voicePracticeAudioUrl);
  voicePracticeAudioUrl=URL.createObjectURL(blob);
 }
 render();
}
async function voicePracticeEvaluate(){
 const item=voicePracticeItems()[voicePracticeIndex];if(!item||voicePracticeEvaluating)return;
 if(voicePracticeEvaluation){voicePracticeStatus='Kesyon sa a deja gen evalyasyon li. Gade rezilta yo anba a.';render();return}
 let blob=null;try{blob=await voicePracticeGetAudio(item.id)}catch(e){}
 if(!blob){voicePracticeStatus='Anrejistre repons ou anvan ou mande evalyasyon.';render();return}
 if(blob.size>18000000){voicePracticeStatus='Dosye odyo a depase 18 MB. Tanpri fè yon anrejistreman ki pi kout.';render();return}
 voicePracticeEvaluating=true;voicePracticeStatus='AI ap koute anrejistreman ou epi prepare evalyasyon an…';render();
 try{
  const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  const audioBase64=btoa(binary);
  const response=await fetch('/api/voice-evaluation',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({audioBase64,mimeType:blob.type||'audio/webm',expected:item.phrase,level:selected,itemId:item.id})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'Evalyasyon AI a pa disponib kounye a.');
  voicePracticeTranscript=data.transcript||'';voicePracticeSaveEvaluation(item.id,data.evaluation);
  voicePracticeStatus='Evalyasyon fini. Gade nòt ak konsèy AI a anba anrejistreman an.';
 }catch(error){voicePracticeStatus=error.message||'Nou pa t kapab evalye anrejistreman an. Eseye ankò.'}
 finally{voicePracticeEvaluating=false;render()}
}

function voicePracticeMarkDone(){
 if(voicePracticeAtDailyLimit()){voicePracticeStatus='You have completed your 4 speaking activities for today. Come back tomorrow.';render();return}
 const item=voicePracticeItems()[voicePracticeIndex];if(!item)return;
 if(voicePracticeDone().includes(item.id)){voicePracticeFeedback={ok:true,message:'You have already completed this speaking activity.'};render();return}
 if(!voicePracticeEvaluation){voicePracticeStatus='Fè evalyasyon AI a sou anrejistreman ou anvan ou fini aktivite sa a.';render();return}
 if(voicePracticeRecord(item)){voicePracticeTranscript='';voicePracticeStatus='';voicePracticeFeedback={ok:true,message:'AI evaluation saved. Speaking activity completed.'};render()}
}
function voicePracticeNext(){if(voicePracticeAtDailyLimit()){showPage('practiceHub');return}const next=voicePracticeNextIndex();if(next<0){showPage('practiceHub');return}voicePracticeOpen(next)}
function voicePracticePage(){
 const items=voicePracticeItems(),done=voicePracticeDone(),next=voicePracticeNextIndex(),cycle=voicePracticeCycle(),completed=done.filter(id=>String(id).startsWith('voice-'+selected+'-cycle'+cycle+'-')).length,limited=voicePracticeAtDailyLimit(),day=voicePracticeDay();
 if(next>=0&&voicePracticeIndex!==next&&!done.includes(items[voicePracticeIndex]?.id))voicePracticeIndex=next;
 const current=items[Math.min(voicePracticeIndex,VOICE_CYCLE_SIZE-1)],currentDone=done.includes(current.id),hasAudio=!!voicePracticeAudioUrl,ev=voicePracticeEvaluation;
 const scoreCard=(label,key)=>'<div class="voicePractice-score" style="display:flex;justify-content:space-between;gap:10px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--paper)"><span>'+label+'</span><b>'+Math.max(0,Math.min(100,Number(ev?.scores?.[key])||0))+'/100</b></div>';
 return '<div class="voicePractice-screen">'+pageHead('PRATIK PALE','Pratik pale anglè','Koute modèl la, anrejistre repons ou, epi resevwa konsèy pou amelyore anglè ou.')+
 '<section class="panel voicePractice-panel"><div class="voicePractice-meta"><b>'+seEscape((CUR.find(x=>x.id===selected)||CUR[0]).name)+'</b><span>Jou '+day+' sou 30 · Sik '+cycle+'</span></div><div class="progressline"><i style="width:'+(completed/VOICE_CYCLE_SIZE*100)+'%"></i></div><div class="voicePractice-daily"><b>Jodi a: '+voicePracticeDailyCount()+'/4 aktivite pale</b><span>'+(limited?'Ou rive nan limit jodi a.':'Fini kat aktivite pale pou objektif jodi a.')+'</span></div>'+
 (limited?'<div class="notice good"><b>Bon travay!</b><p>Ou fini kat aktivite pale pou jodi a. Kontinye demen.</p></div>':'')+
 '<div class="voicePractice-card"><div class="eyebrow">JOU '+day+' · KESYON '+(voicePracticeIndex+1)+' SOU '+VOICE_CYCLE_SIZE+'</div><h2>Listen and speak</h2><p class="voicePractice-instruction">Koute fraz anglè a, epi repete li ak pwòp vwa ou.</p><div class="voicePractice-phrase">'+seEscape(current.phrase)+'</div>'+
 '<div class="voicePractice-actions"><button class="btn" type="button" onclick="voicePracticeSpeak()">▶ Koute modèl anglè a</button><button class="btn secondary" type="button" onclick="voicePracticeStart()" '+(limited||voicePracticeRecording?'disabled':'')+'>🎙️ Anrejistre vwa mwen</button><button class="btn secondary" type="button" onclick="voicePracticeStop()" '+(voicePracticeRecording?'':'hidden')+'>Sispann anrejistre</button></div>'+
 (voicePracticeStatus?'<p class="voicePractice-status" role="status">'+seEscape(voicePracticeStatus)+'</p>':'')+
 (hasAudio?'<div class="voicePractice-recording"><b>Anrejistreman kesyon sa a</b><audio controls playsinline src="'+voicePracticeAudioUrl+'" style="width:100%;margin-top:8px"></audio><button class="btn" type="button" onclick="voicePracticeEvaluate()" '+(voicePracticeEvaluating?'disabled':'')+' style="margin-top:12px">'+(voicePracticeEvaluating?'AI ap evalye…':'Evalye vwa mwen ak AI')+'</button></div>':'')+
 (voicePracticeTranscript?'<div class="voicePractice-transcript"><b>Sa AI a tande:</b><p>'+seEscape(voicePracticeTranscript)+'</p></div>':'')+
 (ev?'<section class="voicePractice-ai-result" style="margin-top:18px;padding:18px;border:1px solid var(--line);border-radius:18px;background:var(--paper)"><div class="eyebrow">REZILTA EVALYASYON AI</div><div class="voicePractice-overall" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:18px;margin:10px 0;border-radius:14px;background:var(--soft)"><b>'+Math.max(0,Math.min(100,Number(ev.overallScore)||0))+'/100</b><span>Nòt jeneral</span></div><div class="voicePractice-scores" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px">'+scoreCard('Pwononsyasyon','pronunciation')+scoreCard('Fasilite nan pale','fluency')+scoreCard('Klète vwa','clarity')+scoreCard('Gramè','grammar')+scoreCard('Vokabilè','vocabulary')+'</div><div class="voicePractice-feedback" style="margin-top:14px;padding:14px;border-radius:14px;background:var(--soft)"><h3>Sa ou fè byen</h3><p>'+seEscape(ev.strengths||'Kontinye pratike.')+'</p><h3>Sa pou amelyore</h3><p>'+seEscape(ev.improvements||'Kontinye travay sou fraz yo.')+'</p><h3>Konsèy pwofesè AI a</h3><p>'+seEscape(ev.recommendation||'Koute modèl la epi repete fraz la.')+'</p><small>'+seEscape(ev.scoringNote||'Nòt yo se estimasyon aprantisaj ki baze sou analiz odyo ak transkripsyon.')+'</small></div></section>':'')+
 (currentDone?'<div class="notice good">✓ Ou te fini aktivite sa a deja. Anrejistreman ak evalyasyon ou rete disponib.</div>':'<button class="btn" type="button" onclick="voicePracticeMarkDone()" '+(!hasAudio?'disabled':'')+'>✓ Make kòm fini</button>')+
 '<div class="voicePractice-nav" style="display:flex;gap:10px;justify-content:space-between;margin-top:18px"><button class="btn secondary" type="button" onclick="voicePracticeOpen('+Math.max(0,voicePracticeIndex-1)+')" '+(voicePracticeIndex===0||!done.includes(items[voicePracticeIndex-1]?.id)?'disabled':'')+'>← Kesyon anvan an</button><button class="btn" type="button" onclick="voicePracticeNext()" '+(!currentDone||next<0?'disabled':'')+'>Pwochen kesyon →</button></div>'+
 '<div class="voicePractice-history"><b>Anrejistreman kesyon ki fini</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'+items.slice(0,Math.min(next<0?VOICE_CYCLE_SIZE:next+1,VOICE_CYCLE_SIZE)).filter(x=>done.includes(x.id)).map(x=>'<button class="btn secondary" type="button" onclick="voicePracticeOpen('+x.number+')" style="padding:8px 11px;font-size:12px">Kesyon '+(x.number+1)+' ✓</button>').join('')+'</div></div>'+
 '<p class="voicePractice-note">Anrejistreman yo sove sou aparèy sa a pou chak kesyon apa. Lè ou retounen sou yon kesyon, ou ka koute ansyen vwa ou. Ou ka ranplase l ak yon nouvo anrejistreman.</p></div>'+
 '<div class="voicePractice-footer"><button class="btn secondary" type="button" onclick="showPage(\'practiceHub\')">← Retounen nan pratik</button></div></section></div>';
}

function practiceHubPage(){
 const list=practiceActivities(),done=practiceDoneIds(),today=practiceDailyCount();
 const next=list.findIndex((x,i)=>!done.includes(practiceActivityId(i)));
 const level=(CUR.find(x=>x.id===selected)||CUR[0]).name;
 const visible=Math.max(1,next<0?list.length:next+1);
 const reachedDaily=today>=PRACTICE_DAILY_LIMIT;
 return '<div class="practiceHub-screen"><div class="greeting" style="align-items:flex-start"><div><div class="eyebrow">PRATIK ANGLE</div><h1 class="sectiontitle">Sant pratik mwen</h1><p class="subtext">Fè jiska 4 aktivite chak jou. Pase chak egzèsis pou debloke pwochen an.</p></div><div style="display:flex;align-items:center;justify-content:center;flex:0 0 48px;background:transparent;padding:0;border:0;box-shadow:none"><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><path d="M8 8h13a5 5 0 0 1 5 5v27H13a5 5 0 0 1-5-5Z" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><path d="M40 8H27a5 5 0 0 0-5 5v27h13a5 5 0 0 0 5-5Z" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/><path d="M15 17h6m-6 6h6m7-6h6m-6 6h6" stroke="#0ea5e9" stroke-width="2.5" stroke-linecap="round"/></svg></div></div>'+
 '<section class="panel" style="max-width:920px"><div class="progressmeta"><span>Nivo: '+seEscape(level)+'</span><b>'+list.filter((x,i)=>done.includes(practiceActivityId(i))).length+'/120 aktivite fini</b></div><div class="progressline"><i style="width:'+Math.round(list.filter((x,i)=>done.includes(practiceActivityId(i))).length/120*100)+'%"></i></div><div class="practice-daily-progress"><b>Aktivite jodi a: '+today+'/4</b><span>'+(reachedDaily?'Limit jodi a rive.':'Ou ka fè '+(4-today)+' lòt aktivite jodi a.')+'</span></div>'+
 (reachedDaily?practiceDailyMessage():'')+
 '<div class="voicePractice-entry"><div><b><svg class="mic-icon" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" style="vertical-align:middle;margin-right:7px;flex-shrink:0"><rect x="8" y="3" width="8" height="13" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" fill="none" stroke="#16a34a" stroke-width="1.8" stroke-linecap="round"/></svg>Pratik pale anglè</b><small>4 aktivite pale chak jou · 30 jou nan chak sik.</small><small>Jou '+voicePracticeDay()+' sou 30 · '+voicePracticeDailyCount()+'/4 fini jodi a.</small></div><button class="btn" onclick="voicePracticeOpen(voicePracticeNextIndex())">Kòmanse pale →</button></div>'+
 '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:18px">'+list.slice(0,visible).map((a,i)=>{const ok=done.includes(practiceActivityId(i)),isNext=i===next,canOpen=ok||(isNext&&!reachedDaily);return '<button class="activity practice-activity-card '+(ok?'is-complete':isNext?'is-next':'is-locked')+'" style="text-align:left;border:1px solid var(--line);border-radius:14px;padding:15px;cursor:'+(canOpen?'pointer':'not-allowed')+'" '+(canOpen?'onclick="openPracticeActivity('+i+')"':'disabled')+'><div class="acticon">'+(ok?'✓':isNext?'▶':'🔒')+'</div><div style="flex:1"><b>'+seEscape(a[0])+'</b><small>'+seEscape(a[1])+' · '+(ok?'Fini':isNext?(reachedDaily?'Tounen demen':'Aktivite aktyèl'):'Fè aktivite anvan an')+'</small></div></button>'}).join('')+'</div>'+(next<0?'<div class="notice good" style="margin-top:16px">Bravo! Ou fini tout 120 aktivite nan sik aprantisaj sa a pou nivo sa a.</div>':'')+'</section></div>';
}
function openPracticeActivity(index){
 const list=practiceActivities(),done=practiceDoneIds(),next=list.findIndex((x,i)=>!done.includes(practiceActivityId(i)));
 if(index>next){toast('Pase aktivite anvan an pou debloke sa a.');return}
 if(index===next&&practiceAtDailyLimit()){showPage('practiceHub');toast('You have reached today’s 4-activity limit. Come back tomorrow.');return}
 practiceActivityIndex=index;practiceFeedback=null;showPage('practiceActivity');window.scrollTo({top:0,behavior:'instant'});
}
function practiceActivityPage(){
 const a=practiceActivities()[practiceActivityIndex];if(!a)return practiceHubPage();
 const done=practiceDoneIds(),id=practiceActivityId(practiceActivityIndex),passed=done.includes(id);
 return '<div class="practiceActivity-screen">'+pageHead('AKTIVITE '+(practiceActivityIndex+1)+' SOU 120',a[0],a[1]+' · Li kesyon an epi chwazi pi bon repons lan.')+
 '<section class="panel" style="max-width:780px"><div class="eyebrow">KESYON AN ANGLÈ</div><h2 style="line-height:1.5">'+seEscape(a[2])+'</h2><div class="grid" style="gap:10px;margin:20px 0">'+a[3].map((option,i)=>'<label class="activity practice-option" style="display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:12px;padding:14px;cursor:'+(passed?'default':'pointer')+'"><input type="radio" name="practiceAnswer" value="'+i+'" '+(passed?'disabled':'')+'><span>'+seEscape(option)+'</span></label>').join('')+'</div><div id="practiceFeedback">'+(practiceFeedback?'<div class="notice '+(practiceFeedback.ok?'good':'bad')+'"><b>'+(practiceFeedback.ok?'Bon repons!':'Eseye ankò.')+'</b><p>'+seEscape(practiceFeedback.message)+'</p></div>':'')+'</div>'+(passed?'<div class="notice good">✓ Aktivite sa a deja fini.</div>':'<button class="btn" onclick="checkPracticeAnswer()">Verifye repons mwen</button>')+'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><button class="btn secondary" onclick="showPage(\'practiceHub\')">Retounen nan aktivite yo</button>'+(practiceFeedback?.ok?'<button class="btn" onclick="goToNextPractice()">Pwochen aktivite →</button>':'')+'</div></section></div>';
}
function checkPracticeAnswer(){
 const a=practiceActivities()[practiceActivityIndex],chosen=document.querySelector('input[name="practiceAnswer"]:checked');
 if(!chosen){toast('Chwazi yon repons anvan.');return}
 const done=practiceDoneIds(),id=practiceActivityId(practiceActivityIndex);
 if(done.includes(id)){practiceFeedback={ok:true,message:'Ou te deja fini aktivite sa a.'};render();return}
 if(practiceAtDailyLimit()){practiceFeedback={ok:false,message:'You have reached today’s 4-activity limit. Come back tomorrow. Ou rive nan limit 4 aktivite pou jodi a. Tounen demen.'};render();return}
 const ok=Number(chosen.value)===a[4];
 practiceFeedback={ok,message:ok?a[5]:'Bon repons lan se “'+a[3][a[4]]+'”. '+a[5]};
 if(ok){
  done.push(id);store.set('practiceCompleted',done);
  const log=practiceDailyLog(),today=practiceToday(),todayIds=Array.isArray(log[today])?log[today]:[];
  if(!todayIds.includes(id))todayIds.push(id);
  log[today]=todayIds;store.set('practiceDailyLog',log);
  logLearningEvent('practice',a[0]);
 }
 render();
}
function goToNextPractice(){
 if(practiceAtDailyLimit()){showPage('practiceHub');return}
 const list=practiceActivities();if(practiceActivityIndex<list.length-1){openPracticeActivity(practiceActivityIndex+1)}else{showPage('practiceHub')}
}
