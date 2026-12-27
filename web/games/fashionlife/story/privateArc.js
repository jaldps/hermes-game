// Private bookings. All choices run through the story interpreter for saved replays.
const say = (who, text) => ['say', who, text];
const me = t => say('me', t), paz = t => say('paz', t);
const iff = (test, yes, no = []) => ['if', test, yes, no];
const pick = (...choices) => ['choice', choices];
const scene = (set, beats) => ({ set, time: 'night', beats });
const kitchen = [['put','me','seatA','sit'], ['put','paz','seatB','sit_cross'], ['cam','wide']];
const confident = { paz_earnings: '>=3500' }, eager = { paz_earnings: '>=9000' };

export const invitation = scene('loft', [...kitchen,
  ['narr','Paz took the phone off the hook. A little late. It was already ringing.'],
  me('{sis_n}. A private show. {sis_fee} each. There might be an invitation to stay as lovers afterwards.'),
  iff({ paz_verdict:'regret' }, [paz('I said never again. I meant it when I said it. I can still hear that door click.')]),
  iff(eager, [paz('I was hoping that was the call. I love the moment the music starts and they forget their drink. When do we go?')],
    [iff(confident, [paz('I paid three months ahead on the rent. I’m through being ashamed of how I earned it.')],
      [paz('If I’m going to do something I might be ashamed of tomorrow, I’d rather do it with my sister beside me.')])]),
  pick(
    { t:'Give her the whole offer and ask her to come.', fx:{sis_go:'yes',friend_paz:1}, beats:[paz('Yes. Let me do the talking when we get there. You always forget to charge for the encore.')] },
    { t:'Remind her what her share could buy.', fx:{sis_go:'yes',paz_charm:1}, beats:[
      iff({paz_need:'>=1'},[paz('That clears the dentist’s bill. I could actually answer the phone again.')],[paz('There’s a shop with a flat above it. I’ve been counting the windows.')]),
      paz('All right. I’m coming. Hand me the red shoes.')] },
    { t:'Make her feel guilty about sending you alone.', fx:{sis_go:'yes',friend_paz:-2,sis_pressure:true}, beats:[
      me('Remember who came to get you at the station at three in the morning?'),
      paz('That train was late, {name}. I didn’t owe you an evening for it.'),
      ['narr','She let the silence stretch until her sister put down the keys.'],
      paz('I’ll come. I want the money. But you knew exactly which memory to pick.')] },
    { t:'Leave it for another evening.', fx:{sis_go:'no'}, beats:[paz('Good. The kettle’s just boiled.')] })
]);

const willing = { any:[confident, {paz_need:'>=2'}, {paz_verdict:'liked'}] };
export function wardrobe(id, set, duo) {
  return scene(set, [
    ['put',id,'right','talk'], ['put','me','mid','hip'], ...(duo ? [['put','paz','left','idle']] : []), ['cam','wide'],
    say(id,'For the private set, would you wear “Nothing”? Just the stickers and band. An extra twenty percent on the show fee for whoever chooses it.'),
    pick({t:'Wear “Nothing” (+20% on my show).',fx:{pv_minimal:true},beats:[me('Give me a minute to change.')]},
      {t:'Keep my outfit.',fx:{pv_minimal:false},beats:[me('I spent an hour on these colours. They stay.')] }),
    ...(duo ? [say(id,'And you, Paz?'), iff(willing,
      [paz('Yes. Put my extra in my envelope. I’m saving up for something.'), ['set',{sis_minimal:true}]],
      [paz('I hadn’t counted on that. I like what I’ve got on.')] ),
      pick({t:'Leave the choice to Paz.',beats:[iff({sis_minimal:true},[paz('Hearts for me.')],[paz('I’ll keep this on.')])]},
        {t:'Suggest trying it together.',beats:[me('I’ll help you with the mirror. We can check the fit before we go out.'),paz('Let me see… Actually, yes. I’ll wear the hearts.')],fx:{sis_minimal:true}},
        {t:'Suggest keeping her outfit.',beats:[paz('The original outfit, then. I’ll save the hearts for another time.')],fx:{sis_minimal:false}})] : []),
  ]);
}

