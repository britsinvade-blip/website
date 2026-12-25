// Facts about the game, taken from the iOS app's source (version 2.0.2). Change them here, then run build.mjs.
export const SITE = 'https://firesandladders.tayloriellos.co.uk';
export const STORE = 'https://apps.apple.com/app/fires-and-ladders/id6755175089';
// App Store Connect counts installs by campaign (ct). pt is the Tayloriellos provider token, the same one the other apps use.
export const storeLink = where => `https://apps.apple.com/app/id6755175089?pt=308593&ct=web_${where}&mt=8`;
export const VERSION = '2.0.2';
export const UPDATED = '2026-12-25';

export const boards = [
  ['harbour', 'Harbour Rescue', 'Fireboats take on a blazing cargo ship.', 'Epic'],
  ['downtown', 'Downtown Blaze', 'A tower fire lights up the skyline.', 'Rare'],
  ['wildfire', 'Hillside Wildfire', 'Air tankers battle flames above the city.', 'Rare'],
  ['bridge', 'Bridge Rescue', 'A helicopter rescue at sunset.', 'Epic'],
  ['blizzard', 'Blizzard Response', 'Rescue crews in a city snowstorm.', 'Rare'],
  ['firehouse', 'Firehouse Rollout', 'Sirens on as the engines roll out.', 'Rare'],
  ['night-city', 'Night City', 'The classic: a city at night. Yours from the start.', 'Free'],
];

export const pieces = [
  ['woman_1', 'Firefighter', 'Male or female, in four skin tones', 'Free'],
  ['fireEngine', 'Fire Engine', 'Ready to roll', 'Free'],
  ['sirenLight', 'Siren Light', 'Impossible to miss', 'Free'],
  ['fireExtinguisher', 'Extinguisher', 'Always to hand', 'Free'],
  ['ladder', 'Ladder', 'Well, naturally', 'Free'],
  ['axe', 'Fire Axe', 'For stubborn doors', 'Free'],
  ['dalmatian', 'Dalmatian', 'The station’s best friend', 'Rare'],
  ['helicopter', 'Air Rescue', 'Straight to the roof', 'Epic'],
  ['fireBoat', 'Fireboat', 'Water cannons from the harbour', 'Rare'],
  ['hydrant', 'Hydrant', 'Always on the corner when you need it', 'Common'],
  ['stationBell', 'Station Bell', 'Polished brass from the firehouse', 'Common'],
  ['helmet', 'Gold Helmet', 'A gleaming gold leather helmet', 'Legendary'],
];

export const modes = [
  ['Classic', 'The standard game: four ladders, four fires, first to 100 wins.', 'Your first game, and most games after it.', '2 to 6', 'Free'],
  ['Quick Shift', 'Everyone starts on square 31, so the race is shorter.', 'Bedtime, or five spare minutes.', '2 to 6', 'Common'],
  ['Ladder Frenzy', 'Six ladders and only two fires.', 'Little ones who hate going backwards.', '2 to 6', 'Rare'],
  ['Chance Chaos', 'Twice as many chance squares.', 'Anyone who likes a plot twist.', '2 to 6', 'Rare'],
  ['Marathon', 'Two laps: reach 100, then go round again.', 'Long journeys and rainy afternoons.', '2 to 6', 'Rare'],
  ['Hot Zone', 'Six fires and three ladders, but everyone starts in a fireproof suit.', 'Players who say it’s too easy.', '2 to 6', 'Epic'],
  ['Team Up', 'Red Watch against Blue Watch. The first piece home wins it for the whole team.', 'Mixed ages: pair a grown-up with a beginner.', '4 to 6', 'Epic'],
  ['Storm Mode', 'The wind spreads a new fire every two rounds.', 'Brave crews only.', '2 to 6', 'Legendary'],
];

