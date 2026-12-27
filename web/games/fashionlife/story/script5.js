// Book five, at home: a sister with a suitcase, the man with the cranes, a longer friendship with Vesna, love at the office,
// private clients and what they ask, and the people who think her figure could have a career of its own. Written in the signs of write.js.
// Everybody here is a grown-up. Nights end at the door.
import { scenes, when, facts } from './write.js';

export const SCENES5 = scenes(String.raw`
## paz_arrive loft evening
@right yuna phone
>mid me offL
#wide
%soft
yuna: There's a woman asleep in our bath. With a hat on. She says she's yours.
me: I don't own a woman with a hat. [shrug]
>left paz offL
#close paz
paz: Surprise! I've grown up. [wave]
me: PAZ? You're on a ship! You're supposed to be on a SHIP! [surprise]
*me hug paz
!hearts
/1.2
paz: The ship and I had a disagreement. I said the captain couldn't dance. It turned out he could hear.
(My little sister. Twenty-two, three years at sea folding towels into swans. She smells of sun cream and trouble.)
paz: So. I've got eleven dollars, one suitcase and a swan. Which bit of the sofa is mine?
? All of it. Stay as long as you like. | friend_paz=2 paz_home=loft
  *me side_hug paz
  yuna: Is that... is the swan made out of OUR towel? [surprise]
? A week. Then we look for something. | friend_paz=1 rep=1 paz_home=week
  paz: A week! That's seven whole breakfasts. [laugh]
? Does Mum know? | paz_mumknows
  paz: Mum knows I'm fine. She doesn't know I'm HERE. I thought we'd let her have her Tuesday. [shy]
#two paz
paz: I saw you, you know. On a screen in a port with no name. You turned round at the end and I shouted "THAT'S MY SISTER" at forty Norwegians.
me: What did they do?
paz: They clapped. They're very polite. [laugh]
(She fell asleep sitting up, with her shoes on. Exactly like she did when she was five.)
+paz_here friend_paz=1
!fade

## paz_mum home evening
@seatA mum sit_cross
@backR gus drink
>mid me offL
>left paz offL
#wide
%soft
mum: Shut the door, there's a draught. [point]
mum: ...There are two of you. [surprise]
paz: Hello, Mum. I shrank your cardigan in Lisbon.
*mum hug paz
#two mum
/1.4
mum: You're thin. She's thin. Gus, why does everybody come home thin?
gus: I don't, Marisol.
#wide
~seatB paz
mum: Look at you two. One walks like a queen and the other one sits like a sailor. I made both of you on the same machine.
paz: Mum. That dress. You're going to stop a ferry. [laugh]
mum: It's an old thing. I took it in where it was bored. [proud]
(My mother is forty-six. When she crosses the harbour the cranes stop to think. She has never once noticed. She has noticed every single time.)
mum: Now. What does she want to do, your sister? Has anybody asked her?
? She wants to do what I do | paz_wants=stage
  paz: I didn't say that! ...I didn't say it out loud. [shy]
? She could sew with you, Mum | paz_wants=needle friend_mum=1
  mum: Those hands fold swans. They can fold a hem. [nod]
? Ask her yourself. I'm only the big sister. | friend_paz=1 paz_wants=own
  paz: Nobody's ever put me on the menu before. I'll need a minute. [think]
mum: Look after her out there. And you, look after HER. I'm not having one of you famous and the other one cold.
*me link_arms paz
/1
!fade

## paz_advice cafe day
@seatA paz sit_lean
>mid me offL
~seatB me
*me sit_cross
#two paz
%soft
paz: I've had nine interviews. In four of them they asked if I'd stand by the door and be pleasant. In the other five I did it without being asked.
paz: So tell me. Properly, not the big sister way. You got out. How?
#close me
(She's looking at me as if I were a map. I've never been a map. I've been lost with good posture.)
? Use what you've got. People open doors for a pretty face. Walk through. | paz_path=charm friend_paz=1
  #close paz
  paz: Just like that? [surprise]
  me: Smile first, ask second. Dinners, presents, favours. Never promise. Never owe. And you leave when YOU want to leave. [explain]
  paz: Is that what you do?
  {charmed>=2}
  (She's not stupid, my sister. I looked at my coffee.)
  {else}
  (I know people who do. They have beautiful coats and very good locks.)
  {/}
  paz: All right. I'll be a disaster in good lipstick. [flirt]
? Work. It's slow, it hurts, and it stays yours. | paz_path=work friend_paz=1 rep=2
  #close paz
  paz: I was afraid you'd say that. [laugh]
  me: I'll teach you the poses. I'll get you through one door. After that you'll be cold and tired and nobody will be able to take it off you. [explain]
  paz: Does it come with lunch?
  me: Sometimes there's a biscuit.
? Not my way and not Mum's. Find out what makes you forget the time. | paz_path=own friend_paz=2
  #close paz
  paz: Folding swans. [think_down]
  paz: No, wait. It wasn't the swans. It was the people's faces when they opened the cabin door. I did that. With a TOWEL.
  me: Then that's the job. We only have to find out what it's called.
*paz hold_hands me
/1
+paz_told
!fade

## paz_teach school morning
@right paz hip
>mid me offL
#wide
%soft
paz: This is a hip. I've got two. What do I do with them?
me: One works. The other one watches. [laugh]
*me proud
/0.8
*paz proud
#two paz
paz: I feel like a lamp.
? Good. Now be a lamp somebody paid too much for. | friend_paz=1 paz_skill=2
  *paz hip
  !spotlight
  paz: ...Oh. OH. That's horrible. I love it. [surprise]
? Shoulders. Breathe out. You're not posing, you're waiting for somebody late. | paz_skill=3
  *paz look_back
  /1
  (There. That's not mine. Nobody taught her that. It came out of the family like the nose.)
? Copy me. Exactly me. | paz_skill=2 paz_copy
  *paz proud
  paz: Is that me being you, or you being me? [think]
paz: Did somebody teach you like this?
me: A woman called Imani. She hit the floor with a stick.
paz: Where's your stick?
me: I've got a sister. It's the same thing. [laugh]
*me high_five paz

## paz_loan loft night
@left paz sad_x
>right me offR
#two paz
%sad
paz: Don't be angry. [shy]
me: I'm not angry. Why would I be angry? What did you do?
paz: I owe a man on the ship nine hundred dollars. It was cards. It was a very friendly game until I noticed that I was the game.
#close me
? Here. Nine hundred. We never talk about it. {cash>=900} | cash=-900 friend_paz=3 paz_debt=paid
  *paz hug me
  paz: I'll pay it back. I'll pay it back in SWANS.
? I'll give you half. You work for the other half. {cash>=450} | cash=-450 friend_paz=1 paz_debt=half paz_need=2
  paz: That's fair. I hate it when you're fair. [nod]
? I'll talk to him {charm>=6} | paz_debt=paid charm=1 heat=8 friend_paz=2
  !fade
  -- She put on the good coat and rang a number in Rotterdam. It took six minutes. The man apologised twice.
  !fade
  paz: What did you SAY to him?
  me: I asked him how friendly he'd like the next game to be. [proud]
? You're twenty-two. Pay your own cards. | friend_paz=-1 paz_debt=open paz_need=4
  paz: No. Yes. You're right. [think_down]
  (I was right. It didn't feel as warm as being kind. It never does.)
+paz_asked

## paz_first agency day
@right cass talk
>mid me offL
>left paz offL
#wide
%tense
cass: Two of them. How economical. Does the small one speak?
paz: The small one reads contracts. [crossed]
#close cass
cass: Good Lord. It's hereditary.
me: She's got the family back and better feet than mine. Try her for a day. [explain]
cass: I'll take her on one condition. She's hired as a Reyes. If she falls, you fall with her. The poster has only one surname.
? Put my name on it. All of it. | friend_paz=2 rep=1 paz_bond
  *paz surprise
  paz: You didn't even read it!
  me: I read YOU. [proud]
? She gets her own paper. Her own name, her own fall. | friend_paz=1 paz_own
  cass: How modern. I'll have to buy a second folder. [shrug]
? Pay her double or we both walk {rep>=55} | friend_paz=2 cash=200 paz_need=-1
  cass: ...The mother did that, too. Exactly like that. With the chin.
  me: Did it work?
  cass: I've never financially recovered. [nod]
+paz_signed
paz: Do I get a badge? [flirt]
cass: No.
paz: I'm going to make a badge.

## paz_after studio day
@right otis camera
@left paz laugh
>mid me offL
#wide
otis: Two on the same light. Same bone. Different weather.
paz: Was that good? Is he being nice? How do you KNOW?
me: He used eleven words. He's in love. [laugh]
*paz hug me
(They put us side by side on the wall. People stopped. They looked at one, then at the other, then at the one they'd like to have breakfast with.)
{paz_path=charm}
paz: The client asked for my number. The client's BROTHER asked for my number.
me: And?
paz: I gave them each other's. [flirt]
{else}
paz: I've got blisters on the blisters. [cry]
me: Congratulations. That's the uniform.
{/}
+friend_paz=1 fame=1 paz_worked

## paz_nico penthouse night
@right nico proud
@left paz flirt
>mid me offL
#wide
%bar
paz: This is Nico! He owns the cranes! Not all of them. Some of the cranes are still thinking about it.
nico: Your sister has told me everything about you. I assumed she was exaggerating. [look_back]
#close nico
nico: She was being careful.
(He has the kind of face that has never carried its own shopping. He looked at Paz like a nice evening. He looked at me like a house he'd driven past before.)
? Shake his hand. Firmly. | friend_paz=1
  *me handshake nico
  me: If she cries, I've got a very tall friend from Zagreb who counts bones. [proud]
  nico: Noted.
? Hold his look a second too long | nico_look love_nico=1
  *me flirt
  /1
  (One second. It was only a second. You can put a great deal in a second.)
? Ask him what he wants with my sister | friend_paz=-1 nico_wary
  paz: I'm standing RIGHT HERE. [angry]
paz: He sent a car. With a BISCUIT in it.
nico: It was a madeleine.
paz: It was a biscuit with a history.
+met_nico
!fade

## nico_gift street night
@right nico idle
>mid me offL
#two nico
%soft
nico: Don't be alarmed. I was passing. For about an hour.
me: Paz is at the cinema.
nico: I know. I bought the tickets.
*nico kneel_ring
#close me
(A small box. In it a bracelet like a line of cold water. I know what it costs. I've been photographed next to it. They didn't let me keep it, either.)
? Give it back. "It's got the wrong name on it." | friend_paz=2 rep=2 nico_no=1 charm=-1
  nico: It hasn't got any name on it.
  me: That's what's wrong with it. [proud]
  <offR nico
  (I walked home. My wrist felt very light and very expensive.)
? Take it. Say thank you. Say nothing else. | cash=600 love_nico=1 nico_gifts=1 heat=5
  *me shy
  nico: It suits you. I thought it might, when she was talking.
  (I put it in the drawer with the bills. It lit up the bills.)
? Take it and tell him it's for Paz | friend_paz=1 nico_gifts=1 nico_trick
  *me laugh
  nico: ...You're quicker than she is.
  me: No. I've only had more practice at men in good shoes.
+nico_one

## nico_dinner villa night
@seatA nico sit_cross
>mid me offL
~seatB me
*me sit_cross
#two nico
%soft
nico: It's a small house. My mother uses it for her hats.
me: You said it was about Paz.
nico: It is. I'm fond of her. She's like the first warm day. [think]
nico: And then you came through a door.
#close nico
nico: You can have the car. The driver's called Ernesto, he never asks. There's an account at Vane's in no particular name. I'm not buying anything. I'd just like you to be comfortable, near me, sometimes.
#close me
(Say no. It's one syllable. I've said it to better men about worse things.)
? No. You're my sister's. Finish your soup. | nico_no=2 friend_paz=2 rep=2
  *me proud
  nico: She'll never know what you turned down.
  me: I will. It'll keep me warm in the taxi.
? Yes to the car. No to you. | cash=500 nico_gifts=1 charm=1 heat=6
  nico: That isn't how it works.
  me: It's how it works tonight. [flirt]
? Come round to my side of the table | love_nico=2 affair_nico nico_gifts=1 heat=10
  *me hold_hands nico
  /1
  *nico kiss me
  !hearts
  !fade
  -- The soup went cold. It had only ever been there for the look of it.
+nico_two

## nico_happy loft day
@left paz laugh
>right me offR
#two paz
%soft
paz: He remembered my swan! I told him about the swans ONCE. He's had one made. In silver. [surprise]
paz: Do you think it's too soon? It's too soon. I don't care. I've told Mum. Mum's making a hat. [laugh]
{affair_nico}
#close me
(My phone lay face down between us. It buzzed. We both looked at it. It was the longest buzz in the history of telephones.)
? Now. Tell her now. | =nico_tell
? "It's Cassian. Work." | friend_paz=1 heat=6 nico_lied
  paz: You work too much. [side_hug]
  (She put her head on my shoulder. She has put it there since she could reach. I counted to eleven.)
{else}
? Be happy for her. Out loud. | friend_paz=2
  *me hug paz
  (He'd tried the drawer with my name on it first. She doesn't need to know. Or she does. I'll decide on Thursday.)
? Tell her he tried it on with me {nico_no>=1} | =nico_warn
{/}
+nico_three

## nico_warn loft day
@left paz crossed
@right me plead
#close me
%tense
me: He sent me a bracelet, Paz. Before the swan. I sent it back.
#close paz
/1
paz: Why would you SAY that? [angry]
? Because you'd want to know. Because I would. | rep=2
? Because I'm your sister before I'm anything else | friend_paz=1
{friend_paz>=5}
*paz think_down
paz: ...What did it look like?
me: Like cold water.
paz: He gave me the MATCHING earrings. [cry]
*me hug paz
paz: I'm going to melt that swan. I'm going to melt it into a very small, very rude statue. [angry]
+paz_nico=over friend_paz=3 nico_done=told
{else}
paz: You can't stand it, can you? One thing. One nice thing that came to ME first. [cry]
<offL paz
(She rang from the stairs, two hours later. She didn't say anything. She just didn't hang up.)
+paz_nico=cold friend_paz=-1 nico_done=warned
{/}

## nico_week villa night
@right nico flirt
>mid me offL
#two nico
%soft
nico: You're late. I like it. Nobody's ever late for me. [laugh]
-- It had a rhythm now. Tuesdays the car, Fridays the roof. On Sundays he took Paz to lunch.
nico: Something for the wrist you never wear me on.
? Take it. Ask for the matching one. | cash=900 charm=1 nico_gifts=1 heat=8
  nico: You're not in love with me at all, are you?
  me: I'm in love with the lift. [flirt]
? Dance with him. It isn't about the cars any more. | love_nico=2 heat=6
  *me slow_dance nico
  /2
  (That's the worst part. He's funny. He hums. It would all be so much easier if he didn't hum.)
? "This is the last one." | nico_last
  nico: You said that on Tuesday.
  me: On Tuesday I was practising. [shy]
+nico_four

## nico_tell loft night
@left paz sit
>right me offR
#close me
%sad
me: Sit down. You are sitting down. Good. I'll sit down. [plead]
paz: Who died?
me: Nobody. It's Nico. It's Nico and me. It's been weeks.
#close paz
/2
paz: Say it again. Slower. I want to hear which word is the one that hurts. [think_down]
? I took the presents. Then I took him. I'm sorry. | rep=2
? I kept meaning to stop. Every time I meant it. |
? He's not worth either of us | charm=1
{friend_paz>=7}
*paz cry
/1
paz: You used to give me the good half of the sandwich. [cry]
me: I know.
paz: I'm so angry I can't find the edges of it. But you TOLD me. He had two months and a swan, and he never told me a thing.
*paz hug me
(She hugged me like you'd hold a door shut. But she held it.)
paz: We're keeping the car. [crossed]
+nico_done=told affair_nico=no hurt_nico paz_nico=over friend_paz=-1 paz_forgave
{else}
{paz_path=charm}
paz: "Never promise, never owe." That was good advice. You left out "never your sister." [crossed]
paz: Don't worry. I learn fast. You'll see how fast.
<offL paz
+nico_done=told affair_nico=no hurt_nico paz_nico=over friend_paz=-4 paz_war
{else}
paz: I'm going to Mum's. Don't ring. If you ring I'll answer, and then I'll have to be nice. [cry]
<offL paz
+nico_done=told affair_nico=no hurt_nico paz_nico=over friend_paz=-3 paz_gone
{/}
{/}
!fade

## nico_found loft night
@mid paz think_down
#close paz
%tense
-- She'd been looking for a corkscrew. The drawer with the bills.
>right me offR
paz: It's pretty. Like cold water. [think_down]
paz: I've got the earrings.
#close me
(There's a silence that has furniture in it. This one had a whole flat.)
? "I can explain." | friend_paz=-2
  paz: I folded towels for three years. I know what something looks like when somebody's bent it to look like something else. [angry]
? Say nothing. Give her the drawer. | friend_paz=-1
  *me think_down
  paz: Eleven. There are ELEVEN things in here. He only gave me four.
? "He came to me first." | friend_paz=-3
  paz: And you thought that was a DISCOUNT? [angry]
paz: Who else knew? Did Mum? Did your count-everything friend? Did ERNESTO?
{paz_path=charm}
paz: You taught me doors. Fine. I'm going to go through every single one of yours. [proud]
+paz_war
{else}
paz: I'm not going to shout. I'm going to go and be somewhere you aren't. [cry]
+paz_gone
{/}
<offL paz
+nico_done=found affair_nico=no hurt_nico paz_nico=over rep=-3
!fade

## nico_silent penthouse night
@right nico cheers
@left paz laugh
>mid me offL
#wide
%bar
paz: Everybody! He's bought the BOAT! He's called it Paz! [cheers]
#close nico
(He'd asked me for the name of the boat. I'd said Paz. I thought it might be the one decent thing we ever did together.)
nico: To the Reyes sisters. I'm a very lucky man. [cheers]
? Drink to it. Keep the keys. Keep the secret. | cash=1500 nico_done=silent heat=10 charm=1
  *me drink
  (It went down like cold water.)
? Put the keys in his glass | nico_done=quit affair_nico=no hurt_nico friend_paz=1 rep=2
  *me proud
  nico: ...What do I tell her you gave me?
  me: Tell her it was ice. [crossed]
? Tap the glass. "I've something to say." | =nico_tell

## paz_door street day
@right paz phone
>mid me offL
#two paz
%bar
paz: Watch. [flirt]
*paz wave
-- A taxi stopped. Then the one behind it. Then a man who wasn't a taxi.
me: How do you do that? [surprise]
paz: You told me! Smile first. The landlord's let me off till spring. The baker gives me the ones with the broken corner. He BREAKS them. I've seen him.
? That's my girl | paz_charm=2 friend_paz=1
  paz: A man called Gerald wants to buy me a piano. I can't play. Neither can Gerald. [laugh]
? What does Gerald want for the piano? | friend_paz=1 paz_wise=1
  paz: ...To be asked how his day was. I think that's really it. [think]
  me: And the day it isn't?
  paz: Then I leave. With the stool. [proud]
? You're better at it than I am. That worries me. | paz_wise=2
  paz: You're worried I'll fall, or you're worried I won't? [crossed]
  (I said the first one. I went home and thought about the second.)

## paz_shift bar night
@right gus drink
@left paz cheers
>mid me offL
#wide
%bar
gus: She does the tables, she does the bar, she's reorganised my PEANUTS. [surprise]
paz: Six to midnight here. Seven to ten I hold pins for your mother. Then castings. I've fallen asleep on every bus in this city. [laugh]
#two paz
? You've got it. The thing. You've got it. | friend_paz=2 paz_skill=1
  *paz shy
  paz: Is it the thing where your eye twitches?
? Take tomorrow off. I'll do your tables. | friend_paz=3 energy=-14
  *me drink
  gus: YOU? You were terrible! You sat down with them! [laugh]
? I could ring somebody. You'd be out of here by Friday. | friend_paz=-1 paz_offered
  paz: No. Let me have one that I didn't get from you. [crossed]
  (She said it kindly. It's the kind ones that stay in.)

## paz_swan studio day
@right paz explain
@backL otis camera
>mid me offL
#wide
paz: It's not styling. It's not modelling. I do the ROOM. You come in, and there's one thing you didn't expect, and your face opens. And Otis is already there.
otis: She put a swan in the light stand. I took the best picture of my life. The client is a bank.
{paz_path=own}
paz: I think that's it. The job. I still don't know what it's called. [laugh]
{/}
? It's called art direction. People get paid for it. | friend_paz=2 paz_skill=2 paz_art
  paz: PAID? With money? [surprise]
? It's called being my sister | friend_paz=3
  *paz hug me

## paz_client agency evening
@seatA paz sit_lean
>mid me offL
~seatB me
#two paz
%soft
paz: I've got a problem. It's got a car park. [shy]
paz: A house wants me for the season. The whole one. Vane's. But Ottilie says there's one place, and she's rung you as well.
#close me
(She had. At nine this morning. I'd said I'd think.)
? It's yours. I'll ring her and say I've got a cold till March. | friend_paz=4 run=-1 paz_vane=hers
  paz: You can't have a cold till MARCH.
  me: I'm very delicate. [laugh]
? We both walk. May the better hem win. | paz_vane=race friend_paz=1
  paz: If I win, you're not allowed to be noble about it. [crossed]
  me: If you win I'm going to be unbearable. [laugh]
? I'm sorry. I need this one. | run=2 paz_vane=mine friend_paz=-2
  paz: No. Yeah. Of course. You were here first. [think_down]
  (Four words. I've been dragging them behind me like a tin can.)

## paz_vane_race backstage night
@right ottilie crossed
@left paz proud
>mid me offL
#wide
%tense
ottilie: Two Reyes. I had one twenty-four years ago and I'm still not over it. [think]
ottilie: Walk. Both. I shall look at the clothes. The one who makes me forget them has the season.
*paz proud
*me proud
!flash
/1.4
#close ottilie
ottilie: ...The small one looked at the back of the room as if she'd left something there.
{paz_skill>=6}
ottilie: She has it. I'm sorry, my dear. No, I'm not. I'm delighted. I shall be ill with it. [applaud]
*paz surprise
+paz_vane=hers paz_star=2
? Pick her up off the floor | friend_paz=3 rep=2
  *me hug paz
  paz: You said you'd be unbearable!
  me: I'm STARTING. [laugh]
? Clap. Go and look at a wall. | friend_paz=1
  *me applaud
  (I wasn't sad. I was the other thing. The one that hasn't got a name because nobody admits to it.)
{else}
ottilie: And the tall one forgot that there WAS a room. The season is yours. The small one comes back in a year, and I shall be frightened. [nod]
*paz shrug
paz: A YEAR. She said FRIGHTENED. [surprise]
+run=2 paz_vane=mine friend_paz=1
{/}

## paz_three home night
@seatA mum sit_cross
@left paz laugh
>right me offR
#wide
%bar
-- Mum's birthday. Forty-seven, said the cake. Forty-six, said Mum.
mum: Presents later. First I want the two of you in a line. [point]
*paz proud
*me proud
#wide
mum: That's a shoulder. That's a hip. Look at that. I could've been a factory. [laugh]
paz: Mum, put a record on. Show us the one from the van.
mum: I'm a respectable widow of nobody. [shy]
*mum dance_show
#low mum
!spotlight
/3
(I have seen the best in the world walk. I've stood next to them. My mother put one hand in her hair in a kitchen, and the kettle switched itself off.)
#wide
*me dance_bar
*paz dance_bar
/2.6
? Ask her who taught her that | friend_mum=1 mum_danced
  mum: Nobody taught me. I was carrying something heavy, and I decided it was a tune. [laugh]
? Film it. It's going on every wall I own. | inf=2 fame=2 mum_danced mum_film
  mum: Is that thing on? Get my good side. [flirt]
  paz: Mum, you've only GOT good sides. It's a whole issue.
? Just stay in it | energy=14 friend_paz=1 friend_mum=1 mum_danced
  *me hug mum
!fade

## mum_star studio day
@right leo surprise
@left mum hip
>mid me offL
#wide
%bar
leo: I have had eleven thousand letters. Eleven. Thousand. They don't want you, darling. I'm so sorry. They want HER. [surprise]
mum: Me? I came to bring her a sandwich. [shrug]
leo: Madam, that is not a sandwich. That is a double page. [applaud]
#close mum
mum: He's sweet. Is he eating? [think]
? Do it, Mum. One afternoon. In that dress. | friend_mum=2 fame=3 mag=2 cash=600 mum_cover
  *mum proud
  !flash
  !flash
  mum: Like this? Or like I mean it?
  leo: ...Sit down. Everybody sit down. [surprise]
  (She did one roll of film. Then she asked for her coat. The coat had to be found. Two people were crying on it.)
? She said no once already. For a very good reason. | friend_mum=3 rep=3
  mum: Thank you, love. [hold_hands]
  mum: ...What does it pay, though? [think]
? Only if we do it together | friend_mum=2 fame=2 mag=1 mum_cover mum_both
  *me side_hug mum
  !flash
  leo: Nobody will look at the cover lines. I shan't bother writing any.

## mum_suitors bar night
@right mum laugh
@left gus shy
@backL anselm cheers
>mid me offL
#wide
%bar
-- There were nine men at the bar. All nine had come in for matches.
anselm: Madam, I've brought you a small stone. It's nothing. It's four carats of nothing.
mum: That's very kind. I've nowhere to put it. I do the washing-up by hand. [laugh]
gus: I've FIXED THE LAMP, Marisol! [point]
#close mum
mum: I had one lovely evening and a saxophone, and one lovely autumn and an accordion. I've had my orchestra. [think]
? Dance with Gus, Mum. He's fixed that lamp four times. | friend_mum=1 gus_mum friend_gus=1
  *mum slow_dance gus
  !hearts
  /2.4
  gus: I'm not crying! It's the lamp! It's BRIGHT now!
? Take the stone | cash=300 friend_mum=-1 mum_stone
  mum: You sell it if you like it so much, love. It's cold. [shrug]
? You don't need anybody | friend_mum=2
  mum: I know that. But it's nice when they fix things. [flirt]

## paz_debt_back loft day
@left paz proud
>right me offR
#two paz
paz: Nine hundred dollars. Count it. [proud]
? Count it, slowly, out loud | friend_paz=1 cash=900 paz_debt=back
  me: ...eight ninety-nine, nine hundred. [surprise]
  paz: There's a swan at the bottom.
? Put it back in her pocket. "First month of your own flat." | friend_paz=3 paz_flat
  *paz surprise
  paz: I hate you. I've already seen one. It's got a BATH.

## paz_night_ask loft night
@left paz idle
>right me offR
#two paz
%soft
me: There's a client. {pv_name}. He pays for a private showing. You walk, you turn, you go home. [explain]
#close me
(No. All of it. She gets all of it, or I don't get to say it at all.)
me: And he'll ask you to stay the night. They do. You can say no at the door, in the hall, and with your shoes in your hand. He pays for the walking either way. I know, because I've done it. [plead]
#close paz
/1
{friend_paz<2}
paz: You've got a very odd idea of a present. [angry]
paz: Did you need the money, or did you need company in it?
<offL paz
+friend_paz=-3 paz_said=no
{else}
{paz_path=charm paz_need>=2}
paz: How much is the walking? [think]
paz: And how much is the shoes-in-my-hand? ...I'm asking. I'm allowed to ask. [crossed]
paz: I'll do the walking. The rest I'll decide with my own head, on the night. Not yours. Not his.
+paz_said=yes friend_paz=1 paz_need=-2 paz_charm=1
{else}
{paz_path=charm}
paz: I don't need it. I like that you told me the whole sentence, though. [nod]
paz: I'll walk. I'll be home by eleven. I'll have eaten all his olives.
+paz_said=walk friend_paz=1
{else}
{paz_need>=3}
paz: I'm three weeks behind with everything. [think_down]
paz: The walking. Only the walking. And you wait outside with the engine on.
+paz_said=walk paz_need=-2 paz_uneasy
{else}
paz: No. [shake_head]
paz: I'm not cross. I'm just... that's yours. I've got pins to hold at seven. [shy]
+paz_said=no paz_wise=1
{/}
{/}
{/}
{/}

## paz_night_after loft morning
>left paz offL
@right me phone
#two paz
%soft
{paz_said=walk}
paz: Home at ten to eleven. He asked. I said no at the door. He said "of course", and gave me the umbrella. [shrug]
paz: That was the whole monster. An old man with an umbrella. [laugh]
+friend_paz=1 cash=300
{else}
paz: Don't look at me like that. I'm in one piece. I had breakfast on a terrace. [shy]
#close paz
paz: He's got a sad dog and four telephones. I decided at midnight. By myself. I'd like you to know it was by myself.
? I know. Was it all right? | friend_paz=2
  paz: It was all right. I don't think I'll make a hobby of it. [think]
? Did he pay? | friend_paz=-2 cash=500
  *paz crossed
  paz: ...Yes. He paid. Your half's on the table. I didn't know we were doing halves.
? Come here | friend_paz=2
  *me hug paz
{/}

## paz_gone_home home evening
@seatA paz sit_sad
@left mum crossed
>right me offR
#wide
%sad
mum: I've got two daughters in one kitchen, and I can hear the TAP. [crossed]
mum: I'm going to go and stand in the shop. When I come back, somebody will have said something. [point]
<offL mum
#two paz
/1.4
? I was wrong. Not "sorry you're hurt". Wrong. | friend_paz=3 paz_gone=no paz_forgave
  *paz cry
  paz: Three years on that ship I told everybody about my sister. I made you up a bit. I gave you a medal. [cry]
  paz: I want the medal back.
  me: You can have it back.
  *me hug paz
? Put half a sandwich in front of her. The good half. | friend_paz=4 paz_gone=no paz_forgave
  /1.4
  paz: ...That's not fair. That's TACTICS. [cry]
  *paz side_hug me
? "He wasn't good enough for you anyway" | friend_paz=-2
  paz: That wasn't his job to be good. It was yours. [think_down]
!fade

## paz_war1 club night
@right paz proud
@backL bruno applaud
>mid me offL
#wide
%tense
bruno: HAVE you seen her? She walked in and the DJ proposed! [applaud]
paz: Bruno's giving me your Thursday. The champagne people are giving me your April. I didn't ask. I smiled first. [flirt]
#close me
? Good for you. I mean it. | friend_paz=2 rep=2
  *paz surprise
  paz: ...You're supposed to throw a glass. [think_down]
? Take it all. You'll find out how heavy it is. | friend_paz=-1 fame=1
  paz: I carried towels for four hundred cabins. Try me. [crossed]
? "That pole. You and me. Now." | paz_duel
  !spotlight
  paz: In THESE shoes? [laugh]
  paz: ...In these shoes. [proud]

## paz_duel_won club night
@right paz laugh
>mid me offL
#two paz
%bar
-- It took four songs. Somewhere in the third one they had both started to enjoy it.
paz: You nearly fell on your FACE. [laugh]
me: I was improvising! [laugh]
? Sit down on the floor with her | friend_paz=4 paz_war=no paz_forgave
  *paz side_hug me
  paz: I don't want your Thursday. I wanted you to notice it was gone.
? "I won, though." | friend_paz=1 paz_war=no
  paz: You won. Unbearable. As agreed. [shrug]

## paz_duel_lost club night
@right paz proud
>mid me offL
#two paz
%bar
paz: That's for the bracelet. [crossed]
? "That's fair." | friend_paz=4 paz_war=no paz_forgave paz_star=1
  /1
  paz: ...Don't be NICE about it. I had a whole speech. [cry]
  *me hug paz
? Walk out through the kitchen | friend_paz=-2 paz_star=2
  <offL me
  paz: She always goes out through the kitchen. [think_down]

## paz_poster street morning
>left me offL
!phones
#close me
%soft
-- It hadn't been there yesterday. Eleven metres of her sister, on the side of the customs house.
(REYES, it says. For a second I looked for the mole on my own chin.)
>right paz offR
paz: They only had room for the surname. [shy]
? That's the best thing on this street | friend_paz=2 paz_star=1
  *me link_arms paz
  paz: Mum came at five this morning. She said the hem's crooked. She stayed an hour. [laugh]
? I was here first | friend_paz=-2 paz_star=1
  paz: I know. That's why they could spell it. [crossed]
? Take a picture with her under it | inf=1 fame=1 friend_paz=1 paz_star=1
  *me selfie paz
  !flash

## paz_future beach sunset
@right paz idle
>mid me offL
#wide
%soft
*me link_arms paz
/1
paz: If it all stopped tomorrow. The lamps, the lifts, the men with the olives. What would you do?
? Something with your name and mine on the door | paz_dream=both friend_paz=2
  paz: In what order? [flirt]
  me: Alphabetical.
  paz: "Nina" comes before... no. Wait. What's the alphabet for sisters? [laugh]
? Sleep. For a year. | energy=10 paz_dream=sleep
  paz: I'd open the curtains once a week so you don't go mouldy.
? You'd do it. You'd do it better than me. | paz_dream=hers friend_paz=1 paz_star=1
  /1
  paz: Don't say that. ...Do you think so? [shy]
  (I thought so. I'd thought so since the lamp.)
!fade

## hang_paz loft night
@right paz wave
>mid me offL
#wide
%soft
paz: I made a swan out of the gas bill. It's still a gas bill.
#two paz
paz: Tell me one from before I came. One you haven't told anybody.
? The one about the third lamp | friend_paz=1 energy=4
  *paz laugh
? The one about Mum and the dressing gown | friend_paz=1 friend_mum=1
  *me explain
  /1
  *paz surprise
? Put a record on. Dance in our socks. | friend_paz=1 charm=1
  *me dance_bar
  *paz dance_bar
  #wide
  /3.2
!fade

## friend_paz1 bar night
@right paz cheers
@backR tess idle
>mid me offL
#wide
%bar
paz: Two truths and a lie. I once married a cook in Genoa. I can juggle four eggs. I've never been jealous of you.
? The eggs are the lie | friend_paz=1
  paz: I can juggle FIVE. It was a trick question. [laugh]
? The cook is the lie | friend_paz=1
  paz: Giuseppe says hello. It wasn't legal. It was very pretty. [flirt]
? The third one | friend_paz=2
  /1
  paz: It's such a small one. It lives in a matchbox. I feed it when you're on television. [shy]

## friend_paz2 beach day
@right paz idle
>mid me offL
#wide
paz: Teach me to turn round the way you do. When you go. That thing.
*me look_back
/1
*paz look_back
/1
? No, slower. You're not leaving. You're letting them miss you. | friend_paz=1 paz_skill=1
  *paz look_back
  -- A man on a pedal boat went in a perfect circle.
? Show me yours instead | friend_paz=2
  *paz proud
  (Hers goes the other way round. It looks as if she's coming back. I'm going to steal that.)

## friend_paz3 cafe day
@seatA paz sit_cross
>mid me offL
~seatB me
#two paz
paz: I've made a list. Things I've learned from my sister. One: shoes last. Two: read page nine. Three: never eat an oyster near a lens.
{paz_path=charm}
paz: Four: a present is a question. [think]
{else}
paz: Four: everybody's tired. The ones who go on being nice while they're tired get asked back. [think]
{/}
? What's number five? | friend_paz=1
  paz: Number five's a drawing of you falling off a sofa. It's very good.
? I've got a list, too | friend_paz=2
  me: One: she comes home with her hat on. Two: that's it. That's the list. [shy]
  *paz hold_hands me

## ves_dawn street morning
@right vesna idle
>mid me offL
#wide
%soft
vesna: You are eleven seconds late. It is six o'clock. We run.
me: In THESE? [surprise]
vesna: We walk quickly, in the direction of running. [nod]
*me link_arms vesna
#two vesna
-- Port Amparo at six belongs to bakers, cats and Vesna.
vesna: There are four hundred and twelve lamps between your door and the sea. On Mondays one is broken. I have written to the city. We correspond.
? What does the city say? | friend_vesna=1
  vesna: "Dear Miss, which one?" Every week. His name is Damir. He has beautiful handwriting. [shy]
? Do you ever just... look at the sea? | friend_vesna=2 energy=6
  /1.6
  vesna: ...It is untidy. I like it. Do not tell anybody. [think]
? Race her to the next lamp | friend_vesna=1 energy=-6
  *me laugh
  vesna: You started before three. I shall allow it. I shall not forget it.
+ves_1

## ves_flat loft evening
@right vesna crossed
>mid me offL
#wide
%soft
vesna: This is my home. Four people have seen it. One was for the boiler.
(Everything stands in rows. The cups, the books, the lemons. In the middle of it all there's one enormous, ridiculous, pink inflatable flamingo.)
me: Vesna.
vesna: We do not discuss him. [point]
? What's his name? | friend_vesna=2 ves_bird
  /1
  vesna: ...Gregor. [shy]
? Say nothing. Bow to the flamingo. | friend_vesna=2 ves_bird
  *me nod
  vesna: Thank you. He is sensitive about his height.
vesna: I have cooked. It is a soup. There are nine ingredients, and each of them knows why it is there.
~seatA vesna
~seatB me
#two vesna
vesna: When I was small we moved eleven times. I counted, so that something came with me. [think_down]
? You can count me | friend_vesna=2
  /1
  vesna: I have. You are the only number I say out loud.
? Pass the soup. Stay till the last tram. | friend_vesna=1 energy=10
+ves_2
!fade

## ves_ice hall day
@right vesna proud
>mid me offL
#wide
%soft
vesna: I was a skater. Until fourteen. Then I grew nineteen centimetres in one winter, and the ice said no.
vesna: Every year I come to an empty hall once. I do the program without the ice. Nobody has seen it.
*vesna dance_show
#orbit vesna
/3
(It was all there. The jump that isn't one, the hand that waits. In a white hall, with no music, in the wrong shoes.)
? Applaud. Properly. On your feet. | friend_vesna=2
  *me applaud
  vesna: You are one person. It is very loud. [shy]
? Go out and be the other skater | friend_vesna=3 charm=1
  *me slow_dance vesna
  /2
  vesna: You are leading. Nobody leads me. Continue.
+ves_3

## ves_sick loft night
@seatA vesna sit_sad
>mid me offL
#two vesna
%sad
vesna: I have thirty-eight point six. It is an ugly number.
? Soup. Blanket. No arguing. | friend_vesna=2 energy=-8
  *me explain
  vesna: This soup has eleven ingredients. Two of them do not know why they are here. [think]
  vesna: It is the best soup I have had.
? Take over her show tonight, and give her the money | friend_vesna=3 energy=-22 run=1
  vesna: You will turn late at the second mark. Everybody does. I wait there for you, in my head.
? Read to her. The timetable. She likes the timetable. | friend_vesna=2
  me: "Sundays and holidays. Six-oh-four. Six-nineteen." [phone]
  vesna: Mmm. Again the part with the ferry. [shy]
+ves_4
!fade

## ves_mother airport day
@right vesna write
>mid me offL
#wide
%tense
vesna: My mother arrives at ten-forty. I have made a list of subjects. The weather. Trains. Weather, again.
vesna: She does not know that I am... this. She thinks I work in a museum. As staff. [think_down]
? Tell her. I'll stand next to you. | friend_vesna=2 ves_true
  *me hold_hands vesna
  !fade
  -- The mother was a head taller than Vesna. She looked at the poster in the arrivals hall for a long time.
  vesna: She said, "Your left shoulder is still too high." She is crying. This is the most she has ever said. [cry]
  *vesna hug me
? Then you're very important staff | friend_vesna=1 ves_museum
  *me laugh
  !fade
  -- They walked round the city museum for five hours. Vesna explained a chair to eleven strangers. They wanted her to stay.
  vesna: I may have a second job. [think]
+ves_5

## ves_shop boutique day
@right vesna crossed
@left yuna laugh
>mid me offL
#wide
yuna: We're buying her something PINK. It's an intervention!
vesna: I own nine grey things. They get along. [crossed]
? Something with ruffles | friend_vesna=1 charm=1 friend_yuna=1
  vesna: I look like a cake that has been in an accident. [surprise]
  vesna: ...I will take it. For Gregor.
? A grey one. But a very, very good grey one. | friend_vesna=2
  vesna: You see? SHE understands. This one is dove. That was ash. They are not even related. [nod]
+ves_6

## ves_promise backstage night
@right vesna idle
>mid me offL
#two vesna
%soft
vesna: I have been offered to stop. A school, in the mountains. They want me to teach tall girls to stand up straight. [think]
vesna: I would leave in spring. I have not told Imani. I have not told Damir. I counted who should be first. It was you. It was not close.
? Go. I'd come up every month and be untidy. | friend_vesna=3 ves_go
  vesna: I shall leave one chair crooked. So that it is ready. [cry]
? Stay. Please. I'd be terrible without you. | friend_vesna=2 ves_stay
  /1.4
  vesna: Nobody has asked me to stay before. They always asked if I could be moved. [think_down]
  vesna: I stay. I will tell the mountains.
? What do YOU want? Not the number. The other thing. | friend_vesna=3
  /2
  vesna: ...I want Tuesdays. The ones with you and the lamps. [shy]
  vesna: I shall ask the mountains if they come to us.
*me hug vesna
+ves_7
!fade

## ves_heart beach night
@right vesna idle
>mid me offL
#wide
%soft
vesna: I have a problem with a number. When you are in the room I arrive at eleven, and then I do not know what comes next.
? Twelve | love_vesna=2
  *me hold_hands vesna
  #two vesna
  vesna: Yes. That is what I was afraid of. [shy]
  *vesna kiss me
  !hearts
  /1.4
  vesna: ...That was not on the list. I shall make a new list.
? You're my best friend. That comes next. | friend_vesna=3
  /1
  vesna: Good. Then I have not lost a number, I have found a word. [nod]
  vesna: I am relieved. I am also a little bit something else. It will pass on Thursday.
+ves_8
!fade

## ves_wit hang night
@right vesna idle
vesna: x

## work_imani school evening
@right imani crossed
>mid me offL
#two imani
%soft
imani: Again. From the door. [point]
*me proud
/0.8
imani: Again.
*me hip
/0.8
imani: ...I've nothing to correct. That's very annoying. I had the whole evening set aside. [think]
? Then have dinner with me instead | love_imani=2
  /1
  imani: I don't have dinner with people I shout at. [shy]
  me: Shout at me over the starter. [flirt]
  imani: Seven sharp. Bring your bones.
? Then do it with me. The two of us. | love_imani=1 walk=1
  *imani slow_dance me
  /2
  imani: You're looking at your feet.
  me: I'm looking at yours. [shy]
? Then let me go home, Imani. I'm dead. | friend_imani=1 energy=8
  imani: Go. Sleep flat. Dream about your ankles. [nod]
+wi_1

## work_imani2 loft night
@right imani idle
>mid me offL
#two imani
%soft
imani: I retired because of a knee. Everybody thinks it was the knee. [think_down]
imani: It was a woman called Solène. She went down the runway, and she kept going. Paris, Milan, away. I stood at the end of it with her coat.
? I'm not good at staying, either. I'd like to be good at it here. | love_imani=2
  *imani hold_hands me
  imani: Then you start with one evening. We'll do it again. And again. That's the whole method. [shy]
? Where's the coat now? | love_imani=1
  imani: I wear it on Sundays. It's a very good coat. [laugh]
? I'll leave, too. You should know that before Seven Sharp. | friend_imani=2 rep=1
  imani: Thank you. That's the first clean line anybody's walked for me. [nod]
+wi_2
!fade

## work_lift agency evening
@right rosa phone
@left otis camera
>mid me offL
#wide
%tense
-- The lift at Thorne's stopped between the third floor and the fourth. It does that when it's thinking.
otis: Four people. One biscuit. [think]
rosa: I've been in this lift with three husbands. None of them mine. [laugh]
#close otis
otis: Good light, though. In a lift. Nobody expects it.
? Let him take the picture | mag=1 love_otis=1 fame=1
  *me look_back
  !flash
  otis: That's the one. That's the one I'd carry out of a fire. [shy]
? Ask Rosa about the three husbands | friend_rosa=1 charm=1
  rosa: The first one took the stairs. That should have told me something. [explain]
? Share the biscuit in four | rep=2 friend_rosa=1 friend_otis=1
  -- They were in there for fifty minutes. It was the best meeting anybody ever had at Thorne's.

## work_party backstage night
@right bruno cheers
@left lexi laugh
@backR imani crossed
>mid me offL
#wide
%bar
bruno: THE WHOLE TEAM! I love every one of you! Who are you? [cheers]
lexi: That's the electrician, Bruno.
? Dance with the electrician | charm=1 rep=1
  *me dance_bar
  /2
  bruno: LOOK at him! He's EARTHED!
? Find Imani by the coats | love_imani=1
  *me whisper imani
  imani: Everybody can see us.
  me: Then stand up straight. [flirt]
? Make a speech about the people who hold the pins | rep=4 friend_imani=1 friend_lexi=1
  *me explain
  !hearts
  (Nobody ever thanks the pins. Eleven people cried. One of them was the electrician.)

## adv_imani school day
@right imani think
>mid me offL
#two imani
%soft
imani: I'm going to say something, and you're allowed to throw a shoe. [think]
imani: The Winter House in Moscow casts one silhouette. An hourglass you could keep sand in. They won't say it on the phone. They'll say "we'll be in touch".
imani: Quist could draw you that in an afternoon. I'm not telling you to. I'm telling you what the door measures.
? What would YOU do? | friend_imani=1 adv_moscow
  imani: I had my nose done for Milan in my twenties. Milan never noticed. I've still got the nose. Do it for the nose, never for Milan. [shrug]
? Then I'll see Quist. It's my door. | adv_moscow plan_moscow charm=1
  imani: Then go as a customer. Not as an apology. [nod]
? They can come and measure me as I am | adv_moscow own_shape rep=2
  *imani applaud
  imani: Good. There's a slower door, round the side. I'll give you the name of the woman who sweeps it.

## adv_cass agency day
@right cass write
>mid me offL
#two cass
%tense
cass: Los Angeles rang. They adore you. They want "more of you". I asked which part. They sent a drawing. [shrug]
me: That's a balloon.
cass: That's a lead role with four lines and a swimming pool. I'm merely the postman. [talk]
? What does the balloon pay? | adv_la plan_la charm=1
  cass: Two thousand and a percentage of the lunchboxes. One wouldn't dream of advising. One would simply mention the lunchboxes.
? Tell them the lines first, then the drawing | adv_la rep=2 own_shape
  cass: You want them to want you for your LINES. In Los Angeles. How terribly brave. [surprise]
? You first, Cassian | adv_la rep=1 charm=1
  *me laugh
  cass: I've been considering a chin. [think]

## adv_lexi loft day
@right lexi proud
>mid me offL
#two lexi
%bar
lexi: Okay, so Rio! Carnival! The number one float! Do you know what they look at on the number one float, sweetheart? [explain]
me: The float?
lexi: The EXIT of the float! [look_back]
lexi: I had mine done in March! It's called the Grand Finale! I can balance a glass on it! Watch! ...Not here. I've broken nine.
? Book it for me | adv_rio plan_rio friend_lexi=1
  lexi: Girls' day! We'll get you the little cushion with the hole!
? Did it hurt? | adv_rio friend_lexi=2
  /1
  lexi: ...Three weeks I slept on my front like a starfish. I cried at an advert for soup. I'd do it again. But nobody asked me that before. [shy]
? I'll shake what I came with | adv_rio own_shape charm=1
  *me dance_bar
  /2
  lexi: Oh! OH. No, that's working. That's got a LANGUAGE! [applaud]

## adv_ottilie atelier day
@right ottilie think
>mid me offL
#two ottilie
%soft
ottilie: You're going to Shanghai. Madame Lin measures with her eyes. She will find every centimetre you've bought, and she will be polite about it. [crossed]
ottilie: There they want a line. One line, like ink. Eat, please. But don't ADD anything.
? So for once nobody wants more | adv_china rep=1
  ottilie: Everywhere has a ruler. It's only the numbers that change. Remember that when somebody holds one up. [nod]
? I'll take my line as it is and see if she's got enough ink | adv_china own_shape
  ottilie: Ha. [laugh]

## adv_quist clinic day
@right quist write
>mid me offL
#wide
%soft
quist: I have here four letters recommending you for four different bodies. All on very good paper. [shrug]
quist: Moscow wants sand. Los Angeles wants balloons. Rio wants an exit. Shanghai would like it all back. If I did what they ask, you'd need wheels.
#close quist
quist: So I'll ask the only question on my form. When you shut your eyes, what do you look like?
? Like this, but louder | quist_q=louder friend_quist=1
  quist: That I can do. Louder has several pages. [nod]
? Like my mother | quist_q=mum friend_quist=2
  /1
  quist: I met your mother once. On a staircase. I had to sit down. There's no page for that, I'm afraid. One is issued with it. [surprise]
? Like nobody's business | quist_q=own rep=2 friend_quist=1
  quist: Excellent. Then go away, and come back when it's yours. [laugh]
+quist_asked
`.replace(/\n## ves_wit hang night\n@right vesna idle\nvesna: x\n/, '\n'));
SCENES5.paz_loan.beats[0] = ['put', 'paz', 'left', 'think_down'];

// ================================================================================ PRIVATE CLIENTS
/** One evening each: the welcome, the rule, what he or she says to each answer, the offer at the door and what it is worth. */
const CLIENT = {
  holt: { set: 'mansion', n: 'Mr. Holt', pay: 900, hi: "Twelve looks, one chair, no music unless I ask for it. I'm told you improve a room.", ask: "I'll put it plainly. If you dance with me between the looks, properly, close, a hand on the waist, I pay twice. If you'd rather keep the carpet between us, I pay half. I'm buying an evening. I'd like to be in it.", close: "Thank you. My wife used to lead. I've been standing still for nine years.", cold: "As you like. Half, then. I'm a fair man. I'm only fair in one direction.", pole: "The brass one? The last owner put that in. I've been hanging my coat on it. ...Full price. Good Lord. Full price.", offer: "Stay the night. There's a house in Cannes that needs opening once a year. Two friends of mine would like to know you. They buy whole evenings, too.", perk: 'The house in Cannes, and two telephone numbers on thick paper.', yes: "Coffee, no questions, and a car with the heating on. He'd written the two numbers himself. His hand shook a little.", no: "Quite right. I'd have been disappointed. I'd have got over it by Tuesday, but I'd have been disappointed.", paz: "A sister? With the same shoulders? You interest me. Does she talk as much?" },
  varga: { set: 'mansion', n: 'Mr. Varga', pay: 1100, hi: 'There are nine rules. Shoes stay on. Nobody laughs. Rule three is that nobody asks about rule four.', ask: 'Rule five. The model may refuse to dance with the host. Then the fee is one half. If she does not refuse, one hand in mine, one on the shoulder, no nearer than I say and no further than you say, the fee is two.', close: 'You are counting under your breath. So am I. It is the first evening in this house that comes out even.', cold: 'Rule six. The host does not sulk. ...It is a difficult rule.', pole: 'There is no rule about that. There was never a need. I shall have to write one. Go on. Full fee. I am writing.', offer: 'Rule nine. The model may stay. If she does, my name opens four doors that have no handles on the outside.', perk: 'Four doors without handles.', yes: 'He made the bed himself, like a soldier. On the pillow lay a card with four addresses and no names.', no: 'It is the correct answer. Nobody has ever given it. I shall have to move the ninth rule to the tenth.', paz: 'Two of you. I have rules for one. It will take me until Friday.' },
  odile: { set: 'penthouse', n: 'Madame Sarr', pay: 1300, hi: "Come in, take the light by the window. I collect pictures. I've found it's cheaper to collect the evening they were taken.", ask: "I'm going to be greedy. Walk for me, and I'll be a perfect audience, and you'll have half, because a perfect audience is dull. Or dance with me, one arm round my neck, as if it were four in the morning, and I'll double it.", close: "There. That's the picture. Nobody took it. Those are the only ones I really own.", cold: "From across the room, then. You're quite right, the frame's part of it. Half. I'll sulk beautifully.", pole: "You found the pole behind the Giacometti. Nobody finds that. Take your bow, darling, and the whole fee.", offer: "It's late, it's raining, and I've got a bath the size of Belgium. Stay. On Friday I have lunch with the three women who decide who gets asked to things.", perk: 'Three women who decide who gets asked to things.', yes: "She'd drawn me asleep. It was a kind drawing. Under it she'd written a telephone number and the word 'lunch'.", no: "Of course. Take the umbrella. No, the good one. I'd like something of mine to have been held.", paz: "Bring her to lunch, not to supper. ...Oh. You meant supper. Does SHE know you meant supper?" },
  viktor: { set: 'mansion', n: 'Viktor Baranov', pay: 1500, hi: 'In my house guests drink first and are beautiful second. You may choose the order.', ask: 'I have a bear, a lake and a bad back. Dance with me, close, slowly, because of the back, and I pay double. No? Then half. I like a yes. I respect a no. I pay for the yes.', close: 'You smell of snow. My first wife smelled of snow. She was from Sochi, so I never understood it.', cold: 'Good. A spine. I will tell everybody. I will pay half and tell everybody.', pole: 'My nephew installed this. I told him, Boris, nobody will ever use it. BORIS! COME AND SEE! Full price! For Boris also!', offer: 'Stay tonight. There is a fire. Tomorrow I say one word to the Winter House, and the word is your name.', perk: 'One word at the Winter House.', yes: 'In the morning there was a fur over my feet, a samovar, and the bear was looking in at the window. He waved. Viktor, not the bear.', no: 'My daughter would have said the same. I would have thrown him out of the house for asking. ...I throw myself out. Good night.', paz: 'Two Reyes! Bring her! We will need a bigger lake!' },
  tanabe: { set: 'penthouse', n: 'Mr. Tanabe', pay: 1500, hi: 'Please. I speak on one evening in the year. It is this one. Forgive me if I am out of practice.', ask: 'I would like to dance. I have learned it from a book. If you would allow my hand on your back, it is worth twice. If you would rather not, half, and I will practise with the chair again.', close: 'The book did not mention that one breathes.', cold: 'The chair is also a good dancer.', pole: '...The book did not mention this at all. The full fee. And I would like to know the name of a better book.', offer: 'The guest room has a view of four trains. If you stayed, I would be able to use up all my words. I would also speak to Rei Kanda. She has waited eleven years for me to speak.', perk: 'A word from a man who has none to spare.', yes: 'He talked until five. About trains, mostly. At six he bowed and was silent again. He looked much lighter.', no: 'Of course. I shall say the rest of it to the trains. Good night. That is my last word. ...That was.', paz: 'A sister. I have a brother. We have not spoken since the spring of one particular year. Neither of us has noticed.' },
  sterling: { set: 'hollywood', n: 'Sterling Pike', pay: 1700, hi: "Baby! Mi pool es tu pool! It's shaped like me! From above! You'll have to take my word for it!", ask: "Here's the deal, and it's a great deal, I wrote it. Slow dance by the pool, cheek to cheek, double. Hands-off, artistic, very classy, half. I'm a feelings guy.", close: "You know who else danced with me right here? Nobody! Nobody did! I'm having a MOMENT!", cold: "Classy. Half. I respect it. I'm hurt, but it's a respectful hurt, you can hear it in my voice.", pole: "That's for the UMBRELLA! That's a structural umbrella pole! ...Full price! Somebody get me a writer! That's the END OF ACT TWO!", offer: "Stay over. I'll make eggs. I also, unrelated, very related, decide on Friday who's in the picture.", perk: "A chair with her name on it. On the back. In tape.", yes: "He did make eggs. They were terrible. My name was on a chair by noon, in white tape, spelled nearly right.", no: "No, that's... yeah. That's good. My therapist's going to love you.", paz: "There's a SEQUEL?" },
  aurelio: { set: 'mansion', n: 'Don Aurelio', pay: 1500, hi: 'Welcome to the hacienda. Every room is open to you except one. Everybody asks about the one.', ask: 'Do me the honour of a danzón. It is danced close, and very slowly, so that nobody spills the past. For that I pay double. If you prefer to be admired from the arcade, half.', close: 'In the mirror there are three of us. Do not look. She only comes when there is music.', cold: 'As the lady wishes. Half. The house will be offended. A door may slam. It is only the house.', pole: 'That is the pillar of Saint Barbara! ...She has not fallen on you. She must be amused. The whole fee, and a candle.', offer: 'Stay until the cock crows. I will open the locked room, and I will speak to the family that owns eleven theatres.', perk: 'Eleven theatres, and the locked room.', yes: 'There was nothing in the locked room but a chair, a window and a dress that was exactly my size. It was a hundred years old.', no: 'She also said no. That is why the room is locked. Go with God, and mind the third step.', paz: 'Sisters. The house likes sisters. It gets so few.' },
  americo: { set: 'rio', n: 'Seu Américo', pay: 1400, hi: "I'm eighty-one! I pay for the feathers! In return, once a year, somebody shows ME the feathers!", ask: "Dance with an old man! Hold on to me, one of us will need it! Double! If you're shy, half, and I'll clap from here, I've a very good clap!", close: "My heart! No, no, it's fine, it's only BEATING! It had forgotten!", cold: "Half, then! Listen to this clap, though! That's sixty years of clapping!", pole: "The awning pole! She's going up the AWNING! Full price! Somebody hold the coconuts!", offer: "Stay for the sunrise! I'm eighty-one, meu bem, I mean the SUNRISE! We sit, we eat mango, I tell the school you're the one!", perk: 'The voice of the man who pays for the feathers.', yes: "We ate nine mangoes and watched the sun come up behind the Sugarloaf. He fell asleep on my shoulder with his hat on. It was the best night anybody ever offered me.", no: "Go, go, dance! The sun comes up without me every day, it's never complained!", paz: "Bring her! Bring your MOTHER! ...Is there a mother?" },
  harlan: { set: 'penthouse', n: 'Harlan Crewe', pay: 2200, hi: "I own the lift you came up in. I listened to you hum. You were flat. I'd like you to keep the coat on until I've sat down.", ask: "I negotiate for a living, so I'll skip it. Dance with me, close enough that I can stop thinking, and it's double. Keep your distance and it's half. The door isn't locked. I own the door. It isn't locked.", close: "Forty-one seconds without a number in my head. Write that down. No. Don't.", cold: "Half. You didn't even pause. I've got a board of nine who'd have paused.", pole: "That's a sprinkler main. That's load-bearing. That's... all right. Full. I'm having it insured.", offer: "There's a room with a view of the park. In the morning I'll buy a building and put your face on it. That isn't a line. I've a building in mind.", perk: 'A building, and what hangs on it.', yes: "He slept nine hours. His assistant cried. He never had before. By noon there was scaffolding on Forty-Second Street.", no: "Good. I'd have respected the yes. I'd have hired the no. Come and see me when you're tired of shoes.", paz: "What's her rate? No. Wrong question. What's she afraid of? ...Nothing? Send her." },
  gu: { set: 'shanghai', n: 'Mr. Gu', pay: 2000, hi: 'I have never been told no. In any language. I employ nine interpreters, and they have all been too polite to mention it.', ask: 'You will dance with me. ...My interpreter suggests that this is a question. Would you? Close, one song. Twice the fee. Otherwise half. He says I must also say please.', close: 'So this is how it is when somebody agrees. I had thought it was always like this. It is not at all like this.', cold: '...What was that word? "No". Interesting. Half. Say it again, please. Slowly. I am writing it down.', pole: 'That column is from the Ming dynasty. My interpreter has fainted. I will pay the whole fee, and he will have the week off.', offer: 'Remain until morning. I will tell the Bund that you exist. At the moment only I have been informed.', perk: 'The Bund has been informed.', yes: 'He asked me to say no to him over breakfast. Tea? No. Toast? No. He was delighted. He was a different man by the second egg.', no: 'Twice in one evening! Wonderful. Bring the car for the lady. Bring TWO cars.', paz: 'Does she also say it? The word? Bring her.' },
};
export const CLIENTS = CLIENT;
const L = (id, t, g) => ['say', id, t, ...(g ? [g] : [])];
/** The two scenes every private client has: the welcome (pv_) and the offer at the door (pn_). */
export function evenings(list, to) { for (const [id, c] of Object.entries(list)) {
  const seat = 'right';
  to['pv_' + id] = { set: c.set, time: 'night', beats: [['put', id, seat, 'idle'], ['enter', 'me', 'mid', 'offL'], ['cam', 'wide'], ['music', 'soft'], L(id, c.hi), ['cam', 'two', id], L(id, c.ask, 'explain'), ['cam', 'close', 'me'], ['think', 'It is a dance. It stops when I stop. I have the good shoes on, and the door is behind me and to the left. I always look where the door is.'], ['choice', [
    { t: 'Dance with them, close. Double.', fx: { pv: 'close', heat: 6, charm: 1 }, beats: [['do', 'me', 'slow_dance', id], ['cam', 'orbit', 'me'], ['wait', 2.4], L(id, c.close, 'shy')] },
    { t: 'Keep the carpet between us. Half.', fx: { pv: 'cold', rep: 2 }, beats: [['do', 'me', 'proud'], L(id, c.cold, 'shrug')] },
    { t: 'No hands. But I do know what that pole is for.', fx: { pv: 'pole', fame: 1 }, beats: [['do', 'me', 'flirt'], ['fx', 'spotlight'], L(id, c.pole, 'surprise')] },
  ]]] };
  to['pn_' + id] = { set: c.set, time: 'night', beats: [['put', id, 'right', 'think'], ['put', 'me', 'mid', 'idle'], ['cam', 'two', id], ['music', 'soft'], L(id, c.offer, 'talk'), ['cam', 'close', 'me'], ['choice', [
    { t: 'Stay the night', fx: { pv_night: 'yes', ['night_' + id]: 'yes' }, beats: [['do', 'me', 'hold_hands', id], ['wait', 1], ['fx', 'fade'], ['narr', c.yes], ['set', { whisper: 1, rep: -7, brands: -1, heat: 14, charm: 1, fame: 1 }], ['narr', `What it opened: ${c.perk} What it closed: two houses with clean windows have stopped returning calls.`]] },
    { t: 'Thank you, no. The car, please.', fx: { pv_night: 'no', ['night_' + id]: false, rep: 4, brands: 1 }, beats: [['do', 'me', 'nod'], L(id, c.no), ['think', 'The word went down in the lift ahead of me. By the morning somebody with clean windows had heard it.']] },
    ...(c.paz ? [{ t: 'I have a sister. She might like the walking.', if: { paz_here: true, paz_gone: false, paz_war: false, ['pazfor_' + id]: false }, fx: { pv_night: 'paz', ['night_' + id]: 'paz', ['pazfor_' + id]: true, pv_name: c.n, paz_offer: id }, beats: [L(id, c.paz, 'think')] }] : []),
  ]]] };
} }
evenings(CLIENT, SCENES5);
/** The evening with both of them: paid for two. */
SCENES5.pv_both = { set: 'mansion', time: 'night', beats: [['put', 'paz', 'left', 'hip'], ['put', 'me', 'right', 'proud'], ['cam', 'wide'], ['music', 'bar'], L('paz', "Two of us, one carpet. Which of us is the good one?"), L('me', "Whoever gets to the olives last.", 'laugh'), ['do', 'paz', 'proud'], ['fx', 'flash'], ['wait', 1.2], ['narr', 'They walked it like a card trick: first the one, then the other, then nobody could say which had been which.'], ['set', { friend_paz: 1, paz_need: -1, paz_skill: 1 }], ['if', { paz_uneasy: true }, [L('paz', "I kept looking for the door. You'd told me where it was. That helped.", 'shy'), ['set', { paz_uneasy: false }]], [L('paz', "He clapped in the wrong places. I bowed in the wrong places. It evened out.", 'laugh')]]] };

// ================================================================================ WHEN PAZ GOES OUT WITH ONE OF HERS
const TWO_OF = { mateo: ["She laughed at my shelf. You never laughed at my shelf.", "I thought it was you, from the back. Then it wasn't. And I stayed anyway. That's the bit I can't sand off."], emily: ["She asked me what the clutch does. Nobody asks what the clutch does!", "I've drawn you both. On the same page. It's a very bad page."], leo: ["Darling, one meets a second volume. One simply reads on.", "She corrected my French. It was wrong for thirty years."], dario: ["Two sisters, one trumpet. It's a very old song.", "I play for one, the other one's in the room. What do I do? I play louder."], otis: ["Same bone. Different weather. I went out in the weather.", "Took her picture. Didn't put the camera down in time."], quist: ["I am a scientist. I observed a tendency. The tendency brought me a swan.", "I have no drawing for this."], bruno: ["There are TWO of you! Nobody TOLD me! I'm only a man with a telephone!", "She called me 'Brunito'. I bought a HAT!"], ottilie: ["She held the pins and hummed. I've not been hummed at since the last century.", "I am sixty. I had one summer left in the drawer, and I appear to have cut it twice."], paloma: ["She wasn't seasick. I was. She held the bucket. One forms a view.", "I only have the one yacht, my dear. I had assumed one would need only the one Reyes."], cassandra: ["She walked in the way I walked in, once. Before him. I wanted to warn her. Then I wanted to stay.", "I am not proud. I'm well dressed."], imani: ["She fell on her face and got up and did it again. You know what that does to me.", "I said 'again' to the wrong sister."], vesna: ["She folded me a swan. I counted its folds. There were twelve.", "I do not know how to count this."] };
for (const [id, [a, b]] of Object.entries(TWO_OF)) {
  const love = 'love_' + id;
  SCENES5['two_' + id] = { set: 'cafe', time: 'evening', beats: [['put', 'paz', 'left', 'flirt'], ['put', id, 'right', 'laugh'], ['cam', 'wide'], ['music', 'tense'], ['enter', 'me', 'mid', 'offL'], ['do', 'paz', 'surprise'], ['if', { paz_tells: true }, [L('paz', "I was going to tell you. I'm telling you. It's been two dinners and a boat.", 'plead')], [L('paz', "...You said Thursday. You were at work until THURSDAY.", 'shy')]], ['cam', 'close', id], L(id, a, 'shy'), ['cam', 'close', 'me'], ['think', 'I taught her how to come through a door. I never said which doors.'], ['choice', [
    { t: 'We can share. Tuesdays yours, Fridays mine. Nobody lies.', fx: { ['share_' + id]: true, two_end: 'share', friend_paz: 2, heat: 6 }, beats: [['do', 'paz', 'surprise'], L('paz', "Can you DO that?"), L('me', "We shared a bath, a coat and chickenpox. I'll buy a calendar.", 'laugh'), L(id, "I... yes. I'd need a very clear calendar.", 'nod'), ['set', { [love]: 1 }]] },
    { t: "You choose, then. Out loud. Now.", fx: { two_end: 'choose' }, beats: [['do', id, 'think_down'], L(id, b, 'think'), ['go', 'pick_' + id]] },
    { t: "Paz. You, me, a stage. The better one gets the evening.", fx: { two_end: 'duel', two_who: id }, beats: [['do', 'paz', 'proud'], L('paz', "Pole or carpet?", 'flirt'), L(id, "Do I get a say in this?", 'surprise'), L('me', "You get a chair.")] },
    { t: 'Take them, love. Be happier with it than I was.', fx: { two_end: 'gave', friend_paz: 4, parted: id, rep: 1 }, beats: [['do', 'me', 'hug', 'paz'], ['exit', 'me', 'offL'], ['think', 'It was quite easy. That was the part that hurt.']] },
  ]]] };
  SCENES5['pick_' + id] = { set: 'cafe', time: 'evening', beats: [['put', 'paz', 'left', 'think_down'], ['put', id, 'right', 'think_down'], ['put', 'me', 'mid', 'crossed'], ['cam', 'close', id], ['music', 'sad'], ['wait', 1.4], ['if', { [love]: '>=4' }, [L(id, "It's you. It was you when I walked in. She only had your way of holding a glass.", 'shy'), ['do', 'me', 'hold_hands', id], L('paz', "Right. Good. I'll just... finish the chips.", 'cry'), ['set', { [love]: 2, friend_paz: -2, two_done: true }], ['think', 'I won. There was a chair where my sister had been. It was still warm.']],
    [L(id, "She asked me how my day was. Every time. I'm sorry. I hadn't noticed that you didn't, until she did.", 'think_down'), ['do', 'paz', 'surprise'], ['set', { parted: id, friend_paz: 1, two_done: true, ['paz_with']: id }], ['do', 'me', 'nod'], ['think', "That's a fair reason. I hate a fair reason."]]]] };
}
SCENES5.duel_won = scenes(`## a club night
@right paz applaud
>mid me offL
#two paz
%bar
paz: All right. ALL RIGHT. That was disgusting. Take them. Take the chips as well. [laugh]
? Halve the chips | friend_paz=1
  *me side_hug paz
? Take a bow | fame=1 charm=1
  *me proud
  !confetti
`).a;
SCENES5.duel_lost = scenes(`## a club night
@right paz proud
>mid me offL
#two paz
%bar
paz: I'd say I'm sorry, but I practised that sentence and it kept coming out as "ha". [laugh]
? "You were better. You were really, really better." | friend_paz=3 rep=1
  *paz hug me
? "Best of three" | friend_paz=1
  paz: Tomorrow. I'm on a DATE. [flirt]
`).a;

// ================================================================================ TWO MORE WAYS FOR IT TO END
Object.assign(SCENES5, scenes(String.raw`
## end_sisters atelier evening
@left paz explain
@backR mum sit_sew
@right vesna write
>mid me offL
#wide
%soft
-- Three years later. A door in Port Amparo, between the bakery and the bar. The paint on it is still a bit wet, because they can't agree on the colour.
paz: It says REYES & REYES. Which one's first?
me: You are. Alphabetical. [laugh]
paz: They're the SAME WORD. [laugh]
#two paz
-- They take eleven girls a year. Nobody is weighed. Everybody reads page nine out loud, standing up.
vesna: The new one is late by four seconds. I find that promising. [nod]
{paz_path=charm}
paz: Lesson one: smile first. Lesson two: know what the smile costs. I teach lesson two. I paid for it. [proud]
{else}
{paz_path=own}
paz: I did the room. There's one thing in it they don't expect. They always open their faces. [shy]
{else}
paz: Lesson one is the biscuit. There isn't always one. We always have one. [laugh]
{/}
{/}
{nico_done=!two7}
paz: There's a boat in the harbour that's called Paz. He's never dared to paint over it. [laugh]
{/}
#close mum
mum: You've hung the coats too close. They'll quarrel. [point]
*mum hug me
{mum_cover}
-- On the wall behind the till there's a cover. It's not of either of them. Men come in for matches.
{/}
>backL tess offL
tess: There's a girl outside. She's been walking up and down for an hour. She's got terrible shoes. [point]
#two paz
paz: Is it you or me who goes?
? "You go. You're the good one." | friend_paz=1 fin_paz=goes
  <offL paz
  (I watched her through the glass. She did the thing with the hand. She put her head on one side. And the girl's face opened.)
? Go out together | friend_paz=1 fin_paz=both
  *me link_arms paz
? Let Mum go | friend_mum=1 fin_paz=mum
  *mum proud
  -- The girl saw Marisol Reyes come through the door in the red dress, and she dropped her sandwich.
#wide
paz: Remember when I had eleven dollars and a swan?
me: You've still got the swan.
paz: It's on the books. It's an asset. [proud]
*me hug paz
!hearts
/1.6
(Two names on a door. From a distance it looks like one word, said twice, so that nobody can miss it.)
!fade

## end_paz airport night
@right gus phone
>mid me offL
#wide
%sad
-- Four years later. Gate eleven. Every screen in the building is showing the same face, and it isn't hers.
(PAZ REYES. Just like that. They don't even say what it's for. It's for being Paz Reyes.)
gus: That's your sister! On the TELLY! On ALL the tellies! [point]
me: I know, Gus. She's been up there since the duty-free. [laugh]
#close me
{paz_war}
-- They hadn't spoken since the club. They'd sent flowers to each other's shows, without a card, every time. Both of them knew the florist.
{else}
-- Nina had given her the big door herself. She'd held it open, and smiled, and then stood there for quite a while with her hand on the handle.
{/}
(I do two shows a year. I teach on Wednesdays. I sleep. It's a very nice life. It fits. I check the hem now and then, for the red thread.)
!phones
>left paz offL
#two paz
paz: Don't turn round. There are forty of them behind the pillar. I said I needed a sandwich. [whisper]
? Turn round | fin_paz=turned
  *me surprise
  me: You're thin. [cry]
  paz: YOU'RE thin. [cry]
? "Which half do you want?" | fin_paz=half
  /1.2
  paz: ...The good one. [cry]
*me hug paz
#orbit me
/1.8
{paz_war}
paz: I kept every flower. I had to rent a room for them. [cry]
me: Damn. I only pressed mine. [laugh]
{else}
paz: It's so loud up there. You never said how loud it was.
me: You never asked. You were waving. [laugh]
{/}
paz: I've got eleven days off. It's the first time in three years. I thought I'd fold something. [shy]
? "Mum's got the kettle on" | fin_paz=home
  gus: I've brought the VAN! [cheers]
? "I've got a bath. You can wear the hat." | fin_paz=bath
  *paz laugh
#wide
-- They missed the photographers by a whole car park. In the van there was a towel. By the harbour lights it was a swan.
paz: That's MY SISTER, I used to shout. At the Norwegians.
me: I know.
paz: You don't. I still do it. [shy]
!hearts
!fade
(The other Miss Reyes, they call me now. I looked it up. It's a very good part.)

## coda_sisters loft night
@left paz sit
@right me sit
#two paz
%soft
paz: What colour did we say for the door?
me: Red.
paz: On the inside. [laugh]
!fade

## coda_paz home morning
@seatA mum sit_cross
@left paz laugh
@right me laugh
#wide
%soft
mum: Eleven days, she says. She's brought four suitcases. I can count, you know. [laugh]
!fade
`));
SCENES5.end_sisters.beats[1] = ['put', 'mum', 'backR', 'write'];

/** The two new doors in the last scene of the story. */
export const LAST_DOOR = [
  { t: "A door with two names on it. Mine and Paz's.", if: when('paz_here friend_paz>=8 !paz_war !paz_gone'), fx: { fin: 'sisters' }, beats: [['fx', 'phones'], ['say', 'me', "Paz? Wake up. What colour would you paint a door?", 'call'], ['think', 'She said red. Then she said: on the inside.']] },
  { t: 'Give the big door to Paz', if: when('paz_here paz_star>=2'), fx: { fin: 'paz' }, beats: [['do', 'me', 'think'], ['think', "They want a Reyes. They've only ever asked for the surname. I know somebody who walks as if she were coming back."]] },
  { t: "It's already hers. She took it while I was looking.", if: when('paz_here paz_war'), fx: { fin: 'paz' }, beats: [['do', 'me', 'shrug'], ['think', 'My little sister. She learned every door I ever showed her.']] },
];
export const ENDINGS5 = [
  { id: 'sisters', n: 'Two Names on the Door', scene: 'end_sisters', need: { fin: 'sisters' }, hint: 'Somebody arrives with a suitcase and a swan. Give her the good half of the sandwich.' },
  { id: 'paz', n: 'The Other Miss Reyes', scene: 'end_paz', need: { fin: 'paz' }, hint: 'Teach her every door you know. Then see who walks through.' },
];

// ================================================================================ WHAT HAPPENS WHEN
/** Stories that go on by themselves, each in its own order: the next one of a line comes when its turn has come. [scene, need, days since the last one] */
export const LINES = {
  paz: [['paz_arrive', 'done:m_debut', 0], ['paz_mum', 'paz_here', 1], ['paz_advice', 'paz_here done:m_swoonly', 1], ['paz_loan', 'paz_told', 2], ['paz_nico', 'paz_told done:m_neon', 2],
    ['paz_door', 'paz_path=charm', 2], ['paz_shift', 'paz_path=work', 2], ['paz_swan', 'paz_path=own', 2], ['paz_three', 'done:m_rooftop !paz_gone !paz_war', 2], ['paz_client', 'paz_worked chapter>=4 !paz_gone !paz_war', 2], ['paz_vane_race', 'paz_vane=race', 1], ['paz_debt_back', 'paz_debt=half paz_worked', 3], ['paz_poster', 'paz_star>=1 chapter>=5', 2], ['paz_future', 'chapter>=5 !paz_gone !paz_war friend_paz>=5', 2]],
  nico: [['nico_gift', 'met_nico', 2], ['nico_dinner', 'nico_one !nico_done', 3], ['nico_happy', 'nico_two !nico_done', 2], ['nico_week', 'nico_three affair_nico !nico_done', 2], ['nico_silent', 'nico_four affair_nico !nico_done', 3], ['nico_found', 'nico_done=silent', 6]],
  hurt: [['paz_gone_home', 'paz_gone', 2], ['paz_war1', 'paz_war', 2]],
  vesna: [['ves_dawn', 'done:m_neon friend_vesna>=1', 1], ['ves_flat', 'ves_1', 3], ['ves_ice', 'ves_2', 3], ['ves_sick', 'ves_3', 3], ['ves_shop', 'ves_4', 2], ['ves_mother', 'ves_4', 3], ['ves_promise', 'ves_5 chapter>=5', 3], ['ves_heart', 'ves_5 friend_vesna>=6 !hurt_vesna', 3]],
  work: [['adv_imani', 'done:m_atelier1', 1], ['work_lift', 'done:m_swoonly', 2], ['adv_lexi', 'done:m_beach', 2], ['work_imani', 'done:m_atelier2', 2], ['adv_cass', 'chapter>=4', 1], ['adv_quist', 'adv_moscow adv_la', 2], ['work_party', 'chapter>=4', 2], ['work_imani2', 'love_imani>=1', 3], ['adv_ottilie', 'chapter>=5', 1]],
  mum: [['mum_suitors', 'paz_here done:m_atelier1', 3], ['mum_star', 'mum_danced done:m_mum', 2]],
};
for (const l of Object.values(LINES)) l.forEach((s, i) => { l[i] = { scene: s[0], need: when(s[1]), gap: s[2] }; });

const J = (s) => facts(s);
/** Work that comes with the new people. */
export const MISSIONS5 = [
  { id: 's_teach', ch: 2, n: 'Two Hips, One Working', by: 'imani', type: 'class', brief: 'Paz wants to learn the poses. Imani watches. Nobody mentions the stick.', need: when('paz_told'), before: 'paz_teach', goal: { teach: 'fashion', combo: 3 }, reward: J('friend_paz=1 paz_skill=2 energy=-12'), opt: 1 },
  { id: 's_first', ch: 2, n: 'The Small One Speaks', by: 'cass', type: 'shoot', brief: 'Get Paz through one door: a first picture, side by side.', need: when('paz_told friend_paz>=2 done:s_teach'), before: 'paz_first', after: 'paz_after', goal: { shots: 5, brief: ['glamour', 'action'], score: 50, with: ['paz'] }, reward: J('cash=260 fame=1 paz_skill=1 energy=-14'), unlock: ['duo:paz'], opt: 1 },
  { id: 's_show', ch: 3, n: 'Reyes and Reyes', by: 'ottilie', type: 'dance', brief: 'The two of you open a night at the Neon. Same step, other foot.', need: when('paz_worked !paz_gone !paz_war'), goal: { set: 'club', steps: 'dance_club', moves: 14, score: 54, with: ['paz'] }, reward: J('cash=520 fame=3 friend_paz=1 paz_star=1 paz_need=-1 energy=-18'), opt: 1 },
  { id: 's_duel', ch: 2, n: 'In These Shoes', by: 'paz', type: 'dance', brief: 'You, your sister, and a brass pole. The whole club has gone very quiet.', need: when('paz_duel paz_war'), after: 'paz_duel_won', afterFail: 'paz_duel_lost', goal: { set: 'club', steps: 'dance_pole', moves: 12, score: 58, with: ['paz'], against: 1 }, reward: J('fame=2 energy=-16'), opt: 1 },
  { id: 'g_reyes', ch: 3, n: 'The Sisters, Please', by: 'leo', type: 'shoot', brief: 'They ask for both of you now. They pay for one and a half.', need: when('paz_worked !paz_gone !paz_war'), goal: { shots: 5, brief: ['glamour', 'couples'], score: 52, with: ['paz'] }, reward: J('cash=420 fame=1 friend_paz=1 paz_skill=1 paz_need=-1 energy=-16'), opt: 1, gig: 1 },
  { id: 'g_clean', ch: 3, n: 'A House with Clean Windows', by: 'ottilie', type: 'show', brief: 'Linen, white walls, and a client who has made enquiries. The answers pleased her.', need: when('brands>=1 rep>=55'), goal: { venue: 2, rivals: 2, stars: 3 }, reward: J('cash=1100 rep=2 run=1 fame=1 energy=-18'), opt: 1, gig: 1 },
  { id: 'g_whisper', ch: 3, n: 'By Word of Mouth', by: 'bruno', type: 'dance', brief: 'No poster, no name on the door. They heard of you from somebody who does not usually talk.', need: when('whisper>=1'), goal: { set: 'mansion', steps: 'dance_show', moves: 12, score: 55 }, reward: J('cash=1500 heat=8 energy=-18'), opt: 1, gig: 1 },
];
export const CHARM5 = [];
export const NEED5 = { friend_paz1: when('paz_told !paz_gone !paz_war'), friend_paz2: when('friend_paz>=3 !paz_gone !paz_war'), friend_paz3: when('friend_paz>=5 !paz_gone !paz_war') };