export function closer(client, key, area) {
  const sister = key === 'sis_paz_skin', who = sister ? 'paz' : 'me';
  const reply = t => say(who,t), ask = t => say(client,t);
  const prefix = sister ? 'Paz — ' : 'Me — ';
  const minimal = sister ? 'sis_minimal' : 'pv_minimal';
  const kisses = [ask('May I kiss you and touch you between your legs?'),
    pick({t:prefix+'Yes, while we kiss.', fx:{[key+'_kiss']:true}, beats:[
      ['narr','They kissed. A hand moved between her thighs, just where she guided it.'],
      ask('That little smile just before you kiss me is beautiful.'), reply('Mmm… you caught me. Kiss me again.') ]},
      {t:prefix+'Stop there.',beats:[reply('That’s as far as I want to go.')]})];
  return [
    ask(area === 'bust' ? 'The curve of your breasts is beautiful. Is this the right place?' : 'I love the way your hips turn under my hands. And that lovely curve behind.'),
    reply(sister ? 'Mmm… yes. Slow down a little.' : 'Ah… right there. You’re making me lose the count.'),
    iff({[minimal]:true},[ask('May I touch your skin beside the patches? Half as much again for the contact.')],
      [ask('May I slip my hand under the fabric? I’ll add half to your contact fee.')]),
    pick({t:prefix+'Yes, skin contact (+50%).',fx:{[key]:true},beats:[
      iff({[minimal]:true},[['narr','The patches stayed in place as she guided the hand.']],[['narr','She guided the hand beneath the fabric.']]),
      ask('I love how warm you are. And the way you look at me when I get it right.'),
      reply('Mmm… that’s because you finally stopped watching the clock.'), ...kisses]},
      {t:prefix+'Keep to the first agreement.',fx:{[key]:false},beats:[reply('Just as we started, please.'),ask('Of course.')] }),
    pick({t:prefix+'Ask to return the touch under their clothes.',fx:{[key+'_return']:true},beats:[
      reply('My turn? Under your clothes?'),ask('Yes. Come a little closer.'),
      ['narr','She slipped a hand under the fabric. A quiet moan broke her sentence.'],
      reply('Mmm… I like the way you lean into my hand.'),ask('And I like hearing you say it.') ]},
      {t:prefix+'Finish the dance.',beats:[reply('Let’s leave it there for now.')]})
  ];
}

export function expectingScenes(id,c) {
  const start = [['put',id,'right','talk'],['put','me','mid','idle'],['cam','two',id]];
  return {
    ['belly_'+id]:scene(c.set,[...start,['put','paz','left','idle'],['cam','wide'],
      say(id,'Before the music starts, may I put a hand on your belly?'),
      pick({t:'Guide their hand.',fx:{sis_belly:true},beats:[
        ['do','me','feel',id],say(id,'You have the loveliest smile when you feel a kick.'),
        me('Mmm… there. Did you feel it too?'),paz('I saw it from here!')]},
        {t:'Go straight to the music.',beats:[me('Let’s dance instead.')]})]),
    ['pt_'+id]:scene(c.set,[...start,
      iff({pv:'close'},[say(id,'You took my hand away from your belly at the last note. May I ask for another song?')],[say(id,'May I ask for a closer dance?')]),
      pick({t:'My breasts, over the fabric first.',fx:{pv_touch:'bust',['touch_'+id]:'yes',heat:8},beats:[
        ['do','me','slow_dance',id],...closer(id,'pv_skin','bust')]},
        {t:'My hips only to start.',fx:{pv_touch:'hips',['touch_'+id]:'yes',heat:7},beats:[...closer(id,'pv_skin','hips')]},
        {t:'No more contact.',fx:{pv_touch:'no'},beats:[say(id,'Of course. Shall we sit?')]})]),
    ['pn_'+id]:scene(c.set,[...start,say(id,'Would you like to stay tonight as my lover? The night has its own fee.'),
      pick({t:'Stay the night.',fx:{pv_night:'yes',['night_'+id]:'yes',whisper:1},beats:[me('Yes. I want that too.'),['fx','fade'],['narr','They spent the night as lovers. The morning found two cups cooling by the window.']]},
        {t:'Go home.',fx:{pv_night:'no',['night_'+id]:false},beats:[me('My own bed tonight.')]})])
  };
}

