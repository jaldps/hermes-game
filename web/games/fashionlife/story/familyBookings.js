const say = (actor, text) => ['say', actor, text];
const me = t => say('me',t), mum = t => say('mum',t), paz = t => say('paz',t);
const home = (...beats) => ({set:'loft',time:'evening',beats:[
  ['put','me','mid','idle'],['put','mum','left','idle'],['put','paz','right','idle'],['cam','wide'],['music','soft'], ...beats
]});
const hug = (a,b) => [['do',a,'hug',b],['wait',2],['dance_end']];
function oneSide(other, companion) {
  return home(
    say(other,'I found the booking under both your names. Was it really just a show?'),
    me('No. We stayed the night. I wanted you to hear it from me.'),
    say(companion,'I asked her to keep it quiet. Please don’t blame her.'),
    say(other,other==='mum' ? 'I’m your mum. I worry about the day someone thinks a fee buys the right to decide for you.' :
      'I feel strange even asking. What happens if you want to leave and they expect you to stay?'),
    me('Then we leave. Either of us can call the taxi.'),
    say(other,'I wouldn’t recommend it. But it’s your choice, and I respect it. Come here, both of you.'),
    ...hug(other,'me'), ...hug(other,companion),
    say(other,'Text me when you get home. Even if it’s four in the morning.')
  );
}
export const familyScenes = {
  family_clues: home(
    mum('Two cups in the sink, two pairs of heels by the door. Did somebody come back with you after the show?'),
    paz('I was going to ask you about that taxi at sunrise. Are you seeing one of those clients?'),
    ['if',{family_paz:true},[paz('Actually, forget I asked. We stayed up going over the receipts. I kept her late.')],
      [['if',{family_mum:true},[mum('I was helping her with a hem. You know what I’m like once I start.')],
        [me('I did stay late. I’m not ready to talk about who else was there.')]]]],
    ['think','Mum folded the same tea towel twice. Paz watched her do it.']
  ),
  family_paz_only:oneSide('mum','paz'),
  family_mum_only:oneSide('paz','mum'),
  family_open:home(
    paz('Mum, you said you were sewing. You came home in your good heels.'),
    mum('And the night you were doing receipts, you left your calculator here.'),
    me('We’ve each stayed with clients. I asked both of you to keep the other one from finding out. I’m tired of making up stories.'),
    paz('I kept thinking you’d look at me differently.'),
    mum('Look at me now, then.'),
    ...hug('mum','paz'),
    mum('Before anything else, I’m your mother. I’m proud of both my girls. You never have to earn that.'),
    ...hug('mum','me'),
    mum('You don’t have to stop having fun for my sake. Just look after one another. And please, no more imaginary sewing emergencies.'),
    paz('What if the next time we get a call, all three of us go?'),
    me('Three names on the booking. And everybody gets her own say.'),
    ['narr','Private showings · Invite Mum and Paz together.']
  )
};

// A later booking can change the answer even after a first disclosure.
export function rememberNight(T, who) {
  const fx = {family_late:true};
  if (who === 'paz' || who === 'mum') fx['family_'+who] = true;
  if (!T.flag('family_late')) fx.family_since = String(T.s.day);
  T.apply(fx);
}
export function familyEvent(T) {
  if (T.flag('family_open')) return;
  if (!T.flag('family_late') && T.flag('sis_first_done')) rememberNight(T,'paz');
  if (!T.flag('family_late')) return;
  const elapsed = T.s.day - Number(T.flag('family_since'));
  if (!T.flag('family_clues')) return elapsed >= 1 ? 'family_clues' : null;
  if (elapsed < 3 || T.s.day <= Number(T.flag('family_last'))) return;
  const p = T.flag('family_paz'), m = T.flag('family_mum');
  if (p && m) return 'family_open';
  const key = p ? 'family_paz_only' : m ? 'family_mum_only' : null;
  if (key && !T.flag(key)) return key;
}

export function motherIntro(id) {
  return [
    me('There’s someone I’d like you to meet. This is my mother.'),
    say(id,'Wow. Seriously? Your mother? What a pleasure! I was excited about tonight already. Now I’ve completely lost my place.'),
    ['if',{mum_bookings:'<1'},[mum('Hello… I practised an introduction in the taxi. I think I’ve forgotten it too.'),me('Start with the smile. There you go.')],
      [['if',{mum_bookings:'<3'},[mum('Last time I was the one blushing. I rather like this side of it.')],
        [mum('You can close your mouth now, darling. We haven’t even started the show.')]]]]
  ];
}
export function trioScenes(id,guest,set) {
  const positions = [['put','me','mid','idle'],['put','paz','right','idle'],['put','mum','left','idle'],
    ['put',id,'backR','talk'],['put',guest,'backL','idle'],['cam','wide']];
  return {
    ['family_show_'+id]: {set,time:'night',beats:[...positions,
      me('My mother and my sister, Paz. Tonight we’re a trio.'),
      say(id,'All three of you? What a way to start an evening!'),
      mum('Paz, you take the first turn. I want them to see who taught me.'),
      ['do','paz','flirt'],['wait',1.5],['do','mum','proud'],['wait',1],['do','me','flirt'],['wait',1.5],
      say(guest,'Would you like to stay after the show?'),
      mum('I’d like that. Girls?'),paz('Me too. What do you think?'),
      ['choice',[{t:'Stay together for the night.',fx:{trio_stay:true}},{t:'Just the show tonight.',fx:{trio_stay:false},beats:[mum('Then I’m buying breakfast on the way home.')]}]]
    ]},
    ['family_suite_'+id]: {set:'suite',time:'night',beats:[...positions,
      mum('So, who gets the pleasure of my daughter’s company? And who gets mine?'),
      paz('You’ve got some nerve, Mum. I remember when you could barely say hello.'),
      say(id,'I was hoping for a dance. May I?'),
      ['choice',[{t:'Take the first dance.',beats:[['do','me','slow_dance',id]]},
        {t:'Let Mum open the dance.',beats:[['do','mum','slow_dance',id]]}]],
      ['wait',3],['dance_end'],['do','paz','slow_dance',guest],['wait',3],['dance_end'],
      me('Leave the curtains open. I want to see the city lights.'),
      ['fx','hearts'],['wait',2],['fx','fade']
    ]},
    ['family_breakfast_'+id]:home(
      paz('Three coffees, three receipts. Do we need an alibi?'),
      mum('Not anymore. I thought I might miss that part. I don’t.'),
      me('Good. Pass the toast.')
    )
  };
}
