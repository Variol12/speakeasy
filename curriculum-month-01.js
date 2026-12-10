/* SpeakEasy Month 01 curriculum pack — 100 new lessons per level.
   Appended as separate units so existing lesson IDs and saved progress remain unchanged. */
(function(){
 const topics={"starter":["Classroom routines","Personal belongings","People at home","Food and drinks","Clothes and colors","Places in town","Daily actions","Time and dates","Weather words","Animals around us","Simple feelings","At the market","Transport basics","Body and health words","Home and rooms","School subjects","Sports and games","Common signs","Simple directions","Weekend activities"],"beginner":["Daily schedules","Shopping conversations","Describing people","Describing places","Food preferences","Travel plans","Past weekend events","Making invitations","Giving directions","Work responsibilities","Household tasks","Health appointments","Phone conversations","Public services","Comparing products","Hobbies and interests","Weather forecasts","School experiences","Plans and arrangements","Solving everyday problems"],"intermediate":["Workplace communication","Customer service","Personal experiences","News and media","Learning strategies","Community issues","Travel disruptions","Health and lifestyle","Technology habits","Education choices","Money decisions","Team collaboration","Giving feedback","Cultural differences","Environmental habits","Explaining processes","Making recommendations","Managing conflict","Career development","Social responsibility"],"upperIntermediate":["Negotiating expectations","Presenting evidence","Managing projects","Evaluating proposals","Professional networking","Interpreting statistics","Handling complaints","Leading discussions","Explaining policy","Risk and uncertainty","Persuasive communication","Cross-cultural teamwork","Strategic planning","Ethical dilemmas","Academic arguments","Media literacy","Public speaking","Change management","Complex instructions","Reflective practice"],"advanced":["Nuanced argumentation","Rhetorical strategies","Evidence evaluation","Institutional communication","Policy analysis","Research methodology","Causal reasoning","Negotiation dynamics","Literary interpretation","Discourse analysis","Strategic leadership","Ethical frameworks","Scientific uncertainty","Global development","Legal reasoning basics","Economic commentary","Public consultation","Crisis communication","Interdisciplinary synthesis","Professional diplomacy"]};
 const skills=[["Core vocabulary","Identify and use precise words for this topic.","Choose the word that best names or describes the topic.","I can discuss {topic} clearly.","I discuss {topic} clear.","I can discussing {topic}."],["Useful expressions","Build natural expressions and collocations for this topic.","Choose the natural expression for a conversation about this topic.","I would like to learn more about {topic}.","I would like learning more about {topic}.","I like more learn {topic}."],["Complete sentences","Turn topic vocabulary into accurate complete sentences.","Choose the grammatically complete sentence about this topic.","People often talk about {topic} at school and at work.","People often talks about {topic} at school and at work.","People talking often {topic} school work."],["Asking questions","Ask clear questions to get useful information about this topic.","Choose the correctly formed question about this topic.","How can we improve {topic}?","How we can improves {topic}?","How can improve we {topic}?"],["Real-life communication","Use the topic in a practical exchange with another person.","Choose the most appropriate response in this situation.","That is a good point. Could you explain it further?","I no understand point you explain.","Good point explain further you."]];
 const levelNames={"starter":"Starter","beginner":"Beginner","intermediate":"Intermediate","upperIntermediate":"Upper-intermediate","advanced":"Advanced"};
 const levelNotes={
 starter:"Sèvi ak mo ak fraz kout. Konsantre sou sans mo yo, lòd mo yo, epi fraz senp.",
 beginner:"Sèvi ak fraz konplè nan sitiyasyon chak jou. Pratike kesyon, repons, ak detay itil.",
 intermediate:"Devlope repons ki pi detaye. Konekte lide yo epi bay rezon ak egzanp.",
 upperIntermediate:"Chwazi langaj ki presi. Òganize agiman, esplike nuans, epi adapte ton ou ak kontèks la.",
 advanced:"Analize sans, prèv, ton, ak konsekans. Defann entèpretasyon ou avèk presizyon ak nuans."
 };
 const unitsByLevel=Object.entries(topics).map(([level,subjects])=>({
  id:level,name:levelNames[level],band:"Month 01",color:"#eaf0ff",
  description:"Month 01: 100 nouvo leson ki òganize an 20 tèm pratik.",
  units:subjects.map((topic,unitIndex)=>({
   title:"Month 01 · "+levelNames[level]+" · "+topic,
   lessons:skills.map(([skill,objective,question,good,bad1,bad2],skillIndex)=>{
    const topicText=topic.toLowerCase();
    const examples=[
     good.replaceAll("{topic}",topicText),
     "Let me give you an example related to "+topicText+".",
     "Could you tell me more about "+topicText+"?"
    ];
    const detail=levelNotes[level];
    const explanation=detail+" Nan leson sa a, ou pral travay sou "+skill.toLowerCase()+" nan domèn "+topicText+". Obsève modèl fraz yo, remake kijan mo yo konekte, epi sèvi ak menm estrikti a pou kreye pwòp egzanp ou. Chwazi mo ki adapte ak sitiyasyon an; pa tradui chak mo dirèkteman soti nan kreyòl.";
    const practice="Ekri twa fraz anglè sou "+topicText+". Sèvi ak estrikti leson an, ajoute yon detay reyèl, epi li fraz yo awotvwa. Apre sa, poze yon kesyon ki ta ka fè yon lòt moun kontinye konvèsasyon an.";
    return [
     skill+" — "+topic,
     objective+" Tèm: "+topic+".",
     explanation,
     examples.join(" · "),
     practice,
     [question.replace("this topic",topicText),[good.replaceAll("{topic}",topicText),bad1.replaceAll("{topic}",topicText),bad2.replaceAll("{topic}",topicText)],0]
    ];
   })
  }))
 }));
 const existing=window.SPEAKEASY_CURRICULUM=window.SPEAKEASY_CURRICULUM||[];
 unitsByLevel.forEach(pack=>{
  const target=existing.find(level=>level.id===pack.id);
  if(target) target.units.push(...pack.units);
 });
})();