export const packs = [
  ['Classic Deck', 'Twelve cards you have from your first game.', [
    ['swapPlaces', 'Swap Places!', 'Swap places with another player of your choice.'],
    ['rollSixToContinue', 'Stuck!', 'Radio malfunction! Roll a 6 to carry on playing.'],
    ['shortcut', 'Shortcut Found!', 'You’ve found a shortcut. Move forward 20 spaces.'],
    ['goBack10', 'Wrong Turn!', 'Wrong direction! Move back 10 spaces.'],
    ['skipNextTurn', 'Equipment Check', 'Equipment check required. Skip your next turn.'],
    ['moveToNearestLadder', 'Quick Route!', 'Emergency route! Move to the nearest ladder behind you.'],
    ['freeRollAgain', 'Lucky Break!', 'Extra energy boost! Roll again straight away.'],
    ['advanceTo50', 'Helicopter Lift!', 'Advance to square 50, if you’re behind it.'],
    ['fireproofSuit', 'Fireproof Suit!', 'Suit up! The next fire you land on can’t touch you.'],
    ['ladderAhead', 'Ladder Spotted!', 'Dash ahead to the next ladder on the board and climb it.'],
    ['adrenalineRush', 'Adrenaline Rush!', 'Move forward again by the number you just rolled.'],
    ['fireDrill', 'Fire Drill!', 'The alarm sounds! Every other player heads back 5 spaces.'],
  ]],
  ['Rescue Pack', 'Rescues, ropes and a cat up a tree. Won on the Callout Wheel.', [
    ['catInTree', 'Cat in a Tree!', 'You rescue a kitten and the crowd cheers. Roll again.'],
    ['ropeRescue', 'Rope Rescue!', 'The player in last place is hauled up to your square.'],
    ['jawsOfLife', 'Jaws of Life!', 'Move forward 3, and the next fire can’t touch you.'],
    ['searchAndRescue', 'Search & Rescue!', 'Move to the next chance square ahead.'],
  ]],
  ['Storm Pack', 'Power cuts, floods and lightning. Won on the Callout Wheel.', [
    ['powerCut', 'Power Cut!', 'The lights go out! The next player skips their turn.'],
    ['floodWater', 'Flood Water!', 'A burst main! Everyone is washed back 3 spaces.'],
    ['lightningStrike', 'Lightning Strike!', 'A new fire breaks out on the board.'],
    ['tailwind', 'Tailwind!', 'The wind is at your back. Move forward 8 spaces.'],
  ]],
  ['Station Life Pack', 'Chili cook-offs and a cheeky dalmatian. Won on the Callout Wheel.', [
    ['chiliCookOff', 'Chili Cook-Off!', 'Everyone moves forward 1. You move forward 3.'],
    ['dalmatianBoot', 'Cheeky Dalmatian!', 'The station dog steals your boot! Swap with the player just behind you.'],
    ['bellPolishing', 'Bell Polishing Duty', 'Skip your next turn, but earn a fireproof suit.'],
    ['firePole', 'Fire Pole!', 'Whoosh! Slide down the pole and go back 6 spaces.'],
  ]],
  ['Chief’s Pack', 'Earned by reaching the rank of Captain.', [
    ['chiefsOrders', 'Chief’s Orders!', 'The Chief sends the leader back 10 spaces.'],
    ['allHands', 'All Hands!', 'All hands on deck! Every player moves forward 4.'],
    ['promotion', 'Promotion!', 'Move up a whole floor: 10 spaces.'],
  ]],
];

export const ranks = [
  ['Probie', 0], ['Firefighter', 300], ['Firefighter 1st Class', 1000], ['Engineer', 2200], ['Senior Engineer', 3900],
  ['Lieutenant', 6200], ['Captain', 9100], ['Senior Captain', 12700], ['Battalion Chief', 17000], ['Division Chief', 22100],
  ['Assistant Chief', 28000], ['Deputy Chief', 34800], ['Fire Chief', 42500], ['Fire Commissioner', 51200], ['Legend', 60900],
];

export const medals = [
  ['firstAlarm', 'First Alarm', 'Win your first game'], ['hotStreak', 'Hot Streak', 'Win 3 games in a row'],
  ['notAScratch', 'Not a Scratch', 'Win without touching a single fire'], ['fullCrew', 'Full Crew', 'Play a game with 4 or more players'],
  ['cardShark', 'Card Shark', 'Draw 50 chance cards'], ['ladderLegend', 'Ladder Legend', 'Climb 100 ladders'],
  ['veteran', 'Veteran', 'Finish 25 games'], ['weekOnShift', 'Week on Shift', 'Complete the 7-day shift roster'],
  ['grandTour', 'Grand Tour', 'Win on all 7 boards'], ['captain', 'Captain’s Bars', 'Reach the rank of Captain'],
];

export const dice = [
  ['Classic Ivory', 'Ivory with fire-red pips', '#fcf5e3', '#c7291a'], ['Polished Brass', 'Like the station’s bell', '#edbd5c', '#593312'],
  ['Ice', 'Frosted blue from the Blizzard callout', '#dbf0ff', '#2673cc'], ['Siren', 'Red with flashing blue pips', '#d1241a', '#66a6ff'],
  ['Ember', 'Charcoal black with glowing pips', '#291f1c', '#ffb333'], ['Chief’s Gold', 'Win on every board to earn it', '#fff8eb', '#e6a826'],
];

