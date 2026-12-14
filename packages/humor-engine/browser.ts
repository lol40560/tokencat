// Six contexts, ten lines each. No site content enters the selection.
export const browserLines={
welcome:[
'The tab is new. The habit is vintage.','Welcome to the browser food chain.','I live between the puzzle piece and your conscience.','Another extension of your executive function.','My rent is sixteen pixels.','Bookmarks are tiny monuments to ambition.','The toolbar has acquired a chaperone.','Here to supervise the supervision.','I brought a clipboard. It is decorative.','I can count to tab infinity.'],
prompt:[
'One more thought enters the cloud lottery.','You pressed send. I pressed snooze.','The keyboard has filed for joint custody.','A question has left the building.','A tiny bell rings in a data center.','The blinking cursor gets a lunch break.','Another envelope for the statistical oracle.','That click had employee benefits.','Your mouse just delegated a task.','The enter key accepts no liability.'],
reply:[
'The typing dots have retired.','A paragraph has achieved sentience-adjacent status.','The spinner made it home.','Somewhere, a fan spins a little slower.','The scroll bar just got shorter.','The machine yields the floor. Briefly.','The dots have become punctuation.','Time to open the fact-checking tab.','A response, fresh from the probability oven.','The cursor is yours again.'],
retry:[
'Rolling the same dice with better posture.','An encore for the autocomplete orchestra.','The slot machine wears a tie.','Second draft, same electricity.','The pixels return for another audition.','The wheel of prose turns again.','A parallel paragraph approaches.','Reheating the soup of knowledge.','Once more, with fewer bullet points?','The first answer has entered witness protection.'],
pause:[
'The counter is out touching carpet.','The toolbar is observing a minute of silence.','The hamster has clocked out.','A brief intermission in the numbers musical.','Statistics have gone fishing.','The graph is on a tea break.','I put the scoreboard in a drawer.','Logging off to stare at dust.','The tally marks are horizontal now.','A nap is a very short vacation.'],
privacy:[
'My diary contains arithmetic.','The cloud forgot its invitation.','My whiskers double as privacy curtains.','The export fits in a tiny lunchbox.','I count knocks without opening the door.','My spreadsheet has no gossip column.','The numbers sleep in this browser.','A cookie jar is a terrible filing cabinet.','My favorite server is a closed laptop.','A very small vault for very small numbers.']
}
export function quip(topic:keyof typeof browserLines,index:number){return browserLines[topic][Math.abs(index)%browserLines[topic].length]}
