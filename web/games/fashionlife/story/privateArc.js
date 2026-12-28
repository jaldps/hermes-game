// Private bookings. All choices run through the story interpreter for saved replays.
const say = (who, text) => ['say', who, text];
const me = t => say('me', t), paz = t => say('paz', t);
const iff = (test, yes, no = []) => ['if', test, yes, no];
const pick = (...choices) => ['choice', choices];
const scene = (set, beats) => ({ set, time: 'night', beats });
const kitchen = [['put','me','seatA','sit'], ['put','paz','seatB','sit_cross'], ['cam','wide']];
// Old saves already have the booking count and earnings. Experience starts
// with recorded reactions only, never inferred from a high balance.
const settled = { sis_n_: '>=3', paz_experience: '>=2', paz_verdict:'!regret' };
const confident = { sis_n_: '>=7', paz_earnings: '>=12000', paz_experience: '>=6', paz_verdict:'!regret' };
const eager = { sis_n_: '>=14', paz_earnings: '>=28000', paz_experience: '>=13', paz_liked:'>=6', paz_verdict:'!regret' };
export function recordEvening(T) {
  const verdict = T.flag('paz_verdict');
  const difficult = T.flag('sis_pressure') || verdict === 'regret';
  const liked = !difficult && verdict === 'liked';
  const delta = difficult ? -2 : liked ? 2 : 1;
  T.apply({paz_experience:Math.max(-T.get('paz_experience'), delta),
    paz_liked:liked ? 1 : 0, paz_regrets:difficult ? 1 : 0});
}

export const invitation = scene('loft', [...kitchen,
  ['narr','Paz took the phone off the hook. A little late. It was already ringing.'],
  me('{sis_n}. A private show. {sis_fee} each. There might be an invitation to stay as lovers afterwards.'),
  iff({ paz_verdict:'regret' }, [paz('I said never again. I meant it when I said it. I can still hear that door click.')]),
  iff(eager, [paz('I was hoping that was the call. I love the moment the music starts and they forget their drink. When do we go?')],
    [iff(confident, [paz('I used to hide the envelopes under my mattress. I took the last one straight to the bank.')],
      [iff(settled,[paz('I still get the shakes in the taxi. Less so once we walk in. Let me set the pace this time.')],
        [iff({sis_n_:'>=1'},[paz('I know the routine now. I’m still working out how I feel about it.')],
          [paz('If I’m going to do something I might be ashamed of tomorrow, I’d rather do it with my sister beside me.')])])])]),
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

const willing = { paz_verdict:'!regret', any:[confident, {paz_need:'>=2'}, {...settled,paz_verdict:'liked'}] };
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
      pick({t:'Stay the night.',fx:{pv_night:'yes',['night_'+id]:'yes',whisper:1},beats:[me('Yes. I want that too.'),['fx','fade']]},
        {t:'Go home.',fx:{pv_night:'no',['night_'+id]:false},beats:[me('My own bed tonight.')]})])
  };
}

