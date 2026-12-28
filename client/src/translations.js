// The single home for all user-facing copy in Stillpoint.
// English is the complete base. Marathi overrides cover only questions,
// answer choices, instructions, feedback, tips, breathing cues and reminders.

export const LANGUAGE_KEY = 'stillpoint_language'
export const LANGUAGES = ['en', 'mr']

export const en = {
  'app.name': 'Stillpoint',
  'lang.label': 'Language',

  // Shared
  'common.back': 'Back',
  'common.next': 'Next',
  'common.finish': 'Finish',
  'common.saving': 'Saving...',
  'common.backToHome': 'Back to home',
  'common.backToHomeCapital': 'Back to Home',
  'common.tryAgain': 'Try again',
  'common.loading': 'Loading...',
  'common.level': 'Level',
  'common.accuracy': 'Accuracy',
  'common.bestLevel': 'Best level',
  'common.time': 'Time',
  'common.pauses': 'Pauses',
  'common.second': 'second',
  'common.seconds': 'seconds',
  'common.day': 'day',
  'common.days': 'days',
  'common.game': 'game',
  'common.games': 'games',
  'common.pause': 'pause',
  'common.pausesLower': 'pauses',
  'common.point': 'point',
  'common.points': 'points',
  'common.and': 'and',
  'common.questionOf': 'Question {current} of {total}',
  'common.roundOf': 'Round {current} of {total}',
  'common.secondsLeft': '{seconds}s left',
  'common.stepOf': 'Step {current} of 5',
  'common.savingResult': 'Saving your result...',
  'common.resultSaved': 'Result saved.',
  'common.couldNotSave': "We couldn't save your result.",

  // Front page, auth and header
  'front.title': 'A calmer space for your mind',
  'front.subtitle': 'Short daily games and gentle breathing to help you pause and reset.',
  'front.goHome': "Start today's session",
  'front.getStarted': "Start today's session",
  'front.logIn': 'Log in',
  'login.welcome': 'Welcome back',
  'login.subtitle': 'Log in to continue.',
  'login.username': 'Username',
  'login.usernamePlaceholder': 'Your username',
  'login.password': 'Password',
  'login.passwordPlaceholder': 'Your password',
  'login.submitting': 'Logging in...',
  'login.submit': 'Log in',
  'login.newHere': 'New here?',
  'login.createAccount': 'Create an account',
  'register.title': 'Create your account',
  'register.subtitle': "A few details and you're in.",
  'register.name': 'Name',
  'register.namePlaceholder': 'Your name',
  'register.username': 'Username',
  'register.usernamePlaceholder': 'Choose a username',
  'register.password': 'Password',
  'register.passwordPlaceholder': 'Create a password',
  'register.submitting': 'Creating account...',
  'register.submit': 'Create account',
  'register.haveAccount': 'Already have an account?',
  'register.login': 'Log in',
  'header.logout': 'Log out',
  'nav.home': 'Home',
  'nav.dashboard': 'Dashboard',
  'nav.research': 'Research',

  // Research notes
  'research.eyebrow': 'Research',
  'research.title': 'Background notes',
  'research.subtitle': 'Short notes on the background for each activity in Stillpoint.',
  'research.disclaimer':
    'You can improve at these tasks with practice. Wider real-life benefit is not proven. Not medical advice.',
  'research.sectionsLabel': 'Research sections',
  'research.colour-focus.title': 'Colour Focus',
  'research.colour-focus.0': 'Colour Focus is based on the Stroop task (J. R. Stroop, 1935).',
  'research.colour-focus.1':
    'In the game, you name the ink colour of a word while ignoring what the word says.',
  'research.pattern-recall.title': 'Mirror Path',
  'research.pattern-recall.0': 'Mirror Path trains visuospatial working memory and mental rotation.',
  'research.pattern-recall.1':
    'You remember the mirrors on the grid, then trace where a ray of light exits after bouncing off them.',
  'research.calm-math.title': 'Calm Math Sprint',
  'research.calm-math.0': 'Calm Math Sprint is mental arithmetic practice.',
  'research.calm-math.1': 'You solve short sums and choose the answer that fits.',
  'research.tower-streams.title': 'Tower Streams',
  'research.tower-streams.0': 'Tower Streams is planning and decision practice.',
  'research.tower-streams.1':
    'You choose paths and where to send troops as the island changes.',
  'research.breathing.title': 'Breathing',
  'research.breathing.0': 'Fincham et al., 2023, Scientific Reports, studied breathwork and stress.',
  'research.breathing.1': 'Our short pause was not tested.',
  'info.eyebrow': 'Research note',
  'info.ariaOpen': 'Research note for {title}',
  'info.title': 'Research note: {title}',
  'info.close': 'Close research note',
  'info.closeHint': 'Close this note to return to where you were.',

  // Choose skill and quiz
  'choose.eyebrow': 'Your journey',
  'choose.title': 'Choose your skill',
  'choose.subtitle':
    "Pick one area to focus on. You'll answer five quick questions before you begin.",
  'choose.checking': 'Checking your progress...',
  'choose.helpMeChoose': 'Help me choose',
  'choose.helpDescription': "Answer six quick questions and we'll suggest a skill.",
  'choose.howOften': 'How often is this true for you?',
  'choose.quizNote': 'This quiz is a guide, not a diagnosis.',
  'choose.backToAllSkills': 'Back to all skills',
  'choose.resultAllNever': 'All answers were Never',
  'choose.resultRecommended': 'Recommended: {skill}',
  'choose.resultTie': "It's a tie",
  'choose.allNeverHelp': "No skill scored higher. Pick whichever one you'd like to start with.",
  'choose.tieHelp': '{names} scored the same. Pick one to start with.',
  'choose.guideNote': 'This is a guide, not a diagnosis.',
  'choose.whichAnswers': 'Which answers led to this:',
  'choose.whichAnswersTie': 'Which answers led to the tie:',
  'choose.allNeverCount':
    'All {count} answers were Never, so no single skill scored higher.',
  'choose.pickAny': 'Pick any skill:',
  'choose.pickTied': 'Pick one of the tied skills:',
  'choose.startWith': 'Start with this',
  'choose.chooseAnother': 'Choose another',
  'choose.loading': 'Loading...',
  'choose.ariaScore': '{skill} score',
  'skill.Focus': 'Focus',
  'skill.Patience': 'Patience',
  'skill.Memory': 'Memory',
  'skill.Focus.desc': 'I get distracted easily',
  'skill.Patience.desc': 'I panic or get impatient',
  'skill.Memory.desc': 'I forget things quickly',
  'quiz.option.never': 'Never',
  'quiz.option.sometimes': 'Sometimes',
  'quiz.option.often': 'Often',
  'quiz.q.focus-phone': 'I check my phone while studying.',
  'quiz.q.focus-reread': 'I reread a page because my mind wandered.',
  'quiz.q.patience-hard': 'I get angry or give up when something is hard.',
  'quiz.q.patience-react': 'I answer or react before thinking.',
  'quiz.q.memory-read': 'I forget what I just read or heard.',
  'quiz.q.memory-tasks': 'I forget small tasks I meant to do.',

  // Before and after test
  'assessment.focus.label': 'Focus',
  'assessment.focus.prompt': 'How well can you focus right now?',
  'assessment.calmness.label': 'Calmness',
  'assessment.calmness.prompt': 'How calm do you feel right now?',
  'assessment.patience.label': 'Patience',
  'assessment.patience.prompt': 'How patient do you feel right now?',
  'assessment.emotionalAwareness.label': 'Emotional awareness',
  'assessment.emotionalAwareness.prompt': 'How aware are you of your emotions right now?',
  'assessment.confidence.label': 'Confidence',
  'assessment.confidence.prompt': 'How confident do you feel right now?',
  'rating.1': 'Not at all',
  'rating.2': 'A little',
  'rating.3': 'Somewhat',
  'rating.4': 'Quite a bit',
  'rating.5': 'Very much',
  'before.label': 'Before test · {skill}',
  'before.rate': 'Rate from 1 (not at all) to 5 (very much).',
  'after.title': 'After test',
  'after.label': 'After test · {skill}',
  'after.loading': 'Loading the after test...',
  'after.rate':
    'Rate from 1 (not at all) to 5 (very much) — same questions as the before test.',

  // Breathing
  'breathing.page.eyebrow': 'Breathing',
  'breathing.page.hint': 'Come back to this page any time you need a calm pause.',
  'breathing.page.doneTitle': 'Nicely done',
  'breathing.page.pausedTitle': 'Paused for now',
  'breathing.page.doneText': 'You finished your breathing session. Notice how you feel.',
  'breathing.page.pausedText': 'You can return to this breathing space whenever you like.',
  'breathing.page.goTo': 'Go to {game}',
  'breathing.page.breatheAgain': 'Breathe again',
  'breathing.pause.aria': 'Breathing pause',
  'breathing.pause.eyebrow': 'Breathing pause',
  'breathing.pause.hint': 'The next round starts automatically when the timer ends.',
  'breathing.in': 'Breathe in',
  'breathing.out': 'Breathe out',
  'breathing.flower':
    'Watch the flower open for 5 seconds as you breathe in, then close for 5 seconds as you breathe out.',
  'breathing.comfort': 'Breathe comfortably. Stop if dizzy.',
  'breathing.duration.30': '30 seconds',
  'breathing.duration.60': '1 minute',
  'breathing.breaths.3': '3 breaths',
  'breathing.breaths.6': '6 breaths',
  'breathing.breathOf': 'Breath {current} of {total}',
  'breathing.secondsLeft': '{seconds}s left',
  'breathing.skip': 'Skip pause',
  'breathing.sessionLength': 'Session length',
  'breathing.progress': 'Breathing pause progress',

  // Home and guided session
  'guide.today': "Today's session",
  'guide.progressLabel': 'Session progress',
  'guide.step.mood': 'Mood',
  'guide.step.breathe': 'Breathe',
  'guide.step.play': 'Play',
  'guide.step.reflect': 'Reflect',
  'guide.step.summary': 'Summary',
  'guide.signedIn': 'Signed in as @{username}',
  'guide.welcome': 'Welcome, {name}',
  'guide.points': 'Points',
  'guide.pointsPerGame': '{count} per game',
  'guide.todayReminder': "Today's session is not done yet",
  'guide.start': 'Start',
  'guide.loading': 'Loading your home...',
  'guide.moodQuestion': 'How are you feeling right now?',
  'guide.moodInstruction': "Pick your mood to shape today's session.",
  'mood.Calm': 'Calm',
  'mood.Okay': 'Okay',
  'mood.Frustrated': 'Frustrated',
  'guide.breathTitle': 'Take 30 seconds to breathe',
  'guide.breathFrustrated':
    'You feel frustrated, so a slow 30-second breathing pause is suggested before your game.',
  'guide.breathCalm':
    'A short 30-second breathing pause can help you settle before you play.',
  'guide.breathSkip': 'You can skip it if you prefer.',
  'guide.breathingEyebrow': 'Breathing pause',
  'guide.breathingHint': 'Breathe comfortably. Skip if you prefer — your game is next.',
  'guide.suggestedForMood': 'Suggested for {mood}',
  'guide.skill': 'Skill: {skill}',
  'guide.playGame': 'Play {game}',
  'guide.finishInstructions':
    'Finish the game, answer the quick reflection, then come back here for your summary.',
  'guide.reflectionTitle': 'Quick reflection',
  'guide.reflectionIntro': 'You played {game}. Check in with how you feel now.',
  'guide.continueSummary': 'Continue to summary',
  'guide.summaryTitle': "Today's summary",
  'guide.completed': 'Completed',
  'guide.sessionComplete': 'Session complete. Nice work showing up today.',
  'guide.scoreVsLast': "Today's score vs last time",
  'guide.lastTime': 'Last time: {score}%',
  'guide.oneTip': 'One tip',
  'guide.realMission': 'Real-life mission for {skill}',
  'guide.done': 'Done',
  'guide.doneCheck': 'Done ✓',
  'guide.playAny': 'Play any game',
  'guide.startSession': "Start today's session",
  'guide.chosenSkill': 'Chosen skill: {skill}',
  'guide.moreGames': 'Want something else? These are always available.',
  'guide.yourGoal': 'Your goal',
  'game.brief.colour-focus': 'Name the ink colour, not the word.',
  'game.brief.tower-streams': 'Guide your troops across small islands.',
  'game.brief.calm-math': 'Steady sums at your own pace.',
  'game.brief.pattern-recall': 'Remember the mirrors, then trace the exit dot.',
  'guide.dashboard': 'View dashboard (streaks & badges)',

  // Streak card
  'streak.aria': 'Streak',
  'streak.week': '7-day streak',
  'streak.lit': "Your lamp is glowing — today's game is done.",
  'streak.unlit': "Light today's lamp",
  'streak.last7': 'Last 7 days',
  'streak.played': 'game played',
  'streak.notPlayed': 'no game',
  'streak.today': 'today',

  // Guided score feedback
  'guide.score.first':
    "Today's score is {today}%. This is your first recorded score for this game, so there is no last-time score to compare.",
  'guide.score.up.one':
    'Your score rose by {delta} point from last time: {previous}% → {today}%.',
  'guide.score.up.many':
    'Your score rose by {delta} points from last time: {previous}% → {today}%.',
  'guide.score.down.one':
    'Your score dropped by {delta} point from last time: {previous}% → {today}%.',
  'guide.score.down.many':
    'Your score dropped by {delta} points from last time: {previous}% → {today}%.',
  'guide.score.same': 'Your score is the same as last time: {today}%.',

  // Tips and missions
  'guide.tip.colour-focus':
    'Read the banner first: INK rounds ask for the swatch colour, and WORD rounds ask for the colour the word names.',
  'guide.tip.calm-math':
    'Take one step at a time: three correct in a row moves you up, and the timer is easier when you do not rush.',
  'guide.tip.pattern-recall':
    'Picture where each / and \\ mirror sits before they hide, then follow the beam one bounce at a time.',
  'guide.tip.tower-streams':
    'Capture nearby towers first so your troops travel a short, safe path.',
  'guide.tip.Focus': 'Do one thing at a time and let distractions wait.',
  'guide.tip.Patience': 'Slow your breathing before you answer, not after.',
  'guide.tip.Memory': 'Repeat what you need to remember in small chunks.',
  'guide.mission.Focus':
    'Pick one small task, put your phone out of reach for 5 minutes, and finish only that task.',
  'guide.mission.Patience':
    'Next time you notice you are rushing today, pause for one slow breath before you answer or reply.',
  'guide.mission.Memory':
    'Name three things you saw or did today, in order, without looking at notes.',

  // Daily challenge reasons
  'challenge.reason.Calm':
    'You feel calm — a steady mind is a good time to sharpen your focus with Colour Focus.',
  'challenge.reason.Okay':
    'Feeling okay? A short memory warm-up with Mirror Path can gently lift your concentration.',
  'challenge.reason.Frustrated':
    'Feeling frustrated? Calm Math Sprint gives you simple, steady sums to settle into a slower rhythm.',
  'challenge.reason.Focus': 'Colour Focus trains Focus, the skill you chose.',
  'challenge.reason.Patience': 'Calm Math Sprint trains Patience, the skill you chose.',
  'challenge.reason.Memory': 'Mirror Path trains Memory, the skill you chose.',
  'challenge.reason.default': 'A short focus game is a gentle way to begin today.',
  'challenge.fallbackGame': 'your game',

  // Reflection
  'reflection.question': 'How did you feel?',
  'reflection.optional': 'Optional — choose one to save with this game.',
  'reflection.unavailable': 'Available once your result is saved.',
  'reflection.saved': 'Reflection saved with this game.',
  'reflection.error': 'Could not save your reflection.',

  // Reminders
  'reminders.heading': 'Reminders',
  'reminders.description':
    "Get a gentle reminder on this device if today's session is not done. Works while Stillpoint is open.",
  'reminders.keepOpen': 'Keep Stillpoint open to get reminders.',
  'reminders.timeLabel': 'Reminder time',
  'reminders.timeHint': '(default 7:00 PM)',
  'reminders.turnOn': 'Turn on reminders',
  'reminders.turnOff': 'Turn off reminders',
  'reminders.sendTest': 'Send test reminder',
  'reminders.onWithWorks':
    'Reminders are on for {time}. Works while Stillpoint is open.',
  'reminders.on': 'Reminders are on for {time}.',
  'reminders.off': 'Reminders are off. You can turn them on again anytime.',
  'reminders.timeSet': 'Reminder time set to {time}.',
  'reminders.notAllowedOff':
    "Notifications weren't allowed, so reminders are still off. You can try again whenever you like.",
  'reminders.notAllowedTest':
    "Notifications weren't allowed, so no test reminder was sent. You can try again whenever you like.",
  'reminders.testSent': 'Test sent',
  'reminders.testFailed': 'Test failed: {error}',
  'reminders.blocked':
    'Notifications are blocked for this site. To allow them, open your browser settings for this site, turn Notifications on (Allow), then reload the page.',
  'reminders.unsupported':
    "Reminders aren't supported in this browser, so notifications can't be shown here. You can still keep your streak on Home.",
  'reminders.title': '🪔 Your lamp is waiting',
  'reminders.message.0': '3 calm minutes can start your streak.',
  'reminders.message.1': 'One breath, one game. Ready?',
  'reminders.message.2': 'Your mind has been busy. Take a short pause.',
  'reminders.message.3': 'Keep your lamp glowing today.',
  'reminders.streakSuffix': ' Keep your {streak}-day streak going.',
  'reminders.error.unsupported': 'Notifications are not supported in this browser.',
  'reminders.error.permission': 'Notification permission is not granted.',
  'reminders.error.create': 'This browser could not create the notification.',

  // GAME button labels
  'games.colour-focus.label': 'Play Colour Focus (Focus)',
  'games.tower-streams.label': 'Play Tower Streams (Focus)',
  'games.calm-math.label': 'Start Calm Math Sprint (Patience)',
  'games.pattern-recall.label': 'Play Mirror Path (Memory)',

  // How to play (each game opens with these 3 steps)
  'how.title': 'How to play',
  'colour.how.1': 'Read the banner above the word.',
  'colour.how.2': 'Tap the colour the banner asks for.',
  'colour.how.3': 'Go at your own pace — accuracy first.',
  'calmMath.how.1': 'Read the sum at the top.',
  'calmMath.how.2': 'Tap the right answer before the timer ends.',
  'calmMath.how.3': 'Three correct in a row moves you up a level.',
  'pattern.how.1': 'Remember where the / and \\ mirrors sit.',
  'pattern.how.2': 'When they hide, follow the entry arrow through the mirrors.',
  'pattern.how.3': 'Tap the numbered dot where the path exits.',
  'tower.how.1': 'Drag from your teal tower to another tower to draw a path.',
  'tower.how.2': 'Your troops flow along the paths on their own.',
  'tower.how.3': 'Swipe across a path to cut it.',

  // Shared game copy
  'game.result.title': 'A wonderful session',
  'game.start': 'Start game',
  'game.backHome': 'Back to home',
  'game.feedback.correct': 'Correct! Well done.',
  'game.feedback.wrong': 'Not this time — take it gently.',
  'game.feedback.timeout': "Time's up. Moving on.",
  'game.rules.threeUp':
    'Three correct in a row moves you up. Two wrong in a row offers a slow breath.',
  'game.complete.calm-math': 'Calm Math Sprint complete',
  'game.complete.colour-focus': 'Colour Focus complete',
  'game.complete.pattern-recall': 'Mirror Path complete',

  // Calm Math Sprint
  'calmMath.intro.title': 'Ten quick sums',
  'calmMath.intro.1': '10 questions, 4 choices each, 15 seconds per question.',
  'calmMath.intro.2':
    'Level 1 is add and subtract, level 2 multiply and divide, level 3 two steps in the right order.',
  'calmMath.kind.high': 'Steady mind, sharp sums. Lovely session.',
  'calmMath.kind.mid': 'Good effort. Each question is building your calm.',
  'calmMath.kind.low': 'You stayed with it. That is what matters most.',
  'calmMath.instruction': 'Pick the answer. Three in a row moves you up a level.',
  'calmMath.timeLeft': '{seconds}s left',

  // Colour Focus
  'colour.intro.title': 'Trust the ink, not the word',
  'colour.intro.1':
    'A colour word appears in a different ink colour. Follow the banner: tap the ink colour, or from level 2 tap the colour the word names.',
  'colour.intro.2':
    '20 rounds. Level 1 has four colours and 6s, level 2 adds orange and purple with 5.5s, level 3 uses six similar shades with 4.5s per round.',
  'colour.banner.ink.pre': 'Tap the ',
  'colour.banner.ink.em': 'ink colour',
  'colour.banner.ink.post': '',
  'colour.banner.word.pre': 'Tap what the word ',
  'colour.banner.word.em': 'says',
  'colour.banner.word.post': '',
  'colour.kind.high': 'Steady eyes, calm mind. Lovely session.',
  'colour.kind.mid': 'Good effort. Each round is training your focus.',
  'colour.kind.low': 'You stayed with it. That is what matters most.',
  'colour.timeLeft': '{seconds}s left ({level}s at this level)',
  'colour.name.red': 'Red',
  'colour.name.blue': 'Blue',
  'colour.name.green': 'Green',
  'colour.name.yellow': 'Yellow',
  'colour.name.orange': 'Orange',
  'colour.name.purple': 'Purple',
  'colour.name.sky': 'Sky',
  'colour.name.teal': 'Teal',
  'colour.name.pink': 'Pink',

  // Mirror Path
  'pattern.howToTitle': 'Remember the mirrors and trace the beam',
  'pattern.howTo.1': 'Remember where the / and \\ mirrors sit.',
  'pattern.howTo.2': 'Follow the entry arrow in your mind.',
  'pattern.howTo.3':
    '8 rounds. Two right in a row moves up a level; two wrong offers a breathing pause and steps down.',
  'pattern.howTo.4':
    'If a breathing pause is offered, take a slow breath or skip it.',
  'pattern.ready': 'Ready',
  'pattern.startCountdown': 'Start game ({seconds}s)',
  'pattern.readyText': "You're ready when you are.",
  'pattern.countdownText': 'Read through the steps while the countdown finishes.',
  'pattern.kind.high': 'Beautiful focus! You stayed steady and traced the light well.',
  'pattern.kind.mid': 'Lovely effort. Every round is building your memory.',
  'pattern.kind.low': 'You showed up and kept going. That is what matters most.',
  'pattern.watch': 'Remember the mirrors ({seconds}s)...',
  'pattern.yourTurn': 'Entry {entry} — tap the exit dot.',
  'pattern.gotIt': 'Nice! It exited at {exit}.',
  'pattern.notQuite': 'It exited at {exit} — watch the path.',
  'pattern.watchAll': 'Look closely before the mirrors hide.',
  'pattern.tapCount': 'Follow the beam off the hidden mirrors and tap a dot.',
  'pattern.takeTime': 'Watching the path...',
  'pattern.tile': 'Exit dot {number}',

  // Dashboard
  'dash.eyebrow': 'Your dashboard',
  'dash.title': 'Progress & badges',
  'dash.demoNotice':
    'Sample data — demo view only. Nothing on this screen is saved to your account.',
  'dash.exitDemo': 'Exit sample data',
  'dash.viewDemo': 'View sample data (demo)',
  'dash.loading': 'Loading your dashboard...',
  'dash.streak': 'Streak',
  'dash.games': 'Games',
  'dash.avgAccuracy': 'Avg accuracy',
  'dash.bestLevel': 'Best level',
  'dash.points': 'Points',
  'dash.pointsPerGame': '{count} points per finished game',
  'dash.badges': 'Badges',
  'dash.comparison': 'First vs latest per game',
  'dash.noGamesTrend': 'No games yet — play one to see your trend.',
  'dash.first': 'first',
  'dash.latest': 'latest',
  'dash.metric.accuracy': 'Accuracy',
  'dash.metric.level': 'Level',
  'dash.metric.time': 'Time',
  'dash.after.title': 'After test',
  'dash.after.ready':
    'You have played {count} games — answer the same 5 questions again to see your progress.',
  'dash.after.take': 'Take the after test',
  'dash.after.remaining.one': 'Play {count} more game to unlock the after test.',
  'dash.after.remaining.many': 'Play {count} more games to unlock the after test.',
  'dash.beforeAfter': 'Before vs after',
  'dash.afterPending': 'The after test will appear here once you take it.',
  'dash.noAssessments': 'No assessments yet.',
  'dash.recent': 'Recent games',
  'dash.noGames': 'No games yet — play one to start your streak.',
  'dash.accuracyLine':
    '{accuracy}% accuracy · level {level} · {duration} · {pauses} · +{points} pts',
  'dash.felt': 'Felt {mood}',
  'dash.backHome': 'Back to home',
  'badge.first-game.label': 'First Step',
  'badge.first-game.hint': 'Finish 1 game',
  'badge.days-3.label': 'Regular',
  'badge.days-3.hint': 'Play on 3 days',
  'badge.streak-3.label': 'On Fire',
  'badge.streak-3.hint': '3-day streak',
  'badge.accuracy-80.label': 'Sharp Mind',
  'badge.accuracy-80.hint': 'Score 80%+ in a game',
  'badge.level-3.label': 'Level Master',
  'badge.level-3.hint': 'Reach level 3',
  'badge.after-test.label': 'Full Circle',
  'badge.after-test.hint': 'Complete the after test',

  // Tower Streams wrapper
  'tower.title': 'Tower Streams',
  'tower.iframeTitle': 'Tower Streams',
  'tower.back': 'Back',
  'tower.loading': 'Loading Tower Streams...',
  'tower.intro': 'Capture every tower on the island.',

  // __APPEND_EN__
}

