// These are editorial exercises for students. Each response explains a
// design trade-off without attributing the example to the paper's authors.
import {collection} from './catalog.js';

const exercises = {
  R036: [
    'Where should a rover switch from wheels to legs? What would you vary on the test track?',
    ['The height of each step', 'Keep the load and surface fixed. Raise the step in small increments and record where each mode stops clearing it.'],
    ['The weight of the payload', 'A heavier payload tests the motors too. To isolate the terrain, keep the load fixed and raise one step at a time.']
  ],
  R047: [
    'Two signs finish with the same hand shape. What should an interpreter examine next?',
    ['A sharper final frame', 'A still frame may show finger positions more clearly. It loses the path the hand took to reach them.'],
    ['The sequence of movements', 'Trace the hand through several frames. Its direction and starting position can distinguish signs that end alike.']
  ],
  R033: [
    'The speaker smiles, but the voice sounds tense. How could you test how much the model relies on the voice?',
    ['Remove the audio and run it again', 'Keep the face and transcript fixed. Compare predictions with and without audio, and repeat across speakers.'],
    ['Record a different speaker', 'The face and voice both change. Keep the original clip and vary just the sound to isolate its effect.']
  ],
  R046: [
    'A communication aid misreads a gesture. When should the person signing get a chance to correct it?',
    ['After the reply arrives', 'A reply may reveal a misunderstanding, but the first message has already gone out. How could the sender catch it sooner?'],
    ['Before the message goes out', 'Show the proposed message with clear edit and send actions. Test whether a signer can correct a single word without starting over.']
  ],
  R031: [
    'How would you check whether an emotion classifier generalises to older adults it has never encountered?',
    ['Set aside entire participants', 'Keep every recording of each test participant out of training. The model then encounters unfamiliar faces and voices.'],
    ['Set aside random video frames', 'A neighbouring frame of the same person may remain in training. Split by participant before extracting frames.']
  ],
  R034: [
    'Two slopes receive the same rain. Which reading could help explain why one was already close to saturation?',
    ['The angle of the slope', 'Slope angle matters for stability. To find out how wet the ground was, look at measurements taken before the rain.'],
    ['Soil moisture before the storm', 'Compare the readings just before the first drop. A wet slope has less room for more water. Other soil properties still matter.']
  ],
  R035: [
    'A leaf classifier works well on a white table. How would you test whether the background affects its predictions?',
    ['Photograph the same leaves on several surfaces', 'Hold the camera and lighting steady. If the label changes when only the surface changes, the background is influencing the result.'],
    ['Photograph new species in the garden', 'That is a useful field trial, but the species and surroundings both change. Try a matched pair of photos of each leaf first.']
  ],
  R041: [
    'A model predicts personality labels from portraits. What does a high test score establish?',
    ['It can identify a person’s character', 'The score compares predictions with labels. It cannot establish someone’s personality or justify judging them from a photograph.'],
    ['It agrees with labels in this test set', 'Ask who assigned the labels and what else the images reveal. Lighting, setting and pose can all carry clues about the dataset.']
  ],
  R042: [
    'A car in the next lane is 30 metres behind. What would tell you whether the gap is closing?',
    ['A second distance reading after a known interval', 'If the gap falls to 25 metres in one second, it is closing at an average of 5 metres per second over that interval.'],
    ['A sharper image of the lane markings', 'That helps place the car in a lane. To estimate closing speed, measure how the distance changes with time.']
  ],
  R032: [
    'How could you test whether a sentiment model pays attention to tone when someone says “That’s great”?',
    ['Change the words to “That’s awful”', 'Now the transcript gives the model an obvious clue. Keep the sentence fixed and vary how the same speaker delivers it.'],
    ['Say the same words with two different tones', 'Use the same speaker, microphone and transcript. A change in prediction suggests that some feature of the audio matters.']
  ],
  R043: [
    'A collision detector reconstructs a signal from fewer samples. Which test would expose a missed obstacle?',
    ['Check the average reconstruction error', 'A brief return can disappear while the average error stays small. Examine detection results for short returns separately.'],
    ['Count missed returns from a small test target', 'Replay known target returns at several strengths and durations. Compare missed detections before and after reducing the samples.']
  ],
  R038: [
    'A filter smooths an ultrasound image. How could you tell whether it also erased a thin boundary?',
    ['Measure the brightness profile across the boundary', 'Plot brightness along the same line before and after filtering. Look for a wider transition or two nearby edges merging into one.'],
    ['Measure variation in a flat patch', 'That measures how much grain remains. Add a second test across a known edge to see what detail survived.']
  ],
  R045: [
    'A virtual instrument panel freezes at a plausible temperature. How could an operator spot the stale reading?',
    ['Display another decimal place', 'A frozen value can look precise. Show when the last sensor update arrived so the operator can judge its age.'],
    ['Display the age of the last measurement', 'Simulate a disconnected sensor. Check that the age keeps increasing and the display visibly marks the reading as stale.']
  ],
  R021: [
    'Two MRI models locate the same region. How would you compare how well they outline it?',
    ['Compare their masks with a reference outline', 'Measure the area shared with a reference mask and inspect where the boundaries disagree across slices.'],
    ['Count how many scans each model flags', 'This count concerns detection. Two models can flag the same scans and draw very different boundaries.']
  ],
  R022: [
    'An MRI model marks a boundary a few pixels too far out. Which measurement would reveal that error directly?',
    ['The fraction of all pixels labelled correctly', 'Background pixels can dominate that score. Measure near the margin to reveal a small but consistent shift.'],
    ['The distance from the reference boundary', 'Measure the distance at points around the outline. Use the scan’s pixel spacing to express the error in millimetres.']
  ],
  R040: [
    'A wavelet coefficient fits two groups almost equally well. How would you preserve that uncertainty?',
    ['Keep both membership values', 'Values of 0.51 and 0.49 show how close the decision is. Compare that pair with a much clearer 0.95 and 0.05.'],
    ['Keep just the winning group', 'A narrow win and a clear win now look identical. Retaining both membership values preserves the distinction.']
  ],
  R044: [
    'In a magnetic cooling cycle, the material warms as the field is applied. What should happen before removing the field?',
    ['Insulate it through the entire cycle', 'If heat cannot leave, the cycle cannot carry it outdoors. Add a step that lets the warm material release heat.'],
    ['Let it release heat to the surroundings', 'Once it has given up heat, isolate the material and reduce the field. It can then cool enough to absorb heat from the room.']
  ],
  R037: [
    'How would you check whether a directional filter preserves diagonal edges as well as horizontal ones?',
    ['Rotate a test edge and repeat the measurement', 'Keep edge contrast and noise level fixed. Plot the width of the filtered edge at several angles.'],
    ['Increase the contrast of a horizontal edge', 'This tests sensitivity to contrast. Hold contrast steady and change only the angle to examine direction.']
  ],
  R039: [
    'Two ECG encoders produce files of the same size. How would you check whether the sharp peaks survived?',
    ['Count the runs of zeroes', 'Those runs can help explain the file size. To check the peaks, reconstruct the signal and compare it with the original.'],
    ['Overlay the decoded and original traces', 'Line up the recordings in time. Measure how far each reconstructed peak moved and how much its height changed.']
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
      Try a design question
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
    prompt.textContent = current[0];
    options.forEach((b, i) => {
      b.textContent = current[i+1][0];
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
    reply.textContent = current[i+1][1];
    fit();
  }));
  new MutationObserver(showExercise).observe(link,{attributes:true,attributeFilter:['href']});
  showExercise();
}