function firstMorning(watcher) {
  const other = watcher === 'me' ? paz : me, seated = watcher === 'me' ? me : paz;
  return pick(
    {t: 'Talk about the dance.',beats:[
      seated('About last night, in the chair… I got carried away. I’m sorry.'),
      other('Hey. It’s okay.'),
      pick({t:'Business is business.',fx:{sis_answer:'business'},beats:[other('Business is business. We did the job and we got paid.')]},
           {t:'I enjoyed it too.',fx:{sis_answer:'enjoyed'},beats:[other('Honestly? I enjoyed it too. I’m glad you told me.')]}),
      seated('Can we keep this between us? Even from Mum?'),
      other('Especially from Mum. Our secret.'),['set',{sis_secret:true}]
    ]},
    {t:'Leave the dance in the past.'}
  );
}
export const debrief = scene('loft',[...kitchen,
  iff({sis_late:true},[['narr','The following morning, just before the first bus.']]),
  iff({sis_two:'both',sis_first_done:false},[
    iff({sis_watcher:'paz'},[firstMorning('paz')]),
    iff({sis_watcher:'me'},[firstMorning('me')]),
    ['set',{sis_first_done:true}]
  ]),
  iff({sis_shared:true},[['narr','At sunrise, Paz ordered three coffees and a ridiculous number of rolls.']]),
  ['narr','Paz tipped the coins out of her shoes. One rolled under the fridge. Neither of them moved.'],
  paz('I made {paz_pay}. Now tell me about {sis_n}.'),
  iff({sis_two:['both','me']},[me('As a lover? Tender. I thought the music had stopped. It was just that I’d stopped listening.')],
    [iff({sis_touch:['both','me']},[me('We danced. I liked being asked where I wanted those hands.')],[me('I was ready to come home after the show.')])]),
  iff({paz_did:'night'},[iff({sis_shared:true},[paz('We had the same lover and somehow two different evenings. I liked the long silences best.')],
    [paz('{paz_who} was a surprisingly shy lover. I had to ask for the first kiss. After that we forgot about the taxi.')])]),
  iff({sis_pressure:true},[paz('Next time, leave the station out of it. I remember what you did for me. I also remember how you used it.')]),
  iff({sis_pressure:true},[
    paz('I don’t want to repeat a night where I’m trying to prove something to you.'),
    ['set',{paz_verdict:'regret'}]
  ],[
    iff(eager,[paz('I used to count the money on the way home. Now I’m counting the days until the next one. I love it.')],
      [iff(confident,[paz('I can say what I do without checking who’s listening.')],
        [iff(settled,[paz('Tonight I ordered my own taxi. Last time I had to ask you to do it. Little things.')])])]),
    pick({t:'Ask what she would repeat.',beats:[
      iff({any:[settled,{sis_paz_skin_return:true},{sis_do:'team'},{sis_dance:true}]},
        [paz('I liked deciding what happened next. More than I expected.'),['set',{paz_verdict:'liked'}]],
        [paz('I kept thinking about that door. I need a little time.'),['set',{paz_verdict:'regret'}]])]},
      {t:'Ask if the money made the difference.',beats:[paz('I could take it or leave it, as long as they pay well.')],fx:{paz_verdict:'money'}},
      {t:'Ask what she would change.',beats:[paz('A shorter evening. And breakfast before we start counting anything.'),me('Deal.')],fx:{paz_verdict:'reflect'}})
  ]),
  iff({sis_paz_skin_return:true,sis_pressure:false},[paz('I liked being the one to reach out first for a change. I could tell when to slow down.')]),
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

export const preferences = { holt:'smooth', noor:'natural', basil:'natural', dorian:'smooth', valentina:'smooth', rocco:'natural' };
export function styling(id, set) {
  const preference = preferences[id];
  if (!preference) return;
  const smooth = preference === 'smooth';
  return scene(set, [
    ['put',id,'right','talk'],['put','me','mid','idle'],['put','paz','left','idle'],['cam','wide'],
    say(id,smooth ? 'Would you ask Paz if she’d prefer a smooth bikini line tonight? I’ll add ten percent to her show fee.' :
      'Would you ask Paz if she’d keep her bikini line natural? I’ll add ten percent to her show fee.'),
    pick({t:'Pass on the request and the price.',beats:[
      me('Paz? The extra goes straight to you.'),
      pick({t:'Paz accepts the styling request (+10% for Paz).',fx:{sis_style:preference},beats:[
        paz(smooth ? 'All right. I’ll take a few minutes to shave before I change.' : 'Natural suits me. Give me five minutes with the mirror.'),
        ['fx','fade'],['narr','Paz came back from the dressing room and checked the extra line on the booking.']]},
        {t:'Paz keeps her own style.',beats:[paz('I like things the way they are.'),say(id,'Of course.')]})]},
      {t:'Skip the offer.',beats:[me('Let’s stick to the original booking.')]})
  ]);
}

function changeForNight(who) {
  const key = who === 'me' ? 'pv_minimal' : 'sis_minimal';
  return iff({[key]:false},[
    say(who,'Give me a minute to slip out of this outfit. I’m keeping the stickers and the band.'),
    ['changeForNight',[who]], ['wait',.7]
  ]);
}

function bedside(partner, first, second) {
  const offset = second ? -.8 : -.48;
  return [
    ['bedPose',first,'sit',offset],
    ...(second ? [['bedPose',second,'sit',.8]] : []),
    ['wait',1.4], ['bedPose',partner,'sit',second ? 0 : .48], ['wait',1],
    ['bedPose',partner,'lie',second ? 0 : .48], ['wait',1.5],
    ['bedPose',first,'lie',offset], ['wait',1.1],
    ...(second ? [['bedPose',second,'lie',.8],['wait',1.1]] : []),
    ['fx','hearts'], ['wait',2.5], ['fx','fade']
  ];
}

function timeAlone(who, partner) {
  const her = t => say(who,t), them = t => say(partner,t);
  return [
    ['put',who,'mid','idle'],['put',partner,'right','idle'],['cam','two',partner],
    them('The light by the bed has two settings. Too bright and completely dark.'),
    her(who === 'paz' ? 'Open the curtains. There’s a whole city out there doing the lighting for us.' : 'Then leave the curtains open and turn it off.'),
    changeForNight(who),
    ['do',who,'hold_hands',partner],['wait',1.2],
    them('What would you like to remember about tonight?'),
    pick({t:'A slow dance before bed.',beats:[['do',who,'slow_dance',partner],['wait',2],her('This. You counting under your breath when you thought I couldn’t hear.'),them('It worked better downstairs. I had shoes on.')]},
      {t:'A kiss by the window.',beats:[her('Kiss me?'),them('Yes.'),['do',who,'kiss',partner],['wait',2],['do',who,'fore',partner],her('There. Now I know what I’ll remember.')]}),
    them('Can I hold you a little closer?'),her('Yes. Here, give me your hand.'),
    ['do',who,'guide_close',partner],['wait',1.4],
    her('Your heart is racing. I can feel it from here.'),them('You’re the one who put my hand there.'),
    ['dance_end'],['do',who,'fore',partner],['wait',1],
    her(who === 'paz' ? 'All right. Time for some fun.' : 'Come here. Time to make that dream of yours come true.'),
    ...bedside(partner,who)
  ];
}
export function nightRoom(id, guest) {
  return {...scene('suite',[
    ['music','soft'],
    iff({sis_shared:true},[
      ['put','paz','left','idle'],['put','me','mid','idle'],['put',id,'right','idle'],['cam','wide'],
      ['narr','Upstairs, the music from the ballroom was barely audible. Paz tried the switch twice.'],
      paz('Which of these turns off the chandelier?'),say(id,'The one marked curtains. Don’t ask.'),
      changeForNight('me'),changeForNight('paz'),
      iff({pv_minimal:true,sis_minimal:true},[
        paz('I kept meaning to tell you downstairs. Your shoulders look beautiful in that light.'),
        me('And look at you. Those curves and that smile. You look so sure of yourself tonight.'),
        paz('I had a good teacher. Thank you.')
      ]),
      me('We’re spending the night with you as lovers. Can we leave the business downstairs?'),
      say(id,'Gladly. I’ve already forgotten what time breakfast is.'),
      pick({t:'Ask for one last dance.',beats:[['do','me','slow_dance',id],['wait',2],['dance_end'],paz('My turn. This time I’m leading.'),['do','paz','slow_dance',id],['wait',2]]},
        {t:'Sit by the window and talk.',beats:[me('Tell us something you never tell your guests.'),say(id,'I’m afraid of sleeping alone in a house this big.'),paz('Tonight you won’t have to.')]}),
      me('All right. Let’s get to the part we came for.'),...bedside(id,'me','paz')
    ],[
      iff({sis_two:['me','both']},timeAlone('me',id)),
      iff({sis_two:'both'},[['roomReset'],['put','paz','left','idle'],['put',guest,'right','idle'],['cam','wide'],['narr','Across the hall, a few hours earlier…']]),
      iff({paz_did:'night'},timeAlone('paz',guest))
    ])
  ]), empty:true};
}

export function morningAfter(c) {
  return {set:'loft', time:'morning', beats:[
    ['put','me','seatA','sit'],['cam','wide'],
    ['narr', c.yes ?? 'The morning found two cups cooling by the window.'],
    ...(c.yes && c.perk ? [['narr','What it opened: '+c.perk+' What it closed: two houses with clean windows have stopped returning calls.']] : [])
  ]};
}

export function soloRoom(id) {
  return {...scene('suite', [['music','soft'], ...timeAlone('me',id)]), empty:true};
}

const lines = {
  quist:'I never thought I’d leave the clinic before my plants went to sleep.',
  ottilie:'I’ve been looking at your seams all evening. I’d rather look at you.',
  cass:'That harbour looks quite different from up here.',
  otis:'I left the camera downstairs. This one’s for us.',
  leo:'Do you know how long it’s been since somebody asked me to dance?',
  gus:'If the darts team asks, I’m at a meeting.',
  bruno:'You can still feel the bass through the floor.',
  dot:'I could tell you a hundred stories about this place. I’d rather have one of my own.'
};
export function favourScenes(id,set) {
  const other = t => say(id,t);
  return {
    ['ask_private_'+id]:scene(set,[
      ['put','me','mid','idle'],['put',id,'right','idle'],['cam','two',id],
      me('I have a favour to ask. Could we talk in private?'),other('Of course.'),
      pick({t:'Keep my outfit.',fx:{favour_patch:''},beats:[me('All right. Here goes.')]},
        ...['X','Heart'].map(style=>({t:'Change into '+style+' stickers and the band.',fx:{favour_patch:style},beats:[
          me('Give me a moment to change. Keep talking, I’m listening.'),other('I’m suddenly having trouble remembering what I was saying.'),['fx','fade']]})))
    ]),
    ['favour_later_'+id]:scene(set,[['put','me','mid','hip'],['put',id,'right','idle'],['cam','two',id],
      other('That’s settled. You don’t owe me anything.'),
      pick({t:'Invite them upstairs.',fx:{favour_room:true},beats:[me('I’d like a little more time with you. Just us.'),other('I’d like that too.')]},
        {t:'Thank them and leave.',fx:{favour_room:false},beats:[me('Thank you. I’ll see you tomorrow.')]})
    ]),
    ['favour_suite_'+id]:{...scene('suite',[
      ['put','me','mid','idle'],['put',id,'right','idle'],['music','soft'],['cam','two',id],
      other(lines[id]),['do','me','hold_hands',id],me('Your hands are trembling.'),other('So are yours.'),
      pick({t:'Lean in for a kiss.',beats:[
        me('May I kiss you?'),other('Yes.'),['do','me','kiss',id],['wait',2],['do','me','fore',id],
        other('That smile. You knew exactly what I was going to say.'),me('I hoped. There’s a difference.'),
        pick({t:'Guide their hand.',beats:[
          me('Let me show you where.'),other('All right. Slowly.'),
          ['do','me','guide_close',id],['wait',1.6],['narr','She guided a hand over her breast, keeping the sticker in place.'],
          other('Your breasts are beautiful. I love how they rise when you draw breath.'),me('Mmm… stay close.'),
          pick({t:'Guide their hand lower.',beats:[
            me('A little lower?'),other('Yes.'),['do','me','guide_lower',id],['wait',1.4],
            ['narr','She guided the hand between her thighs, over the narrow band.'],
            other('I love how smooth your bikini line feels under my fingers.'),me('Ah… you noticed.'),
            ['dance_end'],['do','me','kiss',id],['wait',1.8]]},
            {t:'Stay in the embrace.',beats:[me('Just hold me here.'),['dance_end'],['do','me','hug',id]]})]},
          {t:'Keep kissing.',beats:[['do','me','kiss',id],['wait',2]]})]},
        {t:'Talk until the city goes quiet.',beats:[other('I thought you were going to kiss me.'),me('I wanted to hear the end of your story first.'),other('Then we might be here till morning.')]}) ,
      ['fx','fade'],['narr','Downstairs the last lift chimed. Neither of them had called it.']
    ]),empty:true}
  };
}