export const mr = {
  // Shared feedback helpers
  'common.and': 'आणि',

  // Choose skill and quiz
  'choose.helpDescription': 'सहा छोटे प्रश्न सोडवा, मी तुम्हाला एक कौशल्य सुचवेन.',
  'choose.howOften': 'हे तुमच्यासाठी किती वेळा खरं असतं?',
  'choose.quizNote': 'ही परीक्षा फक्त मार्गदर्शनासाठी आहे, निदान नाही.',
  'choose.resultAllNever': 'सगळी उत्तरं "कधीच नाही" होती',
  'choose.resultRecommended': 'सुचवलेलं कौशल्य: {skill}',
  'choose.resultTie': 'दोन्ही कौशल्यं बरोबरीत आहेत',
  'choose.allNeverHelp':
    'कोणत्याही कौशल्याला जास्त गुण मिळाले नाहीत. तुम्हाला ज्यापासून सुरुवात करायची असेल ते निवडा.',
  'choose.tieHelp': '{names} यांना समान गुण मिळाले. सुरुवात करण्यासाठी एक निवडा.',
  'choose.guideNote': 'हे फक्त मार्गदर्शन आहे, निदान नाही.',
  'choose.whichAnswers': 'ही उत्तरं कोणत्या कौशल्याकडे नेतील:',
  'choose.whichAnswersTie': 'ही उत्तरं बरोबरीकडे का नेतील:',
  'choose.allNeverCount':
    'सगळी {count} उत्तरं "कधीच नाही" होती, म्हणून कोणत्याही कौशल्याला जास्त गुण मिळाले नाहीत.',
  'choose.pickAny': 'कोणतंही कौशल्य निवडा:',
  'choose.pickTied': 'बरोबरीत असलेल्यांपैकी एक निवडा:',
  'choose.ariaScore': '{skill} चे गुण',
  'skill.Focus.desc': 'माझं लक्ष पटकन विचलित होतं.',
  'skill.Patience.desc': 'मला लवकर घाबरून जातं किंवा अधीर वाटतं.',
  'skill.Memory.desc': 'मला गोष्टी पटकन विसरतात.',
  'quiz.option.never': 'कधीच नाही',
  'quiz.option.sometimes': 'कधी कधी',
  'quiz.option.often': 'बर्‍याच वेळा',
  'quiz.q.focus-phone': 'अभ्यास करताना फोन तपासण्याची सवय मला आहे.',
  'quiz.q.focus-reread': 'मन भरकटल्यामुळे मला पान पुन्हा वाचावं लागतं.',
  'quiz.q.patience-hard': 'काही गोष्ट कठीण झाली की मला राग येतो किंवा सोडून द्यावंसं वाटतं.',
  'quiz.q.patience-react': 'विचार करण्याआधीच माझं उत्तर किंवा प्रतिक्रिया निघून जाते.',
  'quiz.q.memory-read': 'आत्ता वाचलेलं किंवा ऐकलेलं मला लवकर विसरतं.',
  'quiz.q.memory-tasks': 'करायची छोटी कामं मला आठवत नाहीत.',

  // Before and after test
  'assessment.focus.prompt': 'आत्ता तुमचं लक्ष किती चांगलं आहे?',
  'assessment.calmness.prompt': 'आत्ता तुम्हाला किती शांत वाटतंय?',
  'assessment.patience.prompt': 'आत्ता तुम्ही किती संयमी आहात?',
  'assessment.emotionalAwareness.prompt': 'आत्ता तुम्हाला तुमच्या भावनांची किती जाणीव आहे?',
  'assessment.confidence.prompt': 'आत्ता तुम्हाला किती आत्मविश्वास वाटतो?',
  'rating.1': 'अजिबात नाही',
  'rating.2': 'थोडंसं',
  'rating.3': 'काहीसं',
  'rating.4': 'बर्‍यापैकी',
  'rating.5': 'खूपच',
  'before.rate': '1 (अजिबात नाही) ते 5 (खूपच) पर्यंत गुण द्या.',
  'after.rate':
    '1 (अजिबात नाही) ते 5 (खूपच) पर्यंत गुण द्या — आधीच्या टेस्टसारखेच प्रश्न.',
  'after.loading': 'आफ्टर टेस्ट लोड होत आहे...',

  // Breathing
  'breathing.page.hint': 'तुम्हाला शांत विश्रांती हवी असेल तेव्हा या पानावर परत या.',
  'breathing.page.doneTitle': 'छान केलं',
  'breathing.page.pausedTitle': 'आत्तासाठी थांबलं',
  'breathing.page.doneText': 'तुमचं श्वासाचं सेशन पूर्ण झालं. आत्ता तुम्हाला कसं वाटतंय ते पहा.',
  'breathing.page.pausedText': 'तुम्हाला हवं तेव्हा या श्वासाच्या जागी परत येऊ शकता.',
  'breathing.pause.eyebrow': 'श्वासाची विश्रांती',
  'breathing.pause.hint': 'वेळ संपली की पुढची फेरी आपोआप सुरू होईल.',
  'breathing.in': 'श्वास आत घ्या',
  'breathing.out': 'श्वास बाहेर सोडा',
  'breathing.flower':
    'श्वास आत घेताना फूल 5 सेकंद उमलताना पहा, आणि श्वास बाहेर सोडताना 5 सेकंद मिटताना पहा.',
  'breathing.comfort': 'आरामात श्वास घ्या. चक्कर आली तर थांबा.',
  'breathing.duration.30': '30 सेकंद',
  'breathing.duration.60': '1 मिनिट',
  'breathing.breaths.3': '3 श्वास',
  'breathing.breaths.6': '6 श्वास',
  'breathing.breathOf': 'श्वास {current} / {total}',
  'breathing.secondsLeft': '{seconds} सेकंद शिल्लक',

  // Home and guided session
  'guide.todayReminder': 'आजचं सेशन अजून पूर्ण झालं नाही.',
  'guide.moodQuestion': 'आत्ता तुम्हाला कसं वाटतंय?',
  'guide.moodInstruction': 'आजचं सेशन तुमच्या मूडनुसार ठरवण्यासाठी मूड निवडा.',
  'mood.Calm': 'शांत',
  'mood.Okay': 'ठीक',
  'mood.Frustrated': 'चिडलेले',
  'guide.breathTitle': '30 सेकंद श्वास घ्या',
  'guide.breathFrustrated':
    'तुम्हाला चिडलेलं वाटतंय, म्हणून खेळाआधी हळू 30 सेकंदाची श्वासाची विश्रांती सुचवली आहे.',
  'guide.breathCalm':
    'खेळण्याआधी 30 सेकंदाची छोटी श्वासाची विश्रांती मन शांत करायला मदत करते.',
  'guide.breathSkip': 'तुम्हाला नको असेल तर ती वगळू शकता.',
  'guide.breathingEyebrow': 'श्वासाची विश्रांती',
  'guide.breathingHint': 'आरामात श्वास घ्या. नको असेल तर वगळा — पुढे तुमचा खेळ आहे.',
  'guide.suggestedForMood': '{mood} असल्यामुळे सुचवलंय',
  'guide.finishInstructions':
    'खेळ पूर्ण करा, छोटा विचार सांगा, आणि मग सारांशासाठी इथे परत या.',
  'guide.reflectionTitle': 'छोटा विचार',
  'guide.reflectionIntro': 'तुम्ही {game} खेळलात. आत्ता तुम्हाला कसं वाटतंय ते सांगा.',
  'guide.completed': 'पूर्ण झालं',
  'guide.sessionComplete': 'सेशन पूर्ण! आज आलात, हे छान केलं.',
  'guide.realMission': '{skill} साठी खऱ्या आयुष्यातलं छोटं काम',
  'streak.lit': 'तुमची पणती चमकतेय — आजचा खेळ पूर्ण झाला.',
  'streak.unlit': 'आजची पणती पेटवा',
  'streak.played': 'खेळ पूर्ण',
  'streak.notPlayed': 'खेळ नाही',
  'streak.today': 'आज',
  'guide.score.first':
    'आजचा स्कोअर {today}% आहे. या खेळातला हा तुमचा पहिला नोंदवलेला स्कोअर आहे, म्हणून गेल्या वेळेशी तुलना करता येत नाही.',
  'guide.score.up.one':
    'गेल्या वेळेपेक्षा तुमचा स्कोअर {delta} पॉइंटने वाढला: {previous}% → {today}%.',
  'guide.score.up.many':
    'गेल्या वेळेपेक्षा तुमचा स्कोअर {delta} पॉइंटने वाढला: {previous}% → {today}%.',
  'guide.score.down.one':
    'गेल्या वेळेपेक्षा तुमचा स्कोअर {delta} पॉइंटने कमी झाला: {previous}% → {today}%.',
  'guide.score.down.many':
    'गेल्या वेळेपेक्षा तुमचा स्कोअर {delta} पॉइंटने कमी झाला: {previous}% → {today}%.',
  'guide.score.same': 'तुमचा स्कोअर गेल्या वेळेसारखाच आहे: {today}%.',
  'guide.tip.colour-focus':
    'आधी वरचा संदेश वाचा: "शाई" फेरीत खरा रंग निवडायचा असतो, आणि "शब्द" फेरीत शब्द जो रंग सांगतो तो निवडायचा असतो.',
  'guide.tip.calm-math':
    'एका वेळी एकच पाऊल टाका: सलग तीन बरोबर उत्तरं तुम्हाला पुढच्या लेव्हलवर नेतात, आणि घाई न केली तर वेळ संपण्याआधी उत्तर सुटतं.',
  'guide.tip.pattern-recall':
    'आरसे लपण्याआधी प्रत्येक / आणि \\ आरशाची जागा लक्षात ठेवा, मग किरणाचा प्रवास एका वेळी एक वळण घेत करा.',
  'guide.tip.tower-streams':
    'आधी जवळचे बुरुज काबीज करा, म्हणजे तुमच्या सैनिकांना छोटा आणि सुरक्षित रस्ता मिळेल.',
  'guide.tip.Focus': 'एका वेळी एकच काम करा आणि लक्ष विचलित करणाऱ्या गोष्टी थांबू द्या.',
  'guide.tip.Patience': 'उत्तर देण्याआधी श्वास हळू घ्या, उत्तर दिल्यानंतर नाही.',
  'guide.tip.Memory': 'आठवायच्या गोष्टी छोट्या छोट्या भागांत पुन्हा पुन्हा म्हणा.',
  'guide.mission.Focus':
    'एक छोटं काम निवडा, 5 मिनिटांसाठी फोन हाताळण्याबाहेर ठेवा, आणि तेच काम पूर्ण करा.',
  'guide.mission.Patience':
    'आज पुढच्या वेळी तुम्हाला घाई झाल्याचं जाणवलं, तेव्हा उत्तर देण्याआधी एक हळू श्वास घ्या.',
  'guide.mission.Memory':
    'आज पाहिलेल्या किंवा केलेल्या तीन गोष्टी, नोट्स न पाहता, क्रमाने सांगा.',
  'challenge.reason.Calm':
    'तुम्हाला शांत वाटतंय — स्थिर मनाने Colour Focus खेळून लक्ष तेज करण्यासाठी ही चांगली वेळ आहे.',
  'challenge.reason.Okay':
    'ठीक वाटतंय? Mirror Path मधला छोटा आठवणीचा सराव तुमचं लक्ष हळूहळू सुधारेल.',
  'challenge.reason.Frustrated':
    'चिडलेलं वाटतंय? Calm Math Sprint मधली सोपी, स्थिर बेरजा तुम्हाला हळू लयीत आणतील.',
  'challenge.reason.Focus': 'Colour Focus तुम्ही निवडलेलं Focus कौशल्य सराव करतं.',
  'challenge.reason.Patience':
    'Calm Math Sprint तुम्ही निवडलेलं Patience कौशल्य सराव करतं.',
  'challenge.reason.Memory': 'Mirror Path तुम्ही निवडलेलं Memory कौशल्य सराव करतं.',
  'challenge.reason.default': 'आजची सुरुवात एका छोट्या फोकस खेळाने हळूवारपणे होऊ शकते.',
  'challenge.fallbackGame': 'तुमचा खेळ',

  // Reflection
  'reflection.question': 'तुम्हाला कसं वाटलं?',
  'reflection.optional': 'ऐच्छिक — या खेळासोबत सेव्ह करण्यासाठी एक निवडा.',
  'reflection.unavailable': 'निकाल सेव्ह झाल्यावर हे उपलब्ध होईल.',
  'reflection.saved': 'हा विचार या खेळासोबत सेव्ह झाला.',
  'reflection.error': 'तुमचा विचार सेव्ह करता आला नाही.',

  // Reminders
  'reminders.description':
    'आजचं सेशन पूर्ण नसेल तर या डिव्हाइसवर सौम्य आठवण मिळेल. Stillpoint उघडं असेल तोपर्यंत काम करतं.',
  'reminders.keepOpen': 'आठवणी मिळण्यासाठी Stillpoint उघडं ठेवा.',
  'reminders.onWithWorks': '{time} वाजता आठवण सुरू आहे. Stillpoint उघडं असेल तोपर्यंत काम करतं.',
  'reminders.on': '{time} वाजता आठवण सुरू आहे.',
  'reminders.off': 'आठवणी बंद आहेत. तुम्हाला हवं तेव्हा पुन्हा सुरू करू शकता.',
  'reminders.timeSet': 'आठवणीची वेळ {time} ठरली.',
  'reminders.notAllowedOff':
    'नोटिफिकेशनला परवानगी मिळाली नाही, म्हणून आठवणी बंदच आहेत. तुम्हाला हवं तेव्हा पुन्हा प्रयत्न करा.',
  'reminders.notAllowedTest':
    'नोटिफिकेशनला परवानगी मिळाली नाही, म्हणून टेस्ट आठवण पाठवली गेली नाही. तुम्हाला हवं तेव्हा पुन्हा प्रयत्न करा.',
  'reminders.testSent': 'टेस्ट पाठवली',
  'reminders.testFailed': 'टेस्ट पाठवता आली नाही: {error}',
  'reminders.blocked':
    'या साइटसाठी नोटिफिकेशन बंद आहेत. परवानगी देण्यासाठी ब्राउझरच्या सेटिंग्जमध्ये या साइटसाठी Notifications सुरू करा (Allow), आणि मग पान रीलोड करा.',
  'reminders.unsupported':
    'या ब्राउझरमध्ये आठवणींना सपोर्ट नाही, म्हणून नोटिफिकेशन येऊ शकत नाहीत. तुमची साखळी तरी Home वर सुरू ठेवू शकता.',
  'reminders.title': '🪔 तुमची पणती वाट पाहत आहे',
  'reminders.message.0': '3 शांत मिनिटं तुमची साखळी सुरू करू शकतात.',
  'reminders.message.1': 'एक श्वास, एक खेळ. तयार आहात?',
  'reminders.message.2': 'तुमचं मन खूप व्यस्त होतं. थोडी छोटी विश्रांती घ्या.',
  'reminders.message.3': 'आज तुमची पणती चमकती ठेवा.',
  'reminders.streakSuffix': ' तुमची {streak} दिवसांची साखळी सुरू ठेवा.',
  'reminders.error.unsupported': 'या ब्राउझरमध्ये नोटिफिकेशनला सपोर्ट नाही.',
  'reminders.error.permission': 'नोटिफिकेशनची परवानगी दिलेली नाही.',
  'reminders.error.create': 'हा ब्राउझर नोटिफिकेशन तयार करू शकला नाही.',

  // Play any game
  'guide.playAny': 'तुम्हाला आवडेल तो खेळ खेळा',
  'guide.startSession': 'आजचं सेशन सुरू करा',
  'guide.chosenSkill': 'निवडलेलं कौशल्य: {skill}',
  'guide.moreGames': 'दुसरं काही हवंय? हे खेळ सगळ्या वेळी उपलब्ध आहेत.',
  'guide.yourGoal': 'तुमचं ध्येय',
  'game.brief.colour-focus': 'शब्द नाही, शाईचा रंग सांगा.',
  'game.brief.tower-streams': 'छोट्या बेटांवर आपल्या सैनिकांना मार्ग दाखवा.',
  'game.brief.calm-math': 'आपल्या लयीत, स्थिर बेरजा.',
  'game.brief.pattern-recall': 'आरसे लक्षात ठेवा, मग बाहेर पडणारा बिंदू निवडा.',
  'games.colour-focus.label': 'Colour Focus खेळा (Focus)',
  'games.tower-streams.label': 'Tower Streams खेळा (Focus)',
  'games.calm-math.label': 'Calm Math Sprint सुरू करा (Patience)',
  'games.pattern-recall.label': 'Mirror Path खेळा (Memory)',

  // How to play
  'how.title': 'कसं खेळायचं',
  'colour.how.1': 'शब्दावरचा संदेश वाचा.',
  'colour.how.2': 'संदेश जो रंग मागतो तो टॅप करा.',
  'colour.how.3': 'आपल्या लयीत खेळा — आधी अचूकता.',
  'calmMath.how.1': 'वरची बेरीज वाचा.',
  'calmMath.how.2': 'वेळ संपण्याआधी बरोबर उत्तर टॅप करा.',
  'calmMath.how.3': 'सलग तीन बरोबर उत्तरं तुम्हाला पुढच्या लेव्हलवर नेतात.',
  'pattern.how.1': '/ आणि \\ आरसे कुठे आहेत ते लक्षात ठेवा.',
  'pattern.how.2': 'आरसे लपल्यावर प्रवेश बाणापासून मनात मार्ग शोधा.',
  'pattern.how.3': 'किरण जिथून बाहेर पडतो त्या क्रमांकाचा बिंदू टॅप करा.',
  'tower.how.1': 'आपल्या teal बुरुजापासून दुसऱ्या बुरुजाकडे ओढून रस्ता काढा.',
  'tower.how.2': 'तुमचे सैनिक आपोआप रस्त्यांवरून जातात.',
  'tower.how.3': 'रस्ता कापण्यासाठी त्यावरून स्वाइप करा.',
  'tower.intro': 'बेटावरचे सर्व बुरुज काबीज करा.',

  // Shared game feedback
  'game.result.title': 'छान सेशन झालं',
  'game.feedback.correct': 'बरोबर! छान केलं.',
  'game.feedback.wrong': 'यावेळी जमलं नाही — हळूवारपणे पुढे जा.',
  'game.feedback.timeout': 'वेळ संपली. पुढे जाऊ.',
  'game.rules.threeUp':
    'सलग तीन बरोबर उत्तरं तुम्हाला पुढच्या लेव्हलवर नेतात. सलग दोन चुका झाल्या की हळू श्वास घ्यायला सांगितलं जातं.',
  'game.complete.calm-math': 'Calm Math Sprint पूर्ण झालं.',
  'game.complete.colour-focus': 'Colour Focus पूर्ण झालं.',
  'game.complete.pattern-recall': 'Mirror Path पूर्ण झालं.',

  // Calm Math Sprint
  'calmMath.intro.1': '10 प्रश्न, प्रत्येकाला 4 पर्याय, आणि प्रत्येक प्रश्नासाठी 15 सेकंद.',
  'calmMath.intro.2':
    'लेव्हल 1 मध्ये बेरीज आणि वजाबाकी, लेव्हल 2 मध्ये गुणाकार आणि भागाकार, लेव्हल 3 मध्ये योग्य क्रमाने दोन पायऱ्या.',
  'calmMath.kind.high': 'स्थिर मन, तरल बेरजा. छान सेशन झालं.',
  'calmMath.kind.mid': 'छान प्रयत्न. प्रत्येक प्रश्न तुमचं शांत मन वाढवतोय.',
  'calmMath.kind.low': 'तुम्ही साथ सोडली नाही. हेच सर्वात महत्त्वाचं आहे.',
  'calmMath.instruction': 'उत्तर निवडा. सलग तीन बरोबर उत्तरं तुम्हाला पुढच्या लेव्हलवर नेतात.',
  'calmMath.timeLeft': '{seconds} सेकंद शिल्लक',

  // Colour Focus
  'colour.intro.title': 'शाईवर भरवसा ठेवा, शब्दावर नाही.',
  'colour.intro.1':
    'एक रंगाचा शब्द वेगळ्या शाईच्या रंगात दिसतो. पट्टीवरचा संदेश पाळा: शाईचा रंग निवडा, किंवा लेव्हल 2 पासून शब्द ज्या रंगाचं नाव घेतो तो रंग निवडा.',
  'colour.intro.2':
    '20 फेऱ्या. लेव्हल 1 मध्ये चार रंग आणि 6 सेकंद, लेव्हल 2 मध्ये नारिंगी आणि जांभळा रंगाची भर 5.5 सेकंदांसह, लेव्हल 3 मध्ये सहा जवळपासचे रंग आणि प्रत्येक फेरीला 4.5 सेकंद.',
  'colour.banner.ink.pre': '',
  'colour.banner.ink.em': 'शाईचा रंग',
  'colour.banner.ink.post': ' निवडा',
  'colour.banner.word.pre': '',
  'colour.banner.word.em': 'शब्द जो रंग सांगतो',
  'colour.banner.word.post': ' तो निवडा',
  'colour.kind.high': 'स्थिर नजर, शांत मन. छान सेशन झालं.',
  'colour.kind.mid': 'छान प्रयत्न. प्रत्येक फेरी तुमचं लक्ष सुधारतेय.',
  'colour.kind.low': 'तुम्ही साथ सोडली नाही. हेच सर्वात महत्त्वाचं आहे.',
  'colour.timeLeft': '{seconds} सेकंद शिल्लक ({level} सेकंद या लेव्हलमध्ये)',
  'colour.name.red': 'लाल',
  'colour.name.blue': 'निळा',
  'colour.name.green': 'हिरवा',
  'colour.name.yellow': 'पिवळा',
  'colour.name.orange': 'नारिंगी',
  'colour.name.purple': 'जांभळा',
  'colour.name.sky': 'आकाशी',
  'colour.name.teal': 'हिरवट निळा',
  'colour.name.pink': 'गुलाबी',

  // Mirror Path
  'pattern.howToTitle': 'आरसे लक्षात ठेवा आणि किरणाचा मार्ग शोधा',
  'pattern.howTo.1': '/ आणि \\ आरसे कुठे आहेत ते लक्षात ठेवा.',
  'pattern.howTo.2': 'प्रवेश बाणापासून मनात मार्ग शोधा.',
  'pattern.howTo.3':
    '8 फेऱ्या. सलग दोन बरोबर उत्तरं आल्यावर लेव्हल वाढते; सलग दोन चुका झाल्यावर श्वासाची विश्रांती मिळते आणि लेव्हल कमी होते.',
  'pattern.howTo.4':
    'श्वासाची विश्रांती सुचवली गेली तर हळू श्वास घ्या किंवा ती वगळा.',
  'pattern.ready': 'तयार',
  'pattern.readyText': 'तुम्ही तयार असाल तेव्हा सुरू करा.',
  'pattern.countdownText': 'उलटी गिनती संपेपर्यंत पायऱ्या वाचून घ्या.',
  'pattern.kind.high': 'छान लक्ष! तुम्ही स्थिर राहिलात आणि मार्ग अचूक शोधला.',
  'pattern.kind.mid': 'छान प्रयत्न. प्रत्येक फेरी तुमची स्मरणशक्ती वाढवतेय.',
  'pattern.kind.low': 'तुम्ही आलात आणि खेळत राहिलात. हेच सर्वात महत्त्वाचं आहे.',
  'pattern.watch': 'आरसे लक्षात ठेवा ({seconds} सेकंद)...',
  'pattern.yourTurn': 'प्रवेश {entry} — बाहेर पडणारा बिंदू टॅप करा.',
  'pattern.gotIt': 'छान! किरण {exit} मधून बाहेर पडला.',
  'pattern.notQuite': 'किरण {exit} मधून बाहेर पडला — मार्ग पहा.',
  'pattern.watchAll': 'आरसे लपण्याआधी नीट पाहून घ्या.',
  'pattern.tapCount': 'लपलेल्या आरशांवरून किरणाचा मार्ग शोधा आणि बिंदू टॅप करा.',
  'pattern.takeTime': 'मार्ग दाखवत आहोत...',
  'pattern.tile': 'बिंदू {number}',

  // Dashboard hints and instructions
  'dash.noGamesTrend': 'अजून एकही खेळ नाही — कल पाहण्यासाठी एक खेळ खेळा.',
  'dash.after.ready':
    'तुम्ही {count} खेळ खेळलेत — तुमची प्रगती पाहण्यासाठी तेच 5 प्रश्न पुन्हा सोडवा.',
  'dash.after.remaining.one': 'आफ्टर टेस्ट अनलॉक करण्यासाठी आणखी {count} खेळ खेळा.',
  'dash.after.remaining.many': 'आफ्टर टेस्ट अनलॉक करण्यासाठी आणखी {count} खेळ खेळा.',
  'dash.afterPending': 'तुम्ही आफ्टर टेस्ट दिल्यावर ती इथे दिसेल.',
  'dash.noGames': 'अजून एकही खेळ नाही — तुमची साखळी सुरू करण्यासाठी एक खेळ खेळा.',
  'dash.felt': 'वाटलं: {mood}',
  'badge.first-game.hint': '1 खेळ पूर्ण करा',
  'badge.days-3.hint': '3 दिवस खेळा',
  'badge.streak-3.hint': '3 दिवसांची साखळी',
  'badge.accuracy-80.hint': 'एका खेळात 80%+ गुण मिळवा',
  'badge.level-3.hint': 'लेव्हल 3 पर्यंत पोहोचा',
  'badge.after-test.hint': 'आफ्टर टेस्ट पूर्ण करा',
}

export function normalizeLanguage(value) {
  return value === 'mr' ? 'mr' : 'en'
}

export function getLanguage() {
  try {
    return normalizeLanguage(localStorage.getItem(LANGUAGE_KEY))
  } catch {
    return 'en'
  }
}

export function saveLanguage(language) {
  const normalized = normalizeLanguage(language)
  try {
    localStorage.setItem(LANGUAGE_KEY, normalized)
  } catch {
    // ignore storage errors
  }
  return normalized
}

export function translate(language, key, params) {
  const table = normalizeLanguage(language) === 'mr' ? mr : en
  let text = table[key] ?? en[key] ?? key
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, String(value ?? ''))
    }
  }
  return text
}
