import { familyScenes, motherIntro, trioScenes } from './familyBookings.js';
// Booking roles (sis_two, sis_touch etc.) keep their original enum values.
// Only the stage directions, dialogue and personal progress follow the actor.
export const guests = { dot:'Dot', mum:'Mum' };
function castBeat(value, who) {
  if (Array.isArray(value)) {
    const beat = value.map(v => castBeat(v,who));
    if (beat[0] === 'say' && typeof beat[2] === 'string') {
      if (beat[2] === 'YESSSSS, SISTER!!!!') {
        beat[2] = who === 'mum'
          ? (beat[1] === 'mum' ? 'YESSSSS, BABY!!!!' : 'YESSSSS, MOMMY!!!!')
          : 'YESSSSS!!!!';
      }
      const address = who === 'mum' ? (beat[1] === 'mum' ? 'sweetheart' : 'Mom') : '';
      beat[2] = beat[2].replace(/, sis\b/g,address ? ', '+address : '');
    }
    return beat;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k,v]) => [
      ({friend_paz:'friend_'+who,paz_skill:who+'_skill',sis_pact:who+'_pact'})[k] ?? k,
      // 'paz' inside a condition or effect means the second performer.
      v === 'paz' || (Array.isArray(v) && v.every(a => typeof a === 'string')) ? v : castBeat(v,who)
    ]));
  }
  if (value === 'paz') return who;
  if (typeof value !== 'string') return value;
  return value.replace(/Miss Paz|\bPaz\b/g,guests[who])
    .replace(/your sister|her sister/g, m => m.split(' ')[0]+' partner')
    .replace('Two friends, two sisters','Two friends, two performers')
    .replace('We used to do this to our old landlord.', 'That was our cue.');
}
export function rapport(T, who) {
  const score = T.get('friend_'+who) + T.get('love_'+who);
  return score < 0 ? 'strained' : score >= 4 ? 'close' : score >= 1 ? 'friendly' : 'new';
}
export function addGuests(scenes, clients, cast={}) {
  Object.assign(scenes,familyScenes);
  for (const [id,[guest]] of Object.entries(clients))
    Object.assign(scenes,trioScenes(id,guest,scenes['sh_'+id].set));
  for (const [id,c] of Object.entries(cast)) {
    if (c.kind === 'model' && id !== 'paz' && id !== 'mum') guests[id] = c.n;
  }
  for (const [who,label] of Object.entries(guests)) {
    const mum = who === 'mum';
    const kitchen = beats => ({set:'loft',time:'morning',beats:[
      ['put','me','seatA','sit'],['put',who,'seatB','sit_cross'],['cam','wide'],...beats
    ]});
    scenes[who+'_invite'] = kitchen([
      ['say','me','A private booking. Two names on the bill, {guest_quote} Interested?'],
      ...(mum ? [['if',{mum_bookings:'<1'},[ ['say',who,'Me? I’m a little nervous. Stay close until I find my feet?'] ],
        [['say',who,'Give me five minutes and my good heels. I know the way.']]]]
        : [['if',{guest_bond:'new'},[['say',who,'Just the show, as agreed. Then we leave together.']],
           [['if',{guest_bond:'close'},[['say',who,'You know my signals by now. Save a dance for me.']],
             [['say',who,'I trust you. Let’s see how the evening goes.']]]]]]),
      ['choice',[{t:'Book us both.',fx:{sis_go:'yes'}},{t:'Another time.',fx:{sis_go:'no'}}]]
    ]);
    scenes[who+'_debrief'] = kitchen([
      ['if',{sis_late:true},[['narr','In the morning, over coffee.']]],
      ['say',who,mum ? 'Nobody can find out what happened. Especially Paz. Promise?' : 'My share comes to {guest_pay}. And I got the number of the woman who booked the band!'],
      ['say','me',mum ? 'I promise. Not a word to Paz. Did you count your share?' : 'You always find time to make a new contact.'],
      ['say',who,mum ? 'Twice. {guest_pay}. I suppose I should be ashamed. But look at what we earned together. I’m proud of us.' : 'It’s a gift. Call me next time.']
    ]);
    if (mum) {
      const beats = scenes.mum_debrief.beats;
      const secret = beats.splice(-3);
      beats.push(['if',{any:[{family_open:true},{family_mum_only:true}]},[
        ['say','mum','My share is {guest_pay}. It feels good not to have to invent a story for Paz.'],
        ['say','me','I’ll put the kettle on. You tell her about the taxi.']
      ],secret]);
    }
    for (const id of Object.keys(clients)) {
      if (who === id || clients[id][0] === who) continue;
      for (const prefix of ['sh_','sq_','suite_','belly_','sisters_wear_']) {
        const key = prefix+id;
        if (!scenes[key]) continue;
        // Saved replays can resolve any booking without building thousands of unused scenes.
        const target = who+'_'+key;
        Object.defineProperty(scenes,target,{configurable:true,get() {
        const scene = castBeat(scenes[key],who);
        if (mum && prefix === 'sisters_wear_') scene.beats.splice(4,0,...motherIntro(id));
        if (mum && prefix === 'sq_') scene.beats.splice(6,0,
          ['if',{mum_bookings:'>=2'},[['say','mum','So, who gets the pleasure of my daughter’s company tonight? And who gets mine?']],
            [['if',{mum_bookings:'>=1'},[['say','mum','You can ask me directly this time. I don’t bite. Usually.']],
              [['say','mum','I’m rather shy about this. Give me a moment.']]]]]);
        if (!mum && prefix === 'sq_') scene.beats.splice(6,0,
          ['if',{guest_bond:'close'},[['say',who,'Our usual signal? Two taps and we change partners.'],['say','me','You remembered.']],
          [['say',who,'Let’s take this one step at a time.']]]);
        if (prefix === 'sisters_wear_') {
          // Keep the player's wardrobe offer, without consulting Paz's history.
          const i = scene.beats.findIndex(b => b[0] === 'choice');
          scene.beats.splice(i+1,scene.beats.length,
            ['say',id,'And you, '+label+'?'],
            ['choice',[{t:label+' takes the extra 20%.',fx:{sis_minimal:true}},
                       {t:label+' keeps her outfit.',fx:{sis_minimal:false}}]]);
        }
        Object.defineProperty(scenes,target,{value:scene,configurable:true});
        return scene;
        }});
      }
    }
  }
}
export const toastCost = {whisper:1,rep:-4,vip_invited:true};
export const reaction = 'Irresponsible... But sexy';
export const vipParty = { set:'bar', time:'night', beats:[
  ['put','me','mid','idle'],['put','dot','left','talk'],['put','rosa','right','idle'],['put','ottilie','backR','idle'],['cam','wide'],
  ['narr','Behind the velvet rope, champagne towers line the wall. The invitation said “Nothing”. Even the designer came in stickers.'],
  ['say','dot','See the woman beside the ice sculpture? That’s Rosa. I told her about your show.'],
  ['choice',[
    {t:'Ask Rosa for an introduction.',fx:{friend_rosa:2,whisper:1},beats:[['say','rosa','Give me your number. I have a client looking for a new face.']]},
    {t:'Talk shop with Ottilie.',fx:{friend_ottilie:2,fame:2},beats:[['say','ottilie','You noticed the stitching? Come by the atelier tomorrow.']]}
  ]]
]};