export const celebrations = [
  ['Fireworks', 'The classic finale'], ['Confetti Cannon', 'A blast in every colour'], ['Water Cannon Salute', 'Two arcs of water over the winner'],
  ['Siren Party', 'Red and blue lights sweep the screen'], ['Ladder-Truck Lift', 'Climb 100 ladders to earn it'],
];

// 150,000 simulated games per row: the app's own random board generator, exact finish on, no chance cards.
export const odds = [ // players, average rolls, average rounds, middle 80% of games, first player's win %, last player's win %
  [2, 56, 28, '36 to 79', 51.2, 48.8], [3, 75, 25, '50 to 102', 34.7, 32.2], [4, 93, 23, '64 to 124', 26.3, 23.6],
  [5, 110, 22, '77 to 145', 21.1, 18.8], [6, 126, 21, '90 to 165', 17.9, 15.4],
];

export const faqs = {
  'Getting the game': [
    ['Is Fires and Ladders free?', 'Yes. It’s free to download and play, with no in-app purchases and no subscriptions. Ads pay for the game.'],
    ['Which iPhones and iPads does it work on?', 'Any iPhone or iPad running iOS or iPadOS 26.0 or later. It has its own iPad layout and works in portrait and landscape.'],
    ['Is Fires and Ladders on Android?', 'Not yet. The Android version is being tested and isn’t on Google Play. Grown-ups can <a href="/android">volunteer to test it</a>.'],
    ['How big is the download?', 'About 67 MB.'],
    ['Do I need an account?', 'No. There’s nothing to sign up for. If you’re signed in to Game Center, your wins can go on the leaderboards.'],
  ],
  'Playing': [
    ['How many people can play?', 'Two to six on one iPhone or iPad, passing it round. You can also play against the computer, or mix people and computer players.'],
    ['Can I play on my own?', 'Yes. Add one or more computer players and they’ll take their own turns.'],
    ['Does it need Wi-Fi?', 'No. It works offline, so you can play in the car, on a flight or in a waiting room.'],
    ['Is it like snakes and ladders?', 'Yes. It’s the same classic race to square 100, with fires in place of snakes. You slide down a fire hose instead of a snake. It adds chance cards, eight game modes and a fire station to build.'],
    ['Do you need the exact number to finish?', 'As standard, yes: you must land exactly on 100. Turn that off in Settings and a roll that’s too high bounces you back by the extra squares.'],
    ['Do you get another go if you roll a six?', 'No. Everyone gets one roll a turn, whatever the number. Some chance cards give you an extra roll.'],
    ['Is the board the same every time?', 'No. The ladders, fires and chance squares move to new places for each new game.'],
    ['Can we stop halfway and finish later?', 'Yes. The game saves itself and you can pick it up where you left off.'],
    ['How long does a game take?', 'It depends on the dice. In our simulation, a two-player game took 56 rolls on average and a four-player game took 93. Quick Shift mode is shorter because everyone starts on square 31.'],
  ],
  'Children': [
    ['What age is it for?', 'Anyone who can count to six. It’s rated 4+ on the App Store, and it’s fun for grown-ups too.'],
    ['Does it help children learn to count?', 'It gives them counting practice. Players count the squares and drag their own piece, and the game gently asks them to try again if the number’s wrong.'],
    ['Are there ads?', 'Yes: a banner, and an occasional full-screen ad after a game. They pay for the game, so nothing inside it costs money.'],
    ['Can my child spend money by accident?', 'Not in the game. There are no in-app purchases, and wheel spins can’t be bought.'],
    ['Is there any chat?', 'No. There’s no chat, no social feed and no way to message other players.'],
    ['Does it work with VoiceOver?', 'Yes. The iPhone and iPad game supports VoiceOver.'],
  ],
  'Unlocking things': [
    ['How do you unlock new boards and pieces?', 'By playing. Every finished game earns XP, whoever wins. New ranks and the 7-day shift roster earn spins of the Callout Wheel, and each spin wins something you don’t have yet.'],
    ['How many ranks are there?', 'Fifteen, from Probie to Legend. Legend takes 60,900 XP.'],
    ['How many chance cards are there?', 'Twenty-seven: twelve in the Classic Deck and fifteen more in four packs you unlock.'],
  ],
};