export const debrief = scene('loft',[...kitchen,
  iff({sis_late:true},[['narr','The following morning, just before the first bus.']]),
  ['narr','Paz tipped the coins out of her shoes. One rolled under the fridge. Neither of them moved.'],
  paz('I made {paz_pay}. Now tell me about {sis_n}.'),
  iff({sis_two:['both','me']},[me('As a lover? Tender. I thought the music had stopped. It was just that I’d stopped listening.')],
    [iff({sis_touch:['both','me']},[me('We danced. I liked being asked where I wanted those hands.')],[me('I was ready to come home after the show.')])]),
  iff({paz_did:'night'},[iff({sis_shared:true},[paz('We had the same lover and somehow two different evenings. I liked the long silences best.')],
    [paz('{paz_who} was a surprisingly shy lover. I had to ask for the first kiss. After that we forgot about the taxi.')])]),
  iff({sis_pressure:true},[paz('Next time, leave the station out of it. I remember what you did for me. I also remember how you used it.')]),
  iff(eager,[paz('I used to count the money on the way home. Now I’m counting the days until the next one. I love it.')],
    [iff(confident,[paz('Look how much we’ve put away. I don’t feel embarrassed any more.')])]),
  pick({t:'Ask what she would repeat.',beats:[
      iff({sis_pressure:true,paz_earnings:'<9000'},[paz('None of it. I don’t want another night where I’m trying to prove something to you.'),['set',{paz_verdict:'regret'}]],
        [iff(eager,[paz('The whole evening. I want more.'),['set',{paz_verdict:'liked'}]],
        [iff(willing,[paz('I liked it more than I expected.'),['set',{paz_verdict:'liked'}]],
          [paz('I kept thinking about that door. I don’t want to repeat it.'),['set',{paz_verdict:'regret'}]])])])]},
    {t:'Ask if the money made the difference.',beats:[paz('I could take it or leave it, as long as they pay well.')],fx:{paz_verdict:'money'}}),
  iff({sis_paz_skin_return:true},[paz('I liked being the one to reach out first for a change. I could tell when to slow down.')]),
  iff({sis_me_skin_kiss:true},[me('I thought I’d remember the kiss. What I remember is the pause just before it.')]),
  me('One thing I learned. When they give you a compliment, look them in the eye and wait. The second one’s usually honest.'),
  paz('Try asking for their favourite song. Then let them count you in. You should see what it does to a shy client.'),
  ['set',{sis_tips:true}]
]);

export function advice(id,set) {
  return scene(set,[['put',id,'right','idle'],['put','me','mid','hip'],['cam','two',id],
    ['think','I remembered the conversation over the kitchen table.'],
    pick({t:'Hold their gaze after a compliment.',fx:{charm:1},beats:[say(id,'You look wonderful.'),['wait',1],say(id,'Actually, I’ve been practising that line all afternoon.'),me('There it is. The one I wanted.')]},
      {t:'Let them count in their favourite song.',fx:{fame:1},beats:[me('Pick the music. Give me four beats.'),say(id,'One, two… I haven’t done this in years.'),['do','me','slow_dance',id]]},
      {t:'Do it my own way.',beats:[['do','me','nod']]})]);
}
