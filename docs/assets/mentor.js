// These are editorial exercises for students. Each response explains a
// design trade-off without attributing the example to the paper's authors.
import {collection} from './catalog.js';

const exercises = {
  R036: [
    'How high a step can it climb?',
    'You want to find the step height at which legs outperform wheels. What changes from one run to the next?',
    ['The height of the step', 'Keep the load and surface the same. Raise the step a little each time and note the last height each mode clears.'],
    ['The load on the robot', 'A heavier load strains the motors. Even on the same step, that can change the outcome. Fix the load first.']
  ],
  R047: [
    'Two signs, one hand shape',
    'The last frame of a video could belong to either of two signs. Which view would help you tell them apart?',
    ['A close-up of the final hand shape', 'A close-up makes the fingers easier to see. It still leaves out where the hand started and which way it moved.'],
    ['A sequence of frames', 'Follow the hand from the first frame to the last. Two signs can end alike after quite different movements.']
  ],
  R033: [
    'Does the model listen?',
    'A speaker smiles but sounds tense. How would you test the effect of the voice on the prediction?',
    ['Replay the same clip without sound', 'Keep the face and transcript unchanged. Compare the two predictions, then repeat with other speakers.'],
    ['Record someone else saying the same words', 'Changing speakers changes the face too. A difference in the predictions could come from either source.']
  ],
  R046: [
    'Correcting a misread sign',
    'The device gets one word wrong. When should the signer see what it understood?',
    ['When the reply comes in', 'A puzzled reply might reveal the mistake, but the other person has already seen the wrong word.'],
    ['Before sending the message', 'Show a draft. Can the signer fix that one word and send the message without signing the whole sentence again?']
  ],
  R031: [
    'Who belongs in the test set?',
    'You want to test the classifier on older adults it has never seen. How do you divide the recordings?',
    ['By participant', 'Keep every recording of a test participant out of training. Otherwise the model may recognise a familiar face or voice.'],
    ['By randomly choosing video frames', 'Two neighbouring frames can end up on opposite sides of the split. The model has then seen almost the same face during training.']
  ],
  R034: [
    'Before the rain',
    'Two hillsides get the same rainfall. Which record helps you tell whether one was already close to saturation?',
    ['The angle of each slope', 'The angle matters for stability. It tells you little about how much water was already in the ground.'],
    ['Soil moisture before the storm', 'Compare the readings just before it rained. You’ll also need each soil’s water capacity to judge how close it was to saturation.']
  ],
  R035: [
    'Is it looking at the leaf?',
    'A classifier works well on leaves photographed against white paper. How do you check whether the background matters?',
    ['Move each leaf to a different surface', 'Fix the camera and lighting. If the label changes for the same leaf, the surface is influencing the result.'],
    ['Photograph other species in the garden', 'That’s a useful field trial. But if a label changes, you won’t know whether to blame the new species or the background.']
  ],
  R041: [
    'What can a portrait tell us?',
    'A model predicts Big Five labels from portraits and scores well on a test set. What does that score establish?',
    ['It can read a person’s character', 'A portrait cannot establish someone’s personality. The score measures agreement with the labels attached to these photographs.'],
    ['Its predictions match many of the test labels', 'Who supplied those labels? Check whether the lighting, pose or setting also gives the model clues.']
  ],
  R042: [
    'Is the gap closing?',
    'A car in the next lane is 30 metres behind. What do you need to estimate how fast it’s gaining on you?',
    ['The distance one second later', 'If the second reading is 25 metres, the gap shrank by 5 metres in one second. The average closing speed was 5 m/s.'],
    ['A clearer picture of the lane markings', 'The markings help place the other car in a lane. A single picture still leaves you with only one distance reading.']
  ],
  R032: [
    'How did they say it?',
    'Someone says “That’s great.” How do you test whether the model picks up on tone?',
    ['Have them say “That’s awful”', 'The transcript alone now gives the model a clue. You could get a different prediction even if it ignored the sound.'],
    ['Record the same words in two tones', 'Keep the speaker and microphone the same. A different prediction with an identical transcript points to a cue in the audio.']
  ],
  R043: [
    'A missed obstacle',
    'A vehicle takes fewer samples to reconstruct a signal. How would you check for obstacles it now misses?',
    ['Average the error across the whole signal', 'A brief echo can vanish with barely a change in the average. Look at the intervals where the target was present.'],
    ['Count missed echoes from a test target', 'Replay echoes of different strengths and durations. Compare the number of misses before and after reducing the sample count.']
  ],
  R038: [
    'Did the filter blur an edge?',
    'A scan looks smoother. Which measurement shows whether a thin tissue boundary survived?',
    ['Brightness along a line across the boundary', 'Plot that line before and after filtering. A sharp step may have become a ramp, or two edges may have merged.'],
    ['Brightness variation in a uniform patch', 'That tells you how much grain remains. You’ll need a patch with a known edge to check for lost detail.']
  ],
  R045: [
    'A frozen display',
    'A temperature display reads 24 °C for an hour. How could an operator tell whether the sensor stopped reporting?',
    ['Show more decimal places', 'A frozen display can look just as convincing at 24.00 °C. The digits give no indication of when the reading arrived.'],
    ['Show the age of the reading', 'Disconnect the sensor during a test. The timer should keep counting even when the temperature display stops updating.']
  ],
  R021: [
    'Comparing two outlines',
    'Two models find the same suspected tumour. How would you judge the shapes they trace?',
    ['Compare each outline with a reference', 'Measure the overlap between each region and the reference. Inspect the slices where the outlines disagree most.'],
    ['Count the scans each model flags', 'Both models could flag exactly the same scans and still disagree by several millimetres at the boundary.']
  ],
  R022: [
    'A few pixels too far',
    'A model draws the tumour margin a little too far out. Which measurement would show the size of that error?',
    ['The share of correctly labelled pixels in the scan', 'Background pixels can make this score look excellent even with a consistent error around the tumour.'],
    ['Distance from the reference outline', 'Measure the gap at several points along the margin. The scan’s pixel spacing lets you convert the distances to millimetres.']
  ],
  R040: [
    'A close call between two groups',
    'A wavelet coefficient fits two groups almost equally well. What would you keep for the next stage?',
    ['Both membership values', 'Compare 0.51 and 0.49 with 0.95 and 0.05. The first group wins both times, but only the first pair is a close call.'],
    ['Just the group with the higher value', 'That gives the same label for a near tie and a clear winner. The next stage has no way to tell them apart.']
  ],
  R044: [
    'Where does the heat go?',
    'Applying a magnetic field warms the material. What needs to happen before you remove the field?',
    ['Keep the material insulated throughout', 'Heat has no way out. When you remove the field the material can return to its starting temperature without cooling the room.'],
    ['Let the material release heat outdoors', 'Once the heat has escaped, insulate the material and reduce the field. It can cool enough to absorb heat from the room.']
  ],
  R037: [
    'What if the edge runs diagonally?',
    'Which test would show whether the filter blurs some edges more than others because of their angle?',
    ['Rotate the same test edge', 'Keep contrast and noise fixed. Measure how wide the blurred edge is at each angle.'],
    ['Increase the contrast of a horizontal edge', 'That tests how the filter handles contrast. You still need an edge at a second angle to compare directions.']
  ],
  R039: [
    'Did the ECG peaks move?',
    'Two compressed ECG files occupy the same space. Which comparison shows how well each one preserves the peaks?',
    ['Count the runs of zeroes', 'Long runs can help explain why a file is small. They tell you little about the height or timing of a heartbeat.'],
    ['Overlay each decoded trace on the original', 'Line up the recordings by time. For each peak, measure the change in height and the shift in its position.']
  ]
};

const records = await collection;
const page = document.getElementById('readerPage');
if (page) {
  const exercise = document.createElement('details');
  exercise.className = 'mentor';
  exercise.innerHTML = `
    <summary>
      <svg viewBox="0 0 36 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
        <path d="M3 23Q14 19 31 23M3 26Q14 22 29 26" stroke-width="1"/>
        <path d="M11 20l2-6L26 1l4 4-13 13-6 2zm2-6 4 4m6-14 4 4"/>
        <path d="M11 20l3-1-2-2z" fill="currentColor"/>
      </svg>
      <span></span>
    </summary>
    <div class="mentorNote">
      <p id="mentorPrompt"></p>
      <div class="mentorOptions" role="group" aria-labelledby="mentorPrompt">
        <button type="button" aria-pressed="false"></button>
        <button type="button" aria-pressed="false"></button>
      </div>
      <p id="mentorReply" role="status" aria-atomic="true"></p>
    </div>`;
  page.querySelector('.readerText').append(exercise);
  const options = [...exercise.querySelectorAll('button')];
  const title = exercise.querySelector('summary span');
  const prompt = exercise.querySelector('#mentorPrompt');
  const reply = exercise.querySelector('#mentorReply');
  const link = document.getElementById('readerFull');
  let current;

  function showExercise() {
    const record = records.find(r => link.pathname.endsWith('/' + r.slug + '/'));
    current = exercises[record?.id];
    exercise.hidden = !current;
    exercise.open = false;
    reply.textContent = '';
    if (!current) return;
    title.textContent = current[0];
    prompt.textContent = current[1];
    options.forEach((b, i) => {
      b.textContent = current[i+2][0];
      b.setAttribute('aria-pressed','false');
    });
  }

  // Keep feedback in view within the dialog, without shifting the portfolio
  // behind it or taking focus away from the student's chosen answer.
  function fit() {
    const area = page.getBoundingClientRect();
    const box = exercise.getBoundingClientRect();
    if (box.bottom > area.bottom - 12) {
      page.scrollBy({top: Math.min(box.bottom - area.bottom + 12, box.top - area.top - 8), behavior:'smooth'});
    }
  }
  exercise.addEventListener('toggle', () => {
    if (exercise.open) fit();
  });
  options.forEach((b,i) => b.addEventListener('click', () => {
    options.forEach(choice => choice.setAttribute('aria-pressed', String(choice === b)));
    reply.textContent = current[i+2][1];
    fit();
  }));
  new MutationObserver(showExercise).observe(link,{attributes:true,attributeFilter:['href']});
  showExercise();
}
